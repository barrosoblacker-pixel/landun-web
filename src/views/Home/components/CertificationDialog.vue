<script setup lang="ts">
import { useLogout } from '@/data/account';
import { ClientType } from '@/enums/auth';
import { useUserStore } from '@/store/userStore';
import { usePermissionStore } from '@/store/permissionStore';
import { ElMessage } from 'element-plus';
import { computed, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';
import AddIdentityInfo from '@/components/biz/AddIdentityInfo.vue';
import { ApproveStatusEnum } from '@/enums/userAuditEnum';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const personalCenterRef = useTemplateRef('personalCenterRef');
const shouldShowDialog = ref(false);

const accountStatus = ref<ApproveStatusEnum>();
const openCertification = (status?: ApproveStatusEnum) => {
  shouldShowDialog.value = true;
  accountStatus.value = status;
};

const handleAuthentication = () => {
  shouldShowDialog.value = false;
  personalCenterRef.value?.addIdentity();
};

defineExpose({
  openCertification,
});

const content = computed(() => {
  if (accountStatus.value) {
    if (accountStatus.value === ApproveStatusEnum.PENDING_REVIEW) {
      return '您当前身份认证信息正在审核中，请耐心等待！';
    } else if (accountStatus.value === ApproveStatusEnum.FAILED) {
      return '您当前身份未进行认证，认证后可解锁更多模块！';
    } else {
      return '身份认证已通过，请重新登录！';
    }
  } else {
    return '您当前身份未进行认证，认证后可解锁更多模块！';
  }
});

const router = useRouter();

const { logout } = useLogout({
  onSuccess(data) {
    ElMessage.success(data.msg);
    useUserStore().clearLoginState();
    usePermissionStore().clearPermissions();
    router.go(0);
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});

function handleLogout() {
  logout({ clientType: ClientType.PC, id: userIdentity?.value?.id });
}
</script>

<template>
  <div>
    <el-dialog
      :lock-scroll="false"
      title="身份认证"
      v-model="shouldShowDialog"
      class="dialog-overlay"
      body-class="h-60"
      :close-on-click-modal="false">
      <div class="w-full h-full flex flex-col justify-between items-center py-6 gap-8">
        <el-text size="large">{{ content }}</el-text>
        <el-button
          v-if="!accountStatus || accountStatus === ApproveStatusEnum.FAILED"
          class="auth_button"
          type="primary"
          size="large"
          @click="handleAuthentication"
          >立即认证</el-button
        >
        <el-button @click="handleLogout" v-if="accountStatus === ApproveStatusEnum.APPROVAL" class="auth_button" type="primary" size="large"
          >重新登录</el-button
        >
      </div>
    </el-dialog>
    <AddIdentityInfo ref="personalCenterRef" />
  </div>
</template>

<style scoped>
:deep(.dialog-overlay) {
  background: linear-gradient(180deg, #e2f3ff -6%, #fff 100%) !important;
}

.auth_button {
  background: linear-gradient(90deg, #6194ff 0%, #3366ea 100%);
  color: #fff;
  border: 1px solid #6194ff;
}
</style>
