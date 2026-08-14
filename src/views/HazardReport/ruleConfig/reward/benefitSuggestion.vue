<script setup lang="ts">
// import { useUserStore } from '@/store/userStore';
// import { whenBidLoaded } from '@/utils/bid';
import { useRequest } from 'vue-request';
import { assign, cloneDeep, fromPairs, omit } from 'lodash';
import hazardCategory from './components/hazardCategory.vue';
import hazardType from './components/hazardType.vue';
import awardRule from './components/awardRule.vue';
import { useForm } from '@/composables/useForm';
import { useDisabled } from '../composables';
import {
  addAwardConfig,
  addReportConfig,
  deleteAwardConfig,
  getAwardConfigList,
  getCategoryTypeConfigRemoveList,
  getReportConfigList,
} from '@/data/hazardReport/hazard_reportApi';
import { computed, ref, watch } from 'vue';
import { useDebounceFn, watchTriggerable } from '@vueuse/core';
import { AwardConfigItem, ReportConfigItem } from '@/data/hazardReport/hazard_reportType';
import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { getCurOrgAndProjectId } from '@/utils/section';

// const { userIdentity } = storeToRefs(useUserStore());
// const { orgId, departmentId, projectId } = userIdentity.value || {};
const { projectId, sectionId } = storeToRefs(useSectionStore());

const { data, loading, runAsync, refreshAsync } = useRequest(getReportConfigList, {
  manual: true,
});

const { runAsync: runAddAsync, loading: addLoading } = useRequest(addReportConfig, {
  manual: true,
  onSuccess: () => {
    refreshAsync();
    refreshGetCateTypeAsync();
  },
});

const originData = computed(() => data.value?.data);

const initialValues = {
  openReasonableAdjustmentCategoryConfig: {
    name: 'openReasonableAdjustmentCategoryConfig',
    type: '2',
    category: '23',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openReasonableAdjustmentTypeConfig: {
    name: 'openReasonableAdjustmentTypeConfig',
    type: '2',
    category: '23',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openReasonableAdjustmentAwardConfig: {
    name: 'openReasonableAdjustmentAwardConfig',
    type: '2',
    category: '23',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
};

const { formValues, formRef, resetForm } = useForm({
  initialValues,
});

type ModelType = typeof formValues.value;

/** transform from data to model */
watchTriggerable(
  originData,
  (value) => {
    if (value) {
      resetForm();
      const result = transformForm(value);
      assign(formValues.value, result);
    }
  },
  { immediate: true }
);

/** transformer functions */
const transOpen = (value?: string) => Boolean(Number(value));
const transOpenReverse = (value: unknown) => (value ? '1' : '0');

/** transformers for modelValue and field [dataToModel, fieldToForm] */
const transformers: Record<keyof ModelType, [(value?: string) => unknown, (value: unknown) => unknown]> = {
  openReasonableAdjustmentCategoryConfig: [transOpen, transOpenReverse],
  openReasonableAdjustmentTypeConfig: [transOpen, transOpenReverse],
  openReasonableAdjustmentAwardConfig: [transOpen, transOpenReverse],
};

/** transform from data to model */
function transformForm(data: ReportConfigItem[]) {
  const entries = data?.map((item) => {
    const key = item.name as keyof ModelType;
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
  const key = item.name as keyof ModelType;
  const transform = transformers[key][1];
  const modelItem = formValues.value[key];
  const field = modelItem?.field;
  const fieldValue = modelItem.modelValue;

  const clonedItem = cloneDeep(item);
  assign(clonedItem, { [field]: transform(fieldValue || '') });
  return clonedItem;
}

const submitField = useDebounceFn(async (key: keyof ModelType) => {
  const item = cloneDeep(originData.value?.find((it) => it.name === key));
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
}, 500);

/** ----------- 隐患类型 ----------- */

const shouldShowType = ref(false);
const hazardTypeRef = ref();

function openHazardType() {
  shouldShowType.value = true;
}

/** 奖励配置条目 */

const {
  data: awardData,
  loading: awardLoading,
  runAsync: runAwardAsync,
  refreshAsync: refreshAwardAsync,
} = useRequest(getAwardConfigList, {
  manual: true,
});

watchTriggerable(
  () => awardData.value?.data,
  (value) => {
    if (value) {
      awardModel5.value.length = 0;
      assign(
        awardModel5.value,
        value.filter((item) => item.type === '5')
      );
    }
  },
  {
    immediate: true,
  }
);

const {
  data: cateTypeData,
  runAsync: runGetCateTypeAsync,
  refreshAsync: refreshGetCateTypeAsync,
  loading: cateTypeLoading,
} = useRequest(getCategoryTypeConfigRemoveList, {
  manual: true,
});

const { runAsync: runAddAwardAsync, loading: addAwardLoading } = useRequest(addAwardConfig, {
  manual: true,
  onSuccess: refreshAwardAsync,
});

const { runAsync: runDeleteAwardAsync, loading: deleteAwardLoading } = useRequest(deleteAwardConfig, {
  manual: true,
  onSuccess: refreshAwardAsync,
});

const awardOptions = computed(() =>
  cateTypeData.value?.data.map((item) => ({
    label: item.name,
    value: item.id?.toString(),
    disabled: Boolean(Number(item.selected)),
    children: item.pdTypeList?.map((it) => ({
      label: it.name,
      value: it.id?.toString(),
      disabled: Boolean(Number(it.selected)),
    })),
  }))
);

// 默认配置条目
const initialAward = computed(() => ({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
  key: undefined,
  val: undefined,
}));

// 隐患问题举报奖励
const { formValues: awardModel5 } = useForm<AwardConfigItem[]>({
  initialValues: [],
});

function addAwardType5() {
  awardModel5.value.push(cloneDeep({ ...initialAward.value, type: '5' }));
}

const submitAddAward = useDebounceFn(async (item: AwardConfigItem) => {
  await runAddAwardAsync(item);
  ElMessage({
    message: '保存成功',
    type: 'success',
  });
  await refreshGetCateTypeAsync();
}, 500);

async function deleteAward(item: AwardConfigItem, model: AwardConfigItem[]) {
  if (item.id) {
    await ElMessageBox.confirm('确认删除？');
    await runDeleteAwardAsync(item.id);
    ElMessage({
      message: '删除成功',
      type: 'success',
    });
    await refreshGetCateTypeAsync();
  } else {
    const index = model?.findIndex((it) => item === it);
    if (typeof index === 'number') {
      model?.splice(index, 1);
    }
  }
}

/** fetch data */
// whenBidLoaded(async () => {
// await
runAsync({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
  type: '2',
});

runGetCateTypeAsync({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
  categoryType: '3',
  businessType: '1',
});

runAwardAsync({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
});
watch(
  [() => sectionId.value],
  () => {
    runAsync({
      // deptId: departmentId,
      projectId: projectId.value,
      orgId: sectionId.value,
      type: '2',
    });

    runGetCateTypeAsync({
      // deptId: departmentId,
      projectId: projectId.value,
      orgId: sectionId.value,
      categoryType: '3',
      businessType: '1',
    });

    runAwardAsync({
      // deptId: departmentId,
      projectId: projectId.value,
      orgId: sectionId.value,
    });
  },
  { immediate: false } // 初始值已经在组件加载时处理了
);
const { isDisabled } = useDisabled();
</script>

<template>
  <div class="p-8 flex flex-col items-center">
    <el-form
      class="w-[780px]"
      ref="formRef"
      v-loading="loading || addLoading || awardLoading || cateTypeLoading || addAwardLoading || deleteAwardLoading"
      :model="formValues"
      :disabled="isDisabled || !getCurOrgAndProjectId().isOwnSection">
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>开启合理化建议类别配置</div>
          <el-switch
            v-model="formValues.openReasonableAdjustmentCategoryConfig.modelValue"
            @change="submitField('openReasonableAdjustmentCategoryConfig')" />
        </div>
      </el-form-item>
      <el-form-item v-if="formValues.openReasonableAdjustmentCategoryConfig.modelValue">
        <hazardCategory
          :disabled="isDisabled || !getCurOrgAndProjectId().isOwnSection"
          label-name="建议类型"
          type="3"
          @refresh="refreshGetCateTypeAsync" />
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>开启建议类型配置</div>
          <div class="flex flex-row gap-2">
            <el-button type="primary" link @click="openHazardType">立即配置</el-button>
            <el-switch
              v-model="formValues.openReasonableAdjustmentTypeConfig.modelValue"
              @change="submitField('openReasonableAdjustmentTypeConfig')" />
            <el-dialog title="类型配置" v-model="shouldShowType" destroy-on-close style="height: 80vh">
              <hazardType ref="hazardTypeRef" type="3" @refresh="refreshGetCateTypeAsync" />
            </el-dialog>
          </div>
        </div>
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>合理化基础奖励配置</div>
          <el-switch
            v-model="formValues.openReasonableAdjustmentAwardConfig.modelValue"
            @change="submitField('openReasonableAdjustmentAwardConfig')" />
        </div>
      </el-form-item>
      <div v-if="formValues.openReasonableAdjustmentAwardConfig.modelValue" v-loading="awardLoading">
        <el-form-item v-for="item in awardModel5" :key="item.id ?? item.key">
          <awardRule
            v-model:key-name="item.key"
            v-model:val="item.val"
            prepend="单个"
            append="问题投诉审核通过后可得奖励"
            :options="awardOptions"
            @save="submitAddAward(item)"
            @delete="deleteAward(item, awardModel5)" />
        </el-form-item>
      </div>
      <el-form-item>
        <el-button type="primary" plain class="w-full" @click="addAwardType5">+ 添加规则</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>
