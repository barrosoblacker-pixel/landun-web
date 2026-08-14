<template>
  <DefaultDialog
    :title="isEditCode ? '编辑编码' : '新增编码'"
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    destroy-on-close
    width="450px"
    @close="handleClose">
    <el-form :model="form" label-position="top">
      <el-form-item label="" prop="code" :rules="[{ required: true, message: '请输入编码' }]">
        <el-input v-model="form.code" placeholder="用于设备编码的生成，仅支持输入两位数例：00、01、99" maxlength="2" @blur="formatCode" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="loading" @click="submitForm">确定</el-button>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { codeManagementAdd, codeManagementEdit } from '@/data/codeManagement/codeManagement';

const props = defineProps({
  modelValue: Boolean,
  type: String, // HOMEWORK_OCCUPATION 或 DEVICE_TYPE
  row: {
    type: Object,
    default: () => ({}),
  },
  orgId: String, // 获取不到时 会直接不传
});

const emit = defineEmits(['update:modelValue', 'success']);

const loading = ref(false);
const form = ref({
  code: '',
  correlationId: '',
  orgId: '',
  type: '',
});

const isEditCode = computed(() => !!props.row.codeId);

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      form.value = {
        code: props.row.codeId || '',
        correlationId: props.row.id,
        correlationName: props.row.managementTypeName,
        orgId: props.orgId,
        type: props.type,
      };
    }
  }
);

const formatCode = () => {
  if (form.value.code && form.value.code.length === 1 && !isNaN(form.value.code)) {
    form.value.code = '0' + form.value.code;
  }
};

const handleClose = () => {
  emit('update:modelValue', false);
};

const submitForm = async () => {
  if (!form.value.code) {
    ElMessage.warning('请输入编码');
    return;
  }
  if (!/^\d{2}$/.test(form.value.code)) {
    ElMessage.warning('编码必须为两位数字');
    return;
  }

  loading.value = true;
  try {
    const apiFunc = isEditCode.value ? codeManagementEdit : codeManagementAdd;
    const res = await apiFunc(form.value);
    if (res.code == '200') {
      ElMessage.success(isEditCode.value ? '编辑成功' : '新增成功');
      handleClose();
      emit('success');
    }
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};
</script>
