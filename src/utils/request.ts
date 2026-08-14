import axios, { isAxiosError, type AxiosRequestConfig } from 'axios';
import { storeToRefs } from 'pinia';
import { clone, entries, isArray, isFunction, mergeDeep } from 'remeda';

import { createResponseError } from './error';
import { apiBaseUrl, clientId, language } from '@/constants/app';
import { useUserStore } from '@/store/userStore';
import { ClientType } from '@/enums/auth';
import { usePermissionStore } from '@/store/permissionStore';
import { ElMessage, ElMessageBox } from 'element-plus';
import { HttpStatus } from '@/enums/respEnum';
import { router } from '@/router';
import { useSectionStore } from '@/store/sectionStore';

const client = axios.create();
let isLoginModalSubscribed = false;

function isAppWebViewRequest() {
  const sourceType = new URLSearchParams(window.location.search).get('sourceType') || '';
  return (
    sourceType === 'App' ||
    sourceType === 'App_harmony' ||
    typeof (window as Window & { plus?: unknown }).plus !== 'undefined' ||
    /Html5Plus|DCloud|uni-app/i.test(window.navigator?.userAgent || '')
  );
}

function redirectAppWebViewLogin() {
  useUserStore().clearLoginState();
  usePermissionStore().clearPermissions();
  window.location.href = 'zhijiapp://ai-platform/login-expired?reason=401';
}

client.interceptors.request.use((request) => {
  const userStore = useUserStore();
  const { token } = storeToRefs(userStore);

  request.baseURL ??= apiBaseUrl;

  request.timeout ??= 1000 * 300;
  request.headers['Content-Type'] ??= 'application/json;charset=utf-8';
  request.headers['Content-Language'] ??= language;
  request.headers['Clientid'] ??= clientId;
  request.headers['ClientType'] ??= ClientType.PC;
  if (request.headers['Authorization'] === null) {
    request.headers.delete('Authorization');
  } else {
    request.headers['Authorization'] ??= token.value;
  }

  return request;
});

client.interceptors.response.use(
  (response) => {
    const code = response.data?.code;
    if (response.config?.responseType === 'blob') {
      return response;
    }
    if (code === 200) return Promise.resolve(response);
    if (code === 401) {
      if (isAppWebViewRequest()) {
        redirectAppWebViewLogin();
        return Promise.reject(response.data);
      }
      if (!isLoginModalSubscribed) {
        isLoginModalSubscribed = true;
        ElMessageBox.alert(response.data?.msg || '登录状态已失效，请重新登录', '系统提示', {
          confirmButtonText: '重新登录',
          type: 'warning',
          showClose: false,
          callback: () => {
            useUserStore().clearLoginState();
            usePermissionStore().clearPermissions();
            window.history.forward();
            router.replace({ name: 'auth.login' }).then(() => {
              router.go(0);
            });
            isLoginModalSubscribed = false;
          },
        });
      }
      return Promise.reject(response.data);
    } else if (code === 1102) {
      if (isAppWebViewRequest()) {
        redirectAppWebViewLogin();
        return Promise.reject(response.data);
      }
      if (!isLoginModalSubscribed) {
        isLoginModalSubscribed = true;
        ElMessageBox.confirm(HttpStatus[code], '系统提示', {
          confirmButtonText: '重新登录',
          showClose: false,
          showCancelButton: false,
          closeOnClickModal: false,
          closeOnPressEscape: false,
          closeOnHashChange: false,
          type: 'warning',
        })
          .then(() => {
            setTimeout(() => {
              useUserStore().clearLoginState();
              usePermissionStore().clearPermissions();
              window.history.forward();
              router.replace({ name: 'auth.login' });
            }, 0);
          })
          .catch(() => {
            // 即使取消也重置状态
            isLoginModalSubscribed = false;
          })
          .finally(() => {
            isLoginModalSubscribed = false;
          });
      }
    } else {
      ElMessage.error(response.data?.msg ?? HttpStatus[code]);
    }

    if (code >= 400) {
      const error = createResponseError({
        message: response.data?.msg,
        code: response.data?.code,
        cause: response.config,
      });

      return Promise.reject(error);
    }
    return Promise.resolve(response);
  },
  (error) => {
    console.log(error, 'error');

    if (isAxiosError(error)) {
      const response = error.response;
      const status = response?.status;
      const code = response?.data?.code;

      if (status === 401 || code === 401) {
        if (isAppWebViewRequest()) {
          redirectAppWebViewLogin();
          return Promise.reject(error);
        }
        if (!isLoginModalSubscribed) {
          isLoginModalSubscribed = true;
          ElMessageBox.alert('登录状态已失效，请重新登录', '系统提示', {
            confirmButtonText: '确定',
            type: 'warning',
            showClose: false,
            callback: () => {
              useUserStore().clearLoginState();
              usePermissionStore().clearPermissions();
              window.history.forward();
              router.replace({ name: 'auth.login' }).then(() => {
                router.go(0);
              });
              isLoginModalSubscribed = false;
            },
          });
        }
        return Promise.reject(error);
      }

      const err = createResponseError({
        message: response?.data?.msg || '服务器繁忙，请稍后再试',
        code: (code || status || error.code) as string | number,
      });
      return Promise.reject(err);
    }
    return Promise.reject(error);
  }
);

export function buildFormData(data: Record<string, unknown>) {
  const formData = new FormData();

  entries(data).forEach(([key, value]) => {
    if (value === null || value === undefined) return;

    if (isArray(value)) {
      value.forEach((item, index) => {
        const arrayKey = `${key}[${index}]`;
        if (item instanceof File) {
          formData.append(arrayKey, item);
        } else {
          formData.append(arrayKey, JSON.stringify(item));
        }
      });
    } else if (value instanceof File) {
      formData.append(key, value);
    } else if (typeof value === 'object') {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  });

  return formData;
}

function createRequestFunction<T>(defaultConfig: Partial<AxiosRequestConfig> | (() => Partial<AxiosRequestConfig>)) {
  return <U = T>(config: AxiosRequestConfig) => {
    return client<U>(mergeDeep(isFunction(defaultConfig) ? defaultConfig() : defaultConfig, config));
  };
}

export const request = createRequestFunction({});

export const requestWithSection = createRequestFunction(() => {
  const { regionId, supervisionId, projectId, sectionId } = storeToRefs(useSectionStore());

  return {
    data: {
      regionId: regionId.value,
      supervisionId: supervisionId.value,
      projectId: projectId.value,
      sectionId: sectionId.value,
    },
  };
});

export const requestForBlob = createRequestFunction<Blob>({ responseType: 'blob' });
export const requestExternal = createRequestFunction({ baseURL: undefined });

export function requestWithFormData<T>(
  config: AxiosRequestConfig & {
    form?: Record<string, unknown>;
  }
) {
  const mergedConfig = clone(config);

  if (config.form || (config.data && !(config.data instanceof FormData))) {
    const finalFormData = new FormData();

    if (config.data) {
      if (config.data instanceof FormData) {
        config.data.forEach((value, key) => {
          finalFormData.append(key, value);
        });
      } else {
        buildFormData(config.data).forEach((value, key) => {
          finalFormData.append(key, value);
        });
      }
    }

    if (config.form) {
      buildFormData(config.form).forEach((value, key) => {
        finalFormData.append(key, value);
      });
    }

    mergedConfig.data = finalFormData;
    delete mergedConfig.form;
  }

  mergedConfig.headers = {
    ...mergedConfig.headers,
    'Content-Type': 'multipart/form-data',
  };

  return client<T>(mergedConfig);
}
