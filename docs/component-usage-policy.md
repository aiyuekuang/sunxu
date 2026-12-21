# 组件使用约束

Sunxu 归一并持续完善可跨业务复用的界面功能、交互状态、视觉和排版。宿主按领域归一并持续维护业务字段、数据、规则、权限、路由和流程。两侧通过公开的类型化值、候选、状态、能力和事件协作。

## 规则级别

- **MUST**：场景与组件语义匹配时必须使用指定组件，不得自行重画或用原生控件复制同一交互。
- **ALLOWED**：共享组件不支持当前平台能力，或目标交互与共享组件语义不同时，可以使用平台控件或自有实现；业务组件仍需明确标记。
- **EXCEPTION**：偏离 MUST 的调用点必须在代码注释中说明原因和替代方案，并由代码评审确认。不能用无说明的 lint disable 绕过规则。

只有职责、状态与回调语义一致的情形才设为 MUST。业务需要的专用组合可以留在宿主，不应为了满足组件覆盖率而塞入 `src/core/**`。

## 组件复用与逐层组合

- **直接复用。** 实现前核对既有组件的界面职责、状态、回调、平台行为和无障碍契约。同一界面任务使用现有组件与公开配置。
- **补齐公开能力。** 界面任务和交互契约一致，仅有可复用的功能、反馈或布局差异时，优先使用已有属性、插槽、事件或具名变体。已有契约无法表达且差异具备复用价值时，由 Sunxu 把最小能力纳入公开接口。
- **新增组件。** 界面任务、交互职责或生命周期独立，且现有组合无法清晰表达时，记录适用场景和原组件的限制，再组合已有基础控件。可跨业务复用的通用能力进入 `src/core/**`，具体业务组合由宿主维护。公开契约变更同步组件文档与 Catalog 示例，并核对受影响调用方。
- **维护统一行为。** 页面通过公开配置安排组件位置、分组和布局。共享视觉、内部排版及标准交互在 Sunxu 维护，页面不得通过私有样式、事件覆写或组件副本改写标准行为。

### 组件目录与场景登记

在 Expo Catalog 的「组件」页面按组件名、场景、公开导入路径或内置字段注册名称查找。目录与宿主 ESLint 共用 [组件场景清单](../tooling/eslint-plugin-sunxu/component-catalog.json)，记录公共组件的职责、层级、正式入口和已有示例位置。筛选和表单的内置字段名称来自 `filterFieldComponents` 与 `formFieldComponents` 的运行时注册，宿主继续维护其领域业务字段。

新增或调整公开组件时，维护清单与对应示例，运行 `node tooling/verify-component-catalog.mjs` 核对公开导出、目录链接、字段注册和适用的 ESLint 场景。

### 业务表单字段字典

宿主在代码中按领域登记可复用的筛选项和录入项，为同一业务语义维护一个稳定字段标识、值类型、变更及清空回填契约，并关联默认配置、候选能力和标准控件。新增模块先查字典，再选用项目锁定版本公开支持的 Sunxu 控件。

1. **同义字段直接引用。** 字段含义、值与业务规则一致时引用既有条目。字段路径、所在模块和布局是页面绑定。业务字段标识用于复用定义，场景值键用于绑定表单或查询状态。
2. **稳定差异登记变体。** 候选范围或默认值有可复用的业务差异时，在原字段下声明具名变体，并沿用其值契约和候选适配。业务含义、值契约或字段承担的业务规则发生实质变化时，才登记新字段。界面交互差异按上方组件扩展规则处理。
3. **按原生公开契约绑定。** 录入优先直接组合 `FormSection` 和 `FormField`、`PickerField`、`EntityPickerField` 等字段，锁定版本支持时也可按[表单字段组合](#表单字段组合)接入 `FormSchemaView`。筛选优先用 `FilterBar.filters` 的内置项。需要复用专用筛选控件时，由宿主集中维护 `renderers`，用 `rendererKey` 引用组件，并显式绑定所需值键。使用 `ListFilterConfig<typeof renderers>` 校验配置和组件 props。详见 [FilterBar 注册式自定义筛选](./component-migration.md#2026-12-04-filterbar-注册式自定义筛选)。
4. **按场景注入和验收。** 宿主提供候选请求、当前上下文、权限、依赖、校验以及提交和参数映射。Sunxu 提供受控控件、标准清空和状态呈现。核对同义页面是否共用字典条目，并验证适用的回填、清空、依赖变化、候选范围、权限与提交。

## 通用场景映射

| 场景 | MUST 使用 | 不得另行实现 |
|---|---|---|
| 用户可见文字 | `AppText` | 绕过共享字体缩放和文字 token，直接使用 React Native `Text` |
| 列表页面 | 一个结果集使用一个 `ListScreenContainer` 作为结构根；搜索、状态/筛选工具放进紧邻结果的 `toolbar`；搜索行包含排序和高级筛选时复用 `ListFilterToolbar`，其他布局可按职责组合 `SearchBar`、`FilterBar`、`StatusTabs`；记录内容复用 `ListCard`；仅在存在可用批量动作时提供选择入口，并在多选态组合 `ListBulkActionBar` 与 `ListCard.selection`；对应业务组件声明 `@sunxu-use` | 为“只有 Tab”“Tab + 树”“Tab + 树 + 视图”等排列分别造页面/组件；把同一条件重复放进 Tab、筛选器和已保存视图；把列表批量动作塞进详情页头或全屏固定底栏 |
| 标准表单页 | `FormScreenContainer` 或 `FormPage`；字段使用 `FormField` 或对应的专用字段组件，相关字段用 `FormSection` 分组。结构可复用时用 `FormSchemaView` 组合标准字段；字段容器声明 `@sunxu-use form-field` | 自绘通用字段、重复实现键盘感知滚动和页面骨架 |
| 分组多选 | 表单使用 `GroupedChipSelectField`。在快捷筛选栏通过 `filterFieldComponents.quickMultiSelect` 统一底部选择面板、草稿与提交 | 在宿主重复实现分组选项布局、选择状态和筛选弹层 |
| 详情页 | `DetailScreenContainer`；记录结果可复用 `DetailCard`、`ListCard` 等匹配语义的组件 | 重做通用页头、安全区和固定操作区 |
| 短时提示或轻量确认 | `CenteredModal` 使用 Sunxu 唯一 `ModalHeader`：左侧标题、右侧关闭“×”；流程操作放在固定 `footer` | 业务自绘居中遮罩/弹窗，或把流程按钮放进可滚动 children 或标题区域 |
| 临时选择或编辑弹层 | `BottomSheet` 或 `FullScreenModal` 使用 Sunxu 唯一 `ModalHeader`：左侧标题、右侧关闭“×”；流程操作放在固定 `footer` | 业务自行绘制返回/关闭页头，或将保存、确定、应用等按钮放进可滚动 children 或标题区域 |
| 常驻、可多段吸附的工具面板 | `PersistentBottomSheet` | 用临时模态弹层模拟常驻工具面板 |
| 标准操作 | 有文案操作时声明 `@sunxu-use text-action` 并用 `ActionButton`；纯图标操作声明 `@sunxu-use icon-action` 并用 `IconActionButton` | 自绘同义按钮，遗漏共享的禁用、忙碌或无障碍状态 |
| 加载、空结果、错误 | `LoadingView` / `Skeleton`、`EmptyState`、`ErrorView` | 每页单独拼装同义状态视图 |

若一页同时属于多个场景，分别采用相应组件组合；不因页面属于特定业务就改变通用容器和控件职责。

### 表单字段组合

稳定的表单分组与字段顺序可以通过 `FormSchemaView` 复用。标准字段按 `formFieldComponents` 的注册名称声明，跨页面复用的专用组合由宿主集中登记后用 `type: 'custom'` 接入。只在一个场景使用的组合可直接使用 `FormSection` 和公开字段组件。字段值、校验、读写权限、候选项、附件操作和提交归宿主。字段映射、受控示例与 Catalog 入口见 [FormSchemaView 标准字段注册](./component-migration.md#2026-12-04-formschemaview-标准字段注册)。

### 列表复合结构归一化（跨端业务语义）

Sunxu 原生端与 Sunxu Web 对同一列表共享业务维度和状态归属，按各自平台控件呈现。一个结果集始终只有一个列表结构根；是否有分类 Tab、独立目录/队列、视图、关键词或快捷/高级筛选，只决定组合哪些职责，不决定另造一种列表容器。原生端由 `ListScreenContainer` 提供页头、紧邻结果区的 `toolbar`、可选的 `selectionToolbar` 和结果区；选择入口放进现有搜索/筛选工具栏，多选态的 `ListBulkActionBar` 位于其后、结果之前。选择范围、记录 ID、筛选变化后的重置、权限、请求和动作结果仍由宿主持有，列表批量栏不占用详情页操作栏或全屏固定 footer。

批量入口通过 `ListFilterToolbar.bulkSelection` 接入，避免页面单独增加操作行。有快捷筛选时入口固定在该行末端，无快捷筛选时与搜索同行。导航 Tab 保持导航职责。

| 业务维度 | 原生端组合规则 | 边界 |
|---|---|---|
| 页面/工作流导航 | 由宿主导航承载，不伪装成列表筛选 | 切换路由、权限归口或独立任务时，按页面导航处理 |
| 同页结果范围或状态 | 当前结果集内的主要状态切换用 `StatusTabs`；需要与其他条件叠加的普通分类（如个人客户 / 企业客户）可配置为 `placement: 'quick'` 的单选项 | 路由导航由宿主负责，同一字段只配置一个入口 |
| 独立目录、队列或层级 Facet | 简单选项优先用 `FilterBar` 的统一 `filters` 配置；确需树层级时用宿主已有的原生选择交互，并将受控选中值作为列表筛选条件 | Sunxu 当前没有通用的桌面式左侧树工作区；`TreePickerField` / `DrillDownTreePicker` 是选择器，不是列表侧栏或列表查询容器 |
| 保存视图或结果呈现模式 | 仅组合当前宿主已经提供的业务能力；配置/快照与当前范围关联，用户选择和持久化由宿主管理 | Sunxu 当前没有通用 `SavedViewBar` 或列表模式切换器；`FilterBar.storageKey` 只持久化筛选值，不等于保存视图。不得为复用 Web 布局而新增 App 设置或业务流程 |
| 关键词 | 一个列表只保留一个受控 `SearchBar`，放在 `toolbar`；关键词作为临时查询条件 | 不重复绘制同义搜索框，也不将关键词暗中并入已保存视图 |
| 结果区 | 同一列表保持一个结果区；宿主按现有列表实现渲染卡片/行并负责滚动、刷新、分页和加载状态 | 改变结果呈现形式不应复制一套页头、搜索和筛选组合 |

同一字段只定义一次，并由宿主按配置映射到一个职责入口；Sunxu 组件只负责对应控件的呈现和交互，不推断业务范围、权限、数据结构或请求。窄屏可以把层级 Facet 放入合适的选择面板，而 Web 使用左侧树或抽屉；呈现不同不改变业务含义，也不要求两端补齐并不存在的控件 API。

`ListFilterToolbar` 是搜索行内放置排序和高级筛选的布局。Tel 通话记录已有此布局，客户管理和内部潜客可复用相同位置与入口。通用 App 默认将排序放在独立快捷行，采用该布局变体时在宿主项目契约记录位置差异。接入示例见 [列表筛选工具栏](./component-migration.md#listfiltertoolbar-列表筛选工具栏)。

`FilterBar` 快捷筛选行依次呈现 `leadingControl`（如排序）、`leadingExtra`、schema 快捷项和 `extra`，空间不足时沿用单行横向滚动。常用 schema 条件优先排在 `filters` 前面。页面直接组合的前置和尾部控件分别使用 `leadingExtra` 和 `extra`。筛选行保留平台触控高度，筛选值、请求参数与业务规则由宿主管理。

简单筛选使用 `filters` 内置项。跨页面复用的自定义筛选通过 `type: 'custom'` 和 `rendererKey` 接入，由宿主按职责集中登记并复用权威控件。页面在 schema 中声明控件配置和受控值键。宿主负责候选数据、权限和查询。一次性的工具栏或弹窗组合继续使用公开插槽。接法和状态规则见 [FilterBar 注册式自定义筛选](./component-migration.md#2026-12-04-filterbar-注册式自定义筛选)。

`FilterBar` 中的快捷字段需要打开既有业务选择面板时，使用 `filterFieldComponents.quickTrigger`。面板内的业务组合由宿主管理，快捷入口的值、选中和展开语义走共享筛选契约。

### BottomSheet 内容宽度

`BottomSheet` 的 body、固定 footer 包装区和标题各自使用 `Spacing.base`（16dp）水平留白，三者边界对齐；body 内容默认拉伸并占满扣除两侧留白后的可用宽度。宿主不要在 `children` 根节点、滚动列表的 `contentContainerStyle` 或自定义 footer 根节点重复添加外层水平 `padding` / `margin`，也不要无业务需要地设置 `maxWidth` 或固定宽度。保留搜索框、卡片等控件自身的内部 padding；确需窄列或局部缩进时，明确目的并让同一区域元素使用一致的边界。

## 业务专用组件标记

Sunxu 的 `src/core/**` 只收录可跨业务复用的实现。业务专用页面、卡片或字段应留在宿主业务目录，并在导出的组件 JSDoc 中明确分类。所有纳入检查范围的组件都必须声明 `shared` 或 `business-specific`，避免共享组件与业务专用组件边界含糊。

共享组件示例：

```tsx
/**
 * @sunxu-component shared
 */
export function ContactSummary() {
  // ...
}
```

业务专用组件必须同时注明领域和组件库不适用的原因：

```tsx
/**
 * @sunxu-component business-specific
 * @sunxu-domain crm
 * @sunxu-reason 组合客户拜访状态与 CRM 专属操作，不属于跨业务记录卡片语义。
 */
export function VisitPlanCard() {
  // ...
}
```

`@sunxu-domain` 使用明确的业务/领域标识；`@sunxu-reason` 说明业务数据或交互为何不能由通用组件组合表达。组件仍应复用适用的 Sunxu 基础控件和 token。

业务页面还需声明页面类型，并在组件返回树的最外层使用对应容器。拥有搜索、筛选、状态切换、记录卡片、表单字段或标准操作职责的组件，还须用 `@sunxu-use` 声明其功能；ESLint 会检查声明对应的共享组件是否实际出现在该组件的 JSX 中：

```tsx
/**
 * @sunxu-page form
 * @sunxu-component business-specific
 * @sunxu-domain crm
 * @sunxu-reason 客户资料字段和保存动作属于 CRM；页面结构仍使用通用表单容器。
 * @sunxu-use form-field
 */
export function ContactEditScreen() {
  return <FormScreenContainer title="编辑客户">...</FormScreenContainer>;
}
```

`@sunxu-page` 的合法根容器由[组件场景清单](../tooling/eslint-plugin-sunxu/component-catalog.json)登记。`custom` 页面在 `@sunxu-reason` 说明专用工作区的职责和使用通用容器的原因。场景与组件同时按共享组件的实际导入来源核对。

一个业务页面可使用业务专用标题、内容和操作，但页面骨架仍按其列表、表单、详情或地图职责选择标准容器。只有确实无法匹配时才标记 `custom`。

## ESLint 接入

独立工具包位于 [`tooling/eslint-plugin-sunxu`](../tooling/eslint-plugin-sunxu/README.md)，不会进入 Sunxu 运行时包。宿主工程按自己的目录配置覆盖范围：

```js
import sunxu from 'eslint-plugin-sunxu';

export default [
  {
    ...sunxu.configs['components/recommended'],
    files: ['src/components/**/*.{ts,tsx}'],
  },
  {
    ...sunxu.configs['screens/recommended'],
    files: ['src/screens/**/*.{ts,tsx}'],
  },
];
```

`component-classification` 检查导出的 React 组件是否有分类注释；业务专用组件必须包含领域和理由。`page-container` 要求受管页面标注 `@sunxu-page`，并检查实际返回的根容器。`required-components` 根据 `@sunxu-use` 检查该组件实际使用的共享控件。`no-native-text` 禁止受管屏幕直接渲染从 `react-native` 导入的 `Text`，改用 `AppText`。新宿主须将这些规则作为 lint 错误接入本地开发和 CI；不能只在 Sunxu 仓库检查，因为依赖组件库不会自动约束消费端。

**例外写在组件或页面的 JSDoc 注释中**，并说明场景、原因和替代方案。单行 JSX 需要抑制 `no-native-text` 时，使用带说明的 ESLint 行注释，例如 `{/* eslint-disable-next-line sunxu/no-native-text -- Native control requires this exact Text node; AppText cannot represent it. */}`，并由评审确认。若已有页面违反规则，应先补上正确组件或有依据的例外，再开启 CI 门禁；不为历史问题永久关闭规则。

## 表单字段绑定

宿主可用 `createFormFieldBinder<Values>()` 为稳定业务字段定义类型化绑定，再按页面分组引用生成的字段项。字段定义、业务规则、候选和表单状态由宿主管理。详情字段与操作可继续使用描述数组和公开组件组合。

详情中稳定的标签和值可通过 `DetailCard.rows` 传入 `DetailInfoRow[]`，由组件处理行顺序和末行分隔。自定义内容继续使用 children。分组多选的字段校验通过 schema 的 `error` 传入，候选请求失败使用 `optionError`。扫码字段在只读时使用 `readOnly`，禁用操作时使用 `disabled`。
