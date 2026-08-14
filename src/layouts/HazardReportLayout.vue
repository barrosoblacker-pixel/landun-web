<script setup lang="ts">
/**
 * @description 隐患内部报告----布局组件
 * @author renYangLong
 * @date 2025-4-27
 * @update 2025-4-27
 */
import { ElMessage } from 'element-plus';

import { ErrorBoundary, NavMenu } from '@/components/base';
import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { routesToMenus } from '@/utils/route';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissionStatus } = storeToRefs(usePermissionStore());
const route = useRoute();
const isSectionSelectGroupReady = ref(false);
const migrationTipVisible = ref(false);
const migrationTipStorageKey = 'blueshield:migration-tip:hazard-report-review:v20260603-layout';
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

const menuData = routesToMenus('HIDDENDANGER');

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
  const isReportReview = nameText.includes('HIDDENDANGER');
  migrationTipVisible.value = isReportReview && localStorage.getItem(migrationTipStorageKey) !== '1';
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
  <div class="flex flex-row flex-nowrap w-full h-full overflow-hidden">
    <el-container class="w-full h-full overflow-hidden flex flex-col">
      <el-header>
        <AppLayoutHeader :headerTitle="'隐患内部报告'" :selectGroup="true" @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container class="flex-1 overflow-hidden">
        <el-aside class="w-220px border-r bg-#F5F6FB mb-0">
          <el-scrollbar>
            <NavMenu class="flex flex-col overflow-hidden border-r-0" :menu="menuData" unique-opened />
          </el-scrollbar>
        </el-aside>
        <el-main class="p-0">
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
          <span>“规则配置”模块已迁移至蓝盾币管理应用</span>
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
:global(.migration-tip-dialog) {
  border-radius: 18px;
  box-shadow: 0 10px 32px rgba(31, 45, 61, 0.12);

  .el-dialog__header {
    display: none;
  }

  .el-dialog__body {
    padding: 30px 34px 28px;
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
