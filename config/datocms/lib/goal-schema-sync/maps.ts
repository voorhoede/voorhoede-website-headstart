import fs from 'node:fs';
import {
  BLOCKS_MAP_PATH,
  FIELDS_MAP_PATH,
  FIELDSETS_MAP_PATH,
  MODELS_MAP_PATH,
  SCHEMA_MAPS_DIR,
} from './paths';
import type {
  FieldMapEntry,
  FieldsetMapEntry,
  ItemTypeMapEntry,
} from './types';

function readJson<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) {
    return fallback;
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

function writeJson(filePath: string, data: unknown) {
  fs.mkdirSync(SCHEMA_MAPS_DIR, { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

export type SchemaMaps = {
  models: Record<string, ItemTypeMapEntry>;
  blocks: Record<string, ItemTypeMapEntry>;
  fields: Record<string, FieldMapEntry>;
  fieldsets: Record<string, FieldsetMapEntry>;
};

export function loadMaps(): SchemaMaps {
  return {
    models: readJson(MODELS_MAP_PATH, {}),
    blocks: readJson(BLOCKS_MAP_PATH, {}),
    fields: readJson(FIELDS_MAP_PATH, {}),
    fieldsets: readJson(FIELDSETS_MAP_PATH, {}),
  };
}

export function saveMaps(maps: SchemaMaps) {
  writeJson(MODELS_MAP_PATH, maps.models);
  writeJson(BLOCKS_MAP_PATH, maps.blocks);
  writeJson(FIELDS_MAP_PATH, maps.fields);
  writeJson(FIELDSETS_MAP_PATH, maps.fieldsets);
}

export function fieldMapKey(modelApiKey: string, fieldApiKey: string) {
  return `${modelApiKey}.${fieldApiKey}`;
}

export function fieldsetMapKey(modelApiKey: string, title: string) {
  return `${modelApiKey}::${title}`;
}

export function getItemTypeMap(
  maps: SchemaMaps,
  apiKey: string,
  modularBlock: boolean,
): ItemTypeMapEntry | undefined {
  return modularBlock ? maps.blocks[apiKey] : maps.models[apiKey];
}

export function setItemTypeMap(
  maps: SchemaMaps,
  entry: ItemTypeMapEntry,
) {
  if (entry.modular_block) {
    maps.blocks[entry.api_key] = entry;
  } else {
    maps.models[entry.api_key] = entry;
  }
}

/** Resolve a goal item-type id to TAR id via maps. Fails loud if missing. */
export function remapItemTypeId(maps: SchemaMaps, goalId: string): string {
  const all = { ...maps.models, ...maps.blocks };
  const hit = Object.values(all).find((e) => e.goal_id === goalId);
  if (!hit?.tar_id) {
    throw new Error(
      `No TAR id mapped for goal item type id "${goalId}". Run inventory first.`,
    );
  }
  return hit.tar_id;
}

export function remapItemTypeIds(maps: SchemaMaps, goalIds: string[]): string[] {
  return goalIds.map((id) => remapItemTypeId(maps, id));
}

/** Resolve a goal field id to TAR id via fields map. */
export function remapFieldId(maps: SchemaMaps, goalFieldId: string): string {
  const hit = Object.values(maps.fields).find((e) => e.goal_id === goalFieldId);
  if (!hit?.tar_id) {
    throw new Error(
      `No TAR id mapped for goal field id "${goalFieldId}". Sync fields first.`,
    );
  }
  return hit.tar_id;
}
