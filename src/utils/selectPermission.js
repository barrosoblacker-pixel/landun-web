import { usePermissionStore } from '@/store/permissionStore';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import { selectRouterList } from './selectPermissionEnums';
import { watch } from 'vue';
/**
 *命名规则 system: total  UrbanArea
 *  total 自定义为自己模块的名字 比如模块是  总体风险评估页面，需要加市区的下拉选择那就是 system:total:UrbanArea的写法
 *  省市区：UrbanArea
 *  监管机构Supervision
 *  项目：Project
 *  标段：Section
 * selectRouter 是写死的路由，需要显示搜索框的路由，比如总体风险评估页面，需要显示搜索框的路由，
 * 就写在selectRouter里面 取值是路由的name属性  知道的话可搜索这个方法  goUrbanAreaPermissionfunc(to.name);
 */

//判断当前路由在不在写死的权限里面 判断市区的权限
export function goUrbanAreaPermissionfunc(selectObj) {
  const { permissions } = storeToRefs(usePermissionStore());
  const sectionStore = useSectionStore();
  const { urbanArea, supervision, project, section, anyFilterEnabled } = storeToRefs(sectionStore);

  // 如果权限已加载，立即执行
  if (permissions.value?.length > 0) {
    if (selectObj != null) {
      updateFilterStates(selectObj);
    } else {
      project.value = false;
      section.value = false;
      supervision.value = false;
      urbanArea.value = false;
      anyFilterEnabled.value = false;
    }
  } else {
    // 如果权限未加载，创建一个一次性的 watcher
    const stopWatcher = watch(
      permissions,
      (newPermissions) => {
        if (newPermissions) {
          if (selectObj != null) {
            updateFilterStates(selectObj);
          } else {
            project.value = false;
            section.value = false;
            supervision.value = false;
            urbanArea.value = false;
            anyFilterEnabled.value = false;
          }

          stopWatcher(); // 执行一次后停止监听
        }
      },
      { immediate: false } // 不需要立即执行，因为已经检查过当前值
    );
  }
  function updateFilterStates(selectObj) {
    const userPermissions = permissions.value || [];
    if (selectObj) {
      // 控制市区的显示
      urbanArea.value = selectRouterList[selectObj.routeName] && userPermissions.some((permission) => permission === selectObj.urbanAreaPermission);

      // 控制机构的显示
      supervision.value =
        selectRouterList[selectObj.routeName] && userPermissions.some((permission) => permission === selectObj.supervisionPermission);
      // 控制项目的显示
      project.value = selectRouterList[selectObj.routeName] && userPermissions.some((permission) => permission === selectObj.projectPermission);
      // 控制标段的显示
      section.value = selectRouterList[selectObj.routeName] && userPermissions.some((permission) => permission === selectObj.sectionPermission);
      // 新增：计算是否有任何一个筛选器启用
      anyFilterEnabled.value = urbanArea.value || supervision.value || project.value || section.value;
    } else {
      project.value = false;
      section.value = false;
      supervision.value = false;
      urbanArea.value = false;
      anyFilterEnabled.value = false;
    }
  }
}
