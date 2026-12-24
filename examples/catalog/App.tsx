import {
  AppText,
  ActionButton,
  ActionMenu,
  AttachmentField,
  Avatar,
  Badge,
  CountBadge,
  BottomActionBar,
  BottomTabBar,
  BottomSheet,
  CenteredModal,
  ChoiceSheet,
  ChipSelectField,
  CheckboxField,
  ControlSize,
  createFormFieldBinder,
  DateNavigator,
  DetailCard,
  DetailActionBar,
  DetailScreenContainer,
  DialogHost,
  Divider,
  EmptyState,
  ErrorBoundary,
  EntityFilterChip,
  FAB,
  FilterActionButton,
  FilterBar,
  FullScreenModal,
  FormField,
  FormPage,
  FormSchemaView,
  InfoRow,
  InlineLoading,
  IconActionButton,
  Icon,
  InlineHint,
  LoadingView,
  ListActionCard,
  ListBulkActionBar,
  createListBulkQueryKey,
  isListBulkSelected,
  setListBulkItem,
  setListBulkPage,
  type ListBulkSelectionValue,
  ListCard,
  ListFilterToolbar,
  ListScreenContainer,
  MetricCard,
  PickerField,
  PhotoPicker,
  ProfileIdentity,
  SearchBar,
  ScalePressable,
  SelectableChip,
  SelectionIndicator,
  SectionCard,
  SettingsRow,
  Spacing,
  StatusTabs,
  SwitchControl,
  Skeleton,
  SwipeableRow,
  SunxuProvider,
  showAppDialog,
  toast,
  ToastHost,
  TreePickerField,
  type EntityFilterValue,
  type EntityPickerFetchFn,
  type FilterRendererContext,
  type FormSchemaSection,
  type DetailInfoRow,
  type AttachmentFieldItem,
  type BottomTabItem,
  type PickerOption,
  type TreePickerNode,
  type ListFilterConfig,
  type ListSortOption,
  type ListSortValue,
  type TabItem,
  filterFieldComponents,
  getSortSummary,
  useTheme,
} from 'sunxu';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRef, useState } from 'react';
import dayjs from 'dayjs';
import { ComponentDirectory } from './ComponentDirectory';
import { VisualExamples } from './VisualExamples';
import { SunxuQueryProvider } from 'sunxu/query';
import { TabQueryCacheExample } from './TabQueryCacheExample';
import { queryClient } from './queryClient';
import Toast from 'react-native-toast-message';

type ScreenKey = 'list' | 'form' | 'detail' | 'components' | 'visuals';
type CustomerStatus = 'all' | 'active' | 'paused';
type ComponentStatus = 'all' | 'waiting' | 'done';
type TimelineFilterDemo = 'all' | 'calls' | 'followups' | 'others';
type CustomerOpportunityDemo = 'customers' | 'opportunities';
type BottomTabDemoKey = 'home' | 'tasks' | 'scan' | 'mine';

const screenTabs: { key: ScreenKey; label: string }[] = [
  { key: 'list', label: '列表' },
  { key: 'form', label: '表单' },
  { key: 'components', label: '组件' },
  { key: 'visuals', label: '地图图表' },
];

const customerTabs: TabItem<CustomerStatus>[] = [
  { key: 'all', label: '全部状态' },
  { key: 'active', label: '合作中' },
  { key: 'paused', label: '已暂停' },
];

const customers = [
  { code: 'CUS-2026-0184', name: '青禾精密制造', contact: '林经理 · 138 0000 1840', status: '合作中', type: 'company', region: 'east' },
  { code: 'CUS-2026-0167', name: '陈宁', contact: '陈女士 · 138 0000 1670', status: '合作中', type: 'personal', region: 'south' },
  { code: 'CUS-2026-0122', name: '原点科技', contact: '周先生 · 138 0000 1220', status: '已暂停', type: 'company', region: 'east' },
];

const customerListFilters = [
  {
    type: 'option',
    placement: 'quick',
    key: 'customerType',
    label: '客户类型',
    clearOnReselect: false,
    options: [
      { label: '个人客户', value: 'personal' },
      { label: '企业客户', value: 'company' },
    ],
  },
  {
    type: 'option',
    placement: 'advanced',
    key: 'region',
    label: '地区',
    options: [
      { label: '华东', value: 'east' },
      { label: '华南', value: 'south' },
    ],
  },
] satisfies readonly ListFilterConfig[];

const customerSortOptions: ListSortOption[] = [
  { key: 'code', label: '客户编码', defaultDir: 'DESC' },
];
const defaultCustomerSort: ListSortValue = { orderBy: 'code', orderDir: 'DESC' };

function CatalogErrorExample({ failed }: { failed: boolean }) {
  if (failed) throw new Error('Sunxu 错误边界演示');
  return <AppText>页面内容正常；点击上方按钮查看共享错误兜底。</AppText>;
}

function CatalogInspectionValuesRow({
  passingValue,
  failingValue,
}: {
  passingValue: string;
  failingValue: string;
}) {
  return (
    <View style={styles.compactFieldRow}>
      <FormField
        label="检验值 · 合格"
        value={passingValue}
        size="compact"
        validationState="success"
        keyboardType="numeric"
        containerStyle={styles.compactField}
      />
      <FormField
        label="检验值 · 不合格"
        value={failingValue}
        size="compact"
        validationState="error"
        keyboardType="numeric"
        containerStyle={styles.compactField}
      />
    </View>
  );
}

const customerFormComponents = {
  inspectionValues: CatalogInspectionValuesRow,
};

const componentTabs: TabItem<ComponentStatus>[] = [
  { key: 'all', label: '全部', count: 24, accessibilityHint: '显示所有客户跟进记录' },
  { key: 'waiting', label: '待跟进', count: 6 },
  { key: 'done', label: '已完成', count: 18 },
];

const timelineFilterTabs: TabItem<TimelineFilterDemo>[] = [
  { key: 'all', label: '全部' },
  { key: 'calls', label: '通话' },
  { key: 'followups', label: '跟进' },
  { key: 'others', label: '其他' },
];

const disabledTimelineFilterTabs = timelineFilterTabs.map((tab) =>
  tab.key === 'followups' ? { ...tab, disabled: true } : tab,
);

const customerOpportunityTabs: TabItem<CustomerOpportunityDemo>[] = [
  { key: 'customers', label: '客户' },
  { key: 'opportunities', label: '商机' },
];

const pickerOptions: PickerOption[] = [
  { label: '林经理', value: 'lin' },
  { label: '陈女士', value: 'chen' },
  { label: '周先生', value: 'zhou' },
  { label: '赵工', value: 'zhao' },
  { label: '王主管', value: 'wang' },
  { label: '李顾问', value: 'li' },
  { label: '孙经理', value: 'sun' },
  { label: '吴专员', value: 'wu' },
];

const myRecordsKey = 'mine';
const contactChannelKeys = ['contactByPhone', 'contactByEmail'] as const;

function CatalogMineFilter({
  filter,
  selectedValue,
}: {
  filter: FilterRendererContext;
  selectedValue: string;
}) {
  const selected = filter.values[myRecordsKey] === selectedValue;

  return (
    <SelectableChip
      label={filter.label}
      selected={selected}
      onPress={() => filter.setValues({ [myRecordsKey]: selected ? undefined : selectedValue })}
      accessibilityLabel={`${filter.label}筛选`}
      size="sm"
    />
  );
}

function CatalogContactChannelFilter({
  filter,
  labels,
}: {
  filter: FilterRendererContext;
  labels: Record<(typeof contactChannelKeys)[number], string>;
}) {
  return (
    <View>
      {contactChannelKeys.map((key) => (
        <CheckboxField
          key={key}
          label={labels[key]}
          value={filter.values[key] === '1'}
          onValueChange={(checked) => filter.setValues({ [key]: checked ? '1' : undefined })}
        />
      ))}
    </View>
  );
}

const catalogFilterRenderers = {
  ...filterFieldComponents,
  mine: CatalogMineFilter,
  contactChannels: CatalogContactChannelFilter,
};

const catalogQueueChoices = [
  { key: 'all', label: '全部队列' },
  { key: 'today', label: '今日待办' },
  { key: 'waiting', label: '待分配' },
];

const catalogDateFormat = 'YYYY-MM-DD';
const catalogInitialDate = dayjs().format(catalogDateFormat);

const catalogFilters = [
  {
    type: 'custom',
    placement: 'quick',
    key: myRecordsKey,
    label: '仅我的',
    rendererKey: 'mine',
    props: { selectedValue: '1' },
  },
  {
    type: 'custom',
    placement: 'quick',
    key: 'topics',
    label: '主题',
    rendererKey: 'quickMultiSelect',
    props: {
      accessibilityLabel: '选择主题',
      searchable: true,
      groups: [
        {
          key: 'work',
          label: '工作',
          options: [
            { value: 'planning', label: '规划' },
            { value: 'review', label: '复核' },
          ],
        },
        {
          key: 'support',
          label: '支持',
          options: [
            { value: 'consultation', label: '咨询' },
            { value: 'training', label: '培训' },
          ],
        },
      ],
    },
  },
  {
    type: 'option',
    placement: 'quick',
    key: 'period',
    label: '快捷时间',
    includeAllOption: false,
    options: [
      { label: '今天', value: 'today' },
      { label: '近 3 天', value: 'last3days' },
      { label: '本周', value: 'thisWeek' },
    ],
  },
  {
    type: 'option',
    placement: 'advanced',
    key: 'status',
    label: '状态',
    options: [
      { label: '进行中', value: 'active' },
      { label: '已暂停', value: 'paused' },
    ],
  },
  {
    type: 'option',
    placement: 'advanced',
    key: 'city',
    label: '城市',
    optionGrid: { collapsedRows: 2 },
    options: [
      { label: '北京', value: 'beijing' },
      { label: '上海', value: 'shanghai' },
      { label: '广州', value: 'guangzhou' },
      { label: '深圳', value: 'shenzhen' },
      { label: '杭州', value: 'hangzhou' },
      { label: '南京', value: 'nanjing' },
      { label: '苏州', value: 'suzhou' },
      { label: '成都', value: 'chengdu' },
      { label: '重庆', value: 'chongqing' },
      { label: '武汉', value: 'wuhan' },
      { label: '西安', value: 'xian' },
      { label: '长沙', value: 'changsha' },
      { label: '合肥', value: 'hefei' },
      { label: '宁波', value: 'ningbo' },
      { label: '青岛', value: 'qingdao' },
      { label: '厦门', value: 'xiamen' },
      { label: '呼和浩特', value: 'hohhot' },
    ],
  },
  {
    type: 'option',
    placement: 'advanced',
    key: 'source',
    label: '来源',
    options: [
      { label: '线上', value: 'online' },
      { label: '线下', value: 'offline' },
      { label: '推荐', value: 'referral' },
    ],
  },
  {
    type: 'option',
    placement: 'advanced',
    key: 'level',
    label: '客户等级',
    options: [
      { label: 'A 级', value: 'a' },
      { label: 'B 级', value: 'b' },
      { label: 'C 级', value: 'c' },
    ],
  },
  {
    type: 'option',
    placement: 'quick',
    key: 'owner',
    label: '负责人',
    options: [
      { label: '林经理', value: 'lin' },
      { label: '陈女士', value: 'chen' },
      { label: '周先生', value: 'zhou' },
      { label: '王女士', value: 'wang' },
      { label: '赵经理', value: 'zhao' },
      { label: '韩女士', value: 'han' },
      { label: '刘先生', value: 'liu' },
      { label: '杨经理', value: 'yang' },
      { label: '吴女士', value: 'wu' },
      { label: '孙先生', value: 'sun' },
      { label: '郭女士', value: 'guo' },
      { label: '许经理', value: 'xu' },
    ],
  },
  {
    type: 'option',
    placement: 'advanced',
    key: 'scale',
    label: '团队规模',
    options: [
      { label: '1–20 人', value: 'small' },
      { label: '21–100 人', value: 'medium' },
      { label: '100 人以上', value: 'large' },
    ],
  },
  {
    type: 'option',
    placement: 'advanced',
    key: 'activity',
    label: '近期活动',
    options: [
      { label: '有跟进', value: 'followed' },
      { label: '无跟进', value: 'unfollowed' },
    ],
  },
  {
    type: 'date_range',
    placement: 'advanced',
    key: 'created',
    label: '创建日期',
    startKey: 'createdFrom',
    endKey: 'createdTo',
    presetKey: 'createdPreset',
    initialValue: { range: [catalogInitialDate, catalogInitialDate], presetKey: 'today' },
    presets: [
      {
        key: 'today',
        label: '今天',
        getRange: () => {
          const today = dayjs().format(catalogDateFormat);
          return [today, today];
        },
      },
      {
        key: 'last-3-days',
        label: '近3天',
        getRange: () => {
          const today = dayjs();
          return [today.subtract(2, 'day').format(catalogDateFormat), today.format(catalogDateFormat)];
        },
      },
    ],
  },
  {
    type: 'text',
    placement: 'advanced',
    key: 'keyword',
    label: '关键字',
    placeholder: '输入名称或编码',
  },
  {
    type: 'custom',
    placement: 'advanced',
    key: 'contactChannels',
    label: '联系渠道',
    rendererKey: 'contactChannels',
    valueKeys: contactChannelKeys,
    props: { labels: { contactByPhone: '电话', contactByEmail: '邮件' } },
  },
] satisfies readonly ListFilterConfig<typeof catalogFilterRenderers>[];

type DemoEntity = { id: string; name: string; categoryId: string; detail: string };

const demoEntities: DemoEntity[] = [
  { id: 'customer-1', name: '青禾精密制造', categoryId: 'customer', detail: '上海 · 合作中' },
  { id: 'customer-2', name: '澄海工业设备', categoryId: 'customer', detail: '苏州 · 合作中' },
  { id: 'partner-1', name: '北辰供应服务', categoryId: 'partner', detail: '杭州 · 服务商' },
  { id: 'partner-2', name: '安达物流', categoryId: 'partner', detail: '宁波 · 服务商' },
];

const fetchDemoEntities: EntityPickerFetchFn<DemoEntity> = async ({ keyword, categoryId }) => {
  const filtered = demoEntities.filter((item) => {
    const categoryMatches = !categoryId || item.categoryId === categoryId;
    const keywordMatches = !keyword || item.name.includes(keyword);
    return categoryMatches && keywordMatches;
  });
  return { list: filtered, total: filtered.length };
};

const fetchDemoTree: () => Promise<TreePickerNode[]> = async () => [
  {
    id: 'workspace',
    name: '工作区',
    children: [
      { id: 'general', name: '通用设置' },
      { id: 'appearance', name: '外观设置' },
    ],
  },
  { id: 'personal', name: '个人偏好' },
];

const fetchDemoCategories = async () => [
  { id: 'customer', name: '客户' },
  { id: 'partner', name: '合作方' },
];

function ExampleTabs({ current, onChange }: { current: ScreenKey; onChange: (key: ScreenKey) => void }) {
  const { colors } = useTheme();

  return (
    <BottomActionBar style={styles.exampleTabs}>
      {screenTabs.map((tab) => (
        <Pressable
          key={tab.key}
          style={styles.exampleTab}
          onPress={() => onChange(tab.key)}
          accessibilityRole="tab"
          accessibilityLabel={`${tab.label}页面示例`}
          accessibilityState={{ selected: current === tab.key }}
        >
          <AppText
            style={[
              styles.exampleTabText,
              current === tab.key && { color: colors.primary, fontWeight: '700' },
            ]}
          >
            {tab.label}
          </AppText>
        </Pressable>
      ))}
    </BottomActionBar>
  );
}

function ComponentExamples({
  current,
  onChange,
  isDark,
  onToggleTheme,
}: {
  current: ScreenKey;
  onChange: (key: ScreenKey) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}) {
  const today = dayjs().format('YYYY-MM-DD');
  const { colors } = useTheme();
  const [date, setDate] = useState(today);
  const [status, setStatus] = useState<ComponentStatus>('all');
  const [quickRange, setQuickRange] = useState<'day' | 'week' | 'month' | 'year'>('day');
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilterDemo>('all');
  const [disabledTimelineFilter, setDisabledTimelineFilter] = useState<TimelineFilterDemo>('all');
  const [customerOpportunity, setCustomerOpportunity] = useState<CustomerOpportunityDemo>('customers');
  const [search, setSearch] = useState('');
  const [catalogFilterValues, setCatalogFilterValues] = useState<
    Record<string, string | undefined>
  >({ period: 'today' });
  const [queuePickerVisible, setQueuePickerVisible] = useState(false);
  const [rememberedFilterActive, setRememberedFilterActive] = useState(false);
  const [pickerValue, setPickerValue] = useState('lin');
  const [chipValue, setChipValue] = useState('ready');
  const [treeValue, setTreeValue] = useState<{ id: string; name: string } | null>(null);
  const [entityValue, setEntityValue] = useState<EntityFilterValue | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [bottomTab, setBottomTab] = useState<BottomTabDemoKey>('home');
  const [attachments, setAttachments] = useState<AttachmentFieldItem[]>([
    { id: 'demo-contract', name: '客户补充资料.pdf', kind: 'document', status: 'ready', description: 'PDF · 1.8 MB' },
    { id: 'demo-image', name: '现场照片.jpg', kind: 'image', status: 'ready', description: '图片 · 860 KB' },
    { id: 'demo-video', name: '设备演示.mp4', kind: 'video', status: 'uploading', description: '正在上传' },
    { id: 'demo-failed', name: '产品方案.docx', kind: 'document', status: 'error', errorMessage: '上传中断，可重试' },
  ]);
  const [fillModalVisible, setFillModalVisible] = useState(false);
  const [centeredModalVisible, setCenteredModalVisible] = useState(false);
  const [immersiveModalVisible, setImmersiveModalVisible] = useState(false);
  const [keyboardModalVisible, setKeyboardModalVisible] = useState(false);
  const [choiceSheetVisible, setChoiceSheetVisible] = useState(false);
  const [choiceValue, setChoiceValue] = useState('active');
  const [feedback, setFeedback] = useState('');
  const [listCardExpanded, setListCardExpanded] = useState(false);
  const [listCardSelected, setListCardSelected] = useState(false);
  const [checkboxValue, setCheckboxValue] = useState(false);
  const [preferredChannel, setPreferredChannel] = useState('phone');
  const [switchValue, setSwitchValue] = useState(false);
  const [swipeActionLoading, setSwipeActionLoading] = useState(false);
  const [iconActionLoading, setIconActionLoading] = useState(false);
  const [errorExampleActive, setErrorExampleActive] = useState(false);

  const resetExamples = () => {
    setDate(today);
    setStatus('all');
    setTimelineFilter('all');
    setDisabledTimelineFilter('all');
    setCustomerOpportunity('customers');
    setSearch('');
    setCatalogFilterValues({ period: 'today' });
    setQueuePickerVisible(false);
    setRememberedFilterActive(false);
    setPickerValue('lin');
    setChipValue('ready');
    setTreeValue(null);
    setEntityValue(null);
    setPhotos([]);
    setBottomTab('home');
    setAttachments([]);
    setFillModalVisible(false);
    setCenteredModalVisible(false);
    setImmersiveModalVisible(false);
    setKeyboardModalVisible(false);
    setChoiceSheetVisible(false);
    setChoiceValue('active');
    setSwipeActionLoading(false);
    setCheckboxValue(false);
    setSwitchValue(false);
    setErrorExampleActive(false);
    setFeedback('示例状态已重置');
  };

  return (
    <DetailScreenContainer
      title="组件示例"
      onBack={() => onChange('list')}
      headerActions={[
        {
          id: 'toggle-theme',
          label: isDark ? '切换浅色主题' : '切换深色主题',
          icon: 'contrast-outline',
          onPress: onToggleTheme,
        },
        { id: 'reset-examples', label: '重置示例', icon: 'refresh-outline', onPress: resetExamples },
      ]}
      footer={<ExampleTabs current={current} onChange={onChange} />}
    >
      <View style={styles.componentDemo}>
        <ComponentDirectory onNavigate={onChange} />
        <View style={styles.componentSection} testID="demo-shared-actions">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>Sunxu · 通用操作与摘要</AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
            <AppText style={{ color: colors.textSecondary }}>待处理</AppText>
            <CountBadge count={12} />
            <CountBadge count="99+" tone="error" />
          </View>
          <SectionCard
            title="共享业务卡片"
            subtitle="状态和操作结果仍由宿主页面负责"
            headerRight={
              <ActionMenu
                title="客户操作"
                actions={[
                  { id: 'edit', label: '编辑资料', onPress: () => setFeedback('已触发编辑') },
                  { id: 'archive', label: '归档客户', icon: 'archive-outline', destructive: true, onPress: () => setFeedback('已触发归档') },
                ]}
              />
            }
          >
            <View style={styles.controlButtonRow}>
              <ActionButton icon="play" onPress={() => setFeedback('开始操作已触发')}>开始拜访</ActionButton>
              <IconActionButton
                icon="map-marker-outline"
                size={ControlSize.iconButton}
                tone="primary"
                variant="tinted"
                loading={iconActionLoading}
                accessibilityLabel={iconActionLoading ? '正在加载路线示例' : '查看路线示例'}
                testID="catalog-icon-action-compact"
                onPress={() => {
                  setIconActionLoading(true);
                  setTimeout(() => setIconActionLoading(false), 900);
                  setFeedback('正在加载路线示例');
                }}
              />
              <IconActionButton
                icon="phone"
                tone="primary"
                variant="filled"
                accessibilityLabel="拨打示例客户"
                onPress={() => setFeedback('已触发拨打示例')}
              />
            </View>
            <ActionButton
              variant="text"
              icon="account-outline"
              trailingIcon="chevron-right"
              style={{ alignSelf: 'stretch' }}
              contentStyle={{ justifyContent: 'space-between', width: '100%' }}
              labelStyle={{ flex: 1, textAlign: 'left' }}
              onPress={() => setFeedback('已打开关联客户示例')}
            >
              查看关联客户
            </ActionButton>
            <ListCard
              onPress={() => setListCardExpanded((expanded) => !expanded)}
              expanded={listCardExpanded}
              accessibilityLabel="客户通话记录示例"
              accessibilityHint="点击展开或收起补充信息"
            >
              <AppText style={{ color: colors.text }}>客户通话记录</AppText>
              {listCardExpanded ? (
                <AppText style={{ color: colors.textSecondary }}>已展开通话时间、结果和跟进信息。</AppText>
              ) : null}
            </ListCard>
            <ListCard
              onPress={() => setListCardSelected((selected) => !selected)}
              selected={listCardSelected}
              accessibilityRole="radio"
              accessibilityLabel="选择候选实体示例"
              trailingAction={(
                <IconActionButton
                  icon="phone-outline"
                  tone="primary"
                  accessibilityLabel="拨打候选实体示例"
                  onPress={() => setFeedback('已单独触发拨打示例')}
                />
              )}
            >
              <ListCard.Title>候选实体选择示例</ListCard.Title>
              <ListCard.Subtitle>选择候选实体或直接拨打</ListCard.Subtitle>
            </ListCard>
            <ListActionCard
              singleActionDisplay="text"
              onPress={() => setFeedback('已打开记录示例')}
              accessibilityLabel="打开记录示例"
              actions={[
                { id: 'favorite', label: '添加到我的收藏夹', shortLabel: '收藏', priority: 100, icon: 'heart-outline', tone: 'primary', onPress: () => setFeedback('已触发收藏示例') },
              ]}
            >
              <ListCard.Title>单个操作示例</ListCard.Title>
            </ListActionCard>
            <ListActionCard
              onPress={() => setFeedback('已打开记录详情示例')}
              accessibilityLabel="打开记录详情示例"
              accessibilityHint="向左滑动查看更多操作"
              actionLimits={{ visible: 2, swipe: 1 }}
              actions={[
                { id: 'edit', label: '编辑', priority: 100, icon: 'create-outline', tone: 'primary', onPress: () => setFeedback('已触发编辑') },
                { id: 'follow', label: '跟进', priority: 90, icon: 'chatbubble-outline', onPress: () => setFeedback('已触发跟进') },
                { id: 'archive', label: '归档', priority: 30, icon: 'archive-outline', onPress: () => setFeedback('已触发归档') },
                { id: 'history', label: '查看历史', priority: 10, icon: 'time-outline', onPress: () => setFeedback('已触发查看历史') },
              ]}
            >
              <ListCard.Title>操作优先级示例</ListCard.Title>
            </ListActionCard>
            <SwipeableRow
              rightActions={[
                {
                  label: swipeActionLoading ? '处理中' : '归档',
                  icon: 'archive-outline',
                  color: colors.primary,
                  disabled: swipeActionLoading,
                  loading: swipeActionLoading,
                  onPress: () => {
                    setSwipeActionLoading(true);
                    setTimeout(() => setSwipeActionLoading(false), 900);
                    setFeedback('已触发编辑示例');
                  },
                },
              ]}
            >
              <ListCard
                onPress={() => setFeedback('已打开客户详情示例')}
                accessibilityLabel="打开客户详情示例"
                accessibilityHint="点击打开详情；向左滑动查看更多操作"
              >
                <AppText style={{ color: colors.text }}>常用操作与左滑溢出示例</AppText>
                <ListCard.Actions>
                  <ListCard.Action
                    tone="primary"
                    icon="text-box-edit-outline"
                    onPress={() => {
                      setFeedback('已触发录入示例');
                    }}
                  >
                    录入
                  </ListCard.Action>
                  <ListCard.Action
                    onPress={() => {
                      setFeedback('已触发拍照质检示例');
                    }}
                  >
                    拍照质检
                  </ListCard.Action>
                  <ListCard.Action
                    onPress={() => {
                      setFeedback('已触发记录示例');
                    }}
                  >
                    记录
                  </ListCard.Action>
                </ListCard.Actions>
              </ListCard>
            </SwipeableRow>
            <View style={styles.errorExample}>
              <ActionButton
                variant="outlined"
                onPress={() => setErrorExampleActive((active) => !active)}
              >
                {errorExampleActive ? '恢复错误边界示例' : '查看错误兜底'}
              </ActionButton>
              <ErrorBoundary key={String(errorExampleActive)} onError={() => undefined}>
                <CatalogErrorExample failed={errorExampleActive} />
              </ErrorBoundary>
            </View>
            <View style={styles.skeletonExample}>
              <AppText style={{ color: colors.textSecondary }}>Skeleton · 尊重系统减少动态效果</AppText>
              <Skeleton width="68%" height={14} />
              <Skeleton width="42%" height={14} />
            </View>
            <View style={styles.controlButtonRow}>
              <AppText style={{ color: colors.textSecondary }}>浮动主操作</AppText>
              <FAB
                icon="call"
                accessibilityLabel="打开拨号盘示例"
                onPress={() => setFeedback('已打开拨号盘示例')}
                style={{ position: 'relative', right: 0, bottom: 0 }}
              />
            </View>
            <Divider />
            <View style={styles.metricRow}>
              <MetricCard label="待跟进" value={6} style={styles.metric} />
              <MetricCard label="已完成" value={18} accentColor={colors.success} style={styles.metric} />
            </View>
            <ScalePressable
              accessibilityRole="button"
              accessibilityLabel="打开轻按反馈示例"
              onPress={() => setFeedback('轻按反馈已触发')}
              style={[styles.scaleExample, { backgroundColor: colors.surfaceSecondary }]}
            >
              <AppText style={{ color: colors.text }}>轻按反馈 · 尊重系统减弱动态设置</AppText>
            </ScalePressable>
            <View style={styles.controlButtonRow}>
              <ActionButton variant="outlined" onPress={() => setChoiceSheetVisible(true)}>选择状态</ActionButton>
              <ActionButton variant="secondary" onPress={() => Toast.show({ type: 'success', text1: '示例提示', text2: 'Toast 由 Sunxu host 提供' })}>显示提示</ActionButton>
            </View>
          </SectionCard>
          <SectionCard title="表单选择与设置行">
            <CheckboxField
              label="记住账号密码"
              value={checkboxValue}
              onValueChange={setCheckboxValue}
            />
            {([
              { key: 'phone', label: '电话联系' },
              { key: 'email', label: '邮件联系' },
            ] as const).map(({ key, label }) => (
              <ListCard
                key={key}
                accessibilityRole="radio"
                accessibilityLabel={label}
                selected={preferredChannel === key}
                onPress={() => setPreferredChannel(key)}
              >
                <ListCard.Header>
                  <ListCard.Title>{label}</ListCard.Title>
                  <SelectionIndicator kind="radio" selected={preferredChannel === key} />
                </ListCard.Header>
              </ListCard>
            ))}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
              <Icon name="information-outline" />
              <AppText style={{ color: colors.textSecondary }}>信息图标配合可见说明文字</AppText>
            </View>
            <InlineHint label="填写说明" hint="需要补充的信息请写在对应字段中，重要限制会直接显示在字段旁。" />
            <View style={{ height: 112, alignSelf: 'stretch', overflow: 'hidden', borderRadius: 8, backgroundColor: colors.surfaceSecondary }}>
              <LoadingView message="正在加载客户信息" />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <AppText style={{ color: colors.text }}>接收任务提醒</AppText>
              <SwitchControl
                value={switchValue}
                onValueChange={setSwitchValue}
                accessibilityLabel="接收任务提醒"
                accessibilityHint="开启后接收任务状态提醒"
                testID="demo-switch-control"
              />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <AppText style={{ color: colors.textSecondary }}>只读设置</AppText>
              <SwitchControl
                value={false}
                onValueChange={() => undefined}
                accessibilityLabel="只读设置，已关闭"
                disabled
                testID="demo-switch-control-disabled"
              />
            </View>
            <SettingsRow
              icon="account-outline"
              label="负责人"
              value="林经理 · 138 0000 1840"
              onPress={() => setFeedback('已打开负责人选择示例')}
            />
            <SettingsRow
              icon="information-outline"
              label="当前版本"
              value="1.0.0"
            />
            <SettingsRow
              icon="shield-check-outline"
              label="通话记录权限"
              description="仅用于同步本机拨出记录"
              accessory={<Badge label="已开启" variant="success" size="sm" />}
              onPress={() => setFeedback('已打开权限状态示例')}
              accessibilityLabel="通话记录权限，已开启"
            />
          </SectionCard>
          <SectionCard>
            <AppText style={{ color: colors.textSecondary }}>
              当前任务和筛选条件已说明内容时，容器负责分组即可，不重复添加标题。
            </AppText>
          </SectionCard>
          {feedback ? <AppText testID="demo-shared-action-feedback" style={{ color: colors.textSecondary }}>{feedback}</AppText> : null}
          <ChoiceSheet
            visible={choiceSheetVisible}
            title="选择客户状态"
            value={choiceValue}
            options={[
              { key: 'active', label: '合作中', count: 18 },
              { key: 'waiting', label: '待跟进', count: 6 },
              { key: 'paused', label: '已暂停', disabled: true },
            ]}
            onClose={() => setChoiceSheetVisible(false)}
            onConfirm={setChoiceValue}
          />
        </View>

        <View style={styles.componentSection} testID="demo-profile-identity">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>Avatar · ProfileIdentity</AppText>
          <ProfileIdentity
            displayName="林晓"
            metadata={<AppText style={{ color: colors.textSecondary }}>坐席 08 · 分机 208</AppText>}
            onAvatarPress={() => setFeedback('头像更换回调已触发；照片选择和上传由宿主处理')}
            avatarAccessibilityLabel="更换林晓的头像"
            avatarAccessibilityHint="打开宿主提供的头像选择流程"
            testID="profile-identity-sample"
          />
          <Divider />
          <View style={styles.avatarStateRow}>
            <View style={styles.avatarStateItem}>
              <Avatar name="林晓" size={48} testID="avatar-fallback-sample" />
              <AppText style={{ color: colors.textSecondary }}>姓名回退</AppText>
            </View>
            <View style={styles.avatarStateItem}>
              <Avatar
                name="周宁"
                size={48}
                onPress={() => setFeedback('头像更换回调已触发')}
                accessibilityLabel="更换周宁的头像"
                testID="avatar-action-sample"
              />
              <AppText style={{ color: colors.textSecondary }}>可更换</AppText>
            </View>
            <View style={styles.avatarStateItem}>
              <Avatar
                name="陈工"
                size={48}
                onPress={() => setFeedback('上传中的头像不可重复操作')}
                isLoading
                testID="avatar-loading-sample"
              />
              <AppText style={{ color: colors.textSecondary }}>上传中</AppText>
            </View>
          </View>
        </View>

        <View style={styles.componentSection} testID="demo-inline-loading">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>InlineLoading · 主题加载态</AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
            <InlineLoading size={12} />
            <InlineLoading size={16} />
            <InlineLoading size="large" />
          </View>
        </View>

        <View style={styles.componentSection} testID="demo-date-navigator">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>DateNavigator · 按天切换</AppText>
          <DateNavigator value={date} todayValue={today} onChange={setDate} label="跟进日期" />
        </View>

        <View style={styles.componentSection} testID="demo-search-status-tabs">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>SearchBar · StatusTabs</AppText>
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="搜索名称、编号、联系人、供应商或负责人"
            placeholderAutoFit
            variant="surface"
            accessibilityLabel="搜索名称、编号、联系人、供应商或负责人"
            rightAccessory={
              <Pressable
                onPress={() => setFeedback('已打开筛选')}
                accessibilityRole="button"
                accessibilityLabel="打开筛选"
                style={styles.accessoryButton}
              >
                <AppText style={[styles.accessoryText, { color: colors.primary }]}>筛选</AppText>
              </Pressable>
            }
          />
          <StatusTabs
            tabs={componentTabs}
            activeKey={status}
            onChange={setStatus}
            variant="segment"
            countBadge
            density="compact"
          />
        </View>

        <View style={styles.componentSection} testID="demo-filter-bar-fixed-footer">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>FilterBar · 高级筛选</AppText>
          <View style={styles.filterActionExample}>
            <FilterActionButton
              label="记住筛选"
              active={rememberedFilterActive}
              count={0}
              iconOnly
              appearance="plain"
              size="compact"
              accessibilityLabel={rememberedFilterActive ? '关闭记住筛选' : '启用记住筛选'}
              onPress={() => setRememberedFilterActive((active) => !active)}
            />
            <AppText style={[styles.componentHint, { color: colors.textSecondary }]}>
              {rememberedFilterActive ? '筛选偏好已启用，当前没有筛选条件' : '启用记住筛选'}
            </AppText>
          </View>
          <FilterBar
            filters={[
              ...catalogFilters,
              {
                type: 'custom',
                key: 'queue',
                label: '工作队列',
                placement: 'quick',
                rendererKey: 'quickTrigger',
                persist: false,
                props: {
                  valueLabel: catalogQueueChoices.find(({ key }) => key === catalogFilterValues.queue)?.label,
                  expanded: queuePickerVisible,
                  onPress: () => setQueuePickerVisible(true),
                },
              },
            ]}
            renderers={catalogFilterRenderers}
            values={catalogFilterValues}
            onChange={setCatalogFilterValues}
          />
          <ChoiceSheet
            visible={queuePickerVisible}
            title="选择工作队列"
            value={catalogFilterValues.queue ?? 'all'}
            options={catalogQueueChoices}
            onClose={() => setQueuePickerVisible(false)}
            onConfirm={(queue) => setCatalogFilterValues((current) => ({
              ...current,
              queue: queue === 'all' ? undefined : queue,
            }))}
          />
        </View>

        <View style={styles.componentSection} testID="demo-dense-action-bar">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>BottomActionBar · 多项操作</AppText>
          <View style={styles.denseActionBarFrame}>
            <BottomActionBar style={styles.denseActionBar}>
              {['提交审批', '封闭检验批', '取消并修正', '审批通过', '更多操作'].map((label) => (
                <ActionButton
                  key={label}
                  size="sm"
                  style={styles.denseActionButton}
                  contentStyle={styles.denseActionButtonContent}
                  onPress={() => setFeedback(`已触发${label}`)}
                  accessibilityLabel={label}
                >
                  {label}
                </ActionButton>
              ))}
            </BottomActionBar>
          </View>
          <AppText style={[styles.componentHint, { color: colors.textSecondary }]}>
            操作超过三项时分行展示，保留完整文案与平台触控热区。
          </AppText>
        </View>

        <View style={styles.componentSection} testID="demo-status-tabs-pill">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>StatusTabs · Pill 筛选</AppText>
          <StatusTabs
            tabs={timelineFilterTabs}
            activeKey={timelineFilter}
            onChange={setTimelineFilter}
            variant="pill"
          />
        </View>

        <View style={styles.componentSection} testID="demo-status-tabs-quick-range">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>
            StatusTabs · 日/周/月/年
          </AppText>
          <StatusTabs
            tabs={[
              { key: 'day', label: '日' },
              { key: 'week', label: '周' },
              { key: 'month', label: '月' },
              { key: 'year', label: '年' },
            ]}
            activeKey={quickRange}
            onChange={setQuickRange}
            density="compact"
          />
        </View>

        <View style={styles.componentSection} testID="demo-status-tabs-underline">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>StatusTabs · Underline 导航</AppText>
          <StatusTabs
            tabs={customerOpportunityTabs}
            activeKey={customerOpportunity}
            onChange={setCustomerOpportunity}
            variant="underline"
          />
        </View>

        <View style={styles.componentSection} testID="demo-status-tabs-disabled">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>StatusTabs · 禁用态</AppText>
          <StatusTabs
            tabs={disabledTimelineFilterTabs}
            activeKey={disabledTimelineFilter}
            onChange={setDisabledTimelineFilter}
            variant="pill"
          />
        </View>

        <TabQueryCacheExample />

        <View style={styles.componentSection} testID="demo-picker-field">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>PickerField · 搜索选择</AppText>
          <PickerField
            label="跟进负责人"
            value={pickerValue}
            options={pickerOptions}
            onChange={setPickerValue}
            searchable
            clearable
            accessibilityLabel="选择负责人"
            testID="catalog-picker-field"
          />
        </View>

        <View style={styles.componentSection} testID="demo-chip-select-field">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>ChipSelectField · 选中与禁用</AppText>
          <ChipSelectField
            label="运行状态"
            accessibilityLabel="选择运行状态"
            options={[
              { value: 'ready', label: '可用' },
              { value: 'paused', label: '暂停' },
              { value: 'locked', label: '锁定', disabled: true, disabledReason: '该选项由管理员管理' },
            ]}
            value={chipValue}
            onChange={setChipValue}
            testID="catalog-chip-select"
          />
        </View>

        <View style={styles.componentSection} testID="demo-tree-picker-field">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>TreePickerField · 层级选择</AppText>
          <TreePickerField
            label="配置分类"
            accessibilityLabel="选择配置分类"
            value={treeValue?.id}
            displayValue={treeValue?.name}
            fetchFn={fetchDemoTree}
            onSelect={(id, name) => setTreeValue({ id, name })}
            onClear={() => setTreeValue(null)}
            testID="catalog-tree-picker"
          />
        </View>

        <View style={styles.componentSection} testID="demo-entity-filter">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>EntityFilterChip · 分类侧栏</AppText>
          <EntityFilterChip<DemoEntity>
            label="客户"
            title="选择客户或合作方"
            value={entityValue}
            onChange={setEntityValue}
            fetchFn={fetchDemoEntities}
            keyExtractor={(item) => item.id}
            labelExtractor={(item) => item.name}
            sublabelExtractor={(item) => item.detail}
            categoryFetchFn={fetchDemoCategories}
            categoryLayout="sidebar"
            searchPlaceholder="搜索名称"
          />
        </View>

        <View style={styles.componentSection} testID="demo-photo-picker">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>PhotoPicker · 多选与封面</AppText>
          <PhotoPicker
            photos={photos}
            onPhotosChange={setPhotos}
            maxCount={4}
            allowsMultipleSelection
            showCoverControls
            label="照片"
            addLabel="添加照片"
            testID="catalog-photo-picker"
          />
          <AppText style={styles.componentHint}>
            相机和相册授权由宿主 App 提供；此 Expo Web 示例仅展示控件布局。
          </AppText>
        </View>

        <View style={styles.componentSection} testID="demo-attachment-field">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>AttachmentField · 上传与恢复状态</AppText>
          <AttachmentField
            items={attachments}
            maxCount={5}
            addLabel="添加附件"
            onAdd={() => setAttachments((current) => [...current, {
              id: `demo-${Date.now()}`,
              name: '新添加的附件.pdf',
              kind: 'document',
              status: 'ready',
              description: 'PDF · 240 KB',
            }])}
            onOpen={(item) => setFeedback(`打开示例附件：${item.name}`)}
            onRemove={(item) => setAttachments((current) => current.filter((candidate) => candidate.id !== item.id))}
            onRetry={(item) => setAttachments((current) => current.map((candidate) => candidate.id === item.id
              ? { ...candidate, status: 'ready', errorMessage: undefined, description: '上传完成' }
              : candidate))}
          />
          <AppText style={styles.componentHint}>
            组件只呈现附件类型、上传状态与操作；文件选择、上传和预览由宿主提供。
          </AppText>
        </View>

        <View style={styles.componentSection} testID="demo-bottom-tab-bar">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>BottomTabBar · 主导航与待办数</AppText>
          <View style={[styles.bottomTabExample, { borderColor: colors.border, backgroundColor: colors.surface }]}>
            <BottomTabBar<BottomTabDemoKey>
              tabs={[
                { key: 'home', label: '首页', icon: <Icon name="home-outline" size={20} color={colors.textSecondary} />, activeIcon: <Icon name="home" size={20} color={colors.primary} /> },
                { key: 'tasks', label: '待办', icon: <Icon name="inbox-outline" size={20} color={colors.textSecondary} />, activeIcon: <Icon name="inbox" size={20} color={colors.primary} />, badge: 6, onBadgePress: () => setFeedback('打开待办徽标'), badgeAccessibilityLabel: '查看待办，共 6 项', badgeTestID: 'catalog-task-badge' },
                { key: 'scan', label: '扫码', icon: <Icon name="barcode-scan" size={24} color={colors.tabBar} />, emphasis: 'primary', emphasisColor: colors.scanBtn, labelVisible: false },
                { key: 'mine', label: '我的', icon: <Icon name="account-outline" size={20} color={colors.textSecondary} />, activeIcon: <Icon name="account" size={20} color={colors.primary} /> },
              ] satisfies BottomTabItem<BottomTabDemoKey>[]}
              activeKey={bottomTab}
              onChange={setBottomTab}
              onLongPress={(key) => setFeedback(`长按页签：${key}`)}
              accessibilityLabel="示例主导航"
              includeSafeArea={false}
              bottomInsetBase={4}
              baseHeight={70}
              style={{ position: 'relative', borderTopWidth: 0, paddingHorizontal: Spacing.xs, paddingTop: Spacing.xs, paddingBottom: 4 }}
            />
          </View>
          {feedback ? <AppText style={styles.componentHint}>{feedback}</AppText> : null}
          <AppText style={styles.componentHint}>
            当前页签、路由、权限、徽标动作与徽标数由宿主控制；组件处理强调操作、选中语义、可操作徽标与安全区。
          </AppText>
        </View>

        <View style={styles.componentSection} testID="demo-full-screen-modal">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>FullScreenModal · 固定操作区 / 键盘避让 / immersive</AppText>
          <View style={styles.modalButtons}>
            <Pressable
              style={[styles.demoButton, { backgroundColor: colors.primary }]}
              onPress={() => setKeyboardModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="打开键盘避让弹窗示例"
            >
              <AppText style={[styles.demoButtonText, { color: colors.textOnPrimary }]}>键盘避让表单</AppText>
            </Pressable>
            <Pressable
              style={[styles.demoButton, { backgroundColor: colors.primary }]}
              onPress={() => setFillModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="打开固定操作栏示例"
            >
              <AppText style={[styles.demoButtonText, { color: colors.textOnPrimary }]}>固定操作栏示例</AppText>
            </Pressable>
            <Pressable
              style={[styles.demoButton, { backgroundColor: colors.primary }]}
              onPress={() => setImmersiveModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="打开沉浸弹窗示例"
            >
              <AppText style={[styles.demoButtonText, { color: colors.textOnPrimary }]}>打开沉浸弹窗</AppText>
            </Pressable>
          </View>
        </View>

        <View style={styles.componentSection} testID="demo-centered-modal">
          <AppText style={[styles.componentSectionTitle, { color: colors.text }]}>CenteredModal · 居中更新提示</AppText>
          <AppText style={styles.componentHint}>
            短时说明或确认内容使用居中弹窗；较长表单继续使用 FullScreenModal。
          </AppText>
          <ActionButton onPress={() => setCenteredModalVisible(true)}>
            打开居中弹窗
          </ActionButton>
        </View>

        {feedback ? <AppText testID="demo-feedback">{feedback}</AppText> : null}
      </View>

      <FullScreenModal
        visible={keyboardModalVisible}
        onClose={() => setKeyboardModalVisible(false)}
        title="键盘避让表单"
        avoidKeyboard
        confirmText="保存"
        onConfirm={() => setKeyboardModalVisible(false)}
      >
        <FormField label="客户名称" placeholder="请输入客户名称" testID="keyboard-modal-name" />
        <FormField label="联系人" placeholder="请输入联系人" testID="keyboard-modal-contact" />
        <FormField label="联系电话" placeholder="请输入联系电话" keyboardType="phone-pad" testID="keyboard-modal-phone" />
        <FormField label="备注" placeholder="请输入备注" testID="keyboard-modal-notes" />
      </FullScreenModal>

      <FullScreenModal
        visible={fillModalVisible}
        onClose={() => setFillModalVisible(false)}
        closeDisabled
        closeAccessibilityLabel="编辑客户信息时关闭弹窗"
        title="编辑客户信息"
        bodyMode="fill"
        footer={(
          <View testID="modal-fixed-footer" style={styles.modalFooterActions}>
            <ActionButton
              variant="secondary"
              style={styles.modalFooterButton}
              accessibilityLabel="取消编辑客户信息"
              onPress={() => setFillModalVisible(false)}
            >
              取消
            </ActionButton>
            <ActionButton
              style={styles.modalFooterButton}
              accessibilityLabel="保存客户信息"
              onPress={() => setFillModalVisible(false)}
            >
              保存
            </ActionButton>
          </View>
        )}
      >
        <ScrollView
          testID="modal-scroll-body"
          style={styles.fillModalScroll}
          contentContainerStyle={styles.fillModalContent}
          keyboardShouldPersistTaps="handled"
        >
          <FormField label="客户名称" value="青禾精密制造" />
          <FormField label="联系人" value="林经理" />
          <FormField label="联系电话" value="138 0000 1840" />
          <FormField label="客户编码" value="CUS-2026-0184" editable={false} />
          <FormField label="联系地址" value="苏州市工业园区" />
          <FormField label="跟进目标" value="确认下季度需求" />
          <FormField label="客户类型" value="制造业" />
          <FormField label="客户来源" value="行业推荐" />
          <FormField label="服务区域" value="苏州" />
          <FormField label="备注" value="客户信息示例" multiline numberOfLines={3} />
        </ScrollView>
      </FullScreenModal>

      <FullScreenModal
        visible={immersiveModalVisible}
        onClose={() => setImmersiveModalVisible(false)}
        title="沉浸内容"
        bodyMode="fill"
        immersive
      >
        <View style={[styles.immersiveContent, { backgroundColor: colors.background }]}>
          <AppText style={[styles.immersiveTitle, { color: colors.text }]}>沉浸内容区域</AppText>
          <Pressable
            onPress={() => setImmersiveModalVisible(false)}
            accessibilityRole="button"
            accessibilityLabel="关闭沉浸弹窗"
            style={[styles.demoButton, { backgroundColor: colors.primary }]}
          >
            <AppText style={[styles.demoButtonText, { color: colors.textOnPrimary }]}>关闭</AppText>
          </Pressable>
        </View>
      </FullScreenModal>

      <CenteredModal
        visible={centeredModalVisible}
        onClose={() => setCenteredModalVisible(false)}
        title="发现新版本"
        subtitle="v1.0.329 → v1.0.330（42.8MB）"
        maxWidth={440}
        footer={(
          <View style={styles.modalFooterActions}>
            <ActionButton
              variant="secondary"
              style={styles.modalFooterButton}
              onPress={() => setCenteredModalVisible(false)}
            >
              稍后更新
            </ActionButton>
            <ActionButton
              style={styles.modalFooterButton}
              onPress={() => {
                setFeedback('更新操作已交由宿主 App 处理');
                setCenteredModalVisible(false);
              }}
            >
              立即更新
            </ActionButton>
          </View>
        )}
      >
        <View style={{ gap: Spacing.sm }}>
          <AppText style={{ color: colors.text, fontWeight: '600' }}>更新内容</AppText>
          <AppText style={{ color: colors.textSecondary, lineHeight: 22 }}>
            优化座席工作流程与客户管理体验，并改善部分页面的使用流畅度。
          </AppText>
          <ActionButton
            variant="text"
            onPress={() => showAppDialog({
              title: '下载更新',
              message: '安装包为 42.8 MB，可等连接 Wi-Fi 后再下载。',
              actions: [
                { label: '取消', role: 'cancel' },
                { label: '立即下载', onPress: () => setFeedback('开始下载更新') },
              ],
            })}
          >
            查看下载选项
          </ActionButton>
        </View>
      </CenteredModal>
    </DetailScreenContainer>
  );
}

const customerInterestOptions = [
  { value: 'ordering', label: '线上订购' },
  { value: 'inventory', label: '库存查询' },
  { value: 'delivery', label: '交付跟踪' },
];

const fetchCustomerCategories = async (): Promise<TreePickerNode[]> => [
  {
    id: 'customer-business',
    name: '企业客户',
    children: [
      { id: 'customer-manufacturing', name: '制造企业' },
      { id: 'customer-services', name: '服务企业' },
    ],
  },
  { id: 'customer-individual', name: '个人客户' },
];

const fetchParentCompanies: EntityPickerFetchFn<DemoEntity> = (params) =>
  fetchDemoEntities({ ...params, categoryId: 'customer' });

const fetchPartnerCompanies: EntityPickerFetchFn<DemoEntity> = (params) =>
  fetchDemoEntities({ ...params, categoryId: 'partner' });

type CustomerFormEntities = {
  parentCompany: DemoEntity;
  partnerCompanies: DemoEntity;
};

type CustomerFormValues = {
  name: string;
  referenceCode: string;
  contact: string;
  phone: string;
  notes: string;
  monthlyDemand: string;
  followUpDate?: string;
  ownerId?: string;
  interests: string[];
  category: { id: string; name: string } | null;
  contactAllowed: boolean;
  reminder: boolean;
  parentCompany: DemoEntity | null;
  partnerCompanies: DemoEntity[];
  attachments: AttachmentFieldItem[];
};

const defineCustomerField = createFormFieldBinder<CustomerFormValues>();
const customerNameField = defineCustomerField('name', (value, onChangeText) => ({
  type: 'text',
  props: {
    testID: 'catalog-form-customer-name',
    label: '客户名称',
    placeholder: '请输入客户名称',
    required: true,
    value,
    onChangeText,
  },
}));
const customerPhoneField = defineCustomerField('phone', (value, onChangeText) => ({
  type: 'text',
  props: {
    testID: 'catalog-form-phone',
    label: '联系电话',
    placeholder: '请输入联系电话',
    keyboardType: 'phone-pad',
    value,
    onChangeText,
  },
}));

function CatalogCustomerForm({ onNavigate }: { onNavigate: (screen: ScreenKey) => void }) {
  const [values, setValues] = useState<CustomerFormValues>({
    name: '',
    referenceCode: '',
    contact: '',
    phone: '',
    notes: '',
    monthlyDemand: '20',
    interests: [],
    category: null,
    contactAllowed: false,
    reminder: false,
    parentCompany: null,
    partnerCompanies: [],
    attachments: [],
  });
  const nextAttachmentId = useRef(1);

  function updateField<Key extends keyof CustomerFormValues>(key: Key, value: CustomerFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function addAttachment() {
    const sequence = nextAttachmentId.current++;
    const item: AttachmentFieldItem = {
      id: `form-file-${sequence}`,
      name: `客户资料 ${sequence}.pdf`,
      kind: 'document',
      status: 'ready',
      description: 'PDF · 240 KB',
    };
    setValues((current) => ({ ...current, attachments: [...current.attachments, item] }));
  }

  const customerFormSchema = [
    {
      id: 'customer',
      title: '客户信息',
      testID: 'catalog-form-customer',
      items: [
        customerNameField(values, updateField),
        {
          id: 'referenceCode',
          type: 'scan',
          props: {
            label: '客户识别码',
            value: values.referenceCode,
            onChangeText: (value) => updateField('referenceCode', value),
          },
        },
        {
          id: 'inspection-values',
          type: 'custom',
          component: 'inspectionValues',
          props: { passingValue: '12.4', failingValue: '18.2' },
        },
        {
          id: 'contact',
          type: 'text',
          props: {
            testID: 'catalog-form-contact',
            label: '联系人',
            placeholder: '请输入联系人',
            error: values.contact.trim() ? undefined : '请填写联系人',
            inputWrapperStyle: styles.inputWrapperExample,
            value: values.contact,
            onChangeText: (value) => updateField('contact', value),
          },
        },
        customerPhoneField(values, updateField),
        {
          id: 'notes',
          type: 'text',
          props: {
            testID: 'catalog-form-notes',
            label: '备注',
            placeholder: '补充客户信息',
            multiline: true,
            numberOfLines: 3,
            value: values.notes,
            onChangeText: (value) => updateField('notes', value),
          },
        },
      ],
    },
    {
      id: 'profile',
      title: '客户资料',
      items: [
        {
          id: 'monthlyDemand',
          type: 'number',
          props: {
            label: '预计月需求',
            value: values.monthlyDemand,
            onChangeText: (value) => updateField('monthlyDemand', value),
            unit: '件',
            step: 10,
            integerOnly: true,
          },
        },
        {
          id: 'ownerId',
          type: 'select',
          props: {
            label: '负责人',
            value: values.ownerId,
            options: pickerOptions,
            onChange: (value) => updateField('ownerId', value),
            clearable: true,
          },
        },
        {
          id: 'interests',
          type: 'groupedMultiSelect',
          props: {
            label: '关注方向',
            value: values.interests,
            groups: [
              { key: 'services', label: '服务', options: customerInterestOptions.slice(0, 2) },
              { key: 'delivery', label: '交付', options: customerInterestOptions.slice(2) },
            ],
            onChange: (value) => updateField('interests', value),
          },
        },
        {
          id: 'category',
          type: 'tree',
          props: {
            label: '资料分类',
            value: values.category?.id,
            displayValue: values.category?.name,
            fetchFn: fetchCustomerCategories,
            onSelect: (id, name) => updateField('category', { id, name }),
            onClear: () => updateField('category', null),
          },
        },
      ],
    },
    {
      id: 'follow-up',
      title: '跟进设置',
      items: [
        {
          id: 'followUpDate',
          type: 'date',
          props: {
            label: '下次跟进日期',
            value: values.followUpDate,
            onChange: (value) => updateField('followUpDate', value),
          },
        },
        {
          id: 'contactAllowed',
          type: 'checkbox',
          props: {
            label: '允许电话联系',
            value: values.contactAllowed,
            onValueChange: (value) => updateField('contactAllowed', value),
          },
        },
        {
          id: 'reminder',
          type: 'switch',
          props: {
            label: '开启跟进提醒',
            value: values.reminder,
            onValueChange: (value) => updateField('reminder', value),
          },
        },
      ],
    },
    {
      id: 'relationships',
      title: '关联信息与附件',
      items: [
        {
          id: 'parentCompany',
          type: 'entity',
          props: {
            label: '所属集团',
            value: values.parentCompany,
            onChange: (value) => updateField('parentCompany', value),
            fetchFn: fetchParentCompanies,
            keyExtractor: (item) => item.id,
            labelExtractor: (item) => item.name,
            sublabelExtractor: (item) => item.detail,
          },
        },
        {
          id: 'partnerCompanies',
          type: 'multiEntity',
          props: {
            label: '合作方',
            values: values.partnerCompanies,
            onChange: (value) => updateField('partnerCompanies', value),
            fetchFn: fetchPartnerCompanies,
            keyExtractor: (item) => item.id,
            labelExtractor: (item) => item.name,
            sublabelExtractor: (item) => item.detail,
          },
        },
        {
          id: 'attachments',
          type: 'attachment',
          props: {
            label: '客户附件',
            items: values.attachments,
            maxCount: 3,
            onAdd: addAttachment,
            onRemove: (item) =>
              setValues((current) => ({
                ...current,
                attachments: current.attachments.filter((candidate) => candidate.id !== item.id),
              })),
          },
        },
      ],
    },
    {
      id: 'system',
      title: '系统填写',
      testID: 'catalog-form-readonly',
      items: [
        {
          id: 'customer-code',
          type: 'text',
          props: {
            testID: 'catalog-form-customer-code',
            label: '客户编号',
            value: 'CUS-2026-0184',
            editable: false,
          },
        },
      ],
    },
  ] satisfies readonly FormSchemaSection<typeof customerFormComponents, CustomerFormEntities>[];

  return (
    <FormPage
      title="新建客户"
      onBack={() => onNavigate('list')}
      onSubmit={() => onNavigate('detail')}
      footer={<ExampleTabs current="form" onChange={onNavigate} />}
    >
      <FormSchemaView<typeof customerFormComponents, CustomerFormEntities>
        sections={customerFormSchema}
        components={customerFormComponents}
      />
    </FormPage>
  );
}

function Catalog({ isDark, onToggleTheme }: { isDark: boolean; onToggleTheme: () => void }) {
  const [screen, setScreen] = useState<ScreenKey>('list');
  const [customerStatus, setCustomerStatus] = useState<CustomerStatus>('all');
  const [keyword, setKeyword] = useState('');
  const [customerFilterValues, setCustomerFilterValues] = useState<Record<string, string | undefined>>({});
  const [customerSort, setCustomerSort] = useState(defaultCustomerSort);
  const [customerSelectionMode, setCustomerSelectionMode] = useState(false);
  const [customerSelection, setCustomerSelection] = useState<ListBulkSelectionValue<string>>({ mode: 'explicit', keys: [] });
  const [customerPage, setCustomerPage] = useState(0);
  const clearCustomerSelection = () => setCustomerSelection({ mode: 'explicit', keys: [] });
  const [detailActionFeedback, setDetailActionFeedback] = useState('');
  const [headerHistoryVisible, setHeaderHistoryVisible] = useState(false);

  if (screen === 'form') {
    return <CatalogCustomerForm onNavigate={setScreen} />;
  }

  if (screen === 'detail') {
    const basicInfoRows = [
      { id: 'name', props: { label: '客户名称', value: '青禾精密制造' } },
      { id: 'code', props: { label: '客户编码', value: 'CUS-2026-0184' } },
      { id: 'contact', props: { label: '联系人', value: '林经理' } },
      { id: 'phone', props: { label: '联系电话', value: '138 0000 1840', valueSelectable: true } },
      {
        id: 'address',
        props: {
          label: '收件地址',
          icon: 'map-marker-outline',
          value: '江宁区长青路 18 号青禾园区南门，办公楼二楼前台。送达前请联系收件人。',
          valueNumberOfLines: 0,
          valueSelectable: true,
        },
      },
    ] satisfies readonly DetailInfoRow[];

    return (
      <DetailScreenContainer
        title="客户详情"
        onBack={() => setScreen('list')}
        headerActions={[
          {
            id: 'refresh-customer',
            label: '刷新资料',
            description: '重新加载当前客户的最新资料。',
            icon: 'refresh-outline',
            onPress: () => setDetailActionFeedback('已触发刷新资料'),
          },
          {
            id: 'view-customer-history',
            label: '查看变更记录',
            description: '查看近期修改过的字段与操作时间。',
            icon: 'time-outline',
            onPress: () => setHeaderHistoryVisible(true),
          },
        ]}
        footer={
          <DetailActionBar
            maxVisibleActions={3}
            actions={[
              { id: 'call', label: '拨打客户', icon: 'call-outline', onPress: () => setDetailActionFeedback('已触发拨打客户') },
              { id: 'edit', label: '编辑资料', icon: 'create-outline', onPress: () => setDetailActionFeedback('已触发编辑资料') },
              { id: 'visit', label: '创建拜访', icon: 'calendar-outline', onPress: () => setDetailActionFeedback('已触发创建拜访') },
              { id: 'share', label: '分享客户', icon: 'share-outline', onPress: () => setDetailActionFeedback('已触发分享客户') },
              { id: 'archive', label: '归档客户', icon: 'archive-outline', tone: 'destructive', onPress: () => setDetailActionFeedback('已触发归档客户') },
            ]}
          />
        }
      >
        {detailActionFeedback ? <AppText testID="detail-action-feedback">{detailActionFeedback}</AppText> : null}
        <DetailCard title="基本信息" rows={basicInfoRows} />
        <SectionCard title="最近跟进">
          <EmptyState variant="inline" title="暂无跟进记录" />
        </SectionCard>
        <DetailCard title="合作状态">
          <View style={styles.statusLine}>
            <AppText>当前状态</AppText>
            <Badge label="合作中" variant="success" />
          </View>
          <InfoRow label="最近更新" value="2026-11-05 09:30" last />
        </DetailCard>
        <BottomSheet
          visible={headerHistoryVisible}
          onClose={() => setHeaderHistoryVisible(false)}
          title="资料变更记录"
          maxHeightRatio={0.5}
        >
          <AppText>2026-11-05 09:30　更新了客户联系人信息。</AppText>
        </BottomSheet>
      </DetailScreenContainer>
    );
  }

  if (screen === 'components') {
    return (
      <ComponentExamples
        current={screen}
        onChange={setScreen}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (screen === 'visuals') {
    return <VisualExamples onBack={() => setScreen('list')} footer={<ExampleTabs current={screen} onChange={setScreen} />} />;
  }

  const normalizedKeyword = keyword.trim().toLowerCase();
  const matchingCustomers = customers.filter((item) => (
    (!customerFilterValues.customerType || item.type === customerFilterValues.customerType) &&
    (!customerFilterValues.region || item.region === customerFilterValues.region) &&
    `${item.name} ${item.code}`.toLowerCase().includes(normalizedKeyword)
  ));
  const matchesStatus = (item: (typeof customers)[number], status: CustomerStatus) => (
    status === 'all' || item.status === (status === 'active' ? '合作中' : '已暂停')
  );
  const filteredCustomers = matchingCustomers
    .filter((item) => matchesStatus(item, customerStatus))
    .sort((left, right) => customerSort.orderDir === 'ASC'
      ? left.code.localeCompare(right.code)
      : right.code.localeCompare(left.code));
  const customerPageSize = 2;
  const visibleCustomers = filteredCustomers.slice(customerPage * customerPageSize, (customerPage + 1) * customerPageSize);
  const customerQueryKey = createListBulkQueryKey([keyword, customerFilterValues, customerStatus]);
  const selectedCustomerCount = customerSelection.mode === 'explicit'
    ? customerSelection.keys.length
    : Math.max(0, filteredCustomers.length - customerSelection.excludedKeys.length);
  const selectedOnPageCount = visibleCustomers.filter((customer) => isListBulkSelected(customerSelection, customer.code)).length;

  return (
    <ListScreenContainer
      title="客户档案"
      toolbarLayout="fullWidth"
      headerActions={[
        { id: 'create-customer', label: '新增客户', icon: 'add-outline', onPress: () => setScreen('form') },
      ]}
      toolbar={
        <ListFilterToolbar
          layout="fullWidth"
          search={{
            value: keyword,
            onChangeText: (value) => {
              setKeyword(value);
              clearCustomerSelection();
              setCustomerPage(0);
            },
            placeholder: '搜索客户名称或编码',
          }}
          sort={{
            label: getSortSummary(customerSortOptions, customerSort),
            onPress: () => {
              setCustomerSort((current) => ({
                ...current,
                orderDir: current.orderDir === 'DESC' ? 'ASC' : 'DESC',
              }));
              setCustomerPage(0);
            },
          }}
          bulkSelection={!customerSelectionMode ? {
            onEnter: () => {
              clearCustomerSelection();
              setCustomerSelectionMode(true);
            },
          } : undefined}
          filter={{
            filters: customerListFilters,
            values: customerFilterValues,
            onChange: (values) => {
              setCustomerFilterValues(values);
              clearCustomerSelection();
              setCustomerPage(0);
            },
          }}
          statusTabs={{
            tabs: customerTabs.map((tab) => ({
              ...tab,
              count: matchingCustomers.filter((item) => matchesStatus(item, tab.key)).length,
            })),
            activeKey: customerStatus,
            onChange: (value) => {
              setCustomerStatus(value);
              clearCustomerSelection();
              setCustomerPage(0);
            },
            countBadge: true,
          }}
        />
      }
      selectionToolbar={customerSelectionMode ? (
        <ListBulkActionBar
          testID="catalog-customer-bulk-actions"
          selection={customerSelection.mode === 'explicit' ? {
            scope: 'page',
            selectedCount: selectedCustomerCount,
            selectedOnPageCount,
            selectableCount: visibleCustomers.length,
            matchingCount: filteredCustomers.length,
          } : {
            scope: 'all-matching',
            selectedCount: selectedCustomerCount,
            matchingCount: filteredCustomers.length,
            selectedOnPageCount,
            selectableOnPageCount: visibleCustomers.length,
          }}
          actions={{
            primary: { id: 'assign', label: '批量分配', icon: 'account-multiple-outline' },
            overflow: [
              { id: 'export', label: '导出所选', icon: 'download-outline', tone: 'neutral' },
              { id: 'archive', label: '归档所选', icon: 'archive-outline', tone: 'danger' },
            ],
          }}
          onTogglePageSelection={(checked) => {
            setCustomerSelection((current) => setListBulkPage(current, visibleCustomers.map((customer) => customer.code), checked));
          }}
          onSelectAllMatching={() => setCustomerSelection({ mode: 'all-matching', queryKey: customerQueryKey, excludedKeys: [] })}
          onExitSelection={() => {
            setCustomerSelectionMode(false);
            clearCustomerSelection();
          }}
          onActionPress={(action) => {
            toast.info(`已触发${action.label}：${selectedCustomerCount} 项`);
          }}
        />
      ) : undefined}
      footer={<ExampleTabs current={screen} onChange={setScreen} />}
    >
      <ScrollView contentContainerStyle={styles.customerList} showsVerticalScrollIndicator={false}>
        {visibleCustomers.length === 0 && <EmptyState title="没有匹配的客户" />}
        {visibleCustomers.map((customer) => (
          <ListCard
            key={customer.code}
            onPress={() => setScreen('detail')}
            selection={customerSelectionMode ? {
              checked: isListBulkSelected(customerSelection, customer.code),
              pressTarget: 'card',
              accessibilityLabel: `选择客户 ${customer.name}`,
              accessibilityHint: '点击卡片选择或取消选择客户',
              onCheckedChange: (checked) => {
                setCustomerSelection((current) => setListBulkItem(current, customer.code, checked));
              },
            } : undefined}
          >
            <ListCard.Header>
              <ListCard.Code>{customer.code}</ListCard.Code>
              <Badge label={customer.status} variant={customer.status === '合作中' ? 'success' : 'warning'} />
            </ListCard.Header>
            <ListCard.Title>{customer.name}</ListCard.Title>
            <ListCard.Meta>
              <ListCard.MetaText>{customer.contact}</ListCard.MetaText>
              <ListCard.MetaText>近 30 天 12 笔订单</ListCard.MetaText>
            </ListCard.Meta>
            <ListCard.MoreActions actions={[
              { id: 'contact', label: '联系客户', onPress: () => toast.info(`联系 ${customer.name}`) },
              { id: 'followups', label: '查看跟进', onPress: () => toast.info(`查看 ${customer.name} 的跟进`) },
            ]} />
          </ListCard>
        ))}
        {filteredCustomers.length > customerPageSize ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <ActionButton variant="text" disabled={customerPage === 0} onPress={() => setCustomerPage((page) => page - 1)}>上一页</ActionButton>
            <AppText>{customerPage + 1} / {Math.ceil(filteredCustomers.length / customerPageSize)}</AppText>
            <ActionButton variant="text" disabled={(customerPage + 1) * customerPageSize >= filteredCustomers.length} onPress={() => setCustomerPage((page) => page + 1)}>下一页</ActionButton>
          </View>
        ) : null}
      </ScrollView>
    </ListScreenContainer>
  );
}

export default function App() {
  const [isDark, setIsDark] = useState(false);

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.root}>
        <KeyboardProvider>
          <BottomSheetModalProvider>
            <SunxuQueryProvider client={queryClient}>
              <SunxuProvider isDark={isDark}>
                <DialogHost>
                  <Catalog isDark={isDark} onToggleTheme={() => setIsDark((current) => !current)} />
                  <ToastHost />
                </DialogHost>
              </SunxuProvider>
            </SunxuQueryProvider>
          </BottomSheetModalProvider>
        </KeyboardProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  customerList: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, gap: 10 },
  exampleTabs: { flexDirection: 'row', justifyContent: 'space-around' },
  exampleTab: { minWidth: 72, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  exampleTabText: { color: '#777', fontWeight: '500' },
  statusLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12 },
  componentDemo: { padding: 16, gap: 20 },
  componentSection: { gap: 8 },
  filterActionExample: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  denseActionBarFrame: { width: '100%', maxWidth: 320, alignSelf: 'center', overflow: 'hidden' },
  denseActionBar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.md },
  denseActionButton: { flex: 0, flexGrow: 0, flexBasis: '30%' },
  denseActionButtonContent: { paddingHorizontal: 0 },
  componentSectionTitle: { fontSize: 14, fontWeight: '600' },
  bottomTabExample: { overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  compactFieldRow: { flexDirection: 'row', gap: Spacing.sm },
  compactField: { flex: 1, minWidth: 0 },
  inputWrapperExample: { paddingHorizontal: Spacing.lg },
  avatarStateRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' },
  avatarStateItem: { alignItems: 'center', gap: 6 },
  componentHint: { fontSize: 12, lineHeight: 18 },
  controlButtonRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metricRow: { flexDirection: 'row', gap: 8 },
  metric: { flex: 1 },
  errorExample: { gap: 8 },
  skeletonExample: { gap: 8 },
  scaleExample: { minHeight: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  accessoryButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  accessoryText: { fontWeight: '600' },
  modalButtons: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  demoButton: { minHeight: 44, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  demoButtonText: { fontWeight: '600' },
  fillModalScroll: { flex: 1 },
  fillModalContent: { padding: 16, gap: 12 },
  modalFooterActions: { flexDirection: 'row', gap: Spacing.sm },
  modalFooterButton: { flex: 1 },
  immersiveContent: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  immersiveTitle: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
