import type { HookFetchPlugin } from 'hook-fetch';
import { ElMessage } from 'element-plus';
import hookFetch from 'hook-fetch';
import { sseTextDecoderPlugin } from 'hook-fetch/plugins';
import { router } from '@/router';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { apiBaseUrl, clientId, language } from '@/constants/app';
import { ClientType } from '@/enums/auth';
const VITE_APP_ENV = import.meta.env.VITE_APP_ENV;
/**
 * Chat 模块专属的代理地址配置
 */
export const CHAT_PROXY_URL = VITE_APP_ENV == 'production' ? 'https://zhiji.jiangdaokeji.cn' : 'http://192.168.2.13:2446'; // 吴萌 本地
// export const CHAT_PROXY_URL = VITE_APP_ENV == 'production' ? 'https://zhiji.jiangdaokeji.cn' : 'http://192.168.2.13:2446';
// export const CHAT_PROXY_URL = 'http://192.168.2.250:8000/'; // 小波 本地-前端服务
// export const CHAT_PROXY_URL = 'https://zhiji.jiangdaokeji.cn'; // 测试 & 线上

const userStore = useUserStore();
const { token } = storeToRefs(userStore);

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
  userStore.clearLoginState();
  window.location.href = 'zhijiapp://ai-platform/login-expired?reason=401';
}

interface BaseResponse {
  code: number;
  data: never;
  msg: string;
  rows: never;
}

function jwtPlugin(): HookFetchPlugin<BaseResponse> {
  const userStore = useUserStore();
  return {
    name: 'jwt',
    // beforeRequest: async (config) => {
    //   config.headers = new Headers(config.headers);
    //   config.headers.set('Authorization', `${userStore.token}`);
    //   return config;
    // },
    afterResponse: async (response) => {
      // console.log(response);
      if (response.result?.code === 200) {
        return response;
      }
      // 处理403逻辑
      if (response.result?.code === 403) {
        // 跳转到403页面（确保路由已配置）
        router.replace({
          name: '403',
        });
        ElMessage.error(response.result?.msg);
        return Promise.reject(response);
      }
      // 处理401逻辑
      if (response.result?.code === 401) {
        if (isAppWebViewRequest()) {
          redirectAppWebViewLogin();
          return Promise.reject(response);
        }
        // 如果没有权限，退出登录
        userStore.clearLoginState();
      }
      ElMessage.error(response.result?.msg);
      return Promise.reject(response);
    },
  };
}

// old start
export const request = hookFetch.create<BaseResponse, 'data' | 'rows'>({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
    Clientid: clientId,
    ClientType: ClientType.PC,
    'Content-Language': language,
    Authorization: token.value || '',
  },
  plugins: [sseTextDecoderPlugin({ json: true, prefix: 'data:' })],
});
request.use(jwtPlugin());

export const post = request.post;

export const get = request.get;

export const put = request.put;

export const del = request.delete;

export default request;
// old end

/**
 * 创建 Chat 模块专属的请求实例
 */
export function createChatRequest() {
  return hookFetch.create<BaseResponse, 'data' | 'rows'>({
    baseURL: CHAT_PROXY_URL,
    headers: {
      'Content-Type': 'application/json',
      Clientid: clientId,
      ClientType: ClientType.PC,
      'Content-Language': language,
      Authorization: token.value || '',
    },
    plugins: [sseTextDecoderPlugin({ json: true, prefix: 'data:' })],
  });
}
export const chatRequest = createChatRequest();
export function createClawRequest() {
  return hookFetch.create<BaseResponse, 'data' | 'rows'>({
    baseURL: CHAT_PROXY_URL,
    headers: {
      'Content-Type': 'application/json',
      Clientid: clientId,
      ClientType: ClientType.PC,
      'Content-Language': language,
      Authorization: token.value || '',
    },
    plugins: [sseTextDecoderPlugin({ json: true, prefix: 'data:' })],
  });
}
export const clawRequest = createClawRequest();
// 动态注入 Authorization，确保新标签页恢复 store 后的请求也能携带最新 token
chatRequest.use({
  name: 'chat-dynamic-auth',
  beforeRequest: async (config) => {
    if (token.value) {
      config.headers = new Headers(config.headers as HeadersInit);
      (config.headers as Headers).set('Authorization', token.value);
    }
    return config;
  },
} as Parameters<typeof chatRequest.use>[0]);
clawRequest.use({
  name: 'claw-dynamic-auth',
  beforeRequest: async (config) => {
    if (token.value) {
      config.headers = new Headers(config.headers as HeadersInit);
      (config.headers as Headers).set('Authorization', token.value);
    }
    return config;
  },
} as Parameters<typeof clawRequest.use>[0]);
// const chatRequest = createChatRequest();
// chatRequest.use(jwtPlugin());
// export default chatRequest;

/**
 * 将 params 放在 URL 上，data 放在请求体中
 */
export async function postWithParams<T = unknown>(url: string, params?: Record<string, unknown>, data?: Record<string, unknown>): Promise<T> {
  // const request = createChatRequest();

  // 构建带参数的 URL
  let finalUrl = url;
  if (params && Object.keys(params).length > 0) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    finalUrl = `${url}?${searchParams.toString()}`;
  }

  const response = await chatRequest.post<T>(finalUrl, data as Record<string, unknown>).json();
  // const response = await request.post<T>(finalUrl, data as Record<string, unknown>).json();
  // console.log('postWithParams response ===>', response);
  return response.data as T;
}
export const postWithParamsByProxy = postWithParams;

export const chatPost = chatRequest.post;
export const chatGet = chatRequest.get;
export const chatPut = chatRequest.put;
export const chatDel = chatRequest.delete;
export const clawGet = clawRequest.get;
export const clawPost = clawRequest.post;
