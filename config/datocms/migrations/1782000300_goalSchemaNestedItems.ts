import type { Client } from '@datocms/cli/lib/cma-client-node';
import { syncItemTypes } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await syncItemTypes(client, ['image_grid_item', 'grouping_item'], {
    wireValidators: false,
  });
}
