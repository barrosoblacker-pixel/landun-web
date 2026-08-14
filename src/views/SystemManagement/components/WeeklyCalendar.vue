<template>
  <div style="font-size: 12px" class="calendar-container" @mouseenter="showButtons" @mouseleave="hideButtons">
    <div class="datePanel">
      <div class="pre" @click="prevWeek" v-if="showSwitchBtn">
        <el-tooltip effect="light" content="上一周" placement="top">
          <el-icon><ArrowLeft style="color: #7d7d7d" /></el-icon>
        </el-tooltip>
      </div>
      <div v-for="(item, index) in weekDays" :key="index" @click="dateClick(item, index)">
        <div :class="curIndex == index ? 'selectDayBox' : 'dayBox'">
          <div class="weekValue cursor-pointer">{{ item.dayNameShort }}</div>
          <div class="dayValue cursor-pointer">{{ item.dayOfMonth }}</div>
        </div>
        <div v-show="hasSchedule(item)" class="schedule-dot"></div>
      </div>
      <div class="next" @click="nextWeek" v-if="showSwitchBtn">
        <el-tooltip effect="light" content="下一周" placement="top">
          <el-icon><ArrowRight style="color: #7d7d7d" /></el-icon>
        </el-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup>
import dayjs from 'dayjs';
import { ArrowLeft, ArrowRight } from '@element-plus/icons-vue';
import { ref, computed, onMounted } from 'vue';
import { format, startOfWeek, endOfWeek, addDays, subDays, eachDayOfInterval } from 'date-fns';
import { zhCN } from 'date-fns/locale'; // 引入中文语言包
const emit = defineEmits(['clickDateFn', 'dateSelected', 'weekChanged']);
// 接收父组件传递的有日程的日期
const props = defineProps({
  hasScheduleDates: {
    type: Array,
    default: () => [],
  },
});
const curIndex = ref(0);
const showSwitchBtn = ref(false);
// 鼠标进入日期区域时显示按钮
const showButtons = () => {
  showSwitchBtn.value = true;
};

// 检查当前日期是否有日程
const hasSchedule = (item) => {
  // 假设item中有完整日期信息，格式化为YYYY-MM-DD进行比较
  const dateStr = dayjs(item.date).format('YYYY-MM-DD');
  return props.hasScheduleDates.includes(dateStr);
};

// 鼠标离开日期区域时隐藏按钮
const hideButtons = () => {
  showSwitchBtn.value = false;
};
// 当前日期
const currentDate = new Date();
// 当前显示的周的起始日期
const currentStartOfWeek = ref(startOfWeek(currentDate));
// 计算本周的每一天
const weekDays = computed(() => {
  const start = currentStartOfWeek.value;
  const end = endOfWeek(start);
  return eachDayOfInterval({ start, end }).map((day) => ({
    date: day,
    yearMonth: format(day, 'yyyy-MM', { locale: zhCN }),
    dayOfMonth: format(day, 'd', { locale: zhCN }),
    dayNameShort: format(day, 'E', { locale: zhCN }).replace('星期', '').slice(1, 2), // 去掉“星期”前缀
  }));
});
function updateActiveDate() {
  //更新选中索引
  curIndex.value = null;
  weekDays.value.forEach((item, index) => {
    if (isCurrentDate(item.date)) {
      curIndex.value = index;
    }
  });
}
updateActiveDate();

// 检查是否为今天
function isCurrentDate(dateStr) {
  // 解析给定的日期字符串
  const givenDate = new Date(dateStr);
  // 比较年、月、日是否相同
  return (
    givenDate.getFullYear() === currentDate.getFullYear() &&
    givenDate.getMonth() === currentDate.getMonth() &&
    givenDate.getDate() === currentDate.getDate()
  );
}
// 切换到上一周
const prevWeek = () => {
  currentStartOfWeek.value = subDays(currentStartOfWeek.value, 7);
  updateActiveDate();
  const startOfCurrentWeek = currentStartOfWeek.value;
  const endOfCurrentWeek = endOfWeek(startOfCurrentWeek);
  emit('weekChanged', {
    weekStart: startOfCurrentWeek,
    weekEnd: endOfCurrentWeek,
  });
};

// 切换到下一周
const nextWeek = () => {
  currentStartOfWeek.value = addDays(currentStartOfWeek.value, 7);
  updateActiveDate();
  // 计算本周起始和结束日期
  const startOfCurrentWeek = currentStartOfWeek.value;
  const endOfCurrentWeek = endOfWeek(startOfCurrentWeek);
  // 向父组件 emit 事件，传递本周起始和结束日期
  emit('weekChanged', {
    weekStart: startOfCurrentWeek,
    weekEnd: endOfCurrentWeek,
  });
};
function dateClick(item, index) {
  //日期点击事件
  curIndex.value = index;
  emit('clickDateFn', item);
}

onMounted(() => {
  updateActiveDate();
  const startOfCurrentWeek = currentStartOfWeek.value;
  const endOfCurrentWeek = endOfWeek(startOfCurrentWeek);
  emit('dateSelected', {
    currentDate: currentDate,
    weekStart: startOfCurrentWeek,
    weekEnd: endOfCurrentWeek,
  });
});
</script>

<style scoped>
.calendar-container {
  display: flex;
  flex-direction: column;
  cursor: default;
  border-radius: 8px;
  /* background-color: #f0f6fd; */
  /* position: relative; */

  .curMounth {
    /* height: 3px; */
    padding: 10px 0 0 15px;
    color: #7d7d7d;
  }

  .datePanel {
    /* height: 90px; */
    /* padding: 0 15px; */
    /* padding-left: 1vh;
    padding-right: 1vh; */

    display: flex;
    align-items: center;
    position: relative;
    justify-content: space-between;
    margin: 0 auto;
    width: 95%;

    .pre {
      position: absolute;
      left: -8px;
    }

    .next {
      position: absolute;
      right: -12px;
    }

    .dayBox {
      text-align: center;
      width: 27px;
      /* height: 50px; */
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-around;
      /* .pre {
        margin-top: 1vh;
      } */

      .weekValue {
        font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
        color: #999999;
      }

      .dayValue {
        font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC', sans-serif;
        font-weight: 500;
        color: #333333;
      }
    }
    /* 日程红点样式 */
    .schedule-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background-color: #ff4d4f; /* 红色 */
      /* margin-top: 2px; */
      margin: 0 auto;
    }

    .selectDayBox {
      margin-bottom: 5px;
      width: 25px;
      height: 50px;
      border-radius: 20px;
      box-shadow: #333333;
      box-shadow: 0px 0px 10px rgba(21, 107, 208, 0.0980392156862745);
      background-color: #ffffff;
      text-align: center;
      font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
      color: #3d81e5;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-around;

      .weekValue {
        font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
        color: #3d81e5;
        /* margin-bottom: 1vh; */
        /* margin-top: -2px */
      }

      .dayValue {
        font-weight: 500;
      }
    }
  }
}
</style>
