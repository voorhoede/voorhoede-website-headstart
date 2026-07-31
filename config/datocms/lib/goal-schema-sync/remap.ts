import type { Client } from '@datocms/cli/lib/cma-client-node';
import {
  remapFieldId,
  remapItemTypeIds,
  type SchemaMaps,
} from './maps';
import { PREVIEW_PLUGIN_PACKAGE } from './paths';

const ITEM_TYPE_VALIDATOR_KEYS = [
  'rich_text_blocks',
  'structured_text_blocks',
  'structured_text_inline_blocks',
  'structured_text_links',
  'single_block_blocks',
  'item_item_type',
  'items_item_type',
] as const;

let previewPluginIdCache: string | null | undefined;

export async function resolvePreviewPluginId(client: Client): Promise<string> {
  if (previewPluginIdCache) {
    return previewPluginIdCache;
  }
  const plugins = await client.plugins.list();
  const plugin = plugins.find((p) => p.package_name === PREVIEW_PLUGIN_PACKAGE);
  if (!plugin) {
    throw new Error(
      `TAR is missing plugin "${PREVIEW_PLUGIN_PACKAGE}". Install it before syncing preview fields.`,
    );
  }
  previewPluginIdCache = plugin.id;
  return plugin.id;
}

function isNumericEditor(editor: string): boolean {
  return /^\d+$/.test(editor);
}

export async function remapAppearance(
  client: Client,
  appearance: {
    addons: unknown[];
    editor: string;
    parameters: Record<string, unknown>;
  },
): Promise<{
  addons: unknown[];
  editor: string;
  parameters: Record<string, unknown>;
}> {
  const parameters = { ...appearance.parameters };

  if (isNumericEditor(appearance.editor)) {
    const pluginId = await resolvePreviewPluginId(client);
    // Strip REF preview secret; rebuild from env when present.
    if (typeof parameters.urlPattern === 'string') {
      const secret = process.env.HEAD_START_PREVIEW_SECRET;
      const base = parameters.urlPattern.replace(
        /([?&])previewSecret=[^&]*/g,
        '$1',
      ).replace(/[?&]$/, '');
      parameters.urlPattern = secret
        ? `${base}${base.includes('?') ? '&' : '?'}previewSecret=${secret}`
        : base.replace(/\?preview=true$/, '?preview=true');
    }
    return {
      addons: appearance.addons || [],
      editor: pluginId,
      parameters,
    };
  }

  return {
    addons: appearance.addons || [],
    editor: appearance.editor,
    parameters,
  };
}

export function remapValidators(
  maps: SchemaMaps,
  validators: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(validators || {})) {
    if (!value || typeof value !== 'object') {
      result[key] = value;
      continue;
    }

    const clone = { ...(value as Record<string, unknown>) };

    if (
      ITEM_TYPE_VALIDATOR_KEYS.includes(
        key as (typeof ITEM_TYPE_VALIDATOR_KEYS)[number],
      )
    ) {
      if (Array.isArray(clone.item_types)) {
        clone.item_types = remapItemTypeIds(
          maps,
          clone.item_types as string[],
        );
      }
      if (typeof clone.item_type === 'string') {
        clone.item_types = remapItemTypeIds(maps, [clone.item_type]);
        delete clone.item_type;
      }
    }

    if (key === 'slug_title_field' && typeof clone.title_field_id === 'string') {
      clone.title_field_id = remapFieldId(maps, clone.title_field_id);
    }

    result[key] = clone;
  }

  return result;
}

/** Strip validators that need field IDs until those fields exist in maps. */
export function validatorsWithoutFieldRefs(
  validators: Record<string, unknown>,
): Record<string, unknown> {
  const result = { ...validators };
  if (result.slug_title_field) {
    const { slug_title_field: _s, ...rest } = result;
    return rest;
  }
  return result;
}

/** Strip item-type refs for an initial create when maps may be incomplete. */
export function validatorsWithoutItemTypeRefs(
  validators: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(validators || {})) {
    if (
      ITEM_TYPE_VALIDATOR_KEYS.includes(
        key as (typeof ITEM_TYPE_VALIDATOR_KEYS)[number],
      )
    ) {
      continue;
    }
    result[key] = value;
  }
  return result;
}
