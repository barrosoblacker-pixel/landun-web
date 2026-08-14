export const tableContents = [
  {
    label: '项目类型',
    value: 'PROJECT',
  },
  {
    label: '事故类型',
    value: 'ACCIDENT_TYPE',
  },
  {
    label: '设备类型',
    value: 'DEVICE_TYPE',
  },
  {
    label: '作业工种类型',
    value: 'TYPEOF_HOMEWORK_OCCUPATION',
  },
  {
    label: '安全检测类型',
    value: 'SECURITY_DETECTION_TYPE',
  },
  {
    label: '风险源库类型',
    value: 'RISK_SOURCE_LIBRARY_TYPE',
  },
  {
    label: '作业活动/工艺类型',
    value: 'COMMON_PROBLEM_TYPES',
  },
  {
    label: '危险有害因素',
    value: 'HAZARDOUS_HARMFUL_FACTORS',
  },
  {
    label: '危大工程类型',
    value: 'TYPES_OF_HAZARDOUS_ENGINEERING',
  },
  {
    label: '危险作业类型',
    value: 'DANGEROUS_WORK_TYPE',
  },
  {
    label: '设备品牌类型',
    value: 'LIFTING_EQUIPMENT_BAND_TYPE',
  },
];
export const abbreviationOptions = {
  PROJECT: '项目类型',
  ACCIDENT_TYPE: '事故类型',
  DEVICE_TYPE: '设备类型',
  TYPEOF_HOMEWORK_OCCUPATION: '作业工种类型',
  RISK_SOURCE_LIBRARY_TYPE: '风险源库类型',
  COMMON_PROBLEM_TYPES: '常见问题类型',
  TYPES_OF_HAZARDOUS_ENGINEERING: '危大工程类型',
  SECURITY_DETECTION_TYPE: '安全检测类型',
};

export const tableContentsMap = {
  HAZARDOUS_HARMFUL_FACTORS: {
    add: 'system:hazardousHarmfulFactors:add',
    editor: 'system:hazardousHarmfulFactors:editor',
    delete: 'system:hazardousHarmfulFactors:delete',
  },
  PROJECT: {
    add: 'system:project:add',
    editor: 'system:project:editor',
    delete: 'system:project:delete',
  },
  ACCIDENT_TYPE: {
    add: 'system:accident:add',
    editor: 'system:accident:editor',
    delete: 'system:accident:delete',
  },
  DEVICE_TYPE: {
    add: 'system:device:add',
    editor: 'system:device:editor',
    delete: 'system:device:delete',
  },
  TYPEOF_HOMEWORK_OCCUPATION: {
    add: 'system:typeofHomeworkOccupation:add',
    editor: 'system:typeofHomeworkOccupation:editor',
    delete: 'system:typeofHomeworkOccupation:delete',
  },
  SECURITY_DETECTION_TYPE: {
    add: 'system:securityDetectionType:add',
    editor: 'system:securityDetectionType:editor',
    delete: 'system:securityDetectionType:delete',
  },
  // 有下钻的
  RISK_SOURCE_LIBRARY_TYPE: {
    add: 'system:riskSourceLibraryType:add',
    editor: 'system:riskSourceLibraryType:editor',
    delete: 'system:riskSourceLibraryType:delete',
  },
  COMMON_PROBLEM_TYPES: {
    add: 'system:commonProblemTypes:add',
    editor: 'system:commonProblemTypes:editor',
    delete: 'system:commonProblemTypes:delete',
  },
  TYPES_OF_HAZARDOUS_ENGINEERING: {
    add: 'system:typesOfHazardousEngineering:add',
    editor: 'system:typesOfHazardousEngineering:editor',
    delete: 'system:typesOfHazardousEngineering:delete',
  },
  // 危险作业类型
  DANGEROUS_WORK_TYPE: {
    add: 'system:dangerousWorkType:add',
    editor: 'system:dangerousWorkType:add',
    delete: 'system:dangerousWorkType:del',
  },
  // 设备品牌类型
  LIFTING_EQUIPMENT_BAND_TYPE: {
    add: 'system:liftingingEquipmentBandType:add',
    editor: 'system:liftingingEquipmentBandType:editor',
    delete: 'system:liftingingEquipmentBandType:delete',
  },
};
