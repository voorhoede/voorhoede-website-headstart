import type { Client } from '@datocms/cli/lib/cma-client-node';
import { syncItemTypes } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await syncItemTypes(
    client,
    ['internal_link', 'external_link', 'email_link', 'phone_link'],
    { wireValidators: false },
  );
}
