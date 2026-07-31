import fs from 'node:fs';
import { GOAL_SCHEMA_PATH } from './paths';
import type { GoalSchemaEntry } from './types';

export function loadGoalSchema(): GoalSchemaEntry[] {
  const raw = JSON.parse(fs.readFileSync(GOAL_SCHEMA_PATH, 'utf8')) as Array<{
    itemType: GoalSchemaEntry['itemType'] & {
      collection_appeareance?: string;
      has_singleton_item?: boolean;
      singleton_item?: unknown;
      workflow?: unknown;
      meta?: unknown;
    };
    fields: Array<
      GoalSchemaEntry['fields'][number] & {
        appeareance?: unknown;
      }
    >;
    fieldsets?: GoalSchemaEntry['fieldsets'];
  }>;

  return raw.map((entry) => {
    const {
      collection_appeareance: _typo,
      has_singleton_item: _hsi,
      singleton_item: _si,
      workflow: _wf,
      meta: _meta,
      ...itemType
    } = entry.itemType;

    return {
      itemType: {
        ...itemType,
        collection_appearance:
          itemType.collection_appearance || _typo || 'compact',
      },
      fields: (entry.fields || []).map((field) => {
        const { appeareance: _a, ...rest } = field;
        return rest;
      }),
      fieldsets: entry.fieldsets || [],
    };
  });
}

export function goalByApiKey(): Map<string, GoalSchemaEntry> {
  return new Map(loadGoalSchema().map((e) => [e.itemType.api_key, e]));
}

export function goalApiKeys(): Set<string> {
  return new Set(loadGoalSchema().map((e) => e.itemType.api_key));
}
