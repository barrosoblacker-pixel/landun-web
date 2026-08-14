<template>
  <div class="staticsInfo">
    <!-- 统计分析 -->
    <div class="staticsBox">
      <div class="staticsBox_card">
        <div class="cardRow">异常登录次数</div>
        <div class="num">{{ staticsInfo.loginAbnormalCount || 0 }}</div>
      </div>
      <div class="staticsBox_card">
        <div class="cardRow">累计参与项目</div>
        <div class="num">{{ staticsInfo.projectCount || 0 }}</div>
      </div>
      <div class="staticsBox_card">
        <div class="cardRow">历史认证身份</div>
        <div class="num">{{ staticsInfo.identityCount || 0 }}</div>
      </div>
    </div>
    <div class="chartBox">
      <div class="chartBox_left">
        <div class="title">近30日系统访问趋势</div>
        <div class="chartContent" ref="chartRef"></div>
      </div>
      <div class="chartBox_right">
        <div class="title">登录地区</div>
        <div class="areaBox" ref="areaBoxRef" v-if="staticsInfo?.abnormalLoginArea?.length"></div>
        <div v-else><el-empty description="暂无数据" /></div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, onUnmounted, nextTick } from 'vue';
import * as echarts from 'echarts';
import { getColorObj } from '../areaColorPicker';
import { getPersonalAccountStaticsService } from '@/data/accountManage/accountManage';
const props = defineProps({
  accountId: {
    type: String,
    default: null,
  },
});
const chartRef = ref();
const areaBoxRef = ref();
const chartOpts = ref({
  // title: {
  //   text: '近30日系统访问趋势',
  //   textStyle: {
  //     fontSize: 14,
  //     fontWeight: 500,
  //     color: 'black',
  //   },
  // },
  tooltip: {
    trigger: 'axis',
    formatter: function (params) {
      return '访问次数' + params[0].data;
    },
    confine: true,
    axisPointer: {
      type: 'cross',
      crossStyle: {
        color: '#999',
      },
    },
  },
  xAxis: {
    type: 'category',
    data: [''],
  },
  yAxis: {
    type: 'value',
  },
  series: [
    {
      data: [0],
      type: 'line',
      smooth: true,
      itemStyle: {
        // 设置节点
        color: '#ff27f7',
      },
      lineStyle: {
        // 设置曲线样式，
        color: '#ff27f7', // 曲线颜色设
      },
    },
  ],
});
// 系统近30日访问数据
let thirtyDayLoginCount = ref([]);

const loginArea = ref([]);
const staticsInfo = ref({});
let areaData = ref([]);
// 登录地区图标配置项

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
let myChart = null;
function getPageData() {
  getPersonalAccountStaticsService({ id: props.accountId }).then((res) => {
    staticsInfo.value = res.data || {};
    thirtyDayLoginCount.value = res?.data?.thirtyDayLoginCount || [];
    let countArr = thirtyDayLoginCount.value.map((item) => item.loginCount);
    let dateArr = thirtyDayLoginCount.value.map((item) => item.loginDate);
    // 访问纪录数据构建
    chartOpts.value.xAxis.data = dateArr; //日期
    chartOpts.value.series[0].data = countArr; //登录次数
    myChart = echarts.init(chartRef.value);
    loginArea.value = res.data.abnormalLoginArea || [];
    myChart.setOption(chartOpts.value);
    // 登录地区统计
    createAreaChartData();
  });
}
let areaChart = null;
// 构建地区chart数据
function createAreaChartData() {
  let arr = [];
  // 按地区去重
  let resArr = groupByCityAndSumLoginCount(loginArea.value);
  for (let index = 0; index < resArr.length; index++) {
    const item = resArr[index];
    let colorObj = getColorObj();
    arr.push({
      name: item.location.split('|').at(-1),
      symbolSize: item.loginCount == 1 ? 50 : item.loginCount > 50 ? 150 : 48 + item.loginCount * 2, //每多一次尺寸多2,最大为160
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
  // 监听窗口 resize 事件
  window.addEventListener('resize', handleResize);
  nextTick(() => {
    areaChart = echarts.init(areaBoxRef.value);
    areaChart.setOption(areaOpts.value);
  });
}
/**
 * 根据 location 中的“市”对登录记录进行分组，并累计 loginCount
 * @param {Array} loginRecords - 登录记录数组
 * @returns {Array} 分组并累加后的结果数组
 */
function groupByCityAndSumLoginCount(loginRecords) {
  // 用于存储按城市聚合的结果
  const cityMap = new Map();

  loginRecords.forEach((record) => {
    // 从 location 提取省份和城市信息（前三个部分：中国|省|市）
    const locationParts = record.location.split('|');
    const cityLocation = locationParts.slice(0, 3).join('|'); // 例如："中国|江苏省|无锡市"

    if (cityMap.has(cityLocation)) {
      // 如果城市已存在，累加 loginCount
      cityMap.get(cityLocation).loginCount += record.loginCount;
    } else {
      // 否则创建新条目，去除运营商信息
      cityMap.set(cityLocation, {
        loginCount: record.loginCount,
        loginDate: record.loginDate, // 虽然为 null，保持字段一致
        location: cityLocation,
      });
    }
  });

  // 将 Map 转为数组并返回
  return Array.from(cityMap.values());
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
}
// 页面数据重置
function resetPageData() {
  staticsInfo.value = {};
  thirtyDayLoginCount.value = [];
}

onUnmounted(() => {
  if (areaBoxRef.value) {
    const myChart = echarts.getInstanceByDom(areaBoxRef.value);
    if (myChart) {
      myChart.dispose();
    }
  }
  if (chartRef.value) {
    const myChart = echarts.getInstanceByDom(chartRef.value);
    if (myChart) {
      myChart.dispose();
    }
  }
  window.removeEventListener('resize', handleResize);
});
defineExpose({
  getPageData,
  resetPageData,
});
</script>
<style scoped lang="scss">
.staticsInfo {
  .staticsBox {
    display: flex;
    gap: 20px;
    margin-bottom: 10px;
    &_card {
      box-sizing: border-box;
      flex: 1;
      height: 80px;
      background-color: #f9f9f9;
      border-radius: 10px;
      padding: 14px;
      .num {
        // color: #1890ff;
        font-size: 24px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }
  }
  .chartBox {
    display: flex;
    gap: 15px;
    &_left {
      .title {
        font-size: 14px;
      }
      height: 50vh;
      width: 65%;
      border: 1px solid #cacaca;
      border-radius: 6px;
      box-sizing: border-box;
      padding: 14px;
      .chartContent {
        width: 100%;
        height: 100%;
      }
    }
    &_right {
      height: 50vh;
      // width: 35%;
      flex: 1;
      border: 1px solid #cacaca;
      border-radius: 6px;
      box-sizing: border-box;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      .title {
        font-size: 14px;
      }
      .areaBox {
        flex: 1;
      }
    }
  }
}
</style>
