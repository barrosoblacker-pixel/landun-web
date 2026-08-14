<template>
  <div class="mychedule py-[12px] px-[16px] flex flex-col flex-1 gap-y-2 overflow-hidden">
    <!-- 我的会议 -->
    <div class="flex justify-between items-end">
      <div class="text-[0.9rem]">我的会议</div>
      <div class="color-[#666666] text-[0.8rem]">{{ currentMonth }}</div>
    </div>
    <weeklyCalendar
      :has-schedule-dates="hasScheduleDates"
      @dateSelected="handleDateSelected"
      @weekChanged="handleWeekChanged"
      @clickDateFn="clickDateFn" />
    <div class="flex-2 mt-[10px] overflow-auto">
      <el-scrollbar v-loading="loading">
        <div v-if="scheduleList?.length > 0">
          <div v-for="item in scheduleList" :key="item.id" class="pb-3">
            <div class="flex items-center gap-2">
              <div class="color-[#666666] text-[0.7rem">{{ `${dayjs(item.meetingTime).format('HH:mm')}` }}</div>
              <div
                :class="{
                  'dot-future': dayjs(item.meetingTime).isAfter(dayjs()),
                  'dot-past': !dayjs(item.meetingTime).isAfter(dayjs()),
                }"></div>
              <div>
                <div class="font-medium">{{ item.name }}</div>
                <div class="auto-wrap-text color-[#666666] text-[0.7rem]">地点：{{ item.place }}</div>
              </div>
            </div>
          </div>
        </div>
        <el-empty :image-size="4" v-else description="暂无数据" />
      </el-scrollbar>
    </div>
  </div>
</template>
<script setup>
import { isWithinInterval, startOfDay } from 'date-fns';
import dayjs from 'dayjs';
import { ref, watch, onMounted } from 'vue';
import weeklyCalendar from './WeeklyCalendar.vue';
import { getMeetingSchedule } from '@/data/workbench/workbenchApi';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
const scheduleList = ref([]);
const selectedDateInfo = ref(null);
const emit = defineEmits(['updateHasSchedule']);
// const WeekDateInfo = ref(null);
const currentDate = ref(null);
const hasScheduleDates = ref([]);
const handleDateSelected = (data) => {
  selectedDateInfo.value = data;
};
const currentMonth = ref(dayjs().format('YYYY年MM月'));
const handleWeekChanged = (data) => {
  scheduleList.value = [];
  selectedDateInfo.value = data;
  currentMonth.value = dayjs(data.weekStart).format('YYYY年MM月');

  // 将 weekStart 和 weekEnd 转换为 Date 对象
  const weekStart = new Date(data.weekStart);
  const weekEnd = new Date(data.weekEnd);
  const today = startOfDay(new Date()); // 获取今天的起始时间（00:00:00）

  // 判断今天是否在当前周范围内
  const isTodayInWeek = isWithinInterval(today, {
    start: weekStart,
    end: weekEnd,
  });

  // 如果今天在当前周内，并且没有选中其他日期，则调用获取今日日程的方法
  if (isTodayInWeek && !currentDate.value) {
    // 设置当前日期为今天
    currentDate.value = dayjs(today).format('YYYY-MM-DD');
    getClickScheduleList();
  } else if (!isTodayInWeek) {
    // 如果今天不在当前周内，清空当前选中日期和日程列表
    currentDate.value = null;
    scheduleList.value = [];
  }
};

const clickDateFn = (data) => {
  currentDate.value = data.date;
};

// 查看一周的日程
const getScheduleList = async () => {
  if (!selectedDateInfo.value) return;
  wrapLoading(async () => {
    const { data } = await getMeetingSchedule({
      orgId: userIdentity.value.orgId,
      startTime: dayjs(selectedDateInfo.value.weekStart).format('YYYY-MM-DD HH:mm:ss'),
      endTime: dayjs(selectedDateInfo.value.weekEnd).format('YYYY-MM-DD HH:mm:ss'),
    });
    // 提取有日程的日期（去重）
    const dates = [...new Set(data.rows.map((item) => dayjs(item.meetingTime).format('YYYY-MM-DD')))];
    hasScheduleDates.value = dates;
    // 通知子组件更新红点状态
    emit('updateHasSchedule', dates);
  });
};

// 查看指定一天的日程
const getClickScheduleList = async () => {
  const date = currentDate.value
    ? dayjs(currentDate.value).format('YYYY-MM-DD HH:mm:ss')
    : dayjs(selectedDateInfo.value.currentDate).format('YYYY-MM-DD HH:mm:ss');
  wrapLoading(async () => {
    const { data } = await getMeetingSchedule({
      orgId: userIdentity.value.orgId,
      createDate: date,
    });
    scheduleList.value = data.rows;
  });
};

watch(
  currentDate,
  (newVal) => {
    if (newVal) {
      getClickScheduleList();
    }
  },
  { deep: true }
);

watch(
  selectedDateInfo,
  (newVal) => {
    if (newVal) {
      getScheduleList();
    }
  },
  { immediate: true }
);

onMounted(() => {
  getClickScheduleList();
});
</script>
<style scoped lang="scss">
.mychedule {
  // flex-grow: 1;
  border-radius: 6px;
  background-color: #ffffff;
  // margin-bottom: 10px;
  // padding: 2vh 1.5vh;
  font-size: 13px;

  &_top {
    display: flex;
    justify-content: space-between;
    height: 3vh;

    .title {
      font-size: 13px;
      font-weight: 600;
    }
  }

  .pointBox {
    margin-top: 6px;
    // height: 14vh;
    display: flex;

    .side {
      width: 3vh;

      img {
        width: 1.5vh;
        height: 1.5vh;
      }

      .line {
        height: 13.2vh;
        width: 1px;
        background-color: #d4d4d4;
        margin-top: -3px;
        margin-left: 6px;
      }
    }

    .content {
      .date {
        margin-bottom: 1vh;
        color: #666666;
      }
    }
  }

  .seamless-warp {
    height: 22vh;
    /* 设置容器高度 */
    overflow: hidden;

    .infoItem {
      // height: 4vh;
      display: flex;
      align-items: center;
      margin-bottom: 1vh;
    }
  }

  .info {
    background-color: rgba(249, 249, 249, 1);
    border-radius: 6px;
    padding: 12px 15px;
  }
}
:deep(.el-timeline-item__wrapper) {
  top: -4px !important;
}
.dot-future {
  width: 3px;
  height: 37px;
  background: inherit;
  background-color: rgba(206, 102, 252, 1);
  border: none;
  border-radius: 0px;
  -moz-box-shadow: none;
  -webkit-box-shadow: none;
  box-shadow: none;
}
.dot-past {
  width: 3px;
  height: 37px;
  background: inherit;
  background-color: rgba(0, 204, 180, 1);
  border: none;
  border-radius: 0px;
  -moz-box-shadow: none;
  -webkit-box-shadow: none;
  box-shadow: none;
}
</style>
