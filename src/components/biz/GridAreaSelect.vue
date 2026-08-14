<template>
  <!-- 网格区域筛选组件 -->
  <el-select
    v-bind="$attrs"
    :model-value="modelValue"
    :placeholder="placeholder"
    :clearable="clearable"
    :filterable="filterable"
    :multiple="multiple"
    :disabled="disabled"
    :loading="loading"
    @update:model-value="handleUpdate"
    @change="handleChange">
    <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
  </el-select>
</template>

<script setup>
import { computed } from 'vue';
import { useGridOptions } from '@/composables/options/useGridOptions.js';

// 禁用组件默认的属性透传继承（透传到根元素），显式将 $attrs 绑定到 el-select 上
defineOptions({
  inheritAttrs: false,
});

// 定义组件接收的 Props 属性及其默认值
const props = defineProps({
  /**
   * 双向绑定的选中值（对应 v-model）
   * 单选时为 String 或 Number，多选时为 Array
   */
  modelValue: {
    type: [String, Number, Array],
    default: undefined,
  },
  /**
   * 接口请求额外的入参对象（传递给后台接口的过滤参数）
   */
  params: {
    type: Object,
    default: () => ({}),
  },
  /**
   * 选择框占位文本
   */
  placeholder: {
    type: String,
    default: '请选择',
  },
  /**
   * 是否可清空选项
   */
  clearable: {
    type: Boolean,
    default: true,
  },
  /**
   * 是否支持搜索过滤
   */
  filterable: {
    type: Boolean,
    default: true,
  },
  /**
   * 是否开启多选模式
   */
  multiple: {
    type: Boolean,
    default: false,
  },
  /**
   * 是否禁用选择框
   */
  disabled: {
    type: Boolean,
    default: false,
  },
  /**
   * 是否启用接口请求（用于级联联动控制，如为 false 则不会发送请求）
   */
  enabled: {
    type: Boolean,
    default: true,
  },
  /**
   * 是否缓存请求到的下拉选项数据（开启后避免重复请求相同的接口数据）
   */
  cache: {
    type: Boolean,
    default: true,
  },
  /**
   * 组件初始化/挂载时，是否立即发起请求获取数据
   */
  immediate: {
    type: Boolean,
    default: true,
  },
});

// 定义组件向外触发的事件
const emit = defineEmits(['update:modelValue', 'change']);

// 将外部传入的 params 转换为计算属性，确保其响应性
const optionParams = computed(() => props.params || {});

// 组装接口请求的相关配置（均为计算属性，跟随 props 变动）
const requestConfig = {
  enabled: computed(() => props.enabled),
  cache: computed(() => props.cache),
  immediate: computed(() => props.immediate),
};

// 引入逻辑复用函数（Composable），获取数据和状态
// options: 格式化后的下拉选项数组 [{ label, value }, ...]
// rawList: 接口返回的未加工原始数据列表
// loading: 接口加载状态
// refresh: 重新请求接口数据的方法
// clearCache: 清理当前配置缓存的方法
const { options, rawList, loading, refresh, clearCache } = useGridOptions(optionParams, requestConfig);

/**
 * 根据选中的 value 匹配并获取原始数据中的完整行数据对象
 * @param {String|Number|Array} value 当前选中的 key/ID
 * @returns {Array} 匹配到的原始数据行数组
 */
function getSelectedRows(value) {
  const values = Array.isArray(value) ? value : [value];
  const selectedValueSet = new Set(values.map((item) => String(item)));
  // 兼顾各种可能的 ID 字段（id / gridId / gridAreaId）
  return rawList.value.filter((item) => selectedValueSet.has(String(item.id || item.gridId || item.gridAreaId)));
}

/**
 * 处理值更新，触发 v-model 的绑定更新
 */
function handleUpdate(value) {
  emit('update:modelValue', value);
}

/**
 * 处理选择改变事件
 * 抛出两项数据：第一个参数为当前选中的 value，第二个参数为当前选中的完整原始数据对象（或对象数组）
 */
function handleChange(value) {
  emit('change', value, props.multiple ? getSelectedRows(value) : getSelectedRows(value)[0]);
}

// 暴露组件方法及属性给父组件（通过 ref 使用）
defineExpose({
  refresh, // 手动刷新接口数据
  clearCache, // 清除对应的缓存
  options, // 下拉选项列表
  rawList, // 接口原始列表
});
</script>
