<template>
  <div class="chartBox">
    <div class="chartBox_item">
      <div class="title">设备流转地区</div>
      <div v-if="transferArea.length" class="chart" ref="areaBoxRef"></div>
      <div v-else><el-empty :image-size="100" description="暂无数据" /></div>
    </div>
    <div class="chartBox_item">
      <div class="title">经历项目类型</div>
      <div v-if="Object.keys(deviceProjectData).length" class="chart" ref="projectChart"></div>
      <div v-else><el-empty :image-size="100" description="暂无数据" /></div>
    </div>

    <div class="chartBox_item">
      <div class="title">设备维保趋势</div>
      <div style="margin-top: -30px" v-if="maintenanceData.length" class="chart" ref="maintenanceChart"></div>
      <div v-else><el-empty :image-size="100" description="暂无数据" /></div>
    </div>
  </div>
</template>
<script setup>
import { ref, onUnmounted, nextTick } from 'vue';
import * as echarts from 'echarts';
import 'echarts-wordcloud';
import { getColorObj } from '@/views/UserManage/AccountManage/areaColorPicker';
import { getWorkHistoryService, getMaintainStatisticsService, getArchivesWorkProjectService } from '@/data/ManMachineManage/deviceManage';
defineProps({
  deviceId: {
    type: String,
    default: null,
  },
});
const projectChart = ref(null);
// 设备维保趋势
const maintenanceChart = ref(null);
const areaBoxRef = ref(null);
const maintenanceOpts = ref({
  tooltip: {
    trigger: 'axis',
    confine: true,
    formatter: function (params) {
      // return '维保次数' + params[0].data;
      return createMaintenanceChartLabelByDate(params[0].axisValue);
    },
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: [],
  },
  yAxis: {
    type: 'value',
    boundaryGap: [0, '100%'],
    splitLine: {
      show: true, // 显示分割线
      lineStyle: {
        type: 'dashed', // 设置为虚线
        color: '#e8e8e8', // 颜色
        width: 1, // 宽度
        opacity: 0.5, // 不透明度
      },
    },
  },

  series: [
    {
      type: 'line',
      symbol: 'none',
      sampling: 'lttb',
      itemStyle: {
        color: '#6e33ff',
      },

      data: [],
    },
  ],
});
const transferArea = ref([]);
const staticsInfo = ref({});
let areaData = ref([]);
// 图标配置项
const areaOpts = ref({
  series: [
    {
      type: 'graph',
      layout: 'force',
      force: {
        repulsion: 90,
        edgeLength: 20,
      },
      symbolSize: 40,
      label: {
        show: true,
        fontWeight: 'bold',
        color: '#fff',
      },
      data: areaData.value,
    },
  ],
});
// 经历项目类型
const projectChartOpts = ref({
  tooltip: {
    trigger: 'item',
  },
  legend: {
    orient: 'vertical',
    left: 'left',
  },
  series: [
    {
      name: '经历项目类型',
      type: 'pie',
      radius: '50%',
      data: [],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)',
        },
      },
    },
  ],
});
// 历史工作地区
function getWorkHistoryArea() {
  getWorkHistoryService({ code: deviceCode.value }).then((res) => {
    // 设备流转地区
    transferArea.value = res.data || [];
    createAreaChartData();
  });
}
let myChart2 = null;
// 经历项目
let deviceProjectData = ref({});
function getWorkProject() {
  getArchivesWorkProjectService({ code: deviceCode.value }).then((res) => {
    deviceProjectData.value = res.data || {};
    let arr = [];
    for (const key in deviceProjectData.value) {
      arr.push({ value: deviceProjectData.value[key], name: key });
    }
    projectChartOpts.value.series[0].data = arr;
    if (Object.keys(deviceProjectData.value).length) {
      nextTick(() => {
        myChart2 = echarts.init(projectChart.value);
        myChart2.setOption(projectChartOpts.value);
      });
    }
  });
}
// 维保统计趋势
let myChart = null;
let maintenanceData = ref([]);
function getMaintenanceStatics() {
  getMaintainStatisticsService({ code: deviceCode.value }).then((res) => {
    maintenanceData.value = res.data || [];
    let xData = maintenanceData.value.map((item) => item.date);
    let yData = maintenanceData.value.map((item) => item.totalNum);
    if (maintenanceData.value.length > 15) {
      //数据超过15条显示数据伸缩
      maintenanceOpts.value.dataZoom = [
        {
          type: 'inside',
          start: 0,
          end: 10,
        },
        {
          start: 0,
          end: 10,
        },
      ];
    }
    maintenanceOpts.value.xAxis.data = xData;
    maintenanceOpts.value.series[0].data = yData;
    if (maintenanceData.value.length) {
      nextTick(() => {
        myChart = echarts.init(maintenanceChart.value);
        myChart.setOption(maintenanceOpts.value);
      });
    }
  });
}
// 构建维保统计提示
function createMaintenanceChartLabelByDate(date) {
  let res = maintenanceData.value.find((item) => item.date == date) || {};
  let { dayNum, weekNum, monthNum } = res;

  return `<div >
                 日保：${dayNum || 0}
                    </div>
                    <div >
                 周保：${weekNum || 0}
                    </div>
                     <div >
                 月保：${monthNum || 0}
                    </div>
                    `;
}
let deviceCode = ref(null);
function initComponentData(code) {
  deviceCode.value = code;
  getWorkHistoryArea();
  getWorkProject();
  getMaintenanceStatics();
  // 监听窗口 resize 事件
  window.addEventListener('resize', handleResize);
}
let areaChart = null;
// 构建地区chart数据
function createAreaChartData() {
  let arr = [];
  for (let index = 0; index < transferArea.value.length; index++) {
    const item = transferArea.value[index];
    let colorObj = getColorObj();
    arr.push({
      name: item,
      symbolSize: 50, //尺寸
      label: {
        show: true,
        // fontWeight: 'bold',
        color: colorObj.color,
      },
      itemStyle: {
        borderColor: colorObj.color,
        color: colorObj.fillColor,
      },
    });
  }
  areaOpts.value.series[0].data = [...arr];
  if (transferArea.value.length) {
    nextTick(() => {
      areaChart = echarts.init(areaBoxRef.value);
      areaChart.setOption(areaOpts.value);
    });
  }
}
// resize 处理函数
function handleResize() {
  if (areaChart) {
    areaChart.resize({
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
  if (myChart2) {
    myChart2.resize({
      // 可选：动画过渡
      animation: {
        duration: 300,
      },
    });
  }
}
// 页面数据重置
function resetPageData() {
  staticsInfo.value = {};
}
onUnmounted(() => {
  if (maintenanceChart.value) {
    const myChart = echarts.getInstanceByDom(maintenanceChart.value);
    if (myChart) {
      myChart.dispose();
    }
  }
  if (projectChart.value) {
    const myChart = echarts.getInstanceByDom(projectChart.value);
    if (myChart) {
      myChart.dispose();
    }
  }
  if (areaBoxRef.value) {
    const myChart = echarts.getInstanceByDom(areaBoxRef.value);
    if (myChart) {
      myChart.dispose();
    }
  }
  window.removeEventListener('resize', handleResize);
});
defineExpose({
  initComponentData,
  resetPageData,
});
</script>
<style scoped lang="scss">
.chartBox {
  display: flex;
  gap: 15px;
  height: 100%;
  &_item {
    display: flex;
    flex-direction: column;
    .title {
      font-size: 14px;
    }
    flex: 1;
    height: 100%;
    border: 1px solid #cacaca;
    border-radius: 6px;
    box-sizing: border-box;
    padding: 14px;
    .chart {
      flex: 1;
    }
  }
}
</style>
