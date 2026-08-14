<script setup lang="ts">
import { useForm } from '@/composables/useForm';
import { ReportConfigItem } from '@/data/hazardReport/hazard_reportType';
import { FormRules } from 'element-plus';

const props = defineProps<{
  originData?: ReportConfigItem | null;
  type: string;
}>();

// const emit = defineEmits<{
//   submit: [value: object];
// }>();

const initialValues = {
  id: props.originData?.id,
  name: props.originData?.name,
  type: props.type,
};

const { formValues, formRef, validate, handleSubmit } = useForm({
  initialValues,
});

const rules: FormRules<typeof initialValues> = {
  name: { trigger: 'blur', required: true, message: '隐患类别名称不能为空' },
};

defineExpose({
  validate,
  handleSubmit,
});
</script>

<template>
  <div>
    <el-form ref="formRef" :model="formValues" :rules="rules">
      <el-form-item label-position="top" label="类别名称" prop="name">
        <el-input v-model="formValues.name" placeholder="请输入" />
      </el-form-item>
    </el-form>
  </div>
</template>
