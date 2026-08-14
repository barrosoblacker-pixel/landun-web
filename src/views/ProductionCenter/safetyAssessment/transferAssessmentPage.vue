<template>
  <div class="w-full h-full overflow-hidden bg-[#f3f6fb]">
    <div class="flex-1 w-full h-full bg-white rounded-[12px] overflow-hidden flex flex-col p-4">
      <div class="flex-1 overflow-hidden relative">
        <component ref="componentRef" :is="activeComponent"></component>
        <el-empty v-if="!activeComponent" description="请选择标段" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { shallowRef, markRaw, watch } from 'vue';
import sgAssessmentPage from './sgSafetyAssessment/sgAssessmentPage.vue'; //施工考核
import jlAssessmentPage from './jlSafetyAssessment/jlAssessmentPage.vue'; //监理考核
import jsAssessmentPage from './jsSafetyAssessment/jsAssessmentPage.vue'; //建设考核
// 根据身份进行判断进入不同的组件
import { storeToRefs } from 'pinia';
// import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
// const userStore = useUserStore();
// const { userIdentity } = storeToRefs(userStore);
/**
 * CONSTRUCTION 建设单位
 * SUPERVISOR_UNIT 监理单位
 * CONSTRUCTION_COMPANY 施工标段
 */
// const isConstruction = computed(() => userIdentity.value.type);
const componentMap = {
  CONSTRUCTION: markRaw(jsAssessmentPage), // 建设单位
  SUPERVISOR_UNIT: markRaw(jlAssessmentPage), // 监理单位
  CONSTRUCTION_COMPANY: markRaw(sgAssessmentPage), // 施工标段
  CONSTRUCTION_SECTION: markRaw(jsAssessmentPage), // 建设标段
  SUPERVISOR_SECTION: markRaw(jlAssessmentPage), // 监理标段
  CONSTRUCTION_COMPANY_SECTION: markRaw(sgAssessmentPage), // 施工标段
};
/**
 * 根据身份类型计算当前应显示的组件
 */
// const activeComponent = computed(() => {
//   const type = userIdentity.value?.type;
//   // 返回对应的组件，如果没有匹配到则可以返回一个默认组件或 null
//   return componentMap[type] || null;
// });
// 1. 使用 shallowRef 定义，初始值可以为 null
const activeComponent = shallowRef(null);
watch(
  () => orgList.value,
  (newList) => {
    if (newList?.length == 1) {
      const type = newList[0]?.type;
      if (componentMap[type]) {
        activeComponent.value = componentMap[type];
      }
    } else {
      activeComponent.value = null;
    }
  },
  { immediate: true } // 立即执行一次，确保初始加载有值
);
</script>

<style lang="scss" scoped></style>
