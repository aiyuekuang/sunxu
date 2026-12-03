import { Ionicons } from '@expo/vector-icons';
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
  Dimensions,
  Modal,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  type TextInputProps,
} from 'react-native';
import { FontSize, MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID, Radius, Spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { ActionButton } from './ActionButton';
import { AppText as Text } from './AppText';
import { DatePickerField } from './DatePickerField';
import { DateRangeQuickSelect } from './DateRangeQuickSelect';
import { FilterActionButton } from './FilterActionButton';
import { FilterQuickControl } from './FilterQuickControl';
import { FormField } from './FormField';
import { FullScreenModal } from './FullScreenModal';
import { SelectableChip } from './SelectableChip';
import { SwitchControl } from './SwitchControl';

const FILTER_ROW_TOUCH_TARGET =
  Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET;

export interface FilterOption {
  label: string;
  value: string;
}

/** @deprecated Use `OptionFilterConfig` with `placement: 'quick'`. */
export interface FilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
  /** 是否在快捷下拉中显示“全部”选项，默认 true */
  includeAllOption?: boolean;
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
export interface QuickOptionFilterConfig {
  /** Optional for compatibility with host filter configs created before the unified API. */
  type?: 'option';
  key: string;
  label: string;
  options: FilterOption[];
  placement: 'quick';
  includeAllOption?: boolean;
  /** 是否参与筛选记忆，默认 true。设为 false 则该字段不会被保存/恢复 */
  persist?: boolean;
}

/** Advanced option groups always show their available options directly. */
export interface AdvancedOptionFilterConfig {
  /** Optional for compatibility with host filter configs created before the unified API. */
  type?: 'option';
  key: string;
  label: string;
  options: FilterOption[];
  placement: 'advanced';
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
export interface DateRangeListFilterConfig {
  type: 'date_range';
  key: string;
  label: string;
  startKey: string;
  endKey: string;
  placement: 'advanced';
  /** 是否参与筛选记忆，默认 true。设为 false 则该字段不会被保存/恢复 */
  persist?: boolean;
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

/** 统一筛选配置项 */
export type ListFilterConfig = OptionFilterConfig | DateRangeListFilterConfig | TextListFilterConfig;

export interface AdvancedFilterExtraArgs {
  values: Record<string, string | undefined>;
  setValue: (key: string, value: string | undefined) => void;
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
  /** 持久化 key，传入后支持"记住筛选"（如 'equipment'） */
  storageKey?: string;
  /** 隐藏内联的高级筛选按钮（由外部通过 ref 触发） */
  hideAdvancedButton?: boolean;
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
  /** 重置全部筛选（包括快捷筛选和页面外部状态） */
  onResetAll?: () => void;
  /** Storage failures are returned to the host instead of becoming unhandled rejections. */
  onStorageError?: (error: unknown) => void | Promise<void>;
}

export type FilterBarProps = FilterBarCommonProps & (
  | {
      /** Unified quick/advanced API. Keep primary status tabs in `StatusTabs`. */
      filters: readonly ListFilterConfig[];
      quickFilters?: never;
      advancedFilters?: never;
    }
  | {
      /** @deprecated Use `filters` with an explicit `placement`. */
      filters?: never;
      /** @deprecated Use `filters` with `placement: 'quick'`. */
      quickFilters: readonly FilterConfig[];
      /** @deprecated Use `filters` with `placement: 'advanced'`. */
      advancedFilters?: readonly AdvancedFilterConfig[];
    }
);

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

export const FilterBar = React.forwardRef<FilterBarRef, FilterBarProps>(function FilterBar(
  props,
  ref,
) {
  const {
    advancedExtra,
    advancedExtraKeys = [],
    advancedExtraActiveKeys = advancedExtraKeys,
    values,
    onChange,
    storageKey,
    hideAdvancedButton = false,
    extra,
    leadingControl,
    leadingExtra,
    onSaveEnabledChange,
    onHydrated,
    onResetAll,
    onStorageError,
  } = props;
  const unifiedFilters = props.filters;
  const legacyQuickFilters = props.quickFilters;
  const legacyAdvancedFilters = props.advancedFilters;
  const quickFilters = useMemo<FilterConfig[]>(() => {
    if (!unifiedFilters) return [...(legacyQuickFilters ?? [])];
    return unifiedFilters
      .filter(
        (filter): filter is QuickOptionFilterConfig =>
          filter.placement === 'quick' && (filter.type === undefined || filter.type === 'option'),
      )
      .map(({ key, label, options, includeAllOption, persist }) => ({
        key,
        label,
        options: [...options],
        includeAllOption,
        persist,
      }));
  }, [legacyQuickFilters, unifiedFilters]);
  const advancedFilters = useMemo<AdvancedFilterConfig[]>(() => {
    if (!unifiedFilters) return [...(legacyAdvancedFilters ?? [])];
    return unifiedFilters
      .filter((filter) => filter.placement === 'advanced')
      .map((filter): AdvancedFilterConfig => {
        if (filter.type && filter.type !== 'option') return filter;
        return {
          key: filter.key,
          label: filter.label,
          options: [...filter.options],
          persist: filter.persist,
        };
      });
  }, [legacyAdvancedFilters, unifiedFilters]);
  const { colors } = useTheme();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [advancedVisible, setAdvancedVisible] = useState(false);
  const [saveEnabled, setSaveEnabled] = useState(false);
  const [localAdvanced, setLocalAdvanced] = useState<Record<string, string | undefined>>({});
  const quickRowRef = useRef<View>(null);
  const [dropdownTop, setDropdownTop] = useState(140);
  const advancedDateRangeInvalid = useMemo(
    () =>
      advancedFilters.some((filter) => {
        if (!isDateRange(filter)) return false;
        const start = localAdvanced[filter.startKey];
        const end = localAdvanced[filter.endKey];
        return Boolean((start && !end) || (!start && end) || (start && end && start > end));
      }),
    [advancedFilters, localAdvanced],
  );

  // 构建所有选项型筛选的 options 索引，用于验证失效值
  const allOptionSets = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const f of quickFilters) {
      map.set(f.key, new Set(f.options.map((o) => o.value)));
    }
    if (advancedFilters) {
      for (const f of advancedFilters) {
        if (!isDateRange(f) && !isTextFilter(f)) {
          map.set(f.key, new Set(f.options.map((o) => o.value)));
        }
      }
    }
    return map;
  }, [quickFilters, advancedFilters]);

  // 构建允许恢复/持久化的 key 集合，避免旧版本残留筛选在当前页面中“隐身生效”
  const persistableKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const f of quickFilters) {
      if (f.persist !== false) keys.add(f.key);
    }
    if (advancedFilters) {
      for (const f of advancedFilters) {
        if (f.persist === false) continue;
        if (isDateRange(f)) {
          keys.add(f.startKey);
          keys.add(f.endKey);
        } else {
          keys.add(f.key);
        }
      }
    }
    return keys;
  }, [quickFilters, advancedFilters]);

  // 构建不参与持久化的 key 集合（只看 persist: false）
  const nonPersistKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const f of quickFilters) {
      if (f.persist === false) keys.add(f.key);
    }
    if (advancedFilters) {
      for (const f of advancedFilters) {
        if (f.persist === false) {
          if (isDateRange(f)) {
            keys.add(f.startKey);
            keys.add(f.endKey);
          } else {
            keys.add(f.key);
          }
        }
      }
    }
    return keys;
  }, [quickFilters, advancedFilters]);

  // 文本输入型高级筛选的 key：自动并入暂存/应用/计数，业务无需再维护 advancedExtraKeys
  const textFilterKeys = useMemo(
    () => (advancedFilters ?? []).filter(isTextFilter).map((f) => f.key),
    [advancedFilters],
  );
  const allExtraKeys = useMemo(
    () => [...advancedExtraKeys, ...textFilterKeys],
    [advancedExtraKeys, textFilterKeys],
  );
  const allExtraActiveKeys = useMemo(
    () => [...advancedExtraActiveKeys, ...textFilterKeys],
    [advancedExtraActiveKeys, textFilterKeys],
  );

  // 用 ref 持有最新值，避免恢复 effect 因函数/对象引用变化而重复执行
  const allOptionSetsRef = useRef(allOptionSets);
  allOptionSetsRef.current = allOptionSets;
  const persistableKeysRef = useRef(persistableKeys);
  persistableKeysRef.current = persistableKeys;
  const nonPersistKeysRef = useRef(nonPersistKeys);
  nonPersistKeysRef.current = nonPersistKeys;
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

  // 加载保存的筛选（含失效值验证）
  useEffect(() => {
    if (!storageKey) {
      onHydratedRef.current?.();
      return;
    }
    (async () => {
      try {
        const [saved, flag] = await Promise.all([
          AsyncStorage.getItem(STORAGE_PREFIX + storageKey),
          AsyncStorage.getItem(SAVE_FLAG_PREFIX + storageKey),
        ]);
        const shouldSave = flag === '1';
        setSaveEnabled(shouldSave);
        onSaveEnabledChangeRef.current?.(shouldSave);
        if (shouldSave && saved) {
          try {
            const parsed = JSON.parse(saved) as Record<string, string>;
            // 验证：排除不持久化的字段 + 选项型筛选检查失效值
            const validated: Record<string, string> = {};
            for (const [key, value] of Object.entries(parsed)) {
              // 跳过不参与持久化的字段（如日期范围）
              if (nonPersistKeysRef.current.has(key)) continue;
              // 丢弃当前页面配置中不存在的旧筛选 key，避免隐藏筛选继续生效
              if (!persistableKeysRef.current.has(key)) continue;
              const optionSet = allOptionSetsRef.current.get(key);
              if (optionSet) {
                // 选项型筛选：值必须存在于当前选项中
                if (optionSet.has(value)) {
                  validated[key] = value;
                }
              } else {
                // 其他类型：保留原值
                validated[key] = value;
              }
            }
            onChangeRef.current(validated);
          } catch (error) {
            reportStorageError(error);
          }
        }
      } catch (error) {
        reportStorageError(error);
      } finally {
        onHydratedRef.current?.();
      }
    })();
  }, [reportStorageError, storageKey]);

  // 保存筛选值（自动排除 nonPersistKeys 中的字段）
  const persistValues = useCallback(
    async (vals: Record<string, string | undefined>, force = false) => {
      if (!storageKey || (!saveEnabled && !force)) return;
      const cleaned: Record<string, string> = {};
      for (const [k, v] of Object.entries(vals)) {
        if (v && !nonPersistKeys.has(k)) cleaned[k] = v;
      }
      try {
        await AsyncStorage.setItem(STORAGE_PREFIX + storageKey, JSON.stringify(cleaned));
      } catch (error) {
        reportStorageError(error);
      }
    },
    [storageKey, saveEnabled, nonPersistKeys, reportStorageError],
  );

  // 快捷筛选点击
  const handleQuickSelect = useCallback(
    (key: string, value: string) => {
      const filter = quickFilters.find((item) => item.key === key);
      const canClear = filter?.includeAllOption !== false;
      const newValues = {
        ...values,
        [key]: values[key] === value && canClear ? undefined : value,
      };
      onChange(newValues);
      persistValues(newValues);
      setActiveDropdown(null);
    },
    [quickFilters, values, onChange, persistValues],
  );

  // 高级筛选
  const openAdvanced = useCallback(() => {
    const advVals: Record<string, string | undefined> = {};
    advancedFilters.forEach((f) => {
      if (isDateRange(f)) {
        advVals[f.startKey] = values[f.startKey];
        advVals[f.endKey] = values[f.endKey];
      } else {
        advVals[f.key] = values[f.key];
      }
    });
    for (const key of allExtraKeys) {
      advVals[key] = values[key];
    }
    setLocalAdvanced(advVals);
    setAdvancedVisible(true);
  }, [allExtraKeys, advancedFilters, values]);

  const handleAdvancedApply = useCallback(() => {
    if (advancedDateRangeInvalid) return;
    const newValues = { ...values };
    advancedFilters.forEach((f) => {
      if (isDateRange(f)) {
        const sv = localAdvanced[f.startKey];
        const ev = localAdvanced[f.endKey];
        if (sv) newValues[f.startKey] = sv;
        else delete newValues[f.startKey];
        if (ev) newValues[f.endKey] = ev;
        else delete newValues[f.endKey];
      } else {
        const v = localAdvanced[f.key];
        if (v) newValues[f.key] = v;
        else delete newValues[f.key];
      }
    });
    for (const key of allExtraKeys) {
      const value = localAdvanced[key];
      if (value) newValues[key] = value;
      else delete newValues[key];
    }
    onChange(newValues);
    persistValues(newValues);
    setAdvancedVisible(false);
  }, [
    allExtraKeys,
    values,
    localAdvanced,
    advancedFilters,
    onChange,
    persistValues,
    advancedDateRangeInvalid,
  ]);

  const handleAdvancedReset = useCallback(() => {
    setLocalAdvanced({});
    onResetAll?.();
  }, [onResetAll]);

  const handleSaveToggle = useCallback(
    async (enabled: boolean) => {
      setSaveEnabled(enabled);
      onSaveEnabledChange?.(enabled);
      if (storageKey) {
        try {
          await AsyncStorage.setItem(SAVE_FLAG_PREFIX + storageKey, enabled ? '1' : '0');
          if (!enabled) {
            await AsyncStorage.removeItem(STORAGE_PREFIX + storageKey);
          } else {
            await persistValues(values, true);
          }
        } catch (error) {
          reportStorageError(error);
        }
      }
    },
    [storageKey, values, persistValues, onSaveEnabledChange, reportStorageError],
  );

  const advancedActiveCount =
    advancedFilters.filter((f) =>
      isDateRange(f) ? values[f.startKey] || values[f.endKey] : values[f.key],
    ).length + allExtraActiveKeys.filter((key) => values[key]).length;

  useImperativeHandle(ref, () => ({ openAdvanced, isSaveEnabled: () => saveEnabled }), [
    openAdvanced,
    saveEnabled,
  ]);

  const quickRowHeight = FILTER_ROW_TOUCH_TARGET;

  return (
    <>
      {/* 快捷筛选行：仅在有可见内容时渲染。高级筛选按钮隐藏时由调用方提供入口，
          不能只为 advancedFilters 存在就撑出一条空行 */}
      {(quickFilters.length > 0 ||
        advancedExtra ||
        leadingControl ||
        leadingExtra ||
        extra ||
        (!hideAdvancedButton && advancedFilters.length > 0)) && (
        <View
          ref={quickRowRef}
          style={[styles.quickRow, { borderBottomColor: colors.border, height: quickRowHeight }]}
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
              const selected = values[filter.key];
              const selectedLabel = filter.options.find((o) => o.value === selected)?.label;
              const isOpen = activeDropdown === filter.key;
              return (
                <FilterQuickControl
                  key={filter.key}
                  label={selectedLabel || filter.label}
                  active={Boolean(selected)}
                  expanded={isOpen}
                  onPress={() => {
                    if (isOpen) {
                      setActiveDropdown(null);
                    } else {
                      quickRowRef.current?.measure((_fx, _fy, _w, _h, _px, py) => {
                        setDropdownTop(py + _h);
                        setActiveDropdown(filter.key);
                      });
                    }
                  }}
                  accessibilityLabel={selectedLabel || filter.label}
                />
              );
            })}

            {extra}
          </ScrollView>
          {/* 高级筛选按钮固定在最右侧，仅保留无背景图标 */}
          {!hideAdvancedButton && (advancedFilters.length > 0 || advancedExtra) && (
            <View style={[styles.advancedAction, { height: quickRowHeight }]}>
              <FilterActionButton
                iconOnly
                size="compact"
                appearance="plain"
                count={advancedActiveCount}
                onPress={openAdvanced}
                accessibilityLabel="打开高级筛选"
              />
            </View>
          )}
        </View>
      )}

      {/* 下拉选项面板 */}
      {activeDropdown && (
        <Modal
          transparent
          visible
          animationType="fade"
          onRequestClose={() => setActiveDropdown(null)}
        >
          <Pressable style={styles.dropdownOverlay} onPress={() => setActiveDropdown(null)}>
            <View
              style={[styles.dropdownPanel, { backgroundColor: colors.surface, top: dropdownTop }]}
            >
              {(() => {
                const filter = quickFilters.find((f) => f.key === activeDropdown);
                if (!filter) return null;
                return (
                  <ScrollView
                    style={styles.dropdownContent}
                    bounces={false}
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled
                  >
                    {filter.includeAllOption !== false && (
                      <TouchableOpacity
                        style={[styles.dropdownItem, { borderBottomColor: colors.border }]}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: !values[filter.key] }}
                        onPress={() => {
                          onChange({ ...values, [filter.key]: undefined });
                          persistValues({ ...values, [filter.key]: undefined });
                          setActiveDropdown(null);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownItemText,
                            { color: !values[filter.key] ? colors.primary : colors.text },
                          ]}
                        >
                          全部
                        </Text>
                        {!values[filter.key] && (
                          <Ionicons name="checkmark" size={18} color={colors.primary} />
                        )}
                      </TouchableOpacity>
                    )}
                    {filter.options.map((opt) => {
                      const isSel = values[filter.key] === opt.value;
                      return (
                        <TouchableOpacity
                          key={opt.value}
                          style={[styles.dropdownItem, { borderBottomColor: colors.border }]}
                          accessibilityRole="radio"
                          accessibilityState={{ selected: isSel }}
                          onPress={() => handleQuickSelect(filter.key, opt.value)}
                        >
                          <Text
                            style={[
                              styles.dropdownItemText,
                              { color: isSel ? colors.primary : colors.text },
                            ]}
                          >
                            {opt.label}
                          </Text>
                          {isSel && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                );
              })()}
            </View>
          </Pressable>
        </Modal>
      )}

      {/* 高级筛选：筛选项独立滚动，重置/应用固定在弹层底部。 */}
      <FullScreenModal
        visible={advancedVisible}
        onClose={() => setAdvancedVisible(false)}
        title="高级筛选"
        footer={(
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
            {isDateRange(filter) ? (
              <View style={styles.dateRangeGroup}>
                <View style={styles.dateRangeRow}>
                  <DatePickerField
                    label=""
                    compact
                    value={localAdvanced[filter.startKey]}
                    onChange={(value) =>
                      setLocalAdvanced((current) => ({
                        ...current,
                        [filter.startKey]: value,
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
                      setLocalAdvanced((current) => ({
                        ...current,
                        [filter.endKey]: value,
                      }))
                    }
                    placeholder="结束日期"
                    minimumDate={localAdvanced[filter.startKey] || undefined}
                    containerStyle={styles.dateField}
                  />
                </View>
                <DateRangeQuickSelect
                  value={[localAdvanced[filter.startKey], localAdvanced[filter.endKey]]}
                  onSelect={([startDate, endDate]) => {
                    setLocalAdvanced((current) => ({
                      ...current,
                      [filter.startKey]: startDate,
                      [filter.endKey]: endDate,
                    }));
                  }}
                />
              </View>
            ) : isTextFilter(filter) ? (
              <FormField
                label=""
                value={localAdvanced[filter.key]}
                onChangeText={(value) =>
                  setLocalAdvanced((current) => ({
                    ...current,
                    [filter.key]: value,
                  }))
                }
                placeholder={filter.placeholder}
                keyboardType={filter.keyboardType}
                accessibilityLabel={filter.label}
              />
            ) : (
              <View style={styles.advOptions}>
                {filter.options.map((opt) => {
                  const isSel = localAdvanced[filter.key] === opt.value;
                  return (
                    <SelectableChip
                      key={opt.value}
                      label={opt.label}
                      selected={isSel}
                      accessibilityRole="radio"
                      accessibilityLabel={`${filter.label}：${opt.label}`}
                      style={styles.advChip}
                      size="sm"
                      onPress={() =>
                        setLocalAdvanced((prev) => ({
                          ...prev,
                          [filter.key]: prev[filter.key] === opt.value ? undefined : opt.value,
                        }))
                      }
                    />
                  );
                })}
              </View>
            )}
          </View>
        ))}

        {advancedExtra?.({
          values: localAdvanced,
          setValue: (key, value) =>
            setLocalAdvanced((current) => ({ ...current, [key]: value })),
        })}
      </FullScreenModal>
    </>
  );
});

const styles = StyleSheet.create({
  // --- 快捷筛选行 ---
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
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
  quickScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    height: FILTER_ROW_TOUCH_TARGET,
    gap: Spacing.xs,
    paddingRight: Spacing.sm,
  },
  // --- 下拉面板 ---
  dropdownOverlay: {
    flex: 1,
  },
  dropdownPanel: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderBottomLeftRadius: Radius.md,
    borderBottomRightRadius: Radius.md,
    maxHeight: Dimensions.get('window').height * 0.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  dropdownContent: {
    paddingBottom: Spacing.xs,
    maxHeight: 300,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: FILTER_ROW_TOUCH_TARGET,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dropdownItemText: {
    fontSize: FontSize.sm,
  },

  // --- 高级筛选弹窗 ---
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
  advOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  advChip: {
    minHeight: Math.max(MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID) - 8,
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
