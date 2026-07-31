import path from 'node:path';

/** Migrations run from the repo root via `npx datocms`. */
export const REPO_ROOT = process.cwd();
export const GOAL_SCHEMA_PATH = path.join(REPO_ROOT, 'goal-schema.json');
export const SCHEMA_MAPS_DIR = path.join(REPO_ROOT, 'config/datocms/schema-maps');
export const MODELS_MAP_PATH = path.join(SCHEMA_MAPS_DIR, 'models.json');
export const BLOCKS_MAP_PATH = path.join(SCHEMA_MAPS_DIR, 'blocks.json');
export const FIELDS_MAP_PATH = path.join(SCHEMA_MAPS_DIR, 'fields.json');
export const FIELDSETS_MAP_PATH = path.join(SCHEMA_MAPS_DIR, 'fieldsets.json');

export const PREVIEW_PLUGIN_PACKAGE = 'datocms-plugin-model-deployment-links';
