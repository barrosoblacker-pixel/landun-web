<script setup lang="ts">
const primaryColor = useCssVar('--el-color-primary');

import { useCssVar } from '@vueuse/core';

import IconNotFound from '@/assets/svg/404.svg?component';
</script>

<template>
  <div class="w-full h-full flex flex-col justify-center items-center gap-8">
    <div class="flex flex-row gap-4">
      <el-text size="large">页面不存在！</el-text>
      <IconNotFound :fill="primaryColor" />
    </div>
    <el-button type="primary" @click="$router.replace({ name: 'homeIndex' })">回到首页</el-button>
  </div>
</template>
