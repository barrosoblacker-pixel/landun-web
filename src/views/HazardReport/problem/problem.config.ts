export const REFORM_COLOR_ENUM: Record<string, { class?: string; type: ElTagType; color?: string; label?: string }> = {
  READY: { class: 'dff', color: '#DEEDFE', type: 'success', label: '待下发' },
  FINISH: { class: 'yff', color: '#ECF8F5', type: 'warning', label: '已下发' },
  NONEED: { class: 'wxff', color: '#F6F8F8', type: 'danger', label: '无需下发' },
};
