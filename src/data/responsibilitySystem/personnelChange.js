import { request } from '@/utils/request';
//人员变更-list
export async function getPersonnelChangeService(params) {
  const { data } = await request({
    url: '/system/bscUserChange/page',
    method: 'post',
    data: params,
  });
  return data;
}
//人员变更-详情
export async function detailPersonnelChangeService(params) {
    const { data } = await request({
      url: '/system/bscUserChange/info',
      method: 'get',
      params,
    })||{};
    return data;
  }
  //人员变更-新增
  export async function addPersonnelChangeService(params) {
    const { data } = await request({
      url: '/system/bscUserChange/add',
      method: 'post',
      data: params,
    });
    return data;
  }
  //人员变更-编辑
  export async function editPersonnelChangeService(params) {
    const { data } = await request({
      url: '/system/bscUserChange/edit',
      method: 'post',
      data: params,
    });
    return data;
  }
  //证件-删除
  export async function delPersonnelChangeService(id) {
    const { data } = await request({
      url: `/system/bscUserChange/delete/${id}`,
      method: 'DELETE',
    });
    return data;
  }
    //人员变更-下载附件
    export async function downloadPersonnelChangeService(params) {
        const { data } = await request({
          url: '/system/bscUserChange/downloadZip',
          method: 'post',
          data: params,
        });
        return data;
      }
  