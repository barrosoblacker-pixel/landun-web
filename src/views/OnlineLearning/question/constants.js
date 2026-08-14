export function getBankTab(isCheck, type) {
  let { isSG, isJL, isJS, isJG } = type;
  let BANK_CONFIG = [
    {
      label: '公共题库',
      value: 'COMMON',
      showAction: false,
      show: true,
      id: 1,
    },
    {
      label: '项目题库',
      value: 'PROJECT',
      showAction: isJS,
      show: isCheck,
      id: 3,
    },
    {
      label: '标段题库',
      value: 'SECTION',
      showAction: isSG || isJL || isJS,
      show: isSG || isJL || isJS,
      id: 4,
    },
    {
      label: '单位题库',
      value: 'UNIT',
      showAction: isJG,
      show: isJG,
      id: 5,
    },
    // {
    //   label:'组织题库',
    //   value:'ORGANIZATION'
    // },
    {
      label: '个人题库',
      value: 'PERSONAL',
      showAction: true,
      show: true,
      id: 2,
    },
  ];
  return BANK_CONFIG.filter((item) => item.show);
}
