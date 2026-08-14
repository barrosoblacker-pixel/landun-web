export let TABS = [
    {
      label: '教育培训计划',
      value: 1,
      permission:'eduPlanCheck',
    },
    {
      label: '培训记录',
      value: 2,
      permission:'trainingRecordCheck'
    },
    {
      label: '班组教育',
      value: 3,
      permission:'PreEducationCheck'
    },
  ];
  export function getCurTabs(permissions) {
    let res = TABS.filter(item=>permissions.includes(item.permission))
    return res
  }
  export const NoticeStatus = {
    WAIT: { type: 'warning', label: '待通知' },
    NOTIFIED: { type: 'success', label: '已通知' },
    CANCEL: { type: 'danger', label: '已取消' },
  };
  export let SORT = {
    descending: 'DESC', //降序
    ascending: 'ASC', //升序
  }
  // 会议文件类型
  export let meetingFileOpts = {
    ATTENDANCE_SHEET:'会议人员签到表',
    OTHER:'其他',
    BRIEFING_RECORD:'交底记录表',
    MEETING_PHOTO:'会议照片',
    MEETING_MATERIALS:'会议材料',
    BRIEFING_RECORD_PHOTO:'交底现场照片',
    TRAINING_MATERIAL:'培训材料',
    DISCLOSURE_MEETING_PHOTOS:'交底会议照片'
  }
