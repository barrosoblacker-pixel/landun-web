<template>
  <div v-if="projectId" class="w-full h-full flex flex-col px-20px gap-10px" v-loading="loading">
    <div class="w-full flex items-center justify-between gap-10px">
      <div class="h-[370px] w-[28%] bg-[#ffffff] rounded-20px p-10px">
        <degreeDetail :raw-data="parentData" group-by="status" value-key="num" title="事项程度" />
      </div>
      <div class="h-[370px] w-[75%] bg-[#ffffff] rounded-20px p-10px">
        <columnarDeta :chart-data="columnarDetaList" chartTitle="事项统计"></columnarDeta>
      </div>
    </div>
    <div class="w-full h-100px bg-[#ffffff] rounded-20px p-20px flex items-center justify-between gap-20px">
      <div class="flex flex-col gap-4px">
        <div class="flex items-center">
          <div>关联度：</div>
          <el-radio-group v-model="oneself" @change="searchWarnItemsListFunc">
            <el-radio value="1" size="large">全部</el-radio>
            <el-radio value="2" size="large">本人相关</el-radio>
          </el-radio-group>
        </div>
        <div class="flex items-center">
          <div>模块：</div>
          <el-checkbox-group v-model="moduleIds" @change="searchWarnItemsListFunc">
            <el-checkbox v-for="item in moduleList" :label="item.name" :value="item.date" :key="item.date"
              >{{ item.name }} ({{ item.num }})</el-checkbox
            >
          </el-checkbox-group>
        </div>
      </div>
    </div>
    <div class="w-full flex-1 flex items-center justify-between gap-10px h-[calc(100vh-800px)]">
      <div class="w-full h-full bg-[#ffffff] rounded-20px p-10px flex flex-col">
        <HeadText title="紧急且重要" :num="getListNum(0)" />
        <div style="overflow: hidden" class="flex-1 h-0 flex flex-col">
          <MattersRollingDeta :data-list="dataList[0]?.statistics" :key="0" />
        </div>
      </div>
      <div class="w-full h-full bg-[#ffffff] rounded-20px p-10px flex flex-col">
        <HeadText title="重要但不紧急" :num="getListNum(1)" />
        <div style="overflow: hidden" class="flex-1 h-0 flex flex-col">
          <MattersRollingDeta :data-list="dataList[1]?.statistics" :key="1" />
        </div>
      </div>
      <div class="w-full h-full bg-[#ffffff] rounded-20px p-10px flex flex-col">
        <HeadText title="紧急但不重要" :num="getListNum(2)" />
        <div style="overflow: hidden" class="flex-1 h-0 flex flex-col">
          <MattersRollingDeta :data-list="dataList[2]?.statistics" :key="2" />
        </div>
      </div>
      <div class="w-full h-full bg-[#ffffff] rounded-20px p-10px flex flex-col">
        <HeadText title="既不紧急也不重要" :num="getListNum(3)" />
        <div style="overflow: hidden" class="flex-1 h-0 flex flex-col">
          <MattersRollingDeta :data-list="dataList[3]?.statistics" :key="3" />
        </div>
      </div>
    </div>
  </div>
  <div v-else class="w-full h-full flex flex-col px-20px gap-10px bg-[#ffffff]">
    <!-- 暂无项目数据 -->
    <el-empty description="暂无项目数据" />
  </div>
</template>

<script setup>
import { useSectionStore } from '@/store/sectionStore';
import {
  statisticsWarnUrgency,
  statisticsWarnUrgencyProject,
  statisticsWarnItems,
  statisticsWorkTable,
  searchWarnItemsList,
} from '@/data/reminder/index';
import MattersRollingDeta from './components/MattersRollingDeta.vue';
import HeadText from './components/HeadText.vue';
import columnarDeta from './components/columnarDeta.vue';
import degreeDetail from './components/degreeDeta.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { ref, onMounted, watch } from 'vue';
const { userIdentity } = storeToRefs(useUserStore());
const { orgList, projectId, sectionId } = storeToRefs(useSectionStore());
const oneself = ref('1');
const loading = ref(false);
const moduleIds = ref([]);
const moduleList = ref([]);
const parentData = ref([]);
const columnarDetaList = ref([]);
const dataList = ref([]);
// 封装计算列表数量的函数
const getListNum = (index) => {
  // 1. 获取列表，空值兜底为空数组
  const list = dataList.value[index]?.statistics || [];
  // 2. 计算长度，确保结果不小于0
  return Math.max(list.length, 0);
};
// 提醒事项-事项程度统计。饼图
const warnUrgencyFunc = async () => {
  const res = await statisticsWarnUrgency(orgList.value.map((item) => item.id));
  parentData.value = res.data;
};
// 提醒事项-事项程度统计。柱状图 监管单位调用这个接口
const warnUrgencyColumnarFunc = async () => {
  const res = await statisticsWarnItems(orgList.value.map((item) => item.id));
  columnarDetaList.value = res.data;
};
// 提醒事项-事项程度统计。柱状图项目 项目管理调用这个
const warnUrgencyColumnarProjectFunc = async () => {
  const res = await statisticsWarnUrgencyProject(orgList.value.map((item) => item.id));
  columnarDetaList.value = res.data;
};
// 模块
const workTableFunc = async () => {
  const res = await statisticsWorkTable(orgList.value.map((item) => item.id));
  moduleList.value = res.data;
  moduleIds.value = moduleList.value.map((item) => item.date);
};
// 提醒事项-列表
const searchWarnItemsListFunc = async () => {
  dataList.value = [];
  const res = await searchWarnItemsList({
    orgIds: orgList.value.map((item) => item.id),
    moduleIds: moduleIds.value,
    identityId: oneself.value == '2' ? userIdentity.value?.id : '',
  });
  dataList.value = res.data;
};

onMounted(async () => {
  if (projectId.value) {
    loading.value = true;
    await workTableFunc();
    await warnUrgencyFunc();
    await searchWarnItemsListFunc();
    if (!sectionId.value) {
      warnUrgencyColumnarProjectFunc();
    } else {
      warnUrgencyColumnarFunc();
    }
    loading.value = false;
  }
});
watch(
  () => orgList.value,
  async () => {
    loading.value = true;
    await warnUrgencyFunc();
    await workTableFunc();
    await searchWarnItemsListFunc();

    if (!sectionId.value) {
      // 选选择到项目时按标段统计
      warnUrgencyColumnarProjectFunc();
    } else {
      warnUrgencyColumnarFunc();
    }
    loading.value = false;
  },
  { deep: true }
);
</script>

<style lang="scss" scoped></style>
