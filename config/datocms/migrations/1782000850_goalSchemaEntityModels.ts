import type { Client } from '@datocms/cli/lib/cma-client-node';
import { syncItemTypes } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await syncItemTypes(
    client,
    [
      'tag',
      'glossary_term',
      'person',
      'location',
      'event',
      'blog_post',
      'page_partial',
    ],
    { wireValidators: false },
  );
}
