<template>
  <div class="questionConfig">
    <div class="questionConfig_left">
      <div @click="tabClick(item)" :class="{ tabItem: true, active: item.value == activeTab }" v-for="item in tabOpts" :key="item.value">
        {{ item.label }}
      </div>
    </div>
    <div class="questionConfig_right">
      <component ref="componentRef" :is="componentName" :activeName="activeTab"></component>

      <!-- <questionBankMaintenance v-if="activeTab == 'user'" ref="questionBankMaintenanceRef" />
      <questionRule v-if="activeTab == 'config'" ref="questionRuleRef" /> -->
    </div>
  </div>
</template>
<script setup>
import questionBankMaintenance from './components/questionBankMaintenance.vue';
import questionRule from './components/questionRule.vue';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
// import rewardConfig from './components/rewardConfig.vue';
import { ref, onMounted, onUnmounted, markRaw } from 'vue';
const { permissions } = storeToRefs(usePermissionStore());
import { useTabStore } from '@/store/useTabStore.js';
const managementSystem = useTabStore();
const componentRef = ref(null);
const componentName = ref(null);
const tabOpts = ref();
const timer = ref(null);
function initTabOpts() {
  let tab = [
    {
      label: '考试练习规则配置',
      value: 'config',
      permission: 'questionConfigShow',
      componentName: questionRule,
    },
    {
      label: '题库维护人员',
      value: 'user',
      permission: 'questionBankMaintenance',
      componentName: questionBankMaintenance,
    },
    // {
    //   label: '蓝盾币奖励配置',
    //   value: 'reward',
    //   permission: 'system:rewardConfigShow',
    //   componentName: rewardConfig,
    // },
  ];
  tabOpts.value = tab.filter((item) => permissions.value?.includes(item.permission));
  activeTab.value = tabOpts.value[0].value || null;
  componentName.value = markRaw(tabOpts.value[0].componentName);
  managementSystem.setItem(tabOpts.value[0]?.permission || '');
}
const activeTab = ref('config');
function tabClick(item) {
  // console.log('tabClick item ===>', item);
  activeTab.value = item.value;
  componentName.value = markRaw(item.componentName);
  managementSystem.setItem(item?.permission || '');
}
onMounted(() => {
  timer.value = setTimeout(() => {
    initTabOpts();
  }, 200);
});

onUnmounted(() => {
  if (timer.value) clearTimeout(timer.value);
  timer.value = null;
});
</script>
<style scoped lang="scss">
.questionConfig {
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  display: flex;
  background: #fff;
  border-radius: 16px 16px 0 0;
  &_left {
    width: 15%;
    min-width: 180px;
    border-right: 1px solid #f2f2f2;
    display: flex;
    flex-direction: column;
    gap: 15px;
    padding: 16px 15px;
    font-size: 15px;
    .tabItem {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px;
      border-radius: 6px;
      cursor: pointer;
    }
    .active {
      background-color: #e8f4ff;
      color: #18a9ff;
    }
  }
  &_right {
    display: flex;
    justify-content: center;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    padding: 16px;
  }
}
</style>
