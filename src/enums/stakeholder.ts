import { enumToOptions } from '@/utils/enum';
// 合同类型
export enum agreementTypeEnum {
  LABOR = 'LABOR', // 劳务合作
  SUBCONTRACTING = 'SUBCONTRACTING', // 施工分包
  COORDINATION = 'COORDINATION', //交叉作业
}
// 合同类型枚举选项
export const agreementTypeOptions = enumToOptions(agreementTypeEnum, {
  LABOR: '劳务合作', // 劳务合作
  SUBCONTRACTING: '施工分包', // 施工分包
  COORDINATION: '交叉作业', //交叉作业
});
