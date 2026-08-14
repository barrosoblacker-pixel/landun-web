<template>
  <div class="w-full h-full flex dataCenterContainer" v-if="sectionId || orgList?.length == 1">
    <!-- 左侧目录区域 - 使用 el-menu -->
    <div class="h-full dataCenterContainer_left" v-loading="loading">
      <div class="h-45px line-height-45px text-center directory-title" style="font-size: 15px; font-weight: 500">资料目录</div>
      <el-scrollbar height="80vh">
        <div class="w-[100%] h-full" v-if="directoryItems.length">
          <el-menu :default-active="activeIndex" class="directory-menu" @select="handleSelect">
            <el-menu-item :index="index.toString()" v-for="(item, index) in directoryItems" class="directory-menu-item" :key="index">
              {{ item.name }}
            </el-menu-item>
          </el-menu>
        </div>
        <div v-else class="w-[100%] h-full">
          <el-empty description="暂无数据" />
        </div>
      </el-scrollbar>
    </div>
    <div class="h-full dataCenterContainer_right">
      <fileBox :activeDirectory="activeDirectory" ref="fileBoxRef" />
    </div>
  </div>
  <div v-else>
    <el-empty description="请选择一个标段" />
  </div>
</template>
<script setup>
import { ref, onMounted, watch } from 'vue';
import { getDataCenterMenulist } from '@/data/dataCenter/dataCenter.js';
import fileBox from './components/fileBox.vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { sectionId, orgList } = storeToRefs(useSectionStore());
const loading = ref(false);
const directoryItems = ref([]);
const activeIndex = ref('0');
const activeName = ref('资料目录');
const fileBoxRef = ref(null);
// 当前激活目录
const activeDirectory = ref({});
const handleSelect = (index) => {
  activeIndex.value = index;
  activeDirectory.value = directoryItems.value[index] || {};
  activeName.value = directoryItems.value[index].name;
  fileBoxRef.value.initFileList(activeDirectory.value);
};
// 获取文件目录
const getDirectoryItems = async () => {
  if (sectionId.value || orgList.value?.length == 1) {
    loading.value = true;
    let orgId = sectionId.value || orgList.value[0]?.id;
    getDataCenterMenulist({ orgId })
      .then((res) => {
        directoryItems.value = res.data || [];
        activeDirectory.value = directoryItems.value[0] || {};
        activeName.value = directoryItems.value[0].name;
        fileBoxRef.value.initFileList(activeDirectory.value);
      })
      .finally(() => {
        loading.value = false;
      });
  }
};
watch(
  () => orgList.value,
  () => {
    getDirectoryItems();
  },
  { deep: true }
);
onMounted(() => {
  getDirectoryItems();
});
</script>
<style scoped>
.dataCenterContainer {
  height: 88.8vh; /* 根据实际布局调整 */
  display: flex;
  padding: 0 16px;
}

.dataCenterContainer_left {
  border-radius: 20px;
  background-color: white;
  width: 15%;
  margin-right: 10px;
  /* padding: 0 10px; */
  padding-left: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden; /* 隐藏内部溢出 */
}
.dataCenterContainer_right {
  border-radius: 20px;
  flex: 1;
  background-color: white;
  overflow: hidden;
}
.grid-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 50px;
}

.directory-menu {
  box-sizing: border-box;
  border-right: none;
  flex: 1;
  /* overflow-y: hidden;
  scrollbar-width: none;
  transition: overflow-y 0.3s ease; */
  padding-right: 16px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.directory-menu-item {
  box-sizing: border-box;
  /* height: auto !important; */
  /* padding: 12px 20px !important; */
  /* border-bottom: 1px solid #f5f5f5; */
  border-radius: 10px;
}

.directory-menu-item:hover {
  background-color: #e8f4ff !important;
}

.directory-menu-item.is-active {
  background-color: #e8f4ff !important;
}

.menu-item-content {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.item-text {
  line-height: 1.4;
}

.directory-menu::-webkit-scrollbar {
  width: 6px;
}

.directory-menu::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.directory-menu::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

:deep(.el-table .el-table__inner-wrapper .el-table__header .el-table__cell) {
  color: #666666;
  font-size: 13px;
  background-color: #fff !important;
}
:deep(.el-table) {
  --el-table-border: none;
}

/* :deep(.el-table__cell) {
  border-right: 1px solid var(--el-table-border-color) !important;
}

.el-table__cell:last-child {
  border-right: none !important;
} */
.el-divider--horizontal {
  margin-bottom: 0px !important;
}
</style>
