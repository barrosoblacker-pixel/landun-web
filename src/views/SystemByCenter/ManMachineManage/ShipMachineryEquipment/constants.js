export const reviewType = {
  TO_BE_SUBMITTED: { type: 'success', label: '待提交' },
  IN_REVIEW: { type: 'warning', label: '审核中' },
  PASSED: { type: 'success', label: '已通过' },
  FAIL: { type: 'danger', label: '未通过' },
  REVOKED: { type: 'waiting', label: '已撤销' },
};
export let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
export const statusType = {
  IN: { type: 'success', label: '进场' },
  OUT: { type: 'danger', label: '退场' },
};
export const TAB_OPTS = [
  {
    label: '设备信息',
    value: '0',
  },
  {
    label: '设备验收',
    value: '1',
  },
  {
    label: '设备维保信息',
    value: '2',
  },
  {
    label: '操作规程',
    value: '3',
  },
  {
    label: '进/退场记录',
    value: '4',
  },
];
export let reviewOpts = [
  { label: '待提交', value: 'TO_BE_SUBMITTED' },
  { label: '审核中', value: 'IN_REVIEW' },
  { label: '已通过', value: 'PASSED' },
  { label: '未通过', value: 'FAIL' },
  { label: '已撤销', value: 'REVOKED' },
];
//   获取设备文件列表
export function getDeviceFiles(type) {
  let files = [];
  let deviceFileOpts = [
    // {
    //   fileName: '设备照片',
    //   show: ['TZSB', 'GJSB', 'ZYSB', 'SGCB', 'YBSB'],
    //   type: 'DEVICE_PHOTO',
    // },
    {
      fileName: '合格证',
      show: ['TZSB', 'GJSB', 'ZYSB', 'SGCB', 'YBSB'],
      type: 'QUALIFICATION',
      labelRequired: true,
      fileType: ['pdf', 'jpeg', 'jpg', 'png', 'gif'],
      limit: 1,
    },
    {
      fileName: '设备铭牌',
      show: ['TZSB', 'GJSB', 'ZYSB', 'SGCB', 'YBSB', 'SYYQ'],
      type: 'EQUIPMENT_NAMEPLATE',
      labelRequired: false,
      fileType: ['jpeg', 'jpg', 'png'],
      limit: 1,
    },
    {
      fileName: '使用登记证',
      show: ['TZSB'],
      type: 'USAGE_REGISTRATION',
      labelRequired: true,
      limit: 1,
    },
    {
      fileName: '生产单位（厂家）资质',
      show: ['TZSB'],
      type: 'MANUFACTURER_LICENSE',
      labelRequired: true,
      limit: 1,
    },
    {
      fileName: '船舶检验证书',
      show: ['SGCB'],
      type: 'SHIP_INSPECTION_CERT',
      labelRequired: true,
      limit: 1,
    },
    {
      fileName: '船长、轮机长、船员证书',
      show: ['SGCB'],
      type: 'CREW_CERTIFICATE',
      labelRequired: true,
      limit: 1,
    },
    {
      fileName: '船舶防火布置图',
      show: ['SGCB'],
      type: 'FIRE_CONTROL_PLAN',
      labelRequired: true,
      limit: 1,
    },
    {
      fileName: '检验报告',
      show: ['TZSB'],
      type: 'PHYSICAL_EXAMINATION_REPORT',
      fileType: ['pdf'],
      labelRequired: false,
      limit: 999,
    },
  ];
  if (type) {
    files = deviceFileOpts.filter((item) => item.show.includes(type.toUpperCase()));
  }

  return files;
}
// 设备文件类型
export let deviceFileType = {
  DEVICE_PHOTO: '设备照片',
  QUALIFICATION: '合格证',
  USAGE_REGISTRATION: '使用登记证',
  MANUFACTURER_LICENSE: '生产单位（厂家）资质',
  SHIP_INSPECTION_CERT: '船舶检验证书',
  CREW_CERTIFICATE: '船长、轮机长、船员证书',
  FIRE_CONTROL_PLAN: '船舶防火布置图',
  LEASE_AGREEMENT: '租赁协议',
  EQUIPMENT_NAMEPLATE: '设备铭牌',
  ASSESSMENT_REPORT: '安全评估报告',
};
// 保养类型
export let maintenanceType = [
  {
    label: '日保',
    value: 'DAY',
  },
  {
    label: '周保',
    value: 'WEEK',
  },
  {
    label: '月保',
    value: 'MONTH',
  },
];
export let maintenanceMap = {
  DAY: '日保',
  WEEK: '周保',
  MONTH: '月保',
};
// 实验仪器类别
export let CATEGORY_OPTS = [
  {
    label: '玻璃',
    value: 'GLASSWARE',
  },
  {
    label: '测定仪',
    value: 'ANALYZER',
  },
  {
    label: '测量仪器',
    value: 'MEASURING_DEVICE',
  },
  {
    label: '钻芯切割',
    value: 'CORE_DRILL',
  },
  {
    label: '无损检测',
    value: 'NDT_EQUIPMENT',
  },
  {
    label: '电子秤',
    value: 'ELECTRONIC_SCALE',
  },
  {
    label: '电子天平',
    value: 'ELECTRONIC_BALANCE',
  },
  {
    label: '搅拌机',
    value: 'MIXER',
  },
  {
    label: '试验机',
    value: 'TESTING_MACHINE',
  },
  {
    label: '击振实',
    value: 'COMPACTION_HAMMER',
  },
  {
    label: '微分表',
    value: 'DIAL_INDICATOR',
  },
  {
    label: '尺',
    value: 'MEASURING_TAPE',
  },
  {
    label: '容量',
    value: 'VOLUMETRIC',
  },
  {
    label: '附件',
    value: 'ACCESSORY',
  },
  {
    label: '筛子',
    value: 'SIEVE',
  },
  {
    label: '烘箱',
    value: 'OVEN',
  },
  {
    label: '恒温水箱',
    value: 'WATER_BATH',
  },
  {
    label: '工具',
    value: 'TOOL',
  },
  {
    label: '试模',
    value: 'TEST_MOLD',
  },
  {
    label: '击实仪',
    value: 'COMPACTION_TESTER',
  },
  {
    label: '微分尺',
    value: 'MICROMETER',
  },
  {
    label: '其它距离',
    value: 'OTHER_DISTANCE',
  },
  {
    label: '其它',
    value: 'OTHERS',
  },
];
