<template>
  <div style="height: 280px" class="staticsBox h-28 mb-3">
    <!-- 统计 -->
    <div class="staticsBox_left">
      <div class="title">今日待发布</div>
      <div class="chart" ref="todayChart"></div>
      <!-- <div v-else><el-empty :image-size="100" description="暂无数据" /></div> -->
    </div>
    <div class="staticsBox_right">
      <div class="title">
        发布统计
        <div class="btn">
          <el-button size="small" type="primary" :plain="curChartType != 'thirty'" @click="toggleView('thirty')">近30日</el-button>
          <el-button size="small" type="primary" :plain="curChartType != 'year'" @click="toggleView('year')">年</el-button>
          <el-select
            size="small"
            v-show="curChartType == 'year'"
            style="width: 100px; margin: 0 10px"
            v-model="countYear"
            placeholder="请选择"
            @change="updateStaticChart">
            <el-option v-for="item in yearOpts" :key="item.value" :label="item.label" :value="item.value"></el-option>
          </el-select>
        </div>
      </div>
      <div v-if="staticData.length" class="chart" ref="staticChart"></div>
      <div v-else><el-empty :image-size="100" description="暂无数据" /></div>
    </div>
  </div>
</template>
<script setup>
import { ref, onUnmounted, nextTick } from 'vue';
import * as echarts from 'echarts';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { getTodayPublishEduService, getAllPublishEduService } from '@/data/safetyEducation';
const { orgList } = storeToRefs(useSectionStore());
const staticChart = ref(null);
const todayChart = ref(null);
const todayData = ref({});
const staticData = ref([]);
const countYear = ref(null);
let todayChartOpts = {
  tooltip: {
    trigger: 'item',
  },
  legend: {
    // top: '5%',
    // left: 'center',
    icon: 'circle',
    bottom: 'bottom',
  },
  series: [
    {
      name: '今日待发布',
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      label: {
        show: false,
        position: 'center',
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 22,
          //   fontWeight: 'bold',
        },
      },
      labelLine: {
        show: false,
      },
      data: [
        { value: 0, name: '已发布' },
        { value: 0, name: '待发布' },
      ],
      itemStyle: {
        color: function (params) {
          // 自定义颜色数组
          let colorList = ['#53acff', '#3ff09b'];
          return colorList[params.dataIndex];
        },
      },
    },
  ],
};
const staticOption = {
  tooltip: {
    trigger: 'axis',
    confine: true,
    axisPointer: {
      type: 'shadow',
    },
  },
  legend: {},
  grid: {
    left: '3%',
    right: '4%',
    bottom: '20%',
    containLabel: true,
  },
  yAxis: {
    type: 'value',
  },
  xAxis: {
    type: 'category',
    data: [],
  },
  series: [
    {
      name: '待发布',
      type: 'bar',
      stack: '总量',
      data: [],
      itemStyle: {
        color: '#00d98d', // 自定义颜色
      },
    },
    {
      name: '已发布',
      type: 'bar',
      stack: '总量',
      data: [],
      itemStyle: {
        color: '#b3f4dd', // 自定义颜色
      },
    },
  ],
  // dataZoom: [
  //   {
  //     type: 'slider',
  //     start: 0,
  //     end: 33,
  //   },

  //   // {
  //   //   start: 0,
  //   //   end: 33,
  //   // },
  // ],
};
let curChartType = ref('thirty');
const toggleView = async (viewType) => {
  curChartType.value = viewType;
  if (viewType === 'thirty') {
    updateStaticChart();
  } else if (viewType === 'year') {
    countYear.value = getCurrentYear();
    updateStaticChart();
  }
};
const getCurrentYear = () => new Date().getFullYear();
const generateYearsData = () => {
  const MIN_YEAR = 2025;
  const currentYear = getCurrentYear();
  const years = [];

  // 从当前年倒数到 MIN_YEAR（包括）
  for (let year = currentYear; year >= MIN_YEAR; year--) {
    years.push({ value: year, label: `${year}` });
  }

  return years;
};
let allChart = null;
// 更新发布统计
function updateStaticChart() {
  // if (curChartType.value == 'thirty') {
  //   // 近30日显示大量数据视图
  //   staticOption.dataZoom = [
  //     {
  //       type: 'inside',
  //       start: 0,
  //       end: 33,
  //     },
  //     {
  //       start: 0,
  //       end: 33,
  //     },
  //   ];
  // } else {
  //   delete staticOption.dataZoom;
  // }
  let orgIds = orgList.value.map((item) => item.id);
  getAllPublishEduService({ orgIds, nearMonth: curChartType.value == 'thirty', countYear: countYear.value }).then((res) => {
    staticData.value = res.data || [];
    let dateArr = staticData.value.map((item) => item.countDate);
    let pubArr = staticData.value.map((item) => item.published || 0);
    let unPubArr = staticData.value.map((item) => item.unPublished || 0);
    staticOption.xAxis.data = dateArr;
    staticOption.series[0].data = unPubArr;
    staticOption.series[1].data = pubArr;
    nextTick(() => {
      allChart = echarts.init(staticChart.value);
      allChart.setOption(staticOption);
    });
  });
}
let myChart = null;
// 更新今日发布
function updateTodayChart() {
  let orgIds = orgList.value.map((item) => item.id);
  getTodayPublishEduService({ orgIds }).then((res) => {
    todayData.value = res?.data || {};
    todayChartOpts.series[0].data = [
      {
        value: todayData.value?.published || 0,
        name: '已发布',
      },
      {
        value: todayData.value?.unPublished || 0,
        name: '未发布',
      },
    ];
    nextTick(() => {
      myChart = echarts.init(todayChart.value);
      myChart.setOption(todayChartOpts);
    });
  });
}
const yearOpts = ref([]);
function initComponentData() {
  yearOpts.value = generateYearsData(4);
  updateTodayChart();
  updateStaticChart();
  // 监听窗口 resize 事件
  window.addEventListener('resize', handleResize);
}
// resize 处理函数
function handleResize() {
  if (allChart) {
    allChart.resize({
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
  if (todayChart.value) {
    const myChart = echarts.getInstanceByDom(todayChart.value);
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
    width: 30%;
    border-radius: 10px;
    border: 1px solid #dfdfdf;
    padding: 10px;
    display: flex;
    flex-direction: column;
    .title {
      font-size: 14px;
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
