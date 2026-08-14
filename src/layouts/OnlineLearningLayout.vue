<script setup lang="ts">
/**
 * @description 在线学习----布局组件
 * @author renYangLong
 * @date 2025-7-1
 * @update 2025-7-1
 */
import { ElMessage } from 'element-plus';

import { ErrorBoundary, NavMenu } from '@/components/base';
import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';
import { routesToMenus } from '@/utils/route';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissionStatus } = storeToRefs(usePermissionStore());
const route = useRoute();
const isSectionSelectGroupReady = ref(false);
const migrationTipVisible = ref(false);
const migrationTipStorageKey = 'blueshield:migration-tip:online-learning-question:v20260603-layout';
const routeSignature = computed(() => ({
  path: route.path,
  fullPath: route.fullPath,
  name: String(route.name || ''),
  matchedNames: route.matched.map((item) => String(item.name || '')),
  matchedPaths: route.matched.map((item) => item.path || ''),
}));

function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}
const menuData = routesToMenus('ONLINE_LEARNING');
const onlineLearningAsideWidth = '220px';

function acknowledgeMigrationTip() {
  localStorage.setItem(migrationTipStorageKey, '1');
  migrationTipVisible.value = false;
}

function handleMigrationJump() {
  acknowledgeMigrationTip();
  // 跳转蓝盾币管理页面
  const url = new URL('/currencyManagement', window.location.origin);
  window.open(url.href, 'CURRENCYMANAGEMENT');
}

function showMigrationTipIfNeeded() {
  const nameText = [route.name, ...route.matched.map((item) => item.name)].join('|').toLocaleUpperCase();
  const isQuestionPage = nameText.includes('ONLINE_LEARNING');
  migrationTipVisible.value = isQuestionPage && localStorage.getItem(migrationTipStorageKey) !== '1';
}

watch(
  routeSignature,
  () => {
    showMigrationTipIfNeeded();
  },
  { immediate: true, deep: true, flush: 'post' }
);
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-full overflow-hidden bg-#F5F6FB">
    <el-container class="w-full h-full overflow-hidden flex flex-col">
      <el-header class="online-learning-header">
        <AppLayoutHeader :headerTitle="'在线学习'" @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex flex-1 overflow-hidden">
        <el-aside class="bg-#F5F6FB" :style="{ width: onlineLearningAsideWidth }">
          <el-scrollbar class="online-learning-side-scrollbar">
            <NavMenu class="online-learning-menu flex flex-col overflow-hidden border-r-0" :menu="menuData" unique-opened />
          </el-scrollbar>
        </el-aside>
        <el-main class="online-learning-main flex-1 overflow-hidden">
          <ErrorBoundary @error-captured="handleError">
            <router-view>
              <template #default="{ Component }">
                <el-skeleton :loading="!isSectionSelectGroupReady || permissionStatus" animated>
                  <component :is="Component" v-if="isSectionSelectGroupReady && !permissionStatus" />
                </el-skeleton>
              </template>
            </router-view>
          </ErrorBoundary>
        </el-main>
      </el-container>
    </el-container>
    <el-dialog
      v-model="migrationTipVisible"
      width="420px"
      align-center
      append-to-body
      :show-close="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      custom-class="migration-tip-dialog">
      <div class="migration-tip-content">
        <div class="migration-tip-message">
          <span class="migration-tip-icon">i</span>
          <span>规则配置下的“蓝盾币奖励配置”已迁移至蓝盾币管理应用</span>
        </div>
        <div class="migration-tip-actions">
          <el-button class="migration-tip-know" @click="acknowledgeMigrationTip">我已知晓</el-button>
          <el-button type="primary" class="migration-tip-jump" @click="handleMigrationJump">立即跳转</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
:deep(.online-learning-header.el-header) {
  --el-header-padding: 0;
  padding: 0;
}

:deep(.online-learning-header > div) {
  border-bottom: 0;
  background: #f5f6fb;
}

:deep(.online-learning-main.el-main) {
  --el-main-padding: 0;
  padding: 0;
  padding-right: 16px;
  display: flex;
  flex-direction: column;
  background: #f5f6fb;
}

:deep(.online-learning-menu.el-menu) {
  background-color: transparent !important;
}

:deep(.online-learning-menu ul) {
  background-color: transparent !important;
}

:deep(.online-learning-side-scrollbar .el-scrollbar__bar) {
  display: none;
}

:global(.migration-tip-dialog) {
  border-radius: 18px;
  box-shadow: 0 10px 32px rgba(31, 45, 61, 0.12);

  .el-dialog__header {
    display: none;
  }

  .el-dialog__body {
    padding: 30px 34px 28px !important;
  }
}

.migration-tip-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.migration-tip-message {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  color: #202733;
  font-size: 15px;
  line-height: 1.7;
}

.migration-tip-icon {
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  margin-top: 4px;
  border-radius: 50%;
  background: linear-gradient(180deg, #ffac45 0%, #ff8a2a 100%);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
}

.migration-tip-actions {
  display: flex;
  justify-content: center;
  gap: 18px;
  margin-top: 28px;
}

.migration-tip-know,
.migration-tip-jump {
  min-width: 92px;
  height: 36px;
  border-radius: 4px;
  font-size: 14px;
}

.migration-tip-know {
  color: #5f6877;
  background: #f1f4f7;
  border-color: #f1f4f7;
}
</style>
