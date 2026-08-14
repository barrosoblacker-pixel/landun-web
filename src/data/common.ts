import type { LoginType } from '@/enums/auth';
import type { UseRequestOptions } from '@/types/vue-request';
import { request } from '@/utils/request';
import { useRequest } from 'vue-request';

export interface VerificationCodeData {
  code: string;
}

interface GetVerificationCodeParams extends ValidateResult {
  phoneNumber: string;
  loginType: LoginType;
}

export async function getVerificationCode(params: GetVerificationCodeParams) {
  const url = '/common/sms/verifyCode';

  const { data } = await request<ApiResult<VerificationCodeData>>({
    url,
    method: 'post',
    data: params,
    headers: {
      Token: null,
    },
  });

  return data;
}

export function useVerificationCode(params?: UseRequestOptions<typeof getVerificationCode>) {
  const { data, error, loading, runAsync } = useRequest(getVerificationCode, { manual: true, ...params });

  return {
    getVerificationCodeResult: data,
    getVerificationCodeError: error,
    getVerificationCodeLoading: loading,
    getVerificationCode: runAsync,
  };
}
