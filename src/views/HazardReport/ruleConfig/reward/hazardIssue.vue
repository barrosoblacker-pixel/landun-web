<script setup lang="ts">
// import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
// import { whenBidLoaded } from '@/utils/bid';
import { useRequest } from 'vue-request';
import { assign, cloneDeep, fromPairs, omit } from 'lodash';
// import hazardCategory from './components/hazardCategory.vue';
// import hazardType from './components/hazardType.vue';
import awardRule from './components/awardRule.vue';
import awardRuleNum from './components/awardRuleNum.vue';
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
import { computed, watch } from 'vue';
import { useDebounceFn, watchTriggerable } from '@vueuse/core';
import { AwardConfigItem, ReportConfigItem } from '@/data/hazardReport/hazard_reportType';
import { storeToRefs } from 'pinia';
import { ElMessage, ElMessageBox } from 'element-plus';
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
  openCategoryConfig: {
    name: 'openCategoryConfig',
    type: '2',
    category: '21',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openTypeConfig: {
    name: 'openTypeConfig',
    type: '2',
    category: '21',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openReportAwardConfig: {
    name: 'openReportAwardConfig',
    type: '2',
    category: '21',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openContinuousAcceptConfig: {
    name: 'openContinuousAcceptConfig',
    type: '2',
    category: '21',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openContinuousNotAcceptConfig: {
    name: 'openContinuousNotAcceptConfig',
    type: '2',
    category: '21',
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
    // console.log('originData ===>', value);
    if (value) {
      resetForm();
      const result = transformForm(value);
      assign(formValues.value, result);

      // 以下配置项 已隐藏 在获取数据匹配到未开启时 需主动开启
      // 开启隐患类别配置
      const openCategoryConfigItem = value?.find((item) => item.name === 'openCategoryConfig'); // 开启隐患类别配置
      if (!openCategoryConfigItem || (openCategoryConfigItem && openCategoryConfigItem?.open == '0')) {
        formValues.value.openCategoryConfig.modelValue = true;
        submitField('openCategoryConfig');
      }
      // 开启隐患类型配置
      const openTypeConfigItem = value?.find((item) => item.name === 'openTypeConfig');
      if (!openTypeConfigItem || (openTypeConfigItem && openTypeConfigItem?.open == '0')) {
        formValues.value.openTypeConfig.modelValue = true;
        submitField('openTypeConfig');
      }
    }
  },
  { immediate: true }
);

/** transformer functions */
const transOpen = (value?: string) => Boolean(Number(value));
const transOpenReverse = (value: unknown) => (value ? '1' : '0');

/** transformers for modelValue and field [dataToModel, fieldToForm] */
const transformers: Record<keyof ModelType, [(value?: string) => unknown, (value: unknown) => unknown]> = {
  openCategoryConfig: [transOpen, transOpenReverse],
  openTypeConfig: [transOpen, transOpenReverse],
  openReportAwardConfig: [transOpen, transOpenReverse],
  openContinuousAcceptConfig: [transOpen, transOpenReverse],
  openContinuousNotAcceptConfig: [transOpen, transOpenReverse],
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

// const shouldShowType = ref(false);
// const hazardTypeRef = ref();

// function openHazardType() {
//   shouldShowType.value = true;
// }

/** 奖励配置条目 */

const {
  data: awardData,
  runAsync: runAwardAsync,
  refreshAsync: refreshAwardAsync,
  loading: awardLoading,
} = useRequest(getAwardConfigList, {
  manual: true,
});

watchTriggerable(
  () => awardData.value?.data,
  (value) => {
    if (value) {
      awardModel1.value.length = 0;
      assign(
        awardModel1.value,
        value.filter((item) => item.type === '1')
      );

      awardModel2.value.length = 0;
      assign(
        awardModel2.value,
        value.filter((item) => item.type === '2')
      );

      awardModel3.value.length = 0;
      assign(
        awardModel3.value,
        value.filter((item) => item.type === '3')
      );
    }
  },
  {
    immediate: true,
  }
);

const {
  data: cateTypeData,
  loading: cateTypeLoading,
  runAsync: runGetCateTypeAsync,
  refreshAsync: refreshGetCateTypeAsync,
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
    value: item?.id?.toString(),
    disabled: Boolean(Number(item.selected)),
    children: item.pdTypeList?.map((it) => ({
      label: it.name,
      value: it?.id?.toString(),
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

const initialAwardNum = computed(() => ({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
  key: undefined,
  val: undefined,
}));

// 隐患问题举报奖励
const { formValues: awardModel1 } = useForm<AwardConfigItem[]>({
  initialValues: [],
});

function addAwardType1() {
  awardModel1.value.push(cloneDeep({ ...initialAward.value, type: '1' }));
}

// 连续采纳配置
const { formValues: awardModel2 } = useForm<AwardConfigItem[]>({
  initialValues: [],
});

function addAwardType2() {
  awardModel2.value.push(cloneDeep({ ...initialAwardNum.value, type: '2' }));
}

// 连续未采纳配置
const { formValues: awardModel3 } = useForm<AwardConfigItem[]>({
  initialValues: [],
});

function addAwardType3() {
  awardModel3.value.push(cloneDeep({ ...initialAwardNum.value, type: '3' }));
}

const submitAddAward = useDebounceFn(async (item: AwardConfigItem) => {
  // 检查 awardModel2 和 awardModel3 中是否有重复 key
  const keys2 = awardModel2.value.map((i) => i.key).filter(Boolean);
  const keys3 = awardModel3.value.map((i) => i.key).filter(Boolean);
  const duplicateKeys2 = keys2.filter((key, index) => keys2.indexOf(key) !== index);
  const duplicateKeys3 = keys3.filter((key, index) => keys3.indexOf(key) !== index);

  if (duplicateKeys2.length > 0 || duplicateKeys3.length > 0) {
    ElMessage({
      message: '存在重复的次数，请修改后再提交',
      type: 'error',
    });
    return;
  }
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
runAsync({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
  type: '2',
});

runGetCateTypeAsync({
  // deptId: deptId?.value,
  projectId: projectId.value,
  orgId: sectionId.value,
  categoryType: '1',
  businessType: '1',
  awardType: '1',
});

runAwardAsync({
  // deptId: deptId?.value,
  projectId: projectId?.value,
  orgId: sectionId?.value,
});
// });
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
      // deptId: deptId?.value,
      projectId: projectId.value,
      orgId: sectionId.value,
      categoryType: '1',
      businessType: '1',
      awardType: '1',
    });

    runAwardAsync({
      // deptId: deptId?.value,
      projectId: projectId?.value,
      orgId: sectionId?.value,
    });
  },
  { immediate: false } // 初始值已经在组件加载时处理了
);

const { isDisabled } = useDisabled();
</script>

<template>
  <div class="flex flex-col items-center">
    <el-form
      :disabled="isDisabled || !getCurOrgAndProjectId().isOwnSection"
      class="w-[780px]"
      v-loading="loading || addLoading || awardLoading || cateTypeLoading || addAwardLoading || deleteAwardLoading"
      ref="formRef"
      :mode="formValues">
      <!-- <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>开启隐患类别配置</div>
          <el-switch v-model="formValues.openCategoryConfig.modelValue" @change="submitField('openCategoryConfig')" />
        </div>
      </el-form-item>
      <el-form-item v-if="formValues.openCategoryConfig.modelValue">
        <hazardCategory
          :disabled="isDisabled || !getCurOrgAndProjectId().isOwnSection"
          label-name="隐患类型"
          type="1"
          @refresh="refreshGetCateTypeAsync" />
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>开启隐患类型配置</div>
          <div class="flex flex-row gap-2">
            <el-button :disabled="!formValues.openTypeConfig.modelValue" type="primary" link @click="openHazardType">立即配置</el-button>
            <el-switch v-model="formValues.openTypeConfig.modelValue" @change="submitField('openTypeConfig')" />
            <el-dialog title="类型配置" v-model="shouldShowType" destroy-on-close style="height: 80vh">
              <hazardType ref="hazardTypeRef" type="1" @refresh="refreshGetCateTypeAsync" />
            </el-dialog>
          </div>
        </div>
      </el-form-item> -->
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>开启隐患问题举报基础奖励配置</div>
          <el-switch v-model="formValues.openReportAwardConfig.modelValue" @change="submitField('openReportAwardConfig')" />
        </div>
      </el-form-item>
      <div v-if="formValues.openReportAwardConfig.modelValue" v-loading="awardLoading">
        <el-form-item v-for="item in awardModel1" :key="item.id ?? item.key">
          <awardRule
            v-model:key-name="item.key"
            v-model:val="item.val"
            prepend="单个"
            append="问题举报审核通过后可得奖励"
            :options="awardOptions"
            @save="submitAddAward(item)"
            @delete="deleteAward(item, awardModel1)" />
        </el-form-item>
      </div>
      <el-form-item v-if="formValues.openReportAwardConfig.modelValue">
        <el-button type="primary" plain class="w-full" @click="addAwardType1">+ 添加规则</el-button>
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>连续采纳配置</div>
          <el-switch v-model="formValues.openContinuousAcceptConfig.modelValue" @change="submitField('openContinuousAcceptConfig')" />
        </div>
        <el-text size="small"
          >例：如果单个问题配置的奖励为5蓝盾币，连续采纳奖励为6蓝盾币，那么当前触发连续采纳规则后用户最终可得到的奖励就是“5+6=11”蓝盾币</el-text
        >
      </el-form-item>
      <div v-if="formValues.openContinuousAcceptConfig.modelValue" v-loading="awardLoading">
        <el-form-item v-for="item in awardModel2" :key="item.id ?? item.key">
          <awardRuleNum
            v-model:key-name="item.key"
            v-model:val="item.val"
            prepend="举报的问题连续"
            append="次审核通过时，在基础奖励上额外增加"
            @save="submitAddAward(item)"
            @delete="deleteAward(item, awardModel2)" />
        </el-form-item>
      </div>
      <el-form-item v-if="formValues.openContinuousAcceptConfig.modelValue">
        <el-button type="primary" plain class="w-full" @click="addAwardType2">+ 添加规则</el-button>
      </el-form-item>
      <el-form-item>
        <div class="w-full flex flex-row justify-between">
          <div>连续未采纳配置</div>
          <el-switch v-model="formValues.openContinuousNotAcceptConfig.modelValue" @change="submitField('openContinuousNotAcceptConfig')" />
        </div>
        <el-text size="small"
          >例：如果单个问题配置的奖励为5蓝盾币，未连续采纳奖励减少1蓝盾币，那么当前触发未连续采纳事件后用户最终可得到的奖励就是“5-1=4”蓝盾币</el-text
        >
      </el-form-item>
      <div v-if="formValues.openContinuousNotAcceptConfig.modelValue" v-loading="awardLoading">
        <el-form-item v-for="item in awardModel3" :key="item.id ?? item.key">
          <awardRuleNum
            v-model:key-name="item.key"
            v-model:val="item.val"
            prepend="举报的问题连续"
            append="次审核未通过时，在基础奖励上额外减少"
            @save="submitAddAward(item)"
            @delete="deleteAward(item, awardModel3)" />
        </el-form-item>
      </div>
      <el-form-item v-if="formValues.openContinuousNotAcceptConfig.modelValue">
        <el-button type="primary" plain class="w-full" @click="addAwardType3">+ 添加规则</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>
