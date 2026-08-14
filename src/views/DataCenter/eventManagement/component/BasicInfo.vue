<script setup lang="ts">
import type { ActivityCardFormVo, ActivityVo } from '@/data/onlineLearningApi/eventManagementApi';
import { dayjs } from 'element-plus';
import { nextTick, watch, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    modalValue: ActivityVo;
    readOnly: boolean;
    isEnd: boolean;
    showInfo?: boolean;
  }>(),
  { showInfo: true }
);
const selectedRegistrationDates = ref<[string, string]>(['', '']);
const selectedEventDates = ref<[string, string]>(['', '']);

const onRegistrationCalendarChange = (val: [Date, Date] | null) => {
  if (val && val[0]) {
    selectedRegistrationDates.value[0] = dayjs(val[0]).format('YYYY-MM-DD');
  }
  if (val && val[1]) {
    selectedRegistrationDates.value[1] = dayjs(val[1]).format('YYYY-MM-DD');
  }
};

const onEventCalendarChange = (val: [Date, Date] | null) => {
  if (val && val[0]) {
    selectedEventDates.value[0] = dayjs(val[0]).format('YYYY-MM-DD');
  }
  if (val && val[1]) {
    selectedEventDates.value[1] = dayjs(val[1]).format('YYYY-MM-DD');
  }
};

// 考试时间禁选日期：只能选今天及以后，且不早于报名结束日
const startTimeDis = (time: Date) => {
  const timeDayStart = dayjs(time).startOf('day').valueOf();
  const todayStart = dayjs().startOf('day').valueOf();
  if (timeDayStart < todayStart) return true;
  const endTime = basicInfo.value.registrationData?.[1];
  if (!endTime) return false;
  const endDateStart = dayjs(endTime).startOf('day').valueOf();
  return timeDayStart < endDateStart;
};

// 考试时间禁用小时：今天禁用过去小时；报名结束当天禁用结束小时之前（不含结束小时，以便 08:01 可选）
const startHours = (role: string): number[] => {
  const dateStr = role === 'start' ? selectedEventDates.value[0] : selectedEventDates.value[1];
  if (!dateStr) return [];
  const now = dayjs();
  const endTime = basicInfo.value.registrationData?.[1];
  const endDate = endTime ? dayjs(endTime) : null;
  const isToday = dateStr === now.format('YYYY-MM-DD');
  const isEndDate = endDate && endDate.isValid() && dateStr === endDate.format('YYYY-MM-DD');
  const set = new Set<number>();
  if (isToday) {
    const currentHour = now.hour();
    for (let i = 0; i < currentHour; i++) set.add(i);
  }
  if (isEndDate && endDate) {
    const endHour = endDate.hour();
    for (let i = 0; i < endHour; i++) set.add(i);
  }
  return Array.from(set).sort((a, b) => a - b);
};

// 考试时间禁用分钟：今天当前小时禁用过去分钟；报名结束当天结束小时禁用 0～结束分钟（含），使 08:01 可选
const startMinutes = (hour: number, role: string): number[] => {
  const dateStr = role === 'start' ? selectedEventDates.value[0] : selectedEventDates.value[1];
  if (!dateStr) return [];
  const now = dayjs();
  const endTime = basicInfo.value.registrationData?.[1];
  const endDate = endTime ? dayjs(endTime) : null;
  const isToday = dateStr === now.format('YYYY-MM-DD');
  const isEndDate = endDate && endDate.isValid() && dateStr === endDate.format('YYYY-MM-DD');
  const set = new Set<number>();
  if (isToday && hour === now.hour()) {
    const currentMinute = now.minute();
    for (let i = 0; i < currentMinute; i++) set.add(i);
  }
  if (isEndDate && endDate && hour === endDate.hour()) {
    const endMinute = endDate.minute();
    for (let i = 0; i <= endMinute; i++) set.add(i);
  }
  return Array.from(set).sort((a, b) => a - b);
};

// 报名时间禁选日期：只能选今天及以后，且不晚于考试开始日
const startTimeAgree = (time: Date): boolean => {
  const timeDayStart = dayjs(time).startOf('day').valueOf();
  const todayStart = dayjs().startOf('day').valueOf();
  if (timeDayStart < todayStart) return true;

  const examStart = basicInfo.value.eventTime?.[0];
  if (!examStart) return false;
  const examDayStart = dayjs(examStart).startOf('day').valueOf();
  return timeDayStart > examDayStart;
};

// 报名时间禁用小时（仅今天禁用过去小时，且不能晚于考试开始时间）
const disabledHours = (role: string): number[] => {
  const dateStr = role === 'start' ? selectedRegistrationDates.value[0] : selectedRegistrationDates.value[1];
  if (!dateStr) return [];
  const now = dayjs();
  const isToday = dateStr === now.format('YYYY-MM-DD');
  const set = new Set<number>();

  if (isToday) {
    const currentHour = now.hour();
    for (let i = 0; i < currentHour; i++) {
      set.add(i);
    }
  }

  const examStart = basicInfo.value.eventTime?.[0];
  if (examStart) {
    const examStartDate = dayjs(examStart);
    const examStartStr = examStartDate.format('YYYY-MM-DD');
    if (dateStr === examStartStr && examStartDate.isValid()) {
      const examStartHour = examStartDate.hour();
      const examStartMinute = examStartDate.minute();
      // 如果考试开始的分钟 is 0，则该小时本身也不能选，因为报名必须早于考试开始时间
      const disableStartHour = examStartMinute === 0 ? examStartHour : examStartHour + 1;
      for (let i = disableStartHour; i < 24; i++) {
        set.add(i);
      }
    }
  }

  return Array.from(set).sort((a, b) => a - b);
};

// 报名时间禁用分钟（仅今天当前小时禁用过去分钟，且在考试开始日期和时间限制下禁用分钟）
const disabledMinutes = (hour: number, role: string): number[] => {
  const dateStr = role === 'start' ? selectedRegistrationDates.value[0] : selectedRegistrationDates.value[1];
  if (!dateStr) return [];
  const now = dayjs();
  const isToday = dateStr === now.format('YYYY-MM-DD');
  const set = new Set<number>();

  if (isToday && hour === now.hour()) {
    const currentMinute = now.minute();
    for (let i = 0; i < currentMinute; i++) {
      set.add(i);
    }
  }

  const examStart = basicInfo.value.eventTime?.[0];
  if (examStart) {
    const examStartDate = dayjs(examStart);
    const examStartStr = examStartDate.format('YYYY-MM-DD');
    if (dateStr === examStartStr && hour === examStartDate.hour() && examStartDate.isValid()) {
      const examStartMinute = examStartDate.minute();
      // 报名截止时间应在考试开始时间之前，所以禁用考试开始分钟及之后的分钟
      for (let i = examStartMinute; i < 60; i++) {
        set.add(i);
      }
    }
  }

  return Array.from(set).sort((a, b) => a - b);
};

const basicInfo = ref<ActivityCardFormVo>({});

const requiredRangeRule = { required: true, message: '此项为必填项', trigger: 'change' };
const eventTimeRules = [
  requiredRangeRule,
  {
    trigger: 'change',
    validator: (_rule: unknown, value: string[] | undefined, callback: (error?: Error) => void) => {
      const registrationEnd = basicInfo.value.registrationData?.[1];
      const eventStart = value?.[0];
      if (!registrationEnd || !eventStart) {
        callback();
        return;
      }

      if (!dayjs(eventStart).isAfter(dayjs(registrationEnd))) {
        callback(new Error('考试开始时间必须在报名结束时间之后'));
        return;
      }

      callback();
    },
  },
];
const registrationTimeRules = [
  requiredRangeRule,
  {
    trigger: 'change',
    validator: (_rule: unknown, value: string[] | undefined, callback: (error?: Error) => void) => {
      const registrationEnd = value?.[1];
      const eventStart = basicInfo.value.eventTime?.[0];
      if (!registrationEnd || !eventStart) {
        callback();
        return;
      }

      if (!dayjs(eventStart).isAfter(dayjs(registrationEnd))) {
        callback(new Error('报名结束时间必须早于考试开始时间'));
        return;
      }

      callback();
    },
  },
];

watch(
  () => props.modalValue,
  (val) => {
    basicInfo.value = {
      ...val,
      registrationData: [val?.registrationTime ?? '', val?.registrationDeadline ?? ''],
      eventTime: [val?.eventStartTime ?? '', val?.eventEndTime ?? ''],
    };
    // 初始化选中的日期缓存
    selectedRegistrationDates.value = [
      val?.registrationTime ? dayjs(val.registrationTime).format('YYYY-MM-DD') : '',
      val?.registrationDeadline ? dayjs(val.registrationDeadline).format('YYYY-MM-DD') : '',
    ];
    selectedEventDates.value = [
      val?.eventStartTime ? dayjs(val.eventStartTime).format('YYYY-MM-DD') : '',
      val?.eventEndTime ? dayjs(val.eventEndTime).format('YYYY-MM-DD') : '',
    ];
  },
  { deep: true }
);

watch(
  () => basicInfo.value.registrationData,
  (val) => {
    if (!val || val.length === 0 || (!val[0] && !val[1])) {
      selectedRegistrationDates.value = ['', ''];
    } else {
      if (val[0]) selectedRegistrationDates.value[0] = dayjs(val[0]).format('YYYY-MM-DD');
      if (val[1]) selectedRegistrationDates.value[1] = dayjs(val[1]).format('YYYY-MM-DD');
    }
    nextTick(() => {
      basicInfoRef.value?.validateField?.('eventTime');
    });
  },
  { deep: true }
);

watch(
  () => basicInfo.value.eventTime,
  (val) => {
    if (!val || val.length === 0 || (!val[0] && !val[1])) {
      selectedEventDates.value = ['', ''];
    } else {
      if (val[0]) selectedEventDates.value[0] = dayjs(val[0]).format('YYYY-MM-DD');
      if (val[1]) selectedEventDates.value[1] = dayjs(val[1]).format('YYYY-MM-DD');
    }
  },
  { deep: true }
);

const basicInfoRef = ref();
defineExpose<{
  getBasicInfo: () => ActivityVo;
  validate: () => boolean;
}>({
  getBasicInfo() {
    const { eventTime, registrationData, ...other } = basicInfo.value;
    return {
      ...other,
      eventStartTime: eventTime?.[0] ?? '',
      eventEndTime: eventTime?.[1] ?? '',
      registrationTime: registrationData?.[0] ?? '',
      registrationDeadline: registrationData?.[1] ?? '',
    };
  },
  validate: () => {
    return basicInfoRef.value?.validate();
  },
});
</script>
<template>
  <div class="questionConfig h-full w-full">
    <el-form class="w-60%" label-position="top" ref="basicInfoRef" :model="basicInfo">
      <template v-if="showInfo">
        <el-form-item class="w-full" label="报名时间" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>考试报名时间，超出时间将无法报名</div>
              <el-form-item prop="registrationData" required :rules="registrationTimeRules">
                <el-date-picker
                  :disabled="readOnly"
                  v-model="basicInfo.registrationData"
                  time-format="HH:mm"
                  value-format="YYYY-MM-DD HH:mm"
                  format="YYYY-MM-DD HH:mm"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  range-separator="至"
                  :type="'datetimerange'"
                  :disabled-date="startTimeAgree"
                  :disabled-hours="disabledHours"
                  :disabled-minutes="disabledMinutes"
                  @calendar-change="onRegistrationCalendarChange"
                  clearable
                  style="width: 100%" />
              </el-form-item>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="考试时间" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>开启考试通道，未报名人员无法进行考试</div>
              <el-form-item prop="eventTime" required :rules="eventTimeRules">
                <el-date-picker
                  :disabled="readOnly"
                  v-model="basicInfo.eventTime"
                  time-format="HH:mm"
                  value-format="YYYY-MM-DD HH:mm"
                  format="YYYY-MM-DD HH:mm"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  range-separator="至"
                  :type="'datetimerange'"
                  :disabled-date="startTimeDis"
                  :disabled-hours="startHours"
                  :disabled-minutes="startMinutes"
                  @calendar-change="onEventCalendarChange"
                  clearable
                  style="width: 100%" />
              </el-form-item>
            </div>
          </div>
        </el-form-item>
      </template>
      <el-form-item
        class="w-full"
        label="活动流程"
        prop="activityFlow"
        required
        :disabled="isEnd"
        :rules="{ required: true, message: '此项为必填项', trigger: 'blur' }">
        <el-input v-model="basicInfo.activityFlow" :rows="15" maxlength="2000" placeholder="请输入..." type="textarea" />
      </el-form-item>
    </el-form>
  </div>
</template>
<style scoped lang="scss">
.questionConfig {
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  gap: 15px;
  .rowBox {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
    &_title {
      // font-weight: 600;
      font-size: 16px;
    }
    &_tip {
      color: #9fa19f;
    }
    &_rowContent {
      display: flex;
      justify-content: space-between;
      border: 1px solid #e8e8e8;
      padding: 12px;
      border-radius: 6px;
      align-items: center;
    }
  }
}
</style>
