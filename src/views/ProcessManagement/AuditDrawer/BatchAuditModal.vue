<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref, defineProps, defineEmits, watch } from 'vue';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
});

const formRef = ref(null);
const auditForm = ref({
  result: '',
  remark: '',
});

const emit = defineEmits(['update:open', 'confirm']);
const dialogVisible = ref(false);

const rules = ref({
  result: [{ required: true, message: '请选择审核结果', trigger: 'change' }],
});

watch(
  () => props.open,
  (newVal) => {
    dialogVisible.value = newVal;
    if (newVal) {
      auditForm.value = { result: '', remark: '' };
      formRef.value?.clearValidate();
    }
  },
  { immediate: true }
);

watch(
  () => dialogVisible.value,
  (newVal) => {
    if (!newVal) emit('update:open', false);
  }
);

const handleConfirm = async () => {
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  emit('confirm', auditForm.value);
  handleClose();
};

const handleClose = () => {
  dialogVisible.value = false;
};
</script>

<template>
  <DefaultDialog v-model="dialogVisible" title="批量审核" width="360px" @close="handleClose" class="batch-audit-modal" append-to-body>
    <el-form :model="auditForm" :rules="rules" ref="formRef" label-width="80px" class="mt-10px">
      <el-form-item label="审核结果" prop="result" required>
        <el-select v-model="auditForm.result" placeholder="请选择" class="w-full">
          <el-option label="通过" value="BY_STATUS" />
          <el-option label="不通过" value="NOT_PASS" />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer flex justify-center gap-15px">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<style scoped lang="scss">
:deep(.batch-audit-modal) {
  .el-dialog__header {
    background: #fafafa;
    border-bottom: 1px solid #eee;
  }
  .el-dialog__body {
    padding: 20px 25px;
  }
  .el-form-item {
    margin-bottom: 20px;
  }
}
</style>
