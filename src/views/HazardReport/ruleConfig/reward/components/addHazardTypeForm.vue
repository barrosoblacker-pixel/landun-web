<script setup lang="ts">
import { useForm } from '@/composables/useForm';
import { ReportConfigItem } from '@/data/hazardReport/hazard_reportType';
import { FormRules } from 'element-plus';

const props = defineProps<{
  categoryId: string;
  originData?: ReportConfigItem | null;
}>();

const initialValues = {
  id: props.originData?.id,
  name: props.originData?.name,
  categoryId: props.categoryId,
  type: '1',
};

const { formValues, formRef, validate, handleSubmit } = useForm({
  initialValues,
});

const rules: FormRules<typeof initialValues> = {
  name: { trigger: 'blur', required: true, message: '名称不能为空' },
};

defineExpose({
  validate,
  handleSubmit,
});
</script>

<template>
  <div>
    <el-form ref="formRef" :model="formValues" :rules="rules">
      <el-form-item label-position="top" label="类型名称" prop="name">
        <el-input v-model="formValues.name" placeholder="请输入" />
      </el-form-item>
    </el-form>
  </div>
</template>
