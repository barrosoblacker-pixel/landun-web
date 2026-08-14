import { supervisionPlanList } from '@/data/ManagementSystem/supervisionPlanning';
import { getEduPlanService } from '@/data/safetyEducation';
import { getBscSpecialSchemeList } from '@/data/majorHazardousProjects/constructionPlan';
// 会议类型配置项
export let meetingConfigOpts = [
  {
    type: 'SUPERVISION_PLAN_BRIEFING', //类型
    title: '监理规划交底', //名称
    exportCode: 'SUPERVISION_PLAN_BRIEFING', // 自定义导出code
    fileModule: 'JLGH_SHOW', //文件上传module
    file: [], //文件列表
    association: '关联监理规划', //关联项标题
    associationList: async (params) => {
      // 关联业务列表
      if (params) {
        let res = await supervisionPlanList({ ...params, type: 'SUPERVISION_PLAN' });
        let arr = res?.rows || [];
        return arr.map((item) => {
          return { ...item, label: item?.fileName };
        });
      } else {
        return [];
      }
    },
    rawConfig: {
      //柱状图配置
      name: '监理规划交底',
      type: 'bar',
      stack: 'total',
      data: [],
      itemStyle: {
        color: '#ff769f',
      },
    },
    pieConfig: { value: 0, name: '监理规划交底' }, //饼图配置
  },
  {
    type: 'SUPERVISION_DETAILS_BRIEFING',
    // 自定义导出code
    exportCode: 'SUPERVISION_DETAILS_BRIEFING',
    title: '监理细则交底',
    association: '关联交底细则',
    // 关联业务列表
    associationList: async (params) => {
      if (params) {
        let res = await supervisionPlanList({ ...params, type: 'SUPERVISION_RULES' });
        let arr = res?.rows || [];
        return arr.map((item) => {
          return { ...item, label: item?.fileName };
        });
      } else {
        return [];
      }
    },
    fileModule: 'JLXZ_SHOW',
    file: [],
    rawConfig: {
      name: '监理细则交底',
      type: 'bar',
      stack: 'total',
      data: [],
      itemStyle: {
        color: '#9975ff', // 自定义颜色
      },
    },
    pieConfig: { value: 0, name: '监理细则交底' },
  },
  {
    type: 'SAFETY_EDUCATION_TRAINING',
    // 自定义导出code
    exportCode: 'SAFETY_TRAINING',
    title: '安全教育培训',
    association: '关联培训计划',
    associationList: async (params) => {
      if (params) {
        let res = await getEduPlanService({ ...params });
        let arr = res?.rows || [];
        return arr.map((item) => {
          return { ...item, label: item.trainTitle };
        });
      } else {
        return [];
      }
    },
    fileModule: 'TRAINING_NOTICE',
    file: [],
    rawConfig: {
      name: '安全教育培训',
      type: 'bar',
      stack: 'total',
      data: [],
      itemStyle: {
        color: '#5b7fff', // 自定义颜色
      },
    },
    pieConfig: { value: 0, name: '安全教育培训' },
  },
  {
    type: 'SAFETY_MEETING',
    title: '安全会议',
    // 自定义导出code
    exportCode: 'SAFETY_MEETING',
    fileModule: 'SAFETY_MEETING',
    file: [],
    rawConfig: {
      name: '安全会议',
      type: 'bar',
      stack: 'total',
      data: [],
      itemStyle: {
        color: '#ff9081', // 自定义颜色
      },
    },
    pieConfig: { value: 0, name: '安全会议' },
  },
  {
    type: 'SUB_PROJECT_LEVEL_BRIEFING',
    title: '分部分项工程分级交底',
    // 自定义导出code
    exportCode: 'PROJECT_PHASE_BRIEFING',
    association: '关联专项施工方案',
    associationList: async (params) => {
      if (params) {
        let res = await getBscSpecialSchemeList({ ...params });
        let arr = res?.rows || [];
        return arr.map((item) => {
          return { ...item, label: item?.name };
        });
      } else {
        return [];
      }
    },
    fileModule: 'PREPARATIONPLAN',
    file: [],
    rawConfig: {
      name: '分部分项工程分级交底',
      type: 'bar',
      stack: 'total',
      data: [],
      itemStyle: {
        color: '#ff64f2', // 自定义颜色
      },
    },
    pieConfig: { value: 0, name: '分部分项工程分级交底' },
  },
  {
    type: 'SAFETY_TECHNICAL_BRIEFING',
    // 自定义导出code
    exportCode: 'SAFETY_TECH_BRIEFING',
    title: '安全技术交底',
    association: '关联方案',
    associationList: async (params) => {
      if (params.orgId && params.projectId) {
        // 施工组织设计、临时用电组织设计
        return [];
      } else {
        return [];
      }
    },
    fileModule: 'SAFETY_TECHNICAL_BRIEFING',
    rawConfig: {
      name: '安全技术交底',
      type: 'bar',
      stack: 'total',
      data: [],
      itemStyle: {
        color: '#64d7ff', // 自定义颜色
      },
    },
    pieConfig: { value: 0, name: '安全技术交底' },
  },
  {
    type: 'PIPELINE_BRIEFING',
    title: '杆管线交底',
    // 自定义导出code
    exportCode: 'UTILITY_PIPELINE_BRIEFING',
    fileModule: 'RODTUBEPAGE',
    rawConfig: {
      name: '杆管线交底',
      type: 'bar',
      stack: 'total',
      data: [],
      itemStyle: {
        color: '#ffc46a', // 自定义颜色
      },
    },
    pieConfig: { value: 0, name: '杆管线交底' },
  },
  {
    type: 'OTHER',
    title: '其他',
    // 自定义导出code
    exportCode: 'OTHER_CATEGORY',
    fileModule: null,
    rawConfig: {
      name: '其他',
      type: 'bar',
      stack: 'total',
      data: [],
      itemStyle: {
        color: '#d6deea', // 自定义颜色
      },
    },
    pieConfig: { value: 0, name: '其他' },
  },
];
// 获取会议配置
export function getMeetingConfig(type) {
  let res = meetingConfigOpts.find((item) => item.type == type);
  return res || {};
}
export let safetyMeetingType = [
  {
    label: '专题',
    value: 'SPECIAL',
  },
  {
    label: '月度',
    value: 'MONTH',
  },
  {
    label: '其他',
    value: 'OTHER',
  },
];
export let safetyMap = {
  SPECIAL: '专题',
  MONTH: '月度',
  OTHER: '其他',
};
export let recordStatus = [
  {
    label: '未关联',
    value: 'TO_BE_ASSOCIATED',
    elTagType: 'warning',
    elTagClass: 'warning',
  },
  {
    label: '已添加',
    value: 'ADDED',
    elTagType: 'primary',
    elTagClass: 'primary',
  },
  {
    label: '待完善',
    value: 'TO_BE_COMPLETED',
    elTagType: 'waiting',
    elTagClass: 'waiting',
  },
];
//   获取会议文件列表
export function getMeetingFiles(type) {
  let files = [];
  let meetingFileOpts = [
    {
      fileName: '会议人员签到表',
      show: [
        'SUPERVISION_PLAN_BRIEFING',
        'SUPERVISION_DETAILS_BRIEFING',
        'SAFETY_EDUCATION_TRAINING',
        'SAFETY_MEETING',
        'SUB_PROJECT_LEVEL_BRIEFING',
        'SAFETY_TECHNICAL_BRIEFING',
        'PIPELINE_BRIEFING',
        'OTHER',
      ],
      type: 'ATTENDANCE_SHEET',
    },
    {
      fileName: '交底记录表',
      show: ['SUB_PROJECT_LEVEL_BRIEFING', 'SAFETY_TECHNICAL_BRIEFING'],
      type: 'BRIEFING_RECORD',
    },
    {
      fileName: '会议照片',
      show: [
        'SUPERVISION_PLAN_BRIEFING',
        'SUPERVISION_DETAILS_BRIEFING',
        'SAFETY_EDUCATION_TRAINING',
        'SAFETY_MEETING',
        'SUB_PROJECT_LEVEL_BRIEFING',
        'SAFETY_TECHNICAL_BRIEFING',
        'PIPELINE_BRIEFING',
        'OTHER',
      ],
      type: 'MEETING_PHOTOS',
    },
    {
      fileName: '会议材料',
      show: ['SAFETY_MEETING'],
      type: 'MEETING',
    },
    {
      fileName: '培训材料',
      show: ['SAFETY_EDUCATION_TRAINING'],
      type: 'TRAINING_MATERIALS',
    },
  ];
  if (type) {
    files = meetingFileOpts.filter((item) => item.show.includes(type.toUpperCase()));
  }

  return files;
}
// 会议记录人员配置
export let recordUserConfig = [
  // 主持人
  {
    type: 'HOST',
    label: 'hosts',
    nameLabel: 'hostName',
  },
  // 记录人
  {
    type: 'RECORDER',
    label: 'recordPersons',
    nameLabel: 'recordName',
  },
  // 交底人
  {
    type: 'BRIEFING_PERSON',
    label: 'briefingPersons',
    nameLabel: 'disclaimerName',
  },
];
// 身份下可选会议类型
export let MEETING_CONFIG_IDENTITY = [
  //监管身份
  {
    identityType: ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'],
    meetingType: ['OTHER'],
  },
  //建设单位
  {
    identityType: ['CONSTRUCTION'],
    meetingType: ['SAFETY_EDUCATION_TRAINING','SAFETY_MEETING','PIPELINE_BRIEFING','OTHER'], 
  },
  //监理单位
  {
    identityType: ['SUPERVISOR_UNIT'],
    meetingType: ['SUPERVISION_PLAN_BRIEFING','SUPERVISION_DETAILS_BRIEFING','SAFETY_EDUCATION_TRAINING','SAFETY_MEETING','OTHER'], 
  },
  //施工单位
  {
    identityType: ['CONSTRUCTION_COMPANY'],
    meetingType: ['SAFETY_EDUCATION_TRAINING','SAFETY_MEETING','SUB_PROJECT_LEVEL_BRIEFING','SAFETY_TECHNICAL_BRIEFING','OTHER'], 
  }
];
