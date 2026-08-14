import { request } from '@/utils/request';
/**
 * 查询个作业人员账号统计
 * @param data
 * @returns {*}
 */
export async function getWorkerAccountStaticsService() {
    const { data } = await request({
      url: '/account/countOperator',
      method: 'get',
    });
    return data;
  }