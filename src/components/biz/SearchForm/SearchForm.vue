<script lang="ts" setup>
/**
 * @description 搜索表单组件
 * @params formConfig 表单配置项
 * @param {string} formConfig[].label - 表单项标签文本。
 * @param {string} formConfig[].key - 表单项唯一标识符/对应表单字段。
 * @param {SearchFormType} formConfig[].type - 表单项类型（'input' | 'checkbox' | 'date' | 'radio' | 'daterange' | 'select' | 'cascader' | 'el-tree-select'）。
 * @param {OptionsTypes[]} [formConfig[].options] - 当 type 为 'checkbox' 或 'radio' 时需要提供的选项列表。
 * @param {Record<string, FormValueType>} [initialValues] - 表单项初始值对象，键名为 formConfig 中的 key 值。
 * @param {props} [formConfig[].props] - 表单项-----额外属性，可直接透传{如daterange的startPlaceholder和endPlaceholder}。
 * @param {boolean} [formConfig[].showSearchInput] - 是否显示搜索输入框。
 * @param iconDirection - 筛选图标与输入框是否翻转。
 * @exports emit search 搜索事件
 * @searchParams 搜索事件抛出参数 { type: 查询类型（keywords: 关键字查询; formSearch: 帅选表单查询） }
 * @TypeScript 抛出参数，若使用ts语法, 参数类型为 string ---> (对应关键字) | FormValueType ---> (对应formValues表单值类型)
 */
import { ElMessage, ElInput, ElCheckboxGroup, ElDatePicker, ElSelect, ElRadioGroup, ElCascader, ElTreeSelect } from 'element-plus';
import { computed, defineComponent, Fragment, cloneVNode, isVNode, Comment, nextTick, ref, useSlots, watch, type VNode, inject } from 'vue';
import { storeToRefs } from 'pinia';
// import QueryIcon from '@/assets/svg/queryIcon.svg?component';
import { Search, QuestionFilled, ArrowDown } from '@element-plus/icons-vue';
import { useDebounceFn } from '@vueuse/core';
import { usePermissionStore } from '@/store/permissionStore';
import { useRoute } from 'vue-router';

import listSearch from '@/assets/icons/listSearch.svg?component';
import listFiltering from '@/assets/icons/listFiltering.svg?component';

/**
 * 批量操作按钮使用方式：
 * - batchActions：配置进入“批量操作”下拉的按钮文案，并控制下拉内部排序。
 *   示例：:batch-actions="['提交审核', '撤销审核', '批量下载']"
 * - batchButtonPosition：
 *   first：默认，批量操作在普通按钮前面。
 *   last：批量操作在普通按钮后面。
 *   original：批量操作出现在第一个批量按钮原本的位置。
 * - preserveSingleBatchOrder：仅有一个批量按钮时，保留其在 buttonGroup 插槽中的原始顺序。
 *
 * 若要实现“发起在线论证  批量操作  新增预案”：
 * 1. 设置 batch-button-position="original"。
 * 2. 在 buttonGroup 插槽中把批量类按钮放到“新增预案”前面。
 */
const props = withDefaults(
  defineProps<{
    formConfig: SearchFormConfig[];
    initialValues?: Record<string, FormValueType>;
    placeholder?: string;
    iconDirection?: boolean;
    customKey?: string;
    showSearchInput?: boolean;
    searchInputMode?: 'inline' | 'hover';
    title?: string;
    tooltip?: string;
    batchActions?: string[];
    preserveSingleBatchOrder?: boolean;
    batchButtonPosition?: 'first' | 'last' | 'original';
    buttonGroupPosition?: 'before-search' | 'after-search';
    useLatestStyle?: boolean;
  }>(),
  {
    placeholder: '请输入搜索关键词',
    iconDirection: false,
    showSearchInput: true,
    searchInputMode: 'inline',
    customKey: 'keywords',
    batchActions: () => [],
    preserveSingleBatchOrder: false,
    batchButtonPosition: 'first',
    buttonGroupPosition: 'before-search',
    useLatestStyle: false,
  }
);
// 查询表单实例
const searchFormRef = ref<ElFormInstance | null>(null);
// 关键字
const keywords = ref<string | undefined>(undefined);
// 筛选表单form
const formValues = ref<Record<string, FormValueType>>({ ...props.initialValues });
// 查询表单显示状态
const expandFilterForm = ref(false);
// 查询表单搜索类型
const searchType = ref<string>('keywords');

// Slots and router logic
const slots = useSlots();
const route = useRoute();
const { permissions } = storeToRefs(usePermissionStore());
const layoutTitle = inject('layoutTitle', ref(''));
const displayTitle = computed(() => props.title || layoutTitle.value || '');
const searchInputVisible = ref(false);
const searchInputRef = ref<InstanceType<typeof ElInput> | null>(null);

// 新版搜索头部路由白名单
const latestSearchFormRoutePrefixes = [
  '/production', // 生产中心
  '/systemCenter', // 系统中心
  '/onlineLearning', // 在线学习
  '/onlineLetter', // 在线函评
  '/hazardReport', // 隐患内部报告
  '/currencyManagement', // 蓝盾币管理
  '/subcontracting',
  '/gridManagement', // 网格管理
  '/systemMeeting', // 会议系统
  '/statisticalReport',
  '/dangerousOperations', // 危险作业
  '/archives', // 档案管理
  '/equipmentInspection', // 班前自检
  '/videoSurveillance', // 视频监控
].map((path) => path.toLowerCase());
const shouldUseLatestSearchForm = computed(() => {
  if (props.useLatestStyle) return true;
  const routePath = route.path.toLowerCase();
  return latestSearchFormRoutePrefixes.some((path) => routePath === path || routePath.startsWith(`${path}/`));
});
const shouldUseHoverSearchInput = computed(() => shouldUseLatestSearchForm.value || props.searchInputMode === 'hover');

const handleSearchIconMouseOver = () => {
  searchInputVisible.value = true;
  nextTick(() => {
    searchInputRef.value?.focus();
  });
};

const handleSearchInputBlur = () => {
  searchInputVisible.value = false;
};

const VNodeRender = defineComponent({
  props: {
    vnode: {
      type: Object,
      required: true,
    },
  },
  setup(renderProps) {
    return () => renderProps.vnode as VNode;
  },
});

const isValidVNode = (vnode: unknown): vnode is VNode => {
  return isVNode(vnode) && vnode.type !== Comment;
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null;
};

const hasDefaultSlot = (children: unknown): children is { default: (...args: unknown[]) => unknown } => {
  return isRecord(children) && typeof children.default === 'function';
};

const getVNodeName = (vnode: VNode): string => {
  if (!isRecord(vnode.type)) return '';

  const vnodeType = vnode.type as {
    name?: unknown;
    __name?: unknown;
    displayName?: unknown;
  };

  return [vnodeType.name, vnodeType.__name, vnodeType.displayName].find((name): name is string => typeof name === 'string') || '';
};

const toVNodeArray = (vnodes: unknown): VNode[] => {
  return (Array.isArray(vnodes) ? vnodes : [vnodes]).filter(isValidVNode);
};

const flattenVNodes = (vnodes: unknown): VNode[] => {
  const result: VNode[] = [];
  toVNodeArray(vnodes).forEach((vnode) => {
    const name = getVNodeName(vnode);
    const shouldFlattenWrapper =
      vnode.type === Fragment || vnode.type === 'div' || vnode.type === 'span' || vnode.type === 'form' || name === 'WithPermission';

    if (shouldFlattenWrapper) {
      if (name === 'WithPermission' && !hasVNodePermission(vnode)) return;

      if (Array.isArray(vnode.children)) {
        result.push(...flattenVNodes(vnode.children));
      } else if (hasDefaultSlot(vnode.children)) {
        try {
          result.push(...flattenVNodes(vnode.children.default()));
        } catch {
          // Ignored
        }
      }
    } else {
      result.push(vnode);
    }
  });
  return result;
};

const getDeepVNodeActionInfo = (vnode: unknown): { text: string; names: string[] } => {
  if (!isValidVNode(vnode)) return { text: '', names: [] };

  let text = '';
  const names: string[] = [];

  if (vnode.type) {
    const name = getVNodeName(vnode);
    if (name) names.push(name);
  }

  if (isRecord(vnode.props) && typeof vnode.props.buttonText === 'string') {
    text += ' ' + vnode.props.buttonText;
  }

  if (typeof vnode.children === 'string') {
    text += ' ' + vnode.children;
  } else if (Array.isArray(vnode.children)) {
    vnode.children.forEach((child: unknown) => {
      const childInfo = getDeepVNodeActionInfo(child);
      text += ' ' + childInfo.text;
      names.push(...childInfo.names);
    });
  } else if (hasDefaultSlot(vnode.children)) {
    try {
      const slotNodes = vnode.children.default();
      const slotNodesArr = Array.isArray(slotNodes) ? slotNodes : [slotNodes];
      slotNodesArr.forEach((child: unknown) => {
        const childInfo = getDeepVNodeActionInfo(child);
        text += ' ' + childInfo.text;
        names.push(...childInfo.names);
      });
    } catch {
      // Ignored
    }
  }

  return { text: text.trim(), names };
};

const getVNodeActionLabel = (vnode: unknown): string => {
  const info = getDeepVNodeActionInfo(vnode);

  if (info.names.includes('InitiateApprovalButton')) return '提交审核';
  if (info.names.includes('RevokeApprovalButton')) return '撤销审核';

  return info.text;
};

const getVNodeDirectiveValue = (dirInfo: unknown) => {
  if (Array.isArray(dirInfo)) {
    return dirInfo[1];
  }
  if (isRecord(dirInfo)) {
    return dirInfo.value;
  }
  return undefined;
};

const hasVNodePermission = (vnode: unknown): boolean => {
  if (!isValidVNode(vnode)) return false;

  const dirs = vnode.dirs || [];
  const permissionDir = dirs.find((dirInfo: unknown) => isRecord(dirInfo) && isRecord(dirInfo.dir) && dirInfo.dir.name === 'permission');
  const permissionCode = getVNodeDirectiveValue(permissionDir);
  if (typeof permissionCode === 'string' && !permissions.value?.includes(permissionCode)) {
    return false;
  }

  const name = getVNodeName(vnode);
  if (name === 'WithPermission') {
    const menuCode = vnode.props?.menuCode || vnode.props?.['menu-code'];
    return !menuCode || !!permissions.value?.includes(menuCode);
  }

  if (Array.isArray(vnode.children)) {
    return vnode.children.some(hasVNodePermission);
  }

  if (hasDefaultSlot(vnode.children)) {
    try {
      const children = vnode.children.default();
      const childrenArr = Array.isArray(children) ? children : [children];
      return childrenArr.some(hasVNodePermission);
    } catch {
      return true;
    }
  }

  return true;
};

const isVNodeVisible = (vnode: unknown): boolean => {
  if (!isValidVNode(vnode)) return false;

  const dirs = vnode.dirs || [];
  const hiddenByDirective = dirs.some((dirInfo: unknown) => {
    const value = getVNodeDirectiveValue(dirInfo);
    return value === false;
  });

  if (hiddenByDirective) return false;

  if (Array.isArray(vnode.children)) {
    return vnode.children.some(isVNodeVisible);
  }

  if (hasDefaultSlot(vnode.children)) {
    try {
      const children = vnode.children.default();
      const childrenArr = Array.isArray(children) ? children : [children];
      return childrenArr.some(isVNodeVisible);
    } catch {
      return true;
    }
  }

  return true;
};

const cloneVNodeWithToBody = (vnode: unknown): VNode | null => {
  if (!isValidVNode(vnode)) return null;

  const name = getVNodeName(vnode);

  if (name === 'InitiateApprovalButton') {
    return cloneVNode(vnode, { toBody: true });
  }

  if (Array.isArray(vnode.children)) {
    const newChildren = vnode.children.map(cloneVNodeWithToBody).filter(isValidVNode);
    const clonedVNode = cloneVNode(vnode);
    clonedVNode.children = newChildren;
    return clonedVNode;
  } else if (hasDefaultSlot(vnode.children)) {
    const originalChildren = vnode.children;
    const originalDefault = originalChildren.default;
    const clonedVNode = cloneVNode(vnode);
    clonedVNode.children = {
      ...originalChildren,
      default: (...args: unknown[]) => {
        const children = originalDefault(...args);
        return toVNodeArray(children).map(cloneVNodeWithToBody).filter(isValidVNode);
      },
    };
    return clonedVNode;
  }

  return vnode;
};

const cloneButtonVNode = (vnode: VNode, key: string) => {
  const clonedVNode = cloneVNodeWithToBody(vnode);
  if (!isValidVNode(clonedVNode)) return null;
  return cloneVNode(clonedVNode, { key });
};

const cloneVNodeWithBatchClass = (vnode: VNode) => {
  return cloneVNode(vnode, {
    class: ['batch-btn', vnode.props?.class],
  });
};

const cloneVNodeWithDropdownClass = (vnode: VNode) => {
  return cloneVNode(vnode, {
    class: ['dropdown-button-override', vnode.props?.class],
  });
};

type ButtonVNodeRenderItem = { type: 'button'; vnode: VNode };
type BatchDropdownRenderItem = { type: 'batch-dropdown'; vnodes: VNode[] };
type ButtonRenderItem = ButtonVNodeRenderItem | BatchDropdownRenderItem;
type VisibleButtonsResult = {
  items: ButtonRenderItem[];
  normal: VNode[];
  exports: VNode[];
};

const getVisibleButtons = (): VisibleButtonsResult => {
  const rawVNodes = slots.buttonGroup?.() || [];
  const flatButtons = flattenVNodes(rawVNodes);
  const normalButtons: VNode[] = [];
  const batchButtonsMap = new Map<string, VNode[]>();
  const orderedItems: ButtonRenderItem[] = [];
  const orderedSingleItems: ButtonRenderItem[] = [];
  let batchInsertIndex: number | null = null;

  // batchActions keep the incoming order and are shown before the default batch actions.
  const baseActions = ['提交审核', '撤销审核', '批量导入', '台账导出', '自定义导出', '批量删除', '批量下载'];
  const customActions = props.batchActions || [];
  const actionsList = Array.from(new Set([...customActions, ...baseActions]));

  flatButtons.forEach((vnode) => {
    if (!hasVNodePermission(vnode) || !isVNodeVisible(vnode)) return;

    const text = getVNodeActionLabel(vnode);
    const matchedAction = text ? actionsList.find((action) => text === action || text.includes(action) || action.includes(text)) : undefined;
    const clonedVNode = cloneButtonVNode(vnode, `${matchedAction ? 'batch' : 'normal'}-${text || normalButtons.length + batchButtonsMap.size}`);
    if (!clonedVNode) return;

    if (matchedAction) {
      const currentButtons = batchButtonsMap.get(matchedAction) || [];
      batchButtonsMap.set(matchedAction, [...currentButtons, clonedVNode]);
      if (batchInsertIndex === null) {
        batchInsertIndex = orderedItems.length;
      }
      orderedSingleItems.push({ type: 'button', vnode: cloneVNodeWithBatchClass(clonedVNode) });
    } else {
      normalButtons.push(clonedVNode);
      const normalItem: ButtonRenderItem = { type: 'button', vnode: clonedVNode };
      orderedItems.push(normalItem);
      orderedSingleItems.push(normalItem);
    }
  });

  const exportsButtons = actionsList.flatMap((action) => batchButtonsMap.get(action) || []).map(cloneVNodeWithDropdownClass);
  if (exportsButtons.length === 1) {
    if (props.preserveSingleBatchOrder) {
      return {
        items: orderedSingleItems,
        normal: orderedSingleItems.filter((item): item is ButtonVNodeRenderItem => item.type === 'button').map((item) => item.vnode),
        exports: [],
      };
    }

    return {
      items: [
        { type: 'button', vnode: cloneVNodeWithBatchClass(exportsButtons[0]) },
        ...normalButtons.map((vnode) => ({ type: 'button', vnode }) as ButtonRenderItem),
      ],
      normal: [cloneVNodeWithBatchClass(exportsButtons[0]), ...normalButtons],
      exports: [],
    };
  }

  const batchDropdownItem: ButtonRenderItem | null = exportsButtons.length ? { type: 'batch-dropdown', vnodes: exportsButtons } : null;
  const items = [...orderedItems];
  if (batchDropdownItem) {
    if (props.batchButtonPosition === 'last') {
      items.push(batchDropdownItem);
    } else if (props.batchButtonPosition === 'original' && batchInsertIndex !== null) {
      items.splice(batchInsertIndex, 0, batchDropdownItem);
    } else {
      items.unshift(batchDropdownItem);
    }
  }

  return {
    items,
    normal: normalButtons,
    exports: exportsButtons,
  };
};

const formConfigMap = computed(() => {
  return new Map(props.formConfig.map((item) => [item.key, item]));
});

const emit = defineEmits<{
  (e: 'search', data: object): void;
  (e: 'valueChange', data: Record<string, FormValueType>): void;
  (e: 'reset'): void;
}>();

// 搜索后展示的tag
const tagList = computed(() => {
  return (
    Object.keys(formValues.value)?.reduce(
      (acc, cur) => {
        const config = formConfigMap.value.get(cur);
        if (!config) return acc;

        // 新增：判断value是否为空，为空则跳过
        let itemValue = '';
        if (config?.type === 'input' && (formValues.value[cur] as string)) {
          itemValue = formValues.value[cur] as string;
        } else if (config?.type === 'checkbox' && (formValues.value[cur] as string[])?.length) {
          const selected = config.options
            ?.filter((option) => (formValues.value[cur] as string[])?.includes(option.value as string))
            .map((option) => option.label);
          itemValue = selected?.join(',') ?? '';
        } else if (config?.type === 'date' && (formValues.value[cur] as string)) {
          if (config.props?.type === 'daterange') {
            itemValue = (formValues.value[cur] as string[])?.join(' - ') ?? '';
          } else {
            itemValue = formValues.value[cur] as string;
          }
        } else if (config?.type === 'select') {
          if (config.props?.multiple) {
            const selected = config.options
              ?.filter((option) => (formValues.value[cur] as string[])?.includes(option.value as string))
              .map((option) => option.label);
            itemValue = selected?.join(',') ?? '';
          } else {
            const selected = config.options?.filter((option) => option.value == formValues.value[cur]);
            itemValue = selected?.[0]?.label ?? '';
          }
        } else if (config?.type === 'daterange' && (formValues.value[cur] as string[])) {
          itemValue = (formValues.value[cur] as string[])?.join(' - ') ?? '';
        } else if (config?.type === 'radio' && (formValues.value[cur] as string | number | boolean)) {
          itemValue = config.options?.find((option) => option.value === formValues.value[cur])?.label ?? '';
        } else if (config?.type === 'cascader' && (formValues.value[cur] as string[] | string)?.length) {
          // 定义树节点的类型
          const selectedValues = Array.isArray(formValues.value[cur]) ? formValues.value[cur] : [formValues.value[cur]];
          // 递归收集所有选中节点的标签
          // 明确函数参数类型为 TreeNode 数组，返回值类型为字符串数组
          const collectLabels = (nodes: SearchOptionsVo[]): string[] => {
            if (!nodes || !nodes.length) return [];
            // 明确 node 的类型为 TreeNode，flatMap 返回值类型为字符串数组
            return nodes.flatMap((node: SearchOptionsVo): string[] => {
              // 检查当前节点id是否在选中值列表中
              const isSelected = selectedValues.some((value) => {
                return value === node[(config.props?.props?.value as string) || 'value'];
              });
              // 如果当前节点被选中，收集其标签
              if (isSelected) {
                // 从 config.props.props.label 动态获取属性名，若不存在则依次使用 node.label 和 node.id
                return [(node[config.props?.props?.label as string] as string) ?? node.label ?? node.value ?? ''];
              }
              // 否则递归处理子节点
              if (node.children && node.children.length) {
                return collectLabels(node.children);
              }
              return [];
            });
          };
          const selectedLabels = collectLabels((config?.props?.options as SearchOptionsVo[]) ?? []);
          itemValue = selectedLabels?.join(',') ?? '';
        } else if (config?.type === 'el-tree-select' && (formValues.value[cur] as string[] | string)?.length) {
          // 处理 el-tree-select 类型的标签显示
          const selectedValues = Array.isArray(formValues.value[cur]) ? formValues.value[cur] : [formValues.value[cur]];
          // 递归收集所有选中节点的标签
          const collectLabels = (nodes: SearchOptionsVo[]): string[] => {
            if (!nodes || !nodes.length) return [];
            return nodes.flatMap((node: SearchOptionsVo): string[] => {
              // 检查当前节点id是否在选中值列表中
              const isSelected = selectedValues.some((value) => {
                return value === node[(config.props?.props?.value as string) || 'value'];
              });
              // 如果当前节点被选中，收集其标签
              if (isSelected) {
                return [(node[config.props?.props?.label as string] as string) ?? node.label ?? node.value ?? ''];
              }
              // 否则递归处理子节点
              if (node.children && node.children.length) {
                return collectLabels(node.children);
              }
              return [];
            });
          };
          const selectedLabels = collectLabels((config?.props?.data as SearchOptionsVo[]) ?? []);
          itemValue = selectedLabels?.join(',') ?? '';
        }

        // 新增：只有itemValue非空时才添加到tagList
        if (itemValue) {
          acc.push({ name: config.label, value: itemValue, key: cur });
        }
        return acc;
      },
      [] as { name: string; value: string; key: string }[]
    ) ?? []
  );
});

const emitValueChange = useDebounceFn(() => {
  emit('valueChange', formValues.value);
}, 500);

const updateFormValues = (values: Record<string, FormValueType>) => {
  formValues.value = { ...values };
};
// 初始化表单值
watch(
  () => props.initialValues,
  (newValues) => {
    formValues.value = { ...newValues };
  },
  { immediate: true, deep: true }
);

watch(
  [() => formValues.value, () => tagList.value],
  () => {
    if (tagList.value?.length) {
      keywords.value = undefined;
      searchType.value = 'formSearch';
    }
    emitValueChange();
  },
  { immediate: true, deep: true }
);

// 关键字输入事件
const handleKeyWords = (val?: string) => {
  keywords.value = val?.length ? val : undefined;
  searchType.value = 'keywords';
  formValues.value = {};
};

const handleExpandFilterForm = () => {
  if (!props.formConfig?.length) return ElMessage.warning('表单配置为空，请检查！');
  expandFilterForm.value = !expandFilterForm.value;
};

const resetForm = () => {
  keywords.value = undefined;
  searchFormRef.value?.resetFields();
  formValues.value = {};
  expandFilterForm.value = false;
  emit('reset');
};

// 清空表单
const clearForm = () => {
  resetForm();
  emit('search', {});
};

// 单个删除tag
const handleClose = (key: string) => {
  // 创建新对象以避免直接修改响应式对象
  delete formValues.value[key];
  emit('search', formValues.value);
  // emit('search', {});
};

const getComponent = (type: string) => {
  switch (type) {
    case 'input':
      return ElInput;
    case 'checkbox':
      return ElCheckboxGroup;
    case 'date':
      return ElDatePicker;
    case 'select':
      return ElSelect;
    case 'radio':
      return ElRadioGroup;
    case 'cascader':
      return ElCascader;
    case 'el-tree-select':
      return ElTreeSelect;
    default:
      return ElInput;
  }
};

// 获取组件属性，确保不会覆盖重要的属性如 valueFormat
const getComponentProps = (item: SearchFormConfig) => {
  const baseProps = { ...item.props };

  // 只对 textarea 类型设置 maxlength，避免影响其他组件
  if (item.props?.type === 'textarea') {
    baseProps.maxlength = 800;
  } else if (item.type === 'input') {
    baseProps.maxlength = 50;
  }

  return baseProps;
};

// 全部清除tag
const tagClear = () => {
  searchType.value = 'keywords';
  expandFilterForm.value = false;
  clearForm();
};

// 查询参数处理
const handleParams = () => {
  if (searchType.value === 'keywords') {
    const obj: Record<string, string | undefined> = {};
    if (props.customKey && props.customKey.length) {
      obj[props.customKey] = keywords.value;
    } else {
      obj['keywords'] = keywords.value;
    }
    return obj;
  } else return formValues.value;
};

// 处理查询
const handleSearch = () => {
  const params = handleParams();
  emit('reset');
  emit('search', params);
  expandFilterForm.value = false;
  searchInputRef.value?.blur();
};

defineExpose<{
  updateForm: (values: Record<string, FormValueType>) => void;
  updateFormByKeys: <T extends FormValueType>(key: string, value: T) => void;
  clearKeywords: () => void;
}>({
  updateForm: (values: Record<string, FormValueType>) => {
    updateFormValues(values);
  },
  // 根据key更新form值
  updateFormByKeys: <T extends FormValueType>(key: string, value: T) => {
    formValues.value[key] = value;
  },
  // 清空关键字输入（用于面包屑/文件夹导航时与搜索状态同步）
  clearKeywords: () => {
    keywords.value = undefined;
  },
});
</script>

<template>
  <div class="w-full h-auto flex flex-col overflow-hidden">
    <div v-if="shouldUseLatestSearchForm" class="flex items-center gap-10px mb-10px justify-between w-full">
      <div class="flex items-center gap-8px min-w-0">
        <slot name="title">
          <span v-if="displayTitle" class="text-[16px] font-bold text-[#303133] flex items-center gap-[4px] whitespace-nowrap">
            {{ displayTitle }}
            <el-tooltip v-if="props.tooltip" :content="props.tooltip" placement="top">
              <el-icon class="cursor-pointer text-[#909399] text-[16px]"><QuestionFilled /></el-icon>
            </el-tooltip>
          </span>
        </slot>
        <slot name="titleContent"></slot>
      </div>
      <div class="flex items-center gap-12px shrink-0" :class="{ iconDirection: props.iconDirection }">
        <div v-if="props.showSearchInput" class="search-hover-container">
          <el-input
            ref="searchInputRef"
            v-model="keywords"
            clearable
            class="searchBorder header-style-search"
            :class="{ 'is-visible': searchInputVisible }"
            :placeholder="placeholder"
            :prefix-icon="Search"
            maxlength="50"
            @blur="handleSearchInputBlur"
            @keydown.enter="handleSearch"
            @input="handleKeyWords"
            @clear="
              keywords = undefined;
              handleSearch();
            " />
          <!-- <el-icon v-show="!searchInputVisible" class="search-trigger-icon" :size="18" @mouseover="handleSearchIconMouseOver">
            <listSearch />
          </el-icon> -->

          <listSearch v-show="!searchInputVisible" class="search-trigger-icon" :size="18" @mouseover="handleSearchIconMouseOver" />
        </div>

        <listFiltering
          v-if="props.formConfig?.length"
          class="w-4 h-4 cursor-pointer text-[#303133] hover:text-[#409eff] transition-colors"
          @click="handleExpandFilterForm" />

        <template v-for="buttonGroups in [getVisibleButtons()]" :key="buttonGroups">
          <div class="search-form-toolbar-buttons flex items-center gap-8px">
            <template v-for="(item, idx) in buttonGroups.items" :key="idx">
              <el-dropdown v-if="item.type === 'batch-dropdown'" trigger="click" popper-class="batch-dropdown-menu">
                <el-button class="batch-btn toolbar-dropdown-trigger">
                  批量操作<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item v-for="(vnode, vnodeIdx) in item.vnodes" :key="vnodeIdx" class="batch-dropdown-item">
                      <VNodeRender :vnode="vnode" />
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <VNodeRender v-else :vnode="item.vnode" />
            </template>
          </div>
        </template>
      </div>
    </div>
    <div v-else class="flex items-center gap-10px mb-10px justify-between w-full">
      <div v-if="props.buttonGroupPosition === 'after-search'">
        <slot name="title">
          <span v-if="displayTitle" class="text-[16px] font-bold text-[#303133] flex items-center gap-[4px] whitespace-nowrap">
            {{ displayTitle }}
            <el-tooltip v-if="props.tooltip" :content="props.tooltip" placement="top">
              <el-icon class="cursor-pointer text-[#909399] text-[16px]"><QuestionFilled /></el-icon>
            </el-tooltip>
          </span>
        </slot>
      </div>
      <el-scrollbar v-else-if="props.buttonGroupPosition === 'before-search'">
        <slot name="buttonGroup"></slot>
      </el-scrollbar>
      <div class="flex items-center gap-10px mb-10px" :class="{ iconDirection: props.iconDirection }">
        <div v-if="props.showSearchInput && shouldUseHoverSearchInput" class="search-hover-container">
          <el-input
            ref="searchInputRef"
            v-model="keywords"
            clearable
            class="searchBorder header-style-search"
            :class="{ 'is-visible': searchInputVisible }"
            :placeholder="placeholder"
            :prefix-icon="Search"
            maxlength="50"
            @blur="handleSearchInputBlur"
            @keydown.enter="handleSearch"
            @input="handleKeyWords"
            @clear="
              keywords = undefined;
              handleSearch();
            " />
          <el-icon v-show="!searchInputVisible" class="search-trigger-icon" :size="18" @mouseover="handleSearchIconMouseOver">
            <listSearch />
          </el-icon>
        </div>
        <listFiltering v-if="props.formConfig?.length" class="w-4 cursor-pointer" @click="handleExpandFilterForm" />
        <el-input
          v-if="props.showSearchInput && !shouldUseHoverSearchInput"
          v-model="keywords"
          clearable
          class="searchBorder !w-240px mr-10px rounded-95px"
          :placeholder="placeholder"
          :prefix-icon="Search"
          maxlength="50"
          @keydown.enter="handleSearch"
          @input="handleKeyWords"
          @clear="
            keywords = undefined;
            handleSearch();
          " />
        <el-scrollbar v-if="props.buttonGroupPosition === 'after-search'">
          <slot name="buttonGroup"></slot>
        </el-scrollbar>
      </div>
    </div>
    <div v-show="expandFilterForm" class="flex-1 pt-20px px-10px pb-24px mb-15px bg-#F1F2F4">
      <el-form v-if="expandFilterForm" :model="formValues" ref="searchFormRef" inline label-width="90px" class="w-full overflow-hidden">
        <el-row :gutter="20">
          <el-col v-for="item in formConfig" :key="item.key" :span="item.span ?? 12">
            <el-form-item class="w-full">
              <template #label> {{ item.label }}</template>
              <el-checkbox-group
                v-if="item.type === 'checkbox'"
                v-model="formValues[item.key]"
                class="w-100% customComponent"
                v-bind="getComponentProps(item)"
                v-on="item.events ?? {}">
                <div class="pl-10px">
                  <el-checkbox v-for="opt in item.options" :key="opt.value" :label="opt.label" :value="opt.value" />
                </div>
              </el-checkbox-group>
              <el-radio-group
                v-else-if="item.type === 'radio'"
                v-model="formValues[item.key]"
                class="w-100% customComponent"
                v-bind="getComponentProps(item)"
                v-on="item.events ?? {}">
                <div class="pl-10px">
                  <el-radio v-for="opt in item.options" :key="opt.value" :label="opt.label" :value="opt.value" />
                </div>
              </el-radio-group>
              <el-select
                v-else-if="item.type === 'select'"
                v-model="formValues[item.key]"
                class="w-100% customComponent"
                v-bind="getComponentProps(item)"
                v-on="item.events ?? {}">
                <el-option v-for="opt in item.options" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
              <component
                :is="getComponent(item.type)"
                v-else-if="item.type === 'cascader' || item.type === 'el-tree-select'"
                v-model="formValues[item.key]"
                class="w-100% customComponent"
                v-bind="getComponentProps(item)"
                v-on="item.events ?? {}">
                <template #default="scope">
                  <span>{{ scope?.node.label }}</span>
                </template>
              </component>
              <component
                :is="getComponent(item.type)"
                v-else
                v-model="formValues[item.key]"
                class="!w-full customComponent"
                v-bind="getComponentProps(item)"
                v-on="item.events ?? {}" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-row>
        <div class="flex justify-end w-full pr-36px">
          <el-button @click="clearForm">{{ '重置' }}</el-button>
          <el-button type="primary" @click="handleSearch">{{ '查询' }}</el-button>
        </div>
      </el-row>
    </div>
    <div class="mb-5px w-full flex">
      <div class="overflow-hidden flex flex-wrap">
        <el-tag @close="handleClose(item.key)" v-for="item in tagList" :key="item.key" closable type="info" class="mr-2">
          <span v-if="item.name && item.value">{{ item.name }}包含 “{{ item?.value }}”</span>
        </el-tag>
      </div>
      <el-button v-if="Object.keys(tagList).length > 0" link type="primary" size="small" @click="tagClear">清空</el-button>
    </div>
  </div>
</template>
<style scoped lang="scss">
.searchBorder {
  :deep(.el-input__wrapper) {
    border-radius: 95px;
  }
}

:deep(.el-form-item) {
  background-color: #fff;
  display: flex;
  justify-content: flex-start;
  border: 1px solid #e4e7ed;

  .el-form-item__label {
    background-color: #fff;
    border: 0 !important;
    border-right: 1px solid #e4e7ed !important;
    color: #909399;
    width: 150px !important;

    background-color: var(--el-input-bg-color, var(--el-fill-color-blank));
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .el-form-item__content {
    flex: 1;
    .el-input {
      .el-input__wrapper {
        border: 0;
        border-radius: 0 !important;
        border-left: 0 !important;
        box-shadow: none;
      }
    }
    .el-select {
      .el-select__wrapper {
        border: 0;
        border-radius: 0 !important;
        border-left: 0 !important;
        box-shadow: none;
      }
    }

    .el-date-editor {
      border: 0;
      border-radius: 0 !important;
      border-left: 0 !important;
      box-shadow: none;
    }
  }
}

:deep(.el-form-item) {
  // ...其他样式保持不变...

  // 调整多选框组布局
  .el-checkbox-group {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 4px 0;
  }

  // 调整单选框组布局
  .el-radio-group {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    padding: 4px 0;
  }
}

.iconDirection {
  flex-direction: row-reverse;
  gap: 0;
}
.el-form-item .el-radio-group {
  padding: 0;
}
.el-form-item .el-checkbox-group {
  padding: 0;
}
:deep(.el-form-item__content) {
  line-height: 0px !important;
}

.search-hover-container {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  width: 200px;
  height: 32px;
}

.header-style-search {
  width: 0 !important;
  opacity: 0;
  pointer-events: none;
  transform: scaleX(0);
  transform-origin: right center;
  transition:
    width 300ms ease,
    opacity 300ms ease,
    transform 300ms ease;

  &.is-visible {
    width: 200px !important;
    opacity: 1;
    pointer-events: auto;
    transform: scaleX(1);
  }
}

.search-trigger-icon {
  position: absolute;
  right: 0;
  color: #303133;
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: #168bff;
  }
}

.search-form-toolbar-buttons {
  :deep(.el-button) {
    margin-left: 0 !important;
  }

  :deep(.el-dropdown) {
    line-height: 1;
  }
}

.batch-btn {
  background-color: #f1f2f4 !important;
  border-color: #f1f2f4 !important;
  color: #303133 !important;
  border-radius: 6px !important;
  font-weight: 500 !important;
  display: inline-flex;
  align-items: center;
  height: 32px;

  &:hover,
  &:focus {
    background-color: #e4e7ed !important;
    border-color: #e4e7ed !important;
    color: #303133 !important;
  }
}

.batch-dropdown-item {
  padding: 0 !important;
  display: flex !important;
  align-items: stretch !important;
  justify-content: stretch !important;
  width: 100% !important;

  :deep(.dropdown-button-override) {
    background: transparent !important;
    border: none !important;
    color: #303133 !important;
    padding: 0 16px !important;
    height: 32px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    margin: 0 !important;
    font-weight: 400 !important;
    font-size: 13px !important;
    justify-content: center !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    display: inline-flex !important;
    align-items: center !important;
    text-align: center !important;
    line-height: 1 !important;

    &:hover,
    &:focus,
    &:active {
      background: #f5f7fa !important;
      color: #168bff !important;
      border: none !important;
      box-shadow: none !important;
    }

    &.is-disabled {
      color: #a8abb2 !important;
      background: transparent !important;
      cursor: not-allowed !important;
      pointer-events: none !important;
    }
  }
}

.batch-dropdown-menu {
  min-width: 120px;
  padding: 6px 0 !important;
  border-radius: 8px;
}

.batch-dropdown-menu :deep(.el-dropdown-menu__item) {
  padding: 0 !important;
}

.batch-dropdown-menu :deep(.el-dropdown-menu__item:hover) {
  background: #f5f7fa !important;
}

:global(.batch-dropdown-menu) {
  width: 120px;
  min-width: 120px;
  box-sizing: border-box !important;
  padding: 6px 0 !important;
  border-radius: 8px;
}

:global(.batch-dropdown-menu .el-dropdown-menu__item) {
  box-sizing: border-box !important;
  padding: 0 !important;
  line-height: normal !important;
}

:global(.batch-dropdown-menu .el-dropdown-menu__item:hover) {
  background: #f5f7fa !important;
}

:global(.batch-dropdown-menu .batch-dropdown-item) {
  box-sizing: border-box !important;
  display: flex !important;
  align-items: stretch !important;
  justify-content: stretch !important;
  width: 100% !important;
}

:global(.batch-dropdown-menu .batch-dropdown-item > *) {
  width: 100% !important;
  box-sizing: border-box !important;
}

:global(.batch-dropdown-menu .dropdown-button-override) {
  width: 100% !important;
  box-sizing: border-box !important;
  margin: 0 !important;
}

:global(.batch-dropdown-menu .el-button) {
  width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  height: 32px !important;
  margin: 0 !important;
  padding: 0 16px !important;
  justify-content: center !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  color: #303133 !important;
  font-size: 13px !important;
  font-weight: 400 !important;
  line-height: 1 !important;
  text-align: center !important;
}

:global(.batch-dropdown-menu .el-button:hover),
:global(.batch-dropdown-menu .el-button:focus),
:global(.batch-dropdown-menu .el-button:active) {
  border: 0 !important;
  background: #f5f7fa !important;
  box-shadow: none !important;
  color: #168bff !important;
}

:global(.batch-dropdown-menu .el-button.is-disabled) {
  background: transparent !important;
  // color: #a8abb2 !important;
  color: #9b9b9b !important;
  cursor: not-allowed !important;
}

:global(.toolbar-dropdown-trigger) {
  width: 120px !important;
  justify-content: center !important;
}

:global(.toolbar-dropdown-menu) {
  width: 120px;
  min-width: 120px;
  padding: 6px 0 !important;
  border-radius: 8px;
}

:global(.toolbar-dropdown-menu .el-dropdown-menu__item) {
  width: 100%;
  justify-content: center !important;
  padding: 0 !important;
  height: 32px;
  line-height: 32px;
  text-align: center;
}
</style>
