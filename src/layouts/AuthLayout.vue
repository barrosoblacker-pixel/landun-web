<script setup lang="ts">
/**
 * @description 登录页面布局组件
 * @author 吴峥
 */

import { ErrorBoundary } from '@/components/base';
import recordIconUrl from '@/assets/images/record-Icon.png';
import { ElMessage } from 'element-plus';

function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}
</script>

<template>
  <div class="w-full h-full flex flex-col justify-center items-center position-relative auth-bg">
    <!-- 渐变球形背景 -->
    <div class="gradient-bg">
      <div class="gradient-sphere sphere-1"></div>
      <div class="gradient-sphere sphere-2"></div>
      <div class="gradient-sphere sphere-3"></div>
      <div class="gradient-sphere sphere-4"></div>
      <div class="gradient-sphere sphere-5"></div>
    </div>

    <!-- 主内容区域 -->
    <div class="z-10 relative">
      <ErrorBoundary @error-captured="handleError">
        <router-view />
      </ErrorBoundary>
    </div>
    <div class="flex flex-row justify-center gap-1 position-absolute mx-auto my-0 bottom-5px left-0 right-0 z-10">
      <span class="text-2.5 text-gray-400">Copyright © 2024-2025 江苏匠道安全科技有限公司 All Rights Reserved.</span>
      <img class="h-4 object-c" :src="recordIconUrl" />
      <el-link class="text-2.5 text-gray-400" href="https://beian.miit.gov.cn/" target="_blank" :underline="false">苏ICP备2024104229号-2</el-link>
    </div>
  </div>
</template>

<style scoped>
.auth-bg {
  background-color: transparent;
}

/* 动态背景样式 */
.gradient-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  overflow: hidden;
  background: linear-gradient(135deg, #f0f9ff 0%, #faf5ff 50%, #eff6ff 100%);
}

.gradient-sphere {
  position: absolute;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.35;
  animation: float 3s ease-in-out infinite;
}

.sphere-1 {
  width: 700px;
  height: 700px;
  background: radial-gradient(circle, #40a9ff 0%, #1890ff 50%, transparent 70%);
  top: -250px;
  left: -200px;
  animation-delay: 0s;
  animation-duration: 4s;
}

.sphere-2 {
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, #69c0ff 0%, #40a9ff 50%, transparent 70%);
  bottom: -200px;
  right: -180px;
  animation-delay: -1s;
  animation-duration: 3.5s;
}

.sphere-3 {
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, #1890ff 0%, #096dd9 50%, transparent 70%);
  top: 45%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation-delay: -2s;
  animation-duration: 4.5s;
}

.sphere-4 {
  width: 450px;
  height: 450px;
  background: radial-gradient(circle, #fde68a 0%, #fcd34d 50%, transparent 70%);
  top: 15%;
  right: 10%;
  animation-delay: -1.5s;
  animation-duration: 3s;
  opacity: 0.25;
}

.sphere-5 {
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, #096dd9 0%, #0050b3 50%, transparent 70%);
  bottom: 20%;
  left: 5%;
  animation-delay: -3s;
  animation-duration: 3.8s;
}

@keyframes float {
  0% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(80px, -120px) scale(1.2);
  }
  66% {
    transform: translate(-60px, 80px) scale(0.85);
  }
  100% {
    transform: translate(0, 0) scale(1);
  }
}
</style>
