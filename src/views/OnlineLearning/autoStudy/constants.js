export let AUTO_STUDY_TABS = [
  {
    label: '学习资料',
    value: 1,
    permission: 'system:studyData',
  },
  {
    label: '资料配置',
    value: 2,
    permission: 'system:dataConfigTab',
  },
  {
    label: '资料中心',
    value: 3,
    permission: 'system:dataCenterTab',
  },
  {
    label: '学时统计',
    value: 4,
    permission: 'system:Studystatisticstab',
  },
];
export let PUB_STATUS_MAP = {
    'UNPUBLISHED': '待发布',
    'PUBLISHED': '已发布',
    'REVOKE': '已撤销',
};
export let PUB_STATUS = [
  {
    label: '待发布',
    value: 'UNPUBLISHED',
    elTagType: 'warning',
    elTagClass: 'warning',
  },
  {
    label: '已发布',
    value: 'PUBLISHED',
    elTagType: 'success',
    elTagClass: 'success',
  },
  {
    label: '已撤销',
    value: 'REVOKE',
    elTagType: 'danger',
    elTagClass: 'danger',
  },
];
//课程是否公开发布
export const COURSE_STATUS = [
   {
    label: '是',
    value: 1,
  },
  {
    label: '否',
    value: 0,
  },
]
//课程是否开启测试
export const COURSE__TEST = [
   {
    label: '开启测试（测试合格后方可得到学时）',
    value: 1,
  },
  {
    label: '不开启测试（课程学习完成后即可得到学时）',
    value: 0,
  },
]
//资料配置-发布范围
export const PUB_SCOPE = [
  {
    label:'本项目发布（本项目下所有标段可见）',
    value:'PROJECT'
  },
   {
    label:'按标段发布（指定标段可见）',
    value:'SECTION'
  }
]
//资料配置-发布范围
export const PUB_SCOPE_MAP =
{
  'PROJECT':'本项目发布（本项目下所有标段可见）',
  'SECTION':'按标段发布（指定标段可见）'
} 
// 问题类型枚举
export const QUESTION_CONFIG_TYPE = {
  SINGLE: '单选题',
  MULTIPLE: '多选题',
  JUDGE: '判断题',

};

export const QUESTION_ITEM_TYPE = {
  SINGLE: '单选题',
  MULTIPLE: '多选题',
  JUDGE: '判断题',
};

export const ANSWER_QUESTION_TYPE = {
  SINGLE: '单选题',
  MULTIPLE: '多选题',
  JUDGE: '判断题',
};

