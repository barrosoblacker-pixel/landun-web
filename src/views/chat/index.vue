<script setup>
import { useRoute } from 'vue-router';
import ChatDefaul from '@/views/chat/layouts/chatDefaul/index.vue';
import ChatWithId from '@/views/chat/layouts/chatWithId/index.vue';
import ChatAgent from '@/views/chat/layouts/chatAgent/index.vue';

import { computed, ref, onMounted } from 'vue';
import { ensureSaveToken } from '@/utils/chat/auth';

const route = useRoute();
// H5 模式
const isZhiJiH5 = computed(() => sessionStorage.getItem('isZhiJiH5') === 'true');

const sessionId = computed(() => route.query?.id); // 会话id
const agentChatId = computed(() => route.query?.agentChatId); //智能体（聊天）id

// 是否显示聊天内容
const isReady = ref(!agentChatId.value);

// 进入页面时 如果存在agentChatId 则先调用ensureSaveToken
onMounted(async () => {
  if (isZhiJiH5.value && typeof window.uni === 'undefined') {
    try {
      const uniModule = await import('@/utils/chat/uni.webview.1.5.6.js');
      if (typeof window.uni === 'undefined') {
        if (uniModule && uniModule.default) {
          window.uni = uniModule.default;
        } else if (uniModule && Object.keys(uniModule).length > 0) {
          window.uni = uniModule;
        }
      }
      console.log('uni.webview.js imported successfully. window.uni:', window.uni);
    } catch (error) {
      console.error('Failed to import uni.webview.js:', error);
    }
  }

  if (agentChatId.value) {
    try {
      await ensureSaveToken();
    } finally {
      // 无论成功或失败都继续后续逻辑
      isReady.value = true;
    }
  }
});
</script>

<template>
  <div class="chat-container" :class="{ 'padding-r-16': isZhiJiH5 }" v-if="agentChatId && isReady">
    <!-- 默认聊天页面 -->
    <ChatDefaul v-if="!sessionId" />
    <!-- 带id的聊天页面 -->
    <ChatWithId v-else />
  </div>
  <!-- saveToken 未完成前 -->
  <div class="chat-container-loading" v-else-if="agentChatId && !isReady">
    <div class="loading-content">
      <div class="spinner"></div>
      <div class="loading-text">加载中...</div>
    </div>
  </div>
  <div class="chat-container-Agent" v-else>
    <!-- 智能体 实际上不会展示 -->
    <ChatAgent />
  </div>
</template>

<style lang="scss" scoped>
.chat-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  // width: calc(100% - 32px);
  height: 100%;
  // padding: 0 16px;
  padding-left: 16px;
  overflow-anchor: none;
}
.padding-r-16 {
  padding-right: 16px;
}
.chat-container-Agent {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  // width: calc(100% - 32px);
  height: 100%;
  // padding: 0 16px;
  overflow-anchor: none;
}
.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;

  .spinner {
    width: 32px;
    height: 32px;
    border: 3px solid rgba(98, 106, 239, 0.1);
    border-top: 3px solid #626aef;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  .loading-text {
    color: #626aef;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.05em;
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.chat-container-loading {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  z-index: 100;
}
</style>
