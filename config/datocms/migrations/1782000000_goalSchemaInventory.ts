import type { Client } from '@datocms/cli/lib/cma-client-node';
import { inventoryAndCreateMissingTypes } from '../lib/goal-schema-sync';
import { PREVIEW_PLUGIN_PACKAGE } from '../lib/goal-schema-sync/paths';

async function ensurePreviewPlugin(client: Client) {
  const plugins = await client.plugins.list();
  const existing = plugins.find((p) => p.package_name === PREVIEW_PLUGIN_PACKAGE);
  if (!existing) {
    console.log(`Install plugin "${PREVIEW_PLUGIN_PACKAGE}"`);
    await client.plugins.create({ package_name: PREVIEW_PLUGIN_PACKAGE });
  }
}

export default async function (client: Client) {
  await ensurePreviewPlugin(client);
  await inventoryAndCreateMissingTypes(client);
}
