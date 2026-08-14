<template>
  <div class="w-full h-full flex flex-col mt-[-7px] position-relative overflow-hidden">
    <div class="text-[18px] mt-[-7px] position-absolute top-10 left-5">{{ currentLabel }}</div>
    <el-tabs class="w-full customTabs h-full overflow-hidden mt-20px" v-model="activeName">
      <el-tab-pane v-for="pane in tabPanes" :key="pane.name" :label="pane.label" :name="pane.name" class="w-full h-full">
        <el-divider class="divider-full-width" />
        <div class="w-full h-full flex overflow-hidden" v-if="activeName === pane.name">
          <div class="w-20% h-full min-w-200px max-w-280px border-r">
            <LeftSearch
              ref="leftSearchRef"
              class="h-[100%]"
              :active-tab="activeName"
              :bankConfig="bankConfig"
              @update:treeData="handleTreeDataUpdate"
              @handleNodeClick="handleNodeClick" />
          </div>
          <div class="flex-1 p-10px overflow-hidden">
            <PublicQuestion
              ref="PublicQuestionRef"
              :activeName="pane.name"
              :treeDataMove="treeDataMove"
              :parentFileIdClone="parentFileIdClone"
              @newSearchTree="handleNewSearchTree"
              :bankConfig="bankConfig" />
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import LeftSearch from './components/leftSearch.vue';
import PublicQuestion from './components/publicQuestion.vue';
import { getBankTab } from './constants.js';
const activeName = ref('COMMON');
const PublicQuestionRef = ref(null);
const tabPanes = computed(() => {
  return bankConfig.value.map((item) => ({
    name: item.value,
    label: item.label,
    show: item.show,
    showAction: item.showAction,
  }));
});
const parentFileIdClone = ref('');
const currentLabel = computed(() => {
  const config = bankConfig.value.find((item) => item.value === activeName.value);
  return config?.label || '';
});
const bankConfig = ref([]);
function initBankConfig() {
  bankConfig.value = getBankTab(true, { isSG: true, isJL: true, isJS: true, isJG: true });
}

const treeDataMove = ref([]);
const handleTreeDataUpdate = (treeData) => {
  treeDataMove.value = JSON.parse(JSON.stringify(treeData));
};
// 获取列表数据
const handleNodeClick = async (node, bankIds, paramsSearch) => {
  PublicQuestionRef.value?.[0]?.getListInfo(node, bankIds, paramsSearch);
};

const leftSearchRef = ref(null);
// 处理新的搜索树
const handleNewSearchTree = (paramsSearch) => {
  if (activeName.value === 'COMMON') {
    leftSearchRef.value?.[0]?.getQuestionDirectory(paramsSearch);
  } else if (activeName.value === 'PROJECT') {
    leftSearchRef.value?.[0]?.treeProjecRefFunc(paramsSearch);
  } else if (activeName.value === 'SECTION') {
    leftSearchRef.value?.[0]?.LeftOrgidCardRefFunc(paramsSearch);
  } else if (activeName.value === 'UNIT') {
    leftSearchRef.value?.[0]?.LeftSupervisionCardRefFunc(paramsSearch);
  } else if (activeName.value === 'PERSONAL') {
    leftSearchRef.value?.[0]?.LeftPersonalCardRefFunc(paramsSearch);
  }
};

onMounted(() => {
  initBankConfig();
});
</script>

<style lang="scss" scoped>
.divider-full-width {
  margin: 0 -10px;
  position: relative;
  left: -10px;
  width: calc(100% + 40px);
}
</style>
