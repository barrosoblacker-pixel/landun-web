import { request } from '@/utils/request';
//获取 管理人员花名册
export async function getManageUserService(params) {
  const { data } = await request({
    url: '/system/managerRoster/page',
    method: 'post',
    data: params,
  });
  return data;
}
//管理人员花名册-详情
export async function detailManageUserService(params) {
  const { data } = await request({
    url: '/system/managerRoster/info',
    method: 'get',
    params,
  });
  return data;
}

//H5详情
export async function detailManageUserH5Service(params) {
  const { data } = await request({
    url: '/system/managerRoster/open/info',
    method: 'get',
    params,
  });
  return data;
}

//管理人员花名册-编辑(签订)
export async function editManageUserService(params) {
  const { data } = await request({
    url: '/system/managerRoster/edit',
    method: 'post',
    data: params,
  });
  return data;
}
//管理人员花名册-导出
export async function exportManageUserService(params) {
  const { data } = await request({
    url: '/system/managerRoster/export',
    method: 'post',
    data: params,
  });
  return data;
}

// 关联签订文件
export async function correlationSignFile(params) {
  const { data } = await request({
    url: '/system/managerRoster/correlationSignFile',
    method: 'post',
    data: params,
  });
  return data;
}
//----------- 应急小组---------------
//应急小组-列表
export async function getEmergencyTeamService(params) {
  const { data } = await request({
    url: '/system/bscEmergencyGroup/list',
    method: 'post',
    data: params,
  });
  return data;
}
//应急小组-编辑
export async function editEmergencyTeamService(params) {
  const { data } = await request({
    url: '/system/bscEmergencyGroup/edit',
    method: 'post',
    data: params,
  });
  return data;
}
//应急小组-删除
export async function delEmergencyTeamService(id) {
  const { data } = await request({
    url: `/system/bscEmergencyGroup/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}
//----------- 领导小组---------------
//领导小组-列表
export async function getLeaderTeamService(params) {
  const { data } = await request({
    url: '/system/bscLeaderGroup/list',
    method: 'post',
    data: params,
  });
  return data;
}
//领导小组-编辑
export async function editLeaderTeamService(params) {
  const { data } = await request({
    url: '/system/bscLeaderGroup/edit',
    method: 'post',
    data: params,
  });
  return data;
}
//领导小组-删除
export async function delLeaderTeamService(id) {
  const { data } = await request({
    url: `/system/bscLeaderGroup/delete/${id}`,
    method: 'DELETE',
  });
  return data;
}
