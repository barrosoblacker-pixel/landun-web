<script setup lang="ts">
import { useProjectManagement } from './composable';
import { computed, onMounted } from 'vue';
import { SectionType, sectionTypeOptions, useGetSectionDetail } from '@/data/org';
import { defile } from '@/utils/jsencrypt';

const { editingSectionId } = useProjectManagement();

const { getSectionDetailResult, getSectionDetailLoading, getSectionDetail } = useGetSectionDetail();

const isLoading = computed(() => getSectionDetailLoading.value);

onMounted(async () => {
  await getSectionDetail({ id: editingSectionId.value! });
});
</script>

<template>
  <div v-loading="isLoading" class="grid grid-cols-2">
    <el-form-item label="标段类型：">{{ sectionTypeOptions.mapper[getSectionDetailResult?.data.type!] }}</el-form-item>
    <el-form-item label="标段号："> {{ getSectionDetailResult?.data.code }}</el-form-item>
    <el-form-item class="col-span-2" label="单位名称：">{{ getSectionDetailResult?.data.name }}</el-form-item>
    <el-form-item class="col-span-2" label="监理的施工标段：" v-if="getSectionDetailResult?.data.type === SectionType.SUPERVISOR_SECTION">{{
      getSectionDetailResult?.data.children?.map((item) => item.code).join('、')
    }}</el-form-item>
    <el-form-item v-if="getSectionDetailResult?.data.logoFile" class="col-span-2" label="LOGO：">
      <el-image
        class="h-48"
        :src="getSectionDetailResult?.data.logoFile.filePath! ? defile(getSectionDetailResult?.data.logoFile.filePath!) : ''"></el-image>
    </el-form-item>
    <el-form-item class="col-span-2" label="创建时间：">{{ getSectionDetailResult?.data.createTime }}</el-form-item>
  </div>
</template>
