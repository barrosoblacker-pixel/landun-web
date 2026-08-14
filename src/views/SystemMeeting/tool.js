import { meetingConfigOpts } from './constants';
/**
 * 获取默认时间范围：最近30天
 * 返回格式为时间的数组 [开始时间, 结束时间]
 */
export function getDefaultTime() {
  const endDate = new Date(); // 今天
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 30); // 30天前

  return [formatDate(startDate), formatDate(endDate)];
}
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // 月份从0开始
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
//   构建统计图配置
function createChartOpts(type, configObj) {
  if (type == 'statics') {
    return createStaticOpt(configObj);
  } else {
    return createProportionOpt(configObj);
  }
}
// 会议统计chart
function createStaticOpt(configObj) {
  let obj = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      confine: true,
    },
    legend: {
      icon: 'circle',
      bottom: '0px',
      
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '12%',
      containLabel: true,
    },
    yAxis: {
      type: 'value',
    },
    xAxis: {
      type: 'category',
      data: configObj.xAxisData || [],
      interval: 7 * 24 * 60 * 60 * 1000, // 每 7 天一个刻度
    },
    series: configObj.series,
    dataZoom: [
      {
        type: 'slider',
        start: 0,
        end: 33,
      },

      // {
      //   start: 0,
      //   end: 33,
      // },
    ],
  };
  if (configObj.xAxisData.length > 31) {
    obj.dataZoom = [
      {
        type: 'slider',
        start: 0,
        end: 33,
        bottom: 5, 
        height:20,
      },
    ];
  } else {
    delete obj.dataZoom;
  }
  return obj;
}
// 会议占比
function createProportionOpt(configObj) {
  return {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      // top: '5%',
      // left: 'center',
      icon: 'circle',
      bottom: 'bottom',
      padding: [-20, 30],
    },

    series: [
      {
        name: '会议类型占比',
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
            fontSize: 18,
            //   fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: configObj.data,
        itemStyle: {
          color: function (params) {
            // 自定义颜色数组
            let colorList = ['#ff769f', '#9975ff', '#5b7fff', '#ff9081', '#ff64f2', '#64d7ff', '#ffc46a', '#d6deea'];
            return colorList[params.dataIndex];
          },
        },
      },
    ],
  };
}
//构建会议统计图表数据
export function createStaticsData(data) {
  let obj = transformDataForStackedChart(data);
  return createChartOpts('statics', obj);
}
//构建会议占比图表数据
export function createProportionData(data) {
  let series = [];
  meetingConfigOpts.forEach((item, index) => {
    let res = data.find((i) => i.name == item.title);
    item.pieConfig.value = res?.num;
    series[index] = item.pieConfig;
  });
  return createChartOpts('Proportion', { data: series });
}
// 柱状图数据转换
function transformDataForStackedChart(rawData) {
  const dates = [];
  const seriesMap = {}; // 用于按 name 分组
  rawData?.forEach((item) => {
    dates.push(item.date);

    item.statistics.forEach((stat) => {
      if (!seriesMap[stat.name]) {
        seriesMap[stat.name] = [];
      }
      seriesMap[stat.name].push(stat.num);
    });
  });

  // 构建 series 数组
  const series = Object.keys(seriesMap).map((name) => {
    let obj = meetingConfigOpts.find((item) => item.title == name);
    return {
      ...obj.rawConfig,
      data: seriesMap[name],
    };
  });

  return {
    xAxisData: dates,
    series: series,
  };
}
