import { EditorInput, File as DocksFile, appSettings, editorRegistry } from '@eclipse-docks/core';
import { html } from '@eclipse-docks/core/externals/lit';

import { installNengoBridge } from './nengo-bridge';
import { registerNengoBootImage } from './nengo-machine';
import { NENGO_V2_EDITOR_ID } from './nengo-v2-editor';

registerNengoBootImage();
installNengoBridge();

appSettings.registerSchema({
  type: 'object',
  properties: {
    nengo: {
      type: 'object',
      title: 'Nengo',
      properties: {
        showToolbar: {
          type: 'boolean',
          title: 'Show GUI toolbar',
          description: 'Show the toolbar above the Nengo diagram. It stays hidden otherwise.',
          default: false,
        },
      },
    },
  },
});

const isNengoFile = (file: DocksFile): boolean => file.getName().toLowerCase().endsWith('.nengo.py');

editorRegistry.registerEditorInputHandler({
  editorId: NENGO_V2_EDITOR_ID,
  label: 'Nengo GUI',
  canHandle: (input): input is DocksFile => input instanceof DocksFile && isNengoFile(input),
  handle: async (input: DocksFile) => {
    const editorInput: EditorInput = {
      title: input.getWorkspacePath(),
      data: input,
      key: `nengo-v2-editor-${input.getWorkspacePath()}`,
      icon: 'brain',
      state: {},
      component: (id: string) => html`<nengo-v2-editor id="${id}" .input=${editorInput}></nengo-v2-editor>`,
    };
    return editorInput;
  },
  ranking: 3000,
});
