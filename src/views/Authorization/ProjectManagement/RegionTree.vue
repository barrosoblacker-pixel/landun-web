<script setup lang="ts">
import EpSearch from '~icons/ep/search';
import { useGetRegionTree } from '@/data/administrativeRegion';
import type { TreeNodeData } from 'element-plus';
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';

const [currentNode] = defineModel<TreeNodeData>();

const treeRef = useTemplateRef('treeRef');
const treeData = computed(() => getRegionTreeResult.value?.data);
const { getRegionTreeResult, getRegionTreeLoading, getRegionTree } = useGetRegionTree({
  onSuccess() {
    treeRef.value!.setCurrentKey(treeData.value?.[0].id ?? '');
    currentNode.value = treeData.value?.[0];
  },
});

const filterText = ref('');

function handleFilter(query: string, node: TreeNodeData) {
  return node.name!.includes(query);
}

function handleFilterChange(query: string) {
  treeRef.value!.filter(query);
}

const emit = defineEmits<{
  change: [value: TreeNodeData | undefined];
}>();

watch(currentNode, (value) => {
  emit('change', value);
});

onMounted(() => {
  getRegionTree();
});
</script>

<template>
  <div class="flex flex-col w-full max-w-48 h-full gap-3 p-2 border-r-1 border">
    <el-text size="large">全国行政划分</el-text>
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
              children: 'children',
            }"
            @current-change="currentNode = $event" />
        </template>
      </el-auto-resizer>
    </div>
  </div>
</template>

<style scoped>
:deep(.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content) {
  background-color: var(--el-color-primary-light-8);
}

.rounded-input {
  &:deep(.el-input__wrapper) {
    @apply rounded-15px;
  }
}
</style>
