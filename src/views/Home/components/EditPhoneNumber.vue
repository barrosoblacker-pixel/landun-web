<script setup lang="ts">
import { useCaptcha } from '@/composables/useCaptcha';
import { useForm } from '@/composables/useForm';
import { useLogout, useResetPhone } from '@/data/account';
import { useVerificationCode } from '@/data/common';
import { ClientType, LoginType } from '@/enums/auth';
import { router } from '@/router';
import { useUserStore } from '@/store/userStore';
import { verifyPhone } from '@/utils/toolsValidate';
import { useCountdown } from '@vueuse/core';
import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';
import { ref, watchEffect } from 'vue';
import { usePermissionStore } from '@/store/permissionStore';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';

const { userAccount, userIdentity } = storeToRefs(useUserStore());
const passwordVisible = ref(false);
const { formRef, formValues, createRules, validate, validateField, resetForm } = useForm({
  initialValues: {
    loginAccount: '',
    verificationCode: '',
    loginType: LoginType.CHANGE,
    accountId: userAccount.value?.id ?? '',
  },
});
const formRules = createRules({
  verificationCode: [{ required: true, message: '请输入验证码' }],
  loginAccount: [
    {
      required: true,
      validator(_rule, value, cb) {
        if (verifyPhone(value)) {
          cb();
        } else {
          cb('请输入您的手机号');
        }
      },
    },
  ],
});

const isGetVerificationCodeAllowed = ref(true);

const { getVerificationCode } = useVerificationCode({
  onSuccess() {
    isGetVerificationCodeAllowed.value = false;
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});
const { resetPhone, resetPhoneLoading } = useResetPhone({
  onSuccess() {
    ElMessage.success('换绑成功，请重新登录！');
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});

const { captcha } = useCaptcha({
  onSuccess() {
    const result = captcha.value?.getValidate();
    if (result) {
      getVerificationCode({
        ...result,
        phoneNumber: formValues.value.loginAccount,
        loginType: formValues.value.loginType,
      });
    }
  },
});

const { remaining: countdownRemaining, start: startCount, reset: resetCount } = useCountdown(60);

watchEffect(() => {
  if (!isGetVerificationCodeAllowed.value) {
    resetCount();
    startCount();
  }
});

watchEffect(() => {
  if (countdownRemaining.value === 0) {
    isGetVerificationCodeAllowed.value = true;
  }
});

async function handleGetVerificationCode() {
  const isValid = await validateField('loginAccount');

  if (isValid) {
    captcha.value?.showCaptcha();
  } else {
    if (captcha.value) {
      ElMessage.error('请输入手机号');
    } else {
      ElMessageBox.confirm('请等待验证初始化完成');
    }
  }
}

async function handleSubmit() {
  if (resetPhoneLoading.value) {
    ElMessage.warning('请勿重复提交');
  } else {
    const isValid = await validate();
    if (isValid) {
      await resetPhone(formValues.value).then(() => {
        close();
        logout({ clientType: ClientType.PC, id: userIdentity?.value?.id });
      });
    }
  }
}

const { logout } = useLogout({
  onSuccess: () => {
    useUserStore().clearLoginState();
    usePermissionStore().clearPermissions();
    router.go(0);
  },
});

const openEditPassword = () => {
  passwordVisible.value = true;
};

const close = () => {
  resetForm();
  passwordVisible.value = false;
};

defineExpose({
  showDialog: openEditPassword,
});
</script>

<template>
  <DefaultDialog title="换绑手机号" v-model="passwordVisible" width="500px" append-to-body destroy-on-close :before-close="close">
    <div>
      <el-form ref="formRef" :model="formValues" :rules="formRules" label-width="80px" label-position="top">
        <div class="max-h-120">
          <div class="w-full gap-2 h-full px-4">
            <el-form-item label="新的手机号码" class="col-span-2" prop="loginAccount">
              <el-input v-model="formValues.loginAccount" placeholder="请输入" size="large" />
            </el-form-item>
            <el-form-item label="验证码" prop="verificationCode">
              <div class="flex gap-10px w-full">
                <el-input v-model="formValues.verificationCode" placeholder="请输入" size="large" class="flex-1" />
                <el-button :disabled="!isGetVerificationCodeAllowed" type="primary" size="large" @click="handleGetVerificationCode">
                  {{ isGetVerificationCodeAllowed ? '获取验证码' : countdownRemaining + '秒' }}
                </el-button>
              </div>
            </el-form-item>
          </div>
        </div>
      </el-form>
    </div>
    <template #footer>
      <div class="flex flex-row justify-center gap-2">
        <el-button @click="close">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
