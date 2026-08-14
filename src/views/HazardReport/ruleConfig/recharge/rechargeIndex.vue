<script setup lang="ts">
import { getReportConfigList, addReportConfig, getUserSingleInfo } from '@/data/hazardReport/hazard_reportApi';
// import { whenBidLoaded } from '@/utils/bid';
import { useRequest } from 'vue-request';
import { assign, cloneDeep, fromPairs, omit } from 'lodash';
import { useForm } from '@/composables/useForm';
import { computed, ref, watch, inject } from 'vue';
import { storeToRefs } from 'pinia';
import { useDebounceFn, watchTriggerable } from '@vueuse/core';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ReportConfigItem } from '@/data/hazardReport/hazard_reportType';
import { IdentityTypeEnum } from '@/enums/global';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
interface sectionType {
  orgId: string;
  projectId: string;
  supervisionId: string;
  isOwnSection: Boolean;
}
type GetCurOrgAndProjectIdFn = (type: number) => sectionType;
const getCurOrgAndProjectId = inject<GetCurOrgAndProjectIdFn>('getCurOrgAndProjectId');
const sectionInfo = ref<sectionType>(getCurOrgAndProjectId!(2));
const { userIdentity } = storeToRefs(useUserStore());
const { projectId, sectionId } = storeToRefs(useSectionStore());
const isEditable = computed(() => userIdentity.value?.type === IdentityTypeEnum.ADMIN || userIdentity.value?.type === IdentityTypeEnum.CONSTRUCTION);

const { data: balanceInfoData, runAsync: runBalanceInfoAsync } = useRequest(getUserSingleInfo, { manual: true });

const originBalanceInfoList = computed(() => {
  return balanceInfoData.value?.data ?? [];
});

const { data, loading, runAsync, refreshAsync } = useRequest(getReportConfigList, {
  manual: true,
});

const { runAsync: runAddAsync, loading: addLoading } = useRequest(addReportConfig, {
  manual: true,
  onSuccess: refreshAsync,
});

const originData = computed(() => data.value?.data);

const isLoading = computed(() => addLoading.value || loading.value);

const isAllowModify = computed(
  () =>
    //建设和匠道身份且账户余额为0时为true(balance:账户余额)
    (userIdentity.value?.type === IdentityTypeEnum.CONSTRUCTION || userIdentity.value?.type === IdentityTypeEnum.ADMIN) &&
    originBalanceInfoList.value?.at(-1)?.balance == '0'
);

const initialValues = {
  openAwardSendType: {
    name: 'openAwardSendType',
    type: '3',
    category: '',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openProjectRecharge: {
    name: 'openProjectRecharge',
    type: '3',
    category: '',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openOrgRecharge: {
    name: 'openOrgRecharge',
    type: '3',
    category: '',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  awardSendTypeProject: {
    name: 'awardSendTypeProject',
    type: '3',
    category: '',
    value: '',
    open: '0',
    modelValue: false,
    field: 'value',
  },
  awardSendTypeOrg: {
    name: 'awardSendTypeOrg',
    type: '3',
    category: '',
    value: '',
    open: '0',
    modelValue: false,
    field: 'value',
  },
};

const { formValues, formRef, resetForm } = useForm({
  initialValues,
});

type ModelType = typeof formValues.value;
type ModelKey = keyof ModelType;

const awardSendType = ref('');

/** fetch data */
// whenBidLoaded(async () => {
// await
// 非建设单位 要想获取 充值与发放 同项目的建设单位设置配置信息 不用传orgId
runAsync({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: userIdentity.value?.type === IdentityTypeEnum.CONSTRUCTION && userIdentity.value?.orgId === sectionId.value ? sectionId.value : '',
});

runBalanceInfoAsync({ projectId: projectId.value ?? '', orgId: sectionId.value ?? '' });

// });

watch(
  [() => sectionId.value],
  () => {
    sectionInfo.value = getCurOrgAndProjectId!(2);
    // 非建设单位 要想获取 充值与发放 同项目的建设单位设置配置信息 不用传orgId
    runAsync({
      // deptId: departmentId,
      projectId: projectId.value,
      orgId: userIdentity.value?.type === IdentityTypeEnum.CONSTRUCTION && userIdentity.value?.orgId === sectionId.value ? sectionId.value : '',
    });

    runBalanceInfoAsync({ projectId: projectId.value ?? '', orgId: sectionId.value ?? '' });
  },
  { immediate: false } // 初始值已经在组件加载时处理了
);

/** transform from data to model */
watchTriggerable(
  originData,
  (value) => {
    if (value) {
      resetForm();
      const result = transformForm(value);
      assign(formValues.value, result);
      switch (true) {
        case formValues.value.awardSendTypeProject.modelValue:
          awardSendType.value = 'awardSendTypeProject';
          break;
        case formValues.value.awardSendTypeOrg.modelValue:
          awardSendType.value = 'awardSendTypeOrg';
          break;
        default:
          awardSendType.value = '';
      }
    }
  },
  { immediate: true }
);

/** transformer functions */
const transOpen = (value?: string) => Boolean(Number(value));
const transOpenReverse = (value: unknown) => (value ? '1' : '0');

/** transformers for modelValue and field [dataToModel, fieldToForm] */
const transformers: Record<ModelKey, [(value?: string) => unknown, (value: unknown) => unknown]> = {
  openAwardSendType: [transOpen, transOpenReverse],
  openProjectRecharge: [transOpen, transOpenReverse],
  openOrgRecharge: [transOpen, transOpenReverse],
  awardSendTypeProject: [Boolean, String],
  awardSendTypeOrg: [Boolean, String],
};

/** transform from data to model */
function transformForm(data: ReportConfigItem[]) {
  const entries = data?.map((item) => {
    const key = item.name as ModelKey;
    const transform = transformers[key]?.[0];
    const modelItem = formValues.value[key];
    const field = modelItem?.field as 'value' | 'open';
    const fieldValue = item[field];
    const value = { ...modelItem, ...item, modelValue: transform?.(fieldValue || '') ?? item.value };

    return [key, value];
  });

  return fromPairs(entries);
}

/** transform from field to form */
function transformFieldReverse(item: ReportConfigItem) {
  const key = item.name as ModelKey;
  const transform = transformers[key][1];
  const modelItem = formValues.value[key];
  const field = modelItem?.field;
  const fieldValue = modelItem.modelValue;

  const clonedItem = cloneDeep(item);
  assign(clonedItem, { [field]: transform(fieldValue || '') });
  return clonedItem;
}

const submitField = useDebounceFn(async (key: ModelKey) => {
  const item = cloneDeep(originData.value?.find((it) => it.name === key));
  let payload: Partial<ReportConfigItem>;
  if (item) {
    payload = transformFieldReverse(item);
  } else {
    const transform = transformers[key][1];
    const modelItem = formValues.value[key];
    const field = modelItem?.field as ModelKey;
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
}, 500);

function handleAwardSendTypeChange(val: unknown) {
  ElMessageBox.confirm('是否确认选择此方式发放奖励，确认选择后将无法进行修改！').then(() => {
    awardSendType.value = val as string;
    formValues.value[awardSendType.value as ModelKey].modelValue = true;
    submitField(val as ModelKey);
  });
}
</script>

<template>
  <div class="p-8 flex flex-col items-center">
    <el-form
      class="w-[768px]"
      :disabled="userIdentity?.type !== IdentityTypeEnum.CONSTRUCTION || !isEditable"
      v-loading="isLoading"
      ref="formRef"
      :model="formValues">
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>奖励发放方式</div>
          <el-switch
            :disabled="(!isAllowModify && !!awardSendType) || !sectionInfo.isOwnSection"
            v-model="formValues.openAwardSendType.modelValue"
            @change="submitField('openAwardSendType')" />
        </div>
        <el-text size="small">开启后以下人员可向所在项目账户进行充值</el-text>
      </el-form-item>
      <el-form-item v-if="formValues.openAwardSendType.modelValue">
        <div class="w-full flex flex-col">
          <el-radio-group
            class="flex flex-col !items-start"
            :disabled="(!isAllowModify && !!awardSendType) || !sectionInfo.isOwnSection"
            :model-value="awardSendType"
            @update:model-value="handleAwardSendTypeChange">
            <el-radio value="awardSendTypeProject">统一通过项目账户发放奖励（选择此方式后项目下所有标段的奖励都将通过此账户进行发放）</el-radio>
            <el-radio value="awardSendTypeOrg">通过各自标段账户发放奖励（选择此方式后各标段奖励都将通过各自标段账户进行发放）</el-radio>
          </el-radio-group>
        </div>
      </el-form-item>
      <template v-if="false && awardSendType === 'awardSendTypeProject'">
        <el-form-item>
          <div class="w-full flex flex-row justify-between">
            <div>项目账户资金充值</div>
            <div class="flex flex-row gap-2">
              <el-switch :disabled="!isEditable" v-model="formValues.openProjectRecharge.modelValue" @change="submitField('openProjectRecharge')" />
            </div>
          </div>
        </el-form-item>
        <el-form-item>
          <div class="w-full flex flex-row justify-between">
            <el-text size="small">开启后以下人员可向所在项目账户进行充值</el-text>
            <el-text size="small">人员动态</el-text>
          </div>
        </el-form-item>
        <el-form-item>
          <el-card class="w-full" shadow="never">
            <div class="w-full flex flex-row justify-between">
              <div class="flex flex-row items-center gap-4">
                <el-avatar></el-avatar>
                <div class="flex flex-col justify-center gap-2">
                  <div>张三</div>
                  <el-text size="small">部门/岗位/联系电话</el-text>
                </div>
              </div>
            </div>
          </el-card>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" plain class="w-full">+ 添加人员</el-button>
        </el-form-item>
      </template>
      <template v-if="false && awardSendType === 'awardSendTypeOrg'">
        <el-form-item>
          <div class="w-full flex flex-row justify-between">
            <div>标段账户资金充值</div>
            <div class="flex flex-row gap-2">
              <el-switch v-model="formValues.openOrgRecharge.modelValue" @change="submitField('openOrgRecharge')" />
            </div>
          </div>
        </el-form-item>
        <el-form-item>
          <div class="w-full flex flex-row justify-between">
            <el-text size="small">开启后以下人员可向所在标段账户进行充值</el-text>
            <el-text size="small">人员动态</el-text>
          </div>
        </el-form-item>
        <el-form-item>
          <el-card class="w-full" shadow="never">
            <div class="w-full flex flex-row justify-between">
              <div class="flex flex-row items-center gap-4">
                <el-avatar></el-avatar>
                <div class="flex flex-col justify-center gap-2">
                  <div>张三</div>
                  <el-text size="small">部门/岗位/联系电话</el-text>
                </div>
              </div>
            </div>
          </el-card>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" plain class="w-full">+ 添加人员</el-button>
        </el-form-item>
      </template>
    </el-form>
  </div>
</template>
