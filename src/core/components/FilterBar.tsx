import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Keyboard,
  Modal,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type TextInputProps,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { FontSize, MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID, Radius, Spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { ActionButton } from './ActionButton';
import { AppText as Text } from './AppText';
import { DatePickerField } from './DatePickerField';
import { DateRangeQuickSelect, type DateRangePreset, type DateRangeValue } from './DateRangeQuickSelect';
import { FilterActionButton } from './FilterActionButton';
import { FilterOptionGroup } from './FilterOptionGroup';
import { canSearchFilterOptions, useFilterScope, type FilterOptionAvailability } from './FilterOptionSupport';
import { FilterQuickControl } from './FilterQuickControl';
import { FilterOptionPickerBody, FilterQuickOptionRow, FilterQuickOptions } from './FilterQuickOptions';
import { FormField } from './FormField';
import { FullScreenModal } from './FullScreenModal';
import { SwitchControl } from './SwitchControl';

const FILTER_ROW_TOUCH_TARGET =
  Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET;

export interface FilterOption {
  label: string;
  value: string;
}

export type { FilterOptionAvailability } from './FilterOptionSupport';

interface SearchableFilterOptions {
  /** Show search automatically when more than ten choices are available. */
  searchable?: boolean;
  optionState?: FilterOptionAvailability;
}

/** @deprecated Use `OptionFilterConfig` with `placement: 'quick'`. */
export interface FilterConfig extends SearchableFilterOptions {
  key: string;
  label: string;
  options: FilterOption[];
  /** 是否在快捷下拉中显示“全部”选项，默认 true */
  includeAllOption?: boolean;
  /** Set false when clearing the current selection requires choosing “全部”. */
  clearOnReselect?: boolean;
  /** 是否参与筛选记忆，默认 true。设为 false 则该字段不会被保存/恢复 */
  persist?: boolean;
}

/** 日期范围筛选（仅高级筛选可用） */
export interface DateRangeFilterConfig {
  type: 'date_range';
  key: string;
  label: string;
  /** 开始日期对应的参数名，如 'startDate' */
  startKey: string;
  /** 结束日期对应的参数名，如 'endDate' */
  endKey: string;
  /** Replaces the default date shortcuts for this range. */
  presets?: readonly DateRangePreset[];
  /** Optional value key that preserves which shortcut supplied the range. */
  presetKey?: string;
  /** Populates the draft when no range is applied. An unchanged prefill is not submitted. */
  initialValue?: { range: DateRangeValue; presetKey?: string };
  /** 是否参与筛选记忆，默认 true。设为 false 则该字段不会被保存/恢复 */
  persist?: boolean;
}

/** 文本输入筛选（仅高级筛选可用）。业务只传配置，输入框样式与状态由共享 FormField 提供 */
export interface TextFilterConfig {
  type: 'text';
  key: string;
  label: string;
  /** 输入框占位文案，如 '按电话号码筛选' */
  placeholder?: string;
  keyboardType?: TextInputProps['keyboardType'];
  /** 是否参与筛选记忆，默认 true。设为 false 则该字段不会被保存/恢复 */
  persist?: boolean;
}

/** @deprecated Use `ListFilterConfig`; retained for the split-array API. */
export type AdvancedFilterConfig = FilterConfig | DateRangeFilterConfig | TextFilterConfig;

export function isDateRange(f: AdvancedFilterConfig): f is DateRangeFilterConfig {
  return 'type' in f && f.type === 'date_range';
}

export function isTextFilter(f: AdvancedFilterConfig): f is TextFilterConfig {
  return 'type' in f && f.type === 'text';
}

// ─── 统一筛选配置 ────────────────────────────────────────────────────────────

/** `tab` is consumed by host list containers; FilterBar renders quick and advanced filters. */
export type FilterPlacement = 'tab' | 'quick' | 'advanced';

/** Quick dropdown filters can optionally hide their "all" choice. */
export interface QuickOptionFilterConfig extends SearchableFilterOptions {
  /** Optional for compatibility with host filter configs created before the unified API. */
  type?: 'option';
  key: string;
  label: string;
  options: FilterOption[];
  placement: 'quick';
  includeAllOption?: boolean;
  /** Set false when clearing the current selection requires choosing “全部”. */
  clearOnReselect?: boolean;
  /** 是否参与筛选记忆，默认 true。设为 false 则该字段不会被保存/恢复 */
  persist?: boolean;
}

/** Advanced option groups wrap by default and can opt into a collapsible grid. */
export interface AdvancedOptionFilterConfig extends SearchableFilterOptions {
  /** Optional for compatibility with host filter configs created before the unified API. */
  type?: 'option';
  key: string;
  label: string;
  options: FilterOption[];
  placement: 'advanced';
  /** Equal-width option cells, with the last visible cell used for disclosure on overflow. */
  optionGrid?: { collapsedRows: number };
  /** 是否参与筛选记忆，默认 true。设为 false 则该字段不会被保存/恢复 */
  persist?: boolean;
}

/** Status-tab options are owned by the host container, not rendered inside FilterBar. */
export interface TabOptionFilterConfig {
  type?: 'option';
  key: string;
  label: string;
  options: FilterOption[];
  placement: 'tab';
  scrollable?: boolean;
  includeAllOption?: boolean;
  persist?: boolean;
}

export type OptionFilterConfig =
  | QuickOptionFilterConfig
  | AdvancedOptionFilterConfig
  | TabOptionFilterConfig;

/** 日期范围型统一筛选配置（仅限 advanced） */
export interface DateRangeListFilterConfig extends DateRangeFilterConfig {
  placement: 'advanced';
}

/** 文本输入型统一筛选配置（仅限 advanced） */
export interface TextListFilterConfig {
  type: 'text';
  key: string;
  label: string;
  placeholder?: string;
  keyboardType?: TextInputProps['keyboardType'];
  placement: 'advanced';
  /** 是否参与筛选记忆，默认 true。设为 false 则该字段不会被保存/恢复 */
  persist?: boolean;
}

type BuiltInFilterConfig = OptionFilterConfig | DateRangeListFilterConfig | TextListFilterConfig;
type FilterValues = Record<string, string | undefined>;

/** Controlled values for just the keys owned by a registered filter. */
export interface FilterRendererContext {
  label: string;
  placement: 'quick' | 'advanced';
  values: Readonly<FilterValues>;
  /** Set one or more declared keys together. Set a key to undefined to clear it. */
  setValues: (patch: Readonly<FilterValues>) => void;
}

export type FilterRendererRegistry = Readonly<Record<string, React.ComponentType<never>>>;

interface CustomFilterConfigBase {
  type: 'custom';
  placement: FilterRendererContext['placement'];
  key: string;
  label: string;
  rendererKey: string;
  /** Value keys owned by the filter. Defaults to its own key. */
  valueKeys?: readonly [string, ...string[]];
  persist?: boolean;
  props?: object;
}

type RendererConfig<Props> =
  {} extends Omit<Props, 'filter'>
    ? { props?: Omit<Props, 'filter'> & { filter?: never } }
    : { props: Omit<Props, 'filter'> & { filter?: never } };

/** The registration supplies the component and its public configuration type. */
export type CustomFilterConfig<Registry extends FilterRendererRegistry> = {
  [Key in Extract<keyof Registry, string>]: Registry[Key] extends React.ComponentType<infer Props>
    ? Props extends { filter: infer Context }
      ? FilterRendererContext extends Context
        ? Omit<CustomFilterConfigBase, 'rendererKey' | 'props'> & {
            rendererKey: Key;
          } & RendererConfig<Props>
        : never
      : never
    : never;
}[Extract<keyof Registry, string>];

/** 统一筛选配置项 */
export type ListFilterConfig<Registry extends FilterRendererRegistry = Record<never, never>> =
  BuiltInFilterConfig | CustomFilterConfig<Registry>;

export interface AdvancedFilterExtraArgs {
  values: Record<string, string | undefined>;
  setValue: (key: string, value: string | undefined) => void;
}

interface FilterBarHeaderAction {
  count: number;
  onPress: () => void;
  button: React.ReactElement;
}

interface FilterBarCommonProps {
  /** 高级筛选面板中的业务自定义条件（如需搜索的物料、仓库等实体） */
  advancedExtra?: (args: AdvancedFilterExtraArgs) => React.ReactNode;
  /** 自定义高级条件对应的值 key，用于暂存、应用和统计已选数量 */
  advancedExtraKeys?: string[];
  /** 自定义高级条件中实际参与已选数量统计的 key */
  advancedExtraActiveKeys?: string[];
  /** 当前值 */
  values: Record<string, string | undefined>;
  /** 筛选变化回调 */
  onChange: (values: Record<string, string | undefined>) => void;
  /** Close open pickers and discard drafts when the host's query scope changes. */
  scopeKey?: string | null;
  /** 持久化 key，传入后支持"记住筛选"（如 'equipment'） */
  storageKey?: string;
  /** Allow the shared action to open saved-filter settings even without advanced fields. */
  showTriggerForSavedFilters?: boolean;
  /** 隐藏内联的高级筛选按钮（由外部通过 ref 触发） */
  hideAdvancedButton?: boolean;
  /** Render the row above quick filters and place the shared advanced action there. */
  renderHeader?: (advancedAction: FilterBarHeaderAction | undefined) => React.ReactNode;
  /** Set to false when the enclosing toolbar supplies a divider. */
  quickRowDivider?: boolean;
  /** Independent action beside the scrollable quick filters. */
  quickRowAction?: React.ReactNode;
  /** 额外筛选内容，渲染在快捷筛选行末尾（如 EntityFilterChip） */
  extra?: React.ReactNode;
  /** 行首控制项（如排序） */
  leadingControl?: {
    label: string;
    onPress: () => void;
    active?: boolean;
  };
  /** 高优先级自定义筛选，排在快捷筛选之前；与其共用横向行并保留完整触控高度 */
  leadingExtra?: React.ReactNode;
  /** 记住筛选开关变化回调（通知父组件持久化 tab 等状态） */
  onSaveEnabledChange?: (enabled: boolean) => void;
  /** 初始持久化筛选恢复完成回调 */
  onHydrated?: () => void;
  /** @deprecated Standalone compatibility. Advanced reset should only clear the panel draft. */
  onResetAll?: () => void;
  /** Storage failures are returned to the host instead of becoming unhandled rejections. */
  onStorageError?: (error: unknown) => void | Promise<void>;
}

type LegacyFilterBarProps = {
  /** @deprecated Use `filters` with an explicit `placement`. */
  filters?: never;
  /** @deprecated Use `filters` with `placement: 'quick'`. */
  quickFilters: readonly FilterConfig[];
  /** @deprecated Use `filters` with `placement: 'advanced'`. */
  advancedFilters?: readonly AdvancedFilterConfig[];
  renderers?: never;
};

type UnifiedFilterBarProps<Config> = {
  /** Unified quick/advanced API. Keep primary status tabs in `StatusTabs`. */
  filters: readonly Config[];
  quickFilters?: never;
  advancedFilters?: never;
};

export type FilterBarProps<Registry extends FilterRendererRegistry = Record<never, never>> =
  FilterBarCommonProps & (
    | (UnifiedFilterBarProps<BuiltInFilterConfig> & { renderers?: Registry })
    | (UnifiedFilterBarProps<ListFilterConfig<NoInfer<Registry>>> & { renderers: Registry })
    | LegacyFilterBarProps
  );

type FilterBarImplementationProps = FilterBarCommonProps & (
  | (UnifiedFilterBarProps<BuiltInFilterConfig | CustomFilterConfigBase> & {
      renderers?: FilterRendererRegistry;
    })
  | LegacyFilterBarProps
);

type QuickFilter = FilterConfig | CustomFilterConfigBase;
type AdvancedFilter = AdvancedFilterConfig | AdvancedOptionFilterConfig | CustomFilterConfigBase;

function isCustomFilter(filter: FilterConfig | AdvancedFilter) {
  return 'type' in filter && filter.type === 'custom';
}

function getFilterValueKeys(filter: AdvancedFilter): readonly string[] {
  if (isCustomFilter(filter)) return filter.valueKeys ?? [filter.key];
  if (isDateRange(filter)) {
    const keys = [filter.startKey, filter.endKey];
    if (filter.presetKey) keys.push(filter.presetKey);
    return keys;
  }
  return [filter.key];
}

function getFilterRenderer(
  renderers: FilterRendererRegistry | undefined,
  key: string,
) {
  if (!renderers || !Object.prototype.hasOwnProperty.call(renderers, key)) return undefined;
  // The public props tie this key to its component's props. The dynamic lookup erases that pair.
  return renderers[key] as React.ComponentType<{ filter: FilterRendererContext }>;
}

export interface FilterBarRef {
  openAdvanced: () => void;
  /** 当前是否启用了记住筛选 */
  isSaveEnabled: () => boolean;
}

/** Namespaced key prefixes for library-owned persisted filter state. */
export const FILTER_TAB_PREFIX = 'sunxu_filter_tab_';
export { SAVE_FLAG_PREFIX as FILTER_SAVE_FLAG_PREFIX };

const STORAGE_PREFIX = 'sunxu_filter_';
const SAVE_FLAG_PREFIX = 'sunxu_filter_save_';

const ForwardedFilterBar = React.forwardRef<FilterBarRef, FilterBarImplementationProps>(function FilterBar(
  props,
  ref,
) {
  const {
    advancedExtra,
    advancedExtraKeys = [],
    advancedExtraActiveKeys = advancedExtraKeys,
    values,
    onChange,
    scopeKey,
    storageKey,
    showTriggerForSavedFilters,
    hideAdvancedButton = false,
    renderHeader,
    quickRowDivider = true,
    quickRowAction,
    extra,
    leadingControl,
    leadingExtra,
    onSaveEnabledChange,
    onHydrated,
    onResetAll,
    onStorageError,
    renderers,
  } = props;
  const unifiedFilters = props.filters;
  const legacyQuickFilters = props.quickFilters;
  const legacyAdvancedFilters = props.advancedFilters;
  const quickFilters = useMemo<QuickFilter[]>(() => {
    if (!unifiedFilters) return [...(legacyQuickFilters ?? [])];
    return unifiedFilters.filter(
      (filter): filter is QuickOptionFilterConfig | CustomFilterConfigBase =>
        filter.placement === 'quick',
    );
  }, [legacyQuickFilters, unifiedFilters]);
  const advancedFilters = useMemo<AdvancedFilter[]>(() => {
    if (!unifiedFilters) return [...(legacyAdvancedFilters ?? [])];
    return unifiedFilters.filter((filter) => filter.placement === 'advanced');
  }, [legacyAdvancedFilters, unifiedFilters]);
  const { colors } = useTheme();
  const { height: windowHeight } = useWindowDimensions();
  const { scope, isCurrentScope } = useFilterScope(scopeKey);
  const [dropdown, setDropdown] = useState<{ key: string; scope: typeof scope; top?: number } | null>(null);
  const activeDropdown = dropdown?.scope === scope ? dropdown : null;
  const dropdownFilter = activeDropdown
    ? quickFilters.find((filter): filter is FilterConfig =>
        filter.key === activeDropdown.key && !isCustomFilter(filter))
    : undefined;
  const [advancedScope, setAdvancedScope] = useState<typeof scope | null>(null);
  const advancedVisible = advancedScope === scope;
  const [advancedSession, setAdvancedSession] = useState(0);
  const [advancedPicker, setAdvancedPicker] = useState<{
    key: string;
    scope: typeof scope;
    session: number;
  } | null>(null);
  const currentAdvancedPicker = useRef<typeof advancedPicker>(null);
  const [advancedViewportHeight, setAdvancedViewportHeight] = useState<number>();
  const advancedPickerFilter = advancedVisible && advancedPicker?.scope === scope
    && advancedPicker.session === advancedSession
    ? advancedFilters.find((filter): filter is FilterConfig | AdvancedOptionFilterConfig =>
      filter.key === advancedPicker.key && 'options' in filter)
    : undefined;
  const [savePreference, setSavePreference] = useState<{ key: string; enabled: boolean }>();
  const savePreferenceReady = savePreference !== undefined && savePreference.key === storageKey;
  const saveEnabled = savePreferenceReady && savePreference.enabled;
  const [localAdvanced, setLocalAdvanced] = useState<FilterValues>({});
  const updateAdvanced = useCallback((update: React.SetStateAction<FilterValues>) => {
    if (advancedVisible && isCurrentScope()) setLocalAdvanced(update);
  }, [advancedVisible, isCurrentScope]);
  const dateRangePrefills = useRef<FilterValues[]>([]);
  const quickRowRef = useRef<View>(null);
  const quickOpenRequest = useRef(0);
  const dropdownHeight = Math.min(300, windowHeight * 0.5);
  const dropdownViewport = (filter: FilterConfig) => Math.min(
    dropdownHeight,
    (filter.options.length + (filter.includeAllOption === false ? 0 : 1)) * FILTER_ROW_TOUCH_TARGET + Spacing.xs,
  );
  const viewportTooShort = activeDropdown?.top !== undefined && dropdownFilter
    && activeDropdown.top + dropdownViewport(dropdownFilter) > windowHeight;
  const showQuickSheet = dropdownFilter && (
    activeDropdown?.top === undefined || viewportTooShort || Boolean(dropdownFilter.optionState)
    || canSearchFilterOptions(dropdownFilter.searchable, dropdownFilter.options.length)
  );
  const guardedOptionState = (state?: FilterOptionAvailability): FilterOptionAvailability | undefined =>
    state?.onRetry
      ? { ...state, onRetry: () => { if (isCurrentScope()) state.onRetry?.(); } }
      : state;
  const advancedDateRangeInvalid = useMemo(
    () =>
      advancedFilters.some((filter) => {
        if (isCustomFilter(filter) || !isDateRange(filter)) return false;
        const start = localAdvanced[filter.startKey];
        const end = localAdvanced[filter.endKey];
        return Boolean((start && !end) || (!start && end) || (start && end && start > end));
      }),
    [advancedFilters, localAdvanced],
  );

  const advancedValueKeys = useMemo(
    () => new Set([
      ...advancedExtraKeys,
      ...advancedFilters.flatMap(getFilterValueKeys),
    ]),
    [advancedExtraKeys, advancedFilters],
  );

  const { persistableKeys, optionSets } = useMemo(() => {
    const persistableKeys = new Set<string>();
    const excludedKeys = new Set<string>();
    const optionSets = new Map<string, Set<string>>();
    for (const filter of [...quickFilters, ...advancedFilters]) {
      const excluded = filter.persist === false ||
        (isCustomFilter(filter) && !getFilterRenderer(renderers, filter.rendererKey));
      for (const key of getFilterValueKeys(filter)) {
        (excluded ? excludedKeys : persistableKeys).add(key);
      }
      if ('options' in filter && !filter.optionState?.loading && !filter.optionState?.error) {
        optionSets.set(filter.key, new Set(filter.options.map((option) => option.value)));
      }
    }
    for (const key of excludedKeys) persistableKeys.delete(key);
    return { persistableKeys, optionSets };
  }, [quickFilters, advancedFilters, renderers]);

  // 用 ref 持有最新值，避免恢复 effect 因函数/对象引用变化而重复执行
  const allOptionSetsRef = useRef(optionSets);
  allOptionSetsRef.current = optionSets;
  const persistableKeysRef = useRef(persistableKeys);
  persistableKeysRef.current = persistableKeys;
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onSaveEnabledChangeRef = useRef(onSaveEnabledChange);
  onSaveEnabledChangeRef.current = onSaveEnabledChange;
  const onHydratedRef = useRef(onHydrated);
  onHydratedRef.current = onHydrated;
  const onStorageErrorRef = useRef(onStorageError);
  onStorageErrorRef.current = onStorageError;
  const reportStorageError = useCallback((error: unknown) => {
    const handler = onStorageErrorRef.current;
    if (!handler) {
      console.warn('[Sunxu FilterBar] Filter persistence failed.', error);
      return;
    }
    try {
      void Promise.resolve(handler(error)).catch((callbackError: unknown) => {
        console.error('[Sunxu FilterBar] onStorageError callback failed.', callbackError);
      });
    } catch (callbackError) {
      console.error('[Sunxu FilterBar] onStorageError callback failed.', callbackError);
    }
  }, []);
  const storageWrites = useRef(Promise.resolve());
  const queueStorageWrite = useCallback((write: () => Promise<void>) => {
    storageWrites.current = storageWrites.current.then(write).catch(reportStorageError);
  }, [reportStorageError]);

  // 加载保存的筛选（含失效值验证）
  useEffect(() => {
    if (!storageKey) {
      onHydratedRef.current?.();
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        await storageWrites.current;
        if (cancelled || !isCurrentScope()) return;
        const [saved, flag] = await Promise.all([
          AsyncStorage.getItem(STORAGE_PREFIX + storageKey),
          AsyncStorage.getItem(SAVE_FLAG_PREFIX + storageKey),
        ]);
        if (cancelled || !isCurrentScope()) return;
        const shouldSave = flag === '1';
        setSavePreference({ key: storageKey, enabled: shouldSave });
        onSaveEnabledChangeRef.current?.(shouldSave);
        if (shouldSave && saved) {
          try {
            const parsed: unknown = JSON.parse(saved);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
              throw new Error('Invalid saved filter values.');
            }
            const keys = persistableKeysRef.current;
            const retained = Object.entries(valuesRef.current).filter(([key]) => !keys.has(key));
            const restored = Object.entries(parsed as Record<string, unknown>).filter(
              (entry): entry is [string, string] => {
                const [key, value] = entry;
                return typeof value === 'string' && keys.has(key) &&
                  (allOptionSetsRef.current.get(key)?.has(value) ?? true);
              },
            );
            onChangeRef.current(Object.fromEntries([...retained, ...restored]));
          } catch (error) {
            reportStorageError(error);
          }
        }
      } catch (error) {
        if (!cancelled && isCurrentScope()) {
          setSavePreference({ key: storageKey, enabled: false });
          reportStorageError(error);
        }
      } finally {
        if (!cancelled && isCurrentScope()) onHydratedRef.current?.();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isCurrentScope, reportStorageError, storageKey]);

  const serializeFilterValues = useCallback((vals: FilterValues) => JSON.stringify(
    Object.fromEntries(Object.entries(vals).filter(([key, value]) => value && persistableKeys.has(key))),
  ), [persistableKeys]);

  const persistValues = useCallback(
    (vals: FilterValues) => {
      if (!storageKey || !saveEnabled) return;
      const snapshot = serializeFilterValues(vals);
      queueStorageWrite(() => AsyncStorage.setItem(STORAGE_PREFIX + storageKey, snapshot));
    },
    [storageKey, saveEnabled, queueStorageWrite, serializeFilterValues],
  );

  const closeQuick = useCallback(() => {
    if (!isCurrentScope()) return;
    quickOpenRequest.current++;
    setDropdown(null);
  }, [isCurrentScope]);

  const handleQuickSelect = useCallback(
    (filter: FilterConfig, value: string | undefined) => {
      if (!isCurrentScope()) return;
      const { key } = filter;
      const currentValues = valuesRef.current;
      if (value !== undefined && filter.clearOnReselect === false && currentValues[key] === value) {
        closeQuick();
        return;
      }
      const canClear = filter.includeAllOption !== false;
      const newValues = {
        ...currentValues,
        [key]: currentValues[key] === value && canClear ? undefined : value,
      };
      onChangeRef.current(newValues);
      persistValues(newValues);
      closeQuick();
    },
    [closeQuick, isCurrentScope, persistValues],
  );

  const openQuick = (filter: FilterConfig) => {
    if (!isCurrentScope()) return;
    const request = ++quickOpenRequest.current;
    const session = { key: filter.key, scope };
    if (canSearchFilterOptions(filter.searchable, filter.options.length) || filter.optionState) {
      setDropdown(session);
      return;
    }
    quickRowRef.current?.measure((_x, _y, _width, height, _pageX, pageY) => {
      if (!isCurrentScope() || quickOpenRequest.current !== request) return;
      const top = pageY + height;
      setDropdown(top + dropdownViewport(filter) <= windowHeight ? { ...session, top } : session);
    });
  };

  // 高级筛选
  const openAdvancedPicker = (key: string) => {
    if (!isCurrentScope() || !advancedVisible) return;
    const picker = { key, scope, session: advancedSession };
    Keyboard.dismiss();
    currentAdvancedPicker.current = picker;
    setAdvancedPicker(picker);
  };

  const closeAdvancedPicker = () => {
    if (!isCurrentScope() || !advancedPicker || currentAdvancedPicker.current !== advancedPicker) return;
    currentAdvancedPicker.current = null;
    Keyboard.dismiss();
    setAdvancedPicker(null);
  };

  const selectAdvancedPickerOption = (value: string | undefined) => {
    if (!isCurrentScope() || !advancedPicker || currentAdvancedPicker.current !== advancedPicker) return;
    const { key } = advancedPicker;
    updateAdvanced((draft) => ({ ...draft, [key]: draft[key] === value ? undefined : value }));
    closeAdvancedPicker();
  };

  const closeAdvanced = useCallback(() => {
    if (!isCurrentScope()) return;
    currentAdvancedPicker.current = null;
    setAdvancedPicker(null);
    setAdvancedScope(null);
  }, [isCurrentScope]);

  const openAdvanced = useCallback(() => {
    if (!isCurrentScope()) return;
    const advVals = Object.fromEntries([...advancedValueKeys].map((key) => [key, values[key]]));
    dateRangePrefills.current = [];
    for (const filter of advancedFilters) {
      if (isCustomFilter(filter) || !isDateRange(filter) || !filter.initialValue) continue;
      const { startKey, endKey, presetKey, initialValue } = filter;
      if (values[startKey] || values[endKey]) continue;
      const [start, end] = initialValue.range;
      const prefill: FilterValues = { [startKey]: start, [endKey]: end };
      if (presetKey) prefill[presetKey] = initialValue.presetKey;
      Object.assign(advVals, prefill);
      dateRangePrefills.current.push(prefill);
    }
    currentAdvancedPicker.current = null;
    setAdvancedPicker(null);
    setLocalAdvanced(advVals);
    setAdvancedSession((session) => session + 1);
    setAdvancedScope(scope);
  }, [advancedFilters, advancedValueKeys, isCurrentScope, scope, values]);

  const handleAdvancedApply = useCallback(() => {
    if (!isCurrentScope() || !advancedVisible || advancedDateRangeInvalid) return;
    const newValues = { ...valuesRef.current };
    const unchangedPrefillKeys = new Set(dateRangePrefills.current.flatMap((prefill) => {
      const keys = Object.keys(prefill);
      return keys.every((key) => localAdvanced[key] === prefill[key]) ? keys : [];
    }));
    for (const key of advancedValueKeys) {
      if (unchangedPrefillKeys.has(key)) continue;
      const value = localAdvanced[key];
      if (value) newValues[key] = value;
      else delete newValues[key];
    }
    onChangeRef.current(newValues);
    persistValues(newValues);
    closeAdvanced();
  }, [
    advancedValueKeys,
    advancedVisible,
    closeAdvanced,
    isCurrentScope,
    localAdvanced,
    persistValues,
    advancedDateRangeInvalid,
  ]);

  const handleAdvancedReset = useCallback(() => {
    if (!isCurrentScope() || !advancedVisible) return;
    setLocalAdvanced({});
    onResetAll?.();
  }, [advancedVisible, isCurrentScope, onResetAll]);

  const handleSaveToggle = useCallback(
    (enabled: boolean) => {
      if (!isCurrentScope() || !storageKey) return;
      setSavePreference({ key: storageKey, enabled });
      onSaveEnabledChange?.(enabled);
      const snapshot = enabled ? serializeFilterValues(values) : undefined;
      queueStorageWrite(async () => {
        if (snapshot !== undefined) {
          await AsyncStorage.multiSet([
            [SAVE_FLAG_PREFIX + storageKey, '1'],
            [STORAGE_PREFIX + storageKey, snapshot],
          ]);
        } else {
          await AsyncStorage.setItem(SAVE_FLAG_PREFIX + storageKey, '0');
          await AsyncStorage.removeItem(STORAGE_PREFIX + storageKey);
        }
      });
    },
    [isCurrentScope, storageKey, values, onSaveEnabledChange, queueStorageWrite, serializeFilterValues],
  );

  const advancedActiveCount =
    advancedFilters.filter((filter) => getFilterValueKeys(filter).some((key) => values[key])).length +
    [...new Set(advancedExtraActiveKeys)].filter((key) =>
      values[key] && !advancedFilters.some((filter) => getFilterValueKeys(filter).includes(key)),
    ).length;
  const hasSavedFiltersTrigger = Boolean(storageKey && showTriggerForSavedFilters);
  const advancedAction = advancedFilters.length > 0 || advancedExtra || hasSavedFiltersTrigger ? {
    count: advancedActiveCount,
    onPress: openAdvanced,
    button: (
      <FilterActionButton
        iconOnly
        appearance="plain"
        active={hasSavedFiltersTrigger && saveEnabled}
        count={advancedActiveCount}
        onPress={openAdvanced}
        accessibilityLabel={advancedActiveCount > 0
          ? `高级筛选，${advancedActiveCount}项已选`
          : '打开高级筛选'}
      />
    ),
  } : undefined;
  const inlineAdvancedAction = !hideAdvancedButton && !renderHeader ? advancedAction : undefined;

  useImperativeHandle(ref, () => ({ openAdvanced, isSaveEnabled: () => saveEnabled }), [
    openAdvanced,
    saveEnabled,
  ]);

  const quickRowHeight = FILTER_ROW_TOUCH_TARGET;

  const renderCustomFilter = (filter: CustomFilterConfigBase) => {
    const Renderer = getFilterRenderer(renderers, filter.rendererKey);
    if (!Renderer) {
      return (
        <Text style={{ color: colors.textSecondary }} accessibilityRole="alert">
          {filter.placement === 'quick' ? `${filter.label}暂不可用` : '暂不可用'}
        </Text>
      );
    }
    const keys = getFilterValueKeys(filter);
    const isQuick = filter.placement === 'quick';
    const source = isQuick ? values : localAdvanced;
    const context: FilterRendererContext = {
      label: filter.label,
      placement: filter.placement,
      values: Object.fromEntries(keys.map((key) => [key, source[key]])),
      setValues: (patch) => {
        if (!isCurrentScope()) return;
        const entries = Object.entries(patch).filter(([key, value]) =>
          keys.includes(key) && (value === undefined || typeof value === 'string'),
        );
        if (entries.length === 0) return;
        const changes = Object.fromEntries(entries);
        if (isQuick) {
          const next = { ...valuesRef.current, ...changes };
          onChangeRef.current(next);
          persistValues(next);
        } else {
          updateAdvanced((current) => ({ ...current, ...changes }));
        }
      },
    };
    return <Renderer {...filter.props} filter={context} />;
  };

  return (
    <>
      {renderHeader?.(advancedAction)}
      {(quickFilters.length > 0 ||
        (!renderHeader && advancedExtra) ||
        leadingControl ||
        leadingExtra ||
        extra ||
        quickRowAction ||
        inlineAdvancedAction) && (
        <View
          ref={quickRowRef}
          style={[
            styles.quickRow,
            quickRowDivider && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
            { height: quickRowHeight },
          ]}
        >
          <ScrollView
            style={[styles.quickScroll, { height: quickRowHeight }]}
            horizontal
            showsHorizontalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={[styles.quickScrollContent, { height: quickRowHeight }]}
          >
            {leadingControl && (
              <FilterQuickControl
                label={leadingControl.label}
                active={leadingControl.active}
                onPress={leadingControl.onPress}
                accessibilityLabel={`${leadingControl.label}，点击选择排序方式`}
              />
            )}

            {leadingExtra}

            {quickFilters.map((filter) => {
              if (isCustomFilter(filter)) {
                return (
                  <React.Fragment key={JSON.stringify({ key: filter.key, scopeKey })}>
                    {renderCustomFilter(filter)}
                  </React.Fragment>
                );
              }
              const selected = values[filter.key];
              const selectedLabel = filter.options.find((o) => o.value === selected)?.label;
              const isOpen = activeDropdown?.key === filter.key;
              return (
                <FilterQuickControl
                  key={filter.key}
                  label={selectedLabel || filter.label}
                  active={Boolean(selected)}
                  expanded={isOpen}
                  onPress={() => { if (isOpen) closeQuick(); else openQuick(filter); }}
                  accessibilityLabel={selectedLabel ? `${filter.label}：${selectedLabel}` : filter.label}
                />
              );
            })}

            {extra}
          </ScrollView>
          {quickRowAction ? <View style={styles.quickRowAction}>{quickRowAction}</View> : null}
          {/* 高级筛选按钮固定在最右侧，仅保留无背景图标 */}
          {inlineAdvancedAction && (
            <View style={[styles.advancedAction, { height: quickRowHeight }]}>
              {inlineAdvancedAction.button}
            </View>
          )}
        </View>
      )}

      {activeDropdown && dropdownFilter && (
        showQuickSheet ? (
          <FilterQuickOptions
            key={dropdownFilter.key}
            filter={{ ...dropdownFilter, optionState: guardedOptionState(dropdownFilter.optionState) }}
            value={values[dropdownFilter.key]}
            onSelect={(value) => handleQuickSelect(dropdownFilter, value)}
            onClose={closeQuick}
          />
        ) : (
          <Modal transparent visible animationType="fade" onRequestClose={closeQuick}>
            <Pressable style={StyleSheet.absoluteFill} onPress={closeQuick} accessible={false} />
            <View
              style={[
                styles.dropdownPanel,
                { backgroundColor: colors.surface, top: activeDropdown.top, maxHeight: dropdownHeight },
              ]}
            >
              <ScrollView
                style={{ maxHeight: dropdownHeight }}
                contentContainerStyle={styles.dropdownContent}
                bounces={false}
              >
                {dropdownFilter.includeAllOption !== false && (
                  <FilterQuickOptionRow
                    label="全部"
                    fieldLabel={dropdownFilter.label}
                    checked={!values[dropdownFilter.key]}
                    onPress={() => handleQuickSelect(dropdownFilter, undefined)}
                  />
                )}
                {dropdownFilter.options.map((option) => (
                  <FilterQuickOptionRow
                    key={option.value}
                    label={option.label}
                    fieldLabel={dropdownFilter.label}
                    checked={values[dropdownFilter.key] === option.value}
                    onPress={() => handleQuickSelect(dropdownFilter, option.value)}
                  />
                ))}
              </ScrollView>
            </View>
          </Modal>
        )
      )}

      {/* 高级筛选：筛选项独立滚动，重置/应用固定在弹层底部。 */}
      <FullScreenModal
        visible={advancedVisible}
        onClose={advancedPickerFilter ? closeAdvancedPicker : closeAdvanced}
        title={advancedPickerFilter?.label ?? '高级筛选'}
        closeAccessibilityLabel={advancedPickerFilter ? '返回高级筛选' : undefined}
        bodyMode="fill"
        avoidKeyboard
        footer={advancedPickerFilter ? undefined : (
          <View style={styles.advFooterContent}>
            {storageKey && (
              <View style={[styles.saveFooterRow, { borderBottomColor: colors.border }]}>
                <View style={styles.saveCopy}>
                  <Text style={[styles.saveLabel, { color: colors.text }]}>记住筛选条件</Text>
                  <Text style={[styles.saveHint, { color: colors.textSecondary }]}>
                    下次进入页面自动应用
                  </Text>
                </View>
                <SwitchControl
                  value={saveEnabled}
                  onValueChange={handleSaveToggle}
                  disabled={!savePreferenceReady}
                  accessibilityLabel="记住筛选条件"
                  accessibilityHint="开启后，下次进入页面自动应用已保存的筛选条件"
                />
              </View>
            )}
            <View style={styles.advFooter}>
              <ActionButton
                variant="outlined"
                style={styles.advFooterButton}
                onPress={handleAdvancedReset}
                accessibilityLabel="重置高级筛选"
              >
                重置
              </ActionButton>
              <ActionButton
                variant={advancedDateRangeInvalid ? 'secondary' : 'primary'}
                style={styles.advFooterButton}
                onPress={handleAdvancedApply}
                disabled={advancedDateRangeInvalid}
                accessibilityLabel="应用高级筛选"
                accessibilityHint={advancedDateRangeInvalid ? '请检查日期范围的开始与结束日期' : undefined}
              >
                应用
              </ActionButton>
            </View>
          </View>
        )}
      >
        <View style={styles.advBody}>
          <View
            style={[
              styles.advBody,
              advancedPickerFilter && [styles.advDraftBehindPicker, { height: advancedViewportHeight }],
            ]}
            pointerEvents={advancedPickerFilter ? 'none' : 'auto'}
            accessibilityElementsHidden={Boolean(advancedPickerFilter)}
            importantForAccessibility={advancedPickerFilter ? 'no-hide-descendants' : 'auto'}
            onLayout={({ nativeEvent }) => {
              if (!advancedPickerFilter) setAdvancedViewportHeight(nativeEvent.layout.height);
            }}
          >
            <KeyboardAwareScrollView
              style={styles.advBody}
              contentContainerStyle={styles.advContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
              bottomOffset={20}
            >
              {/* 筛选项 */}
              {advancedFilters.map((filter, index) => (
                <View
                  key={filter.key}
                  style={[
                    styles.advGroup,
                    index > 0 && styles.advGroupDivider,
                    index > 0 && { borderTopColor: colors.border },
                  ]}
                >
                  <Text style={[styles.advLabel, { color: colors.text }]}>{filter.label}</Text>
                  {isCustomFilter(filter) ? renderCustomFilter(filter) : isDateRange(filter) ? (
                    <View style={styles.dateRangeGroup}>
                      <View style={styles.dateRangeRow}>
                        <DatePickerField
                          label=""
                          compact
                          value={localAdvanced[filter.startKey]}
                          onChange={(value) =>
                            updateAdvanced((current) => ({
                              ...current,
                              [filter.startKey]: value,
                              ...(filter.presetKey ? { [filter.presetKey]: undefined } : {}),
                            }))
                          }
                          placeholder="开始日期"
                          maximumDate={localAdvanced[filter.endKey] || undefined}
                          containerStyle={styles.dateField}
                        />
                        <Text style={[styles.dateRangeSep, { color: colors.textMuted }]}>—</Text>
                        <DatePickerField
                          label=""
                          compact
                          value={localAdvanced[filter.endKey]}
                          onChange={(value) =>
                            updateAdvanced((current) => ({
                              ...current,
                              [filter.endKey]: value,
                              ...(filter.presetKey ? { [filter.presetKey]: undefined } : {}),
                            }))
                          }
                          placeholder="结束日期"
                          minimumDate={localAdvanced[filter.startKey] || undefined}
                          containerStyle={styles.dateField}
                        />
                      </View>
                      <DateRangeQuickSelect
                        value={[localAdvanced[filter.startKey], localAdvanced[filter.endKey]]}
                        presets={filter.presets}
                        selectedPresetKey={filter.presetKey ? localAdvanced[filter.presetKey] ?? null : undefined}
                        onSelect={([startDate, endDate], presetKey) => {
                          updateAdvanced((current) => ({
                            ...current,
                            [filter.startKey]: startDate,
                            [filter.endKey]: endDate,
                            ...(filter.presetKey ? { [filter.presetKey]: presetKey } : {}),
                          }));
                        }}
                      />
                    </View>
                  ) : isTextFilter(filter) ? (
                    <FormField
                      label=""
                      value={localAdvanced[filter.key]}
                      onChangeText={(value) =>
                        updateAdvanced((current) => ({
                          ...current,
                          [filter.key]: value,
                        }))
                      }
                      placeholder={filter.placeholder}
                      keyboardType={filter.keyboardType}
                      accessibilityLabel={filter.label}
                    />
                  ) : (
                    <FilterOptionGroup
                      key={advancedSession}
                      label={filter.label}
                      options={filter.options}
                      value={localAdvanced[filter.key]}
                      collapsedRows={'optionGrid' in filter ? filter.optionGrid?.collapsedRows : undefined}
                      optionState={guardedOptionState(filter.optionState)}
                      onOpenOptions={canSearchFilterOptions(filter.searchable, filter.options.length)
                        ? () => openAdvancedPicker(filter.key)
                        : undefined}
                      onSelect={(value) =>
                        updateAdvanced((prev) => ({
                          ...prev,
                          [filter.key]: prev[filter.key] === value ? undefined : value,
                        }))
                      }
                    />
                  )}
                </View>
              ))}

              {advancedExtra?.({
                values: localAdvanced,
                setValue: (key, value) =>
                  updateAdvanced((current) => ({ ...current, [key]: value })),
              })}
            </KeyboardAwareScrollView>
          </View>
          {advancedPickerFilter && (
            <FilterOptionPickerBody
              key={advancedPickerFilter.key}
              filter={{ ...advancedPickerFilter, searchable: true, optionState: guardedOptionState(advancedPickerFilter.optionState) }}
              value={localAdvanced[advancedPickerFilter.key]}
              includeAllOption
              clearUnavailable={false}
              onSelect={selectAdvancedPickerOption}
            />
          )}
        </View>
      </FullScreenModal>
    </>
  );
});

// forwardRef retains the runtime ref API, but does not carry the registry generic.
export const FilterBar = ForwardedFilterBar as <
  Registry extends FilterRendererRegistry = Record<never, never>,
>(props: FilterBarProps<Registry> & React.RefAttributes<FilterBarRef>) => React.ReactNode;

const styles = StyleSheet.create({
  // --- 快捷筛选行 ---
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: FILTER_ROW_TOUCH_TARGET,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 0,
  },
  quickScroll: {
    flex: 1,
    height: FILTER_ROW_TOUCH_TARGET,
  },
  advancedAction: {
    height: FILTER_ROW_TOUCH_TARGET,
    alignItems: 'center',
    marginLeft: Spacing.xs,
  },
  quickRowAction: {
    flexShrink: 0,
    marginLeft: Spacing.xs,
  },
  quickScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    height: FILTER_ROW_TOUCH_TARGET,
    gap: Spacing.xs,
    paddingRight: Spacing.sm,
  },
  // --- 下拉面板 ---
  dropdownPanel: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderBottomLeftRadius: Radius.md,
    borderBottomRightRadius: Radius.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  dropdownContent: {
    paddingBottom: Spacing.xs,
  },

  // --- 高级筛选弹窗 ---
  advBody: { flex: 1 },
  advContent: { padding: Spacing.md, gap: Spacing.sm },
  advDraftBehindPicker: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    opacity: 0,
  },
  advFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  advFooterContent: {
    width: '100%',
    gap: Spacing.sm,
  },
  advFooterButton: {
    flex: 1,
  },
  advGroup: {
    marginTop: Spacing.md,
  },
  advGroupDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: Spacing.md,
  },
  advLabel: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    marginBottom: 6,
  },
  // --- 日期范围 ---
  dateRangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dateRangeGroup: {
    gap: Spacing.xs,
  },
  dateField: {
    flex: 1,
  },
  dateRangeSep: {
    fontSize: FontSize.xs,
  },

  // --- 记住筛选 ---
  saveFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET_ANDROID,
    paddingBottom: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  saveCopy: {
    flex: 1,
    minWidth: 0,
    marginRight: Spacing.sm,
  },
  saveLabel: {
    fontSize: FontSize.base,
    fontWeight: '500',
  },
  saveHint: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
});
