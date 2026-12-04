import type { FilterRendererRegistry } from './FilterBar';
import { QuickMultiSelectFilter } from './QuickMultiSelectFilter';

/** Shared renderers for custom FilterBar configurations. */
export const filterFieldComponents = Object.freeze({
  quickMultiSelect: QuickMultiSelectFilter,
} satisfies FilterRendererRegistry);
