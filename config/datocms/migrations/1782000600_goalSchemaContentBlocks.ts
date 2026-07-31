import type { Client } from '@datocms/cli/lib/cma-client-node';
import { syncItemTypes } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await syncItemTypes(
    client,
    [
      'logo_grid',
      'action_block',
      'page_header',
      'testimonial_block',
      'text_image_block',
      'reach_out_block',
      'team_gallery',
    ],
    { wireValidators: false },
  );
}
