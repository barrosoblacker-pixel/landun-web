<template>
  <div class="h-full w-full">
    <slot></slot>
    <el-scrollbar class="h-[calc(100%-20px)] flex-shrink-0 overflow-auto" v-if="attachmentList.length > 0">
      <FileUpload
        v-for="(item, index) in attachmentList"
        :key="index"
        ref="FileUploadVo"
        :show-del="false"
        :model-value="item.files"
        :limit="1"
        :org-id="''"
        :project-id="''"
        :link="true"
        :file-type="['pdf']">
        <template #Affiliated>
          <div class="text-[#9A9B9B] pb-[10px]">{{ item.projectName }} - {{ item.orgCode }}</div>
        </template>
      </FileUpload>
    </el-scrollbar>
    <div v-else class="h-[calc(100%-20px)] flex justify-center">
      <el-empty :image-size="50" description="暂无数据" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
const props = defineProps({
  attachmentList: {
    type: Array,
    default: () => [],
  },
});
const attachmentList = computed(() => props.attachmentList);
</script>

<style lang="scss" scoped></style>
