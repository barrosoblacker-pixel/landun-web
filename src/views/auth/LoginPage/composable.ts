import { useForm } from '@/composables/useForm';
import { ClientType, LoginType } from '@/enums/auth';
import { verifyPassword, verifyPhone } from '@/utils/toolsValidate';
import { inject, type Ref } from 'vue';
import type { ComponentExposed } from 'vue-component-type-helpers';
import type IdentityList from './IdentityList.vue';

export const loginForm = useForm({
  initialValues: {
    password: '',
    loginAccount: '',
    verificationCode: '',
    loginType: LoginType.LOGIN,
    clientType: ClientType.PC,
  },
});

export const LoginInjectKey = Symbol('LoginInjectKey');

export const formRules = loginForm.createRules({
  verificationCode: [{ required: true, message: '请输入验证码' }],
  password: [
    {
      required: true,
      validator(_rule, value, cb) {
        if (verifyPassword(value)) {
          cb();
        } else {
          cb('请输入密码');
        }
      },
      trigger: 'change',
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

interface LoginInject {
  loginForm: typeof loginForm;
  identityListRef: Ref<ComponentExposed<typeof IdentityList>>;
}

export function useLoginInject() {
  return inject(LoginInjectKey) as LoginInject;
}
