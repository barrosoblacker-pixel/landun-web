<script setup>
import { ref } from 'vue';
import ProcessAudit from './ProcessAudit.vue';
import ProcessManagementPage from './ProcessManagementPage.vue';

const activeName = ref('processCenter');
</script>
<template>
  <div class="w-75% h-full overflow-hidden min-w-1000px mx-auto rounded-10px bg-[#ffffff] pt-20px px-24px flex flex-col">
    <el-tabs class="customTabs" v-model="activeName">
      <el-tab-pane label="审批中心" name="processCenter" />
      <el-tab-pane label="工作流程管理" name="processManagement" />
    </el-tabs>
    <ProcessAudit v-if="activeName === 'processCenter'" :isAudit="true" />
    <ProcessManagementPage v-if="activeName === 'processManagement'" />
  </div>
</template>
<style scoped lang="scss">
:deep(.el-tabs) {
  .el-tabs__nav-wrap:after {
    content: '';
    height: 2px !important;
    display: none;
  }
  .el-tabs__content {
    width: 100% !important;
    overflow: auto hidden;
  }
}
</style>
