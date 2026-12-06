import { extensionRegistry } from '@eclipse-docks/core';
import pkg from '../package.json';

extensionRegistry.registerExtension({
  id: pkg.name,
  name: 'Nengo GUI',
  description: 'Original Nengo GUI running in a Linux machine',
  loader: () => import('./nengo-v2-extension'),
  icon: 'brain',
  dependencies: ['@eclipse-docks/extension-unkernel'],
});
