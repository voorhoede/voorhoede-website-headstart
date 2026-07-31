import type { Client } from '@datocms/cli/lib/cma-client-node';
import { syncItemTypes } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await syncItemTypes(
    client,
    [
      'image_grid_block',
      'grouping_block',
      'blog_list_block',
      'page_list_block',
      'events_list',
      'locations_list',
      'glossary_list',
      'page_partial_block',
    ],
    { wireValidators: false },
  );
}
