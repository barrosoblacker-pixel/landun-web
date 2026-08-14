<script lang="ts" setup>
import { useCaptcha } from '@/composables/useCaptcha';
import { useLoginInject } from './composable';
import { ref, watchEffect } from 'vue';
import { useVerificationCode } from '@/data/common';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/userStore';
import { getAccountInfo, useLogin, useLoginIdentity } from '@/data/account';
import { omit } from 'remeda';
import { useCountdown } from '@vueuse/core';
import { storeToRefs } from 'pinia';
import PhoneIcon from '@/assets/icons/loginPhone.svg?component';
import CodeIcon from '@/assets/icons/loginCode.svg?component';

const { loginForm, identityListRef } = useLoginInject();
const { formValues, validateField } = loginForm;

const isGetVerificationCodeAllowed = ref(true);

const { getVerificationCode } = useVerificationCode({
  onSuccess() {
    isGetVerificationCodeAllowed.value = false;
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});

const { captcha } = useCaptcha({
  async onSuccess() {
    const result = captcha.value?.getValidate();
    if (result) {
      await getVerificationCode({
        ...result,
        phoneNumber: formValues.value.loginAccount,
        loginType: formValues.value.loginType,
      });
      isGetVerificationCodeAllowed.value = false;
    }
  },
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

const router = useRouter();
const { setToken } = useUserStore();
const userStore = useUserStore();
const { userAccount, userIdentity } = storeToRefs(userStore);

const { login, loginLoading } = useLogin({
  async onSuccess(data) {
    setToken(data.data.accessToken);
    await getAccountInfo().then((res) => {
      userAccount.value = res.data;
    });
    const identities = data.data.identityList || [];
    if (identities.length) {
      if (identities.length > 1) {
        identityListRef.value.open();
      } else {
        const { loginIdentity } = useLoginIdentity({
          onSuccess(identityData) {
            ElMessage.success('登录成功');
            if (identityData.code === 200) {
              setToken(identityData.data.accessToken);
              userIdentity.value = identityData.data.identityList[0];
              router.replace({ name: 'homeIndex' });
            }
          },
          onError(error) {
            ElMessage.error(error.message);
          },
        });
        loginIdentity({ identity: identities[0].id });
      }
    } else {
      // 没有身份时直接跳转主页
      router.replace({ name: 'homeIndex' });
      ElMessage.success('登录成功');
    }
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});

async function handleSubmit() {
  if (loginLoading.value) {
    ElMessage.warning('请勿重复提交');
  } else {
    const isValid = (await Promise.all([validateField('loginAccount'), validateField('verificationCode')])).every(Boolean);

    if (isValid) {
      login(omit(formValues.value, ['password', 'loginType']));
    }
  }
}
</script>

<template>
  <div class="w-full flex flex-col">
    <div class="flex flex-col mb-4">
      <div class="mb-2 text-[13px] text-gray-700 font-medium">手机号 <span class="text-red-500">*</span></div>
      <el-form-item prop="loginAccount" class="mb-0">
        <el-input v-model="formValues.loginAccount" placeholder="请输入手机号" size="large">
          <template #prefix>
            <el-icon :size="16" color="#999"><PhoneIcon /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </div>

    <div class="flex flex-col mb-2">
      <div class="mb-2 text-[13px] text-gray-700 font-medium">验证码 <span class="text-red-500">*</span></div>
      <div class="flex flex-row gap-2">
        <el-form-item prop="verificationCode" class="mb-0 flex-1">
          <el-input v-model="formValues.verificationCode" placeholder="请输入验证码" size="large">
            <template #prefix>
              <el-icon :size="16" color="#999"><CodeIcon /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-button
          class="!rounded-md bg-gray-100 hover:bg-gray-200 text-gray-600 border-none px-4"
          :disabled="!isGetVerificationCodeAllowed"
          size="large"
          @click="handleGetVerificationCode">
          {{ isGetVerificationCodeAllowed ? '获取验证码' : countdownRemaining + '秒' }}
        </el-button>
      </div>
    </div>

    <div class="h-8 mb-6"></div>

    <el-button type="primary" class="w-full !rounded-md" size="large" :loading="loginLoading" @click="handleSubmit">登 录</el-button>
  </div>
</template>
