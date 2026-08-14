<script setup lang="ts">
// import DownLoadIcon from '@/assets/icons/downloadIcon.svg?component';
import { onUnmounted, ref } from 'vue';
import PersonalCenter from '@/views/Home/components/PersonalCenter.vue';
import SectionSelectGroup from './SectionSelectGroup/SectionSelectGroup.vue';
import setUpIcon from '@/assets/icons/setUpIcon.svg?component';
import ReminderIcon from '@/assets/icons/Reminder.svg?component';
import templateManage from '@/assets/icons/templateManage.svg?component';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import fileCenter from '@/assets/icons/FileCenterIcon.svg?component';
import { usePermissionStore } from '@/store/permissionStore';
import MessageNotification from '@/components/biz/messageNotification.vue';
import ProcessAuditIcon from '@/components/biz/ProcessAuditIcon.vue';
import HeaderSearch from '@/components/biz/PublicSearch/HeaderSearch.vue';
import SignIconComponent from '@/components/biz/signIconComponent.vue';
import HeaderBrandMenu from '@/components/biz/HeaderBrandMenu.vue';

const PersonalCenterRef = ref<InstanceType<typeof PersonalCenter> | null>();
const { routesRegistry } = storeToRefs(usePermissionStore());
const sectionStore = useSectionStore();

withDefaults(
  defineProps<{
    text?: string | object;
    showIcon?: boolean;
    filterStartWidth?: string;
  }>(),
  {
    text: '蓝盾',
    showIcon: true,
    filterStartWidth: '',
  }
);

const emit = defineEmits<{ ready: [] }>();

const handleToSystemCenter = () => {
  const path = '/systemCenter';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'SYSTEM_CENTER');
};

function handleToTemplateManage() {
  const path = '/templateManage';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'TEMPLATE_MANAGE');
}

function handleToFileCenter() {
  const path = '/fileCenterLayout';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'FILE_CENTER_WINDOW');
}

function handleToReminder() {
  const path = '/reminder';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'REMINDER');
}

onUnmounted(() => {
  sectionStore.resetSection();
});
</script>

<template>
  <div
    class="production-app-layout-header"
    :class="{ 'production-app-layout-header--main-aligned': filterStartWidth }"
    :style="filterStartWidth ? { '--filter-start-width': filterStartWidth } : undefined">
    <div class="production-app-layout-header__brand">
      <HeaderBrandMenu :title="text" :show-badge="showIcon" />
    </div>
    <div class="production-app-layout-header__filters">
      <SectionSelectGroup @ready="emit('ready')" />
    </div>
    <div class="production-app-layout-header__actions">
      <HeaderSearch />
      <!-- <el-icon :size="16"><DownLoadIcon /></el-icon> -->
      <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'REMINDER')" effect="light" content="提醒事项" placement="bottom">
        <div class="header-icon-action" @click="handleToReminder">
          <el-icon :size="17"><ReminderIcon /></el-icon>
        </div>
      </el-tooltip>
      <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'TO_BE_SIGNED')" effect="light" content="待我签字" placement="bottom">
        <div class="header-icon-action">
          <SignIconComponent />
        </div>
      </el-tooltip>
      <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'FILE_CENTER_LAYOUT')" effect="light" content="资料中心" placement="bottom">
        <div class="header-icon-action" @click="handleToFileCenter">
          <el-icon :size="17"><fileCenter /></el-icon>
        </div>
      </el-tooltip>
      <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'TEMPLATE_MANAGE')" effect="light" content="模板管理" placement="bottom">
        <div class="header-icon-action" @click="handleToTemplateManage">
          <el-icon :size="17"><templateManage /></el-icon>
        </div>
      </el-tooltip>
      <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'PROCESS_MANAGEMENT')" effect="light" content="工作流程管理" placement="bottom">
        <div class="header-icon-action">
          <ProcessAuditIcon />
        </div>
      </el-tooltip>
      <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'SYSTEMCENTER')" effect="light" content="系统中心" placement="bottom">
        <div class="header-icon-action" @click="handleToSystemCenter">
          <el-icon :size="17">
            <setUpIcon />
          </el-icon>
        </div>
      </el-tooltip>
      <MessageNotification floating />
      <PersonalCenter ref="PersonalCenterRef" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.production-app-layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 60px;
  padding: 10px;
}

.production-app-layout-header--main-aligned {
  display: grid;
  grid-template-columns: var(--filter-start-width) minmax(0, 1fr) auto;
  padding-left: 0;
  column-gap: 0;
}

.production-app-layout-header__brand,
.production-app-layout-header__filters,
.production-app-layout-header__actions {
  display: flex;
  align-items: center;
  min-width: 0;
}

.production-app-layout-header--main-aligned .production-app-layout-header__brand {
  padding-left: 15px;
}

.production-app-layout-header__filters {
  justify-content: flex-start;
  margin-right: auto;
  margin-left: 3.875rem;
}

.production-app-layout-header--main-aligned .production-app-layout-header__filters {
  margin-right: 0;
  margin-left: 0;
}

.production-app-layout-header__actions {
  justify-content: flex-end;
  gap: 8px;
}

.production-app-layout-header--main-aligned .production-app-layout-header__actions {
  padding-right: 15px;
}

.header-icon-action {
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #1f2933;
  border-radius: 999px;
  cursor: pointer;
  transition:
    transform 0.18s ease,
    background-color 0.18s ease,
    box-shadow 0.18s ease,
    color 0.18s ease;

  &:hover {
    color: #101828;
    background-color: #ffffff;
    box-shadow: 0 8px 22px rgba(15, 23, 42, 0.14);
    transform: translateY(-2px);
  }
}

.header-icon-action :deep(.process-audit-icon-page),
:deep(.noticePage--floating) {
  width: 40px;
  height: 40px;
}

.header-icon-action :deep(.process-audit-icon-page > div) {
  justify-content: center;
  gap: 0;
}

.header-icon-action :deep(.header-corner-badge),
:deep(.noticePage--floating .notice-corner-badge) {
  top: 5px;
  right: 5px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  box-sizing: border-box;
  line-height: 14px;
  transform: translate(30%, -30%);
}
</style>
