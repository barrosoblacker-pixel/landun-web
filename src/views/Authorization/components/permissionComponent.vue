<template>
  <el-menu default-active="1" class="el-menu-vertical-demo">
    <el-menu-item :index="item.id" v-for="item in permission" :key="item.id">
      <span class="h-[40px] leading-[40px]"> {{ item.name }}</span>
    </el-menu-item>
  </el-menu>
</template>

<script setup lang="ts">
const permission = [
  { id: '1', name: '系统管理' },
  { id: '2', name: '行业监管' },
  { id: '3', name: '企业监管' },
  { id: '4', name: '项目监管' },
  { id: '5', name: '项目管理' },
];
</script>

<style scoped></style>
