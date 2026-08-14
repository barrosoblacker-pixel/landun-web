<script setup>
import { computed, ref, shallowRef } from 'vue';
import ReportSuggestion from './reportSuggestion.vue';
import RewardIndex from './reward/rewardIndex.vue';
import RechargeIndex from './recharge/rechargeIndex.vue';
import HazardAudit from './hazardAudit/hazardAudit.vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTabStore } from '@/store/useTabStore.js';
const managementSystem = useTabStore();

const MenuMap = new Map([
  ['ReportSuggestion', ReportSuggestion],
  ['RewardIndex', RewardIndex],
  ['RechargeIndex', RechargeIndex],
  ['HazardAudit', HazardAudit],
]);

const { projectId, sectionId } = storeToRefs(useSectionStore());

const showComponent = computed(() => {
  if (projectId.value && sectionId.value) {
    return true;
  }
  return false;
});

const handleSelect = (index) => {
  currentComponent.value = MenuMap.get(index);
  managementSystem.setItem(index);
};

// 注：若后期需权限控制 则可改为 getCurTabs 方法获取的 permission 配置字符
managementSystem.setItem('ReportSuggestion');
const activeItem = ref('ReportSuggestion');
const currentComponent = shallowRef(ReportSuggestion);
</script>

<template>
  <div class="flex flex-row overflow-y-hidden w-full h-full" v-permission="'system:RULE_CONFIG_BUTTON:addDeta'">
    <el-menu class="w-56 h-full" :default-active="activeItem" @select="handleSelect">
      <el-menu-item index="ReportSuggestion">举报/建议设置</el-menu-item>
      <el-menu-item index="RewardIndex">奖励设置</el-menu-item>
      <el-menu-item index="RechargeIndex">充值与发放</el-menu-item>
      <el-menu-item index="HazardAudit">审核规则</el-menu-item>
    </el-menu>
    <div class="h-full flex-1 overflow-hidden" style="height: 90vh">
      <el-scrollbar>
        <component :is="currentComponent" v-if="showComponent" />
        <el-empty v-else></el-empty>
      </el-scrollbar>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.el-menu-item {
  &.is-active {
    color: white;
    background-color: rgb(82, 151, 255);
  }
}
</style>
