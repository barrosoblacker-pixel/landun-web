# SearchForm Batch Action Notes

## Background

`SearchForm.vue` has a production-center-only toolbar mode. In that mode, buttons from the `buttonGroup` slot are parsed as VNodes, permission-filtered, and then split into normal buttons and batch action buttons.

Before this change, when there were multiple batch action buttons, `SearchForm` always rendered the generated `批量操作` dropdown before all normal buttons. That made this layout impossible:

```text
发起在线论证  批量操作  新增预案
```

The requested behavior was to support custom batch action ordering and allow the generated `批量操作` dropdown to appear in the middle of the toolbar.

## Current Design

`SearchForm` now supports a new prop:

```ts
batchButtonPosition?: 'first' | 'last' | 'original';
```

Default:

```ts
batchButtonPosition: 'first'
```

This preserves the old behavior for existing pages.

Position behavior:

- `first`: render `批量操作` before normal buttons.
- `last`: render `批量操作` after normal buttons.
- `original`: render `批量操作` at the first matched batch button's original position.

Batch dropdown items are still ordered by:

```ts
const actionsList = Array.from(new Set([...props.batchActions, ...baseActions]));
```

So `batchActions` can be used both to add custom batch labels and to control preferred dropdown order.

## Usage

To render:

```text
发起在线论证  批量操作  新增预案
```

Use:

```vue
<SearchForm
  :batch-actions="['提交审核', '撤销审核', '批量下载']"
  batch-button-position="original">
  <template #buttonGroup>
    <el-button>发起在线论证</el-button>

    <!-- These are collected into the generated 批量操作 dropdown. -->
    <InitiateApprovalButton />
    <RevokeApprovalButton />
    <el-button>批量下载</el-button>

    <el-button>新增预案</el-button>
  </template>
</SearchForm>
```

Important: with `batch-button-position="original"`, the generated dropdown appears where the first batch button originally appeared. To put it before `新增预案`, place the batch-classified buttons before the `新增预案` button group in the slot.

## Recognition Rules

Default batch labels:

```ts
['提交审核', '撤销审核', '批量导入', '台账导出', '自定义导出', '批量删除', '批量下载']
```

Special component-name mappings:

- `InitiateApprovalButton` -> `提交审核`
- `RevokeApprovalButton` -> `撤销审核`

Text matching rule:

```ts
text === action || text.includes(action) || action.includes(text)
```

## Single Batch Button Behavior

If only one batch button is detected:

- Default behavior: render it as a regular button before normal buttons.
- With `preserveSingleBatchOrder`: render it as a regular button in its original slot order.

This existing behavior is preserved.

## Pages Updated

The following pages were updated to use:

```vue
:batch-actions="['提交审核', '撤销审核', '批量下载']"
batch-button-position="original"
```

And their slot order was adjusted so the batch-classified buttons appear before the add dropdown:

- `src/views/ProductionCenter/emergencyManagement/emergencyPlan/components/specialPlan.vue`
- `src/views/ProductionCenter/emergencyManagement/emergencyPlan/components/disposalPlan.vue`
- `src/views/ProductionCenter/emergencyManagement/emergencyPlan/components/responseCardPlan.vue`

Resulting toolbar patterns:

```text
发起在线论证  批量操作  新增预案
发起在线论证  批量操作  新增方案
发起在线论证  批量操作  新增处置卡
```

## Type Handling Note

`SearchForm.vue` uses a render-item union:

```ts
type ButtonRenderItem = { type: 'button'; vnode: VNode } | { type: 'batch-dropdown'; vnodes: VNode[] };
```

Template access goes through helper functions:

```ts
getBatchDropdownVNodes(item)
getButtonVNode(item)
```

This avoids IDE/Volar red squiggles from incomplete union narrowing inside Vue templates.

`getVNodeName` explicitly narrows component name fields from `vnode.type` to avoid IDE red squiggles on `name`, `__name`, and `displayName`.

## Toolbar Spacing Convention

In production-center toolbar mode, button spacing must be controlled by the toolbar flex container gap, not by individual button margins.

Current convention:

- The generated toolbar button wrapper uses `search-form-toolbar-buttons flex items-center gap-8px`.
- `search-form-toolbar-buttons` clears Element Plus default `el-button` `margin-left` locally.
- Do not add per-button `margin-left`, `ml-*`, or inline spacing inside `buttonGroup` slot content to fix toolbar gaps.
- If the desired spacing changes, update the container gap in `SearchForm.vue` instead of changing individual business pages.

Reason: Element Plus adds default left margin between adjacent buttons. When combined with flex `gap`, normal buttons, generated batch dropdowns, and slot-rendered buttons can end up with inconsistent spacing.

## Verification

Commands run successfully after the changes:

```bash
pnpm type-check
pnpm exec eslint src/components/biz/SearchForm/SearchForm.vue
pnpm exec eslint src/views/ProductionCenter/emergencyManagement/emergencyPlan/components/disposalPlan.vue
pnpm exec eslint src/views/ProductionCenter/emergencyManagement/emergencyPlan/components/responseCardPlan.vue
```

