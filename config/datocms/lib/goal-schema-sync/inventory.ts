import type { Client } from '@datocms/cli/lib/cma-client-node';
import { loadGoalSchema } from './goal-schema';
import { loadMaps, saveMaps, setItemTypeMap } from './maps';
import { ensureItemType } from './sync-item-type';

/**
 * Inventory TAR item types against goal-schema, write ID maps, create missing shells.
 */
export async function inventoryAndCreateMissingTypes(client: Client) {
  const goal = loadGoalSchema();
  const maps = loadMaps();
  const tarTypes = await client.itemTypes.list();
  const tarByApiKey = new Map(tarTypes.map((t) => [t.api_key, t]));

  console.log('Inventory TAR item types against goal-schema.json');

  for (const entry of goal) {
    const tar = tarByApiKey.get(entry.itemType.api_key);
    if (tar) {
      setItemTypeMap(maps, {
        api_key: entry.itemType.api_key,
        goal_id: entry.itemType.id,
        tar_id: tar.id,
        modular_block: entry.itemType.modular_block,
        status: 'existing',
      });
    } else {
      setItemTypeMap(maps, {
        api_key: entry.itemType.api_key,
        goal_id: entry.itemType.id,
        tar_id: null,
        modular_block: entry.itemType.modular_block,
        status: 'missing',
      });
    }
  }

  // Seed field maps from existing TAR fields for overlapping api_keys
  for (const entry of goal) {
    const tar = tarByApiKey.get(entry.itemType.api_key);
    if (!tar) {
      continue;
    }
    const fields = await client.fields.list(tar.id);
    const tarFieldsByKey = new Map(fields.map((f) => [f.api_key, f]));
    for (const goalField of entry.fields) {
      const tarField = tarFieldsByKey.get(goalField.api_key);
      maps.fields[`${entry.itemType.api_key}.${goalField.api_key}`] = {
        model_api_key: entry.itemType.api_key,
        field_api_key: goalField.api_key,
        goal_id: goalField.id,
        tar_id: tarField?.id ?? null,
        status: tarField ? 'existing' : 'missing',
      };
    }
  }

  saveMaps(maps);

  console.log('Create missing item types (empty shells)');
  for (const entry of goal) {
    const mapped = entry.itemType.modular_block
      ? maps.blocks[entry.itemType.api_key]
      : maps.models[entry.itemType.api_key];
    if (mapped?.tar_id) {
      continue;
    }
    await ensureItemType(client, maps, entry.itemType);
    saveMaps(maps);
  }

  console.log('Inventory complete');
}
