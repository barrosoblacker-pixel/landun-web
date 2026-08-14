import { request } from '@/utils/request';

// 资料中心
export async function getDataCenterMenulist(params) {
    const { data } = await request({
        url: `/system/document/folder/queryDirList`,
        method: 'get',
        params,
    });
    return data;
}
// 资料中心-获取文件夹内数据
export async function getFileDataService(params) {
    const { data } = await request({
        url: `/system/document/folder/queryList`,
        method: 'post',
        data:params,
    });
    return data;
}
// 资料中心-文件重命名
export async function reFileNameService(params) {
    const { data } = await request({
        url: `/system/document/folder/renameFile`,
        method: 'get',
        params,
    });
    return data;
}