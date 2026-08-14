<script setup lang="ts">
import { getModelProcessConfigApi } from '@/data/globalData';
import DefaultDialog from './DefaultDialog.vue';
import { type ApprovalFlowModuleEnum } from '@/enums/global';
import { ref } from 'vue';
import { ApprovalFlowConfigVo } from '@/types/global';
import { useLoading } from '@/composables/useLoading';
import { submitApproval, validateApproval } from '@/data/ProcessManagement/ProcessManagementApi';
import { ElMessage } from 'element-plus';
const { loading, wrapLoading } = useLoading();
const modelOpen = ref<boolean>(false);
const selectedModelName = ref<ApprovalFlowModuleEnum | undefined>(undefined);
const configList = ref<ApprovalFlowConfigVo[]>([]);
const props = withDefaults(defineProps<{ toBody?: boolean; buttonText?: string; modelName: ApprovalFlowModuleEnum; callback: () => string[] }>(), {
  buttonText: '提交审核',
  callback: () => [],
  toBody: false,
});
const emits = defineEmits<{ (e: 'submit-success'): void }>();

const handleGetConfigList = (model: ApprovalFlowModuleEnum) => {
  modelOpen.value = true;
  wrapLoading(async () => {
    await getModelProcessConfigApi(model).then((result) => {
      configList.value = result?.data ?? [];
    });
  });
};

const handleSubmitApproval = () => {
  wrapLoading(async () => {
    const result: ApiResult<boolean> = (await validateApproval(selectedModelName.value)) as ApiResult<boolean>;
    if (!result.data) {
      ElMessage.error('暂无审批权限');
      handleCancel();
      return;
    }
    const ids = props.callback();
    const params = { approvalManagementId: selectedModelName.value, processModeId: props.modelName, ids: ids };
    await submitApproval(params).then(() => {
      ElMessage.success('提交成功');
      handleCancel();
      emits('submit-success');
    });
  });
};

const handleCancel = () => {
  configList.value = [];
  modelOpen.value = false;
  selectedModelName.value = undefined;
};

defineExpose({
  trigger: () => handleGetConfigList(props.modelName),
});
</script>
<template>
  <div class="flex items-center">
    <el-button plain @click="() => handleGetConfigList(modelName)" v-bind="$attrs">{{ buttonText }}</el-button>
    <div class="btn">
      <DefaultDialog destroy-on-close v-model="modelOpen" :before-close="handleCancel" title="选择审批流程" :append-to-body="toBody">
        <el-select v-model="selectedModelName" v-loading="loading">
          <el-option v-for="item in configList" :key="item.id" :label="item.approveName" :value="item.id" />
        </el-select>
        <template #footer>
          <el-button :disabled="loading" @click="handleCancel">{{ '取消' }}</el-button>
          <el-button :disabled="!selectedModelName || loading" type="primary" @click="handleSubmitApproval">{{ '确定' }}</el-button>
        </template>
      </DefaultDialog>
    </div>
  </div>
</template>
