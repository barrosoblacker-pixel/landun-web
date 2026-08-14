import { request } from '@/utils/request';


// =整改复查配置新增保存
export async function addRectifiledConfig(params) {
    const { data } = await request({
        url: `/system/Rectification/add`,
        method: 'post',
        data: params,
    });
    return data;
}
export async function editRectifiledConfig(params) {
    const { data } = await request({
        url: `/system/Rectification/put`,
        method: 'put',
        data: params,
    });
    return data;
}
export async function delRectifiledConfig(params) {
    const { data } = await request({
        url: `/system/Rectification/delete`,
        method: 'post',
        data: params,
    });
    return data;
}
export async function getRectifiledConfig(orgId) {
    const { data } = await request({
        url: `system/Rectification/reviewJsonVoList/` + orgId,
        method: 'get',
    });
    return data;
}