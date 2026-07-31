import type { Client } from '@datocms/cli/lib/cma-client-node';
import { loadGoalSchema } from './goal-schema';
import { loadMaps, saveMaps } from './maps';
import { presentationUpdateFromGoal } from './sync-item-type';
import { syncItemTypes } from './sync-item-type';

function tarIdFor(
  maps: ReturnType<typeof loadMaps>,
  apiKey: string,
  modularBlock: boolean,
): string {
  const tarId = (modularBlock ? maps.blocks[apiKey] : maps.models[apiKey])?.tar_id;
  if (!tarId) {
    throw new Error(`Missing TAR id for ${apiKey}`);
  }
  return tarId;
}

/** Wire presentation / title / ordering only (no field re-sync). */
export async function wirePresentationFields(client: Client) {
  const goal = loadGoalSchema();
  const maps = loadMaps();

  console.log('Wire presentation / title / ordering fields on item types');
  for (const entry of goal) {
    const update = presentationUpdateFromGoal(maps, entry);
    const {
      ordering_field: orderingField,
      ordering_direction: orderingDirection,
      ordering_meta: orderingMeta,
      ...presentation
    } = update;

    const tarId = tarIdFor(maps, entry.itemType.api_key, entry.itemType.modular_block);

    if (Object.keys(presentation).length > 0) {
      console.log(`  Presentation fields on \`${entry.itemType.api_key}\``);
      await client.itemTypes.update(tarId, presentation);
    }

    if (orderingField || orderingMeta) {
      console.log(`  Ordering on \`${entry.itemType.api_key}\``);
      try {
        await client.itemTypes.update(tarId, {
          ordering_field: orderingField,
          ordering_direction: orderingDirection,
          ordering_meta: orderingMeta,
        });
      } catch (error) {
        const code =
          error &&
          typeof error === 'object' &&
          'errors' in error &&
          Array.isArray((error as { errors: Array<{ attributes?: { code?: string } }> }).errors)
            ? (error as { errors: Array<{ attributes?: { code?: string } }> }).errors[0]
              ?.attributes?.code
            : undefined;
        if (code === 'INVALID_ORDERING') {
          console.warn(
            `  Skipping ordering on \`${entry.itemType.api_key}\` (INVALID_ORDERING from CMA)`,
          );
        } else {
          throw error;
        }
      }
    }
  }

  saveMaps(maps);
  console.log('Presentation wiring complete');
}

/**
 * Final pass: re-apply validators on every goal type, then presentation field pointers.
 */
export async function wireAllReferences(client: Client) {
  const goal = loadGoalSchema();
  const apiKeys = goal.map((e) => e.itemType.api_key);

  console.log('Re-apply field validators with remapped IDs');
  await syncItemTypes(client, apiKeys, { wireValidators: true });
  await wirePresentationFields(client);
  console.log('Wire references complete');
}
