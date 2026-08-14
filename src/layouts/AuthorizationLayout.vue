<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { ErrorBoundary, NavMenu } from '@/components/base';
import { routesToMenus } from '@/utils/route';
import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissionStatus } = storeToRefs(usePermissionStore());

const isSectionSelectGroupReady = ref(false);

function handleError(err: Error) {
  console.error(err);
  if (err && err?.message?.length) ElMessage.error(err.message);
}

const menuData = routesToMenus('AUTHORIZATIONMANAMENT');
</script>

<template>
  <div class="flex flex-row flex-nowrap w-full h-full">
    <el-container>
      <el-header>
        <AppLayoutHeader :headerTitle="'授权管理'" @ready="isSectionSelectGroupReady = true" />
      </el-header>
      <el-container>
        <!-- border透明度 border-[rgba(240,240,240,0.5)] -->
        <el-aside class="w-200px border-r bg-#ffff mb-0">
          <el-scrollbar>
            <NavMenu class="flex flex-col overflow-hidden border-r-0" :menu="menuData" unique-opened />
          </el-scrollbar>
        </el-aside>
        <el-main class="p-0 h-[calc(100vh-3.75rem)]">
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
  </div>
</template>
