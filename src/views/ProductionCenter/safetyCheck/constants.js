// 通报状态
export let REPORT_STATUS = [
  {
    label: '待下发',
    value: 'READY',
    elTagType: 'warning',
    type: 'warning',
  },
  {
    label: '已下发',
    value: 'FINISH',
    elTagType: 'success',
    type: 'success',
  },
  {
    label: '已撤销',
    value: 'REVOKED',
    elTagType: 'danger',
    type: 'danger',
  },
];

// 检查评价 - 安全检查 检查类型枚举
export let checkSafetyTypeMap = {
  COMPREHENSIVE_SUPERVISION: '综合督查',
  SPECIAL_INSPECTION: '专项检查',
  PRE_HOLIDAY_INSPECTION: '节前检查',
  QUARTERLY_INSPECTION: '季度检查',
  OTHER_INSPECTION: '其他检查',
  WEEKLY_INSPECTION: '周检查',
  MONTHLY_INSPECTION: '月检查',
};
export let checkSafetyTypeOptions = [
  { label: '综合督查', value: 'COMPREHENSIVE_SUPERVISION' },
  { label: '专项检查', value: 'SPECIAL_INSPECTION' },
  { label: '节前检查', value: 'PRE_HOLIDAY_INSPECTION' },
  { label: '周检查', value: 'WEEKLY_INSPECTION' },
  { label: '月检查', value: 'MONTHLY_INSPECTION' },
  { label: '季度检查', value: 'QUARTERLY_INSPECTION' },
  { label: '其他检查', value: 'OTHER_INSPECTION' },
];

// 检查评价 - 安全检查 检查状态枚举
export let checkSafetyStatusOptions = [
  { label: '待开始', value: 'TO_BE_STARTED' },
  { label: '检查中', value: 'IN_PROGRESS' },
  { label: '已结束', value: 'COMPLETED' },
  { label: '已取消', value: 'CANCELLED' },
];
export let checkSafetyStatusTagOptions = {
  TO_BE_STARTED: { type: 'primary', label: '待开始', class: 'customClass' },
  IN_PROGRESS: { type: 'warning', label: '检查中', class: 'customClass' },
  COMPLETED: { type: 'success', label: '已结束', class: 'customClass' },
  CANCELLED: { type: 'danger', label: '已取消', class: 'customClass' },
};
