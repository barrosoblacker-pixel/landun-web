<script setup lang="ts">
import type { HistoryApplicationVo } from '@/data/projectAccess';

defineProps<{ data: HistoryApplicationVo }>();
</script>
<template>
  <div class="customDescriptions w-full">
    <el-form>
      <el-row>
        <el-col :span="12">
          <el-form-item label="地区：">
            <span class="truncate">{{ data?.position ?? '-' }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="行业监管单位：">
            <span class="truncate">{{ data?.industrySupervise ?? '-' }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="项目类型：">
            <span class="truncate">{{ data?.projectType ?? '-' }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="项目监管单位：">
            <span class="truncate">{{ data?.projectSupervise ?? '-' }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="项目名称：">
            <span class="truncate">{{ data?.projectName ?? '-' }}</span>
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
