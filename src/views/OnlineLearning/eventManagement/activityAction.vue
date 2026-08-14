<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import {
  type ActivityCardFormVo,
  type ActivityListVo,
  addActivityApi,
  getActivityDetailApi,
  updateActivityApi,
} from '@/data/onlineLearningApi/eventManagementApi';
import { COMPETITION_TYPE_MAP } from './constants';
import { objectToEnum } from '@/utils/utils';
import { useUserStore } from '@/store/userStore';
import { ElMessage, type FormRules, dayjs } from 'element-plus';
import { storeToRefs } from 'pinia';
import { computed, nextTick, reactive, ref, watch } from 'vue';
const { userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();
// 表单开关
const activityVisitable = ref<boolean>(false);
// 操作类型
const actionType = ref<string>('');

// 表单数据
const form = ref<ActivityCardFormVo>({});
// 表单引用
const formRef = ref();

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

watch(
  () => form.value.registrationData,
  (val) => {
    if (!val || val.length === 0 || (!val[0] && !val[1])) {
      selectedRegistrationDates.value = ['', ''];
    } else {
      if (val[0]) selectedRegistrationDates.value[0] = dayjs(val[0]).format('YYYY-MM-DD');
      if (val[1]) selectedRegistrationDates.value[1] = dayjs(val[1]).format('YYYY-MM-DD');
    }
    nextTick(() => {
      formRef.value?.validateField?.('eventTime');
    });
  },
  { deep: true }
);

watch(
  () => form.value.eventTime,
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
// 竞赛类型 下拉
const competitionTypeOpts = objectToEnum(COMPETITION_TYPE_MAP);

const emits = defineEmits(['init']);

// 标题内容
const titleContent = computed(() => {
  switch (actionType.value) {
    case 'add':
      return '新增竞赛';
    case 'edit':
      return '修改竞赛';
    case 'change':
      return '时间变更';
    case 'detail':
      return '详情';
    default:
      return '';
  }
});

const formRules: FormRules = reactive({
  registrationData: [
    { required: true, message: '请选择报名时间', trigger: 'change' },
    {
      trigger: 'change',
      validator: (_rule, value, callback) => {
        const registrationEnd = value?.[1];
        const eventStart = form.value.eventTime?.[0];
        if (!registrationEnd || !eventStart) return callback();
        if (!dayjs(eventStart).isAfter(dayjs(registrationEnd))) return callback(new Error('报名结束时间必须早于考试开始时间'));
        callback();
      },
    },
  ],
  eventTime: [
    { required: true, message: '请选择考试时间', trigger: 'change' },
    {
      trigger: 'change',
      validator: (_rule, value, callback) => {
        const registrationEnd = form.value.registrationData?.[1];
        const eventStart = value?.[0];
        if (!registrationEnd || !eventStart) return callback();
        if (!dayjs(eventStart).isAfter(dayjs(registrationEnd))) return callback(new Error('考试开始时间必须在报名结束时间之后'));
        callback();
      },
    },
  ],
  activityName: [{ required: true, message: '请输入竞赛名称', trigger: 'blur' }],
  competitionType: [{ required: true, message: '请选择竞赛类型', trigger: 'change' }],
  unitName: [{ required: true, message: '请输入主办单位', trigger: 'blur' }],
  // activities: [{ required: true, message: '请输入活动介绍', trigger: 'blur' }],
});

// 修改/变更获取form数据
const getFormData = (data?: ActivityListVo) => {
  if (data?.id) {
    wrapLoading(async () => {
      await getActivityDetailApi(data?.id ?? '').then((res) => {
        const data = {
          ...res.data,
          registrationData: [res.data.registrationTime ?? '', res.data.registrationDeadline ?? ''],
          eventTime: [res.data?.eventStartTime ?? '', res.data?.eventEndTime ?? ''],
        };
        form.value = data;
        // 初始化选中的日期缓存
        selectedRegistrationDates.value = [
          res.data.registrationTime ? dayjs(res.data.registrationTime).format('YYYY-MM-DD') : '',
          res.data.registrationDeadline ? dayjs(res.data.registrationDeadline).format('YYYY-MM-DD') : '',
        ];
        selectedEventDates.value = [
          res.data.eventStartTime ? dayjs(res.data.eventStartTime).format('YYYY-MM-DD') : '',
          res.data.eventEndTime ? dayjs(res.data.eventEndTime).format('YYYY-MM-DD') : '',
        ];
      });
    });
  }
};

// 取消按钮
const handleCancel = () => {
  form.value = {};
  actionType.value = '';
  activityVisitable.value = false;
  selectedRegistrationDates.value = ['', ''];
  selectedEventDates.value = ['', ''];
};

// 确定按钮
const handleConfirm = async () => {
  await formRef.value?.validate();
  wrapLoading(async () => {
    const params = {
      type: 'KNOWLEDGE', // 知识竞赛-KNOWLEDGE 定期考核-COMPETITION
      ...form.value,
      registrationTime: form.value.registrationData?.[0],
      registrationDeadline: form.value.registrationData?.[1],
      eventStartTime: form.value.eventTime?.[0],
      eventEndTime: form.value.eventTime?.[1],
    };
    switch (actionType.value) {
      case 'add':
        await addActivityApi(params).then(() => {
          ElMessage.success('新增成功');
        });
        break;
      case 'edit':
        await updateActivityApi(params).then(() => {
          ElMessage.success('修改成功');
        });
        break;
      case 'change':
        await updateActivityApi(params).then(() => {
          ElMessage.success('变更成功');
        });
        break;
    }
    handleCancel();
    emits('init');
  });
};

// 报名时间禁选日期：只能选今天及以后，且不晚于考试开始日
const registrationDataDis = (time: Date): boolean => {
  const timeDayStart = dayjs(time).startOf('day').valueOf();
  const todayStart = dayjs().startOf('day').valueOf();
  if (timeDayStart < todayStart) return true;

  const examStart = form.value.eventTime?.[0];
  if (!examStart) return false;
  const examDayStart = dayjs(examStart).startOf('day').valueOf();
  return timeDayStart > examDayStart;
};

// 考试时间禁选日期：只能选今天及以后，且不早于报名结束日
const eventTimeDis = (time: Date): boolean => {
  const timeDayStart = dayjs(time).startOf('day').valueOf();
  const todayStart = dayjs().startOf('day').valueOf();
  if (timeDayStart < todayStart) return true;

  const endTime = form.value.registrationData?.[1];
  if (!endTime) return false;
  const endDateStart = dayjs(endTime).startOf('day').valueOf();
  return timeDayStart < endDateStart;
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

  const examStart = form.value.eventTime?.[0];
  if (examStart) {
    const examStartDate = dayjs(examStart);
    const examStartStr = examStartDate.format('YYYY-MM-DD');
    if (dateStr === examStartStr && examStartDate.isValid()) {
      const examStartHour = examStartDate.hour();
      const examStartMinute = examStartDate.minute();
      // 如果考试开始的分钟是 0，则该小时本身也不能选，因为报名必须早于考试开始时间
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

  const examStart = form.value.eventTime?.[0];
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

// 考试时间禁用小时：今天禁用过去小时；报名结束当天禁用结束小时之前（不含结束小时，以便 08:01 可选）
const startHours = (role: string): number[] => {
  const dateStr = role === 'start' ? selectedEventDates.value[0] : selectedEventDates.value[1];
  if (!dateStr) return [];
  const now = dayjs();
  const endTime = form.value.registrationData?.[1];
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
  const endTime = form.value.registrationData?.[1];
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

const userType = userIdentity.value?.type ?? '';
// 系统管理、行业监管、企业监管、项目监管
const identityTypesA = ['ADMIN', 'INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
// 项目管理 包含 参建三方
const identityTypesB = ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'];

defineExpose<{
  showWindow: (type?: string, data?: ActivityListVo) => void;
}>({
  showWindow: (type?: string, data?: ActivityListVo) => {
    actionType.value = type ?? '';
    activityVisitable.value = true;
    // const userType = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'].includes(userIdentity.value?.type ?? '');
    // if (userType || userIdentity.value?.type === 'ADMIN') {
    //   form.value.unitName = userIdentity.value?.orgName ?? '';
    // } else {
    //   form.value.unitName = userIdentity.value?.orgName ?? '';
    // }
    if (identityTypesA.includes(userType)) {
      form.value.unitName = userIdentity.value?.orgName ?? '';
    } else {
      form.value.unitName = userIdentity.value?.orgName ?? '';
    }
    // 参建三方竞赛类型默认为项目管理竞赛不可选择
    if (identityTypesB.includes(userType)) {
      form.value.competitionType = '0';
    }

    getFormData(data);
  },
});
</script>
<template>
  <DefaultDialog :title="`${titleContent}`" width="40vw" v-model="activityVisitable" destroy-on-close :before-close="handleCancel">
    <el-form :model="form" ref="formRef" label-position="top" :rules="formRules" v-loading="loading">
      <el-row :gutter="20">
        <template v-if="actionType === 'detail'">
          <div class="detail-box">
            <el-row class="pb-6">
              <el-col :span="12">竞赛名称：{{ form.activityName || '-' }}</el-col>
              <el-col :span="12">竞赛类型：{{ form.competitionType ? COMPETITION_TYPE_MAP[form.competitionType] : '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">主办单位：{{ form.unitName || '-' }}</el-col>
              <el-col :span="12">承办单位：{{ form.organizer || '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">协办单位：{{ form.coOrganizer || '-' }}</el-col>
              <el-col :span="12">创建人：{{ (form.createBy as any)?.name || '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">创建时间：{{ form.createTime || '-' }}</el-col>
            </el-row>
          </div>
        </template>
        <template v-else-if="actionType === 'change'">
          <el-col :span="24">
            <el-form-item label="报名时间" prop="registrationData">
              <el-date-picker
                v-model="form.registrationData"
                time-format="HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                format="YYYY-MM-DD HH:mm"
                :disabled-date="registrationDataDis"
                :disabled-hours="disabledHours"
                :disabled-minutes="disabledMinutes"
                @calendar-change="onRegistrationCalendarChange"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                :type="'datetimerange'"
                clearable
                style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="考试时间" prop="eventTime">
              <el-date-picker
                type="datetimerange"
                v-model="form.eventTime"
                time-format="HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                format="YYYY-MM-DD HH:mm"
                :disabled-date="eventTimeDis"
                :disabled-hours="startHours"
                :disabled-minutes="startMinutes"
                @calendar-change="onEventCalendarChange"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                clearable
                style="width: 100%" />
            </el-form-item>
          </el-col>
        </template>
        <template v-else>
          <el-col :span="12">
            <el-form-item label="竞赛名称" prop="activityName">
              <el-input
                v-model="form.activityName"
                placeholder="请输入"
                :disabled="actionType === 'change' && form.activeState === 'IN_PROGRESS'"
                clearable
                show-word-limit
                maxlength="50"
                style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="竞赛类型" prop="competitionType">
              <el-select v-model="form.competitionType" placeholder="请选择" :disabled="identityTypesB.includes(userType)" clearable>
                <el-option v-for="item in competitionTypeOpts" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="主办单位" prop="unitName">
              <el-input
                v-model="form.unitName"
                placeholder="请输入"
                :disabled="actionType === 'change' && form.activeState === 'IN_PROGRESS'"
                clearable
                show-word-limit
                maxlength="50"
                style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="承办单位" prop="organizer">
              <el-input
                v-model="form.organizer"
                placeholder="请输入"
                :disabled="actionType === 'change' && form.activeState === 'IN_PROGRESS'"
                clearable
                show-word-limit
                maxlength="50"
                style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="协办单位" prop="coOrganizer">
              <el-input
                v-model="form.coOrganizer"
                placeholder="请输入"
                :disabled="actionType === 'change' && form.activeState === 'IN_PROGRESS'"
                clearable
                show-word-limit
                maxlength="50"
                style="width: 100%" />
            </el-form-item>
          </el-col>
          <!-- <el-col :span="24">
            <el-form-item label="活动介绍" prop="activities">
              <el-input
                v-model="form.activities"
                :disabled="actionType === 'change' && form.activeState === 'IN_PROGRESS'"
                placeholder="请输入"
                type="textarea"
                maxlength="800"
                show-word-limit
                :rows="5"
                clearable
                style="width: 100%" />
            </el-form-item>
          </el-col> -->
        </template>
      </el-row>
    </el-form>
    <template #footer v-if="actionType !== 'detail'">
      <div class="flex justify-center pb-20px gap-10px">
        <el-button :disabled="loading" @click="handleCancel">取消</el-button>
        <el-button :disabled="loading" type="primary" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<style lang="css" scoped>
.detail-box {
  width: 100%;
  padding: 20px 20px 0;
}
</style>
