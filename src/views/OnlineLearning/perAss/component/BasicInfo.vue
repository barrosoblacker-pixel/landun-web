<script setup lang="ts">
import type { ActivityCardFormVo, ActivityVo } from '@/data/onlineLearningApi/eventManagementApi';
import { dayjs } from 'element-plus';
import { watch, ref } from 'vue';
import { objectToEnum } from '@/utils/utils';
import { EVENT_TIME_DAYS_MAP } from '../constants';

const props = withDefaults(
  defineProps<{
    modalValue: ActivityVo;
    readOnly: boolean;
    isEnd: boolean;
    showInfo?: boolean;
  }>(),
  { showInfo: true }
);

const basicInfo = ref<ActivityCardFormVo>({
  eventStartTimes: '08:00',
  eventEndTimes: '23:59',
  timing: true,
});
// 提取日期中的 日、时分
const extractDateAndTime = (timeStr: string) => {
  const resObj = {
    day: '',
    time: '',
  };
  if (!!timeStr) {
    const [datePart, timePart] = timeStr.split(' ');
    resObj.day = Number(datePart.split('-')[2]) + '';
    resObj.time = timePart.split(':')[0] + ':' + timePart.split(':')[1];
  }
  return resObj;
};
watch(
  () => props.modalValue,
  (val) => {
    const eventStartObj = extractDateAndTime(val.eventStartTime || '');
    const eventEndObj = extractDateAndTime(val.eventEndTime || '');
    basicInfo.value = {
      ...val,
      // 考核时间
      eventStartTimeDay: eventStartObj.day || '',
      eventStartTimes: eventStartObj.time || '08:00',
      eventEndTimeDay: eventEndObj.day || '',
      eventEndTimes: eventEndObj.time || '23:59',
      timing: val.timing === false ? false : true, // 除非返回 false 否则都默认 true
    };
  },
  { deep: true }
);

// 个位数补0
const concatNum = (n: number) => {
  return Number(n) > 9 ? n : `0${n}`;
};

const basicInfoRef = ref();
defineExpose<{
  getBasicInfo: () => ActivityVo;
  validate: () => boolean;
}>({
  getBasicInfo() {
    const { eventStartTimeDay, eventStartTimes, eventEndTimeDay, eventEndTimes, timing, ...other } = basicInfo.value;
    const nowYear = dayjs().year();
    const nowMonth = dayjs().month() + 1;
    return {
      ...other,
      // 考核时间
      eventStartTime: `${nowYear}-${concatNum(nowMonth)}-${concatNum(Number(eventStartTimeDay))} ${eventStartTimes}`,
      eventEndTime: `${nowYear}-${concatNum(nowMonth)}-${concatNum(Number(eventEndTimeDay))} ${eventEndTimes}`,
      timing: !timing ? false : true, // 除非返回 false 否则都默认 true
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
        <el-form-item class="w-full" label="考核时间" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>每月开启考核日期</div>
              <div class="flex">
                <el-form-item prop="eventStartTimeDay" required :rules="{ required: true, message: '此项为必填项', trigger: 'blur' }">
                  <el-select :disabled="readOnly" v-model="basicInfo.eventStartTimeDay" placeholder="请选择" style="width: 100px">
                    <el-option v-for="dict in objectToEnum(EVENT_TIME_DAYS_MAP)" :key="dict.value" :label="dict.label" :value="dict.value" />
                  </el-select>
                </el-form-item>
                <span class="time-to">至</span>
                <el-form-item prop="eventStartTimes" required :rules="{ required: true, message: '此项为必填项', trigger: 'blur' }">
                  <el-time-picker
                    :disabled="readOnly"
                    v-model="basicInfo.eventStartTimes"
                    value-format="HH:mm"
                    format="HH:mm"
                    :clearable="false"
                    style="width: 100px" />
                </el-form-item>
              </div>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>每月结束考核日期</div>
              <div class="flex">
                <el-form-item prop="eventEndTimeDay" required :rules="{ required: true, message: '此项为必填项', trigger: 'blur' }">
                  <el-select :disabled="readOnly" v-model="basicInfo.eventEndTimeDay" placeholder="请选择" style="width: 100px">
                    <el-option v-for="dict in objectToEnum(EVENT_TIME_DAYS_MAP)" :key="dict.value" :label="dict.label" :value="dict.value" />
                  </el-select>
                </el-form-item>
                <span class="time-to">至</span>
                <el-form-item prop="eventEndTimes" required :rules="{ required: true, message: '此项为必填项', trigger: 'blur' }">
                  <el-time-picker
                    :disabled="readOnly"
                    v-model="basicInfo.eventEndTimes"
                    value-format="HH:mm"
                    format="HH:mm"
                    :clearable="false"
                    style="width: 100px" />
                </el-form-item>
              </div>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="自动创建定期考核" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>开启自动创建定期考核配置，每月1号系统自动创建</div>
              <el-form-item prop="timing" required :rules="{ required: true, message: '此项为必填项', trigger: 'blur' }">
                <el-switch :disabled="readOnly" v-model="basicInfo.timing" />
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

  .time-to {
    padding: 0 8px;
  }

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
