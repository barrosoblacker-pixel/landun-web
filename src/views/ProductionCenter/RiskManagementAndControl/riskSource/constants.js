//上报状态
export let REPORT_STATUS = [
    {
      label: '待上报',
      value: 'REPORT_WAIT',
      elTagType: 'waiting',
      type: 'waiting',
    },
    {
      label: '上报中',
      value: 'REPORT_REPORTING',
      elTagType: 'success',
      type: 'success',
    },
    {
      label: '已上报',
      value: 'REPORT_REPORTED',
      elTagType: 'success',
      type: 'success',
    },
  ];
  // 风险等级
  export let RISK_LEVEL = [
    {
      label: '重大安全风险',
      value: 'IMPORTANT',
      bgColor:'#ff4a4a'
    },
    {
      label: '较大安全风险',
      value: 'MORE',
      bgColor:'#ff8c4e'
    },
    {
      label: '一般安全风险',
      value: 'COMMON',
      bgColor:'#ffd64b'
    },
    {
      label: '低安全风险',
      value: 'LOW',
      bgColor:'#2596ff'
    },
  ]
  export function getLevelInfo(level) {
    let res = RISK_LEVEL.find(i=>level==i.value)
    return res||{}
}
