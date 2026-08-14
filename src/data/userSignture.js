import { request } from '@/utils/request';
/**
 * 查询用户签名列表
 * @param query
 * @returns {*}
 */

export const listUserSignature = (query) => {
    return request({
      url: '/system/userSignature/list',
      method: 'post',
      data: query,
    });
  };
  
  /**
   * 查询用户签名详细
   * @param id
   */
  export const getUserSignature = (id) => {
    return request({
      url: '/system/userSignature/' + id,
      method: 'get',
    });
  };
  
  /**
   * 新增用户签名
   * @param data
   */
  export const addUserSignature = (data) => {
    return request({
      url: '/system/userSignature',
      method: 'post',
      data: data,
    });
  };
  
  /**
   * 修改用户签名
   * @param data
   */
  export const updateUserSignature = (data,id) => {
    return request({
      url: '/system/userSignature/' + id,
      method: 'put',
      data: data,
    });
  };
  
  /**
   * 删除用户签名
   * @param id
   */
  export const delUserSignature = (id) => {
    return request({
      url: '/system/userSignature/' + id,
      method: 'delete',
    });
  };