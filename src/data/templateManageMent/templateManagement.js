import { request } from '@/utils/request';
  /**
 * 获取保存模板url
 * @param data
 * @returns {*}
 */
export async function getFileUrlService(params) {
    const { data } = await request({
      url: `/onlyOffice/callback`,
      method: 'get',
      params
    });
    return data
  }
  //模板管理-list
export async function getTemplateConfigService(params) {
  const { data } = await request({
    url: '/template/export/list',
    method: 'post',
    data: params,
  });
  return data;
}
//模板配置-占位符字段
export async function getTemplateFieldService(params) {
  const { data } =
    (await request({
      url: '/template/export/config',
      method: 'get',
      params,
    })) || {};
  return data;
}
//模板配置-详情
export async function detailTemplateService(templateId) {
  const { data } =
    await request({
      url: '/template/export/details/'+templateId,
      method: 'get',
    });
  return data;
}
//模板配置-新增
export async function addTemplateConfigService(params) {
  const { data } = await request({
    url: '/template/export/add',
    method: 'post',
    data: params,
  });
  return data;
}
//模板配置-编辑
export async function editTemplateConfigService(params) {
  const { data } = await request({
    url: 'template/export/edit',
    method: 'put',
    data: params,
  });
  return data;
}
//模板配置-删除
export async function delTemplateConfigService(params) {
  const { data } = await request({
    url: `/template/export/delete`,
    method: 'post',
    data: params,
  });
  return data;
}
//模板配置-获取模板数据
export async function getTemplateDataService(params) {
  const { data } = await request({
    url: `/template/export/config/data`,
    method: 'post',
    data: params,
  });
  return data;
}