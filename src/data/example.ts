import { useRequest } from 'vue-request';

export interface ExampleUser {
  id: string;
  userName: string;
  age: number;
  gender: number;
}

export async function getExampleUserList(count: number, payload: { gender: number }) {
  // const { data } = await request<BaseResponse<ExampleUser[]>>({
  //   url: '/example/user/list',
  //   method: 'get',
  // });

  // return data.data;
  return new Promise<ExampleUser[]>((resolve) =>
    setTimeout(() => {
      const list: ExampleUser[] = [];
      for (let index = 0; index < Math.min(100, count); index++) {
        list.push({
          id: Math.random().toString().split('.')?.[1],
          userName: '测试用户',
          age: 12,
          gender: payload.gender,
        });
      }
      resolve(list);
    }, 500)
  );
}

export function useExampleUserList() {
  return useRequest(getExampleUserList, { cacheKey: (params) => 'getExampleUserList?count=' + params?.[0], manual: true });
}
