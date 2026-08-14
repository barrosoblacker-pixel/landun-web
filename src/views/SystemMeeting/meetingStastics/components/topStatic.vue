<template>
  <div class="staticsBox mb-3">
    <!-- 统计 -->
    <div class="staticsBox_left">
      <div class="title">
        会议统计
        <div class="btn">
          <el-date-picker
            @change="updateStaticChart"
            v-model="staticRange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :type="'daterange'"
            size="small"
            :clearable="false"
            style="width: 240px" />
        </div>
      </div>
      <div v-if="staticData.length" class="chart" ref="staticChart"></div>
      <div v-else><el-empty :image-size="100" :description="description" /></div>
    </div>
    <div class="staticsBox_right">
      <div class="title">
        会议类型占比
        <div class="btn">
          <el-date-picker
            @change="updateProportionChart"
            v-model="proportionRange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :type="'daterange'"
            size="small"
            :clearable="false"
            style="width: 240px" />
        </div>
      </div>
      <div v-if="proportionData?.length" class="chart" ref="proportionChart"></div>
      <div v-else><el-empty :image-size="100" :description="description" /></div>
    </div>
  </div>
</template>
<script setup>
import { ref, onUnmounted, nextTick } from 'vue';
import * as echarts from 'echarts';
import dayjs from 'dayjs';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { getDefaultTime, createProportionData, createStaticsData } from '../../tool.js';
import { getMeetingBarChartService, getMeetingPieChartService } from '@/data/systemMeeting/index.js';
const { projectId, sectionId, supervisionId } = storeToRefs(useSectionStore());
let { userIdentity } = storeToRefs(useUserStore());
const staticRange = ref(getDefaultTime());
const proportionRange = ref(getDefaultTime());
const staticChart = ref(null);
const proportionChart = ref(null);
let description = ref('');
const staticData = ref([]);
let staChart = null;
// 更新会议统计图
function updateStaticChart() {
  let params = {};
  if (userIdentity.value.type == 'CONSTRUCTION_COMPANY') {
    params = { projectId: userIdentity.value.projectId || null, orgId: userIdentity.value.orgId || null };
  } else {
    // 除施工外其他身份根据下拉选择标段查询统计数据
    params = { projectId: projectId.value || null, orgId: sectionId.value || null, supervisionId: supervisionId.value || null };
  }
  if (!params.orgId) {
    staticData.value = [];
    return;
  }

  let startTime = dayjs(staticRange.value[0]).valueOf();
  let endTime = dayjs(staticRange.value[1]).valueOf();
  getMeetingBarChartService({ startTime, endTime, ...params }).then((res) => {
    let chartOpts = createStaticsData(res?.data || []);
    staticData.value = res.data || [];
    if (staticData.value.length) {
      nextTick(() => {
        staChart = echarts.init(staticChart.value);
        staChart.setOption(chartOpts);
      });
    }
  });
}
let myChart = null;
// 更新会议占比图
const proportionData = ref([]);
function updateProportionChart() {
  let params = {};
  if (userIdentity.value.type == 'CONSTRUCTION_COMPANY') {
    params = { projectId: userIdentity.value.projectId || null, orgId: userIdentity.value.orgId || null };
  } else {
    // 除施工外其他身份根据下拉选择标段查询统计数据
    params = { projectId: projectId.value || null, orgId: sectionId.value || null, supervisionId: supervisionId.value || null };
  }
  if (!params.orgId) {
    staticData.value = [];
    return;
  }
  let startTime = dayjs(proportionRange.value[0]).valueOf();
  let endTime = dayjs(proportionRange.value[1]).valueOf();
  getMeetingPieChartService({
    startTime,
    endTime,
    ...params,
  }).then((res) => {
    proportionData.value = res?.data || [];
    let chartOpts = createProportionData(res?.data || []);
    if (proportionData.value.length) {
      nextTick(() => {
        myChart = echarts.init(proportionChart.value);
        myChart.setOption(chartOpts);
      });
    }
  });
}
function initComponentData() {
  description.value = userIdentity.value.type == 'CONSTRUCTION_COMPANY' ? '暂无数据' : sectionId.value ? '暂无数据' : '请选择标段';
  updateStaticChart();
  updateProportionChart();
  // 监听窗口 resize 事件
  window.addEventListener('resize', handleResize);
}
// resize 处理函数
function handleResize() {
  if (staChart) {
    staChart.resize({
      // 可选：动画过渡
      animation: {
        duration: 300,
      },
    });
  }
  if (myChart) {
    myChart.resize({
      // 可选：动画过渡
      animation: {
        duration: 300,
      },
    });
  }
}
onUnmounted(() => {
  if (staticChart.value) {
    const myChart = echarts.getInstanceByDom(staticChart.value);
    if (myChart) {
      myChart.dispose();
    }
  }
  if (proportionChart.value) {
    const myChart = echarts.getInstanceByDom(proportionChart.value);
    if (myChart) {
      myChart.dispose();
    }
  }
  window.removeEventListener('resize', handleResize);
});
defineExpose({
  initComponentData,
});
</script>
<style scoped lang="scss">
.staticsBox {
  width: 100%;
  height: 100%;
  display: flex;
  gap: 10px;
  &_left {
    width: 55%;
    border-radius: 10px;
    border: 1px solid #dfdfdf;
    padding: 10px;
    display: flex;
    flex-direction: column;
    .title {
      font-size: 14px;
      display: flex;
      justify-content: space-between;
    }
    .chart {
      flex: 1;
    }
  }
  &_right {
    border-radius: 10px;
    padding: 10px;
    flex: 1;
    border: 1px solid #dfdfdf;
    display: flex;
    flex-direction: column;
    .title {
      font-size: 14px;
      display: flex;
      justify-content: space-between;
    }
    .chart {
      flex: 1;
    }
  }
}
</style>
