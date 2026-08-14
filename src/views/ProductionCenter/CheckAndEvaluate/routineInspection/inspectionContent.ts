export const inspectionContentOptions = [
  {
    label: '作业人员',
    code: 'WORKER',
    desc: '人员总数、在场人员、退场人员',
  },
  {
    label: '船机设备',
    code: 'EQUIPMENT',
    desc: '设备总数、在场设备、退场设备',
  },
  {
    label: '教育培训',
    code: 'TRAINING',
    desc: '组织场次、参加人数',
  },
  {
    label: '安全技术交底',
    code: 'SAFETY_DISCLOSURE',
    desc: '组织场次',
  },
  {
    label: '工种交底',
    code: 'WORK_TYPE_DISCLOSURE',
    desc: '组织场次、涉及工种',
  },
  {
    label: '在线论证',
    code: 'ONLINE_REVIEW',
    desc: '发起评审',
  },
  {
    label: '风险源动态辨识',
    code: 'RISK_SOURCE',
    desc: '发现的风险源、风险占比',
  },
  {
    label: '施工计划',
    code: 'CONSTRUCTION_PLAN',
    desc: '施工内容、涉及网格区域',
  },
  {
    label: '检查问题',
    code: 'CHECK_PROBLEM',
    desc: '自动关联检查问题',
  },
];

export const normalizeInspectionContent = (value?: string[] | string | null) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === 'string')
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  return [];
};
