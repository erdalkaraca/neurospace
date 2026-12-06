import {
  DocksPart,
  EditorInput,
  File as DocksFile,
  TOPIC_SETTINGS_CHANGED,
  appSettings,
  subscribe,
  unsubscribe,
} from '@eclipse-docks/core';
import { customElement, property, state, html, css } from '@eclipse-docks/core/externals/lit';

import { ensureNengoBridge } from './nengo-bridge';
import { nengoMachine } from './nengo-machine';

export const NENGO_V2_EDITOR_ID = 'nengo-v2-editor';
const SHOW_TOOLBAR = 'nengo.showToolbar';

type NengoWindow = Window & {
  Nengo?: { netgraph?: { tool_height: number } };
};

@customElement('nengo-v2-editor')
export class NengoV2Editor extends DocksPart {
  public isEditor = true;
  protected override scrollMode = 'native' as const;

  @property({ attribute: false })
  public input?: EditorInput;

  @state()
  private guiUrl?: string;

  @state()
  private status = 'Starting Nengo GUI…';

  @state()
  private error?: string;

  private frame?: HTMLIFrameElement;
  private frameSize?: ResizeObserver;
  private showToolbar = false;
  private settingsToken?: string;

  public override connectedCallback(): void {
    super.connectedCallback();
    this.settingsToken = subscribe(TOPIC_SETTINGS_CHANGED, () => {
      void this.refreshToolbarSetting();
    });
  }

  public override disconnectedCallback(): void {
    if (this.settingsToken) unsubscribe(this.settingsToken);
    this.settingsToken = undefined;
    this.frameSize?.disconnect();
    this.frameSize = undefined;
    super.disconnectedCallback();
  }

  protected async doInitUI(): Promise<void> {
    this.guiUrl = undefined;
    this.error = undefined;
    this.status = 'Starting Nengo GUI…';
    const file = this.editorFile();
    if (!file) {
      this.error = 'No file input available';
      return;
    }
    try {
      await ensureNengoBridge();
      this.guiUrl = await nengoMachine.pageUrl(file.getWorkspacePath(), (message) => {
        this.status = message;
      });
      await this.refreshToolbarSetting();
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
    }
  }

  private editorFile(): DocksFile | null {
    const data = this.input?.data;
    return data instanceof DocksFile ? data : null;
  }

  protected renderContent() {
    if (this.error) return html`<div class="state">${this.error}</div>`;
    if (!this.guiUrl) return html`<div class="state"><wa-spinner></wa-spinner><span>${this.status}</span></div>`;
    return html`<iframe title="Nengo GUI" src=${this.guiUrl} @load=${this.onFrameLoad}></iframe>`;
  }

  private onFrameLoad(event: Event): void {
    const frame = event.currentTarget as HTMLIFrameElement;
    this.frame = frame;
    this.frameSize?.disconnect();
    this.frameSize = new ResizeObserver(() => this.applyToolbar());
    this.frameSize.observe(frame);
    this.applyToolbar();
  }

  private async refreshToolbarSetting(): Promise<void> {
    const value = await appSettings.getAt(SHOW_TOOLBAR);
    this.showToolbar = value === true;
    this.applyToolbar();
  }

  private applyToolbar(): void {
    const doc = this.frame?.contentDocument;
    const bar = doc?.getElementById('top_toolbar_div');
    if (!bar) return;
    bar.style.display = this.showToolbar ? '' : 'none';
    const netgraph = (this.frame?.contentWindow as NengoWindow | null)?.Nengo?.netgraph;
    if (!netgraph) return;
    netgraph.tool_height = this.showToolbar ? bar.offsetHeight : 0;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 0;
    }

    iframe {
      flex: 1;
      width: 100%;
      height: 100%;
      border: 0;
      background: #fff;
    }

    .state {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    'nengo-v2-editor': NengoV2Editor;
  }
}
