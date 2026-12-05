import { createLogger } from '@eclipse-docks/core';
import {
  linuxService,
  type GuestMount,
  type GuestProcess,
} from '@eclipse-docks/extension-unkernel/api';

import { createDispatchClient, type DispatchClient } from './actr-dispatch-client';
import { parseDebugSnapshot, type StepSnapshot } from './actr-debug-model';
import { actrImagePath } from './actr-image-paths';
import {
  rpcErrorMessage,
  rpcResult,
  type ActrProcess,
  type ActrProcessId,
  type ActrProgressReporter,
  type ActrRpcResponse,
  type ActrRunOptions,
  type DebugStepOptions,
} from './actr-process';
import { withDebugTraceDetail } from './actr-trace-format';
import { showExpWindowMessages } from './exp-window';

export type {
  ActrProcess,
  ActrProcessId,
  ActrProgressReporter,
  ActrRpcResponse,
  ActrRunOptions,
  DebugStepOptions,
};

const log = createLogger('ACT-R');

export const ACTR_IMAGE_ID = 'actr.image';
const MACHINE_NAME = 'ACT-R';
const MAX_PROCESSES = 4;
const READY_TIMEOUT_MS = 600_000;
const READY_LINE = 'Neurospace ACT-R commands ready';

const DISPATCHER_PORT = /Server started on port (\d+)/;

function progress(onProgress: ActrProgressReporter | undefined, message: string): void {
  log.info(message);
  onProgress?.(message);
}

function assertOk(label: string, response: ActrRpcResponse): void {
  if (!response.error) return;
  throw new Error(`${label} failed: ${rpcErrorMessage(response.error)}`);
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new Error('ACT-R startup was cancelled'));
      },
      { once: true },
    );
  });
}

function token(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function snapshotValue(result: unknown[] | null): unknown {
  const value = result?.[0];
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
}

function dispatcherPort(text: string): number | null {
  const match = DISPATCHER_PORT.exec(text);
  if (!match) return null;
  const port = Number(match[1]);
  return Number.isInteger(port) && port > 0 ? port : null;
}

type GuestOutput = {
  text(): string;
  subscribe(listener: () => void): () => void;
  attach(process: ActrUnkernelProcess): void;
};

/** One reader for both pipes. The text stays buffered until a process is attached. */
function captureGuestOutput(guest: GuestProcess): GuestOutput {
  const pending: string[] = [];
  let process: ActrUnkernelProcess | null = null;
  const listeners = new Set<() => void>();

  const drain = (): void => {
    if (!process) return;
    while (pending.length > 0) process.emitConsole(pending.shift() ?? '');
  };

  const onChunk = (chunk: string): void => {
    if (!chunk) return;
    pending.push(chunk);
    if (process) drain();
    else for (const listener of listeners) listener();
  };

  void readGuestStream(guest.stdout, onChunk);
  void readGuestStream(guest.stderr, onChunk);

  return {
    text: () => pending.join(''),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    attach(next) {
      process = next;
      drain();
    },
  };
}

function waitForDispatcherPort(output: GuestOutput, guest: GuestProcess): Promise<number> {
  const announced = dispatcherPort(output.text());
  if (announced) return Promise.resolve(announced);

  return new Promise((resolve, reject) => {
    let settled = false;
    let unsubscribe = () => {};
    const finish = (settle: () => void): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      unsubscribe();
      settle();
    };
    const timer = setTimeout(
      () => finish(() => reject(new Error('ACT-R did not announce its port'))),
      READY_TIMEOUT_MS,
    );
    void guest.exited.then((exit) => {
      const port = dispatcherPort(output.text());
      if (port) {
        finish(() => resolve(port));
        return;
      }
      const detail = exit.code ?? exit.signal ?? exit.type;
      finish(() =>
        reject(new Error(`SBCL exited before the dispatcher was ready (${exit.type} ${detail})`.trim())),
      );
    });
    unsubscribe = output.subscribe(() => {
      const port = dispatcherPort(output.text());
      if (port) finish(() => resolve(port));
    });
    const port = dispatcherPort(output.text());
    if (port) finish(() => resolve(port));
  });
}

async function readGuestStream(stream: ReadableStream, onText: (text: string) => void): Promise<void> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      if (!(value instanceof Uint8Array) || value.length === 0) continue;
      const text = decoder.decode(value, { stream: true });
      if (text) onText(text);
    }
  } catch {
    // The stream ends when the guest process does.
  }
}

class ActrUnkernelProcess implements ActrProcess {
  readonly id: ActrProcessId;
  readonly name: string;
  version = '';
  private readonly machineId: string;
  private readonly guest: GuestProcess;
  private readonly client: DispatchClient;
  private readonly listeners = new Set<(chunk: string) => void>();
  private readonly batchEndListeners = new Set<() => void>();
  private consoleText = '';
  private modelMount: GuestMount | null = null;
  private operation: Promise<unknown> = Promise.resolve();
  private disposed = false;
  private exitError: Error | null = null;
  private pendingCallbacks: unknown[] = [];

  constructor(
    id: ActrProcessId,
    name: string,
    machineId: string,
    guest: GuestProcess,
    client: DispatchClient,
  ) {
    this.id = id;
    this.name = name;
    this.machineId = machineId;
    this.guest = guest;
    this.client = client;
    void guest.exited.then((exit) => {
      if (this.disposed) return;
      const detail = exit.code ?? exit.signal ?? exit.type;
      this.exitError = new Error(`ACT-R exited (${exit.type} ${detail})`);
    });
  }

  handleGuestCommand(params: unknown[]): unknown[] | void {
    if (params[0] === 'neurospace-window') {
      showExpWindowMessages(this.id, [params[2]]);
      return [true];
    }
  }

  onConsole(cb: (chunk: string) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  onBatchEnd(cb: () => void): () => void {
    this.batchEndListeners.add(cb);
    return () => this.batchEndListeners.delete(cb);
  }

  emitConsole(chunk: string): void {
    this.consoleText += chunk;
    for (const cb of this.listeners) cb(chunk);
  }

  private signalBatchEnd(): void {
    for (const cb of this.batchEndListeners) cb();
  }

  private enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.operation.then(fn, fn);
    this.operation = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  private ensureAlive(): void {
    if (this.disposed) throw new Error(`ACT-R process ${this.id} is disposed`);
    if (this.exitError) throw this.exitError;
  }

  private async rpc(method: string, params: unknown[]): Promise<ActrRpcResponse> {
    this.ensureAlive();
    return this.client.request(method, params);
  }

  async loadAndRun(source: string, options: ActrRunOptions = {}): Promise<string> {
    const seconds = options.seconds ?? 10;
    return this.enqueue(async () => {
      this.ensureAlive();
      try {
        progress(options.onProgress, `Staging model (${source.length} chars)…`);
        await this.resetAndLoad(source);
        progress(options.onProgress, `Running for ${seconds}s…`);
        const run = await this.rpc('evaluate', ['run', false, seconds]);
        assertOk('run', run);
        const versionResp = await this.rpc('evaluate', ['act-r-version', false]);
        const versionValue = versionResp.result?.[0];
        progress(options.onProgress, 'Done');
        return versionValue == null ? '' : String(versionValue);
      } finally {
        this.signalBatchEnd();
      }
    });
  }

  async loadModel(source: string): Promise<void> {
    return this.enqueue(async () => {
      this.ensureAlive();
      try {
        await this.resetAndLoad(withDebugTraceDetail(source));
      } finally {
        this.signalBatchEnd();
      }
    });
  }

  async debugStep(opts: DebugStepOptions = {}): Promise<StepSnapshot> {
    const haltOn = [...(opts.haltOn ?? [])];
    return this.enqueue(async () => {
      this.ensureAlive();
      try {
        const params: unknown[] = ['ns-debug-step', false];
        if (haltOn.length > 0) params.push(haltOn);
        const response = await this.rpc('evaluate', params);
        assertOk('debug-step', response);
        return parseDebugSnapshot(snapshotValue(response.result));
      } finally {
        this.signalBatchEnd();
      }
    });
  }

  private async resetAndLoad(source: string): Promise<ActrRpcResponse> {
    const guestPath = await this.stageModel(source);
    const reset = await this.rpc('evaluate', ['reset', false]);
    if (reset.error) log.warn(`reset: ${rpcErrorMessage(reset.error)}`);
    const load = await this.rpc('evaluate', ['load-act-r-model', false, guestPath]);
    assertOk('load-model', load);
    return load;
  }

  private async stageModel(source: string): Promise<string> {
    await this.modelMount?.unmount().catch(() => undefined);
    const dir = `/models/${this.id}-${token()}`;
    this.modelMount = await linuxService.mount(this.machineId, dir, { 'model.lisp': source });
    return `${dir}/model.lisp`;
  }

  async evaluate(command: string, ...args: unknown[]): Promise<ActrRpcResponse> {
    return this.enqueue(async () => {
      try {
        return await this.rpc('evaluate', [command, false, ...args]);
      } finally {
        this.signalBatchEnd();
      }
    });
  }

  async call(method: string, params: unknown[] = []): Promise<unknown[]> {
    return this.enqueue(async () => {
      try {
        if (method === 'human-keys') return await this.sendKeys(params);
        const response = await this.rpc(method, params);
        const result = rpcResult(response);
        this.pendingCallbacks = this.client.takeCallbacks();
        return result;
      } finally {
        this.signalBatchEnd();
      }
    });
  }

  private async sendKeys(params: unknown[]): Promise<unknown[]> {
    for (const key of params) {
      const response = await this.rpc('evaluate', ['output-key', false, key]);
      assertOk('output-key', response);
    }
    const response = await this.rpc('evaluate', ['process-events', false]);
    const result = rpcResult(response);
    this.pendingCallbacks = this.client.takeCallbacks();
    return result;
  }

  takeCallbacks(): unknown[] {
    const callbacks = this.pendingCallbacks;
    this.pendingCallbacks = [];
    return callbacks;
  }

  waitForOutput(needle: string): Promise<void> {
    if (this.consoleText.includes(needle)) return Promise.resolve();
    return new Promise((resolve, reject) => {
      let settled = false;
      let unsubscribe = () => {};
      const finish = (settle: () => void): void => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        unsubscribe();
        settle();
      };
      const timer = setTimeout(() => {
        finish(() => reject(new Error(`Timed out waiting for ACT-R (${needle})`)));
      }, READY_TIMEOUT_MS);
      void this.guest.exited.then((exit) => {
        if (this.consoleText.includes(needle)) {
          finish(() => resolve());
          return;
        }
        const detail = exit.code ?? exit.signal ?? exit.type;
        const tail = this.consoleText.trim().split('\n').slice(-4).join(' ').trim();
        finish(() =>
          reject(
            new Error(
              `ACT-R exited before it was ready (${exit.type} ${detail})${tail ? `: ${tail}` : ''}`.trim(),
            ),
          ),
        );
      });
      unsubscribe = this.onConsole(() => {
        if (this.consoleText.includes(needle)) finish(() => resolve());
      });
    });
  }

  async dispose(): Promise<void> {
    if (this.disposed) return;
    this.disposed = true;
    await this.modelMount?.unmount().catch(() => undefined);
    this.modelMount = null;
    await this.client.close().catch(() => undefined);
    this.guest.kill('TERM');
    await this.guest.close().catch(() => undefined);
    actrService.forgetProcess(this.id);
  }
}

export class ActrUnkernelService {
  private readonly processes = new Map<ActrProcessId, ActrUnkernelProcess>();
  private processCounter = 0;
  private machineId: string | null = null;
  private opening: Promise<string> | null = null;

  listProcesses(): ActrProcess[] {
    return [...this.processes.values()];
  }

  getProcess(id: ActrProcessId): ActrProcess | undefined {
    return this.processes.get(id);
  }

  forgetProcess(id: ActrProcessId): void {
    this.processes.delete(id);
  }

  async createProcess(opts?: {
    name?: string;
    onProgress?: ActrProgressReporter;
  }): Promise<ActrProcess> {
    if (this.processes.size >= MAX_PROCESSES) {
      throw new Error(
        `ACT-R process limit reached (${MAX_PROCESSES}). Close a console before starting another.`,
      );
    }
    const onProgress = opts?.onProgress;
    const machineId = await this.ensureMachine(onProgress);
    this.processCounter += 1;
    const id = `p${this.processCounter}`;
    const name = opts?.name?.trim() || `ACT-R ${id}`;

    progress(onProgress, 'Starting SBCL…');
    const guest = await linuxService.spawn(machineId, '/opt/actr/actr-start.sh', { user: 'root' });
    const output = captureGuestOutput(guest);

    const procHolder: { current: ActrUnkernelProcess | null } = { current: null };
    let client: DispatchClient;
    try {
      const port = await waitForDispatcherPort(output, guest);
      progress(onProgress, `ACT-R dispatcher listening on ${port}`);
      client = await this.openDispatcher(machineId, port, guest, onProgress, (params) =>
        procHolder.current?.handleGuestCommand(params),
      );
    } catch (error) {
      guest.kill('TERM');
      await guest.close().catch(() => undefined);
      throw error;
    }

    const proc = new ActrUnkernelProcess(id, name, machineId, guest, client);
    procHolder.current = proc;
    output.attach(proc);
    this.processes.set(id, proc);
    try {
      progress(onProgress, 'Waiting for ACT-R commands…');
      await proc.waitForOutput(READY_LINE);
      const version = await this.readVersion(client);
      proc.version = version || 'ready';
    } catch (error) {
      await proc.dispose();
      throw error;
    }
    proc.emitConsole(`ACT-R process ${id} ready (${proc.version})\n`);
    log.info(`dispatcher[${id}] ready (${proc.version})`);
    return proc;
  }

  private async readVersion(client: DispatchClient): Promise<string> {
    const response = await client.request('evaluate', ['act-r-version', false]);
    assertOk('act-r-version', response);
    const value = response.result?.[0];
    return value == null ? '' : String(value);
  }

  private async openDispatcher(
    machineId: string,
    port: number,
    guest: GuestProcess,
    onProgress: ActrProgressReporter | undefined,
    onCommand: (params: unknown[]) => unknown[] | void,
  ): Promise<DispatchClient> {
    const deadline = Date.now() + READY_TIMEOUT_MS;
    let last = 'dispatcher not listening yet';
    let guestGone: Error | null = null;
    void guest.exited.then((exit) => {
      guestGone = new Error(
        `SBCL exited before the dispatcher was ready (${exit.type} ${exit.code ?? ''})`.trim(),
      );
    });

    let announced = false;
    while (Date.now() < deadline) {
      if (guestGone) throw guestGone;
      try {
        const socket = await linuxService.connect(machineId, port, { timeout: 2 });
        const client = createDispatchClient(socket, { onCommand });
        try {
          await this.installClientCommands(client);
        } catch (error) {
          await client.close().catch(() => undefined);
          throw error;
        }
        progress(onProgress, 'ACT-R dispatcher connected');
        return client;
      } catch (error) {
        if (guestGone) throw guestGone;
        last = error instanceof Error ? error.message : String(error);
        if (!announced) {
          progress(onProgress, `Dispatcher on 127.0.0.1:${port} is not accepting connections (${last})`);
          announced = true;
        }
        if (!isConnectFailure(error) && !last.startsWith('SBCL exited')) {
          throw error instanceof Error ? error : new Error(last);
        }
        await delay(500);
      }
    }
    throw new Error(`ACT-R dispatcher did not accept a connection (${last})`);
  }

  private async installClientCommands(client: DispatchClient): Promise<void> {
    assertOk(
      'add window',
      await client.request('add', ['neurospace-window', 'neurospace-window', 'Experiment window', true]),
    );
  }

  private async ensureMachine(onProgress?: ActrProgressReporter): Promise<string> {
    if (this.machineId && linuxService.machine(this.machineId)) return this.machineId;
    this.machineId = null;
    if (!this.opening) {
      this.opening = this.openMachine(onProgress).finally(() => {
        this.opening = null;
      });
    }
    const id = await this.opening;
    this.machineId = id;
    return id;
  }

  private async openMachine(onProgress?: ActrProgressReporter): Promise<string> {
    await linuxService.ready();
    const image = linuxService.bootImage(ACTR_IMAGE_ID);
    if (!image) throw new Error('ACT-R boot image is not registered');
    if (!(await imageAvailable(image.url))) {
      throw new Error(
        `ACT-R boot image not found at ${image.url} — run npm run unkernel:build-image in extension-actr`,
      );
    }

    const existing = linuxService.machines().find((machine) => machine.image === ACTR_IMAGE_ID);
    const machine = existing ?? (await linuxService.create(MACHINE_NAME, ACTR_IMAGE_ID));
    if (linuxService.machine(machine.id)?.state === 'running') return machine.id;

    progress(onProgress, 'Booting ACT-R Linux…');
    const onChange = () => {
      const current = linuxService.machine(machine.id);
      if (current?.progress) progress(onProgress, current.progress);
    };
    linuxService.addChangeListener(onChange);
    try {
      await linuxService.start(machine.id);
    } finally {
      linuxService.removeChangeListener(onChange);
    }
    const started = linuxService.machine(machine.id);
    if (started?.state !== 'running') throw new Error(started?.error || 'ACT-R Linux did not start');
    return machine.id;
  }
}

function isConnectFailure(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const code = (error as Error & { code?: string }).code;
  return code === 'ECONNREFUSED' || code === 'ETIMEDOUT' || code === 'EAGAIN' || code === 'ENODEV';
}

async function imageAvailable(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { headers: { Range: 'bytes=0-0' } });
    return response.ok || response.status === 206;
  } catch {
    return false;
  }
}

export const actrService = new ActrUnkernelService();

export function registerActrBootImage(): void {
  const path = actrImagePath(import.meta.env.BASE_URL);
  const url = new URL(path, window.location.href).href;
  linuxService.registerBootImage({
    name: ACTR_IMAGE_ID,
    label: 'ACT-R',
    url,
    hardware: { initialMiB: 1024, maxMiB: 2048, cpus: 2 },
  });
}
