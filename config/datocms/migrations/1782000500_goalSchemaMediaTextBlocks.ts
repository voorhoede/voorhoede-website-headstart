import type { Client } from '@datocms/cli/lib/cma-client-node';
import { syncItemTypes } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await syncItemTypes(
    client,
    [
      'text_block',
      'image_block',
      'video_block',
      'video_embed_block',
      'code_block',
      'embed_block',
      'gallery_block',
    ],
    { wireValidators: false },
  );
}
