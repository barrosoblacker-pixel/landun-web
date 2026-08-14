<template>
  <!-- 专项工作主页面 -->
  <div class="w-full h-full flex flex-col no-tab-card" v-if="sectionId">
    <div class="flex items-center">
      <div class="text-[18px]">{{ curTab?.label }}</div>
      <el-tabs class="customTabs" style="margin: 0 auto" v-model="activeTab" type="card" @tab-click="handleClick">
        <el-tab-pane v-for="pane in tabList" :key="pane.value" :label="pane.label" :name="pane.value"> </el-tab-pane>
      </el-tabs>
    </div>
    <el-divider class="divider-full-width" />
    <div class="w-full h-full overflow-hidden">
      <component :is="componentName" :activeName="activeTab"></component>
    </div>
  </div>
  <div v-else class="no-tab-card h-full">
    <el-empty description="暂无数据" :image-size="140"></el-empty>
  </div>
</template>

<script setup>
import { ref, markRaw, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import SpecialWork from './components/SpecialWork.vue';
import SpecialWorkConfig from './components/SpecialWorkConfig.vue';
// import { usePermissionStore } from '@/store/permissionStore';
import { useSectionStore } from '@/store/sectionStore';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';

// 状态管理
const { sectionId } = storeToRefs(useSectionStore());
// const { permissions } = storeToRefs(usePermissionStore());

// 组件相关
const componentName = ref(null);
const curTab = ref({});
const tabList = ref([]);
const activeTab = ref(0);

// 选项卡配置
const TABS = [
  {
    label: '专项工作',
    value: 0,
    permission: 'system:special:work:tab',
  },
  {
    label: '专项工作配置',
    value: 1,
    permission: 'system:special:work:config:tab',
  },
];

// 组件映射关系
const refMap = {
  0: SpecialWork,
  1: SpecialWorkConfig,
};

// 处理选项卡点击
const handleClick = (tab) => {
  const cur = tabList.value.find((item) => item.value == tab.paneName);
  curTab.value = cur || {};
  activeTab.value = curTab.value?.value;
  componentName.value = markRaw(refMap[activeTab.value]);
};

// 获取有权限的选项卡列表
function getTabList() {
  tabList.value = getCurTabs(TABS);
  if (tabList.value.length > 0) {
    curTab.value = tabList.value[0] || {};
    activeTab.value = curTab.value?.value;
    componentName.value = markRaw(refMap[activeTab.value]);
  }
}

// 初始化
onMounted(() => {
  // 确保有权限且sectionId存在时才加载
  // if (sectionId.value) {

  // }
  getTabList();
});
</script>

<style lang="scss" scoped>
.specialWorkCard {
  min-height: 0;
  padding: 16px 16px 0;
  background: #fff;
  border-radius: 12px 12px 0 0;
}
.divider-full-width {
  margin: 0 -0px; // 抵消父元素的左右内边距
  position: relative;
  left: -24px;
  width: calc(100% + 40px); // 左右各扩展10px
  margin-bottom: 12px;
}

// 滚动条样式
:deep(.gridMangerContainer_left ::-webkit-scrollbar) {
  width: 6px;
}

:deep(.gridMangerContainer_left ::-webkit-scrollbar-thumb) {
  background: #c1c1c1;
  border-radius: 3px;
}

:deep(.gridMangerContainer_left ::-webkit-scrollbar-thumb:hover) {
  background: #a8a8a8;
}

.grid-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 50px;
}
</style>
