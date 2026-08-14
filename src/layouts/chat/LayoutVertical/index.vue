<!-- 纵向布局作为基础布局 -->
<script setup>
import { useSafeArea } from '@/hooks/useSafeArea';
import { useWindowWidthObserver } from '@/hooks/useWindowWidthObserver';
import Aside from '@/layouts/chat/components/Aside/index.vue';
import Header from '@/layouts/chat/components/Header/index.vue';
import Main from '@/layouts/chat/components/Main/index.vue';
import { useDesignStore } from '@/store/modules/design';
import { computed, ref, provide } from 'vue';

const designStore = useDesignStore();

const isCollapse = computed(() => designStore.isCollapse);

// H5 模式下侧边栏展开状态
const isZhiJiH5 = computed(() => sessionStorage.getItem('isZhiJiH5') === 'true');
const isH5AsideExpanded = ref(false);

// 关闭 H5 侧边栏
function closeH5Aside() {
  if (isZhiJiH5.value && isH5AsideExpanded.value) {
    isH5AsideExpanded.value = false;
    // H5 模式下不操作 CSS 变量（悬浮侧边栏使用绝对定位）
  }
}

// 通过 provide 向下传递，子组件 inject 后始终读到最新值
provide('isH5AsideExpanded', isH5AsideExpanded);
provide('closeH5Aside', closeH5Aside);

// 切换 H5 侧边栏展开状态
async function handleToggleH5Aside() {
  if (!isZhiJiH5.value) return;
  isH5AsideExpanded.value = !isH5AsideExpanded.value;
  // H5 模式下不设置 CSS 变量（悬浮侧边栏使用绝对定位，不依赖 margin-left）
  // 仅在非 H5 模式下才需要设置 CSS 变量来控制布局
}

// 关闭 H5 侧边栏（事件回调，供模板 @closeH5Aside 使用）
function handleCloseH5Aside() {
  closeH5Aside();
}

/* 是否移入了安全区（仅 PC 且侧边栏折叠时启用，用于 hover 显示悬浮侧边栏） */
const safeAreaEnabled = computed(() => !isZhiJiH5.value && isCollapse.value);
useSafeArea({
  direction: 'left',
  size: 50,
  onChange(isInSafeArea) {
    designStore.isSafeAreaHover = isInSafeArea;
  },
  enabled: safeAreaEnabled,
});

/** 监听窗口大小变化，折叠侧边栏 */
useWindowWidthObserver();
</script>

<template>
  <el-container class="layout-container">
    <el-header class="layout-header">
      <Header :is-h5-aside-expanded="isH5AsideExpanded" @toggleH5Aside="handleToggleH5Aside" />
    </el-header>
    <el-container class="layout-container-main">
      <Aside :is-h5-aside-expanded="isH5AsideExpanded" @closeH5Aside="handleCloseH5Aside" />
      <el-main class="layout-main chat-main" :class="{ 'border-r-n': isZhiJiH5 }">
        <Main />
      </el-main>
    </el-container>
  </el-container>
</template>

<style lang="scss" scoped>
.chat-main {
  border-radius: 0 0px 20px 20px;
  background-color: #ffffff;
}
.border-r-n {
  border-radius: 0;
}
:deep(.el-header) {
  // background-color: rgb(73, 72, 72) !important;
  --el-header-height: none;
}
// .el-header.layout-header.chat-header {
//   .header-container {
//     .header-box {
//       // background-color: #ffffff;
//       background-color: red !important;
//       border-radius: 20px 0 0 0 !important;
//     }
//   }
// }
.layout-container {
  background-color: var(--sidebar-background-color);
  // background-color: #f5f7fa;
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  .layout-header {
    padding: 0;
  }
  .layout-main {
    height: 100%;
    padding: 0;
  }
  .layout-container-main {
    margin-left: var(--sidebar-left-container-default-width, 0);
    transition: margin-left 0.3s ease;
  }
}

/** 去除菜单右侧边框 */
.el-menu {
  border-right: none;
}
.layout-scrollbar {
  width: 100%;
}
</style>
