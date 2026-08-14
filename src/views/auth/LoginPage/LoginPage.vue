<script setup lang="ts">
import { provide, useTemplateRef, ref } from 'vue';

import AccountLogin from './AccountLogin.vue';
import PhoneLogin from './PhoneLogin.vue';

import { loginForm, LoginInjectKey, formRules } from './composable';
import IdentityList from './IdentityList.vue';
import { useRoute, useRouter } from 'vue-router';
import LogoSvg from '@/assets/svg/blueshield.svg?component';

const { formRef, formValues } = loginForm;
const identityListRef = useTemplateRef('identityListRef');

const route = useRoute();
const router = useRouter();

const activeTab = ref('account');

function handleLoginSuccess() {
  if (route.query.redirect) {
    router.replace(route.query.redirect as string);
  } else {
    router.replace({ name: 'homeIndex' });
  }
}

provide(LoginInjectKey, {
  loginForm,
  identityListRef,
});
</script>

<template>
  <div class="w-[460px] bg-white rounded-3xl px-10 py-10 flex flex-col shadow-2xl">
    <!-- Header -->
    <div class="flex flex-col items-center mb-8 gap-3">
      <el-icon :size="64">
        <LogoSvg />
      </el-icon>
      <h2 class="text-[22px] font-bold text-gray-800 tracking-wider">公路水运工程管理系统</h2>
      <p class="text-gray-400 text-sm">安全登录</p>
    </div>

    <!-- Form -->
    <el-form ref="formRef" :model="formValues" :rules="formRules">
      <!-- Tabs -->
      <div class="flex bg-gray-50 rounded-lg p-1 mb-8 border border-gray-100">
        <div
          class="flex-1 text-center py-2.5 rounded-md cursor-pointer text-sm font-medium transition-all duration-300"
          :class="
            activeTab === 'account'
              ? 'bg-[#1890ff] text-white shadow-md hover:-translate-y-0.5 hover:shadow-lg'
              : 'text-gray-500 hover:bg-white hover:-translate-y-0.5 hover:shadow-md hover:text-gray-700'
          "
          @click="activeTab = 'account'">
          密码登录
        </div>
        <div
          class="flex-1 text-center py-2.5 rounded-md cursor-pointer text-sm font-medium transition-all duration-300"
          :class="
            activeTab === 'phone'
              ? 'bg-[#1890ff] text-white shadow-md hover:-translate-y-0.5 hover:shadow-lg'
              : 'text-gray-500 hover:bg-white hover:-translate-y-0.5 hover:shadow-md hover:text-gray-700'
          "
          @click="activeTab = 'phone'">
          验证码登录
        </div>
      </div>

      <!-- Content -->
      <div v-show="activeTab === 'account'">
        <AccountLogin />
      </div>
      <div v-show="activeTab === 'phone'">
        <PhoneLogin />
      </div>
    </el-form>

    <!-- Bottom register -->
    <div class="mt-4 text-center text-[13px] text-gray-500 flex justify-center items-center gap-1">
      还没有账户？
      <router-link custom :to="{ name: 'auth.register' }">
        <template #default="{ href, navigate }">
          <el-link :href="href" type="primary" :underline="false" @click="navigate">立即注册</el-link>
        </template>
      </router-link>
    </div>

    <IdentityList ref="identityListRef" @success="handleLoginSuccess" />
  </div>
</template>

<style scoped lang="scss"></style>
