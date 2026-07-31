import type { Client } from '@datocms/cli/lib/cma-client-node';
import { syncItemTypes } from '../lib/goal-schema-sync';

export default async function (client: Client) {
  await syncItemTypes(
    client,
    [
      'schema_migration',
      'file',
      'variable',
      'translation',
      'video_text_track',
      'redirect_rule',
      'app',
    ],
    { wireValidators: false },
  );
}
