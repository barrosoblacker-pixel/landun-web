<script setup lang="ts">
import { useCaptcha } from '@/composables/useCaptcha';
import { useForm } from '@/composables/useForm';
import { useResetPass } from '@/data/account';
import { useVerificationCode } from '@/data/common';
import { LoginType } from '@/enums/auth';
import { verifyPassword, verifyPhone } from '@/utils/toolsValidate';
import { useCountdown } from '@vueuse/core';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ref, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import { aesEncrypt } from '@/utils/jsencrypt';
import { Key } from '@element-plus/icons-vue';

const { formRef, formValues, createRules, validate, validateField } = useForm({
  initialValues: {
    newPassword: '',
    confirmPassword: '',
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
  confirmPassword: [
    {
      required: true,
      validator(_rule, value, cb) {
        if (!value) {
          cb('请再次输入新密码');
        } else if (value !== formValues.value.newPassword) {
          cb('两次输入密码不一致');
        } else {
          cb();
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
const { resetPass, resetPassLoading } = useResetPass({
  onSuccess(data) {
    ElMessage.success(data.msg);
    router.push({ name: 'auth.login' });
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
  if (resetPassLoading.value) {
    ElMessage.warning('请勿重复提交');
  } else {
    const isValid = await validate();

    if (isValid) {
      const encryptedPassword = aesEncrypt(formValues.value.newPassword);
      const submitData = { ...formValues.value, newPassword: encryptedPassword };
      resetPass(submitData);
    }
  }
}

const router = useRouter();
async function handleCancel() {
  if (router.options.history.state?.back) {
    router.back();
  } else {
    router.replace({ name: 'auth.login' });
  }
}
</script>

<template>
  <div class="w-[460px] bg-white rounded-3xl px-10 py-10 flex flex-col shadow-2xl">
    <!-- Header -->
    <div class="flex flex-col items-center mb-8 gap-3">
      <div class="w-14 h-14 bg-[#1890ff] rounded-full flex items-center justify-center text-white shadow-md">
        <el-icon :size="28"><Key /></el-icon>
      </div>
      <h2 class="text-[22px] font-bold text-gray-800 tracking-wider">重置密码</h2>
      <p class="text-gray-400 text-sm">通过手机号找回密码</p>
    </div>

    <!-- Form -->
    <el-form ref="formRef" :model="formValues" :rules="formRules" label-position="top">
      <div class="w-full grid grid-cols-1 gap-y-4">
        <el-form-item label="手机号" class="!mb-0" prop="loginAccount">
          <el-input v-model="formValues.loginAccount" placeholder="请输入注册时的手机号" size="large" />
        </el-form-item>

        <el-form-item label="验证码" class="!mb-0" prop="verificationCode">
          <div class="flex w-full gap-2">
            <el-input v-model="formValues.verificationCode" placeholder="请输入验证码" size="large" />
            <el-button
              :disabled="!isGetVerificationCodeAllowed"
              class="w-[112px]"
              type="primary"
              plain
              size="large"
              @click="handleGetVerificationCode">
              {{ isGetVerificationCodeAllowed ? '获取验证码' : countdownRemaining + '秒' }}
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="新密码" class="!mb-0" prop="newPassword">
          <el-input v-model="formValues.newPassword" placeholder="请输入新密码 (6-20位)" show-password size="large" autocomplete="new-password" />
        </el-form-item>

        <el-form-item label="确认新密码" class="!mb-2" prop="confirmPassword">
          <el-input v-model="formValues.confirmPassword" placeholder="请再次输入新密码" show-password size="large" autocomplete="new-password" />
        </el-form-item>

        <div class="mt-2">
          <el-button type="primary" class="w-full" size="large" @click="handleSubmit">确认重置</el-button>
        </div>
      </div>
    </el-form>

    <!-- Bottom actions -->
    <div class="mt-6 text-center text-[13px] text-gray-500 flex justify-center items-center gap-1">
      想起密码了？
      <el-link type="primary" :underline="false" @click="handleCancel">立即登录</el-link>
    </div>
  </div>
</template>
