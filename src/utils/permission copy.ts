import { type App } from 'vue';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';

export function setupPermissionDirective(app: App) {
  app.directive('permission', {
    mounted(el, binding) {
      // 添加空值检查和默认值处理
      const { permissions } = storeToRefs(usePermissionStore());
      const permissionList = permissions.value || [];
      // 增加数组类型校验
      if (!Array.isArray(permissionList) || !permissionList.includes(binding.value)) {
        el.parentNode?.removeChild(el);
      }
    },
    updated(el, binding) {
      const { permissions } = storeToRefs(usePermissionStore());
      const permissionList = permissions.value || [];

      if (!Array.isArray(permissionList) || !permissionList.includes(binding.value)) {
        el.parentNode?.removeChild(el);
      }
    },
  });
}
