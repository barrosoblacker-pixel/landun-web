<template>
  <el-card class="absolute w-96 top-11">
    <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
      <el-tab-pane label="人员姓名(10)" name="first">人员姓名</el-tab-pane>
      <el-tab-pane label="项目(10)" name="second">项目</el-tab-pane>
      <el-tab-pane label="交易编号(10)" name="third">交易编号</el-tab-pane>
    </el-tabs>
    <!-- <template #header>
      <div class="card-header">
        <span>Card name</span>
      </div>
    </template>
    <p v-for="o in 4" :key="o" class="text item">{{ 'List item ' + o }}</p>
    <template #footer>Footer content</template> -->
  </el-card>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import type { TabsPaneContext } from 'element-plus';

const activeName = ref('first');

const handleClick = (tab: TabsPaneContext, event: Event) => {
  console.log(tab, event);
};
</script>

<style scoped>
:deep(.el-tabs__nav-wrap:after) {
  content: none;
  height: 0;
}
</style>
