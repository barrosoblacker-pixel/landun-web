export let TABS = [
  {
    label: '管理制度',
    name: 'managementSystem',
    permission: 'system:managementSystem:tab',
  },
  {
    label: '操作规程',
    name: 'OperatingProcedures',
    permission: 'system:OperatingProcedures:tab',
  },
];
export function getCurTabs(permissionsList) {
  let res = TABS.filter((item) => permissionsList.includes(item.permission));
  return res;
}
