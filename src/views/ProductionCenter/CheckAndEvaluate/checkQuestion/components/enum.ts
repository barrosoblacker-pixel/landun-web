// 审核状态tags枚举---全局
export const questionTag: Record<string, toTagsType> = {
  TO_BE_ISSUED: { type: 'waiting', label: '待下发', class: 'customClass' },
  TO_BE_IMPROVED: { type: 'warning', label: '待完善', class: 'customClass' },
  TO_BE_RECTIFIED: { type: 'warning', label: '待整改', class: 'customClass' },
  TIME_EXPIRED: { type: 'danger', label: '已超时', class: 'customClass' },
  THE_REVIEW_HAS_NOT_BEEN_PASSED: { type: 'primary', label: '复查未通过', class: 'customClass' },
  RECTIFIED: { type: 'success', label: '已整改', class: 'customClass' },
  OVERTIME_RECTIFICATION: { type: 'waiting', label: '超时整改', class: 'customClass' },
  REVOKED: { type: 'danger', label: '已撤销', class: 'customClass' },
};

/**
 * 行业专家 - 工作台 - 检查问题登记 列表仅有以下三个状态
 * 注： 除了草稿、待下发，其他不管返回什么枚举全部展示已下发
 */
export const checkQuestionTagsOptions: Record<string, toTagsType> = {
  DRAFT: { type: 'waiting', label: '草稿', class: 'customClass' },
  TO_BE_ISSUED: { type: 'warning', label: '待下发', class: 'customClass' },
  TO_BE_IMPROVED: { type: 'success', label: '已下发', class: 'customClass' },
  TO_BE_RECTIFIED: { type: 'success', label: '已下发', class: 'customClass' },
  TIME_EXPIRED: { type: 'success', label: '已下发', class: 'customClass' },
  THE_REVIEW_HAS_NOT_BEEN_PASSED: { type: 'success', label: '已下发', class: 'customClass' },
  RECTIFIED: { type: 'success', label: '已下发', class: 'customClass' },
  OVERTIME_RECTIFICATION: { type: 'success', label: '已下发', class: 'customClass' },
  REVIEW: { type: 'success', label: '已下发', class: 'customClass' },
  REVOKED: { type: 'danger', label: '已撤销', class: 'customClass' },
};
