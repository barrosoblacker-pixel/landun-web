<script setup>
import { ref, onMounted } from 'vue';
import notificationConfig from './components/notificationConfig.vue'; // 消息通知事项
import fundingTabs from './components/fundingTabs.vue';
import rectifiedConfig from './components/rectifiedConfig.vue'; // 整改复查配置
import { useRoute } from 'vue-router';
const route = useRoute();
import { useTabStore } from '@/store/useTabStore.js';
const managementSystem = useTabStore();
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { permissions } = storeToRefs(usePermissionStore());
// 是否有权限查看规则配置
let isDeatilConfig = ref(permissions.value?.includes('systemCenter:systemRUleConfig:detailConfig'));

managementSystem.setItem('fundingTabs');
const activeMenu = ref('fundingTabs');
onMounted(() => {
  if (route.query?.type === 'rectifiedConfig') {
    handleMenuSelect('rectifiedConfig');
  }
  // isDeatilConfig.value = permissions.value?.includes('systemCenter:systemRUleConfig:detailConfig');
});
const handleMenuSelect = (index) => {
  activeMenu.value = index;
  managementSystem.setItem(index);
};
</script>

<template>
  <div class="w-full h-full new-settings">
    <div v-if="isDeatilConfig" class="w-full h-full flex">
      <!-- 左侧菜单栏 -->
      <div class="w-12% h-full pr-4">
        <div>
          <el-menu :default-active="activeMenu" @select="handleMenuSelect">
            <el-menu-item index="fundingTabs">经费审核配置</el-menu-item>
            <el-menu-item index="rectifiedConfig">整改复查配置</el-menu-item>
            <el-menu-item index="notificationConfig">消息通知事项</el-menu-item>
          </el-menu>
        </div>
      </div>
      <!-- 右侧内容区域 -->
      <div class="w-88% h-full px-4 border-l">
        <div v-if="activeMenu === 'fundingTabs'">
          <fundingTabs></fundingTabs>
        </div>
        <div v-else-if="activeMenu === 'rectifiedConfig'">
          <rectifiedConfig></rectifiedConfig>
        </div>
        <div v-else-if="activeMenu === 'notificationConfig'" class="w-full h-full">
          <notificationConfig class="w-full h-full"></notificationConfig>
        </div>
      </div>
    </div>
    <div v-else>
      <!-- 无权限 -->
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<style scoped>
:deep(.el-menu-item) {
  height: 40px;
}
.el-menu {
  border-right: 0px;
}
</style>
