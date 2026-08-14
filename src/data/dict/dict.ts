import { request } from '@/utils/request';
interface DictionaryData {
  dictCode: string;
  dictLabel: string;
  dictValue: string;
  cssClass: string;
  listClass: ElTagType;
  dictSort: number;
  remark: string;
}

/**
 * 条件查询字典数据集合
 */
export async function dictDataList(params: DictionaryData) {
  const { data } = await request({
    url: `/dict/data/list`,
    method: 'POST',
    data: params,
  });
  return data;
}
