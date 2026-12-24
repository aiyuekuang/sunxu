# 组件盘点与精选规范

## ListFilterToolbar 列表筛选工具栏

`sunxu` 和 `sunxu/core` 导出 `ListFilterToolbar`。将它放进 `ListScreenContainer.toolbar`，搜索行右侧依次显示可选排序和高级筛选。配置 `filter.storageKey` 并显式启用 `filter.showTriggerForSavedFilters` 后，只有快捷条件的页面也能打开面板设置「记住筛选条件」。启用记忆后按钮高亮，徽标仍统计实际已选条件。快捷条件单行横滑，`statusTabs` 提供独立结果分段时显示在快捷行下方。搜索输入、图标、选中态和面板沿用共享组件的主题令牌与触控和读屏契约。Tel 通话记录既有布局将排序放在搜索行，属于与通用 App 默认排序位置不同的宿主选择。

- `search` 绑定搜索值与变更回调，按实际检索范围设置占位文案和读屏名称。
- `layout="fullWidth"` 用于紧贴页面导航栏的列表工具栏。外壳撑满上层可用宽度，使用和页头一致的 `surface`，以底部分隔线连接结果区。搜索、快捷项和状态行各自使用标准横向边距，深色主题为默认搜索框保留描边。省略 `layout` 时使用既有 `card` 布局。
- `ListScreenContainer` 承载通栏工具栏时同时设置 `toolbarLayout="fullWidth"`，由工具栏负责边距和底部分隔线。其他工具栏沿用原来的外层留白与分隔线。
- `sort` 可提供当前排序的读屏文案 `label` 与 `onPress`，排序选项、当前值与 `ListSortSheet` 由宿主管理。
- `bulkSelection={{ onEnter, disabled }}` 提供统一的「批量操作」入口。有快捷筛选行时固定在该行末端，筛选内容可横向滚动。没有快捷筛选时与搜索框同行。选择模式下由宿主省略入口，并通过 `selectionToolbar` 显示 `ListBulkActionBar`。
- `filter` 绑定现有 `FilterBar` 的 `filters`、`values`、`onChange` 和可选注册表。简单分类使用快捷单选项。复杂筛选可通过类型化 `rendererKey` 接入。高级条件的已应用计数、草稿和面板仍由同一个 `FilterBar` 管理。
- `statusTabs` 绑定现有 `StatusTabs` 的选项、选中键和变更事件。可叠加使用的快捷条件和结果状态保持各自的值。请求、权限和默认值由宿主负责。
- 高级面板打开时回填已应用条件。「重置」只清高级条件草稿，「应用」才提交，直接关闭保留此前生效的条件。排序通过 `sort` 接入，`filter` 不接收旧的 `leadingControl` 或 `onResetAll`。独立的 `FilterBar` 暂保留旧接口，用于现有调用迁移。

```tsx
import { useState } from 'react';
import { ListFilterToolbar, type ListFilterConfig } from 'sunxu/core';

const filters = [
  {
    type: 'option',
    placement: 'quick',
    key: 'customerType',
    label: '客户类型',
    clearOnReselect: false,
    options: [
      { value: 'personal', label: '个人客户' },
      { value: 'company', label: '企业客户' },
    ],
  },
] satisfies readonly ListFilterConfig[];

export function CustomerFilters() {
  const [keyword, setKeyword] = useState('');
  const [values, setValues] = useState<Record<string, string | undefined>>({});

  return (
    <ListFilterToolbar
      layout="fullWidth"
      search={{ value: keyword, onChangeText: setKeyword, placeholder: '搜索客户名称' }}
      filter={{ filters, values, onChange: setValues }}
    />
  );
}
```

`customerType` 未设置时对应「全部」，选择个人或企业后由 `onChange` 返回选中值，重新打开快捷项时回填当前选择。`clearOnReselect: false` 保留当前值，点击「全部」才恢复未筛选范围。Catalog「列表」页演示分类、关键词、按客户编码切换排序方向、地区筛选与结果状态。

Catalog Web 在 390×844 和 320×740 视口验证了类型选择、清空、回填、重复选择、高级条件应用与重置和排序。320px 下输入、清除、排序和高级筛选的实测宽度为 82、48、44、44px，同行且互不覆盖。原生设备渲染与交互为 `UNVERIFIED`。

## 2026-12-07 ListSortSheet 平铺排序选项

- `ListSortSheet` 以连续单选行呈现排序项，行间用分隔线区分，不使用卡片背景、描边或圆角。当前项用主题色文字和勾选标记表达，排序方向作为行内文字与图标显示。
- 点选后仍立即应用并关闭；再次点选当前项时，仍按该选项支持的方向顺序切换。触控高度、读屏单选语义和当前方向提示保持不变。
- 代码与类型检查已完成；宿主页面运行态视觉检查尚未执行，标记为 `UNVERIFIED`。

## 2026-12-03 SearchBar 长占位文案自适应

- `SearchBarProps.placeholderAutoFit` 是可选开关，默认 `false`。启用后，占位文案根据输入区的实际宽度缩小字号并保持单行；用户输入仍使用原有字号和字体缩放设置。
- 自适应占位文案使用 `AppText` 的单行缩放能力；原生输入框仍保留原占位文案和 `accessibilityLabel`，可见占位文本不重复进入读屏焦点。
- 列表容器可通过 `searchPlaceholderAutoFit` 把该能力传给搜索框；Catalog 提供长占位文案示例。设备渲染尚未验证，标记 `UNVERIFIED`。

## 2026-12-03 列表卡片、详情字段与内嵌状态

- `ListCard.Title` 在同一行空间不足时允许收缩，类型、状态标签可直接使用 `Badge`，标题仍沿用 `numberOfLines` 控制换行。
- `InfoRow` 的标签和图标可一起收缩。使用 `icon` 指定共享图标，使用 `valueNumberOfLines={0}` 展示全文，使用 `valueSelectable` 支持复制只读值。默认保留两行，交互行的点击优先，仍可通过 `right` 传入专用控件。
- `EmptyState variant="inline"` 用于详情分区、表单或附属结果区。它省去图标和大块留白。`tone="error"` 给加载失败提供错误语义和颜色，重试使用 `action`，可携带 `loading`、`disabled` 和读屏名称。旧 `compact` 保持可用。
- `SelectionIndicator` 统一单选和复选外观，通过 `kind`、`selected` 与可选 `disabled` 接收受控状态。它本身是装饰图标，点击和读屏角色由所在行或 `CheckboxField` 持有。单选 `ListCard` 会将 `selected` 映射为读屏的勾选状态。
- Catalog 展示带图标、支持换行并可复制的详情字段，以及无图标的内嵌空状态。此次按源码与类型检查验收，设备渲染尚未验证。

## 2026-12-03 应用提示与底栏长按

- 在主题 Provider 内用 `DialogHost` 包裹应用。页面和业务回调可用 `showAppDialog({ title, message, actions, dismissible })` 打开短时说明、确认或重试提示。省略 `actions` 时显示「我知道了」。每项操作提供 `label`，并可指定 `role`（`default`、`cancel`、`destructive`）和 `onPress`。
- 共享提示使用 `CenteredModal`、固定底栏和 `ActionButton`。双操作等分空间，窄屏可换行，三项或更多操作纵向排列，长消息可滚动。`dismissible: false` 用于必须明确完成的操作，关闭按钮、遮罩和系统返回无法关闭提示。
- 已安装宿主时按顺序显示提示。Sunxu 在最上层原生弹窗显示完成后打开提示。弹窗进场或退场期间，新提示继续排队。提示关闭或源弹窗卸载后，已选择的操作只执行一次。账号或租户切换可调用 `clearAppDialogs()` 清除排队中的提示及尚未执行的操作。长 Toast 也沿用共享提示。旧 `confirmAlert` 和 `messageAlert` 保留原生契约。
- `CenteredModal.onShow` 在原生弹窗出现后触发。`FullScreenModal` 和 `CenteredModal` 的 `onDismiss` 在 iOS 原生关闭后触发，在 Android 提交隐藏状态后触发。关闭弹窗后需要显示的 Toast 可在该回调中触发。
- `BottomTabBar.onLongPress` 独立报告页签长按，宿主据此转发导航事件。Catalog 展示居中弹窗内打开提示以及底栏长按。原生叠层、几何和设备交互尚未验证。

## IconActionButton 工具栏与切换状态

- **稳定任务**：执行纯图标动作，或在图标语义明确时控制画布、预览等工作区。
- **API**：`icon` 支持图标名，也接受 `({ size, color }) => ReactNode` 渲染函数。`accessibilityLabel` 提供可访问名称，`accessibilityHint` 补充操作结果，`accessibilityState` 声明宿主状态。`title` 设置 Web 悬停提示，默认使用可访问名称。`pressed` 用于持续开/关状态，在 Web 暴露 `aria-pressed`，并同步到无障碍状态。`selected` 保留既有选择语义。`tabIndex` 支持工具栏单焦点导航，`ariaDisabled` 表达不可操作同时保留方向键可达性。
- **状态**：`disabled` 与 `loading` 继续使用原生不可操作状态；`ariaDisabled` 会阻止回调和呈现禁用反馈，在 Web 保持可聚焦，在原生端转为原生禁用状态；`pressed` 的具体视觉表现由调用方通过 `variant` / `tone` 表达，避免组件自行推断业务含义。
- **边界**：不承载可见文案；有文案的操作仍使用 `ActionButton`。禁用状态不保留键盘焦点，适合不可用的普通操作；工具栏的方向键焦点移动由宿主工具栏处理。
- **页头兼容入口**：`PageHeader` 的单项与更多图标动作通过 `HeaderIconButton` 使用 `IconActionButton` 的同一交互实现。`HeaderIconButton` 保留既有 Ionicons 图标、尺寸、颜色及无障碍属性契约。
- **验证**：已核对公开属性与页头调用链。iOS、Android 的实际渲染与交互为 `UNVERIFIED`。

## ActionButton 尾随图标契约

- **稳定任务**：执行有可见文案的主要/次要操作，或打开一个有明确标签的下一层内容。
- **API**：保留现有 `variant`、`size`、`icon`、`loading`、`disabled`、`selected` 与宿主回调；新增可选 `trailingIcon`，用于把 chevron 等方向/披露提示放在可见文案之后，并新增 `expanded` 以将折叠内容状态暴露给读屏。图标不承载独立动作。
- **状态**：默认、按压、选中、禁用和加载继续由 `ActionButton` 单一实现管理；尾随图标跟随文案前景色，不另行改变状态或点击区域。
- **布局与可访问性**：按钮仍是一个触控和无障碍节点，图标作为装饰隐藏；文案构成默认名称，必要时由宿主覆盖无障碍名称。常规尺寸目标按 iOS 44pt、Android 48dp；紧凑视觉尺寸通过 hitSlop 补足触控热区。父级控制按钮间距，长文案保留组件既有排版规则。
- **边界**：不承载列表行详情、图标单独动作、固定详情动作或主新增入口；这些分别由 `ListCard`/`SwipeableRow`、`IconActionButton`、`DetailActionBar`、`FAB` 所有。最近邻替代是用 `ScalePressable` 自绘带箭头的按钮行，产生同义按钮的局部样式分叉。

## ListCard 可展开状态契约

- **稳定任务**：点击结果卡片打开详情或展开卡片内的补充信息。
- **API**：沿用 `onPress`、`accessibilityLabel` 和 `accessibilityHint`；新增可选 `expanded`，只负责向读屏暴露展开状态，不代替宿主的可见箭头、展开内容或状态管理。
- **状态**：未提供 `onPress` 时继续渲染静态容器；提供 `onPress` 且没有独立操作时成为整卡触控目标。使用 `ListCard.Actions` 或 `trailingAction` 时，由信息区响应详情点击，各操作保有独立触控目标。展开/收起由宿主状态控制，并通过 `accessibilityState.expanded` 同步给辅助技术。
- **边界**：不负责详情路由、数据加载或列表筛选。最近邻替代是 `ScalePressable` 加手绘卡片表面；它绕过 ListCard 的统一容器语义和列表样式。

## ListCard 选择状态契约

- **稳定任务**：在列表批量模式中选择多条同构记录。普通浏览仍由卡片信息区打开详情；进入批量模式后，用户通过整张可选卡片选择或取消选择。
- **API**：单项候选继续使用受控 `selected`、`checked`、`accessibilityRole` 和 `disabled`。列表批量选择使用 `selection={{ checked, onCheckedChange, accessibilityLabel, accessibilityHint?, pressTarget?, disabled?, testID? }}`。`pressTarget` 默认 `card`；只有业务明确要求保留卡片详情触控时才设为 `checkbox`。`selection` 只在批量模式有效期间传入；`selected` 只展示/宣布选中状态，不存储选择。
- **普通态**：未传 `selection` 时不显示批量复选标记；卡片信息打开详情，尾随操作、更多操作菜单和底部常用动作按各自契约呈现。
- **批量态**：传入 `selection` 后，卡片左侧显示复选标记并使用主色浅底和边线表达选中。可选记录以整卡作为唯一 checkbox 控件，点击任意卡片信息区域执行 `onCheckedChange`，不再打开详情；复选图形是装饰元素，不创建第二个读屏控件。`ListCard.Actions`、`ListCard.MoreActions`、`trailingAction` 均暂时隐藏，避免单条操作与批量选择争抢点击。退出批量态后恢复普通卡片和动作入口。
- **不可选记录**：传入 `disabled: true` 时复选控件保持禁用；卡片信息仍可按普通详情动作打开，且单条卡片操作在批量态中仍隐藏。宿主负责解释记录为何不能批量选择，不把权限、业务状态或禁用原因写进通用卡片。
- **无障碍与边界**：整卡选择使用 checkbox 语义并宣布 checked/disabled，保留 iOS 44pt、Android 48dp 热区；不可选记录的详情继续使用卡片原有语义。宿主管理记录 ID、筛选变化、禁用原因和选中集合；状态/视图筛选仍使用 `StatusTabs`/`SelectableChip`。

## ListScreenContainer 列表批量选择契约

- **稳定任务**：从普通记录浏览显式进入选择模式，确定选择范围，执行批量动作，再明确退出并返回普通记录操作。
- **入口与位置**：仅当宿主提供可用批量动作时，由 `ListFilterToolbar.bulkSelection` 在现有搜索/筛选工具栏提供“批量操作”入口。进入后入口隐藏，宿主通过 `ListScreenContainer.selectionToolbar` 插入 `ListBulkActionBar`；顺序固定为页头、搜索/筛选 `toolbar`、选择操作栏、结果区。批量栏随列表页布局，不固定覆盖列表，也不放在详情底栏或全屏 footer。
- **激活状态**：模式开关与选中集合是不同状态。即使 `selectedCount` 为 0，批量栏也必须保持可见并提供“退出选择”；主要动作和更多动作禁用，页内/范围信息保留。进入时清空上次选择；筛选或查询口径变化时清空选择以防误操作，宿主可保留选择模式，方便用户在新范围继续选择。
- **操作栏结构**：第一行呈现已选数量、选择范围、忙碌状态和退出入口；第二行将本页全选/半选/未选控件与主要动作、可见标签“更多”组合。只有当前页已全选且宿主支持扩大范围时，才额外显示“选择全部 N 项/筛选结果”。避免用多个可折行的内层容器把退出入口挤成单独一行。
- **状态与恢复**：零项、部分选择、全选当前页、全选筛选结果、执行中和失败都沿用同一操作栏。执行中禁用重复提交和选择修改；取消参数面板返回原选择；失败或部分成功的选择保留、清理或重新映射由宿主按服务结果决定。退出总是清理或协调宿主选择状态。
- **选择范围**：默认 `scope: 'page'` 表示显式 ID 选择。跨页保留时同时传入 `selectedOnPageCount`，以区分总已选和本页已选。 `selectableCount` 表示当前页可选数，`matchingCount` 如提供应为整个查询的匹配数；若包含尚未预检的记录，宿主需在执行前展示服务端预检结果。全选本页后才显示扩大范围的入口。已知可选数可使用 `onSelectAllResults(count)`，未知时可使用 `onSelectAllMatching()`。宿主确认范围后切换为 `scope: 'all-matching'`，提供本页及全范围计数。无限列表可用 `pageLabel="已加载"` 标明当前单位。
- **选择值**：`ListBulkSelectionValue<Key>` 使用 `explicit/keys` 或 `all-matching/queryKey/excludedKeys`。宿主管理查询引用、权限、计数与请求；`queryKey` 只标识已应用查询，可由宿主映射到服务端范围凭证。使用 `isListBulkSelected`、`setListBulkItem`、`setListBulkPage` 更新当前查询中的可选 ID。全选后取消单条或本页将加入排除项。搜索、筛选、业务范围改变时清除旧选择；异步获取范围时丢弃过期响应。排序不改变成员范围时可以保留，分页按既定范围处理。
- **请求值**：`ListBulkRequestSelection<Filters>` 为 `explicit/ids` 或 `all-matching/filters/excludedIds`。使用 `createListBulkQueryKey(filters)` 为已应用的无分页 JSON 查询生成标识，选择时保存该标识。`toListBulkRequestSelection(selection, filters)` 会拒绝标识与当前查询不一致的选择。宿主提供去分页的领域查询参数，服务端重新校验查询、权限、租户与业务状态。全选不读取所有页面或收集全部 ID。若列表总数包含尚未完成业务预检的记录，范围计数表示匹配记录数。服务端支持业务预检时展示可处理与阻断数量，其他动作说明执行时逐项校验。大批量操作由服务端负责预检、执行和进度查询。
- **动作 schema**：`ListBulkActionDescriptor` 使用稳定 `id`、可见 `label`、可选图标、主/中性/危险语义、disabled/loading 与可访问名称。一个 `primary` 常驻，其余动作进入标有“更多”的菜单。授权过滤、业务前置条件、危险操作确认、请求、成功/部分成功结果均由宿主负责；组件只 dispatch 稳定动作描述、防重复提交并展示执行态。失败由 `onActionError` 交回宿主，成功后清空、保留或只清理成功记录也由宿主决定。
- **空间与视觉**：沿用页面 surface 和主题 hairline 分隔线，左右采用 `Spacing.base`（16dp）内边距，控件间距优先 `Spacing.sm`（8dp）；数量采用 `Typography.bodyMedium` 级别，范围说明为辅助文字。默认使用摘要/退出行与选择/动作行；窄容器和大字模式可让控制行换行，但不得裁切文案、缩小触控目标或把退出入口孤立到额外一行。主要操作、更多菜单与退出均保持至少 iOS 44pt、Android 48dp 可达热区。
- **边界**：列表数据、选择 ID、筛选/分页、跨页或全查询状态、权限、导航、API 与确认流程由宿主管理。Sunxu 不直接请求、推断权限或自动清空选择。
- **兼容性**：旧公开导出 `MultiSelectBar` 保留原 props 与“零项不渲染”等行为并标记弃用；新列表统一使用 `ListBulkActionBar`，不把旧 `total` 重新解释为查询总量。

## ListCard.Actions 与 SwipeableRow 列表操作契约

- **组件分工**：`ListCard.Actions` 只承载卡片底部最多 3 个常用、可见记录操作；每项用 `ListCard.Action`，由它统一套用 Sunxu `ActionButton` 的 `text` 变体、紧凑尺寸和语义色。单一低频/更多菜单用 `ListCard.MoreActions`，在记录信息右侧提供一个独立触控入口。`SwipeableRow.rightActions` 承载可直接触发的低频动作，由 `SwipeableRow` 统一处理左滑展开、行详情点击及动作按钮的禁用/加载状态。
- **组合入口**：动作数量、频率和顺序稳定可由优先级描述时，使用 `ListActionCard`。默认最多显示 3 个常用动作、2 个左滑动作，余下的低频动作进入 `ListCard.MoreActions` 菜单；宿主可用 `actionLimits` 与 `minPlacement` 调整分配。只有一个菜单触发器时，直接组合 `ListCard.MoreActions`；不得把整个 `ActionMenu` 放进 `ListCard.Actions`，那会把省略号放到底部常用动作区。
- **单个行内动作**：只需保留一个独立、常用图标动作时，通过 `ListCard.trailingAction` 传入 `IconActionButton`，例如号码列表拨打或分组选项置顶。信息区允许按可用宽度收缩或换行，行尾动作保留 iOS 44pt、Android 48dp 的空间。宿主给按钮设置独立可访问名称和所需的选中、禁用或加载状态。需要多个带文字的动作时，仍使用底部 `ListCard.Actions`。
- **视觉与响应式**：可见操作保持单行、轻量，不堆叠成多行全宽实心或描边按钮。只有一个明确主操作时才可用主色文字强调；分隔线使用主题色并在浅色、深色主题下都清楚可见。窄屏、长文案或大字模式下优先把低优先级操作移入左滑区，不压缩触控目标或让按钮换行。
- **动作和数据边界**：操作、权限、业务状态和回调由宿主提供；组件只负责呈现和交互。左滑只展开操作区，不直接提交删除等高风险动作。滑动区内每项操作都须保留键盘和辅助技术可到达的非手势入口（如该记录详情中的操作菜单）；关键操作还须有清楚可见的非手势入口。
- **选择态**：传入 `ListCard.selection` 后，卡片底部常用操作、尾随动作、`ListCard.MoreActions` 与 `ListActionCard` 的左滑/溢出动作全部暂时隐藏。可选整卡作为单一 checkbox 触控目标；详情与单条操作在退出选择模式后恢复。任何包裹该卡片的 `SwipeableRow` 也须由宿主在选择态卸载。
- **行点击与组合**：普通态卡片含 `ListCard.Actions`、`ListCard.MoreActions` 或 `trailingAction` 时，详情点击由 `ListCard.onPress` 持有。卡片信息区、尾随菜单和底部操作区各自拥有触控目标；`ListCard.Action` 自动阻止事件冒泡。此时 `SwipeableRow` 只承载左滑操作。没有卡片内操作区时，详情点击可由 `SwipeableRow.onPress` 或 `ListCard.onPress` 持有。
- **API 与边界**：`ListCard.Action` 提供 `neutral`、`primary`、`success`、`warning`、`danger` 语义色，以及禁用、加载、无障碍名称和提示；`ListCard.Actions` 自动插入分隔线，开发态发现超过 3 个可见操作时只警告、不截断或丢弃动作。`ListCard.MoreActions` 接收 `ActionMenu` 公开属性，提供一组低频操作的尾随菜单。`ListActionCard` 负责按优先级分配，选择态下隐藏该记录全部动作。非交互提示可放在 `ListCard.Actions` 的 supporting 内容中。
- **可选图标**：`ListCard.Action` 的 `icon` 使用 `ActionButtonIconName`，在可见文案前呈现与文字同色的装饰图标。默认仅显示文字。整项仍为一个按钮，字符串文案作为默认无障碍名称，可用 `accessibilityLabel` 指定更完整的名称。加载时进度指示器占用图标位置，禁用、按压与触控尺寸沿用 `ActionButton`。
- **最近邻替代及拒绝原因**：把多个动作做成上下堆叠的大按钮会拉长每条记录并让次要动作获得过高视觉权重；把 4 个以上按钮全部常驻则会挤压记录信息，因此不采用这两种布局。

```tsx
<SwipeableRow
  rightActions={[
    {
      label: '归档',
      icon: 'archive-outline',
      color: colors.primary,
      onPress: () => archive(item),
    },
  ]}
>
  <ListCard
    onPress={() => openDetail(item)}
    accessibilityLabel="打开记录详情"
    accessibilityHint="点击打开详情；向左滑动查看更多操作"
  >
    {/* 记录信息 */}
    <ListCard.Actions>
      <ListCard.Action
        tone="primary"
        icon="text-box-edit-outline"
        onPress={() => openPrimaryAction(item)}
      >
        录入
      </ListCard.Action>
      <ListCard.Action
        onPress={() => openPhotoCheck(item)}
      >
        拍照质检
      </ListCard.Action>
      <ListCard.Action
        tone="neutral"
        onPress={() => openSecondaryAction(item)}
      >
        查看记录
      </ListCard.Action>
    </ListCard.Actions>
  </ListCard>
</SwipeableRow>
```

## IconActionButton 异步状态契约

- **稳定任务**：触发一个没有可见文字标签的单一图标操作，例如刷新、回拨或置顶。
- **API**：必填 `icon`、`accessibilityLabel`、`onPress`；可选语义 `tone`、`variant`、`size`、`iconSize`、`selected`、`disabled`、`loading`、`testID`。加载时按钮自动禁用，保留圆形目标尺寸并以主题前景色显示原生进度指示器。
- **状态**：默认/按压通过共享透明度反馈；选中态由宿主传入并通过无障碍状态暴露，视觉区分由 `variant`/`tone` 表达；禁用降低强调并阻止回调；加载展示 spinner、宣布 busy 并阻止重复提交；成功/失败由宿主 Toast 或页面状态反馈。
- **布局与可访问性**：图标视觉尺寸与触控热区分离，热区按 iOS 44pt、Android 48dp；图标装饰性隐藏，无障碍名称必填，禁用/选中/忙碌状态同步暴露。父级管理与相邻控件的间距。
- **边界**：不负责操作结果、数据加载、权限或错误恢复。最近邻替代是宿主自绘 `ScalePressable`、spinner、状态与触控几何，造成同一图标按钮语义分叉；宿主应消费此状态 API。

## Icon 与触控尺寸 token

- 图标 glyph 尺寸使用 `IconSize`（`xs`–`2xl`）；`ControlSize` 决定控件布局尺寸，`MIN_TOUCH_TARGET` / `MIN_TOUCH_TARGET_ANDROID` 决定平台最小触控热区，两者不可共用一个数值 token。
- `IconActionButton.size` 决定控件布局尺寸；组件按平台目标动态扩展 `hitSlop`，确保有效热区至少为 iOS 44pt、Android 48dp。`ControlSize.iconButton` 为 32dp，配合每边 8dp 的 hitSlop，布局保持 32dp、Android 触控范围达到 48dp；父级仍须为扩展热区留出空间。
- 组件可组合更大的图标动作/电话动作尺寸 `ControlSize.iconAction` 和 `ControlSize.phoneAction`；紧凑视觉尺寸保留平台触控要求。
- 业务页与组件示例不得新增裸数字图标尺寸；确需不规则品牌图标尺寸时由组件契约注释说明。

## CheckboxField 与 SettingsRow

- `CheckboxField` 负责带标签的单项复选操作，受控值由宿主保存；行整体是唯一触控目标，并同步宣布 `checked`/`disabled`。独立的二元偏好使用 CheckboxField；成组候选记录使用 ListCard 的 `checkbox` 语义。
- `SettingsRow` 负责设置页中“图标 + 名称 + 可选说明 + 可选值/状态 + 可选进入箭头”的通用行。提供 `onPress` 时整行成为唯一按钮；不提供时显示为静态信息行。复杂的状态徽标可通过 `accessory` 插槽呈现，`showDisclosure` 控制其后是否仍显示进入箭头。业务权限、数据请求和导航仍由宿主处理；简单状态值可通过 `valueColor` 呈现主题色。
- 两者都提供 `accessibilityLabel`、可选 `accessibilityHint` 与 `testID`；触控尺寸和主题颜色由 Sunxu 统一管理。最近邻替代是各页面重复拼装复选图标或设置行的 Pressable、文字与箭头。

## 表单、搜索与日期字段触控尺寸

- `FormField`、`SearchBar`、`DatePickerField` 的实际可聚焦/可操作区域至少为 iOS 44pt、Android 48dp；输入节点本身也要达到该高度，不能只把背景容器加高后让原生输入框仍保持约一行文字高度。
- 密码显隐、清空搜索、清除日期等单独动作使用 `IconActionButton`，拥有独立的 48dp 触控区和描述性无障碍名称；嵌套在字段中的次级动作要阻止冒泡，不能同时触发打开/聚焦父字段。
- 日期字段的清除按钮与打开选择器是两个不同操作。紧凑筛选样式只减少图标/内边距，不能压低平台触控高度。
- `FormPage`、`FullScreenModal` 等高层表单容器的确认/保存/取消操作组合 `ActionButton`；容器负责固定位置，按钮视觉和禁用/加载/无障碍状态仍由 ActionButton 管理。
- `FormPage` 页头保存按钮使用 `ActionButton` 的 `primary` / `sm` 变体，按钮可见高度遵循 `ControlSize.control`（36dp）；透明外层触控容器按平台至少保留 iOS 44pt、Android 48dp，并给 `hitSlop` 留出父级边界。不得把触控目标高度写到可见按钮本体上。默认、按压、禁用、加载与错误计数状态仍由 `ActionButton` 和 `FormPage` 负责；文案是无障碍名称。
- 最近邻替代是把按钮本体直接扩成 48dp 高；这会把触控目标误作可见尺寸，并覆盖 `sm` 变体已有的紧凑布局契约。
- 验收 Android 时读取原生可访问节点 bounds；仅看包裹 View 的几何不够。UI 变更同时记录视口、截图、可交互节点尺寸及溢出检查；未渲染的调用页面标记为 `UNVERIFIED`。

## 组件库目标

Sunxu 面向多个 React Native / Expo App，提供跨业务可组合的 UI 控件和页面容器。新项目应能用同一套主题 token、页头、工具栏、表单滚动和详情布局起步；业务数据获取、路由、权限决策和领域文案留在宿主项目。

## 页面操作与导航直达

- **动作落点明确**：入口文案表达了具体操作（如“写跟进”“编辑”“查看”）时，点击后应直接打开该操作对应的目标表单或详情。当前上下文已提供目标对象和必需数据时，复用这些数据完成直达，不先切换 Tab、打开中间页或详情，再自动弹出目标内容。
- **一次点击不串联多次切换**：一次用户操作最多触发一次有意义的页面导航或弹层呈现；禁止自动连续跳两次或更多，例如“点击写跟进 → 切到客户 Tab → 再打开写跟进弹层”。如果目标内容需要加载，留在目标界面加载，不把加载过程包装成中间页面跳转。
- **多步骤必须显式**：确有多个业务步骤时，以明确的向导/步骤界面承载，并让用户逐步触发下一步；不要通过连续自动导航制造用户未选择的步骤。
- **职责边界**：路由和导航仍由宿主 App 管理，Sunxu 不新增宿主导航依赖；宿主组合 `PageHeader`、页面容器、`FullScreenModal` 或 `BottomSheet` 时遵守上述行为。若业务限制导致无法直达，入口应明确说明需要用户采取的前置动作，而不是先跳到无关页面。

示例：通话记录行已有 `partyId` 和 `callRecordId` 时，“写跟进”直接打开当前页面上的跟进表单并传入这两个 ID；不切换到客户列表，再从客户详情打开表单。

## MES 基线筛选结果

来源为 `../mes-app` 基线分支 `main-买断版本` 的固定提交 `e92d02d7cf2269cf8c564a60ff6a00255e903c8e`。盘点覆盖原 `src/components/**` 的 88 项和 `src/screens/**/components/**` 的 305 项，共 393 条记录。来源工作区当时有未提交修改，因此仅将固定提交的源码摘要用于审计。

本次按用户最新方向从组件库移除不具备通用价值或绑定 MES/宿主 App 的代码：

- 保留 49 个可独立复用的共享 UI 控件和工具；从数据驱动树列表中移除内置请求、取消和导航逻辑。
- 排除 32 个 MES 共享业务模块、6 个 MES App 宿主集成和 305 个页面私有组件。
- Sunxu 新增 `ScreenContainer`、`ListScreenContainer`、`FormScreenContainer`、`DetailScreenContainer` 四种组合容器；它们以插槽收纳宿主内容，不承载业务请求或权限规则。
- 清单中的每个来源文件都标记 `RETAINED` 或 `EXCLUDED`，保留来源路径、固定提交和 SHA-256。排除项仍留在审计账本，不进入包的代码和导出。

完整逐文件记录见 [`MES 组件迁移清单`](./migrations/mes-components.md) 和 [JSON 账本](./migrations/mes-components.json)。

## 页面容器与空间职责

| 容器 | 首屏职责与空间预算 | 内容策略 |
|---|---|---|
| `ScreenContainer` | 顶部安全区 + 可选页头 + 主内容 + 固定底部操作区 | 通过 `scrollMode` 选择普通、键盘感知滚动或非滚动；子内容由宿主组合 |
| `ListScreenContainer` | 页头约 56dp；搜索/筛选工具栏约 48–96dp；余下空间全部给结果 | 工具栏紧贴它控制的列表；列表自行管理虚拟化与刷新 |
| `FormScreenContainer` / `FormPage` | 页头约 56dp；字段滚动；可选固定底部动作 | 键盘感知滚动；导航和提交由 props 提供 |
| `DetailScreenContainer` | 页头约 56dp；详情信息滚动；可选固定底部动作 | 适合长详情；固定操作由 footer 插槽提供 |

按 375×812dp 手机视口估算，列表页的安全区和页头优先稳定，工具栏保持紧凑，把可见首屏高度留给结果；表单/详情把滚动行为限制在内容区，操作区不覆盖滚动内容。容器的 `safeAreaEdges` 默认由上方和两侧接管；底部由 `BottomActionBar` 接管时不要再给外层容器打开 bottom edge。

### PageHeader 右侧操作

- `PageHeader.actions` 是页头数量感知操作 API；直接组合 `PageHeader` 时将操作数组传给该属性。`ListScreenContainer`、`DetailScreenContainer` 和 `FormScreenContainer` 使用 `headerActions` 并透传给 `PageHeader.actions`。单项只显示对应图标，多项显示右侧省略号并打开锚定页头的下拉菜单；空数组不显示操作，若提供旧插槽则回退显示 `right`/`headerRight` 内容。
- 单项以图标显示（操作标签作为无障碍名称）；多项菜单显示文字，按传入顺序排列。操作由宿主传入，Sunxu 不决定权限、可见条件或业务规则。
- `HeaderAction` 提供稳定 `id`、可见 `label`、`icon` 和 `onPress`，也可带简短 `description`、无障碍名称、禁用态和危险态。多项菜单在名称下显示补充说明；单项图标不显示说明，但将其作为无障碍提示。宿主只传当前有权限且适用于当前业务状态的操作。
- 菜单行保留禁用态和危险操作颜色；选择操作、点菜单外或系统返回会关闭菜单。菜单使用主题 surface、文字、边框和阴影 token，并限制高度以支持长操作列表滚动。
- `headerRight`/`PageHeader.right` 原有自定义 ReactNode 插槽继续透传，供非操作内容和旧调用兼容。多个页头操作必须通过 `headerActions`/`PageHeader.actions` 传递，不能在插槽中手动并排绘制按钮。非空操作数组控制操作区；空数组时仍可回退到旧插槽。
- 图标按钮和菜单操作保持 iOS 44pt、Android 48dp 最小触控尺寸；数量感知操作使用对称的固定列宽，标题保持屏幕中轴对齐。旧 `headerRight` 插槽按宿主内容自然伸展。
- **组件契约**：复合组件；页头拥有左侧返回、居中标题、右侧动作及其下拉层，不拥有业务授权、路由或动作结果。`HeaderAction` 必须提供稳定 `id`、可见 `label`、`icon` 和 `onPress`，可选简短 `description`、无障碍名称、禁用态与危险态。单项只显示图标，标签是无障碍名称、说明是无障碍提示；多项菜单显示文字标签与可选的辅助说明。交互状态为默认、按压、菜单展开/收起、禁用；菜单不维护选择值，加载/错误/成功由动作回调所属页面负责。无动作不渲染操作图标；菜单滚动耗尽或被取消时回到页头状态。触屏使用 Pressable/Touchable 及最小触控尺寸，辅助技术可读到“更多操作”的展开态、菜单项名称、说明和禁用态。菜单动作选择后先完成关闭，再调用宿主回调；iOS 等待 React Native Modal 的原生 `onDismiss`，Android 在 `visible=false` 已从 React 提交并移除 Modal host 后调用，因为 React Native 0.83 的 Modal 没有 Android `onDismiss` 回调。菜单无进入动画，以避免减少动态效果设置差异。
- **布局与响应式**：页头安全区由 `PageHeader`/父容器既有契约负责；菜单以省略号按钮的屏幕坐标锚定，靠右对齐，宽度不超过 256dp，超出屏幕高度时在菜单内滚动。父级负责页头与内容的外部间距，页头拥有按钮和菜单内部间距。最窄设备、横屏、动态字体、系统读屏和真实原生渲染仍需宿主验收。

该 API 的既有 iOS 模拟器渲染和交互记录见[页头操作收纳验收](./verification/page-header-actions-2026-11-06/README.md)。其中旧截图没有覆盖新增的菜单说明和关闭时序；这两项变更需要在宿主的原生 iOS/Android 页面重新检查，完成前标记为 `UNVERIFIED`。窄屏、横屏、动态字体、系统读屏以及菜单外点击关闭仍需宿主验收。

## 新增容器的组件契约

- **职责**：约束常见页面区域顺序、安全区、滚动区和固定操作区，减少每个 App 重做布局的成本。
- **非目标**：不实现 API 调用、分页状态、导航栈、业务筛选状态、权限规则或特定业务字段。
- **输入**：`header`、`toolbar`、`children`、`footer` 插槽；标题容器另接收 `title`、`onBack` 和 `headerRight`；表单接收键盘滚动模式。
- **状态**：加载/错误/空状态由宿主放入内容插槽；表单提交状态由 `FormPage` 的 `loading`、`initLoading`、`errorCount` 表达。
- **视觉/主题**：背景、文字、边线、间距使用 `SunxuProvider` 下的语义主题与 token；`style`/内容样式仅作为整合入口。
- **可访问性**：页头返回由宿主提供回调；表单提交按钮暴露按钮角色、名称和忙碌/禁用状态；插槽内交互由控件自身提供标签和焦点顺序。
- **验证**：类型检查通过；完整示例 App 的设备截图和几何/溢出记录未完成时，视觉验收为 `UNVERIFIED`。

## 弹窗固定操作区

- **Anatomy/API**：`CenteredModal`、`FullScreenModal` 与 `BottomSheet` 由 Sunxu 统一拥有标题、内容区和固定底栏。`CenteredModal` 用于短时提示、更新说明和轻量确认，宽度默认不超过 480；`BottomSheet` 适合移动端上下文选择和短编辑，`FullScreenModal` 用于完整表单。简单“取消 + 确认”使用 `confirmText` / `onConfirm`；自定义或多操作区通过 `footer: ReactNode` 传入。`footer` 渲染在内容滚动视口之外，与 body 共用 `Spacing.base` 水平内容边界；容器分别处理屏幕安全区与底部 inset。`confirmText` 与 `footer` 属于互斥 API，TypeScript 类型会拒绝同时设置；`FullScreenModal` 的 `immersive` 模式也不接受流程按钮。旧 `renderFooter` 只为兼容保留并标记弃用。
- **内容/操作边界**：确定、应用、保存、取消等流程操作必须留在固定 `footer`，不得放入可滚动 `children` 或标题区。`CenteredModal` 为短内容提供内部滚动视口和固定底栏；`FullScreenModal` 的 `bodyMode="scroll"` 由容器管理滚动，`bodyMode="fill"` 时宿主管理全高内容及滚动；`BottomSheet` 默认按内容调整高度，达到 `maxHeightRatio` 上限后滚动；显式传 `dynamicHeight={false}` 时使用固定吸附高度。`PickerField` 按内容调整高度，上限内保留搜索和选项滚动。
- **水平留白与内容宽度**：`BottomSheet` 的 body、固定 footer 包装区和标题各自使用 `Spacing.base`（16dp）水平留白，三者内容边界对齐；body 内容默认沿横向拉伸，根节点应占满扣除两侧留白后的可用宽度。宿主 `children` 根容器、`ScrollView` / `FlatList` 的 `contentContainerStyle`、自定义 `footer` 根节点不应再添加同级水平 `padding` / `margin`，也不应无业务需要设置 `maxWidth` 或固定宽度，否则内容会比标题窄或额外缩进。搜索框、`ListCard` 等组件自身的内部 padding 保留。只有确需构成更窄内容列时才增加局部宽度/留白，并确保同一内容区的元素共用该对齐边界。
- **唯一页头**：三种模态容器使用 Sunxu `ModalHeader`，统一为左侧标题、副标题和右侧“×”；业务侧只传标题、关闭回调及可选的关闭禁用状态，不自行绘制返回或关闭控件。`FullScreenModal` 在平台顶部安全区之外保留 `Spacing.sm`（8dp）呼吸间距；`PageHeader` 只用于导航页面，不用于弹窗。
- **受控关闭**：`closeDisabled` 同时禁用右上角“×”和系统返回键，适用于必须通过明确流程动作退出的任务；关闭控件暴露 disabled 状态和可配置的无障碍名称。
- **状态、布局与无障碍**：宿主管理 visible、提交/loading、disabled、校验及关闭恢复；容器只提供可见状态和回调承载，不调用业务 API。`CenteredModal` 默认允许点遮罩关闭，可通过 `closeOnBackdropPress` 关闭该行为；`closeDisabled` 同时禁用页头关闭、遮罩关闭和系统返回键。footer 固定在滚动视口外；自定义 footer 内容默认拉伸至可用宽度，行内操作可用 `flex: 1` 等分填满剩余空间；窄屏须换行或堆叠且不得缩小触控目标。流程按钮使用 `ActionButton` 或等价共享按钮，提供可访问名称及 disabled/loading 反馈；至少保持平台最小触控高度。
- **标准调用**：

  ```tsx
  <FullScreenModal
    visible={visible}
    onClose={onCancel}
    title="编辑记录"
    footer={(
      <View style={styles.actions}>
        <ActionButton variant="secondary" onPress={onCancel}>取消</ActionButton>
        <ActionButton onPress={onSave}>保存</ActionButton>
      </View>
    )}
  >
    <FormField label="名称" value={name} onChangeText={setName} />
    {/* 只放可滚动的表单内容 */}
  </FullScreenModal>
  ```
- **内部状态与恢复**：可见、关闭、提交、loading、disabled 和校验状态由宿主控制；弹窗只呈现回调与状态，不调用业务 API。取消/系统返回由 `onClose` 恢复宿主状态；提交成功或失败由宿主反馈。底栏内按钮继续使用 `ActionButton` 或其他带可访问名称/状态的共享控件。
- **适用边界**：自定义 React Native Modal 只要含有流程按钮，也必须把按钮区与可滚动内容分开，并自行处理底部安全区。静态内容日期选择器等可在不可滚动选择器之后放独立操作区；系统 `Alert` 由平台安排原生按钮。即时生效选项列表、相机/媒体查看等没有确认闭环的弹层不额外增加固定操作区。
- **选择依据**：成熟组件同样把流程动作建模为独立区域：React Native Paper 提供 [`Dialog.Actions`](https://callstack.github.io/react-native-paper/docs/components/Dialog/DialogActions)；Gorhom Bottom Sheet 提供 [`footerComponent`](https://gorhom.dev/react-native-bottom-sheet/custom-footer) / [`BottomSheetFooter`](https://gorhom.dev/react-native-bottom-sheet/components/bottomsheetfooter) 并锚定面板底部。Sunxu 包装层沿用插槽语义，同时统一主题、关闭、内容滚动和安全区；不接受把动作按钮塞进 `children` 后依赖页面长度决定是否可见。
- **选择依据**：成熟组件同样把流程动作建模为独立区域：React Native Paper 提供 [`Dialog.Actions`](https://callstack.github.io/react-native-paper/docs/components/Dialog/DialogActions)；Gorhom Bottom Sheet 提供 [`footerComponent`](https://gorhom.dev/react-native-bottom-sheet/custom-footer) / [`BottomSheetFooter`](https://gorhom.dev/react-native-bottom-sheet/components/bottomsheetfooter) 并锚定面板底部。Sunxu 包装层沿用插槽语义，同时统一主题、关闭、内容滚动和安全区；不接受把动作按钮塞进 `children` 后依赖页面长度决定是否可见。
- **Catalog**：`CenteredModal` 展示居中提示与固定双按钮，`FullScreenModal` 示例用长表单与 `footer` 双按钮；`ChoiceSheet`、`FilterBar` 用自定义 `footer`。窄屏、滚动到底、按钮回调与固定底栏几何记录在对应验收文档。

## 依赖和可移植性

- UI 运行时入口为 `sunxu` 和 `sunxu/core`；可选的 `sunxu/query` 仅封装通用 TanStack Query provider、Tab 查询键和失效工具，不承载 MES 或宿主业务。
- 组件只依赖 props、回调、通用主题 context 和明确声明的 UI peer dependencies；不导入来源 App 的 `@/`、API client、Zustand、登录态或私有配置。
- 权限控件只消费宿主传入的结果/判断回调，不自行解释权限码。
- 新增 peer dependency 必须由当前公开运行代码的 import 支撑；不复制来源 App 的完整依赖清单。

## 验证、授权与发布

- 类型检查不能代替 UI 验收；UI 变更应在可运行示例或真实宿主页面、实际视口及相关状态中检查，并记录截图和几何/溢出数据。
- 用户于 2026-11-06 选定 MIT，Sunxu 从 `0.1.3` 起使用根目录 `LICENSE` 和 package 元数据 `MIT` 公开发布；`0.1.0`–`0.1.2` 保留各自发布时的 `UNLICENSED` 元数据。包文件白名单包含运行时代码、README、许可证和 `docs/tab-query-caching.md`，peer dependencies 不捆绑。
- 按项目约定在 `main` 开发、提交并推送通过验证的当前任务变更；未来新增第三方代码或资产仍须单独核实再分发权与版权声明。

## CRM 来源组件盘点与合入结果

来源为 `../dongjian-crm` 的 `main` 分支，提交 `1732835a54ae62710089b0a5f096da76545bad2a`。完整盘点 `src/components/**` 共 98 项：35 项复用现有 Sunxu 通用实现，10 项合并 CRM 优化，2 项新增为通用组件，4 项 CRM 差异经评估后保留 Sunxu 既有能力，47 项因业务领域、宿主集成或数据/导航耦合而排除在通用运行时之外。CRM 业务、地图和宿主生命周期模块留在 CRM App。

本次新增 `DateNavigator`、`DetailActionBar`；优化日期字段的标签/触控尺寸、详情卡片外层样式、实体选择器分类侧栏、全屏弹窗填充与沉浸模式、照片多选/封面、底部弹层输入法适配、搜索栏和状态标签。`FormLabel`、`QuickNumInput`、`ScanCameraModal` 保留 Sunxu 已有帮助/连续扫码能力；CRM 对筛选控件的触控尺寸和隐藏高级筛选行为已在 Sunxu 实现，无需重复改动。`examples/catalog` 增加组件示例页，便于后续项目直接查看和组合这些公开组件。

CRM 与 MES 固定提交 `e92d02d7cf2269cf8c564a60ff6a00255e903c8e` 比较：84 项同路径，其中 64 项内容一致、20 项不同；CRM 独有 14 项，MES 独有 4 项。CRM 页面私有目录另有 6 个文件：5 个被 `ProfileScreen` 引用、共 6 条 import 声明（`PieceworkPeriodPicker` 有类型与值两条导入），另有 1 个未被 screens 引用；没有跨页面复用，均留在 CRM App。

逐项来源提交、当前工作树 SHA-256、来源依赖、目标、适配与排除理由见 [CRM 迁移清单](./migrations/crm-components.md) 和 [JSON 账本](./migrations/crm-components.json)。当前 CRM 工作树有 2 个未提交组件文件，按逐文件快照记录；CRM 仓库没有根 `LICENSE`，当前账本不代表对外再分发授权。

本次组件 UI 的真实页面截图和几何/溢出证据未完成，视觉状态为 `UNVERIFIED`。一次 Expo Web `/`、375×812 CSS px 预检在 15 秒内没有呈现预期首屏，浏览器按一次性停止规则关闭；没有重试或保存截图/DOM。包和示例类型检查通过，Metro Web bundle 成功，但不代表视觉验收通过。详情及失败原因见 [CRM 迁移清单](./migrations/crm-components.md) 与 JSON 账本。

## 2026-11-05 宿主主题类型与源码可移植性修复

接入 `dongjian-crm` 宿主时发现两项可移植性问题并修复：

- `ThemeColors` 原为 `typeof Colors.light | typeof Colors.dark` 字面量类型，宿主品牌色（如 CRM 深绿 `#007D35`）无法通过 `SunxuProvider.theme` 传入。已放宽为结构化映射类型：颜色值统一为 `string`，仅 `statusBar` 保留 `'auto' | 'inverted' | 'light-content' | 'dark-content'` 字面量联合以供 Expo `StatusBar` 消费。
- 42 个源文件共 78 处相对 import 携带 `.ts/.tsx` 扩展名，要求每个消费方 tsconfig 开启 `allowImportingTsExtensions`。已全部去除扩展名，消费方无需额外 tsconfig 配置，Metro/Bundler 均可解析。

两项变更不改变任何组件运行时行为与视觉表现，Sunxu 自身 `tsc --noEmit` 通过。CRM 宿主以打包产物与全量类型检查做接入验证。

## 2026-11-06 CRM 接入审计修正与 0.1.2

CRM 宿主对 49 个再导出组件与来源基线逐文件比对后，修正与修复如下：

- 盘点更正：`DateNavigator`、`DetailActionBar` 在 CRM 基线中已存在，实为原样迁移而非新增；`ScanCameraModal` 的"帮助"能力实际位于 `FormLabel`/`QuickNumInput`，ScanCameraModal 仅保留连续扫码。
- 触控热区修复：`FilterBar.advChip`（36px 无 hitSlop，高级筛选面板选项）补 `hitSlop={top:4,bottom:4}` 达到 44 有效热区；`MultiEntityPickerField.fieldWrapper` 42px 恢复 `MIN_TOUCH_TARGET`。其余紧凑视觉样式（StatusTabs 34/32、FilterActionButton 36、FormLabel 28 等）均已有 hitSlop 补偿、有效热区 ≥44，属既定设计模式，不再改动。
- 行为语义说明：`FilterBar` 快捷行的 `advancedExtra` 改为无条件参与行可见性判断（来源基线把它与 `!hideAdvancedButton` 绑定，导致 CRM 通话页"按客户筛选"等传入内容从未渲染）。此为有意的语义修正，宿主如不传 `advancedExtra` 不受影响。
- 潜伏 API 差异备忘：`OfflineIndicator` 改为必填 props（不再自接 store）；`FormPage.onBack` 不再默认 `navigation.goBack()`；`EntityPickerModal` 分类侧栏改为 `categoryLayout="sidebar"` 显式开启（默认快捷筛选），默认搜索占位改为"搜索..."。上述项当前 CRM 均无调用方或无实际影响，记录以备后续消费方排查。

## 2026-11-06 通用地图与图表组件套件

按跨 App 复用需求新增通用视觉能力：

- `MapScreenContainer` 提供全屏地图画布、头部/角落控件/底部信息插槽与安全区避让；现有 `PageHeader` 和列表、表单、详情容器继续作为通用页面基础。
- `sunxu/maps` 提供 `useCurrentLocation`、`MapLocationButton`、`MapControlButton`、`MapControlStack`、`MapZoomControls`、`MapMarker` 和 `MapCurrentLocationMarker`。定位在用户明确点击后申请前台权限并获取一次坐标；不给组件启动后台定位。
- `ChartPanel` 和 `ChartLegend` 提供图表区域、主题化图例以及加载、空、错误/重试状态。`sunxu/charts` 增加主题适配的柱、线、饼、雷达图，使用 React Native 原生 `react-native-gifted-charts` 渲染。
- 地图厂商 View/Marker、相机/缩放 API、密钥、坐标系转换、路线/地理编码与业务数据仍由宿主 App 注入；Sunxu 的位置坐标契约为 `{ latitude, longitude }`。Apache ECharts 的 Web Canvas/SVG 运行时没有并入原生组件包。
- `expo-location`、`react-native-gifted-charts`、`react-native-svg` 和 `expo-linear-gradient` 按地图/图表入口作为可选 peer dependencies，避免未使用相应子路径的 App 被迫加载它们。Gifted Charts 运行时要求安装 Expo Linear Gradient 或 React Native Linear Gradient；catalog 固定使用 Expo 实现。
- `examples/catalog` 的“地图图表”页示范页面容器、地图叠层、标记、前台定位调用与柱/线/饼/雷达图。预览地图底图是明确标注的宿主插槽示意，不声称完成厂商地图渲染验收。

验证记录见[地图与图表组件渲染验收](./verification/maps-charts.md)，包含竖屏/横屏截图、定位模拟、DOM 几何/溢出及组件间距 ledger。原生 SDK Marker/相机行为仍需各宿主地图供应商适配后单独验收。npm 版本和 CRM 依赖更新继续受授权规则约束。

## 2026-11-06 SwipeableRow 无障碍修正

`SwipeableRow` 继续由宿主传入行操作和回调；通用组件提供左滑露出右侧操作，并由行本身执行宿主的详情回调。修正如下：

- 行没有 `onPress` 时直接渲染 `children`，不再额外套一层无回调的 `TouchableOpacity`，避免无障碍树把子控件合并为无操作的单一行。
- 行有 `onPress` 时才提供按钮角色。
- 左滑操作按钮暴露按钮角色和对应标签，并至少保持 44dp 高度。
- 没有 `ListCard.Actions` 的普通详情行可以由 `SwipeableRow.onPress` 持有点击回调；子 `ListCard` 只负责内容和卡片样式。行点击直接调用宿主回调，不额外调用 `close()`；右滑操作按钮才先关闭操作区再执行动作。含有 `ListCard.Actions` 的卡片改由 `ListCard.onPress` 持有详情点击，左滑行只负责展示右侧溢出操作。
- `SwipeableRow` 的行点击区和操作按钮使用 React Native `TouchableOpacity`。行内展示内容保持非交互，电话、评论等独立操作作为并列子项；避免在整行点击区内再包一层覆盖大面积的 Pressable。
- `ScalePressable` 的缩放只作用于内部视觉层，外层按压目标保持不变形，避免 Android 列表虚拟化与动画变换造成点击命中区偏移。
- 横排和反向横排的内部视觉层填充可用宽度并允许收缩，行内弹性文字容器可正常分配空间。调用方继续通过外层 `style` 指定布局。
- `BottomSheet` 使用根级 `BottomSheetModalProvider` 提供的 portal host；不要在其内部再嵌套 `PortalProvider`，否则详情等弹层会收到点击状态却无法显示。
- 主行点击必须立即打开详情，详情接口在弹层内继续加载；行内电话、评论等独立按钮须调用 `event.stopPropagation()`，避免一次点击同时执行行详情。

列表记录的标准操作布局与组合示例见上方 [ListCard.Actions 与 SwipeableRow 列表操作契约](#listcardactions-与-swipeablerow-列表操作契约)。没有左滑操作时，可直接用 `ListCard.onPress` 承担整行主动作；不要让 `SwipeableRow` 与内层 `ListCard` 同时处理同一行详情点击。

运行时手势展开仍需在原生宿主设备上检查；类型检查通过前不发布新包。当前公开包授权门禁见[授权与发布](#验证授权与发布)。

## 2026-11-09 列表卡片触控与拨号操作样式

- `ListCard` 没有 `onPress` / `onLongPress` 时渲染普通 `View`，不创建禁用态 `TouchableOpacity` 边界。使用标准底部操作区时，通过 `ListCard.Actions` 把详情触控区与独立按钮分开；无底部操作区的左滑行可由 `SwipeableRow.onPress` 统一处理点击。
- 固定在页面边缘的主操作使用 `FAB`，不要用默认透明的 `IconActionButton` 伪装浮动按钮。`FAB` 支持禁用状态、读屏状态、测试标识和 `StyleProp<ViewStyle>` 定位样式；普通行内图标动作按强调级别显式选 `plain`、`tinted` 或 `filled`。
- `DialPad` 按键使用 `surfaceSecondary` 和 `border` 形成可辨识的触控面；按压时变为边线色。颜色跟随主题，不由宿主覆盖样式。
- Catalog 展示拨号图标的填充状态、页面主操作 FAB，以及“整行进入详情 + 左滑更多操作”的标准组合。宿主不再把详情回调嵌在手势行中的内层卡片上。

## 2026-11-06 StatusTabs 轨道宽度与禁用态修正

`StatusTabs` 的非滚动 `rounded`/`pill` 模式中，轨道未参与父级横向伸展，导致默认 `stretch` 的标签挤在内容宽度内；部分窄宽布局会把标签压窄或裁掉。现在仅在 `sizing="stretch"` 时让轨道占满父级剩余宽度，`sizing="hug"` 和 `scrollable` 仍按内容宽度排布。同步让 `disabled` 在非 `underline` 变体中真正不可点、显示禁用态并暴露无障碍状态。

API、筛选状态所有权、主题 token、标签顺序、计数徽标和触控补偿保持不变。Catalog 增加与 CRM 时间轴相同的四项 Pill 示例及禁用态示例，供后续复核。

验收记录见[StatusTabs 布局与状态验收](./verification/status-tabs.md)，包含 Expo Web 375×812、320×720、812×375 浅/深色渲染、几何/溢出、选择切换和禁用态证据。原生 iOS/Android 触控范围仍为 `UNVERIFIED`。`0.1.0`–`0.1.2` 发布包标记 `UNLICENSED`；用户已选定新版本使用 MIT。

## 2026-11-06 StatusTabs underline 标签居中修复

CRM“客户 / 商机”导航的两个等宽 Tab 文字贴近格子左缘，而选中指示线按格子居中。根因是 underline Tab 使用横向 flex 布局但缺少主轴居中；在共享 `underlineTab` 增加 `justifyContent: 'center'`，不改 API、等分宽度、选中指示线、状态所有权或回调。Catalog 增加相同的两项导航示例。

渲染与 DOM 几何记录见[StatusTabs underline 对齐验收](./verification/status-tabs-alignment-2026-11-06/README.md)。375×812、320×720 竖屏及切换交互通过；812×375 的示例截图未显示落在首屏以下的控件，因此该格标记 `UNVERIFIED`。CRM 认证路由与原生 iOS/Android 也未验证。Sunxu 源码修复已在 `21bda27` 推送，MIT 元数据从 `0.1.3` 起生效；为兼容 CRM Expo `55.0.26`，`34f3a0f` 将 Expo peer 范围修正为 `~55.0.0`，并发布 `0.1.4`。CRM 已精确锁定 `sunxu@0.1.4`；干净安装、类型检查和 iOS JS bundle 导出通过，受保护的 CRM 认证路由仍为 `UNVERIFIED`。

## 2026-11-06 DateNavigator 周期导航

`DateNavigator` 新增可选 `period`（日/周/月/年）和 `maximumDate`。前后按钮以所选周期为单位移动，周一作为周起始；切换周期时锚定到该周期首日，最大日期约束同步限制日期选择与前进操作。未传这些属性的原调用继续按天移动且允许查看未来日期，周期选项和日期状态仍由宿主控制。

## 2026-11-09 弹窗表单固定底栏

- `FilterBar` 高级筛选改用共享 `BottomSheet`；筛选项在滚动区，重置/应用操作通过固定 footer 展示。
- iOS `DatePickerField` 的取消/确定操作移到选择器弹窗底部。`FullScreenModal` 和 `BottomSheet` 的 API 注释明确 footer 与内容滚动区分离；Catalog 示例改用固定完成按钮并增加长筛选项示例。
- `npm run typecheck` 通过。渲染验收为 `UNVERIFIED`：Expo Web 可打开 Catalog，但单次交互未能定位到可见的“应用高级筛选”按钮；未收集截图和 DOM 几何。iOS 原生日期选择器也未完成实际渲染核对。记录见[弹窗表单底栏验收](./verification/modal-form-footer-2026-11-09/README.md)。

## 2026-11-10 统一弹窗固定操作区 API

- `FullScreenModal` 和 `BottomSheet` 新增首选 `footer: ReactNode` 插槽，并保留旧 `renderFooter` 作为弃用兼容 API。内置 `confirmText` / `onConfirm` 与自定义 footer 通过互斥 TypeScript 联合类型约束；footer 仍由弹窗放在滚动区外，并负责底部安全区。
- `FilterBar` 高级筛选和 `ChoiceSheet` 迁移到 `footer`；Catalog 增加可滚动客户表单和固定“取消 / 保存”操作区示例。宿主只向 `children` 提供表单内容，流程按钮通过 `footer` 提交。
- `npm run typecheck` 通过。Expo Web `/` 在 375×812 与冷启动 320×720 下检查了表单滚动、底栏固定、并列按钮等分填满、44px 按钮、12px 底部间距及取消/保存回调；6 项测量通过 spacing ledger validator。`ChoiceSheet` 的 BottomSheet Web 面板未能显示，原生 iOS/Android 和系统读屏也为 `UNVERIFIED`。同一文档从 375px 动态缩至 320px 时，空 Toast host 曾造成 11px document overflow；冷启动 320px 未复现，动态调整行仍标 `UNVERIFIED`。完整证据见[弹窗固定操作区验收](./verification/modal-footer-contract-2026-11-10/README.md)，总体状态 `PASS WITH UNVERIFIED`。

## 2026-11-09 CRM 通用组合控件提取

### 组件盘点

| Component | Layer / user job | Visible owner | Source of truth | Composition and state owner |
|---|---|---|---|---|
| `DialPad` | Composite；输入电话号码、删除末位并把当前号码交给宿主 | 宿主的拨号弹层内容区 | `src/core/components/DialPad.tsx`，Sunxu `0.1.6` | 宿主控制 `value`、SIM 拨号、权限和结果；组件只绘制键盘并回调 |
| `AudioPlayer` | Composite；查看音频时长/进度并请求播放、暂停或 seek | 宿主的录音/音频内容区 | `src/core/components/AudioPlayer.tsx`，Sunxu `0.1.6` | 宿主管理音源、播放器实例、播放状态和错误；组件只展示状态并回调 |

### `DialPad` 契约

- **Anatomy/API**：可编辑号码、4×3 电话按键、删除末位按钮、提交按钮。受控 `value`、`onChangeText`、`onSubmit`；可选 `maxLength`（默认 20）、`placeholder`、全局 `disabled`、`isSubmitting` 和整体 `size`（`regular` / `large`，默认 `regular`）。按键追加标准 `1–9`, `*`, `0`, `#`；按键不会调用电话或权限 API。
- **号码粘贴**：`full` 模式使用原生输入框，支持长按粘贴、选择替换和外接键盘粘贴。输入会移除空格、括号和连字符等格式字符，保留数字、星号、井号及开头的 `+`，按 `maxLength` 限制后通过 `onChangeText` 回传。聚焦时不弹出软件键盘，保留拨号键盘。禁用或提交中不可编辑。粘贴不会自动拨号。`keypad` 模式仍由宿主管理号码显示和粘贴。
- **States**：空值显示占位且提交禁用；有值可删除/提交；按压态只改变按键底色/操作透明度；`disabled` 禁止所有按键；`isSubmitting` 显示原生 spinner 并禁用删除/提交，号码按键保留现有 CRM 行为；拨号成功、失败及重试由宿主反馈。选中、焦点可见、加载列表、空结果和 hover 不适用：组件没有选择模型、异步请求、结果集合或桌面指针目标。
- **Tokens/layout/responsive**：主题背景、文本、次级文本、边线和主色来自 `useTheme`；默认 `layout="compact"` 的键盘行间距 10dp、列间距 12dp、按键 64×64dp，`large` 为 80×80dp 并放大数字与字母。需要占满手机内容区时可使用 `layout="fill"`，三列等宽伸缩，保留对应高度和圆角，宽容器中最大宽度 420dp 并居中。父容器负责与标题/表单的间距。
- **Accessibility**：号码输入框提供名称和长按粘贴提示；每个键提供按钮角色、号码/星号/井号名称和添加提示；删除/提交提供描述性名称与禁用/忙碌状态。触控面均不小于 64dp。读屏焦点顺序按视觉顺序从号码、按键、删除到提交；不使用颜色作为唯一禁用信号。
- **Recovery/composition**：宿主通过更新 `value` 清空/恢复输入；可以放入 `BottomSheet` 或其他内容容器，不负责标题、安全区、关闭、授权、SIM 卡选择或错误提示。最近邻替代是页面自行拼按键、输入显示和提交按钮；它使同一职责的几何、可访问名称和 disabled/loading 行为继续散落在宿主，因此统一到共享组件。

```tsx
<DialPad layout="fill" value={number} onChangeText={setNumber} onSubmit={handleDial} />
```

Catalog 的拨号键盘示例展示通栏布局。默认圆形布局和键盘专用模式继续兼容。

号码输入与底部弹层适配已完成静态类型检查。设备上的原生粘贴菜单与读屏交互为 `UNVERIFIED`。

### 2026-11-11 宽容器按键尺寸修正

实际 Catalog 和 Tel App 使用中，`flex: 1` 让按键宽度随宿主拉伸，形成宽胶囊，与本契约要求的 64×64dp 圆形触控面冲突。按键现固定 64×64dp、三列居中；Tel App 的拨出主操作统一使用电话图标，SIM/SIP 方式继续由状态提示和读屏名称表达。渲染与 DOM 几何见[本次验收记录](./verification/dialpad-key-shape-2026-11-11/README.md)。

### 2026-11-18 拨号盘大尺寸选项

`DialPad.size` 新增 `large` 选项，按键调整为 80×80dp、放大数字与字母，并增加行列间距；默认 `regular` 继续使用 64×64dp，现有调用视觉不变。Tel App 的常驻拨号面板启用 `large`，呼叫操作留在面板内容底部并将底边留白收至 8dp。面板打开时，宿主将屏幕安全区底色切换为白色，消除面板和导航栏之间的灰底；面板关闭或离开通话页后恢复页面底色。Catalog 用大尺寸展示该变体。

### `AudioPlayer` 契约

- **Anatomy/API**：播放/暂停按钮、标题与状态、可选进度拖动/点按区域、已播放和总时长。受控 `isPlaying`，必填 `onToggle`；可选标题、空闲状态文案、时长、当前时间、`isLoading`、`disabled`、`onSeek` 和阻止父级 Pressable 冒泡。默认标题“音频”，宿主可传“通话录音”等语义名称。
- **States**：默认暂停/播放态由宿主提供；按压有透明度反馈；加载时显示 spinner、禁用播放；禁用态禁止播放与 seek；仅在正在播放、已提供 `onSeek` 且时长大于零时允许拖动/点按及读屏步进；播放源错误和重试由宿主处理。选中、空列表、表单校验、hover 不适用：没有选择或数据集合，也不是表单字段或桌面组件。
- **Tokens/layout/responsive**：使用语义背景、主色、文字和边线；播放器最小高 58dp，左侧按钮视觉 40dp、触控扩展后 48dp，进度轨道触控高 48dp。长标题允许收缩，右侧状态和时间保持可读；父容器拥有播放器外部间距。
- **Accessibility**：播放/暂停按钮按标题生成名称并报告 disabled/busy；进度条暴露 adjustable 角色、时长/当前位置和前后 5 秒系统动作；装饰图标不进入读屏树。焦点次序与视觉顺序一致，支持触屏和读屏调整，不提供键盘快捷键。
- **Recovery/composition**：组件不读取音源、不管理播放实例；宿主可以在暂停/切换记录时重设时间或从错误中恢复。可放入列表卡片、详情卡片或弹层；不负责卡片/标题、安全区、媒体权限和播放错误。最近邻替代是 CRM 私有 `CallRecordingPlayer`；它已在通话、客户动态和驾驶舱重复出现，改为中性 `AudioPlayer` 保留回调边界并统一状态/可访问性实现。

`examples/catalog` 在地图图表示例页展示两组件，真实渲染与几何证据见[组合控件验收](./verification/composite-controls-2026-11-09/README.md)。该示例在 Expo Web 上验证布局和回调；原生 iOS/Android 设备、系统读屏与完整 Dynamic Type 档位仍需宿主验收。CRM 侧保留 SIM/API/错误处理，只把通用 UI 迁入 Sunxu。

## 2026-11-09 Android 全屏弹窗键盘避让

`FullScreenModal` 的 `avoidKeyboard` 在 Android 上根据独立父视图的实际底边位移计算系统已完成的键盘避让量，再通过 `keyboardVerticalOffset` 扣除，避免系统窗口 resize/pan 与组件重复避让；测量父视图排除键盘动画视图自身的布局变化。键盘关闭后重新采集基线；iOS 行为及固定 footer、表单滚动职责不变，未增加宿主业务依赖。

Catalog 增加含多个输入框和固定保存栏的键盘避让表单，可用于复核低位输入框聚焦时的可见区域。小米 2510DRK44C（MIUI V816）原生 APK 构建成功，但设备以 `INSTALL_FAILED_USER_RESTRICTED` 拒绝安装；未取得渲染截图和窗口几何数据，因此设备视觉验收为 `UNVERIFIED`。

## 2026-11-10 Android 键盘态固定操作栏

Android 全屏弹窗以 Sunxu 独立父视图测量系统已应用的 resize/pan 位移，子级 `KeyboardAvoidingView` 使用 `height` 行为只补足剩余键盘避让，固定 footer 保持在键盘上方。测量不包含子级自身的动画高度，避免形成反馈循环；iOS 继续使用 `padding` 行为。

## 2026-11-09 Sunxu 操作组件与 CRM 单条拜访接入

- 新增通用 `ActionButton`、`IconActionButton`、`ActionMenu`、`ChoiceSheet`、`SectionCard`、`MetricCard`、`Divider`、`ScalePressable` 和根级 `ToastHost`。它们只处理展示、交互状态和回调，不读取 CRM 数据或权限。
- `ChoiceSheet` 的选择项留在滚动区，“取消 / 确定”通过 `BottomSheet` 的固定 footer 插槽承载；表单确认流程不能跟随选项滚出视口。该调用已随 2026-11-10 的 API 收敛改用 `footer`；旧 `renderFooter` 只保留兼容。
- CRM 每条拜访计划现在使用共享 `ListCard` 和 `ActionButton`；单条计划自己提供开始、结束和路线恢复操作。结束表单使用 `FullScreenModal` 固定底栏。Sunxu 不承担拜访 API、状态校验和定位业务。
- Catalog 新增操作菜单、单选弹层、按钮状态、轻按反馈、摘要卡片、分隔线和 Toast 示例，供可视核对。
- Sunxu 源码版本升至 `0.1.8`。npm registry 当前尚无该版本；CRM 使用精确 Git commit 作为依赖，本次不发布 npm 包。

`FilterBar` 的快捷筛选配置可设置 `includeAllOption: false`，省略“全部”并让当前选中项保持选中；默认仍显示“全部”，兼容现有调用。Catalog 与宿主菜单可据此复用相同筛选语义。

## 2026-11-09 Tel App 通用组件接入扩展

Tel App 接入检查中发现可共享而宿主先前自绘的加载、按压反馈、分隔线、Toast 容器和拨号键盘能力，现由 Sunxu 公共组件承接；Tel App 直接消费公开 API，不保留同义通用包装。

- `InlineLoading.size` 支持 React Native 加载指示器的字符串尺寸与具体数字尺寸，主题颜色仍由 Sunxu 提供；Catalog 展示 12、16 和 large 三种尺寸。
- `DialPad` 增加宿主键盘模式 `variant="keypad"` 与 `onKeyPress`，按键结果仍由宿主处理，不调用电话、权限或 SIM API。
- `StatusTabs` 的 `TabItem` 暴露 `testID`；`Badge` 与 `ProgressBar` 提供标准 `style` 接入点；`SelectableChip` 提供 `accessibilityLabel`、`accessibilityRole`、透明 `hitSlop` 和 `suffix` 插槽。
- 新增可复用 `ScalePressable`、主题化 `Divider` 与根级 `ToastHost`，并在 `src/core/index.ts` 导出。
- 类型检查通过前，不发布新 Sunxu 包。Tel App 当前从相邻仓库以 `link:../../sunxu` 实时依赖共享源码，避免复制本地 Git 历史和示例依赖；发布和版本升级由各自项目流程单独处理。

Tel App 的真实设备/模拟器路由截图、长列表与弹层状态的几何/溢出证据未纳入 Sunxu catalog，本次宿主视觉验收仍标记为 `UNVERIFIED`，不能以类型检查替代。

## 2026-11-09 SectionCard 标题与 FilterBar 快捷筛选约定

- `SectionCard.title` 改为可选。它表达内容分组，不强制产生可见标题；只有标题能补充页面上下文、区分业务对象/任务/状态时才显示。当前 Tab、导航或邻近筛选已明确主题时省略标题，避免重复使用“概览”“信息”等泛化词。无标题且无副标题/右侧动作时不渲染 header，也不保留 header 与 body 之间的空隙。
- Catalog 同时展示有标题和无标题的 `SectionCard`，说明标题选择与容器外观分开。
- `FilterBar` 的快捷选项可设置 `includeAllOption: false`：隐藏“全部”，并避免再次点击当前选项时清空选择。默认 `true` 保持普通筛选可清除的原契约。
- 通话记录页已有“通话”主 Tab 和清晰的快捷/高级筛选、状态切换，移除没有额外业务辨识价值的“通话概览”容器标题，保留内容分组。
- `StatusTabs` 只负责选项、计数和选择状态，不添加可见解释行；业务差异写进标签/指标，必要的辅助解释用 `TabItem.accessibilityHint` 提供给读屏。Catalog 的 StatusTabs 示例只展示选项本身。

## 2026-11-09 默认主题色对齐东健 CRM

- `SunxuProvider` 未传宿主主题时，默认浅色主色改为 `#007D35`、主色浅底改为 `#E6F7EC`；深色主色改为 `#1F7A45`、主色浅底改为 `#10271A`。标签栏激活色与对应主题主色一致。
- Catalog 示例页的当前标签改为读取 `colors.primary`，避免继续硬编码旧蓝色。宿主显式传入的主题不变；`info`、`success` 等语义状态色也保留原值。
- CRM 当前主题定义来源：`../dongjian-crm/app/src/constants/colors.ts`。渲染与几何/溢出验收见[默认主题色验收](./verification/theme-default-brand-green-2026-11-09/README.md)。

## Sunxu 0.1.9 组件库核对

- `SectionCard.title` 可省略；没有标题、副标题或右侧操作时不产生空 header 或额外间距。
- `StatusTabs` 为 TabItem 增加仅供读屏使用的 `accessibilityHint`，不增加可见说明行。
- 默认主题色和 Catalog 组件示例对齐 CRM；快捷 FilterBar 示例覆盖隐藏“全部”并保留当前选择的配置。
- Catalog 在 375×812 Expo Web 视口下通过可见布局和快捷筛选切换检查。无标题分组和主色截图、DOM 几何及横向溢出记录见[验收记录](./verification/theme-default-brand-green-2026-11-09/README.md)。快捷筛选展开态截图只留在当前 CUA 检查记录，未归档到仓库；原生 Android/iOS 和深色主题复核仍为 `UNVERIFIED`。本次未发布 npm 包。

## 2026-11-10 Avatar 与 ProfileIdentity

- 新增通用 `Avatar`：优先展示宿主传入的头像 URL，图片缺失或加载失败时回退到姓名首字母；可选点按回调、最小触控区域、禁用态、上传忙碌态和无障碍名称。组件不调用照片选择、权限或上传 API。
- 新增组合组件 `ProfileIdentity`：将 `Avatar`、显示姓名和宿主提供的 `metadata` 插槽组成身份摘要。点击头像的行为由宿主回调提供；组件不拥有整行导航、资料字段、权限或保存逻辑。
- 两组件通过 `src/core/index.ts` 公共导出；Catalog 覆盖姓名回退、可更换头像、上传中和身份摘要示例。`metadata` 可承载 CRM 的组织/职位字段或 Tel App 的坐席/分机字段，字段含义和数据源仍归宿主。
- Expo Web Catalog 在 375×812、320×720 和 812×375 浅色视口，以及 375×812 深色主题完成渲染；点击回调、忙碌态禁用和 `aria-busy` 已验证。`npm run typecheck`、Web 导出及 spacing ledger 校验通过。截图与几何记录见[Avatar 与 ProfileIdentity 验收](./verification/profile-identity-2026-11-10/README.md)。
- 有效头像 URL 显示/失败回退、东健 CRM/Tel App 真实资料路由接入、原生 iOS/Android、系统读屏和动态字体仍为 `UNVERIFIED`。
- `PhotoPicker` 只管理受控图片 URI、预览、移除和封面顺序；上传、业务证据 ID 与头像更新均由宿主维护。

## 2026-11-10 IconActionButton 紧凑布局尺寸

- `IconActionButton.size` 控制按钮布局框，不受平台最小触控尺寸反向撑高；默认布局尺寸仍为 44dp。
- 组件按 iOS 44pt / Android 48dp 计算扩展 `hitSlop`。`ControlSize.iconButton` 的 32dp 布局框每边扩展 8dp，形成 48dp 触控区域；父级需保留足够间距，避免扩展热区覆盖相邻操作。
- Catalog 同行展示 32dp 紧凑按钮与 44dp 默认按钮，几何证据记录于[紧凑尺寸验收](./verification/icon-action-button-compact-2026-11-10/README.md)。原生 iOS/Android 的实际命中范围仍为 `UNVERIFIED`。

## 2026-11-10 Tel App 页面与操作状态复用

- `ListScreenContainer.title` 改为可选；父级导航或工作区已提供页面名称时省略页头，列表搜索/筛选仍由 `toolbar` 固定在结果区上方。标题缺省时不创建空 `PageHeader`。
- `SwipeableRow` 的 `SwipeAction` 增加 `disabled` 与 `loading`。忙碌时显示主题色文字上的 spinner，禁用重复触发，并暴露无障碍 disabled/busy 状态；普通无内嵌按钮的行详情由 `SwipeableRow.onPress` 管理，含 `ListCard.Actions` 的记录详情改由 `ListCard.onPress` 管理，业务操作回调归宿主。
- `ErrorBoundary` 增加宿主 `fallback` 插槽，并允许 `null` 显式隐藏共享兜底；默认重试改用 Sunxu `ActionButton`。
- `Skeleton` 读取系统减少动态效果偏好。宿主已有整组动效时可以传 `animated={false}`，继续复用主题骨架色与尺寸；Tel 页面骨架组合保留在宿主。
- `core/theme/tokens` 新增公共 `ControlSize`、`BorderWidth`、`MotionDuration`、`FontWeight.light` 和 `Spacing.none`、`Radius.none/xs`，用于统一控件高度、描边、动效时长、字重及零/细间距和小圆角。所有 token 由 `sunxu/core` 公开导出。
- 以上 API 与 Props 类型从 `src/core/index.ts` 公开导出。Catalog 在“组件示例”覆盖左滑忙碌状态和错误兜底，在“共享控件与地图图表”覆盖父级拥有标题时的无标题列表容器及 Skeleton。

Tel App 已改用以上契约，并将列表/表单/工作台容器、错误边界、拨号输入及骨架基础块接入 Sunxu。未登录状态无法访问的 CRM 与通话路由尚无宿主截图、几何和溢出数据，真实路由视觉验收为 `UNVERIFIED`；不能以 Catalog 或类型检查代替。

## 2026-11-10 统一表单字段与分组

- `FormField` 可编辑状态统一使用主题 `surface`、`border` 描边；聚焦与校验错误分别使用 `primary`、`error`，只读状态保留 `surfaceSecondary`。容器拥有共享描边和焦点反馈，Web 输入元素自身的浏览器轮廓被收敛到容器焦点态，避免双层色边。
- `FormFieldProps` 作为公开类型导出；新增 `containerStyle` 作为字段组布局入口，原 `style` 仍专用于原生输入框；聚焦/失焦回调与组件内部视觉状态并行触发。默认触控高度、圆角和间距使用 Sunxu tokens。
- `FormSection` 支持可选标题、`testID` 与 children；使用主题 surface、边线、标准标题层级和内部间距，不使用额外阴影。页面容器拥有分组之间的间距，字段组件只负责字段自身间距。
- `ContentWidth.form` 统一限定表单内容列为 720px 并居中；窄屏仍使用 12px 页面内边距，横屏/平板表单不再铺满整行。
- Catalog 表单示例按“客户信息 / 系统填写”分组，覆盖必填、错误、多行和只读字段；Tel App 资料页改用 `Avatar`、`FormSection`、`FormField` 与 `ActionButton`，不覆盖共享字段外观，资料保存、密码校验和头像 API 仍由宿主负责。
- 表单几何和交互状态记录见[统一表单验收](./verification/form-components-2026-11-10/README.md)。Catalog 的 Expo Web 检查不能代替 Tel App 登录后真实资料路由与原生设备验收；未取得宿主运行态证据的项目需标记 `BLOCKED` 或 `UNVERIFIED`。

### `PersistentBottomSheet` 契约

- **Anatomy/API**：非模态、可持续停留的底部工具面板；宿主控制初始 `index`、`snapPoints` 和 `onChange`，可选 `bottomInset`、手势关闭配置、内容/面板/手柄样式；命令 ref 暴露 `expand`、`close` 和 `snapToIndex`。它由 Sunxu 统一主题化并包住原生 BottomSheet 与内容视图。
- **适用边界**：拨号盘、播放控制等需要在当前页面上持续开合、允许多个吸附高度的工具面板。选择/确认/编辑等临时任务使用 `BottomSheet`，获得模态遮罩、标题和固定操作栏；表单页面使用 `FullScreenModal` 或 `FormScreenContainer`。
- **状态与可访问性**：索引、开合、业务忙碌状态由宿主维护；关闭、展开和吸附由 ref 控制。面板本身不执行电话、媒体、权限或数据请求。内部操作必须使用带可访问名称和状态的 Sunxu 按钮/字段。
- **Catalog** 在“共享控件与地图图表”展示可开合常驻面板；Tel App 的软电话通过 `PersistentBottomSheet` 承载拨号和通话控制，不再直接依赖 Gorhom 布局组件。

## 2026-11-10 页头与顶部安全区衔接

- `ScreenContainer` 将顶部安全区交给页头区域绘制：有页头时默认使用主题 `surface`，没有页头时使用页面 `background`。页头、状态栏下方的安全区和主题切换保持同一底色，正文仍使用原页面背景。
- `ListScreenContainer`、`DetailScreenContainer` 和 `FormScreenContainer` 默认采用此行为。自定义页头可通过 `headerBackgroundColor` 同步页头容器及顶部安全区背景；该属性在标题容器中也同步设置标准 `PageHeader` 的背景。
- 父级导航已处理顶部安全区时，继续从 `safeAreaEdges` 移除 `top`；容器不会再留第二段顶部空白。底部安全区规则不变。
- Catalog 的列表、详情和示例页继续使用标准页面容器，作为默认主题表面与顶部安全区的可运行示例；375×812、320×720 浅色和 375×812 深色的截图、DOM 几何及 seam 台账见[页头与顶部安全区验收](./verification/page-header-safearea-2026-11-10/README.md)。原生状态栏区域因 Expo Web inset 为 0px，标记为 `UNVERIFIED`。

## 2026-11-11 FilterBar 文本输入型高级筛选

- `FilterBar.advancedFilters` 新增 `TextFilterConfig`（`type: 'text'`，含 `key`/`label`/`placeholder`/`keyboardType`/`persist`），高级筛选面板直接用共享 `FormField` 渲染文本条件，输入框样式、焦点态与触控高度全部由 Sunxu 主题提供；宿主只传配置，不再通过 `advancedExtra` 手写 `FormField`。
- text 型配置的 key 自动并入高级筛选的暂存、应用与已选计数，`advancedExtraKeys`/`advancedExtraActiveKeys` 无需再为这些字段手动维护；持久化/恢复同样按 `persist` 语义处理。
- `FormFieldProps.label` 改为可选：传空字符串时不渲染标签行，供分组标题已在上文提供标签的场景使用；无障碍名称缺省回落到输入框 placeholder。
- `advancedExtra` 渲染插槽保留作兜底（实体选择器等非文本控件仍走该入口），但业务文本条件一律走 text 型配置。
- Tel App 客户列表高级筛选（主体名称/主联系电话/主微信/企业名称/主联系人）已迁移为 text 配置；两侧类型检查通过，真实设备视觉验收待宿主运行态证据，标记 `UNVERIFIED`。

## 2026-11-11 弹层 footer 安全区与日期快捷选项收敛

- `BottomSheet` 的内置 footer 与自定义 footer 统一处理底部安全区：`paddingBottom = max(insets.bottom, Spacing.xl) + Spacing.xs`，系统 inset 为 0 的手势导航设备也有保底间距；footer 增加 `surface` 底色与顶部分隔线，与滚动内容明确分层。内置「取消 / 确认」按钮改用共享 `ActionButton`（outlined / primary），保留 `loading`、`disabled`、`confirmButtonColor`、`confirmDisabledHint` 契约，不再手拼 `TouchableOpacity`。
- `FilterBar` 高级筛选 footer 同样改用 `ActionButton` 平分宽度；移除原有 `flex: 1` 套在 BottomSheet 纵向 footer 容器里造成的底部按钮错位。
- `DateRangeQuickSelect` 新增 `value` 选中态（命中快捷区间的 chip 用主题色高亮）。`FilterBar` 只有一个日期范围组时，打开高级筛选默认展开快捷日期，选择后保持展开以显示选中态；有多个日期范围组时按需展开，且同时只展开一组，避免堆叠重复的 chip 墙。高级筛选各组之间补顶部分隔线，滚动时分组归属清晰。
- 以上均为 Sunxu 公共组件行为，宿主配置不变。Tel App 通过 `link:` 消费源码，改动需重新构建 APK 才会进入发布包；真机视觉验收 `UNVERIFIED`。

## 2026-11-12 FilterBar 单选选项

- `FilterBar` 高级筛选选项复用 `SelectableChip` 的主题、选中态和无障碍状态；选项布局使用紧凑胶囊。单选组再次点击当前值可取消该筛选，重置操作仍可清空全部条件。
- 高级筛选胶囊保留 40dp 可见高度，并用透明纵向 `hitSlop` 将触控范围扩至 48dp；选项间距保证扩展热区不互相覆盖。快捷筛选和日期范围配置/API 不变。
- Catalog 的 `近期活动` 二元筛选作为单选样例；实际渲染与几何/溢出验收见[FilterBar 单选验收](./verification/filter-bar-single-select-2026-11-12/README.md)。

## 2026-11-13 CountBadge

- `CountBadge` 从 MES 首页计数徽标中提取为通用共享组件，支持 `primary`、`error`、`default` 三种语义色和数字/短文本计数；颜色与尺寸由 Sunxu 主题和 token 管理。
- App 用于首页待办/待审批/待报工分节提示。Catalog 展示普通数字与 `99+` 错误态，并以“日/周/月/年”复现报表快捷周期的四等分 StatusTabs。

## 2026-11-13 Icon 与 SwitchControl

- `Icon` 提供主题化的独立图标显示，默认作为装饰内容从无障碍树隐藏；只有图标单独承载信息时才传 `accessibilityLabel`。图标操作使用 `IconActionButton`，不要把图标展示组件变成可点控件。
- `SwitchControl` 为嵌在宿主字段布局中的独立布尔开关，必传受控 `value`、`onValueChange` 和可访问名称；禁用状态使用原生 Switch 的 `disabled` 并同步暴露无障碍状态。`FormSwitch` 组合可见标签和 `SwitchControl`，避免页面重复拼接原生开关。
- Catalog 覆盖装饰图标、开关开启/关闭与禁用状态；真实设备的触控边界与系统读屏行为仍须由宿主验收。
- Expo Web Catalog 在 375×812 与 320×720 CSS px 下四个周期标签均可见，轨道、分节和页面均无横向溢出；截图与 DOM 几何见[Sunxu 组件接入验收](./verification/sunxu-status-tabs-integration-2026-11-13/README.md)。MES ReportsScreen 的原生开发客户端未加载，宿主页面标记为 `UNVERIFIED`。

## 2026-11-13 InlineHint 与 LoadingView 文案

- 新增 `InlineHint`：短说明以行内展开/收起呈现，触发器名称和 expanded 状态暴露给读屏；较长的结构化指导继续使用 `ContextualHelpButton` / `FormLabel.help` 底部面板。
- `LoadingView` 增加可选 `message`，在加载指示器下方展示可见说明，并以进度条角色和说明名称向辅助技术报告；省略时维持原有纯指示器外观。
- Catalog 提供行内说明展开/收起和带文案的加载状态示例；设备触控范围与系统读屏仍需在宿主环境验收。

## 2026-11-19 FilterBar 全屏高级筛选

- `FilterBar` 的高级筛选统一使用 `FullScreenModal`，筛选内容在弹窗内滚动，重置/应用按钮固定在底部。
- 日期范围的快捷日期选项直接展示在对应筛选组中，不再折叠；当前 9 个快捷区间（少于 20 项）始终可见，并保留当前区间的选中态。
- `advancedFilters`、筛选暂存/应用、日期边界校验和持久化契约不变；这是 Sunxu 公共组件行为，宿主继续通过配置提供业务选项与字段。

## 2026-11-24 MES App 接入补充

- `FormField.inputWrapperStyle` 允许聊天编辑器调整共享输入外壳，同时保留 Sunxu 管理的字段触控高度与输入状态。业务校验、输入值和消息提交仍由宿主持有。
- `BottomTabBar` 的 host contract 增加强调色覆盖、徽标访问名称/提示和 `testID`；主操作图标、可操作徽标与基准高度由共享组件呈现，路由、权限和未读数据仍由宿主提供。
- `FilterActionButton.active` 允许宿主表达记住筛选等已启用状态，不虚报筛选数量；高亮、徽标和 selected 无障碍状态仍由共享按钮处理。
- App 的紧凑工单与生产计划操作栏改为纯文案按钮，避免图标和可见标签重复表达同一操作；图标仍保留在独立图标控件和操作菜单中。
- App 的来料检验数值字段、工单回复输入框、主导航、列表高级筛选、新手引导与各领域底部操作栏接入 `FormField` / `BottomTabBar` / `FilterActionButton` / `ActionButton`；不会将质检判定、消息发送、路由、权限或单据状态处理迁入组件库。
- Catalog 增加强调色覆盖、记住筛选的受控激活态和密集文案操作栏示例；App 的真实业务路由仍需登录，运行态布局与几何需在已授权业务会话中核验。

## 2026-11-24 组件公共 API 与交互状态完善

- `PhotoPicker` 移除照片证据 ID 与业务回调，只管理受控 `photos` URI；新增通用 `onPhotoCaptured` 宿主预处理回调，以及 `disabled`、`readOnly`、`busy`、`addLabel` 和 `testID`。预处理完成后才把照片 URI 加入受控列表；上传、证据 ID 和服务端状态由宿主持有。
- `FilterBar` 新增统一 `filters` 配置，以 `type` 和 `placement` 声明快捷/高级选项、日期范围或文本筛选；宿主列表容器继续消费 `placement: 'tab'`，不会把状态 tab 渲染进高级筛选面板。旧 `quickFilters` / `advancedFilters` 保留并标记弃用。筛选持久化键使用 `sunxu_` 命名空间；存储失败可通过 `onStorageError` 接收。旧命名空间中的筛选偏好不会自动恢复。
- `ChipSelectField` 复用 `SelectableChip`，支持整组选项禁用、单项禁用与禁用原因，并向选择控件暴露 radio/checkbox 和 selected/disabled 状态。`SelectableChip` 保留紧凑胶囊外观，以外层透明触控盒满足平台最小目标尺寸。
- `PickerField` 与 `TreePickerField` 将清除操作作为独立按钮，补齐访问名称、提示、禁用状态和 `testID`；`ChipSelectField` 的 Picker 降级沿用这些语义。`DrillDownTreePicker` 的节点下钻与父节点选择拆为同级按钮，节点、面包屑和关闭动作可单独访问。
- `BottomTabBar` 支持主操作图标强调、仅隐藏视觉标签、可操作计数徽标和显式基础高度；徽标动作保留独立 44dp 触控区，禁用页签时同时禁用徽标动作。强调入口默认使用主题主色，也可由宿主通过 `emphasisColor` 指定主题适配色。
- 图标 FAB 的 `accessibilityLabel` 现为必填；可拖动位置的存储失败通过 `onStorageError` 报告。`ActionMenu` 接住宿主动作的同步异常和 Promise rejection，通过 `onActionError` 报告，未提供处理器时记录错误；菜单触发器及行项支持 `testID`。
- `FormField` 支持 `size="compact"` 与 `validationState`，但仍保留平台触控高度；`containerStyle` 控制字段组布局，`inputWrapperStyle` 覆盖共享输入外壳，原生 TextInput 样式继续由 `style` 控制。
- React Native core 导出的组件均提供可单独导入的 props 类型，包括表单、筛选、导航、列表卡片子组件、状态徽标、扫描和占位组件；`ListCard`、`FormPage`、`Skeleton` 等组合/预设组件也暴露对应的子项 props 类型。
- 目录示例改用统一筛选 API。Expo Web 目录在 375×812 与 320×720 完成实际渲染、交互和溢出核验；证据及几何数据见[组件 API 验收](./verification/component-api-audit-2026-11-24/README.md)。相机/相册权限、非空照片移除/排序/封面交互和原生触控/读屏仍为 `UNVERIFIED`。

## 2026-11-28 FilterBar 高优先级自定义筛选

- `FilterBar.leadingExtra` 提供共享筛选行的高优先级自定义筛选插槽，顺序为 `leadingControl`、`leadingExtra`、快捷筛选配置、`extra`；现有调用不传该属性时布局不变，原有 `extra` 继续承载尾部自定义筛选。存在自定义内联筛选时行高扩展到平台最小触控目标，避免触控框溢出分隔线；只有快捷配置时保留原紧凑行高。
- 插槽只定义呈现顺序；筛选值、持久化、权限、请求参数和业务动作仍归宿主。可复用的日期/“仅我的”等常用条件置于前部，实体选择等其他条件置于尾部，避免页面各自重做通用筛选条。
- Catalog 增加 `SelectableChip` 前置筛选示例。Expo Web Catalog 在 375×812 与 320×720 实际渲染，确认高优先级条件先于快捷筛选、44px 触控框完整落在筛选行内、切换状态可访问且页面无横向溢出；截图和 DOM 几何见[FilterBar 前置筛选验收](./verification/filterbar-leading-extra-2026-11-28/README.md)。MES App 受保护业务路由及原生触控/读屏仍为 `UNVERIFIED`。

## 2026-12-03 FilterBar 筛选控件平台触控尺寸

- `FilterBar` 快捷条件行统一保留平台完整触控高度：iOS 44pt、Android 48dp。紧凑筛选文字控件保留小型可见内容，通过透明触控范围满足对应平台尺寸；排序、快捷下拉、前置条件及高级筛选入口共享同一行高。
- `DateRangeQuickSelect` 与筛选下拉选项使用平台最小触控高度；实体筛选的紧凑呈现按平台扩展触控范围。`SelectableChip` 继续使用外层平台尺寸触控盒。
- `FilterBar.leadingExtra` 顺序和筛选状态契约不变。Catalog 已有前置 `SelectableChip` 示例可覆盖该组合；本次未运行目录 App，实际原生几何与读屏状态标记为 `UNVERIFIED`。

## 2026-12-03 FilterBar 记住筛选固定底栏

- `storageKey` 启用记忆时，“记住筛选条件”移入 `FullScreenModal.footer`，单独位于重置/应用按钮上方；筛选内容继续独立滚动，底栏由弹窗处理底部安全区。
- 设置行复用 `SwitchControl`，显示“下次进入页面自动应用”，并向读屏提供开关名称和行为提示。开关即时启用/关闭记忆；启用时强制保存当前已生效条件，避免状态更新前的回调闭包跳过首次保存；点击“应用”时保存本次编辑后的条件。
- 设置行和按钮行在窄屏纵向排列，标签说明允许换行；新增固定行会压缩筛选内容可视高度，长筛选仍由正文滚动承载。类型检查通过；Catalog/原生运行态和几何未核验，标记为 `UNVERIFIED`。

## 2026-12-03 Catalog 类型化 UI 配置试点

- Catalog 增加本地 `FormSchemaView` 示例，用类型化配置描述 `FormSection` 分组和基础 `FormField` 顺序；复杂字段以组件 key 和类型化 props 声明，由宿主提供的组件注册表解析。只读详情的简单字段使用 `InfoRow` 描述符数组。
- 提升前，试点实现位于 `examples/catalog`。公共入口和现行字段契约见 [FormSchemaView 标准字段注册](#2026-12-04-formschemaview-标准字段注册)。
- 结构复用 Catalog 现有 `FormSection`、`FormField`、`DetailCard` 和 `InfoRow`，不改变既有表单/详情可见内容、交互或样式。运行态渲染未重新核验时标记为 `UNVERIFIED`。

## FilterBar 日期范围快捷区间

- `date_range.presets` 接收 `DateRangePreset[]`，每项提供唯一的 `key`、显示名称和返回 `YYYY-MM-DD` 起止日的 `getRange`。省略时使用 `defaultDateRangePresets`，传空数组时隐藏快捷区间。宿主可让工具栏和高级筛选共用业务区间定义。默认区间的 `getRange` 可接收宿主选定的参考日期，以统一业务时区口径。
- `date_range.presetKey` 指定存放快捷区间标识的值键。选快捷区间时与起止日一同写入草稿，手动修改日期时清除该标识。这样即使多个区间的起止日相同，也能保持所选区间的高亮。`DateRangeQuickSelect.onSelect` 的第二个参数是所选区间的 `key`。
- `date_range.initialValue` 可在尚未应用高级日期时预填当前查询的起止日和可选快捷区间。预填仅在打开时生效，原样应用不提交该条件，不增加高级筛选计数。草稿继续使用统一的日期校验、重置、关闭和应用行为。
- 日期快捷项、普通高级选项和 `quickMultiSelect` 的分组多选项共用 `SelectableChip` 及同一套筛选选项样式。选项使用 6dp 圆角、至少 40dp 的可见高度和 8dp 的组内间距。流式选项的可见宽度至少达到平台触控宽度，等宽网格使用测得的单元格宽度。平台触控尺寸由 `SelectableChip` 提供。`ChipSelectField` 和 `GroupedChipSelectField` 通过 `presentation="filter"` 使用该样式。Catalog 的「组件 → FilterBar」可对照「高级筛选」中的日期与普通选项，以及「主题」里的分组多选项。
- Catalog 的「创建日期」展示区间配置、预填和选中态。原生设备渲染与交互为 `UNVERIFIED`。

## FilterBar 高级选项网格

- 高级单选项通过 `optionGrid` 启用等宽排列。组件根据组内可用宽度、选项标签和字号确定列数，选项使用筛选组件统一的 6dp 小圆角。省略 `optionGrid` 时，选项按内容宽度流式排列。
- `collapsedRows: 2` 将候选折叠为两行。候选超出容量时，「展开」占第二行最后一格。启用搜索时，「展开」进入全屏选择器。其余可展开的选项在原位继续排列，最后一格提供「收起」。已选项落在折叠范围之外时，折叠视图将它保留在「展开」前的最后一个选项格。读屏名称包含当前字段名称和操作。
- 展开和收起只改变该组的显示状态。所选条件留在当前草稿，由面板底部的「应用」统一提交。

```tsx
import type { FilterOption, ListFilterConfig } from 'sunxu/core';

const cityFilter = (options: FilterOption[]): ListFilterConfig => ({
  type: 'option',
  placement: 'advanced',
  key: 'city',
  label: '城市',
  options,
  optionGrid: { collapsedRows: 2 },
});
```

Catalog「组件 → FilterBar → 高级筛选」的「城市」展示两行折叠和选中项保留。

## FilterBar 候选搜索与筛选范围

- 快捷和高级单选项支持 `searchable`。默认在候选超过 10 项时开启，宿主可按字段显式开启或关闭。两类单选共用全屏选择器，搜索匹配全部候选的名称或编号。快捷选择立即应用。高级选择更新草稿并返回高级筛选，选「全部」清除当前字段。点击「应用」才提交草稿，关闭选择器或使用系统返回时会保留高级草稿和筛选面板位置。
- 高级选项使用带搜索的全屏选择器时，普通字段通过「选择」或已选名称进入，网格字段通过「展开」进入。关闭搜索的流式高级候选首批最多显示 24 项，点击「显示更多」再显示一批，首批可保留已选项。
- 可传入 `optionState: { loading, error, onRetry }` 表达候选请求状态。加载失败显示重试入口。候选成功更新后，失效的已选值可单独清除，其他已选条件继续保留。
- 切换所属公司或查询目录时，宿主可更新 `FilterBar.scopeKey`，关闭打开的快捷和高级面板并放弃旧草稿。宿主负责更新已应用的筛选及公司范围。启用筛选记忆时，`storageKey` 由宿主按保存范围指定。
- Catalog「组件 → FilterBar」中的「负责人」展示快捷选择。「高级筛选 → 城市 → 展开」展示同一选择器的搜索、返回和草稿应用。

## 2026-12-04 FilterBar 注册式自定义筛选

- `FilterBar.filters` 支持 `type: 'custom'`。`key` 标识筛选项，`label` 提供筛选名称，`placement` 使用 `quick` 或 `advanced`。`rendererKey` 引用宿主传入的 `renderers` 组件注册表，`props` 对应该组件的配置。用 `ListFilterConfig<typeof renderers>` 声明 schema 时，TypeScript 按注册键检查对应的 props。
- 自定义组件接收 `filter: FilterRendererContext`。`filter.values` 仅含该项声明的值键，`filter.setValues(patch)` 更新这些键，传入 `undefined` 清除对应值。`valueKeys` 省略时使用 `[key]`，一项编辑多个值时显式列全。不同筛选项应使用各自的值键。当前值仍为 `string | undefined`，宿主可用字符串 ID 表示实体，并按自己的查询契约组装请求参数。
- 快捷筛选按 schema 顺序渲染，变更即时提交。高级筛选进入全屏面板的滚动区并编辑草稿，关闭放弃草稿，底栏的「重置」清空草稿，「应用」提交当前编辑。高级筛选徽标按已应用的自定义项计数，同一项存在多个值也只计一次。
- 启用 `storageKey` 和「记住筛选条件」后，读写只处理当前 schema 中可记忆的值键。`persist: false` 排除整项，恢复时保留宿主传入的其他值。注册键不存在时显示不可用，跳过该项的记忆读写。已应用的高级条件仍可通过「重置」后点击「应用」清除。
- 注册组件复用 `SelectableChip`、`PickerField` 等标准控件，并用受控值回填选中状态。候选、权限、查询与业务含义由宿主管理。原有 `leadingExtra`、`extra`、`advancedExtra` 与旧版分组配置仍可接入。

```tsx
import { useState } from 'react';
import { FilterBar, SelectableChip, type FilterRendererContext, type ListFilterConfig } from 'sunxu';

function SourceChip({ filter, sourceId }: { filter: FilterRendererContext; sourceId: string }) {
  const selected = filter.values.sourceId === sourceId;
  return (
    <SelectableChip
      label={filter.label}
      selected={selected}
      onPress={() => filter.setValues({ sourceId: selected ? undefined : sourceId })}
    />
  );
}

const renderers = { sourceChip: SourceChip };
const filters = [
  {
    type: 'custom', key: 'source', label: '仅看线上', placement: 'quick',
    rendererKey: 'sourceChip', valueKeys: ['sourceId'], props: { sourceId: 'online' },
  },
] satisfies readonly ListFilterConfig<typeof renderers>[];

export function SourceFilters() {
  const [values, setValues] = useState<Record<string, string | undefined>>({});
  return <FilterBar filters={filters} renderers={renderers} values={values} onChange={setValues} />;
}
```

Catalog 的 `FilterBar` 示例覆盖快捷与高级注册项。设备渲染和交互验收为 `UNVERIFIED`。

## 2026-12-04 FormSchemaView 标准字段注册

`sunxu` 和 `sunxu/core` 导出 `FormSchemaView`、`FormSchemaSection` 和标准字段表 `formFieldComponents`。视图接受 `sections` 与可选 `components`，按分组和项的声明顺序渲染 `FormSection` 及其内容。标准字段使用 `{ id, type, props }`，其中 `type` 决定允许的字段 props。给每个分组和同组字段使用稳定的 `id`，以保留编辑中的控件状态和焦点。

| `type` | 使用的组件 | 值与行为 |
| --- | --- | --- |
| `text` | `FormField` | 文本受控值和 `onChangeText`。备注可用 `multiline`。 |
| `number` | `QuickNumInput` | 编辑值为字符串。由宿主在校验或提交时解析数值。 |
| `date` | `DatePickerField` | 按 `mode` 选择日期、日期时间或时间，沿用组件的字符串值契约。 |
| `select` | `PickerField` | 单选，`value` 绑定选项键。 |
| `multiSelect` | `ChipSelectField` | 多选，`value` 和 `onChange` 使用选项键数组，schema 自动传入 `multiple`。 |
| `groupedMultiSelect` | `GroupedChipSelectField` | 分组选项，使用 `groups`、字符串数组 `value` 和 `onChange`。`error` 显示字段校验信息，`optionError` 表示候选加载失败。 |
| `checkbox` | `CheckboxField` | 独立复选，使用布尔 `value` 和 `onValueChange`。 |
| `switch` | `FormSwitch` | 开关，使用布尔 `value` 和 `onValueChange`。 |
| `tree` | `TreePickerField` | 绑定节点 ID 和显示值，由宿主提供树查询、选择和清除逻辑。 |
| `entity` | `EntityPickerField` | 单选实体，由宿主提供候选查询和实体标识、显示文案。 |
| `multiEntity` | `MultiEntityPickerField` | 多选实体，绑定受控实体数组及其变更事件。 |
| `attachment` | `AttachmentField` | 接收受控附件列表和新增、打开、移除、重试等回调。 |
| `scan` | `ScanInput` | 使用字符串 `value` 和 `onChangeText`，扫码结果可通过 `onScanResult` 交给宿主处理。`disabled` 禁止操作，`readOnly` 仅展示值。 |

实体字段使用 `FormSchemaSection<Components, Entities>` 的第二个类型参数按字段 `id` 指定实体项类型。例如，`type ContactEntities = { owner: Employee; reviewers: Employee }` 同时约束 `owner` 单选和 `reviewers` 多选的值、查询、标识提取和变更回调。可在视图上显式指定同一类型，写作 `<FormSchemaView<{}, ContactEntities> sections={sections} />`。

宿主将字段值、变更回调、错误和禁用状态通过字段 props 绑定到自己的表单状态。条件显隐可由宿主决定是否将字段加入 `sections`。校验、候选项、授权、文件选择与上传、提交和路由由宿主负责。需要专用交互时传入 `components` 注册表，用 `{ id, type: 'custom', component: key, props }` 引用已有组件。`FormSchemaSection<typeof components>` 按注册键检查对应的 props。未注册的组件键会报告带字段 ID 的配置错误。

```tsx
import { useState } from 'react';
import { FormSchemaView, type FormSchemaSection } from 'sunxu';

export function ContactFields() {
  const [name, setName] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const sections = [
    {
      id: 'contact',
      title: '联系人',
      items: [
        { id: 'name', type: 'text', props: { label: '姓名', value: name, onChangeText: setName } },
        { id: 'primary', type: 'checkbox', props: { label: '主要联系人', value: isPrimary, onValueChange: setIsPrimary } },
      ],
    },
  ] satisfies readonly FormSchemaSection[];

  return <FormSchemaView sections={sections} />;
}
```

Catalog 的「表单」页提供使用模拟数据的可编辑示例，包含标准注册项和宿主注册的复杂字段。实际设备渲染、交互和无障碍状态为 `UNVERIFIED`。

### 类型化字段绑定

`createFormFieldBinder<Values>()` 可将重复的字段绑定定义放在宿主字段字典中。字段键决定读取的值和变更回调的类型，生成的项使用该键作为 ID。每次渲染传入当前值和宿主 setter，仍用 `FormSchemaSection` 检查最终组件 props。

```tsx
import { createFormFieldBinder, type FormSchemaSection } from 'sunxu';

type Values = { name: string };
const defineField = createFormFieldBinder<Values>();
const nameField = defineField('name', (value, onChangeText) => ({
  type: 'text',
  props: { label: '姓名', value, onChangeText },
}));

// 在宿主渲染时传入当前表单值与 setter。
const sections = [
  { id: 'contact', items: [nameField(values, setValue)] },
] satisfies readonly FormSchemaSection[];
```

## GroupedChipSelectField 与 QuickMultiSelectFilter

- `GroupedChipSelectField` 接收有标题的选项组、受控字符串数组和 `onChange`。各组选项使用 `ChipSelectField` 的多选复选语义和 `overflow="wrap"`。`compact` 只展开当前组，切换组时保留其他组的勾选。宿主可传入 `loading`、`error`、`onRetry`、`emptyText` 和 `disabled`。
- 在 `FilterBar` 或 `ListFilterToolbar` 接入分组多选快捷条件时，通过 `filterFieldComponents` 注册 `quickMultiSelect`。`props.groups` 提供候选分组，`accessibilityLabel` 提供快捷入口读屏名称和弹层标题。默认绑定该条件的单个值键，也可通过 `valueKey` 明确指定。宿主通过 `encodeMultiSelectFilterValue` 和 `decodeMultiSelectFilterValue` 在筛选配置的字符串值和业务使用的 ID 数组之间转换。空数组清除该值。
- 快捷入口显示已应用数量。打开时回填当前值，底部「重置」只清草稿，「应用」才更新筛选值，取消、关闭或改变 `scopeKey` 放弃草稿。候选查询、权限与列表请求由宿主管理。
- `quickMultiSelect` 支持 `searchable`、`loading`、`error` 和 `onRetry`。搜索匹配分组、选项名称和编号，并保留其他已勾选项。候选请求成功后，已选但失效的值在「已选失效项」内逐项取消。加载或失败时保留当前勾选。
- 支持搜索的分组多选使用全屏弹窗及固定操作栏，关闭或应用时收起输入法。短候选无需搜索时使用底部弹层。一次打开期间沿用同一个弹窗容器。
- 分组候选及已选失效项各自先显示 24 项。还有剩余时可用「显示更多」继续浏览，更新搜索或重新打开面板回到首批。匹配的已选标签可保留在首批，所有勾选继续由同一份草稿管理。

```tsx
import { filterFieldComponents, type ListFilterConfig } from 'sunxu/core';

const filters = [{
  type: 'custom',
  placement: 'quick',
  key: 'topics',
  label: '主题',
  rendererKey: 'quickMultiSelect',
  props: {
    accessibilityLabel: '选择主题',
    groups: [{ key: 'work', label: '工作', options: [{ value: 'planning', label: '规划' }] }],
  },
}] satisfies readonly ListFilterConfig<typeof filterFieldComponents>[];
```

将 `filters` 连同 `renderers: filterFieldComponents`、`values` 和 `onChange` 传给筛选栏。Catalog 的「组件」页在 `FilterBar` 示例中提供「主题」选项。实际设备渲染、交互和无障碍状态为 `UNVERIFIED`。

## 注册式快捷筛选入口

- 筛选项需要打开宿主已有的业务选择面板时，使用 `filterFieldComponents.quickTrigger`。配置 `placement: 'quick'`、字段键和 `label`，在 `props` 提供 `onPress` 以及适用的 `valueLabel`、`expanded`、`disabled` 和 `accessibilityLabel`。
- `quickTrigger` 复用 `FilterQuickControl` 的触控尺寸、展开及选中语义。筛选值由 `FilterBar.values` 表达，面板的候选、确认或清空逻辑由宿主提供。选中值存在时显示可用的 `valueLabel`。宿主单独管理恢复逻辑时，为该项配置 `persist: false`。
- Catalog「组件 → FilterBar」的「工作队列」演示注册入口、打开选择面板、已选回显和恢复全部。设备交互和读屏为 `UNVERIFIED`。

### 实体选择器关闭与搜索

`EntityPickerModal` 在关闭或卸载时取消待执行的搜索，废弃上一轮列表和分类请求。重新打开使用当前会话的候选数据，旧请求失败不会覆盖新会话状态。真机交互验证为 UNVERIFIED。

## ActionMenu 操作行呈现

操作行默认只显示操作文案，不显示前导或末尾箭头。传入 `icon` 时显示指定图标，危险操作仍使用危险色。点击后关闭菜单并执行宿主回调。触发器、禁用状态和错误回调契约保持不变。

## ListActionCard 操作 schema

`ListActionCard` 组合 `ListCard`、`SwipeableRow` 和 `ActionMenu`。宿主通过
`actions` 传入唯一 id、文案、Ionicons 图标、数字优先级和回调，并按权限及业务状态筛选。
可选的禁用、加载、语义色和短文案随动作传入。底部分段与侧滑优先使用短文案，读屏使用完整文案。优先级越大越靠前，同优先级保持声明顺序。
`actionLimits.visible` 默认 3，范围 0–3。余下动作按顺序进入 `swipe`（默认 2），
超过侧滑容量的动作进入省略号菜单。容量不含省略号入口。默认在底部以文字展示单个可见动作。设置 `singleActionDisplay="icon"` 或 `"text"` 后，单个可见动作且无溢出菜单时可放在行尾。文字模式优先使用 `shortLabel`，未设置时使用 `label`；超过 6 个字符时仍使用底部。读屏始终使用完整 `label`。侧滑也优先显示 `shortLabel`。
底部操作以等宽分段和主题分隔线呈现。组件根据窗口宽度与字体缩放降低可见数量，余下动作继续按侧滑、菜单顺序分配。省略号位于卡片信息右侧；Web 和读屏开启时，侧滑动作也进入菜单以提供非手势入口。传入 `selection` 时隐藏全部单条动作并停用侧滑。
本次布局的设备截图、手势及几何检查为 `UNVERIFIED`。
`minPlacement` 可将动作限制在侧滑或菜单及更深位置，避免低频操作因其他动作缺失而提升。
宿主须在记录详情提供侧滑动作的非手势入口。无详情点击的记录在读屏开启或 Web 端会提供更多操作入口。动作执行、权限和结果反馈由宿主负责。
`distributeListActions` 提供相同的分配结果供调用方检查。

ActionMenu 选择操作后等待底部面板关闭，再执行仍可用的操作，避免后续弹层同时打开。

## 操作错误与权限守卫

`ListActionCard` 和 `DetailActionBar` 可传入 `onActionError` 接收同步异常和异步失败。未提供时记录到控制台并显示通用失败提示，需要宿主挂载 ToastHost 或兼容的 Toast 宿主。`ActionMenu` 使用相同的默认反馈。详情溢出操作在弹层关闭后重新检查当前动作的禁用和加载状态。

`PermissionGuard` 始终调用宿主的 `checkAccess`，包括 `permissions` 为空时。宿主应为公开功能显式返回授权结果。此组件控制界面展示，服务端仍须独立鉴权。


## 详情字段描述

`DetailCard.rows` 接受有稳定 ID 的 `DetailInfoRow[]`，按顺序渲染 `InfoRow` 并处理末行分隔线。需要混合自定义内容时可继续传入 children，行列表会显示在 children 前。Catalog 的详情页使用该入口。

```tsx
import { DetailCard, type DetailInfoRow } from 'sunxu';

const rows = [
  { id: 'name', props: { label: '姓名', value: '林青' } },
] satisfies readonly DetailInfoRow[];

<DetailCard title="基本信息" rows={rows} />;
```
