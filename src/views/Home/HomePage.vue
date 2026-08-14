<template>
  <div class="hom_box h-full bg-cover bg-center" :style="backgroundStyle">
    <div :class="mediaClass.headHeight" class="hom_head w-full flex items-center justify-between">
      <div class="flex items-center relative">
        <span class="w-[60px] h-[60px]">
          <IconImg class="w-[60px] h-[60px] absolute top-2" />
        </span>
        <span class="text-[#ffff] text-[37px] ml-2">蓝盾</span>
      </div>
      <div class="flex items-center gap-x-8 text-[#ffff] text-[14px]"></div>
    </div>
    <div :class="mediaClass.searchHeight" class="search_panel flex items-center justify-center pos-relative">
      <el-input
        @keyup.enter="handleEnter"
        :prefix-icon="Search"
        clearable
        class="!w-140 !h-12 !rounded-10 search-input"
        v-model="keyWord"
        maxlength="50"
        style="width: 240px"
        placeholder="请输入搜索内容" />
      <div class="search_actions">
        <span class="flex items-end gap-x-1 cursor-pointer">
          <MessageNotification ref="MessageNotificationRef" custom>
            <template #customIcon>
              <el-icon :size="15">
                <NoticeSvg fill="#7b8491" />
              </el-icon>
            </template>
            <template #text>{{ '消息通知' }} </template>
          </MessageNotification>
        </span>
        <PersonalCenter ref="PersonalCenterRef" />
      </div>
      <div class="search_shortcuts">
        <div v-for="item in searchShortcutList" :key="item.type" :class="['search_shortcut_item']" @click="handleSearchShortcut(item.type)">
          <SvgIcon class="search_shortcut_icon" :icon="item.icon" :size="32" />
          <div class="search_shortcut_info">
            <div class="search_shortcut_title">{{ item.title }}</div>
            <div class="search_shortcut_desc">{{ item.desc }}</div>
          </div>
        </div>
      </div>
    </div>
    <div class="shortcut_panel flex justify-center">
      <div class="flex gap-3">
        <div v-if="!approvedIdentityList?.length && !identityLoading" class="w-260 rounded-6 h-39 bg-[#efeeef] flex items-center justify-center">
          <el-button @click="getIdentityList({ accountId: userAccount?.id })" type="primary">认证</el-button>
        </div>
        <!-- 模块 -->
        <div v-else class="w-260 rounded-6 h-39 bg-[#efeeef] flex items-center">
          <cationApply />
        </div>
      </div>
    </div>
    <div class="home_content flex justify-center gap-3 mt-3">
      <div class="system_app_card w-full rounded-6 bg-[#ffff] h-58">
        <div class="flex">
          <SvgIcon icon="systemApplications" :size="22" />
          <div class="text-[15px]">系统应用</div>
        </div>
        <cationApply v-if="approvedIdentityList?.length" />
        <div v-else class="no-identity-state">
          <img class="no-identity-icon" :src="noIdentityUrl" alt="" />
          <div class="no-identity-text">完成<span class="no-identity-link" @click="handleIdentityAuth">身份认证</span>后可访问功能</div>
        </div>
      </div>
    </div>

    <div class="quick_barrage_wrapper">
      <div class="quick_barrage_card">
        <!-- 快捷查询 -->
        <QuickSearch :startScroll="startScroll" />
      </div>
      <div class="floating_actions">
        <div class="action_button_wrapper" @mouseenter="hoverNotepad = true" @mouseleave="hoverNotepad = false">
          <div class="action_tooltip">点击打开记事本</div>
          <button class="action_button" @click="openNotepad">
            <SvgIcon :icon="hoverNotepad ? 'notebookActivate' : 'notebook'" :size="20" class="action_icon" />
          </button>
        </div>
        <div class="action_button_wrapper" @mouseenter="hoverCall = true" @mouseleave="hoverCall = false">
          <div class="action_tooltip">
            <p>匠道科技</p>
            <p>17366377101</p>
          </div>
          <button class="action_button">
            <SvgIcon :icon="hoverCall ? 'practiceCallActivate' : 'practiceCall'" :size="20" class="action_icon" />
          </button>
        </div>
      </div>
    </div>

    <div class="footer_support">江苏匠道安全科技有限公司提供技术服务</div>

    <!-- 记事本 -->
    <NotepadLoading class="hidden-notepad-carrier" ref="floatingNotepadRef" />

    <!-- 新增身份 -->
    <AddIdentityInfo ref="AddIdentityInfoRef" @submit="getIdentityList({ accountId: userAccount?.id })" />
  </div>
</template>

<script setup>
import { getToDoList } from '@/data/globalData';
import NotepadLoading from './components/NotepadLoading.vue';
import cationApply from './components/cationApply.vue';
import PersonalCenter from './components/PersonalCenter.vue';
import AddIdentityInfo from '@/components/biz/AddIdentityInfo.vue';
import { ref, computed, onMounted, provide, onUnmounted } from 'vue';
import defaultBgUrl from '@/assets/images/pg.png?url';
import NoticeSvg from '@/assets/svg/noticeWhite.svg?component';
import IconImg from '@/assets/icons/profile.svg';
import noIdentityUrl from '@/assets/icons/HomeIcons/noIdentity.svg?url';
import { useGetIdentityList } from '@/data/account';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import QuickSearch from './components/QuickSearch.vue';
import { ApproveStatusEnum } from '@/enums/userAuditEnum';
import { Search } from '@element-plus/icons-vue';
import { defile } from '@/utils/jsencrypt';
import MessageNotification from '@/components/biz/messageNotification.vue';
import { useRouter } from 'vue-router';
import SvgIcon from '@/components/base/SvgIcon.vue';
const router = useRouter();
const floatingNotepadRef = ref(null);
const hoverNotepad = ref(false);
const hoverCall = ref(false);
const PersonalCenterRef = ref(null);
const AddIdentityInfoRef = ref(null);
const openNotepad = () => {
  floatingNotepadRef.value?.showDialog();
};

// 屏幕高度监听
const screenHeight = ref(window.innerHeight);

// 监听屏幕高度变化
const handleResize = () => {
  screenHeight.value = window.innerHeight;
};

const toDoNumber = ref(0);

// 搜索容器class计算属性
const mediaClass = computed(() => {
  let classObj = {
    searchHeight: 'h-44',
    headHeight: 'h-[80px]',
  };
  if (screenHeight.value <= 850) {
    classObj = {
      searchHeight: 'h-22',
      headHeight: 'h-[60px]',
    };
  }
  return classObj;
});

// 快捷查询开始滚动
const searchShortcutList = [
  {
    type: 'project',
    icon: 'project',
    title: '项目接入',
    desc: '还没有项目？点击创建',
  },
  {
    type: 'bidSection',
    icon: 'bidSection',
    title: '标段接入',
    desc: '按顺序接入(建设、施工、监理)',
  },
  // {
  //   type: 'authentication',
  //   icon: 'authentication',
  //   title: '身份认证',
  //   desc: '无身份？点击获取',
  // },
  {
    type: 'historyRecord',
    icon: 'historyRecord',
    title: '历史申请',
    desc: '点击查看已申请记录',
  },
  {
    type: 'appDownload',
    icon: 'appDownload',
    title: 'APP下载',
    desc: '点击获取下载二维码(Android)',
  },
  {
    type: 'helpCenter',
    icon: 'helpCenter',
    title: '帮助中心',
    desc: '常见问题，解答疑问',
  },
];

const handleSearchShortcut = (type) => {
  switch (type) {
    case 'project':
    case 'bidSection':
    case 'historyRecord':
      router.push({ name: 'projectApplication', query: { type } });
      break;
    case 'authentication':
      getIdentityList({ accountId: userAccount.value?.id });
      break;
    case 'helpCenter':
      goHelpCenter();
      break;
    case 'appDownload':
      if (PersonalCenterRef.value) {
        PersonalCenterRef.value.showAPPdialog = true;
      }
      break;
    default:
      break;
  }
};

const handleIdentityAuth = () => {
  AddIdentityInfoRef.value?.addIdentity();
};

const startScroll = ref(true);
// 更新滚动状态
function updateScrollStatus(status) {
  startScroll.value = status;
}
provide('updateScrollStatus', updateScrollStatus);
// 筛选列表
// const searchList = ref([]);
const keyWord = ref('');
const handleEnter = () => {
  router.push({
    name: 'publicSearch',
    query: {
      keyWord: keyWord.value,
    },
  });
};
const backgroundUrl = ref(defaultBgUrl);
const backgroundStyle = computed(() => {
  const select = userAccount.value?.backgroundFileId;
  const selectFile = userAccount.value?.sysFiles?.find((item) => item.id === select);
  if (select?.length) {
    return { backgroundImage: `url(${defile(selectFile?.filePath ?? '')})` };
  }
  return { backgroundImage: `url(${backgroundUrl.value})` };
});

const { userAccount, userIdentityList } = storeToRefs(useUserStore());
// 认证通过的身份
const approvedIdentityList = ref([]);
let identityLoading = ref(true);
const { getIdentityList } = useGetIdentityList({
  onSuccess(data) {
    approvedIdentityList.value = data.data?.filter((item) => item.approveStatus === ApproveStatusEnum.APPROVAL && item.status === 'ACTIVE');
    userIdentityList.value = data.data;
    identityLoading.value = false;
  },
});
//帮助中心
function goHelpCenter() {
  let path = '/helpCenter';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'HELP_CENTER');
}
onMounted(() => {
  identityLoading.value = true;
  getIdentityList({ accountId: userAccount.value?.id });
  // 获取待办事项数量
  getToDoList({}).then((res) => {
    toDoNumber.value = res.data;
  });
  // 添加窗口大小变化监听
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  // 清理事件监听器
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped lang="scss">
:deep(.notice-corner-badge) {
  top: -7px !important;
  right: -4px !important;
}
.hom_box {
  position: relative;
  min-height: 100%;
  overflow: auto;
  padding: 1px 24px 64px;
  background: #eef0f2 !important;
  color: #333;
  box-sizing: border-box;
}

.hom_box::before {
  content: '';
  position: absolute;
  top: 74px;
  left: 50%;
  width: min(1280px, calc(100vw - 160px));
  height: 680px;
  padding-top: 28px;
  color: #858b96;
  font-size: 16px;
  border-top: 0;
  transform: translateX(-50%);
  pointer-events: none;
  box-sizing: border-box;
}

.hom_head {
  position: relative;
  z-index: 1;
  width: min(1280px, calc(100vw - 160px));
  height: 166px !important;
  /* margin: 104px auto 0; */
  padding: 40px 180px 48px;
  align-items: flex-start;
  background:
    linear-gradient(90deg, rgba(18, 119, 196, 0.98), rgba(38, 136, 210, 0.94)),
    url('@/assets/icons/HomeIcons/HomePageBackground.svg') center/cover no-repeat;
  box-sizing: border-box;
}

.hom_head > .flex:first-child {
  gap: 10px;
  margin-top: 0;
}

.hom_head > .flex:first-child span:first-child {
  width: 56px !important;
  height: 56px !important;
}

.hom_head > .flex:first-child span:last-child {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0;
  line-height: 56px;
}

.hom_head > .flex:last-child {
  max-width: 430px;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px 26px;
  font-size: 14px !important;
  font-weight: 600;
  line-height: 1.7;
}

.hom_box > div:nth-of-type(2) {
  position: relative;
  z-index: 3;
  width: min(930px, calc(100vw - 240px));
  height: auto !important;
  min-height: 178px !important;
  margin: -46px auto 0;
  padding: 0 18px;
  justify-content: flex-start;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 12px 28px rgba(37, 48, 68, 0.13);
  box-sizing: border-box;
}

.hom_box > div:nth-of-type(2)::after {
  content: '';
  flex: 1;
}

.search-input {
  width: 340px !important;
  height: 36px !important;
}

:deep(.search-input .el-input__wrapper) {
  min-height: 36px;
  padding: 0 16px;
  background: #f5f7fa;
  box-shadow: none;
  border-radius: 50px;
  opacity: 1;
}

:deep(.search-input .el-input__inner) {
  font-size: 13px;
  color: #606975;
}

.hom_box > div:nth-of-type(3) {
  position: relative;
  z-index: 2;
  width: min(930px, calc(100vw - 240px));
  margin: -68px auto 0;
  padding-left: 360px;
  justify-content: flex-start;
  pointer-events: none;
  box-sizing: border-box;
}

.hom_box > div:nth-of-type(3) > .flex {
  width: 100%;
  gap: 12px;
  pointer-events: auto;
}

.hom_box > div:nth-of-type(3) > .flex > div {
  height: 58px !important;
  background: #f7f8fa !important;
  border-radius: 10px !important;
  box-shadow: none;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    background-color 0.18s ease;
}

.hom_box > div:nth-of-type(3) > .flex > div:hover {
  transform: translateY(-3px);
  background: #fff !important;
  box-shadow: 0 10px 20px rgba(49, 68, 96, 0.14);
}

.hom_box > div:nth-of-type(3) .w-260 {
  width: 160px !important;
  min-width: 160px;
}

.hom_box > div:nth-of-type(3) .w-38\% {
  width: 360px !important;
  min-width: 360px;
}

.hom_box > div:nth-of-type(3) .h-39 {
  height: 58px !important;
}

.hom_box > div:nth-of-type(3) .rounded-4 {
  border-radius: 10px !important;
}

.hom_box > div:nth-of-type(3) .bg-\[\#F36B65\],
.hom_box > div:nth-of-type(3) .bg-\[\#F69F63\] {
  height: 100% !important;
  background: transparent !important;
  color: #2f3540 !important;
  font-size: 14px;
  font-weight: 600;
}

.hom_box > div:nth-of-type(3) .text-13 {
  height: 0 !important;
  overflow: hidden;
  color: #8f97a3;
}

.hom_box > div:nth-of-type(4) {
  position: relative;
  z-index: 1;
  width: min(930px, calc(100vw - 240px));
  margin: 24px auto 0 !important;
  gap: 12px !important;
  align-items: stretch;
}

.hom_box > div:nth-of-type(4)::after {
  position: absolute;
  left: calc(100% + 84px);
  top: 170px;
  width: 330px;
  white-space: pre-line;
  color: #4d4d4d;
  font-size: 18px;
  font-weight: 600;
  line-height: 2.1;
}

.hom_box > div:nth-of-type(4) > .flex:first-child {
  width: 616px !important;
  gap: 12px !important;
}

.hom_box > div:nth-of-type(4) > .flex:first-child > div {
  width: 50% !important;
  height: 340px !important;
  padding: 16px !important;
  background: #fff !important;
  border-radius: 14px !important;
  box-shadow: 0 10px 24px rgba(37, 48, 68, 0.12);
  box-sizing: border-box;
}

.hom_box > div:nth-of-type(4) > .flex-col {
  position: relative;
  width: 302px !important;
  gap: 12px;
}

.hom_box > div:nth-of-type(4) > .flex-col > div {
  background: #fff !important;
  border-radius: 14px !important;
  box-shadow: 0 10px 24px rgba(37, 48, 68, 0.12);
  overflow: hidden;
}

.hom_box > div:nth-of-type(4) > .flex-col > div:first-child {
  height: 204px !important;
}

.hom_box > div:nth-of-type(4) > .flex-col > div:last-child {
  position: absolute;
  left: calc(100% + 18px);
  top: 66px;
  width: 168px !important;
  height: 92px !important;
  overflow: visible;
  background: transparent !important;
  box-shadow: none;
  pointer-events: none;
}

.hom_box > div:nth-of-type(4) > .flex-col > div:last-child::before,
.hom_box > div:nth-of-type(4) > .flex-col > div:last-child::after {
  position: absolute;
  right: 0;
  width: 54px;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 50%;
  box-shadow: 0 10px 22px rgba(37, 48, 68, 0.12);
  color: #3d88ff;
  font-size: 26px;
  font-weight: 400;
  line-height: 1;
}

.hom_box > div:nth-of-type(4) > .flex-col > div:last-child::before {
  content: '▣';
  top: -8px;
}

.hom_box > div:nth-of-type(4) > .flex-col > div:last-child::after {
  content: '♧';
  top: 72px;
  transform: rotate(-45deg);
}

:deep(.educationVideoCard),
:deep(.publicInfo) {
  height: 100%;
}

:deep(.educationVideoCard_top),
:deep(.publicInfo_top) {
  height: 34px;
  padding-top: 0 !important;
  margin-bottom: 8px;
  font-weight: 700;
  color: #2f3540;
}

:deep(.publicInfo_content) {
  gap: 8px;
}

:deep(.publicInfo_content_row) {
  min-height: 42px;
  padding: 8px 12px;
  background: #f5f6f8;
  border-radius: 8px;
  color: #4e5969;
}

:deep(.publicInfo_content_row:hover) {
  background: #eef5ff;
}

:deep(.publicInfo_content_row .date) {
  margin-top: 3px;
  color: #8a95a3;
  font-size: 12px;
}

:deep(.seamless-warp .infoItem) {
  align-items: center;
  min-height: 27px;
  padding: 4px 2px;
  color: #3b4654;
  font-size: 14px;
}

:deep(.seamless-warp .infoItem a) {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

:deep(.educationVideoCard_content .img) {
  height: 150px !important;
  border-radius: 10px;
}

.date_box {
  flex: 1;
  height: 27px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.3);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.weather_img {
  justify-content: center;
  align-items: center;
  display: flex;
  width: 46%;
}
.aboutBox {
  position: relative;
  padding: 0;
  display: block;
  .bottom {
    display: block;
    .qrCode {
      display: none;
    }
    .info {
      position: absolute;
      top: 66px;
      right: 76px;
      width: 170px;
      min-height: 54px;
      padding: 8px 14px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      background: #fff;
      border-radius: 18px;
      box-shadow: 0 10px 22px rgba(37, 48, 68, 0.12);
      color: #454b54;
      font-size: 14px;
      font-weight: 600;
      line-height: 1.4;
      pointer-events: auto;
    }
  }
  .top {
    display: none;
  }
}

@media (max-width: 1180px) {
  .hom_box {
    padding-right: 16px;
    padding-left: 16px;
  }

  .hom_box::before,
  .hom_head,
  .hom_box > div:nth-of-type(2),
  .hom_box > div:nth-of-type(3),
  .hom_box > div:nth-of-type(4) {
    width: min(930px, calc(100vw - 32px));
  }

  .hom_box::before {
    left: 16px;
    transform: none;
  }

  .hom_head {
    padding-right: 40px;
    padding-left: 40px;
  }

  .hom_box > div:nth-of-type(2),
  .hom_box > div:nth-of-type(3) {
    padding-left: 18px;
  }

  .hom_box > div:nth-of-type(3) {
    margin-top: 12px;
  }

  .hom_box > div:nth-of-type(4)::after,
  .hom_box > div:nth-of-type(4) > .flex-col > div:last-child {
    display: none;
  }
}

@media (max-width: 860px) {
  .hom_head {
    height: auto !important;
    min-height: 148px;
    margin-top: 48px;
    flex-direction: column;
    gap: 18px;
  }

  .hom_box::before {
    display: none;
  }

  .hom_box > div:nth-of-type(2),
  .hom_box > div:nth-of-type(3),
  .hom_box > div:nth-of-type(4),
  .hom_box > div:nth-of-type(4) > .flex:first-child {
    width: 100% !important;
  }

  .hom_box > div:nth-of-type(2) {
    margin-top: -28px;
  }

  .hom_box > div:nth-of-type(3) .w-260,
  .hom_box > div:nth-of-type(3) .w-38\% {
    width: 100% !important;
    min-width: 0;
  }

  .hom_box > div:nth-of-type(3) > .flex,
  .hom_box > div:nth-of-type(4),
  .hom_box > div:nth-of-type(4) > .flex:first-child {
    flex-direction: column;
  }

  .hom_box > div:nth-of-type(4) > .flex:first-child > div,
  .hom_box > div:nth-of-type(4) > .flex-col {
    width: 100% !important;
  }
}

.hom_head {
  width: 100vw !important;
  max-width: none;
  height: 230px !important;
  margin: 0 calc(50% - 50vw) 0 !important;
  padding: 64px calc((100vw - 930px) / 2) 70px !important;
}

.hom_head > .flex:last-child:not(.home_slogan) {
  display: none;
}

.hom_head::after {
  content: '';
  position: absolute;
  left: calc(50% + 160px);
  top: 66px;
  width: 430px;
  color: #fff;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.55;
}

.search_panel {
  display: flex !important;
  justify-content: space-between !important;
  gap: 18px;
}

.search_actions {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-left: auto;
  color: #6c7582;
  font-size: 13px;
  white-space: nowrap;
}

.search_actions :deep(img),
.search_actions :deep(.el-avatar) {
  width: 34px;
  height: 34px;
}

.shortcut_panel {
  position: relative;
  z-index: 3;
  width: min(930px, calc(100vw - 240px));
  min-height: 64px;
  margin: -18px auto 0;
  padding-left: 0 !important;
  justify-content: center !important;
  pointer-events: auto !important;
  box-sizing: border-box;
}

.shortcut_panel > .flex {
  width: 100%;
  justify-content: space-between;
}

.shortcut_panel > .flex > div {
  flex: 1;
  min-width: 0;
  height: 56px !important;
  background: #f7f8fa !important;
  border-radius: 10px !important;
}

.shortcut_panel > .flex > div:has(.system-app-grid) {
  display: none;
}

.shortcut_panel .w-38\% {
  width: 260px !important;
  flex: 0 0 260px;
}

.shortcut_panel .h-39 {
  height: 56px !important;
}

.shortcut_panel .rounded-4 {
  border-radius: 10px !important;
}

.home_content {
  width: min(930px, calc(100vw - 240px));
  margin: 24px auto 0 !important;
  align-items: flex-start;
}

.home_content_left {
  width: 616px !important;
}

.home_content_right {
  width: 302px !important;
  gap: 12px;
}

.system_app_card {
  height: 204px !important;
  padding: 14px 12px 8px;
  overflow: hidden;
  box-sizing: border-box;
}

/* .system_app_title {
  display: flex;
  align-items: center;
  height: 24px;
  color: #2f3540;
  font-size: 14px;
  font-weight: 700;
}

.system_app_title::before {
  content: '';
  width: 14px;
  height: 14px;
  margin-right: 8px;
  border-radius: 4px;
  background: linear-gradient(135deg, #9a6cff, #6c85ff);
} */

.video_card {
  height: 204px !important;
}

.contact_card {
  position: absolute;
  left: calc(100% + 18px);
  top: 178px;
  width: 168px !important;
  height: 92px !important;
  overflow: visible;
  background: transparent !important;
  box-shadow: none !important;
  pointer-events: none;
}

@media (max-width: 1180px) {
  .hom_head {
    padding-right: 40px !important;
    padding-left: 40px !important;
  }

  .hom_head::after {
    right: 40px;
    left: auto;
  }

  .home_content {
    width: min(930px, calc(100vw - 32px));
  }

  .contact_card {
    display: none;
  }
}

@media (max-width: 860px) {
  .hom_head {
    margin-top: 0 !important;
  }

  .hom_head::after {
    position: static;
    display: block;
    width: auto;
    margin-top: 16px;
    font-size: 18px;
  }

  .search_panel {
    flex-wrap: wrap;
    height: auto !important;
    min-height: 96px;
    padding-top: 14px;
    padding-bottom: 14px;
  }

  .search-input,
  .home_content,
  .home_content_left,
  .home_content_right {
    width: 100% !important;
  }

  .home_content,
  .home_content_left {
    flex-direction: column;
  }
}

.hom_head {
  height: 215px !important;
  margin: -1px calc(50% - 50vw) 0 !important;
  padding: 60px calc((100vw - 1440px) / 2) 40px !important;
  background:
    url('@/assets/icons/HomeIcons/image.png') right center / auto 100% no-repeat,
    linear-gradient(180deg, #0c6ebf, #2d83ca) !important;
}

.hom_head > .flex:first-child {
  position: relative;
  z-index: 1;
  align-items: center;
}

.hom_head > .flex:first-child span:first-child {
  width: 58px !important;
  height: 58px !important;
}

.hom_head > .flex:first-child span:last-child {
  margin-left: 12px !important;
  font-size: 30px;
  line-height: 1;
}

.hom_head > .flex:first-child::after {
  content: '公路水运工程安全管理平台';
  position: absolute;
  left: 70px;
  top: 50px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.hom_head::after {
  content: '';
  position: absolute;
  right: max(108px, calc((100vw - 1440px) / 2 + 28px)) !important;
  top: 60px;
  width: 540px;
  height: 74px;
  background: url('@/assets/icons/HomeIcons/topText.png') right center / contain no-repeat;
}

.search_panel {
  margin-top: -48px !important;
}

@media (max-width: 1180px) {
  .hom_head {
    padding-right: 80px !important;
    padding-left: 80px !important;
  }

  .hom_head::after {
    right: 40px;
    left: auto;
  }
}

@media (max-width: 860px) {
  .hom_head {
    min-height: 176px;
    padding: 32px 24px 76px !important;
  }

  .hom_head::after {
    position: absolute;
    right: 24px;
    bottom: 18px;
    left: 24px;
    top: auto;
    width: auto;
    height: 44px;
    margin: 0;
  }
}

.search_panel {
  width: min(1440px, calc(100vw - 160px)) !important;
  height: auto !important;
  min-height: 178px !important;
  margin-top: -48px !important;
  padding: 20px 28px !important;
  display: grid !important;
  grid-template-columns: minmax(260px, 410px) 1fr auto;
  grid-template-rows: 38px 80px;
  column-gap: 16px;
  row-gap: 20px;
  align-items: center;
  background: #fff;
  border-radius: 18px;
  box-shadow: 0 10px 26px rgba(30, 49, 78, 0.14);
}

.search_panel::after {
  display: none;
}

.search-input {
  grid-column: 1 / 2;
  grid-row: 1 / 2;
  width: 410px !important;
  max-width: 100%;
  height: 38px !important;
}

:deep(.search-input .el-input__wrapper) {
  min-height: 38px;
  border-radius: 19px;
  background: #f6f7f9;
}

:deep(.search-input .el-input__inner) {
  font-size: 12px;
}

.search_actions {
  grid-column: 3 / 4;
  grid-row: 1 / 2;
  gap: 14px;
  align-self: center;
  margin-left: 0;
  font-size: 12px;
}

.search_shortcuts {
  grid-column: 1 / 4;
  grid-row: 2 / 3;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  min-width: 0;
}

.search_shortcut_item {
  height: 80px;
  min-width: 0;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 14px;
  background: #f7f7f8;
  border: 1px solid #f1f1f1;
  border-radius: 10px;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.18s ease,
    background-color 0.18s ease;
}

.search_shortcut_item:hover {
  background: #fff;
  border: 1px solid #f1f1f1;
  box-shadow: 0px 5px 10px 0px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.search_shortcut_item:hover .search_shortcut_title {
  color: #367fff;
}

.search_shortcut_icon {
  flex: 0 0 auto;
  width: 32px !important;
  height: 32px !important;
}

.search_shortcut_info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  min-width: 0;
  flex: 1;
}

.search_shortcut_title {
  color: #303846;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  line-height: 1.4;
}

.search_shortcut_desc {
  width: 100%;
  margin-top: 2px;
  overflow: hidden;
  color: #a3a8b0;
  font-size: 12px;
  white-space: nowrap;
  text-overflow: ellipsis;
  line-height: 1.2;
}

.shortcut_panel {
  display: none !important;
}

.home_content {
  margin-top: 14px !important;
}

@media (max-width: 1180px) {
  .search_panel {
    width: min(1092px, calc(100vw - 32px)) !important;
  }

  .search_shortcut_item {
    padding: 0 10px;
  }
}

@media (max-width: 900px) {
  .search_panel {
    height: auto !important;
    min-height: 0 !important;
    grid-template-columns: 1fr auto;
    grid-template-rows: 36px auto;
  }

  .search-input {
    width: 100% !important;
  }

  .search_actions {
    grid-column: 2 / 3;
  }

  .search_shortcuts {
    grid-column: 1 / 3;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.home_content {
  position: relative;
  width: min(960px, calc(100vw - 160px)) !important;
  min-height: 300px;
  margin-top: 18px !important;
  padding-top: 124px;
  display: flex !important;
  gap: 0 !important;
}

.home_content_left {
  width: calc(100% - 154px) !important;
  display: block !important;
}

.home_content_right {
  position: static !important;
  width: 0 !important;
  display: block !important;
}

.hidden_project_card,
.video_card {
  display: none !important;
}

.home_content .system_app_card {
  position: absolute;
  left: 0;
  top: 0;
  width: calc(100% - 154px) !important;
  height: 104px !important;
  padding: 12px 18px 14px;
  overflow: hidden;
  background: #fff !important;
  border-radius: 20px !important;
  box-shadow: 0 8px 24px rgba(31, 45, 61, 0.12);
}

.quick_barrage_card {
  width: 100% !important;
  height: 176px !important;
  padding: 0 !important;
  background: transparent !important;
  border-radius: 16px !important;
  box-shadow: none !important;
  overflow: hidden !important;
}

.quick_barrage_card :deep(.quick-barrage) {
  gap: 20px;
}

.quick_barrage_card :deep(.barrage-row) {
  height: 40px;
}

.floating_actions {
  position: fixed;
  right: max(40px, calc(50vw - 720px - 150px));
  bottom: 150px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 99;
}

.action_button_wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.action_button {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #ffffff;
  border: none;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: #5c6775;
}

.action_button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(47, 84, 235, 0.15);
  color: #2f54eb;
}

.action_icon {
  font-size: 20px;
  transition: color 0.3s ease;
}

.action_tooltip {
  position: absolute;
  right: calc(100% + 12px);
  background: #ffffff;
  color: #303846;
  font-size: 13px;
  padding: 8px 16px;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transform: translateX(10px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.action_button_wrapper:hover .action_tooltip {
  opacity: 1;
  transform: translateX(0);
}

.hidden-notepad-carrier {
  position: absolute;
  width: 0;
  height: 0;
  opacity: 0;
  pointer-events: none;
  overflow: visible;
}

.hidden-notepad-carrier :deep(> div:first-child) {
  display: none !important;
}

/* Final layout override: keep search, system app, and quick query on one centered column */
.search_panel {
  width: min(1440px, calc(100vw - 160px)) !important;
  margin: -48px auto 0 !important;
}

.home_content {
  position: relative;
  width: min(1440px, calc(100vw - 160px)) !important;
  margin: 14px auto 0 !important;
  padding-top: 0 !important;
  min-height: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  gap: 14px !important;
}

.home_content .system_app_card {
  position: relative;
  left: auto;
  top: auto;
  width: 100% !important;
  height: 190px !important;
  padding: 16px 24px 16px;
}

.home_content .system_app_card > div.flex {
  font-size: 14px !important;
  font-weight: 600 !important;
  color: #303846 !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  margin-bottom: 6px !important;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif !important;
}

.no-identity-state {
  height: calc(100% - 34px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
}

.no-identity-icon {
  width: 78px;
  height: 108px;
  object-fit: contain;
}

.no-identity-text {
  color: #8f97a3;
  font-size: 14px;
  // font-weight: 500;
  line-height: 1.4;
}

.no-identity-link {
  color: #367fff;
  cursor: pointer;
}

.no-identity-link:hover {
  color: #1668e8;
}

.quick_barrage_wrapper {
  position: relative;
  width: min(1440px, calc(100vw - 160px)) !important;
  margin: 48px auto 0 !important;
}

.quick_barrage_card {
  width: 100% !important;
  height: auto !important;
  min-height: 176px !important;
  margin: 0 !important;
  overflow: hidden !important;
  background: transparent !important;
  border-radius: 16px !important;
  box-shadow: none !important;
  padding: 0 !important;
}

@media (max-width: 1520px) {
  .hom_head::after {
    right: 44px !important;
  }

  .home_content {
    width: min(1440px, calc(100vw - 32px)) !important;
  }

  .search_panel {
    width: min(1440px, calc(100vw - 32px)) !important;
  }

  .quick_barrage_wrapper {
    width: min(1440px, calc(100vw - 32px)) !important;
  }
}

@media (max-width: 860px) {
  .hom_head::after {
    right: 24px !important;
    left: 24px;
  }

  .home_content {
    width: 100% !important;
    padding-top: 0 !important;
  }

  .home_content .system_app_card,
  .home_content_left,
  .quick_barrage_wrapper,
  .quick_barrage_card {
    width: 100% !important;
  }

  .floating_actions {
    display: none !important;
  }
}

.footer_support {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  color: #858b96;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.8px;
  white-space: nowrap;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif !important;
}
</style>
