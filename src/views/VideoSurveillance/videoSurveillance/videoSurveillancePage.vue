<template>
  <div class="w-full h-full flex flex-col mt-[-7px] position-relative overflow-hidden">
    <!-- <div class="text-[18px] mt-[-7px] position-absolute top-10 left-5">{{ currentLabel }}</div>
    <el-tabs class="w-full customTabs h-full overflow-hidden mt-20px" v-model="activeName">
    <el-tab-pane v-for="pane in tabPanes" :key="pane.name" :label="pane.label" :name="pane.name" class="w-full h-full">
    <el-divider class="divider-full-width" />
    <div class="w-full h-full flex overflow-hidden" v-if="activeName === pane.name"> -->
    <div class="w-full h-full flex overflow-hidden">
      <div class="left-panel border-r" :class="{ collapsed: isLeftCollapsed }">
        <LeftSearch
          ref="LeftSearchRef"
          :active-tab="activeName"
          :bankConfig="bankConfig"
          @handleCameraClick="handleCameraClick"
          @handleNodeClick="handleNodeClick"
          @clearTableDataFun="clearTableDataFun"
          @collapse-change="handleCollapseChange" />
      </div>
      <div class="flex-1 p-10px overflow-hidden">
        <TableContent ref="TableContentRef" :activeName="'COMMON'" :parentFileIdClone="parentFileIdClone" @resetCurrentKey="resetCurrentKey" />
      </div>
    </div>
    <!-- </el-tab-pane>
    </el-tabs> -->
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import LeftSearch from './components/leftSearch.vue';
import TableContent from './components/tableContent.vue';
const activeName = ref('COMMON');
const LeftSearchRef = ref(null);
const TableContentRef = ref(null);
const isLeftCollapsed = ref(false);
const tabPanes = [
  {
    label: '',
    value: 'COMMON',
    showAction: false,
    show: true,
    id: 1,
  },
];
const parentFileIdClone = ref('');
// const currentLabel = computed(() => {
//   const config = bankConfig.value.find((item) => item.value === activeName.value);
//   return config?.label || '';
// });
const bankConfig = ref([]);
function initBankConfig() {
  bankConfig.value = tabPanes;
}

// 获取列表数据
const handleNodeClick = async (node) => {
  TableContentRef.value?.getListInfo(node);
};

const handleCameraClick = async (node) => {
  TableContentRef.value?.handleCameraClick(node);
};

const handleCollapseChange = (collapsed) => {
  isLeftCollapsed.value = collapsed;
};

const clearTableDataFun = async () => {
  TableContentRef.value?.clearTableDataFun();
};

const resetCurrentKey = async (key) => {
  LeftSearchRef.value?.resetCurrentKey(key);
};

onMounted(() => {
  initBankConfig();
});
</script>

<style lang="scss" scoped>
.left-panel {
  width: 20%;
  min-width: 200px;
  max-width: 280px;
  transition:
    width 0.25s ease,
    min-width 0.25s ease,
    max-width 0.25s ease;
  will-change: width;
  overflow: visible;

  &.collapsed {
    width: 1px;
    min-width: 1px;
    max-width: 1px;
  }
}

.divider-full-width {
  margin: 0 -10px;
  position: relative;
  left: -10px;
  width: calc(100% + 40px);
}
</style>
