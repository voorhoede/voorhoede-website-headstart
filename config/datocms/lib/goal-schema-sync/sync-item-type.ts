import type { Client, SimpleSchemaTypes } from '@datocms/cli/lib/cma-client-node';
import { goalByApiKey } from './goal-schema';
import {
  fieldMapKey,
  fieldsetMapKey,
  loadMaps,
  remapFieldId,
  saveMaps,
  setItemTypeMap,
  type SchemaMaps,
} from './maps';
import {
  remapAppearance,
  remapValidators,
  validatorsWithoutFieldRefs,
} from './remap';
import type { GoalField, GoalFieldset, GoalItemType, GoalSchemaEntry } from './types';

/** CMA only accepts URL-safe base64 UUID v4 ids — legacy numeric dump ids cannot be reused. */
export function isCreatableEntityId(id: string): boolean {
  return typeof id === 'string' && !/^\d+$/.test(id) && id.length >= 20;
}

let siteLocalesCache: string[] | undefined;

async function getSiteLocales(client: Client): Promise<string[]> {
  if (siteLocalesCache) {
    return siteLocalesCache;
  }
  const site = await client.site.find();
  siteLocalesCache = site.locales;
  return siteLocalesCache;
}

function adaptDefaultValue(
  defaultValue: unknown,
  localized: boolean,
  locales: string[],
): unknown {
  if (!localized || defaultValue == null || typeof defaultValue !== 'object' || Array.isArray(defaultValue)) {
    return defaultValue;
  }
  const source = defaultValue as Record<string, unknown>;
  const adapted: Record<string, unknown> = {};
  for (const locale of locales) {
    adapted[locale] = Object.prototype.hasOwnProperty.call(source, locale)
      ? source[locale]
      : null;
  }
  return adapted;
}

async function findItemTypeByApiKey(client: Client, apiKey: string) {
  try {
    return await client.itemTypes.find(apiKey);
  } catch {
    return null;
  }
}

function itemTypeCreateBody(goal: GoalItemType): SimpleSchemaTypes.ItemTypeCreateSchema {
  const body: SimpleSchemaTypes.ItemTypeCreateSchema = {
    name: goal.name,
    api_key: goal.api_key,
    modular_block: goal.modular_block,
    singleton: goal.singleton,
    sortable: goal.sortable,
    tree: goal.tree,
    draft_mode_active: goal.draft_mode_active,
    draft_saving_active: goal.draft_saving_active,
    all_locales_required: goal.all_locales_required,
    collection_appearance: goal.collection_appearance as 'compact' | 'table',
    hint: goal.hint,
    inverse_relationships_enabled: goal.inverse_relationships_enabled,
    // ordering_* applied in wire pass once fields exist
  };
  if (isCreatableEntityId(goal.id)) {
    body.id = goal.id;
  }
  return body;
}

function itemTypeUpdateBody(goal: GoalItemType): SimpleSchemaTypes.ItemTypeUpdateSchema {
  return {
    name: goal.name,
    singleton: goal.singleton,
    sortable: goal.sortable,
    tree: goal.tree,
    draft_mode_active: goal.draft_mode_active,
    draft_saving_active: goal.draft_saving_active,
    all_locales_required: goal.all_locales_required,
    collection_appearance: goal.collection_appearance as 'compact' | 'table',
    hint: goal.hint,
    inverse_relationships_enabled: goal.inverse_relationships_enabled,
  };
}

export async function ensureItemType(
  client: Client,
  maps: SchemaMaps,
  goal: GoalItemType,
): Promise<SimpleSchemaTypes.ItemType> {
  const existing = await findItemTypeByApiKey(client, goal.api_key);

  if (existing) {
    console.log(`  Update item type meta "${goal.name}" (\`${goal.api_key}\`)`);
    const updated = await client.itemTypes.update(existing.id, itemTypeUpdateBody(goal));
    setItemTypeMap(maps, {
      api_key: goal.api_key,
      goal_id: goal.id,
      tar_id: updated.id,
      modular_block: goal.modular_block,
      status: 'existing',
    });
    return updated;
  }

  console.log(`  Create item type "${goal.name}" (\`${goal.api_key}\`) with goal id`);
  const created = await client.itemTypes.create(itemTypeCreateBody(goal), {
    skip_menu_item_creation: true,
  });
  setItemTypeMap(maps, {
    api_key: goal.api_key,
    goal_id: goal.id,
    tar_id: created.id,
    modular_block: goal.modular_block,
    status: 'created',
  });
  return created;
}

async function syncFieldsets(
  client: Client,
  maps: SchemaMaps,
  itemTypeId: string,
  modelApiKey: string,
  goalFieldsets: GoalFieldset[],
): Promise<Map<string, string>> {
  const existing = await client.fieldsets.list(itemTypeId);
  const byTitle = new Map(existing.map((fs) => [fs.title, fs]));
  const goalIdToTarId = new Map<string, string>();
  const keepTitles = new Set(goalFieldsets.map((fs) => fs.title));

  for (const goalFs of goalFieldsets) {
    const found = byTitle.get(goalFs.title);
    if (found) {
      await client.fieldsets.update(found.id, {
        title: goalFs.title,
        hint: goalFs.hint,
        position: goalFs.position,
        collapsible: goalFs.collapsible,
        start_collapsed: goalFs.start_collapsed,
      });
      goalIdToTarId.set(goalFs.id, found.id);
      maps.fieldsets[fieldsetMapKey(modelApiKey, goalFs.title)] = {
        model_api_key: modelApiKey,
        title: goalFs.title,
        goal_id: goalFs.id,
        tar_id: found.id,
        status: 'existing',
      };
    } else {
      const created = await client.fieldsets.create(itemTypeId, {
        ...(isCreatableEntityId(goalFs.id) ? { id: goalFs.id } : {}),
        title: goalFs.title,
        hint: goalFs.hint,
        position: goalFs.position,
        collapsible: goalFs.collapsible,
        start_collapsed: goalFs.start_collapsed,
      });
      goalIdToTarId.set(goalFs.id, created.id);
      maps.fieldsets[fieldsetMapKey(modelApiKey, goalFs.title)] = {
        model_api_key: modelApiKey,
        title: goalFs.title,
        goal_id: goalFs.id,
        tar_id: created.id,
        status: 'created',
      };
    }
  }

  for (const fs of existing) {
    if (!keepTitles.has(fs.title)) {
      console.log(`  Delete extra fieldset "${fs.title}" on \`${modelApiKey}\``);
      await client.fieldsets.destroy(fs.id);
      delete maps.fieldsets[fieldsetMapKey(modelApiKey, fs.title)];
    }
  }

  return goalIdToTarId;
}

async function buildFieldPayload(
  client: Client,
  maps: SchemaMaps,
  goalField: GoalField,
  fieldsetGoalToTar: Map<string, string>,
  includeFieldRefs: boolean,
): Promise<SimpleSchemaTypes.FieldCreateSchema> {
  const appearance = await remapAppearance(client, goalField.appearance);
  let validators = includeFieldRefs
    ? remapValidators(maps, goalField.validators)
    : remapValidators(
      maps,
      validatorsWithoutFieldRefs(goalField.validators),
    );

  // If slug_title_field still can't remap, drop it for now.
  if (!includeFieldRefs) {
    validators = validatorsWithoutFieldRefs(validators);
  }

  const payload: SimpleSchemaTypes.FieldCreateSchema = {
    label: goalField.label,
    field_type: goalField.field_type as SimpleSchemaTypes.FieldCreateSchema['field_type'],
    api_key: goalField.api_key,
    hint: goalField.hint,
    localized: goalField.localized,
    validators,
    appearance: appearance as SimpleSchemaTypes.FieldCreateSchema['appearance'],
    position: goalField.position,
  };

  if (goalField.default_value !== undefined) {
    const locales = await getSiteLocales(client);
    payload.default_value = adaptDefaultValue(
      goalField.default_value,
      goalField.localized,
      locales,
    ) as SimpleSchemaTypes.FieldCreateSchema['default_value'];
  }

  if (goalField.fieldset) {
    const tarFsId = fieldsetGoalToTar.get(goalField.fieldset.id);
    if (tarFsId) {
      payload.fieldset = tarFsId;
    }
  } else {
    payload.fieldset = null;
  }

  return payload;
}

async function syncOneField(
  client: Client,
  maps: SchemaMaps,
  itemTypeId: string,
  modelApiKey: string,
  goalField: GoalField,
  existingByApiKey: Map<string, SimpleSchemaTypes.Field>,
  fieldsetGoalToTar: Map<string, string>,
): Promise<void> {
  const key = fieldMapKey(modelApiKey, goalField.api_key);
  const existing = existingByApiKey.get(goalField.api_key);

  if (!existing) {
    console.log(
      `  Create field "${goalField.label}" (\`${goalField.api_key}\`) on \`${modelApiKey}\``,
    );
    const payload = await buildFieldPayload(
      client,
      maps,
      goalField,
      fieldsetGoalToTar,
      false,
    );
    const created = await client.fields.create(itemTypeId, {
      ...payload,
      ...(isCreatableEntityId(goalField.id) ? { id: goalField.id } : {}),
    });
    maps.fields[key] = {
      model_api_key: modelApiKey,
      field_api_key: goalField.api_key,
      goal_id: goalField.id,
      tar_id: created.id,
      status: 'created',
    };
    existingByApiKey.set(goalField.api_key, created);
    return;
  }

  if (existing.field_type !== goalField.field_type) {
    console.log(
      `  Recreate field \`${goalField.api_key}\` on \`${modelApiKey}\` (${existing.field_type} → ${goalField.field_type})`,
    );
    await client.itemTypes.update(itemTypeId, {
      presentation_title_field: null,
      presentation_image_field: null,
      title_field: null,
      image_preview_field: null,
      excerpt_field: null,
      ordering_field: null,
    });
    await client.fields.destroy(existing.id);
    const payload = await buildFieldPayload(
      client,
      maps,
      goalField,
      fieldsetGoalToTar,
      false,
    );
    const created = await client.fields.create(itemTypeId, {
      ...payload,
      ...(isCreatableEntityId(goalField.id) ? { id: goalField.id } : {}),
    });
    maps.fields[key] = {
      model_api_key: modelApiKey,
      field_api_key: goalField.api_key,
      goal_id: goalField.id,
      tar_id: created.id,
      status: 'created',
    };
    existingByApiKey.set(goalField.api_key, created);
    return;
  }

  console.log(
    `  Update field "${goalField.label}" (\`${goalField.api_key}\`) on \`${modelApiKey}\``,
  );
  const payload = await buildFieldPayload(
    client,
    maps,
    goalField,
    fieldsetGoalToTar,
    false,
  );
  // Never change existing field id — omit id from update
  const updated = await client.fields.update(existing.id, payload);
  maps.fields[key] = {
    model_api_key: modelApiKey,
    field_api_key: goalField.api_key,
    goal_id: goalField.id,
    tar_id: updated.id,
    status: 'existing',
  };
  existingByApiKey.set(goalField.api_key, updated);
}

async function applyFieldRefValidators(
  client: Client,
  maps: SchemaMaps,
  modelApiKey: string,
  goalFields: GoalField[],
  existingByApiKey: Map<string, SimpleSchemaTypes.Field>,
  fieldsetGoalToTar: Map<string, string>,
) {
  for (const goalField of goalFields) {
    if (!goalField.validators?.slug_title_field) {
      continue;
    }
    const existing = existingByApiKey.get(goalField.api_key);
    if (!existing) {
      continue;
    }
    console.log(
      `  Wire slug_title_field on \`${modelApiKey}.${goalField.api_key}\``,
    );
    const payload = await buildFieldPayload(
      client,
      maps,
      goalField,
      fieldsetGoalToTar,
      true,
    );
    await client.fields.update(existing.id, {
      validators: payload.validators,
    });
  }
}

async function applyItemTypeRefValidators(
  client: Client,
  maps: SchemaMaps,
  modelApiKey: string,
  goalFields: GoalField[],
  existingByApiKey: Map<string, SimpleSchemaTypes.Field>,
  fieldsetGoalToTar: Map<string, string>,
) {
  for (const goalField of goalFields) {
    const existing = existingByApiKey.get(goalField.api_key);
    if (!existing) {
      continue;
    }
    const payload = await buildFieldPayload(
      client,
      maps,
      goalField,
      fieldsetGoalToTar,
      true,
    );
    await client.fields.update(existing.id, {
      validators: payload.validators,
      appearance: payload.appearance,
      label: payload.label,
      hint: payload.hint,
      localized: payload.localized,
      default_value: payload.default_value,
      position: payload.position,
      fieldset: payload.fieldset,
    });
  }
}

export async function syncItemType(
  client: Client,
  apiKey: string,
  options: { wireValidators?: boolean } = {},
): Promise<void> {
  const { wireValidators = true } = options;
  const goals = goalByApiKey();
  const entry = goals.get(apiKey);
  if (!entry) {
    throw new Error(`api_key "${apiKey}" not found in goal-schema.json`);
  }

  const maps = loadMaps();
  console.log(`Sync item type \`${apiKey}\``);

  const itemType = await ensureItemType(client, maps, entry.itemType);
  const fieldsetGoalToTar = await syncFieldsets(
    client,
    maps,
    itemType.id,
    apiKey,
    entry.fieldsets,
  );

  const existingFields = await client.fields.list(itemType.id);
  const existingByApiKey = new Map(existingFields.map((f) => [f.api_key, f]));
  const goalFieldKeys = new Set(entry.fields.map((f) => f.api_key));

  // Pass 1: create/update fields without slug field-id refs
  const ordered = [...entry.fields].sort((a, b) => a.position - b.position);
  for (const goalField of ordered) {
    await syncOneField(
      client,
      maps,
      itemType.id,
      apiKey,
      goalField,
      existingByApiKey,
      fieldsetGoalToTar,
    );
  }

  // Delete extra fields (clear presentation pointers first if needed)
  const extras = [...existingByApiKey.values()].filter(
    (field) => !goalFieldKeys.has(field.api_key),
  );
  if (extras.length > 0) {
    await client.itemTypes.update(itemType.id, {
      presentation_title_field: null,
      presentation_image_field: null,
      title_field: null,
      image_preview_field: null,
      excerpt_field: null,
      ordering_field: null,
    });
  }
  for (const field of extras) {
    console.log(`  Delete extra field \`${field.api_key}\` on \`${apiKey}\``);
    await client.fields.destroy(field.id);
    delete maps.fields[fieldMapKey(apiKey, field.api_key)];
    existingByApiKey.delete(field.api_key);
  }

  // Pass 2: slug field refs (same model)
  await applyFieldRefValidators(
    client,
    maps,
    apiKey,
    entry.fields,
    existingByApiKey,
    fieldsetGoalToTar,
  );

  if (wireValidators) {
    await applyItemTypeRefValidators(
      client,
      maps,
      apiKey,
      entry.fields,
      existingByApiKey,
      fieldsetGoalToTar,
    );
  }

  saveMaps(maps);
}

export async function syncItemTypes(
  client: Client,
  apiKeys: string[],
  options?: { wireValidators?: boolean },
) {
  for (const apiKey of apiKeys) {
    await syncItemType(client, apiKey, options);
  }
}

export function presentationUpdateFromGoal(
  maps: SchemaMaps,
  entry: GoalSchemaEntry,
): SimpleSchemaTypes.ItemTypeUpdateSchema {
  const ref = (goalRef: { id: string; type: string } | null) => {
    if (!goalRef) {
      return undefined;
    }
    return remapFieldId(maps, goalRef.id);
  };

  const update: SimpleSchemaTypes.ItemTypeUpdateSchema = {};

  const title = ref(entry.itemType.presentation_title_field);
  if (title) {
    update.presentation_title_field = title;
  }
  const image = ref(entry.itemType.presentation_image_field);
  if (image) {
    update.presentation_image_field = image;
  }
  const titleField = ref(entry.itemType.title_field);
  if (titleField) {
    update.title_field = titleField;
  }
  const imagePreview = ref(entry.itemType.image_preview_field);
  if (imagePreview) {
    update.image_preview_field = imagePreview;
  }
  const excerpt = ref(entry.itemType.excerpt_field);
  if (excerpt) {
    update.excerpt_field = excerpt;
  }

  const orderingField = ref(entry.itemType.ordering_field);
  if (orderingField) {
    update.ordering_field = orderingField;
    update.ordering_direction = (entry.itemType.ordering_direction || 'asc') as
      | 'asc'
      | 'desc';
    update.ordering_meta = null;
  } else if (entry.itemType.ordering_meta) {
    update.ordering_meta = entry.itemType.ordering_meta as
      | 'created_at'
      | 'updated_at'
      | 'first_published_at'
      | 'published_at';
    update.ordering_direction = (entry.itemType.ordering_direction || 'asc') as
      | 'asc'
      | 'desc';
    update.ordering_field = null;
  }

  return update;
}
