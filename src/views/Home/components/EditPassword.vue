<script setup lang="ts">
import { useCaptcha } from '@/composables/useCaptcha';
import { useForm } from '@/composables/useForm';
import { useLogout, useResetPassPerson } from '@/data/account';
import { useVerificationCode } from '@/data/common';
import { ClientType, LoginType } from '@/enums/auth';
import { router } from '@/router';
import { useUserStore } from '@/store/userStore';
import { verifyPassword, verifyPhone } from '@/utils/toolsValidate';
import { useCountdown } from '@vueuse/core';
import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';
import { ref, watchEffect } from 'vue';
import { usePermissionStore } from '@/store/permissionStore';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { aesEncrypt } from '@/utils/jsencrypt';
const { userIdentity, userAccount } = storeToRefs(useUserStore());
const passwordVisible = ref(false);
const edit = ref(false);
const { formRef, formValues, createRules, validate, validateField, resetForm } = useForm({
  initialValues: {
    newPassword: '',
    loginAccount: '',
    verificationCode: '',
    loginType: LoginType.RESET,
  },
});
const formRules = createRules({
  verificationCode: [{ required: true, message: '请输入验证码' }],
  newPassword: [
    {
      required: true,
      validator(_rule, value, cb) {
        if (verifyPassword(value)) {
          cb();
        } else {
          cb('请输入密码');
        }
      },
    },
  ],
  loginAccount: [
    {
      required: true,
      validator(_rule, value, cb) {
        if (verifyPhone(value)) {
          cb();
        } else {
          cb('请输入手机号');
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
const { resetPassPerson, resetPassPersonLoading } = useResetPassPerson({
  onSuccess() {
    ElMessage.success('重置密码成功，请重新登录');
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
  if (resetPassPersonLoading.value) {
    ElMessage.warning('请勿重复提交');
  } else {
    const isValid = await validate();
    if (isValid) {
      const encryptedData = { ...formValues.value };
      encryptedData.newPassword = aesEncrypt(encryptedData.newPassword);
      await resetPassPerson(encryptedData).then(() => {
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

const openEditPassword = (flag?: boolean) => {
  passwordVisible.value = true;
  if (flag) {
    formValues.value.loginAccount = userAccount?.value?.loginAccount ?? '';
    edit.value = flag;
  }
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
  <DefaultDialog title="修改密码" v-model="passwordVisible" width="500px" append-to-body destroy-on-close :before-close="close">
    <div>
      <el-form ref="formRef" :model="formValues" :rules="formRules" label-width="80px" label-position="top">
        <div class="max-h-120">
          <div class="w-full gap-2 h-full px-4">
            <el-form-item label="手机号" class="col-span-2" prop="loginAccount">
              <el-input v-model="formValues.loginAccount" placeholder="请输入手机号" :disabled="edit" size="large" />
            </el-form-item>
            <el-form-item label="验证码" prop="verificationCode">
              <div class="flex gap-10px w-full">
                <el-input v-model="formValues.verificationCode" placeholder="请输入验证码" size="large" class="flex-1" />
                <el-button :disabled="!isGetVerificationCodeAllowed" type="primary" size="large" @click="handleGetVerificationCode">
                  {{ isGetVerificationCodeAllowed ? '获取验证码' : countdownRemaining + '秒' }}
                </el-button>
              </div>
            </el-form-item>
            <el-form-item label="新的密码" class="col-span-2" prop="newPassword">
              <el-input v-model="formValues.newPassword" placeholder="请输入6-20位字母或数字" show-password size="large" />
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
