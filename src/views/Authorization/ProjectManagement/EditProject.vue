<script setup lang="ts">
import { useForm } from '@/composables/useForm';
import { useGetProjectTypeList } from '@/data/management';
import { useGetSupervisionList } from '@/data/supervision';
import { SupervisionType } from '@/enums/auth';
import { computed, onMounted } from 'vue';
import { useProjectManagement } from './composable';
import { useGetProjectDetail, type AddProjectParams } from '@/data/project';
import { arrayToTree } from '@/utils/utils';

const emit = defineEmits<{
  submit: [value: AddProjectParams];
}>();

const { editingSupervisionId, editingProjectId } = useProjectManagement();

const { getProjectDetailResult, getProjectDetailLoading, getProjectDetail } = useGetProjectDetail();

const { getProjectTypeListResult, getProjectTypeListLoading, getProjectTypeList } = useGetProjectTypeList();

const { getSupervisionListResult, getSupervisionListLoading, getSupervisionList } = useGetSupervisionList();

const { formRef, formValues, createRules, submit } = useForm({
  initialValues() {
    return {
      id: getProjectDetailResult.value?.data.id ?? undefined,
      regulatoryUnit: getProjectDetailResult.value?.data.regulatoryUnit ?? '',
      name: getProjectDetailResult.value?.data.name ?? '',
      supervisionId: editingSupervisionId.value ?? '',
      type: getProjectDetailResult.value?.data.type ?? '',
      projectApplication: false,
      sort: getProjectDetailResult.value?.data.sort ?? 0,
    };
  },
  onSubmit(values) {
    emit('submit', values);
  },
});

const rules = createRules({
  supervisionId: [{ required: true, message: '请选择质量安全监督单位' }],
  type: [{ required: true, message: '请选择项目类型' }],
  name: [{ required: true, message: '请输入项目名称' }],
});

onMounted(() => {
  if (editingProjectId.value) {
    getProjectDetail({ id: editingProjectId.value });
  }

  getProjectTypeList({
    managementDifferentiation: 'PROJECT',
  });

  getSupervisionList({ type: SupervisionType.INDUSTRY_SUPERVISION });
});

const isLoading = computed(() => getProjectDetailLoading.value || getProjectTypeListLoading.value || getSupervisionListLoading.value);

defineExpose({
  submit,
});
</script>

<template>
  <div>
    <el-form v-loading="isLoading" ref="formRef" :model="formValues" :rules="rules" label-position="top">
      <div class="grid grid-cols-2 gap-4">
        <el-form-item label="质量安全监督单位" prop="supervisionId">
          <el-select v-model="formValues.supervisionId" placeholder="请选择">
            <el-option v-for="item of getSupervisionListResult?.data" :label="item.name" :value="item.id" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="项目类型" prop="type">
          <!-- <el-select v-model="formValues.type" placeholder="请选择">
            <el-option
              v-for="item of arrayToTree(getProjectTypeListResult?.data ?? [])"
              :label="item.managementTypeName"
              :value="item.id"
              :key="item.id"></el-option>
          </el-select> -->
          <el-tree-select
            v-model="formValues.type"
            node-key="id"
            placeholder="选择项目类型"
            :data="arrayToTree(getProjectTypeListResult?.data ?? [])"
            default-expand-all
            :check-strictly="true"
            :expand-on-click-node="false"
            :props="{ label: 'managementTypeName', children: 'children' }" />
        </el-form-item>
        <el-form-item label="项目监管单位（项目法人）" prop="regulatoryUnit">
          <el-input v-model="formValues.regulatoryUnit" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="formValues.name" placeholder="请输入" />
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>
