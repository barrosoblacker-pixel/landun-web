<script setup lang="ts">
import { rangeTypeOptions, pushTypeOptions, useGetAnnouncementDetail } from '@/data/system/announcement';
import { onMounted } from 'vue';
import { useAnnouncementList } from './composable';
import { defile } from '@/utils/jsencrypt';

const { getAnnouncementDetailResult, getAnnouncementDetail } = useGetAnnouncementDetail();

const { editingId } = useAnnouncementList();

onMounted(async () => {
  if (editingId.value) {
    await getAnnouncementDetail({ id: editingId.value });
  }
});
</script>

<template>
  <el-form class="grid grid-cols-2">
    <el-form-item label="标题：">{{ getAnnouncementDetailResult?.data.title }}</el-form-item>
    <el-form-item label="推送范围：">{{ rangeTypeOptions.mapper[getAnnouncementDetailResult?.data.rangeType!] }}</el-form-item>
    <el-form-item class="col-span-2" label="图片：" v-if="getAnnouncementDetailResult?.data.file?.length">
      <el-image fit="cover" class="h-48" v-for="item of getAnnouncementDetailResult?.data.file" :key="item.id" :src="defile(item.filePath)" />
    </el-form-item>
    <el-form-item class="col-span-2" label="推送内容：" label-position="top" v-if="getAnnouncementDetailResult?.data.content">
      <el-scrollbar>
        <div v-html="getAnnouncementDetailResult?.data.content"></div>
      </el-scrollbar>
    </el-form-item>
    <el-form-item label="推送方式：">{{ pushTypeOptions.mapper[getAnnouncementDetailResult?.data.push!] }}</el-form-item>
    <el-form-item label="推送时间：">{{ getAnnouncementDetailResult?.data.pushDate }}</el-form-item>
    <el-form-item label="推送人：">{{ getAnnouncementDetailResult?.data.createBy?.name }}</el-form-item>
    <el-form-item label="创建时间：">{{ getAnnouncementDetailResult?.data.createTime }}</el-form-item>
    <el-form-item label="备注：">{{ getAnnouncementDetailResult?.data.remark }}</el-form-item>
  </el-form>
</template>
