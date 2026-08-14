<script setup lang="ts">
import { useCaptcha } from '@/composables/useCaptcha';
import { useForm } from '@/composables/useForm';
import { useRegister } from '@/data/account';
import { useVerificationCode } from '@/data/common';
import { LoginType } from '@/enums/auth';
import { Sex, sexOptions } from '@/enums/person';
import { verifyIdCard, verifyPassword, verifyPhone } from '@/utils/toolsValidate';
import { useCountdown } from '@vueuse/core';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ref, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import { aesEncrypt } from '@/utils/jsencrypt';
import { UserFilled } from '@element-plus/icons-vue';

const { formRef, formValues, createRules, validate, validateField } = useForm({
  initialValues: {
    userName: '',
    idNumber: '',
    sex: '' as Sex,
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    verificationCode: '',
    loginType: LoginType.REGISTER,
  },
});

const formRules = createRules({
  userName: [{ required: true, message: '请输入姓名' }],
  idNumber: [
    {
      required: true,
      validator(_rule, value, cb) {
        if (verifyIdCard(value)) {
          cb();
        } else {
          cb('请输入身份证号');
        }
      },
    },
  ],
  sex: [{ required: true, message: '请选择性别' }],
  password: [
    {
      required: true,
      validator(_rule, value, callback) {
        if (verifyPassword(value)) {
          callback();
        } else {
          callback('请输入密码');
        }
      },
    },
  ],
  confirmPassword: [
    {
      required: true,
      validator(_rule, value, callback) {
        if (!value) {
          callback('请再次输入密码');
        } else if (value !== formValues.value.password) {
          callback('两次输入密码不一致');
        } else {
          callback();
        }
      },
    },
  ],
  phoneNumber: [
    {
      required: true,
      validator(_rule, value, callback) {
        if (verifyPhone(value)) {
          callback();
        } else {
          callback('请输入手机号');
        }
      },
    },
  ],
  verificationCode: [{ required: true, message: '请输入验证码' }],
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
const { register, registerLoading } = useRegister({
  onSuccess() {
    ElMessage.success('注册成功');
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
        phoneNumber: formValues.value.phoneNumber,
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
  const isValid = await validateField('phoneNumber');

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
  if (registerLoading.value) {
    ElMessage.warning('请勿重复提交');
  } else {
    const isValid = await validate();

    if (isValid) {
      // 加密密码
      const encryptedPassword = aesEncrypt(formValues.value.password);
      const registerData = {
        ...formValues.value,
        password: encryptedPassword,
      };
      register(registerData);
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
  <div class="w-[560px] bg-white rounded-3xl px-10 py-10 flex flex-col shadow-2xl my-8">
    <!-- Header -->
    <div class="flex flex-col items-center mb-6 gap-3">
      <div class="w-14 h-14 bg-[#1890ff] rounded-full flex items-center justify-center text-white shadow-md">
        <el-icon :size="28"><UserFilled /></el-icon>
      </div>
      <h2 class="text-[22px] font-bold text-gray-800 tracking-wider">实名制注册</h2>
      <p class="text-gray-400 text-sm">请填写真实信息完成注册</p>
    </div>

    <!-- Form -->
    <el-form class="w-full" ref="formRef" :model="formValues" :rules="formRules" label-position="top">
      <!-- 拦截浏览器过于激进的自动填充 -->
      <div style="width: 0; height: 0; overflow: hidden; position: absolute">
        <input type="text" autocomplete="username" />
        <input type="password" autocomplete="current-password" />
      </div>

      <!-- Section 1 -->
      <div
        class="flex items-center text-[15px] font-bold text-gray-800 mb-4 mt-2 before:content-[''] before:w-1 before:h-4 before:bg-[#1890ff] before:mr-2 before:rounded-sm">
        人员信息
      </div>
      <div class="w-full grid grid-cols-2 gap-x-4 gap-y-2 mb-2">
        <el-form-item label="真实姓名" class="!mb-0" prop="userName">
          <el-input v-model="formValues.userName" placeholder="请输入真实姓名" size="large" autocomplete="off" />
        </el-form-item>
        <el-form-item label="身份证号" class="!mb-0" prop="idNumber">
          <el-input v-model="formValues.idNumber" placeholder="请输入身份证号" size="large" autocomplete="off" />
        </el-form-item>
        <el-form-item label="性别" class="col-span-2 !mb-0" prop="sex">
          <el-select class="w-full" v-model="formValues.sex" placeholder="请选择性别" size="large" autocomplete="off">
            <el-option v-for="item in sexOptions.options" :key="item.value" :value="item.value" :label="item.label" />
          </el-select>
        </el-form-item>
      </div>

      <!-- Section 2 -->
      <div
        class="flex items-center text-[15px] font-bold text-gray-800 mb-4 mt-4 before:content-[''] before:w-1 before:h-4 before:bg-[#1890ff] before:mr-2 before:rounded-sm">
        账户信息
      </div>
      <div class="w-full grid grid-cols-2 gap-x-4 gap-y-2">
        <el-form-item label="手机号" class="!mb-0" prop="phoneNumber">
          <el-input v-model="formValues.phoneNumber" placeholder="请输入手机号" size="large" autocomplete="off" />
        </el-form-item>
        <el-form-item label="验证码" class="!mb-0" prop="verificationCode">
          <div class="flex w-full gap-2">
            <el-input v-model="formValues.verificationCode" placeholder="请输入验证码" size="large" autocomplete="off" />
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

        <el-form-item label="密码" class="!mb-0" prop="password">
          <el-input v-model="formValues.password" placeholder="请输入密码 (6-20位)" show-password size="large" autocomplete="new-password" />
        </el-form-item>
        <el-form-item label="确认密码" class="!mb-2" prop="confirmPassword">
          <el-input v-model="formValues.confirmPassword" placeholder="请再次输入密码" show-password size="large" autocomplete="new-password" />
        </el-form-item>
      </div>

      <div class="w-full mt-6">
        <el-button type="primary" class="w-full" size="large" @click="handleSubmit">立即注册</el-button>
      </div>
    </el-form>

    <!-- Bottom actions -->
    <div class="mt-6 text-center text-[13px] text-gray-500 flex justify-center items-center gap-1">
      已有账号？
      <el-link type="primary" :underline="false" @click="handleCancel">立即登录</el-link>
    </div>
  </div>
</template>
