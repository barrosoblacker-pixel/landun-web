<template>
  <div class="overflow-auto">
    <el-tree
      ref="treeRef"
      class="custom-tree"
      node-key="id"
      :highlight-current="true"
      :default-expanded-keys="defaultExpandedKeys"
      :current-node-key="currentNodeKey"
      style="max-width: 600px"
      :data="data"
      :props="defaultProps"
      @node-click="handleNodeClick">
      <template #default="{ node, data }">
        <slot name="default" :node="node" :data="data"> </slot>
      </template>
    </el-tree>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
const props = defineProps({
  // 树数据
  data: {
    type: Array,
    required: true,
  },
  // 自定义属性
  defaultProps: {
    type: Object,
    default: () => ({
      children: 'children',
      label: 'label',
    }),
  },
  //默认选中的节点 传入的是id
  currentNodeKey: {
    type: String, // 兼容字符串/数字类型
    default: null,
  },
  // 默认展开的节点 传入的是id
  defaultExpandedKeys: {
    type: Array,
    default: () => [],
  },
});
const emit = defineEmits(['node-click', 'update:currentNodeKey']);
const treeRef = ref(null);
const data = computed(() => props.data);
const defaultProps = computed(() => props.defaultProps);
const defaultExpandedKeys = computed(() => props.defaultExpandedKeys);
const currentNodeKey = computed(() => props.currentNodeKey);
// const data = [
//   {
//     id: 1,
//     label: '一级 1',
//     number: '20%',
//     type: '0', //父
//     children: [
//       {
//         type: '1', //子
//         id: 2,
//         label: '二级 1-1',
//         number: '20%',
//         children: [
//           {
//             id: 3,
//             label: '三级 1-1-1',
//             number: '20%',
//           },
//           {
//             number: '20%',
//             id: 4,
//             label: '三级 1-1-2',
//           },
//         ],
//       },
//       {
//         number: '20%',
//         id: 5,
//         label: '二级 1-2',
//       },
//     ],
//   },
// ];
// 获取当前选中节点的数据
const getCurrentNodeData = (currentNode) => {
  let nodeData = {};
  const node = treeRef.value.getNode(currentNode);
  nodeData = node?.data || {};
  return nodeData;
};
//设置当前选中的节点
const setCurrentKey = (key) => {
  // 1. 调用el-tree原生方法，强制更新UI选中状态
  if (treeRef.value) {
    treeRef.value.setCurrentKey(key);
  }
  // 2. 通知父组件更新currentNodeKey（双向绑定）
  emit('update:currentNodeKey', key);
};

const handleNodeClick = (node, data, tree) => {
  //抛出点击事件
  emit('node-click', node, data, tree);
};
defineExpose({
  getCurrentNodeData,
  setCurrentKey,
});
</script>

<style lang="scss" scoped>
.custom-tree {
  background-color: transparent;
}
// :deep(.el-tree-node:focus > .el-tree-node__content) {
//   background-color: #ffffff;
// }

// 选中节点样式 字体颜色和背景颜色
:deep(.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content) {
  background-color: #ffffff;
  color: #2289f7;
}

// :deep(.el-tree-node:focus > .el-tree-node__content > span) {
//   color: #2289f7;
// }
</style>
