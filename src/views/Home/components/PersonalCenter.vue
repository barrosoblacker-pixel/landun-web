<template>
  <div class="personal-center-anchor" ref="personalCenterRef">
    <div class="personal-center-trigger cursor-pointer flex items-center" @click.stop="openPersonnel">
      <el-avatar :size="34" :src="defile(userAccount?.avatar ?? '') || defaultBgUrl" />
    </div>
    <transition name="el-zoom-in-top">
      <div v-if="dialogVisible" class="HomDialog rounded-4 text-[#000000]">
        <div class="personal-center-panel h-full flex items-center justify-between">
          <div class="personal-center-menu w-44 h-full border-r-1 flex flex-col p-[14px] justify-between">
            <div class="h-90%">
              <div class="flex items-center gap-x-4">
                <el-avatar class="w-9 h-9 rounded-5" :src="defile(userAccount?.avatar ?? '') || defaultBgUrl" />
                <span class="text-[#000000]">{{ userAccount?.userName ?? userAccount?.accountName ?? '' }}</span>
              </div>
              <div class="pt-2 pb-2 text-[#000000]">
                <RouterLink :to="'/personalInfo'">
                  <div class="pt-2 pb-2 hover:text-blue-500 cursor-pointer">个人中心</div>
                </RouterLink>
                <div class="pt-2 pb-2 hover:text-blue-500 cursor-pointer" @click="showAPPdialog = true">App下载</div>
                <RouterLink :to="'/personalInfo?modalType=feedback'">
                  <div class="pt-2 pb-2 hover:text-blue-500 cursor-pointer">意见反馈</div>
                </RouterLink>
                <div @click="goHelpCenter" class="pt-2 pb-2 hover:text-blue-500 cursor-pointer">帮助中心</div>
              </div>
            </div>
            <div class="border-t-1 pt-4 cursor-pointer text-[#000000] hover:text-blue-500 cursor-pointer" @click="handleLogout">退出登录</div>
          </div>
          <div class="personal-center-content w-96 h-full p-[14px]">
            <div v-if="userIdentityListProxy?.length" class="h-87% overflow-y-auto no-scrollbar">
              <el-scrollbar>
                <div
                  v-for="item in userIdentityListProxy"
                  :key="item.id"
                  @click="toggleSelection(item.id)"
                  :class="userIdentity?.id == item.id ? 'bg-[#4BA2F8]' : 'bg-[#F6F6F6]'"
                  class="identity-card gap-3 group mb-2 cursor-pointer flex items-center h-14 bg-[#4BA2F8] rounded-2 items-center justify-between px-4">
                  <div class="identity-card-name group-hover:text-blue-500" :class="userIdentity?.id == item.id ? 'text-[#ffffff]' : ''">
                    {{ getItemDisplayName(item) }}
                  </div>
                  <div class="bg-[#ffffff] rounded-4 h-8 w-24 text-center leading-8 shrink-0">
                    {{ projectManagement.includes(item.type) ? '项目管理' : accountType[item.type] || '-' }}
                  </div>
                </div>
              </el-scrollbar>
            </div>
            <div v-else class="h-87% flex justify-center items-center text-[#B4BBC5]">{{ '暂无可用身份' }}</div>
            <div class="border-t-1 pt-4 flex items-center gap-x-1 justify-between">
              <div class="flex items-center cursor-pointer gap-1" @click="addIdentity">
                <el-icon size="19">
                  <EpCirclePlus color="#367FFF" />
                </el-icon>
                添加身份
              </div>
              <div class="text-[12px] text-[#999999]">切换身份后之前已经打开的窗口将失效</div>
            </div>
          </div>
        </div>
      </div>
    </transition>
    <DefaultDialog destroy-on-close :lock-scroll="false" title="App二维码" class="min-h-1/5" v-model="showAPPdialog" width="10%">
      <div class="flex justify-center">
        <img style="width: 60%; height: 60%" :src="VITE_APP_ENV == 'production' ? app_code_pro : app_code_dev" />
      </div>
    </DefaultDialog>
    <AddIdentityInfo ref="AddIdentityInfoRef" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import defaultBgUrl from '@/assets/images/pg.png?url';
import EpCirclePlus from '~icons/ep/circle-plus';
import app_code_dev from '@/assets/images/app_code_dev.png';
import app_code_pro from '@/assets/images/app_code_pro.png';
import type { UserInfoForm } from './weather.config';
import { useLoginIdentity, useLogout, useGetIdentityList } from '@/data/account';
import { ElMessage } from 'element-plus';
import { ClientType } from '@/enums/auth';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
import type { IdentityInfo } from '@/data/account';
import { notifyIdentityChanged } from '@/utils/identityWindowSync';
const userStore = useUserStore();
let VITE_APP_ENV = import.meta.env.VITE_APP_ENV;
const { userAccount, userIdentity, userIdentityList } = storeToRefs(userStore);
const { mapper: accountType } = IdentityTypeOptions;
const { setToken } = userStore;
const userIdentityListProxy = computed(() => {
  if (dialogVisible.value) {
    let list = userIdentityList.value?.filter((item) => item?.approveStatus === 'APPROVAL' && item?.status === 'ACTIVE');
    return list ?? [];
  } else {
    return [];
  }
});
//帮助中心
function goHelpCenter() {
  let path = '/helpCenter';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'HELP_CENTER');
}
const AddIdentityInfoRef = ref<InstanceType<typeof AddIdentityInfo> | null>(null);
const initState = {
  name: '',
  type: '',
  departmentId: '', // 部门id
  postId: '', // 岗位id
  orgId: '',
  accountId: '',
  sectionId: '',
};
const userInfoForm = ref<UserInfoForm>({ ...initState });

const personalCenterRef = ref<HTMLElement | null>(null);

const handleOutsideClick = (event: MouseEvent) => {
  if (dialogVisible.value && personalCenterRef.value && !personalCenterRef.value.contains(event.target as Node)) {
    dialogVisible.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleOutsideClick);
});

onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick);
});

import { useRouter } from 'vue-router';
import AddIdentityInfo from '@/components/biz/AddIdentityInfo.vue';
import { defile } from '@/utils/jsencrypt';
import { IdentityTypeOptions } from '@/enums/global';
// 参见三方身份
const projectManagement = ['CONSTRUCTION_COMPANY', 'SUPERVISOR_UNIT', 'PROJECT_MANAGER', 'CONSTRUCTION'];
const dialogVisible = ref(false);
const openPersonnel = () => {
  dialogVisible.value = true;
};
const selectedId = ref<string | null>('1');

// 更新身份信息
const { loginIdentity } = useLoginIdentity({
  onSuccess(data) {
    ElMessage.success('操作成功！');
    setToken(data.data.accessToken);
    userIdentity.value = data.data.identityList[0];
    notifyIdentityChanged();
    router.go(0);
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});

// 获取项目名称
const getItemDisplayName = (item: IdentityInfo) => {
  if (projectManagement.includes(item.type)) {
    // 参见三方（项目管理）
    return `${item.projectName || '-'}${item.code ? `-${item.code}` : '-'}`;
  } else if (['ADMIN'].includes(item.type)) {
    // 系统管理
    return item.supervisionName || '-';
  } else if (['INDUSTRY_EXPERT'].includes(item.type)) {
    return '行业专家';
  } else {
    // 监管身份
    return item.orgName || item.projectName || '-';
  }
};
const showAPPdialog = ref(false);
// 切换身份
const toggleSelection = (id: string) => {
  // permissionStatus.value = true;
  if (selectedId.value === id) return;
  selectedId.value = id;
  loginIdentity({ identity: id });
  usePermissionStore().clearPermissions();
  // console.log('usePermissionStore: ', usePermissionStore());
};

// 添加身份
const addIdentity = async () => {
  dialogVisible.value = false;
  AddIdentityInfoRef.value?.addIdentity();
};

defineExpose({
  openPersonnel,
  showAPPdialog,
});

// dialog开启后事件
const handleOpened = () => {
  if (userAccount.value) {
    userInfoForm.value.name = userAccount.value.userName;
    userInfoForm.value.accountId = userAccount.value.id;
    selectedId.value = userIdentity.value?.id ?? null;
  }
};

const router = useRouter();
const { logout } = useLogout({
  onSuccess() {
    ElMessage.success('操作成功！');
    useUserStore().clearLoginState();
    usePermissionStore().clearPermissions();
    router.go(0);
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});

// 退出登录
function handleLogout() {
  logout(
    userIdentity.value?.id
      ? {
          clientType: ClientType.PC,
          id: userIdentity.value.id,
        }
      : {
          clientType: ClientType.PC,
        }
  );
}

watch(dialogVisible, (value) => {
  if (value) {
    getIdentityList({ accountId: userAccount.value!.id });
    handleOpened();
  }
});

const { getIdentityList } = useGetIdentityList({
  onSuccess: (data) => {
    userIdentityList.value = data?.data;
  },
});
</script>

<style scoped>
.HomDialog,
:deep(.HomDialog) {
  position: absolute;
  right: 0 !important;
  top: 44px !important;
  width: 560px;
  height: 312px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 12px 32px rgba(30, 49, 78, 0.18);
  z-index: 2000 !important;
  box-sizing: border-box;
  border: 1px solid #ebeef5;
  font-size: 14px;
  line-height: 1.5;
  white-space: normal;
  overflow: hidden;
}
.personal-center-panel,
.personal-center-menu,
.personal-center-content {
  min-width: 0;
  box-sizing: border-box;
}
.personal-center-menu {
  flex: 0 0 176px;
}
.personal-center-content {
  flex: 1;
  width: auto !important;
}
.identity-card {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.identity-card-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: normal;
  word-break: break-all;
  line-height: 1.45;
}
:deep(.home-header) {
  padding-bottom: 0;
}
:deep(.home-body) {
  height: 100%;
}

/* 滚动条优化 */
.no-scrollbar::-webkit-scrollbar {
  width: 7px;
  height: 5px;
}
.no-scrollbar::-webkit-scrollbar-track {
  background: #f8f8f8;
  border-radius: 4px;
}
.no-scrollbar::-webkit-scrollbar-thumb {
  background: rgb(170, 170, 170);
  border-radius: 4px;
}
:deep(.el-dialog__footer) {
  .dialog-footer {
    position: absolute;
    bottom: 15px;
    left: 50%;
    transform: translate(-50%, -50%);
  }
}

.personal-center-anchor {
  position: relative;
}

.personal-center-trigger {
  position: relative;
  z-index: 2001;
}
</style>
