<script setup lang="ts">
import { AuditConfigItem } from '@/data/hazardReport/hazard_reportType';
import { MoreFilled } from '@element-plus/icons-vue';

withDefaults(
  defineProps<{
    item: AuditConfigItem;
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  }
);

defineEmits<{
  openEdit: [string];
  openDetail: [string];
  delete: [string];
  openHandover: [string];
  openHistory: [string];
}>();
</script>

<template>
  <el-card class="w-full" shadow="never">
    <div class="w-full flex flex-row justify-between">
      <!-- <div>{{ item.name }}（{{ item.categoryName }}）</div> -->
      <div>{{ item.name }}</div>
      <el-popover trigger="click" width="120" popper-class="!min-w-0">
        <div class="flex flex-col gap-2 items-start">
          <el-button :disabled="disabled" class="!ml0" link @click="$emit('openEdit', '1')">编辑</el-button>
          <el-button :disabled="false" class="!ml0" link @click="$emit('openDetail', '1')">详情</el-button>
          <el-button :disabled="disabled" class="!ml0" link @click="$emit('delete', '1')">删除</el-button>
          <el-button :disabled="disabled" class="!ml0" link @click="$emit('openHandover', '1')">工作交接</el-button>
          <el-button :disabled="disabled" class="!ml0" link @click="$emit('openHistory', '1')">历史配置</el-button>
        </div>
        <template #reference>
          <el-icon class="cursor-pointer">
            <MoreFilled />
          </el-icon>
        </template>
      </el-popover>
    </div>
  </el-card>
</template>
