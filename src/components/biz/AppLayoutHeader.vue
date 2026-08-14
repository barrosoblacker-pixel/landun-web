<script setup lang="ts">
import ReminderIcon from '@/assets/icons/Reminder.svg?component';
// import DownLoadIcon from '@/assets/icons/downloadIcon.svg?component';
import setUpIcon from '@/assets/icons/setUpIcon.svg?component';
// import signIcon from '@/assets/icons/signIcon.svg?component';
import MessageNotification from '@/components/biz/messageNotification.vue';
import ProcessAuditIcon from '@/components/biz/ProcessAuditIcon.vue';
import { ref } from 'vue';
import SignIconComponent from '@/components/biz/signIconComponent.vue';
import PersonalCenter from '@/views/Home/components/PersonalCenter.vue';
import { useRouter } from 'vue-router';
import SectionSelectGroup from './SectionSelectGroup/SectionSelectGroup.vue';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
import templateManage from '@/assets/icons/templateManage.svg?component';
import fileCenter from '@/assets/icons/FileCenterIcon.svg?component';
import HeaderSearch from '@/components/biz/PublicSearch/HeaderSearch.vue';
import HeaderBrandMenu from '@/components/biz/HeaderBrandMenu.vue';
const router = useRouter();
const PersonalCenterRef = ref<InstanceType<typeof PersonalCenter> | null>();
const MessageNotificationRef = ref<InstanceType<typeof MessageNotification> | null>();
const { routesRegistry } = storeToRefs(usePermissionStore());
const props = withDefaults(
  defineProps<{
    showOther?: boolean;
    headerTitle?: string;
    customRouter?: boolean;
    selectGroup?: boolean;
  }>(),
  {
    showOther: true,
    headerTitle: '蓝盾管理后台',
    customRouter: false,
    selectGroup: true,
  }
);

const emits = defineEmits<{
  (e: 'iconCallback'): void;
  (e: 'ready'): void;
}>();

const handleReplaceRouter = () => {
  if (props.customRouter) {
    emits('iconCallback');
  } else {
    router.push({ name: 'homeIndex' });
  }
};

const handleToSystemCenter = () => {
  let path = '/systemCenter';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'SYSTEM_CENTER');
};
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
defineExpose({
  PersonalCenterRef,
});
</script>
<template>
  <div class="w-full flex items-center h-[60px] px-14px py-10px border-b-1 bg-[#fff]">
    <HeaderBrandMenu :title="headerTitle" :custom-router="customRouter" @brand-click="handleReplaceRouter" />
    <div class="ml-16 mr-auto">
      <SectionSelectGroup v-if="selectGroup" @ready="emits('ready')" />
    </div>
    <div class="flex flex-row gap-x-8px items-center ml-auto">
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

      <template v-if="showOther">
        <!-- <el-tooltip v-if="routesRegistry?.some((item) => item?.name === 'SYSTEMCENTER')" effect="light" content="系统中心" placement="bottom">
          <el-icon :size="17"><DownLoadIcon /></el-icon>
      </el-tooltip> -->
        <MessageNotification ref="MessageNotificationRef" floating />
      </template>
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
