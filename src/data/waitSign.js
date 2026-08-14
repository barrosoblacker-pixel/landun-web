import { request } from '@/utils/request';

// 待我签订-list
export const listWaitSignService = (query) => {
  return request({
    url: '/system/bscSign/getPage',
    method: 'post',
    data: query,
  });
};
// 待我签订-编辑
export const editWaitSignService = (query) => {
  return request({
    url: '/system/bscSign/edit',
    method: 'post',
    data: query,
  });
};
// 待我签订-删除
export const delWaitSignService = (id) => {
  return request({
    url: '/system/bscSign/delete/' + id,
    method: 'delete',
  });
};
// 待我签订-详情
export const detailWaitSignService = (query) => {
  return request({
    url: '/system/bscSign/info',
    method: 'get',
    params: query,
  });
};

// 待我签订-详情
export const getContMun = (query) => {
  return request({
    url: '/system/bscSign/getContMun',
    method: 'POST',
    data: query,
  });
};
