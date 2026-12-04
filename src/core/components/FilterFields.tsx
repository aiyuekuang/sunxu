import type { FilterRendererContext, FilterRendererRegistry } from './FilterBar';
import { FilterQuickControl, type FilterQuickControlProps } from './FilterQuickControl';
import { QuickMultiSelectFilter } from './QuickMultiSelectFilter';

export interface QuickFilterTriggerProps extends Pick<
  FilterQuickControlProps,
  'accessibilityLabel' | 'disabled' | 'expanded' | 'onPress'
> {
  filter: FilterRendererContext;
  /** Label for the current selection, when the host can resolve it. */
  valueLabel?: string;
}

function QuickFilterTrigger({ filter, valueLabel, ...control }: QuickFilterTriggerProps) {
  const active = Object.values(filter.values).some(Boolean);
  return (
    <FilterQuickControl
      {...control}
      active={active}
      label={(active && valueLabel) || filter.label}
    />
  );
}

/** Shared renderers for custom FilterBar configurations. */
export const filterFieldComponents = Object.freeze({
  quickMultiSelect: QuickMultiSelectFilter,
  quickTrigger: QuickFilterTrigger,
} satisfies FilterRendererRegistry);
