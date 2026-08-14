import { request } from '@/utils/request';

// 检查通报-list
export async function bscInspectionRecordList (query) {
  const { data } = await request({
    url: '/bscInspectionRecord/page/list',
    method: 'post',
    data: query,
  });
  return data;
};
