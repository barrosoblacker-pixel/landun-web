import { useUserStore } from '@/store/userStore';
import { defile } from '@/utils/jsencrypt';
import { storeToRefs } from 'pinia';
import { CHAT_PROXY_URL } from './request';
import { saveToken } from '@/api/chat';

export { CHAT_PROXY_URL };

let isSaveTokenCalled = false;
let saveTokenPromise: Promise<unknown> | null = null;

/**
 * 确保全局仅调用一次的 saveToken 方法
 */
export async function ensureSaveToken() {
  if (isSaveTokenCalled && saveTokenPromise) {
    return saveTokenPromise;
  }
  isSaveTokenCalled = true;
  const userStore = useUserStore();
  const { token, userAccount, userIdentity } = storeToRefs(userStore);

  saveTokenPromise = saveToken({
    token: token.value || '',
    userInfo: {
      id: userAccount.value?.id || userIdentity.value?.id || '',
      name: userIdentity.value?.name || userAccount.value?.userName || '',
      phone: userAccount.value?.phoneNumber || userAccount.value?.loginAccount || '',
    },
  });

  try {
    const res = await saveTokenPromise;
    return res;
  } catch (err) {
    isSaveTokenCalled = false;
    saveTokenPromise = null;
    throw err;
  }
}

export interface AuthSyncData {
  token: string;
  userInfo: {
    id: string;
    name: string;
    type: string;
    orgCode: string;
    avatar: string;
    originUrl?: string;
    orgId?: string;
    projectId?: string;
    roleId?: string;
  };
}

/**
 * 获取认证同步数据
 * 用于跨域认证时将用户信息传递给其他服务
 */
export function getAuthSyncData(extraFields?: Partial<AuthSyncData['userInfo']>): AuthSyncData {
  const userStore = useUserStore();
  const { token, userIdentity, userAccount } = storeToRefs(userStore);

  return {
    token: token.value || '',
    userInfo: {
      id: userIdentity.value?.id || '',
      name: userIdentity.value?.name || '',
      type: userIdentity.value?.type || '',
      orgCode: userIdentity.value?.orgCode || '',
      avatar: defile(userAccount.value?.avatar || '') || '',
      originUrl: window.location.origin,
      orgId: userIdentity.value?.orgId || '',
      projectId: userIdentity.value?.projectId || '',
      roleId: userIdentity.value?.roleId || '',
      ...extraFields,
    },
  };
}

/**
 * 构建带有 auth_sync 参数的 URL
 * @param baseUrl 目标基础 URL
 * @param path 路径（可选）
 * @param extraParams 额外的 URL 参数（可选）
 * @param extraFields 额外用户信息字段（可选，用于覆盖默认字段）
 */
export function buildAuthSyncUrl(
  baseUrl: string,
  path?: string,
  extraParams?: Record<string, string>,
  extraFields?: Partial<AuthSyncData['userInfo']>
): string {
  const url = new URL(path || '/', baseUrl);
  url.searchParams.set('auth_sync', JSON.stringify(getAuthSyncData(extraFields)));

  if (extraParams) {
    Object.entries(extraParams).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  return url.toString();
}
