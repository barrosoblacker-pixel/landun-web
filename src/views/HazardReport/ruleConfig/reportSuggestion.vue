<script setup lang="ts">
import { getReportConfigList, addReportConfig } from '@/data/hazardReport/hazard_reportApi';
import { useInputLimitFlow } from './reportSuggestion/flow';
import { computed, onUnmounted, watch } from 'vue';
// import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
// import { whenBidLoaded } from '@/utils/bid';
import { useRequest } from 'vue-request';
import { cloneDeep, fromPairs, omit } from 'lodash';
import { ReportAnonymousOption, ScopedPeopleOption, ReportConfigItem } from '@/data/hazardReport/hazard_reportType';
import { $enum } from 'ts-enum-util';
import { useForm } from '@/composables/useForm';
import { patchReactivity } from '@/composables/patchReactivity';
import { useDisabled } from './composables';
import { storeToRefs } from 'pinia';
import { useDebounceFn, watchTriggerable } from '@vueuse/core';
import { ElMessage } from 'element-plus';
import { getCurOrgAndProjectId } from '@/utils/section';
// import { IdentityTypeEnum } from '@/enums/global';
// const { orgList } = storeToRefs(useSectionStore());
// const { userIdentity } = storeToRefs(useUserStore());
const { projectId, sectionId } = storeToRefs(useSectionStore());

const { data, loading, runAsync, refreshAsync } = useRequest(getReportConfigList, {
  manual: true,
});

const { runAsync: runAddAsync, loading: addLoading } = useRequest(addReportConfig, {
  manual: true,
  onSuccess: refreshAsync,
  onError: refreshAsync,
});
const scopedPeopleOptions = $enum(ScopedPeopleOption).map((value, label) => ({
  value: value.toString(),
  label,
}));

const reportAnonymousOptions = $enum(ReportAnonymousOption).map((value, label) => ({
  value: value.toString(),
  label,
}));

const initialValues = {
  openProblem: {
    name: 'openProblem',
    type: '1',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openComplain: {
    name: 'openComplain',
    type: '1',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openReasonableAdjustment: {
    name: 'openReasonableAdjustment',
    type: '1',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openScope: {
    name: 'openScope',
    type: '1',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  reportUser: {
    name: 'reportUser',
    type: '1',
    value: '',
    open: '',
    modelValue: '',
    field: 'value',
  },
  reasonableAdjustmentUser: {
    name: 'reasonableAdjustmentUser',
    type: '1',
    value: '',
    open: '',
    modelValue: '',
    field: 'value',
  },
  complaintUser: {
    name: 'complaintUser',
    type: '1',
    value: '',
    open: '',
    modelValue: '',
    field: 'value',
  },
  openReportAnonymous: {
    name: 'openReportAnonymous',
    type: '1',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openRealOrAnonymousSubmit: {
    name: 'openRealOrAnonymousSubmit',
    type: '1',
    value: '',
    open: '',
    modelValue: '',
    field: 'value',
  },
  openDailySubmitLimit: {
    name: 'openDailySubmitLimit',
    type: '1',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openDailySubmitLimitNum: {
    name: 'openDailySubmitLimitNum',
    type: '1',
    value: '',
    open: '',
    modelValue: undefined,
    field: 'value',
  },
  openSevenDaysSubmitLimit: {
    name: 'openSevenDaysSubmitLimit',
    type: '1',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openSevenDaysSubmitLimitNum: {
    name: 'openSevenDaysSubmitLimitNum',
    type: '1',
    value: '',
    open: '',
    modelValue: undefined,
    field: 'value',
  },
  openThirtyDaysSubmitLimit: {
    name: 'openThirtyDaysSubmitLimit',
    type: '1',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openThirtyDaysSubmitLimitNum: {
    name: 'openThirtyDaysSubmitLimitNum',
    type: '1',
    value: '',
    open: '',
    modelValue: undefined,
    field: 'value',
  },
};

const { formValues, formRef, resetForm } = useForm({
  initialValues,
});

// 设置输入限制的联动规则
const limits = {
  daily: computed(() => Number(formValues.value.openDailySubmitLimitNum.modelValue)),
  sevenDays: computed(() => Number(formValues.value.openSevenDaysSubmitLimitNum.modelValue)),
  thirtyDays: computed(() => Number(formValues.value.openThirtyDaysSubmitLimitNum.modelValue)),
};

const enabledFlags = {
  daily: computed(() => formValues.value.openDailySubmitLimit.modelValue),
  sevenDays: computed(() => formValues.value.openSevenDaysSubmitLimit.modelValue),
  thirtyDays: computed(() => formValues.value.openThirtyDaysSubmitLimit.modelValue),
};

const { stop, minValues, maxValues } = useInputLimitFlow(limits, enabledFlags);

onUnmounted(stop);

type ModelType = typeof formValues.value;

/** fetch data */
// whenBidLoaded(() => {
//   runAsync({
//     deptId: departmentId,
//     projectId: projectId,
//     orgId: orgId,
//   });
// });
runAsync({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
  // name: "",
  type: '1',
});

/** transform from data to model */
watchTriggerable(
  () => data.value?.data,
  (value) => {
    if (value) {
      resetForm();
      const result = transformForm(value);
      patchReactivity(formValues.value, result);
    }
  },
  { immediate: true }
);

watch(
  [() => projectId.value, () => sectionId.value],
  () => {
    // 当项目ID或组织ID变化时，重新请求数据
    runAsync({
      projectId: projectId.value,
      orgId: sectionId.value,
      type: '1',
    });
  },
  { immediate: false } // 初始值已经在组件加载时处理了
);

/** transformer functions */
const transOpen = (value?: string) => Boolean(Number(value));
const transOpenReverse = (value: unknown) => (value ? '1' : '0');

/** transformers for modelValue and field [dataToModel, fieldToForm] */
const transformers: Record<keyof ModelType, [(value?: string) => unknown, (value: unknown) => unknown]> = {
  openProblem: [transOpen, transOpenReverse],
  openComplain: [transOpen, transOpenReverse],
  openReasonableAdjustment: [transOpen, transOpenReverse],
  openScope: [transOpen, transOpenReverse],
  reportUser: [String, String],
  reasonableAdjustmentUser: [String, String],
  complaintUser: [String, String],
  openReportAnonymous: [transOpen, transOpenReverse],
  openRealOrAnonymousSubmit: [String, String],
  openDailySubmitLimit: [transOpen, transOpenReverse],
  openDailySubmitLimitNum: [Number, String],
  openSevenDaysSubmitLimit: [transOpen, transOpenReverse],
  openSevenDaysSubmitLimitNum: [Number, String],
  openThirtyDaysSubmitLimit: [transOpen, transOpenReverse],
  openThirtyDaysSubmitLimitNum: [Number, String],
};

/** transform from data to model */
function transformForm(data: ReportConfigItem[]) {
  const entries = data?.map((item) => {
    const key = item.name as keyof ModelType;
    const transform = transformers[key]?.[0];
    const modelItem = formValues.value[key];
    const field = modelItem?.field as 'value' | 'open';
    const fieldValue = item[field];
    const value = { ...modelItem, ...item, modelValue: transform?.(fieldValue || undefined) ?? item.value };

    return [key, value];
  });

  return fromPairs(entries);
}

/** transform from field to form */
function transformFieldReverse(item: ReportConfigItem) {
  const key = item.name as keyof ModelType;
  const transform = transformers[key][1];
  const modelItem = formValues.value[key];
  const field = modelItem?.field;
  const fieldValue = modelItem.modelValue;

  const clonedItem = cloneDeep(item);
  patchReactivity(clonedItem, { [field]: transform(fieldValue || '') });
  return clonedItem;
}

const submitField = useDebounceFn(async (key: keyof ModelType) => {
  loading.value = true;
  const item = cloneDeep(data.value?.data?.find((it) => it.name === key));
  let payload: Partial<ReportConfigItem>;
  if (item) {
    payload = transformFieldReverse(item);
  } else {
    const transform = transformers[key][1];
    const modelItem = formValues.value[key];
    const field = modelItem?.field as keyof ModelType;
    const fieldValue = modelItem.modelValue;
    payload = { ...omit(modelItem, ['modelValue', 'field']), [field]: transform(fieldValue) };
  }

  // payload.deptId ??= departmentId;
  payload.projectId ??= projectId.value;
  payload.orgId ??= sectionId.value;

  runAddAsync(payload).then(() => {
    ElMessage({
      type: 'success',
      message: '修改成功',
    });
  });
}, 300);

// const shouldShowProblem = computed(() => userIdentity.value?.type === IdentityTypeEnum.CONSTRUCTION_COMPANY);

const { isDisabled } = useDisabled();
const formDisabled = computed(() => isDisabled.value || !getCurOrgAndProjectId().isOwnSection);
</script>

<template>
  <div class="p-8 flex flex-col items-center">
    <el-form :disabled="formDisabled" class="w-[768px]" v-loading="loading || addLoading" ref="formRef" :model="formValues">
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>开启隐患问题</div>
          <el-switch v-model="formValues.openProblem.modelValue" @change="submitField('openProblem')" />
        </div>
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>开启投诉</div>
          <el-switch v-model="formValues.openComplain.modelValue" @change="submitField('openComplain')" />
        </div>
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>开启合理化建议</div>
          <el-switch v-model="formValues.openReasonableAdjustment.modelValue" @change="submitField('openReasonableAdjustment')" />
        </div>
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>适用范围</div>
          <el-switch v-model="formValues.openScope.modelValue" @change="submitField('openScope')" />
        </div>
      </el-form-item>
      <el-form-item v-if="formValues.openProblem.modelValue && formValues.openScope.modelValue">
        <el-card class="w-full" shadow="never">
          <div class="w-full flex flex-row justify-between">
            <div class="min-w-96">哪些人可以举报隐患问题</div>
            <div class="min-w-64">
              <el-select v-model="formValues.reportUser.modelValue" @change="submitField('reportUser')" placeholder="请选择">
                <el-option v-for="{ label, value } in scopedPeopleOptions" :label="label" :value="value" :key="value"></el-option>
              </el-select>
            </div>
          </div>
        </el-card>
      </el-form-item>
      <el-form-item v-if="formValues.openComplain.modelValue && formValues.openScope.modelValue">
        <el-card class="w-full" shadow="never">
          <div class="w-full flex flex-row justify-between">
            <div class="min-w-96">哪些人可以进行投诉</div>
            <div class="min-w-64">
              <el-select v-model="formValues.complaintUser.modelValue" @change="submitField('complaintUser')" placeholder="请选择">
                <el-option v-for="{ label, value } in scopedPeopleOptions" :label="label" :value="value" :key="value"></el-option>
              </el-select>
            </div>
          </div>
        </el-card>
      </el-form-item>
      <el-form-item v-if="formValues.openReasonableAdjustment.modelValue && formValues.openScope.modelValue">
        <el-card class="w-full" shadow="never">
          <div class="w-full flex flex-row justify-between">
            <div class="min-w-96">哪些人可以提交合理化建议</div>
            <div class="min-w-64">
              <el-select
                v-model="formValues.reasonableAdjustmentUser.modelValue"
                @change="submitField('reasonableAdjustmentUser')"
                placeholder="请选择">
                <el-option v-for="{ label, value } in scopedPeopleOptions" :label="label" :value="value" :key="value"></el-option>
              </el-select>
            </div>
          </div>
        </el-card>
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>实名与匿名举报</div>
          <el-switch v-model="formValues.openReportAnonymous.modelValue" @change="submitField('openReportAnonymous')" />
        </div>
      </el-form-item>
      <el-form-item>
        <el-card class="w-full" shadow="never">
          <div class="w-full flex flex-row justify-between">
            <div class="min-w-96">开启用户可自由选择实名提交或者匿名提交</div>
            <div class="min-w-64">
              <el-select
                :disabled="formDisabled || !formValues.openReportAnonymous.modelValue"
                v-model="formValues.openRealOrAnonymousSubmit.modelValue"
                @change="submitField('openRealOrAnonymousSubmit')"
                placeholder="请选择">
                <el-option v-for="{ label, value } in reportAnonymousOptions" :label="label" :value="value" :key="value"></el-option>
              </el-select>
            </div>
          </div>
        </el-card>
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>单日提交问题限制</div>
          <el-switch v-model="formValues.openDailySubmitLimit.modelValue" @change="submitField('openDailySubmitLimit')" />
        </div>
      </el-form-item>
      <el-form-item>
        <el-card class="w-full" shadow="never">
          <div class="w-full flex flex-row justify-between">
            <div class="min-w-96">开启后用户每日最多可提交次数</div>
            <div class="min-w-64">
              <el-input-number
                controls-position="right"
                :disabled="formDisabled || !formValues.openDailySubmitLimit.modelValue"
                :min="minValues.daily.value"
                :max="maxValues.daily.value"
                v-model="formValues.openDailySubmitLimitNum.modelValue"
                @change="submitField('openDailySubmitLimitNum')"
                placeholder="请输入" />
            </div>
          </div>
        </el-card>
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>七日内提交问题限制</div>
          <el-switch v-model="formValues.openSevenDaysSubmitLimit.modelValue" @change="submitField('openSevenDaysSubmitLimit')" />
        </div>
      </el-form-item>
      <el-form-item>
        <el-card class="w-full" shadow="never">
          <div class="w-full flex flex-row justify-between">
            <div class="min-w-96">开启后用户每七日最多可提交次数</div>
            <div class="min-w-64">
              <el-input-number
                controls-position="right"
                :disabled="formDisabled || !formValues.openSevenDaysSubmitLimit.modelValue"
                :min="minValues.sevenDays.value"
                :max="maxValues.sevenDays.value"
                v-model="formValues.openSevenDaysSubmitLimitNum.modelValue"
                @change="submitField('openSevenDaysSubmitLimitNum')"
                placeholder="请输入" />
            </div>
          </div>
        </el-card>
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>30日内提交问题限制</div>
          <el-switch v-model="formValues.openThirtyDaysSubmitLimit.modelValue" @change="submitField('openThirtyDaysSubmitLimit')" />
        </div>
      </el-form-item>
      <el-form-item>
        <el-card class="w-full" shadow="never">
          <div class="w-full flex flex-row justify-between">
            <div class="min-w-96">开启后用户每30日最多可提交次数</div>
            <div class="min-w-64">
              <el-input-number
                controls-position="right"
                :disabled="formDisabled || !formValues.openThirtyDaysSubmitLimit.modelValue"
                :min="minValues.thirtyDays.value"
                v-model="formValues.openThirtyDaysSubmitLimitNum.modelValue"
                @change="submitField('openThirtyDaysSubmitLimitNum')"
                placeholder="请输入" />
            </div>
          </div>
        </el-card>
      </el-form-item>
    </el-form>
  </div>
</template>
