import type { Client } from '@datocms/cli/lib/cma-client-node';
import { goalApiKeys } from './goal-schema';
import { loadMaps, saveMaps } from './maps';

/**
 * Delete TAR item types whose api_key is not in goal-schema.json.
 * Destroys records on those types first when needed.
 */
export async function deleteOrphanItemTypes(client: Client) {
  const allowed = goalApiKeys();
  const tarTypes = await client.itemTypes.list();
  const orphans = tarTypes.filter((t) => !allowed.has(t.api_key));

  console.log(
    `Found ${orphans.length} orphan item type(s) to delete: ${orphans
      .map((o) => o.api_key)
      .join(', ') || '(none)'}`,
  );

  // Modular blocks first (often nested), then models
  const ordered = [
    ...orphans.filter((o) => o.modular_block),
    ...orphans.filter((o) => !o.modular_block),
  ];

  for (const orphan of ordered) {
    console.log(`Delete orphan \`${orphan.api_key}\` (${orphan.id})`);

    // Destroy records if any (non-block models / leftover content)
    if (!orphan.modular_block) {
      let page = await client.items.list({
        filter: { type: orphan.id },
        page: { limit: 100 },
      });
      while (page.length > 0) {
        console.log(`  Destroy ${page.length} record(s) on \`${orphan.api_key}\``);
        for (const item of page) {
          try {
            await client.items.destroy(item.id);
          } catch (error) {
            console.warn(`  Failed to destroy item ${item.id}:`, error);
          }
        }
        page = await client.items.list({
          filter: { type: orphan.id },
          page: { limit: 100 },
        });
      }
    }

    try {
      await client.itemTypes.destroy(orphan.id);
    } catch (error) {
      console.error(
        `Failed to destroy item type \`${orphan.api_key}\`. ` +
          'It may still be referenced by a field validator. Error:',
        error,
      );
      throw error;
    }

    const maps = loadMaps();
    delete maps.blocks[orphan.api_key];
    delete maps.models[orphan.api_key];
    for (const key of Object.keys(maps.fields)) {
      if (key.startsWith(`${orphan.api_key}.`)) {
        delete maps.fields[key];
      }
    }
    for (const key of Object.keys(maps.fieldsets)) {
      if (key.startsWith(`${orphan.api_key}::`)) {
        delete maps.fieldsets[key];
      }
    }
    saveMaps(maps);
  }

  console.log('Orphan deletion complete');
}
