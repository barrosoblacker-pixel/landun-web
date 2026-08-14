export const IS_QUALIFIED_ENUM: Record<string, string> = {
  '1': '符合',
  '2': '基本符合',
  '3': '不符合',
};

export const Routine_STSTUS_ENUM: Array<DictDataOption> = [
  { label: '未开工', value: '1', elTagType: 'warning' },
  { label: '施工中', value: '2', elTagType: 'primary' },
  { label: '已结束', value: '3', elTagType: 'success' },
  { label: '已停工', value: '4', elTagType: 'danger' },
];
