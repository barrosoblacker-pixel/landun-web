<script setup lang="ts">
import { onMounted, ref } from 'vue';
import NoticeSvg from '@/assets/svg/noticeWhite.svg?component';
import MessageNotification from '@/components/biz/messageNotification.vue';
import PersonalCenter from './components/PersonalCenter.vue';
import Project from '@/assets/svg/initProject.svg?component';
import Help from '@/assets/svg/initHelp.svg?component';
import IconImg from '@/assets/icons/profile.svg';
import { personalMenuEnum } from '@/enums/menu';
import { objectToEnum } from '@/utils/utils';
import BasicInfo from './components/BasicInfo.vue';
import IdentityInfo from './components/IdentityInfo.vue';
import Feedback from './components/Feedback/feedbackList.vue';
import CustomBackground from './components/CustomBackground/CustomBackground.vue';
import MyBlueShieldCoin from './components/MyBlueShieldCoin.vue';
import { getAccountInfo } from '@/data/account';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useRoute } from 'vue-router';

/**
 * @description 个人中心
 * @author renYangLong
 * @date 2025-4-28
 */
const PersonalCenterRef = ref<InstanceType<typeof PersonalCenter> | null>();

// 当前激活菜单
const activeMenu = ref<string>('basicInfo');
const { userAccount, userIdentity } = storeToRefs(useUserStore());

// 菜单激活回调
const handleSelect = (key: string) => {
  activeMenu.value = key;
};
//帮助中心
function goHelpCenter() {
  let path = '/helpCenter';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'HELP_CENTER');
}
onMounted(async () => {
  const { modalType } = useRoute().query;
  activeMenu.value = (modalType as string) ?? 'basicInfo';
  await getAccountInfo().then((res) => {
    userAccount.value = res.data;
  });
});
</script>
<template>
  <div class="h-screen bg-[#FBFBFB] flex flex-col">
    <!-- 头部 -->
    <div class="w-full flex items-center justify-between h-[60px] px-20px py-10px border-b-1">
      <router-link :to="{ name: 'homeIndex' }">
        <div class="flex items-center">
          <span class="w-[40px] h-[40px]">
            <IconImg />
          </span>
          <span class="text-[#000] text-5 ml-2">蓝盾</span>
        </div>
      </router-link>
      <div class="flex items-center gap-x-8 text-[#B4BBC5] text-[14px]">
        <router-link to="/projectApplication">
          <span class="flex gap-x-1 items-end cursor-pointer text-[#868c93]">
            <el-icon class="!w-6 !h-6">
              <Project :fill="'#868c93'" />
            </el-icon>
            项目接入
          </span>
        </router-link>
        <span class="flex items-end gap-x-1 cursor-pointer text-[#868c93]">
          <MessageNotification ref="MessageNotificationRef" custom>
            <template #customIcon>
              <el-icon color="#868c93" :size="15">
                <NoticeSvg fill="#9CA0AD" />
              </el-icon>
            </template>
            <template #text>{{ '消息通知' }} </template>
          </MessageNotification>
        </span>
        <span class="flex items-end gap-x-1 cursor-pointer text-[#868c93]" v-if="userIdentity?.id" @click="goHelpCenter">
          <el-icon class="!w-5 !h-5">
            <Help fill="#868c93" />
          </el-icon>
          帮助中心
        </span>
        <PersonalCenter ref="PersonalCenterRef" />
      </div>
    </div>

    <!-- 主体 -->
    <div class="flex flex-1 overflow-hidden">
      <!-- 左侧菜单 -->
      <div class="min-w-200px h-full bg-[#FFF]">
        <el-menu :default-active="activeMenu" class="el-menu-vertical-demo" @select="handleSelect">
          <el-menu-item :index="item.value" v-for="item in objectToEnum(personalMenuEnum)" :key="item.value">
            <span class="h-[40px] leading-[40px]">{{ item.label }}</span>
          </el-menu-item>
        </el-menu>
      </div>

      <!-- 右侧内容 -->
      <div class="flex-1 overflow-hidden box-border p-10px h-full">
        <!-- 内容 -->
        <div class="w-60% h-full my-0 mx-auto min-w-600px overflow-hidden">
          <BasicInfo v-if="activeMenu === 'basicInfo'" />
          <IdentityInfo v-if="activeMenu === 'identityInfo'" />
          <Feedback v-if="activeMenu === 'feedback'" />
          <CustomBackground v-if="activeMenu === 'customBg'" />
          <MyBlueShieldCoin v-if="activeMenu === 'shieldCoin'" />
        </div>
      </div>
    </div>
  </div>
</template>
