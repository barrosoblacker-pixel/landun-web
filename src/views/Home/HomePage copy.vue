<template>
  <div class="hom_box h-full bg-cover bg-center" :style="backgroundStyle">
    <div :class="mediaClass.headHeight" class="hom_head w-full flex items-center justify-between">
      <div class="flex items-center">
        <span class="w-[40px] h-[40px]">
          <IconImg />
        </span>
        <span class="text-[#ffff] text-6 ml-2">蓝盾</span>
      </div>
      <div class="flex items-center gap-x-8 text-[#ffff] text-[14px]">
        <router-link to="/projectApplication">
          <span class="flex gap-x-1 items-end cursor-pointer">
            <el-icon color="#fff" class="!w-5 !h-5">
              <Project fill="#fff" />
            </el-icon>
            项目接入</span
          >
        </router-link>
        <span class="flex items-end gap-x-1 cursor-pointer">
          <MessageNotification ref="MessageNotificationRef" custom>
            <template #customIcon>
              <el-icon color="#fff">
                <NoticeSvg fill="#FFFFFF" />
              </el-icon>
            </template>
            <template #text>{{ '消息通知' }} </template>
          </MessageNotification>
        </span>
        <span class="flex items-end gap-x-1 cursor-pointer">
          <el-icon class="!w-5 !h-5">
            <Help fill="#FFFFFF" />
          </el-icon>
          帮助中心</span
        >
        <PersonalCenter ref="PersonalCenterRef" />
      </div>
    </div>
    <div :class="mediaClass.searchHeight" class="flex items-center justify-center pos-relative">
      <el-input
        @keyup.enter="handleEnter"
        :prefix-icon="Search"
        clearable
        class="!w-140 !h-12 !rounded-10 search-input"
        v-model="keyWord"
        maxlength="50"
        style="width: 240px"
        placeholder="请输入搜索内容" />
    </div>
    <div class="flex items-center justify-center gap-3">
      <div class="w-114 h-146 flex flex-col justify-between">
        <div class="w-full h-51 bg-[#3890F1] rounded-6">
          <!-- 天气 -->
          <wetherCard />
        </div>
        <div class="w-full h-92 bg-[#efeeef] rounded-6 p-5">
          <!-- 快捷查询 -->
          <QuickSearch :startScroll="startScroll" />
        </div>
      </div>
      <div class="w-114 h-146 flex flex-col justify-between">
        <!-- <div v-if="approvedIdentityList?.length" class="w-full rounded-6 h-39 bg-[#efeeef] flex items-center">
          <cationApply />
        </div> -->
        <div v-if="!approvedIdentityList?.length && !identityLoading" class="w-full rounded-6 h-39 bg-[#efeeef] flex items-center justify-center">
          <el-button @click="getIdentityList({ accountId: userAccount?.id })" type="primary">认证</el-button>
        </div>
        <!-- 模块 -->
        <div v-else class="w-full rounded-6 h-39 bg-[#efeeef] flex items-center">
          <cationApply />
        </div>

        <div class="w-full rounded-6 h-104 bg-[#efeeef]">
          <!-- 系统公共信息 -->
          <PublicInfo @updateScrollStatus="updateScrollStatus" />
          <!-- <el-empty v-else :image-size="120" description="暂无数据" /> -->
        </div>
      </div>

      <div class="w-90 h-146 flex flex-col justify-between">
        <div class="w-full rounded-6 h-39 flex justify-between">
          <div class="rounded-4 w-49% bg-[#ffffff] relative overflow-hidden">
            <div class="bg-[#F36B65] h-30% c-[#ffffff] flex justify-center items-center">待办事项</div>
            <div class="flex justify-center items-center text-16 h-70%">0</div>
          </div>
          <!-- 记事本弹框 -->
          <NotepadLoading class="w-49% h-full" ref="notepadLoadingRef" />
          <!-- <div class="bg-[#ffffff] rounded-4 w-49% relative overflow-hidden cursor-pointer" @click="goNotepadFunc">
            <div class="bg-[#F69F63] h-30% c-[#ffffff] flex justify-center items-center">记事本</div>
            <div class="flex justify-center items-center text-16 h-70%">0</div>
          </div> -->
        </div>
        <div class="w-full rounded-6 bg-[#ffff] h-58">
          <!-- 教育视频 -->
          <educationVideo @updateScrollStatus="updateScrollStatus" />
        </div>
        <div class="w-full rounded-6 bg-[#efeeef] h-43">
          <div class="aboutBox">
            <div class="top">专注工程安全，改善从业环境；为行业分忧， 为企业解难！</div>
            <div class="bottom">
              <div class="qrCode">
                <img :src="VITE_APP_ENV == 'production' ? app_code_pro : app_code_dev" style="width: 100%; height: 100%" />
              </div>
              <div class="info">
                <span style="display: block">联系人：郏廷辉</span>
                <span style="display: block">联系电话：17366377101</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 认证弹框 -->
    <CertificationDialog ref="certificationDialogRef"></CertificationDialog>
  </div>
</template>

<script setup>
import NotepadLoading from './components/NotepadLoading.vue';
import CertificationDialog from './components/CertificationDialog.vue';
import cationApply from './components/cationApply.vue';
import PersonalCenter from './components/PersonalCenter.vue';
import { ref, computed, useTemplateRef, onMounted, provide, onUnmounted } from 'vue';
import defaultBgUrl from '@/assets/images/pg.png?url';
import NoticeSvg from '@/assets/svg/noticeWhite.svg?component';
import Project from '@/assets/svg/initProject.svg?component';
import Help from '@/assets/svg/initHelp.svg?component';
import IconImg from '@/assets/icons/profile.svg';
import { useGetIdentityList } from '@/data/account';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import wetherCard from './components/wetherCard.vue';
import QuickSearch from './components/QuickSearch.vue';
import PublicInfo from './components/PublicInfo.vue';
import educationVideo from './components/educationVideoCard.vue';
import { ApproveStatusEnum } from '@/enums/userAuditEnum';
import app_code_dev from '@/assets/images/app_code_dev.png';
import app_code_pro from '@/assets/images/app_code_pro.png';
import { Search } from '@element-plus/icons-vue';
import { defile } from '@/utils/jsencrypt';
import MessageNotification from '@/components/biz/messageNotification.vue';
import { useRouter } from 'vue-router';
const router = useRouter();
const notepadLoadingRef = ref(null);
let VITE_APP_ENV = import.meta.env.VITE_APP_ENV;
// 屏幕高度监听
const screenHeight = ref(window.innerHeight);

// 监听屏幕高度变化
const handleResize = () => {
  screenHeight.value = window.innerHeight;
};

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

const certificationDialogRef = useTemplateRef('certificationDialogRef');
const { userAccount, userIdentityList, userIdentity } = storeToRefs(useUserStore());
// 认证通过的身份
const approvedIdentityList = ref([]);
let identityLoading = ref(true);
const { getIdentityList } = useGetIdentityList({
  onSuccess(data) {
    approvedIdentityList.value = data.data?.filter((item) => item.approveStatus === ApproveStatusEnum.APPROVAL && item.status === 'ACTIVE');
    const pendingIdentityList = data.data?.filter((item) => item.approveStatus === ApproveStatusEnum.PENDING_REVIEW && item.status === 'ACTIVE');
    const failedIdentityList = data.data?.filter((item) => item.approveStatus === ApproveStatusEnum.FAILED);
    if (!userIdentity.value) {
      if (approvedIdentityList.value.length) {
        certificationDialogRef.value?.openCertification(ApproveStatusEnum.APPROVAL);
      } else {
        certificationDialogRef.value?.openCertification();
        if (pendingIdentityList.length) {
          certificationDialogRef.value?.openCertification(ApproveStatusEnum.PENDING_REVIEW);
        } else {
          if (!failedIdentityList.length) {
            certificationDialogRef.value?.openCertification();
          }
        }
      }
    }
    userIdentityList.value = data.data;
    identityLoading.value = false;
  },
});

onMounted(() => {
  identityLoading.value = true;
  getIdentityList({ accountId: userAccount.value?.id });
  // 添加窗口大小变化监听
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  // 清理事件监听器
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped lang="scss">
.hom_head {
  padding: 20px;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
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
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  .bottom {
    display: flex;
    flex: 1;
    gap: 20px;
    .qrCode {
      width: 100px;
      height: 100px;
    }
    .info {
      flex: 1;
      display: flex;
      justify-content: center;
      flex-direction: column;
      line-height: 1.6;
    }
  }
}
</style>
