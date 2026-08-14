<script setup>
import { useUserStore } from '@/store/userStore';
// import { whenBidLoaded } from '@/utils/bid';
import { useRequest } from 'vue-request';
import { assign, cloneDeep, fromPairs, omit } from 'lodash';
import { useForm } from '@/composables/useForm';
import auditRule from './components/auditRule.vue';
import auditForm from './components/auditForm.vue';
import auditDetail from './components/auditDetail.vue';
import auditHandover from './components/auditHandover.vue';
import auditHistory from './components/auditHistory.vue';
// import { ComponentExposed } from 'vue-component-type-helpers';
import { useDisabled } from '../composables';
import { storeToRefs } from 'pinia';
import { computed, ref, watch } from 'vue';
import { useDebounceFn, watchTriggerable } from '@vueuse/core';
// import { ReportConfigItem } from '@/data/hazardReport/hazard_reportType';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  addAuditConfig,
  addHandover,
  addReportConfig,
  deleteAuditConfig,
  getAuditConfigList,
  getReportConfigList,
  updateAuditConfig,
} from '@/data/hazardReport/hazard_reportApi';
// import { IdentityTypeEnum } from '@/enums/global';
import { useSectionStore } from '@/store/sectionStore';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getCurOrgAndProjectId } from '@/utils/section';

const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { sectionId } = storeToRefs(useSectionStore());

const { data, loading, runAsync, refreshAsync } = useRequest(getReportConfigList, {
  manual: true,
});

const { runAsync: runAddAsync, loading: addLoading } = useRequest(addReportConfig, {
  manual: true,
  onSuccess: refreshAsync,
});

const {
  data: auditConfigData,
  loading: auditLoading,
  runAsync: runAuditConfigAsync,
  refreshAsync: refreshAuditConfigAsync,
} = useRequest(getAuditConfigList, {
  manual: true,
});

const { runAsync: runAddAuditAsync, loading: addAuditLoading } = useRequest(addAuditConfig, {
  manual: true,
  onSuccess: refreshAuditConfigAsync,
});

const { runAsync: runUpdateAuditAsync, loading: updateAuditLoading } = useRequest(updateAuditConfig, {
  manual: true,
  onSuccess: refreshAuditConfigAsync,
});

const { runAsync: runDeleteAuditAsync, loading: deleteAuditLoading } = useRequest(deleteAuditConfig, {
  manual: true,
  onSuccess: refreshAuditConfigAsync,
});

const { runAsync: runAddhandoverAsync, loading: addHandoverLoading } = useRequest(addHandover, {
  manual: true,
  onSuccess: refreshAuditConfigAsync,
});

const originData = computed(() => data.value?.data);
const orginAuditConfigData = computed(() => auditConfigData.value?.data);

const initialValues = {
  openHdAudit: {
    name: 'openHdAudit',
    type: '4',
    category: '41',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openComplaintAudit: {
    name: 'openComplaintAudit',
    type: '4',
    category: '42',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
  openReasonableAdjustmentAudit: {
    name: 'openReasonableAdjustmentAudit',
    type: '4',
    category: '43',
    value: '',
    open: '0',
    modelValue: false,
    field: 'open',
  },
};

const { formValues, formRef, resetForm } = useForm({ initialValues });

/** fetch data */
// whenBidLoaded(() => {
runAsync({
  // deptId: departmentId,
  projectId: projectId,
  orgId: sectionId,
});

runAuditConfigAsync({
  // deptId: departmentId,
  projectId: projectId,
  orgId: sectionId,
  used: '1',
});
// });
watch(
  [() => sectionId.value],
  () => {
    runAsync({
      // deptId: departmentId,
      projectId: projectId,
      orgId: sectionId,
    });

    runAuditConfigAsync({
      // deptId: departmentId,
      projectId: projectId,
      orgId: sectionId,
      used: '1',
    });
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
    }
  },
  { immediate: true }
);

/** transformer functions */
const transOpen = (value) => Boolean(Number(value));
const transOpenReverse = (value) => (value ? '1' : '0');

/** transformers for modelValue and field [dataToModel, fieldToForm] */
const transformers = {
  openHdAudit: [transOpen, transOpenReverse],
  openComplaintAudit: [transOpen, transOpenReverse],
  openReasonableAdjustmentAudit: [transOpen, transOpenReverse],
};

/** transform from data to model */
function transformForm(data) {
  const entries = data?.map((item) => {
    const key = item.name;
    const transform = transformers[key]?.[0];
    const modelItem = formValues.value[key];
    const field = modelItem?.field;
    const fieldValue = item[field];
    const value = { ...modelItem, ...item, modelValue: transform?.(fieldValue || '') ?? item.value };

    return [key, value];
  });

  return fromPairs(entries);
}

/** transform from field to form */
function transformFieldReverse(item) {
  const key = item.name;
  const transform = transformers[key][1];
  const modelItem = formValues.value[key];
  const field = modelItem?.field;
  const fieldValue = modelItem.modelValue;

  const clonedItem = cloneDeep(item);
  assign(clonedItem, { [field]: transform(fieldValue || '') });
  return clonedItem;
}

const submitField = useDebounceFn(async (key) => {
  const item = cloneDeep(originData.value?.find((it) => it.name === key));
  let payload;
  if (item) {
    payload = transformFieldReverse(item);
  } else {
    const transform = transformers[key][1];
    const modelItem = formValues.value[key];
    const field = modelItem?.field;
    const fieldValue = modelItem.modelValue;
    payload = { ...omit(modelItem, ['modelValue', 'field']), [field]: transform(fieldValue) };
  }

  // payload.deptId ??= departmentId;
  payload.projectId ??= projectId;
  payload.orgId ??= sectionId;

  runAddAsync(payload).then(() => {
    ElMessage({
      type: 'success',
      message: '修改成功',
    });
  });
}, 500);

// ------------------

const editingId = ref('');
const editingCategoryId = ref('');
const editingTypeId = ref('');
const editingType = ref('');

const shouldShowAuditDetail = ref(false);
const shouldShowAuditHandover = ref(false);
const shouldShowAuditHistory = ref(false);
const shouldShowAuditAdd = ref(false);

const auditAddRef = ref();
const auditHandoverRef = ref();
const auditHistoryRef = ref();

async function submitAuditAdd() {
  const result = await auditAddRef.value?.validate();
  if (result) {
    auditAddRef.value?.handleSubmit(async (fields) => {
      if (editingId.value) {
        await runUpdateAuditAsync(fields);
      } else {
        await runAddAuditAsync(fields);
      }
      ElMessage({
        message: '保存成功',
        type: 'success',
      });
      shouldShowAuditAdd.value = false;
    });
  }
}

async function submitAuditHandover() {
  const result = await auditHandoverRef.value?.validate();
  if (result) {
    auditHandoverRef.value?.handleSubmit(async (fields) => {
      const params = {
        ...fields,
        orgId,
        projectId,
      };
      await runAddhandoverAsync(params);
      ElMessage({
        message: '保存成功',
        type: 'success',
      });
      shouldShowAuditHandover.value = false;
    });
  }
}

async function deleteAudit(id) {
  await ElMessageBox.confirm('确认删除？');
  await runDeleteAuditAsync(id);
  ElMessage({
    message: '删除成功',
    type: 'success',
  });
}

function openAuditAdd(type, id = '') {
  if (id) {
    shouldShowAuditAdd.value = true;
    editingType.value = type;
    editingId.value = id;
    return;
  }

  // 检查是否已经存在该类型的审核配置
  const existingConfig = orginAuditConfigData.value?.find((it) => it.type === type);
  if (existingConfig) {
    ElMessage({
      type: 'warning',
      message: '该类型的审核配置已存在，无法重复新增',
    });
    return;
  }

  shouldShowAuditAdd.value = true;
  editingType.value = type;
  editingId.value = id;
}

function openAuditDetail(type, id = '') {
  shouldShowAuditDetail.value = true;
  editingType.value = type;
  editingId.value = id;
}

function openAuditHandover(id = '') {
  shouldShowAuditHandover.value = true;
  editingId.value = id;
}

function openAuditHistory(type, categoryId, typeId) {
  editingType.value = type;
  editingCategoryId.value = categoryId;
  editingTypeId.value = typeId;
  shouldShowAuditHistory.value = true;
}

function closeAll() {
  editingId.value = '';
  editingCategoryId.value = '';
  editingTypeId.value = '';
  editingType.value = '';
}

const { isDisabled } = useDisabled();
const formDisabled = computed(() => isDisabled.value || !getCurOrgAndProjectId().isOwnSection);
// const shouldShowProblem = computed(() => userIdentity.value?.type === IdentityTypeEnum.CONSTRUCTION_COMPANY);
</script>

<template>
  <!--h-full -->
  <div class="w-full h-screen">
    <div class="flex flex-row">
      <el-form
        ref="formRef"
        v-loading="loading || addLoading || auditLoading || addAuditLoading || deleteAuditLoading || updateAuditLoading || addHandoverLoading"
        :model="formValues"
        class="w-full p-4 flex flex-row"
        :disabled="formDisabled">
        <div class="p-8 w-64 h-screen border-r-[1px] border-[var(--el-menu-border-color)] border-solid">
          <el-form-item>
            <div class="w-full flex flex-row justify-between">
              <div>隐患问题审核</div>
              <el-switch :disabled="formDisabled" v-model="formValues.openHdAudit.modelValue" @change="submitField('openHdAudit')" />
            </div>
          </el-form-item>
          <el-form-item>
            <div class="w-full flex flex-row justify-between">
              <div>投诉审核</div>
              <el-switch :disabled="formDisabled" v-model="formValues.openComplaintAudit.modelValue" @change="submitField('openComplaintAudit')" />
            </div>
          </el-form-item>
          <el-form-item>
            <div class="w-full flex flex-row justify-between">
              <div>合理化建议审核</div>
              <el-switch
                :disabled="formDisabled"
                v-model="formValues.openReasonableAdjustmentAudit.modelValue"
                @change="submitField('openReasonableAdjustmentAudit')" />
            </div>
          </el-form-item>
        </div>
        <div class="p-8 flex-1" v-loading="loading">
          <div v-if="formValues.openHdAudit.modelValue">
            <el-form-item>
              <div class="w-full flex flex-row justify-between">
                <div>隐患问题审核</div>
              </div>
              <el-text size="small">开启后举报的隐患问题将由以下人员进行审核</el-text>
            </el-form-item>
            <el-form-item>
              <div class="w-full flex flex-col">
                <el-button
                  :disabled="formDisabled || orginAuditConfigData?.some((it) => it.type === '1')"
                  class="w-36"
                  type="primary"
                  @click="openAuditAdd('1')">
                  新增审核
                </el-button>
              </div>
            </el-form-item>
            <div class="grid grid-cols-2 gap-4">
              <el-form-item v-for="item in orginAuditConfigData?.filter((it) => it.type === '1')" :key="item.id">
                <auditRule
                  :item="item"
                  :disabled="formDisabled"
                  @open-detail="openAuditDetail('1', item.id)"
                  @open-handover="openAuditHandover(item.id)"
                  @open-history="openAuditHistory('1', item?.categoryId, item?.typeId)"
                  @open-edit="openAuditAdd('1', item.id)"
                  @delete="deleteAudit(item.id)" />
              </el-form-item>
            </div>
          </div>

          <div v-if="formValues.openComplaintAudit.modelValue">
            <el-form-item>
              <div class="w-full flex flex-row justify-between">
                <div>投诉审核</div>
              </div>
              <el-text size="small">开启后用户提交的投诉问题将由以下人员进行审核</el-text>
            </el-form-item>
            <el-form-item>
              <div class="w-full flex flex-col">
                <el-button :disabled="formDisabled" class="w-36" type="primary" @click="openAuditAdd('2')">新增审核</el-button>
              </div>
            </el-form-item>
            <div class="grid grid-cols-2 gap-4">
              <el-form-item v-for="item in orginAuditConfigData?.filter((it) => it.type === '2')" :key="item.id">
                <auditRule
                  :item="item"
                  :disabled="formDisabled"
                  @open-detail="openAuditDetail('2', item.id)"
                  @open-handover="openAuditHandover(item.id)"
                  @open-history="openAuditHistory('2', item?.categoryId, item?.typeId)"
                  @open-edit="openAuditAdd('2', item.id)"
                  @delete="deleteAudit(item.id)" />
              </el-form-item>
            </div>
          </div>

          <div v-if="formValues.openReasonableAdjustmentAudit.modelValue">
            <el-form-item>
              <div class="w-full flex flex-row justify-between">
                <div>合理化建议审核</div>
              </div>
              <el-text size="small">开启后用户提交的合理化建议问题将由以下人员进行审核</el-text>
            </el-form-item>
            <el-form-item>
              <div class="w-full flex flex-col">
                <el-button :disabled="formDisabled" class="w-36" type="primary" @click="openAuditAdd('3')">新增审核</el-button>
              </div>
            </el-form-item>
            <div class="grid grid-cols-2 gap-4">
              <el-form-item v-for="item in orginAuditConfigData?.filter((it) => it.type === '3')" :key="item.id">
                <auditRule
                  :item="item"
                  :disabled="formDisabled"
                  @open-detail="openAuditDetail('3', item.id)"
                  @open-handover="openAuditHandover(item.id)"
                  @open-history="openAuditHistory('3', item.categoryId, item.typeId)"
                  @open-edit="openAuditAdd('3', item.id)"
                  @delete="deleteAudit(item.id)" />
              </el-form-item>
            </div>
          </div>
        </div>
      </el-form>
      <DefaultDialog width="40%" :title="editingId ? '编辑审核' : '新增审核'" v-model="shouldShowAuditAdd" destroy-on-close @closed="closeAll">
        <auditForm ref="auditAddRef" :origin-id="editingId" :origin-type="editingType" :category-type="editingType" />
        <template #footer>
          <div class="flex flex-row justify-center">
            <el-button :loading="addAuditLoading || updateAuditLoading" @click="shouldShowAuditAdd = false">取消</el-button>
            <el-button :loading="addAuditLoading || updateAuditLoading" type="primary" @click="submitAuditAdd()">应用</el-button>
          </div>
        </template>
      </DefaultDialog>
      <DefaultDialog width="40%" title="详情" v-model="shouldShowAuditDetail" destroy-on-close @closed="closeAll">
        <auditDetail :origin-id="editingId" :category-type="editingType" />
      </DefaultDialog>
      <DefaultDialog width="40%" title="工作交接" v-model="shouldShowAuditHandover" destroy-on-close @closed="closeAll">
        <auditHandover :origin-id="editingId" ref="auditHandoverRef" />
        <template #footer>
          <div class="flex flex-row justify-center">
            <el-button :loading="addHandoverLoading" @click="shouldShowAuditHandover = false">取消</el-button>
            <el-button :loading="addHandoverLoading" type="primary" @click="submitAuditHandover()">应用</el-button>
          </div>
        </template>
      </DefaultDialog>
      <DefaultDialog width="40%" title="历史配置" v-model="shouldShowAuditHistory" destroy-on-close @closed="closeAll">
        <auditHistory ref="auditHistoryRef" :category-id="editingCategoryId" :type-id="editingTypeId" :type="editingType" />
      </DefaultDialog>
    </div>
  </div>
</template>
