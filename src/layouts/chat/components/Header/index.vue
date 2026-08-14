<script setup>
// Header 头部
import { onKeyStroke } from '@vueuse/core';
import { SIDE_BAR_WIDTH } from '@/config/index';
import { useDesignStore } from '@/store/modules/design';
import { useSessionStore } from '@/store/modules/session';
import PersonalCenter from '@/views/Home/components/PersonalCenter.vue';
import FileCenterIcon from '@/assets/icons/FileCenterIcon.svg?component';
import { ref, onMounted, watch, computed } from 'vue';
import Collapse from './components/Collapse.vue';
import { useRoute } from 'vue-router';
const route = useRoute();
// const userStore = useUserStore();
const designStore = useDesignStore();
const sessionStore = useSessionStore();

// const currentSession = computed(() => sessionStore.currentSession);
// 智能体相关
const currentAgentName = ref('');
// H5 模式
const isZhiJiH5 = computed(() => sessionStorage.getItem('isZhiJiH5') === 'true');

// 非 H5：仅侧边栏折叠时显示 Collapse（点击展开后隐藏）；H5：始终显示
const showHeaderCollapseBtn = computed(() => {
  const result = isZhiJiH5.value || designStore.isCollapse;
  console.log('[Header] showHeaderCollapseBtn:', {
    isZhiJiH5: isZhiJiH5.value,
    isCollapse: designStore.isCollapse,
    result,
  });
  return result;
});

// 从父组件接收 H5 侧边栏展开状态
const props = defineProps({
  isH5AsideExpanded: {
    type: Boolean,
    default: false,
  },
});

// 计算属性用于模板
const isH5AsideExpanded = computed(() => props.isH5AsideExpanded);

// 声明 emits
const emit = defineEmits(['toggleH5Aside']);

// 切换 H5 侧边栏展开状态（从 Collapse 组件收到事件后转发给父组件，由 LayoutVertical 根据 isZhiJiH5 决定是否处理）
function handleToggleH5Aside() {
  emit('toggleH5Aside');
}

// 从本地存储获取智能体名称
const getCurrentAgentNameFromStorage = () => {
  try {
    const agentInfoStr = localStorage.getItem('currentAgentInfo');
    if (agentInfoStr) {
      const agentInfo = JSON.parse(agentInfoStr);
      // 验证agentId是否匹配当前路由参数
      if (agentInfo.id === route.query.agentChatId) {
        currentAgentName.value = agentInfo.name;
      } else {
        currentAgentName.value = '';
      }
    } else {
      currentAgentName.value = '';
    }
  } catch (error) {
    console.error('读取智能体信息失败:', error);
    currentAgentName.value = '';
  }
};

onMounted(() => {
  // 全局设置侧边栏默认宽度 (这个是不变的，一开始就设置)
  document.documentElement.style.setProperty(`--sidebar-default-width`, `${SIDE_BAR_WIDTH}px`);

  // CSS 变量的设置统一在 useWindowWidthObserver 中处理，
  // 此处不再单独设置，避免状态不同步导致的问题

  // 初始化获取智能体名称
  getCurrentAgentNameFromStorage();
});

// 监听agentChatId变化
watch(
  () => route.query.agentChatId,
  () => {
    getCurrentAgentNameFromStorage();
  },
  { immediate: true }
);

// 定义 Ctrl+K 的处理函数
function handleCtrlK(event) {
  event.preventDefault(); // 防止默认行为
  sessionStore.createSessionBtn();
}
const PersonalCenterRef = ref(null);
// 设置全局的键盘按键监听
onKeyStroke((event) => event.ctrlKey && event.key.toLowerCase() === 'k', handleCtrlK, {
  passive: false,
});

// 处理打开文件管理
function handleOpenFileManage() {
  if (typeof uni !== 'undefined' && uni.postMessage) {
    uni.postMessage({
      data: {
        action: 'openFileManage',
      },
    });
  } else if (window.uni && window.uni.postMessage) {
    window.uni.postMessage({
      data: {
        action: 'openFileManage',
      },
    });
  }
}
</script>

<template>
  <div class="header-container">
    <div class="header-box chat-header relative z-10 top-0 left-0 right-0" :class="{ 'border-r-n': isZhiJiH5 }">
      <div class="absolute left-0 right-0 top-0 bottom-0 flex items-center flex-row">
        <div class="flex h-full items-center flex-row flex-1 w-fit flex-shrink-0 min-w-0" :class="{ 'overflow-hidden': !isZhiJiH5 }">
          <div class="w-full flex items-center flex-row">
            <!-- 左边：H5 始终显示 Collapse；PC 仅在侧边栏折叠时显示，点击展开后随侧边栏一起隐藏 -->
            <div v-if="showHeaderCollapseBtn" class="left-box flex h-full items-center pl-20px gap-12px flex-shrink-0 flex-row pt-[42px]">
              <Collapse :is-h5-aside-expanded="isH5AsideExpanded" @toggleH5Aside="handleToggleH5Aside" />
              <!-- <CreateChat />  新对话按钮-->
              <!-- <div v-if="currentSession" class="w-0.5px h-30px bg-[rgba(217,217,217)]" /> -->
            </div>
            <div v-if="route.query.agentChatId" class="ml-6">{{ currentAgentName }}</div>
            <!-- 中间 -->
            <div class="middle-box flex-1 min-w-0 ml-12px"></div>
          </div>
        </div>

        <!-- 右边 -->
        <div class="right-box flex h-full items-center pr-20px flex-shrink-0 mr-auto flex-row">
          <PersonalCenter ref="PersonalCenterRef" v-if="!isZhiJiH5" />
          <div v-if="isZhiJiH5" class="btn-icon-btn flex items-center justify-center cursor-pointer mt-[42px]" @click="handleOpenFileManage">
            <FileCenterIcon />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.header-box {
  border-radius: 20px 0 0 0 !important;
}

.header-container {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  width: 100%;
  height: fit-content;
  background-color: #ffffff;
  .header-box {
    width: 100%;
    width: calc(100% - var(--sidebar-left-container-default-width, 0px) - var(--sidebar-right-container-default-width, 0px));
    height: var(--header-container-default-heigth);
    margin: 0 var(--sidebar-right-container-default-width, 0) 4px var(--sidebar-left-container-default-width, 0);
  }
  .border-r-n {
    border-radius: 0 !important;
  }
}
</style>
