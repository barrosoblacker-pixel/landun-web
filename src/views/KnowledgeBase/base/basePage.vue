<template>
  <div class="w-full h-full flex flex-col mt-[-7px] position-relative overflow-hidden">
    <!-- <div class="text-[18px] mt-[-7px] position-absolute top-10 left-5">{{ currentLabel }}</div>
    <el-tabs class="w-full customTabs h-full overflow-hidden mt-20px" v-model="activeName">
    <el-tab-pane v-for="pane in tabPanes" :key="pane.name" :label="pane.label" :name="pane.name" class="w-full h-full">
    <el-divider class="divider-full-width" />
    <div class="w-full h-full flex overflow-hidden" v-if="activeName === pane.name"> -->
    <div class="w-full h-full flex overflow-hidden">
      <div class="w-20% min-w-200px max-w-280px border-r">
        <LeftSearch :active-tab="activeName" :bankConfig="bankConfig" @handleNodeClick="handleNodeClick" />
      </div>
      <div class="flex-1 p-10px overflow-hidden">
        <PublicQuestion ref="PublicQuestionRef" :activeName="'COMMON'" :parentFileIdClone="parentFileIdClone" />
      </div>
    </div>
    <!-- </el-tab-pane>
    </el-tabs> -->
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import LeftSearch from './components/leftSearch.vue';
import PublicQuestion from './components/publicQuestion.vue';
const activeName = ref('COMMON');
const PublicQuestionRef = ref(null);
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
  PublicQuestionRef.value?.getListInfo(node);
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
