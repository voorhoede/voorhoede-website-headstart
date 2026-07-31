import type { Client } from '@datocms/cli/lib/cma-client-node';
import { syncItemTypes } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await syncItemTypes(client, ['page', 'home_page', 'not_found_page'], {
    wireValidators: false,
  });
}
