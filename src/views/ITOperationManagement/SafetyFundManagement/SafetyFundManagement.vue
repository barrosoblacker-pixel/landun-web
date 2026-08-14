<script setup>
import EpSearch from '~icons/ep/search';
import { useGetRegionTree } from '@/data/administrativeRegion';
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';
import SafetyFundManagementList from './component/SafetyFundManagementList.vue';

const [currentNode] = defineModel();

const treeRef = useTemplateRef('treeRef');
// 处理数据，移除所有子节点
const treeData = computed(() => {
  const rawData = getRegionTreeResult.value?.data[0]?.children || [];
  // 复制数据并清除所有children
  return rawData.map((node) => ({ ...node, children: [] }));
});

const { getRegionTreeResult, getRegionTreeLoading, getRegionTree } = useGetRegionTree({
  onSuccess() {
    // 找到“江苏”节点
    const jiangsuNode = treeData.value?.find((node) => node.name === '江苏');
    if (jiangsuNode) {
      treeRef.value.setCurrentKey(jiangsuNode.id);
      currentNode.value = jiangsuNode;
    } else {
      // 如果没找到“江苏”节点，默认选中第一个节点
      treeRef.value.setCurrentKey(treeData.value?.[0].id ?? '');
      currentNode.value = treeData.value?.[0];
    }
  },
});

const filterText = ref('');

function handleFilter(query, node) {
  return node.name.includes(query);
}

function handleFilterChange(query) {
  treeRef.value.filter(query);
}

const emit = defineEmits(['change']);

watch(currentNode, (value) => {
  emit('change', value);
});

onMounted(() => {
  getRegionTree();
});
</script>

<template>
  <div class="h-full flex">
    <div class="flex flex-col w-full w-68 h-full gap-3 p-2 border-r-1 border">
      <el-text class="font-medium text-base">全国行政划分</el-text>
      <el-input class="rounded-input" v-model="filterText" @input="handleFilterChange" clearable placeholder="请输入">
        <template #prefix>
          <EpSearch />
        </template>
      </el-input>
      <div class="w-full h-full" v-loading="getRegionTreeLoading">
        <el-auto-resizer>
          <template #default="{ height }">
            <el-tree-v2
              ref="treeRef"
              highlight-current
              :expandOnClickNode="false"
              checkOnClickNode
              :filter-method="handleFilter"
              :default-expanded-keys="['1']"
              :height="height"
              :data="treeData"
              :props="{
                label: 'name',
                value: 'id',
              }"
              @current-change="currentNode = $event" />
          </template>
        </el-auto-resizer>
      </div>
    </div>
    <SafetyFundManagementList :currentNode="currentNode" />
  </div>
</template>

<style scoped>
:deep(.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content) {
  background-color: var(--el-color-primary-light-8);
}

.rounded-input {
  &:deep(.el-input__wrapper) {
    height: 30px;
    @apply rounded-15px;
  }
}
</style>
