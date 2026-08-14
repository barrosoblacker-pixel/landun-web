import { request } from '@/utils/request';
//岗位责任制-list
export async function getPostResService(params) {
  const { data } = await request({
    url: '/system/bscPostLiability/page',
    method: 'post',
    data: params,
  });
  return data;
}
//岗位责任制-详情
export async function detailPostResService(params) {
    const { data } = await request({
      url: '/system/bscPostLiability/info',
      method: 'get',
      params,
    })||{};
    return data;
  }
  //岗位责任制-新增
  export async function addPostResService(params) {
    const { data } = await request({
      url: '/system/bscPostLiability/add',
      method: 'post',
      data: params,
    });
    return data;
  }
  //岗位责任制-编辑
  export async function editPostResService(params) {
    const { data } = await request({
      url: '/system/bscPostLiability/edit',
      method: 'post',
      data: params,
    });
    return data;
  }
  //岗位责任制-删除
  export async function delPostResService(id) {
    const { data } = await request({
      url: `/system/bscPostLiability/delete/${id}`,
      method: 'DELETE',
    });
    return data;
  }
    //岗位责任制-文字替换
    export async function updateTextPostResService(params) {
        const { data } = await request({
          url: '/system/bscPostLiability/trans',
          method: 'post',
          data: params,
        });
        return data;
      }
  