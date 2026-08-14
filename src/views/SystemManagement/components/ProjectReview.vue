<template>
  <!-- 项目审核 -->
  <el-scrollbar>
    <div>
      <div v-if="data?.length && hasAuditPermission">
        <el-card shadow="never" class="py-2" v-for="o in props.data" :key="o.id">
          <div class="grid grid-cols-3 gap-4 project-review h-27 p-6 w-full">
            <TooltipItem label="地区" :value="o.position ?? '-'" />
            <TooltipItem label="项目类型" :value="o.projectType ?? '-'" />
            <TooltipItem label="项目名称" :value="o.projectName ?? '-'" />
            <TooltipItem label="申请人" :value="o.createBy?.name ?? '-'" />
            <TooltipItem label="申请时间" :value="o.createTime ?? '-'" />
            <el-tooltip
              v-if="ProjectAuditStatus.find((item) => item.value === o.status)?.label"
              effect="light"
              :content="ProjectAuditStatus.find((item) => item.value === o.status)?.label"
              placement="top-start">
              <div>
                状态：<span class="type">{{ ProjectAuditStatus.find((item) => item.value === o.status)?.label || '-' }}</span>
              </div>
            </el-tooltip>
            <div v-else>状态：<span class="type">-</span></div>
          </div>
          <div class="flex justify-between">
            <el-button class="w-full" style="border-right: none" @click="handleStatusChange('FAILED', o.id)">不通过</el-button>
            <el-button class="w-full pass" @click="handleStatusChange('APPROVAL', o.id)">通过</el-button>
          </div>
        </el-card>
      </div>
      <el-empty v-else class="h-full" description="暂无数据" :image-size="120" />
    </div>
  </el-scrollbar>
</template>

<script lang="ts" setup>
import type { SysOrgLogVO } from '@/data/projectAudit/projectAuditApi';
import { ProjectAuditStatus } from '@/data/projectAudit/projectAudit';
import TooltipItem from './TooltipItem.vue';

import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
const { permissions } = storeToRefs(usePermissionStore());

const hasAuditPermission = permissions.value?.includes('system:selectionAudit:audit');

const props = defineProps({
  data: {
    type: Array as () => SysOrgLogVO[],
  },
});

const emit = defineEmits<{
  (e: 'handleStatusChange', status: 'APPROVAL' | 'FAILED', id?: string | number, type?: string): void;
}>();

const handleStatusChange = (status: 'APPROVAL' | 'FAILED', id?: string | number) => {
  emit('handleStatusChange', status, id, 'project');
};
</script>

<style scoped>
.project-review {
  background-color: rgb(249, 249, 249);
}
:deep(.el-card__body) {
  padding: 0;
}
:deep(.el-card__footer) {
  border-top: 0;
  padding: 0;
}

:deep(.el-button) {
  color: rgb(61, 129, 229);
  margin-left: 0;
  border-top: none;
  font-size: 12px;
}
.type {
  color: #ff8726;
}
</style>
