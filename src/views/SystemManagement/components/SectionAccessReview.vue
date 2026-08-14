<template>
  <!-- 标段接入审核 -->
  <div>
    <div v-if="data?.length && hasAuditPermission">
      <el-card shadow="never" class="pt-3" v-for="o in props.data" :key="o.id">
        <div class="grid grid-cols-4 gap-4 project-review h-27 p-6 w-full">
          <TooltipItem label="申请接入项目" :value="o.projectName ?? ''" />
          <TooltipItem label="标段类型" :value="SectionType.find((item) => item.value === o.type)?.label ?? ''" />
          <TooltipItem label="标段号" :value="o.code ?? ''" />
          <TooltipItem label="单位名称" :value="o.name ?? ''" />
          <TooltipItem label="单位人" :value="o.createBy?.name ?? ''" />
          <TooltipItem label="申请时间" :value="o.createTime ?? ''" />
          <el-tooltip
            v-if="SectionAuditStatus.find((item) => item.value === o.status)?.label"
            effect="light"
            :content="SectionAuditStatus.find((item) => item.value === o.status)?.label"
            placement="top-start">
            <div>
              状态：<span class="type">{{ SectionAuditStatus.find((item) => item.value === o.status)?.label }}</span>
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
    <el-empty class="h-full" v-else description="暂无数据" :image-size="120" />
  </div>
</template>

<script lang="ts" setup>
import TooltipItem from './TooltipItem.vue';
import type { SysOrgLogVO } from '@/data/projectAudit/projectAuditApi';
import { SectionAuditStatus, SectionType } from '@/data/selectionAudit/selectionAudit';

import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
const { permissions } = storeToRefs(usePermissionStore());

const hasAuditPermission = permissions.value?.includes('system:projectAudit:edit');

const props = defineProps({
  data: {
    type: Array as () => SysOrgLogVO[],
  },
});
const emit = defineEmits<{
  (e: 'handleStatusChange', status: 'APPROVAL' | 'FAILED', id?: string | number, type?: string): void;
}>();

const handleStatusChange = (status: 'APPROVAL' | 'FAILED', id?: string | number) => {
  emit('handleStatusChange', status, id, 'lot');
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
