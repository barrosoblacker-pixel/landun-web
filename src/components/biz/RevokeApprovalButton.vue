<script setup lang="ts">
import { type ApprovalFlowModuleEnum } from '@/enums/global';
import { ref } from 'vue';
import { ApprovalFlowConfigVo } from '@/types/global';
import { useLoading } from '@/composables/useLoading';
import { revokeApproval } from '@/data/ProcessManagement/ProcessManagementApi';
import { ElMessage } from 'element-plus';
const { loading, wrapLoading } = useLoading();
const modelOpen = ref<boolean>(false);
const selectedModelName = ref<ApprovalFlowModuleEnum | undefined>(undefined);
const configList = ref<ApprovalFlowConfigVo[]>([]);
const props = withDefaults(defineProps<{ buttonText?: string; modelName: ApprovalFlowModuleEnum; callback: () => string[] }>(), {
  buttonText: '撤销审核',
  callback: () => [],
});
const emits = defineEmits<{ (e: 'submit-success'): void }>();

const handleSubmitApproval = async () => {
  wrapLoading(async () => {
    const ids = props.callback();
    const params = { modelName: props.modelName, ids: ids };
    await revokeApproval(params).then(() => {
      ElMessage.success('撤销成功');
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
  trigger: () => handleSubmitApproval(),
});
</script>
<template>
  <el-button plain :disabled="loading" @click="() => handleSubmitApproval()" v-bind="$attrs">{{ buttonText }}</el-button>
</template>
