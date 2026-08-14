<script lang="ts" setup>
import { ElLink, ElMessage } from 'element-plus';
import { useLoginInject } from './composable';
import { getAccountInfo, useLogin, useLoginIdentity } from '@/data/account';
import { useUserStore } from '@/store/userStore';
import { useRouter } from 'vue-router';
import { omit } from 'remeda';
import { storeToRefs } from 'pinia';
import { onMounted } from 'vue';
import { aesEncrypt, aesDecrypt } from '@/utils/jsencrypt';
import UsernameIcon from '@/assets/icons/username.svg?component';
import LockIcon from '@/assets/icons/loginPassword.svg?component';

const userStore = useUserStore();
const { shouldRememberAccount, userAccount, userIdentity } = storeToRefs(userStore);

const { loginForm, identityListRef } = useLoginInject();
const { formValues, validateField } = loginForm;

const router = useRouter();
const { setToken, rememberAccount } = useUserStore();

// 在login的onSuccess回调中修改
const { login, loginLoading } = useLogin({
  async onSuccess(data) {
    setToken(data.data.accessToken);
    if (shouldRememberAccount.value) {
      rememberAccount(formValues.value.loginAccount, aesEncrypt(formValues.value.password));
    }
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
      router.replace({ name: 'homeIndex' });
    }
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});

function handleRememberAccount(value: CheckboxValueType) {
  shouldRememberAccount.value = value as boolean;
}

async function handleSubmit() {
  if (loginLoading.value) {
    ElMessage.warning('请勿重复提交');
  } else {
    const isValid = (await Promise.all([validateField('loginAccount'), validateField('password')])).every(Boolean);

    if (isValid) {
      login({
        ...omit(formValues.value, ['verificationCode', 'loginType']),
        password: aesEncrypt(formValues.value.password) || '',
      });
    }
  }
}

onMounted(() => {
  if (shouldRememberAccount.value) {
    formValues.value.loginAccount = userStore.phoneNumber;
    formValues.value.password = aesDecrypt(userStore.password);
  }
});
</script>

<template>
  <div class="w-full flex flex-col">
    <div class="flex flex-col mb-4">
      <div class="mb-2 text-[13px] text-gray-700 font-medium">用户名 <span class="text-red-500">*</span></div>
      <el-form-item prop="loginAccount" class="mb-0">
        <el-input v-model="formValues.loginAccount" placeholder="请输入用户名" size="large">
          <template #prefix>
            <el-icon :size="16" color="#999"><UsernameIcon /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </div>

    <div class="flex flex-col mb-2">
      <div class="mb-2 text-[13px] text-gray-700 font-medium">密码 <span class="text-red-500">*</span></div>
      <el-form-item prop="password" class="mb-0">
        <el-input v-model="formValues.password" type="password" placeholder="请输入密码" size="large" show-password @keyup.enter="handleSubmit">
          <template #prefix>
            <el-icon :size="16" color="#999"><LockIcon /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </div>

    <div class="w-full flex flex-row justify-between items-center mb-6 h-8">
      <el-checkbox :model-value="shouldRememberAccount" @change="handleRememberAccount">记住我</el-checkbox>
      <router-link custom :to="{ name: 'auth.resetPass' }">
        <template #default="{ href, navigate }">
          <el-link :href="href" type="primary" :underline="false" @click="navigate">忘记密码?</el-link>
        </template>
      </router-link>
    </div>

    <el-button :loading="loginLoading" type="primary" class="w-full !rounded-md" size="large" @click.prevent="handleSubmit">登 录</el-button>
  </div>
</template>
