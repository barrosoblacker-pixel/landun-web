<script setup lang="ts">
import ReminderIcon from '@/assets/icons/Reminder.svg?component';
import DownLoadIcon from '@/assets/icons/downloadIcon.svg?component';
import setUpIcon from '@/assets/icons/setUpIcon.svg?component';
import { onUnmounted, ref } from 'vue';
import PersonalCenter from '@/views/Home/components/PersonalCenter.vue';
const PersonalCenterRef = ref<InstanceType<typeof PersonalCenter> | null>();
import SectionSelectGroup from './SectionSelectGroup/SectionSelectGroup.vue';
import { useSectionStore } from '@/store/sectionStore';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
import templateManage from '@/assets/icons/templateManage.svg?component';
import MessageNotification from '@/components/biz/messageNotification.vue';
import ProcessAuditIcon from '@/components/biz/ProcessAuditIcon.vue';
import fileCenter from '@/assets/icons/FileCenterIcon.svg?component';
import HeaderSearch from '@/components/biz/PublicSearch/HeaderSearch.vue';
import SignIconComponent from '@/components/biz/signIconComponent.vue';
import HeaderBrandMenu from '@/components/biz/HeaderBrandMenu.vue';
withDefaults(
  defineProps<{
    headerTitle?: string;
  }>(),
  {
    headerTitle: '在线论证',
  }
);
const { routesRegistry } = storeToRefs(usePermissionStore());
const sectionStore = useSectionStore();
const handleToSystemCenter = () => {
  let path = '/systemCenter';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'SYSTEM_CENTER');
};
const emit = defineEmits<{ ready: [] }>();
// 模板管理
function handleToTemplateManage() {
  let path = '/templateManage';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'TEMPLATE_MANAGE');
}
// 资料中心
function handleToFileCenter() {
  let path = '/fileCenterLayout';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'FILE_CENTER_WINDOW');
}
// 提醒事项
function handleToReminder() {
  let path = '/reminder';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'REMINDER');
}
onUnmounted(() => {
  sectionStore.resetSection();
});
</script>
<template>
  <div class="w-full flex items-center justify-between h-[60px] px-20px py-10px">
    <HeaderBrandMenu :title="headerTitle" />
    <div class="ml-24 mr-auto">
      <SectionSelectGroup @ready="emit('ready')" />
    </div>
    <div class="flex flex-row gap-8px items-center">
      <HeaderSearch />
      <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'REMINDER')" effect="light" content="提醒事项" placement="bottom">
        <div class="header-icon-action" @click="handleToReminder">
          <el-icon :size="17"> <ReminderIcon /> </el-icon>
        </div>
      </el-tooltip>
      <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'TO_BE_SIGNED')" effect="light" content="待我签字" placement="bottom">
        <div class="header-icon-action">
          <SignIconComponent />
        </div>
      </el-tooltip>
      <div class="header-icon-action">
        <el-icon :size="16"><DownLoadIcon /></el-icon>
      </div>
      <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'FILE_CENTER_LAYOUT')" effect="light" content="资料中心" placement="bottom">
        <div class="header-icon-action" @click="handleToFileCenter">
          <el-icon :size="17"> <fileCenter /> </el-icon>
        </div>
      </el-tooltip>
      <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'TEMPLATE_MANAGE')" effect="light" content="模板管理" placement="bottom">
        <div class="header-icon-action" @click="handleToTemplateManage">
          <el-icon :size="17"> <templateManage /> </el-icon>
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
      <MessageNotification ref="MessageNotificationRef" floating />

      <PersonalCenter ref="PersonalCenterRef" />
    </div>
  </div>
</template>

<style scoped lang="scss">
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
</style>
