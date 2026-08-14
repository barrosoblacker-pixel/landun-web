<script setup>
import { Platform } from '@element-plus/icons-vue';

// 我的应用暂时作为空态入口，引导用户去能力库选择真实能力。
const emit = defineEmits(['goCapabilities']);
</script>

<template>
  <section class="my-apps-panel">
    <div class="my-apps-panel__icon">
      <el-icon><Platform /></el-icon>
    </div>
    <h1>暂无已保存的应用</h1>
    <p>可以在能力库中将常用模型或智能体保存到这里，后续快速调用或配置。</p>
    <el-button type="primary" @click="emit('goCapabilities')">前往能力库</el-button>
  </section>
</template>

<style scoped lang="scss">
.my-apps-panel {
  display: flex;
  height: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;

  h1 {
    margin: 16px 0 8px;
    font-size: 20px;
  }

  p {
    max-width: 360px;
    margin: 0 0 20px;
    color: #64748b;
    line-height: 1.7;
  }
}

.my-apps-panel__icon {
  display: grid;
  width: 88px;
  height: 88px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  color: rgba(22, 119, 255, 0.58);
  background: rgba(255, 255, 255, 0.5);
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.05);
  backdrop-filter: blur(18px);
  font-size: 38px;
}
</style>
