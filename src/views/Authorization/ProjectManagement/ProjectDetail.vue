<script setup lang="ts">
import { useGetProjectDetail } from '@/data/project';
import { useProjectManagement } from './composable';
import { useGetSupervisionDetail } from '@/data/supervision';
import { computed, onMounted } from 'vue';
import { useGetProjectTypeDetail } from '@/data/management';

const { editingSupervisionId, editingProjectId } = useProjectManagement();

const { getSupervisionDetailResult, getSupervisionDetailLoading, getSupervisionDetail } = useGetSupervisionDetail();
const { getProjectDetailResult, getProjectDetailLoading, getProjectDetail } = useGetProjectDetail();
const { getProjectTypeDetailResult, getProjectTypeDetailLoading, getProjectTypeDetail } = useGetProjectTypeDetail();

const isLoading = computed(() => getSupervisionDetailLoading.value || getProjectDetailLoading.value || getProjectTypeDetailLoading.value);

onMounted(async () => {
  getSupervisionDetail({ id: editingSupervisionId.value! });
  await getProjectDetail({ id: editingProjectId.value! });
  getProjectTypeDetail({ id: getProjectDetailResult.value?.data.type as string });
});
</script>

<template>
  <div v-loading="isLoading" class="grid grid-cols-2">
    <el-form-item label="行业监管单位：">{{ getSupervisionDetailResult?.data.name }}</el-form-item>
    <el-form-item label="项目类型：">{{ getProjectTypeDetailResult?.data?.managementTypeName ?? '-' }}</el-form-item>
    <el-form-item class="col-span-2" label="项目监管单位名称：">{{ getProjectDetailResult?.data.regulatoryUnit }}</el-form-item>
    <el-form-item class="col-span-2" label="项目名称：">{{ getProjectDetailResult?.data.name }}</el-form-item>
    <el-form-item class="col-span-2" label="创建时间：">{{ getProjectDetailResult?.data.createTime ?? '-' }}</el-form-item>
  </div>
</template>
