import { registerComponents } from '@/utils/route';
import { defineStore } from 'pinia';
import type { Union } from 'ts-toolbelt';
import { computed, ref } from 'vue';
import type { RouteRecordRaw } from 'vue-router';

export const usePermissionStore = defineStore(
  'permission',
  () => {
    const permissions = ref<Union.Nullable<string[]>>([]);

    const dynamicRoutes = ref<Union.Nullable<RouteRecordRaw[]>>(null);
    const isRoutesReady = ref(false);
    const permissionStatus = ref(false);
    const routesRegistry = computed(() => (dynamicRoutes.value ? registerComponents(dynamicRoutes.value) : null));

    function clearPermissions() {
      permissions.value = [];
      dynamicRoutes.value = null;
    }

    return {
      permissions,
      dynamicRoutes,
      routesRegistry,
      clearPermissions,
      permissionStatus,
      isRoutesReady,
    };
  },
  {
    persist: {
      pick: ['permissions', 'dynamicRoutes'],
    },
  }
);
