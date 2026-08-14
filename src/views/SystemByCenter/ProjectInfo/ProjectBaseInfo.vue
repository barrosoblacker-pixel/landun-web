<template>
  <div class="project-workbench-page w-full h-full flex flex-col">
    <div v-if="tabList?.length" class="project-workbench-shell w-full h-full flex flex-col">
      <ProjectWorkbenchHeader :active-tab="activeTab" :tab-list="tabList" @tab-change="tabChange" />
      <div class="project-workbench-content">
        <ProjectWorkbenchView :pane="activeTab" @switch-pane="tabChange" />
      </div>
    </div>
    <div v-else class="project-workbench-empty">
      <el-empty :image-size="140" description="暂无数据" />
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';
import ProjectWorkbenchHeader from './components/ProjectInfo/ProjectWorkbenchHeader.vue';
import ProjectWorkbenchView from './components/ProjectInfo/ProjectWorkbenchView.vue';

const TABS = [
  {
    label: '总览',
    value: 'overview',
    permission: 'systemCenter:projectBaseInfo:details',
  },
  {
    label: '基础资料',
    value: 'base',
    permission: 'systemCenter:projectBaseInfo:details',
  },
  {
    label: '标段信息',
    value: 'sections',
    permission: 'systemCenter:sectionInfo:details',
  },
  {
    label: '附件',
    value: 'approval',
    permission: 'systemCenter:projectBaseInfo:fileDetails',
  },
];

const curTab = ref({});
const tabList = ref([]);
const activeTab = ref('overview');

const tabChange = (val) => {
  const cur = tabList.value.filter((item) => item.value === val);
  curTab.value = cur[0] || {};
  activeTab.value = curTab.value?.value || 'overview';
};

function getTabList() {
  tabList.value = getCurTabs(TABS);
  if (tabList.value.length > 0) {
    curTab.value = tabList.value[0] || {};
    activeTab.value = curTab.value?.value || 'overview';
  }
}

onMounted(() => {
  getTabList();
});
</script>

<style lang="scss" scoped>
.project-workbench-page {
  --primary: #2563eb;
  --primary-light: #eff6ff;
  --primary-lighter: #f5f9ff;
  --primary-dark: #1d4ed8;
  --emerald: #10b981;
  --emerald-light: #ecfdf5;
  --orange: #f59e0b;
  --orange-light: #fffbeb;
  --purple: #8b5cf6;
  --purple-light: #f5f3ff;
  --danger: #ef4444;
  --danger-light: #fef2f2;
  --gray-50: #f8fafd;
  --gray-100: #f3f6fb;
  --gray-150: #eff2f7;
  --gray-200: #e6eaf2;
  --gray-300: #c9d4e6;
  --gray-400: #94a3b8;
  --gray-500: #64748b;
  --gray-600: #475569;
  --gray-700: #334155;
  --gray-800: #1f2937;
  --gray-900: #0f172a;
  --surface: #ffffff;
  --radius-sm: 10px;
  --radius-md: 14px;
  --radius-lg: 16px;
  --shadow-1: 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-2: 0 4px 16px rgba(30, 58, 138, 0.07);
  --shadow-3: 0 8px 24px rgba(30, 58, 138, 0.1);
  --shadow-blue: 0 4px 12px rgba(59, 130, 246, 0.25);
  font-family: 'HarmonyOS Sans SC', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
  min-height: 0;
  color: var(--gray-700);
  background:
    radial-gradient(circle at 24% 0%, rgba(59, 130, 246, 0.12) 0, rgba(59, 130, 246, 0.06) 28%, rgba(59, 130, 246, 0) 52%),
    linear-gradient(180deg, #f8fbff 0%, #eef3fb 48%, #f6f8fc 100%);
}

.project-workbench-shell {
  min-height: 0;
  overflow: hidden;
  background: transparent;
}

.project-workbench-content {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  background: transparent;
}

.project-workbench-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}

:deep(.el-empty) {
  width: 100% !important;
  background: var(--surface);
  border-radius: var(--radius-md);
}
</style>
