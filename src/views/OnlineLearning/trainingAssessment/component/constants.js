// 发布状态枚举

export let TrainingExamStatusEnum = [
  {
    label: '草稿',
    value: 'DRAFT',
    elTagType: 'waiting',
    elTagClass: 'waiting',
  },
  {
    label: '待开始',
    value: 'TO_BEGIN',
    elTagType: 'warning',
    elTagClass: 'warning',
  },
  {
    label: '进行中',
    value: 'IN_PROGRESS',
    elTagType: 'primary',
    elTagClass: 'primary',
  },
  {
    label: '已结束',
    value: 'ENDED',
    elTagType: 'success',
    elTagClass: 'success',
  },
  {
    label: '已取消',
    value: 'EVENT_CANCELLATION',
    elTagType: 'success',
    elTagClass: 'success',
  },
];
