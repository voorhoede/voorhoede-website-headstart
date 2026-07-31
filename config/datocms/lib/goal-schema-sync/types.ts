export type MapStatus = 'existing' | 'created' | 'missing' | 'updated';

export type ItemTypeMapEntry = {
  api_key: string;
  goal_id: string;
  tar_id: string | null;
  modular_block: boolean;
  status: MapStatus;
};

export type FieldMapEntry = {
  model_api_key: string;
  field_api_key: string;
  goal_id: string;
  tar_id: string | null;
  status: MapStatus;
};

export type FieldsetMapEntry = {
  model_api_key: string;
  title: string;
  goal_id: string;
  tar_id: string | null;
  status: MapStatus;
};

export type GoalField = {
  id: string;
  type: string;
  label: string;
  field_type: string;
  api_key: string;
  hint: string | null;
  localized: boolean;
  validators: Record<string, unknown>;
  appearance: {
    addons: unknown[];
    editor: string;
    parameters: Record<string, unknown>;
  };
  default_value?: unknown;
  content_link_enabled?: boolean;
  position: number;
  fieldset: { id: string; type: string } | null;
};

export type GoalFieldset = {
  id: string;
  type: string;
  title: string;
  hint: string | null;
  position: number;
  collapsible: boolean;
  start_collapsed: boolean;
};

export type GoalItemType = {
  id: string;
  type: string;
  name: string;
  singleton: boolean;
  sortable: boolean;
  api_key: string;
  ordering_direction: string | null;
  ordering_meta: string | null;
  tree: boolean;
  modular_block: boolean;
  draft_mode_active: boolean;
  draft_saving_active: boolean;
  all_locales_required: boolean;
  collection_appearance: string;
  hint: string | null;
  inverse_relationships_enabled: boolean;
  presentation_title_field: { id: string; type: string } | null;
  presentation_image_field: { id: string; type: string } | null;
  title_field: { id: string; type: string } | null;
  image_preview_field: { id: string; type: string } | null;
  excerpt_field: { id: string; type: string } | null;
  ordering_field: { id: string; type: string } | null;
};

export type GoalSchemaEntry = {
  itemType: GoalItemType;
  fields: GoalField[];
  fieldsets: GoalFieldset[];
};
