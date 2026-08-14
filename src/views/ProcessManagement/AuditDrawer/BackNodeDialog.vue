<template>
  <el-dialog title="退回" :model-value="backModelOpen" :width="950" :before-close="formReset" destroy-on-close>
    <el-form ref="formRef" :model="backForm" :inline="true" :rules="rules" label-width="100px">
      <el-form-item label="退回节点" prop="sortPlus" style="width: 100%">
        <el-select v-model="backForm.sortPlus" placeholder="请选择" clearable>
          <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="退回原因" prop="remark" style="width: 100%">
        <el-input v-model="backForm.remark" placeholder="请输入" type="textarea" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleBackCancel">取 消</el-button>
      <el-button type="primary" @click="handleBackSave">确 定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { reactive, ref } from 'vue';

defineProps({
  options: {
    type: Array,
    default: () => [],
  },
});
// 退回弹窗开关
const backModelOpen = ref(false);
// 退回表单信息
const backForm = ref({});
// form表单实例
const formRef = ref();
const emits = defineEmits(['change']);
// 校验规则
const rules = reactive({
  remark: [{ required: true, message: '审核结果不能为空', trigger: 'change' }],
  sortPlus: [{ required: true, message: '审核人不能为空', trigger: 'change' }],
});

// 表单初始化
const formReset = () => {
  formRef.value.resetFields();
  backModelOpen.value = false;
};

// 退回节点dialog
const handleBackSave = () => {
  const backFormData = backForm.value;
  emits('change', backFormData || {});
  formReset();
};

// 退回节点dialog
const handleBackCancel = () => {
  backModelOpen.value = false;
  formRef.value.resetFields();
  backForm.value = {};
};

defineExpose({
  open: () => (backModelOpen.value = true),
  init: (val) => (backForm.value.remark = val),
});
</script>
