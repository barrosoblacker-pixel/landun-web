/* eslint-disable @typescript-eslint/no-explicit-any */
import { type App, nextTick } from 'vue';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';

// 扩展HTMLElement类型以包含自定义属性
declare global {
  interface HTMLElement {
    _originalParent?: Node | null;
    _unsubscribePermission?: () => void;
  }
}

export function setupPermissionDirective(app: App) {
  app.directive('permission', {
    name: 'permission',
    mounted(el, binding) {
      const permissionStore = usePermissionStore();
      const { permissions } = storeToRefs(permissionStore);

      // 只保存原始父节点（不保存_nextSibling）
      el._originalParent = el.parentNode;

      // 权限检查核心逻辑

      const checkPermission = (currentPermissions: any[]) => {
        const hasPermission = Array.isArray(currentPermissions) && currentPermissions.includes(binding.value);

        if (hasPermission) {
          // 有权限：如果元素已被移除且原始父节点存在，添加到父节点末尾
          if (!el.parentNode && el._originalParent) {
            el._originalParent.appendChild(el); // 改用appendChild添加到末尾
          }
        } else {
          // 无权限：移除元素
          if (el.parentNode) {
            el.parentNode.removeChild(el);
          }
        }
      };

      // 初始检查
      checkPermission(permissions.value || []);

      // 监听权限变化
      const unsubscribe = permissionStore.$subscribe((_, state) => {
        nextTick(() => {
          checkPermission(state.permissions || []);
        });
      });

      el._unsubscribePermission = unsubscribe;
    },

    updated(el, binding) {
      const { permissions } = storeToRefs(usePermissionStore());
      checkPermission(permissions.value || [], el, binding);
    },

    beforeUnmount(el) {
      el._unsubscribePermission?.();
    },
  });

  // 独立的检查函数
  function checkPermission(permissionList: any[], el: HTMLElement, binding: any) {
    const hasPermission = Array.isArray(permissionList) && permissionList.includes(binding.value);

    if (hasPermission) {
      if (!el.parentNode && el._originalParent) {
        el._originalParent.appendChild(el); // 同样使用appendChild
      }
    } else {
      if (el.parentNode) {
        el.parentNode.removeChild(el);
      }
    }
  }
}
