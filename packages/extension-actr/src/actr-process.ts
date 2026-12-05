import type { StepSnapshot } from './actr-debug-model';

export type ActrRpcResponse = {
  result: unknown[] | null;
  error: { message?: string } | string | null;
  id: number | string | null;
};

export function rpcResult(response: ActrRpcResponse): unknown[] {
  if (!response.error) return response.result ?? [];
  const message =
    typeof response.error === 'string'
      ? response.error
      : (response.error.message ?? JSON.stringify(response.error));
  throw new Error(message);
}

export type ActrProcessId = string;

export type ActrProgressReporter = (message: string) => void;

export type ActrRunOptions = {
  seconds?: number;
  onProgress?: ActrProgressReporter;
};

export type DebugStepOptions = {
  /**
   * Event detail heads to halt on (e.g. PRODUCTION-SELECTED).
   * Empty set = halt on every event (single-step).
   */
  haltOn?: ReadonlySet<string>;
};

export type ActrProcess = {
  readonly id: ActrProcessId;
  readonly name: string;
  readonly version: string;
  onConsole(cb: (chunk: string) => void): () => void;
  onBatchEnd(cb: () => void): () => void;
  loadAndRun(source: string, opts?: ActrRunOptions): Promise<string>;
  loadModel(source: string): Promise<void>;
  debugStep(opts?: DebugStepOptions): Promise<StepSnapshot>;
  evaluate(command: string, ...args: unknown[]): Promise<ActrRpcResponse>;
  /** Forward one remote call from the Python client. Returns the result list. */
  call(method: string, params?: unknown[]): Promise<unknown[]>;
  /** Command calls recorded during the last `call`, then cleared. */
  takeCallbacks(): unknown[];
  dispose(): Promise<void>;
};

export function rpcErrorMessage(error: ActrRpcResponse['error']): string {
  if (!error) return '';
  return typeof error === 'string' ? error : (error.message ?? JSON.stringify(error));
}
