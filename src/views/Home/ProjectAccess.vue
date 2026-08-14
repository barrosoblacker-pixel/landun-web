<script setup lang="ts">
import IconImg from '@/assets/icons/profile.svg';
import NoticeSvg from '@/assets/svg/noticeWhite.svg?component';
import Help from '@/assets/svg/initHelp.svg?component';
import PersonalCenter from './components/PersonalCenter.vue';
import { ArrowRight, CircleClose } from '@element-plus/icons-vue';
import { onMounted, ref } from 'vue';
import { cardInfoOptions, type ICardInfoOptions } from './components/projectAccess.config';
import ProjectApplication from './components/ProjectApplication.vue';
import BidApplication from './components/BidApplication.vue';
import HistoryApplication from './components/HistoryApplication/HistoryApplication.vue';
import { router } from '@/router';
import { getApplicationStatus } from '@/data/projectAccess';
import MessageNotification from '@/components/biz/messageNotification.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useRoute } from 'vue-router';
const { userIdentity } = storeToRefs(useUserStore());
import SvgIcon from '@/components/base/SvgIcon.vue';
// import { isDark } from '~/composables/dark';
// 项目审核信息提示框显示状态
const showAuditMessage = ref(false);

// 展示路由/home页面状态
const showHomePage = ref(true);

// 展示卡片类型
const showCardInfo = ref<ICardInfoOptions>();
const route = useRoute();

// 点击卡片事件
const handleOpenPageType = (cardItem: ICardInfoOptions) => {
  showHomePage.value = false;
  showCardInfo.value = cardItem;
  switch (cardItem.type) {
    case 'project':
      break;
    case 'bidSection':
      break;
    case 'historyRecord':
      break;
  }
};

const openPageByType = (type?: unknown) => {
  if (typeof type !== 'string') return;

  const cardItem = cardInfoOptions.find((item) => item.type === type);
  if (cardItem) {
    handleOpenPageType(cardItem);
  }
};

const handleCloseApplyPage = () => {
  showHomePage.value = true;
};

const handleReplaceRouter = () => {
  router.push({ name: 'homeIndex' });
};

const getHasListByAuditStatus = async () => {
  await getApplicationStatus('WAITING').then((res) => {
    showAuditMessage.value = !Number.isNaN(res?.data) && res?.data > 0;
  });
};
//帮助中心
function goHelpCenter() {
  let path = '/helpCenter';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'HELP_CENTER');
}
onMounted(async () => {
  openPageByType(route.query.type);
  await getHasListByAuditStatus();
});
</script>
<template>
  <div class="hom_box h-full bg-cover bg-center flex flex-col">
    <!-- 头部 -->
    <div class="hom_head w-full flex items-center justify-between h-[65px] bg-[#fff] px-24px border-b-1 border-ccc-100">
      <div class="flex items-center cursor-pointer" @click="handleReplaceRouter">
        <el-icon :size="36">
          <IconImg />
        </el-icon>
        <span class="text-[#000] text-22px ml-5px">蓝盾</span>
      </div>
      <div class="flex items-center gap-x-8 text-[#9CA0AD] text-[14px]">
        <!-- <span class="flex gap-x-1 items-end cursor-pointer">
          <el-icon class="!w-5 !h-5">
            <Project fill="#9CA0AD" />
          </el-icon>
          项目接入</span
        > -->
        <span class="flex items-end gap-x-1 cursor-pointer text-[#9CA0AD]">
          <MessageNotification ref="MessageNotificationRef" custom>
            <template #customIcon>
              <el-icon color="#fff" :size="15">
                <NoticeSvg fill="#9CA0AD" />
              </el-icon>
            </template>
            <template #text>{{ '消息通知' }} </template>
          </MessageNotification>
        </span>
        <span class="flex items-end gap-x-1 cursor-pointer text-[#9CA0AD]" v-if="userIdentity?.id" @click="goHelpCenter">
          <el-icon class="!w-5 !h-5">
            <Help fill="#9CA0AD" />
          </el-icon>
          帮助中心</span
        >
        <PersonalCenter ref="PersonalCenterRef" />
      </div>
    </div>
    <div class="flex flex-1 items-center justify-center bg-[#FBFBFB] px-300px overflow-hidden">
      <div class="w-80vw h-full position-relative min-w-1000px overflow-x-auto">
        <!-- 提示语 -->
        <div
          v-show="userIdentity?.approveStatus === 'APPROVAL' && showHomePage && showAuditMessage"
          class="w-full h40px position-absolute top-0 bg-[#FFEADA] flex items-center justify-between px-24px">
          <span></span>
          <span class="text-[#FF9A3D]">{{ '您有申请正在审核中，可在历史申请内进行查看！' }}</span>
          <el-icon color="#FF9A3D" @click="() => (showAuditMessage = false)"><CircleClose /></el-icon>
        </div>
        <template v-if="showHomePage">
          <div class="bg-[#fff] w-full h-full flex justify-around items-center px-50px">
            <div
              v-for="cardItem in cardInfoOptions"
              :key="cardItem.title"
              class="box border-1 h-300px"
              :style="{ color: cardItem.color, borderColor: cardItem.color }"
              style="display: flex; flex-direction: column; padding: 20px">
              <div class="flex-1 flex flex-col items-center justify-start gap-4">
                <SvgIcon :icon="cardItem.icon" style="width: 80px; height: 80px" />
                <span class="title">{{ cardItem.title }}</span>
                <span class="message">{{ cardItem.message }}</span>
                <span class="message" v-if="cardItem.otherMessage">{{ cardItem.otherMessage }}</span>
              </div>
              <el-button @click="() => handleOpenPageType(cardItem)" :color="cardItem.color" class="btnColor">{{ cardItem.btnText }}</el-button>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="bg-[#fff] w-full h-full px-180px py-24px">
            <el-breadcrumb :separator-icon="ArrowRight">
              <el-breadcrumb-item class="cursor-pointer" @click="() => (showHomePage = true)">{{ showCardInfo?.title }}</el-breadcrumb-item>
              <el-breadcrumb-item class="cursor-pointer">
                <span class="text-blue cursor-pointer">{{ showCardInfo?.breadcrumbChildren }}</span></el-breadcrumb-item
              >
            </el-breadcrumb>
            <ProjectApplication v-if="showCardInfo?.type === 'project'" @callback="handleCloseApplyPage" />
            <BidApplication v-if="showCardInfo?.type === 'bidSection'" @callback="handleCloseApplyPage" />
            <HistoryApplication v-if="showCardInfo?.type === 'historyRecord'" @callback="handleCloseApplyPage" />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
.box {
  padding-top: 40px;
  width: 30%;
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  font-family: '楷书';
  padding: 30px;
  border-radius: 10px;
  // cursor: pointer;

  .title {
    font-size: 18px;
    font-weight: bold;
  }

  .message {
    font-size: 14px;
  }
  .btnColor {
    color: white;
    width: 120px;
  }
}
</style>
