/**
 *
 * @param {*} value
 * @returns 保留两位小数
 */
export const formatTwoDecimals = (value) => {
  // 处理空值或非字符串情况（避免调用replace时报错）
  if (!value) return '';
  // 转为字符串后执行正则替换（保留最多两位小数）
  return value.toString().replace(/(\.\d{2})\d+/g, '$1');
};

/**
 *单价设置枚举
 */
export const unitPriceSettingEnum = {
  LIMIT_PRICE: {
    label: '限价（不可超出当前价格）',
    value: 'LIMIT_PRICE',
  },
  REFERENCE_PRICE: {
    label: '参考价（仅供参考单价）',
    value: 'REFERENCE_PRICE',
  },
  // GUIDE_PRICE: {
  //   label: '指导价（仅供指导单价）',
  //   value: 'GUIDE_PRICE',
  // },
  STANDARD_PRICE: {
    label: '标准价（单价等于当前统一定价）',
    value: 'STANDARD_PRICE',
  },
};
