import { request } from '@/utils/request';

export async function getEmergencylist(params) {
    const { data } = await request({
        url: `/emergency/management/list`,
        method: 'post',
        data: params,
    });
    return data;
}
export async function addEmergencylist(params) {
    const { data } = await request({
        url: `/emergency/management/add`,
        method: 'post',
        data: params,
    });
    return data;
}
export async function editEmergencylist(params) {
    const { data } = await request({
        url: `/emergency/management/edit`,
        method: 'put',
        data: params,
    });
    return data;
}
export async function delEmergency(params) {
    const { data } = await request({
        url: `/emergency/management/delete`,
        method: 'post',
        data: params,
    });
    return data;
}