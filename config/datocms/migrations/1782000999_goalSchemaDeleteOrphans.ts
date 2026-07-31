import type { Client } from '@datocms/cli/lib/cma-client-node';
import { deleteOrphanItemTypes } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await deleteOrphanItemTypes(client);
}
