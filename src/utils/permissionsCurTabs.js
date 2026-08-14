import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
const permissionStore = usePermissionStore();
// 根据权限判断当前的tabList 返回有权限的tab TABS是传进来的tab集合
/*
 * TABS 是一个数组 每个元素是一个对象 每个对象有label value permission
  {
    label: '管理人员花名册', // 标签
    value: 1, 
    permission: 'managerUserTab_Show',  // 权限
  },
 * */
export function getCurTabs(TABS) {
  const { permissions } = storeToRefs(permissionStore);
  let res = TABS.filter((item) => permissions.value?.includes(item.permission));
  return res;
}
