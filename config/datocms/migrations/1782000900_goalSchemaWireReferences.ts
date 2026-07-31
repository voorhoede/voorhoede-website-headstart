import type { Client } from '@datocms/cli/lib/cma-client-node';
import { wireAllReferences } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await wireAllReferences(client);
}
