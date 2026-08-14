<script setup lang="ts">
import AppViewer from '@/components/biz/AppViewer.vue';
import type { HistoryApplicationVo } from '@/data/projectAccess';
import { BidSectionType } from '@/enums/global';

defineProps<{ data: HistoryApplicationVo }>();
</script>
<template>
  <div class="customDescriptions">
    <el-form>
      <el-row>
        <el-col :span="12">
          <el-form-item label="选择项目：">
            <span class="truncate">{{ data?.projectName ?? '-' }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="标段类型：">
            <span class="truncate">{{ BidSectionType[(data?.orgType as keyof typeof BidSectionType) ?? ''] ?? '-' }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="标段号：">
            <span class="truncate">{{ data?.orgCode ?? '-' }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="单位名称：">
            <span class="truncate">{{ data?.orgName ?? '-' }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="data.orgType === 'SUPERVISOR_SECTION'">
          <el-form-item label="监理的施工标段：">
            <span class="truncate">{{ data?.childOrgList?.join(',') || '-' }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="data.orgLogo">
          <el-form-item label="LOGO：">
            <AppViewer :file-url="data?.orgLogo?.filePath ?? ''" :text="'查看'" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>
<style scoped lang="scss">
:deep(.el-form) {
  margin: 10px 0 20px;
  background-color: #f9f9f9;
  border-radius: 10px;
  padding: 10px 20px;
}

.title {
  font-weight: bold;
}
</style>
