<script setup lang="ts">
import { useGetIdentityList, useLoginIdentity } from '@/data/account';
import { AccountStatus } from '@/enums/auth';
import { ApproveStatusEnum } from '@/enums/userAuditEnum';
import { useUserStore } from '@/store/userStore';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { computed, ref, watch } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FaRegularArrowAltCircleRight from '~icons/fa-regular/arrow-alt-circle-right';
import { IdentityTypeOptions } from '@/enums/global';
import type { IdentityInfo } from '@/data/account';
import CloseIcon from '@/assets/icons/closeIcon.svg?component';

const { mapper: accountType } = IdentityTypeOptions;
const shouldShowIdentityDialog = ref(false);
const userStore = useUserStore();
const { userIdentity, userAccount } = storeToRefs(userStore);
const { setToken } = userStore;

const selectedIdentityId = ref<string>('');

const emit = defineEmits<{
  success: [];
}>();

const { getIdentityListResult, getIdentityList } = useGetIdentityList();

const { loginIdentity } = useLoginIdentity({
  onSuccess(data) {
    close();
    ElMessage.success('登录成功');
    if (data.code === 200) setToken(data.data.accessToken);
    userIdentity.value = data.data.identityList[0];
    emit('success');
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});

function handleSelectIdentity(id: string) {
  selectedIdentityId.value = id;
  loginIdentity({ identity: id });
}

function open() {
  shouldShowIdentityDialog.value = true;
}

function close() {
  shouldShowIdentityDialog.value = false;
}

const identityList = computed(() =>
  getIdentityListResult.value?.data.filter((item) => item.status === AccountStatus.ACTIVE && item.approveStatus === ApproveStatusEnum.APPROVAL)
);

const getItemDisplayName = (item: IdentityInfo) => {
  if (['CONSTRUCTION_COMPANY', 'SUPERVISOR_UNIT', 'PROJECT_MANAGER', 'CONSTRUCTION'].includes(item.type)) {
    return `${item.projectName || '-'}${item.code ? `- ${item.code}` : '-'}`;
  } else if (['ADMIN'].includes(item.type)) {
    return item.supervisionName || '-';
  } else if (['INDUSTRY_EXPERT'].includes(item.type)) {
    return '行业专家';
  } else {
    return item.orgName || item.projectName || '-';
  }
};

watch(shouldShowIdentityDialog, (value) => {
  if (value) {
    getIdentityList({ accountId: userAccount.value!.id });
  }
});

const getIconUrl = (item: IdentityInfo) => {
  const typeName = ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(item.type) ? '项目管理' : accountType[item.type] || '';
  const iconMap: Record<string, string> = {
    行业监管: 'industryRegulation',
    系统管理: 'admin',
    行业专家: 'industryExpert',
    项目监管: 'projectSupervision',
    企业监管: 'corporateSupervision',
    项目管理: 'projectManagement',
  };
  const fileName = iconMap[typeName] || 'admin';
  const prefix = import.meta.env.DEV ? import.meta.env.VITE_BACKEND_API : '';
  return `${prefix}/blueshield/file/view/static/appImg/${fileName}.svg`;
};

defineExpose({
  open,
  close,
});
</script>

<template>
  <DefaultDialog
    v-model="shouldShowIdentityDialog"
    :show-close="false"
    :lock-scroll="false"
    :close-on-click-modal="false"
    destroy-on-close
    width="860px"
    class="rounded-2xl jd-identity-dialog">
    <div class="flex flex-col w-full px-8 pb-8 pt-4 relative">
      <!-- 自定义关闭按钮 -->
      <div class="absolute top-6 right-6 cursor-pointer text-gray-400 hover:text-[#1890ff] transition-colors z-20" @click="close">
        <el-icon :size="20"><CloseIcon /></el-icon>
      </div>
      <!-- 固定头部 -->
      <div class="flex flex-col items-center justify-center pb-6">
        <div class="text-[18px] font-600 text-gray-800 mb-1 tracking-wide">选择身份</div>
        <div class="text-[13px] text-gray-400">请选择您的登录身份</div>
      </div>
      <!-- 滚动区域 -->
      <el-scrollbar max-height="460px" class="hide-scrollbar">
        <div class="grid grid-cols-2 gap-5 px-1 pb-1">
          <div
            v-for="item of identityList"
            :key="item?.id"
            class="group flex flex-row items-center p-5 bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-[#1890ff] hover:shadow-md transition-all duration-300"
            @click="handleSelectIdentity(item?.id)">
            <!-- Left icon -->
            <div class="flex-shrink-0 mr-4 flex items-center justify-center">
              <img :src="getIconUrl(item)" class="w-8 h-8 object-contain" alt="" />
            </div>
            <!-- Middle text -->
            <div class="flex flex-col flex-1 gap-1.5 overflow-hidden">
              <div class="text-[14px] font-semibold text-gray-800 line-clamp-2" :title="getItemDisplayName(item)">
                {{ getItemDisplayName(item) }}
              </div>
              <div class="text-[13px] text-[#1890ff]">
                {{ ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(item.type) ? '项目管理' : accountType[item.type] || '-' }}
              </div>
            </div>
            <!-- Right arrow -->
            <div class="flex-shrink-0 ml-4 flex items-center justify-center text-gray-400 group-hover:text-[#1890ff] transition-colors">
              <el-icon :size="20">
                <FaRegularArrowAltCircleRight />
              </el-icon>
            </div>
          </div>
        </div>
      </el-scrollbar>
    </div>
  </DefaultDialog>
</template>

<style scoped>
/* 隐藏 el-scrollbar 的滚动条 */
:deep(.hide-scrollbar .el-scrollbar__bar) {
  display: none !important;
  width: 0 !important;
  opacity: 0 !important;
}

:deep(.hide-scrollbar .el-scrollbar__wrap::-webkit-scrollbar) {
  display: none !important;
  width: 0 !important;
}

:deep(.hide-scrollbar .el-scrollbar__wrap) {
  -ms-overflow-style: none !important;
  scrollbar-width: none !important;
}

/* 彻底隐藏弹窗 header */
:deep(.el-dialog__header) {
  display: none !important;
}
:deep(.jd-custom-dialog-header) {
  display: none !important;
}
:deep(.el-dialog__body) {
  padding: 0;
}
</style>

<style>
/* 针对 element-plus 弹窗有时 scoped 不生效的情况，在全局强制覆盖 */
.jd-identity-dialog .el-dialog__header,
.jd-identity-dialog .jd-custom-dialog-header {
  display: none !important;
  padding: 0 !important;
  margin: 0 !important;
  height: 0 !important;
}
</style>
