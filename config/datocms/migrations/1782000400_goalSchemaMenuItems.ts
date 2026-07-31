import type { Client } from '@datocms/cli/lib/cma-client-node';
import { syncItemTypes } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await syncItemTypes(
    client,
    [
      'menu_item_contact',
      'menu_item_external',
      'menu_item_group',
      'menu_item_internal',
    ],
    { wireValidators: false },
  );
}
