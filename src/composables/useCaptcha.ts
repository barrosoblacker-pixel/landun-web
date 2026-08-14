import { ref } from 'vue';
// import '@/vendor/ct4.js';

import { captchaConfig } from '@/constants/app';

type UseCaptchaParams = {
  onSuccess?: () => void;
  onError?: () => void;
  onFail?: () => void;
};

/** 滑块验证 */
export function useCaptcha(params: UseCaptchaParams) {
  const captcha = ref<Captcha4Prototype>();

  window.initAlicom4?.(captchaConfig, (captchaObj) => {
    captchaObj.onNextReady(() => {
      window.captchaObj = captchaObj;
      captcha.value = captchaObj;
    });

    if (params.onSuccess) {
      captchaObj.onSuccess(params.onSuccess);
    }

    if (params.onFail) {
      captchaObj.onFail(params.onFail);
    }

    if (params.onError) {
      captchaObj.onError(params.onError);
    }
  });

  return {
    captcha,
  };
}
