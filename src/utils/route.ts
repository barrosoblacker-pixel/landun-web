import { type RouteRecordRaw } from 'vue-router';
import { storeToRefs } from 'pinia';

import type { NavMenuMenu, NavMenuMenuItem } from '@/components/base/NavMenu/types';
import { usePermissionStore } from '@/store/permissionStore';
import type { MenuItem } from '@/data/menu';
import { router, routesConfig } from '@/router';
import { h } from 'vue';
import SvgIcon from '@/components/base/SvgIcon.vue';
import { MenuType } from '@/enums/menu';

export function registerComponents(routes: RouteRecordRaw[]): RouteRecordRaw[] {
  return routes.map((route) => {
    const newRoute = { ...route };

    if (route.name) {
      const matched = routesConfig.get(route.name as string);
      if (matched) {
        newRoute.component = matched.component;
      }
    }

    if (route.children && route.children.length > 0) {
      newRoute.children = registerComponents(route.children);
    }

    return newRoute;
  });
}

// // 定义一个新的接口，继承自 RouteRecordRaw 并添加额外的字段
// interface ExtendedRouteRecordRaw extends RouteRecordRaw {
//   // 假设你想添加两个新的字段：metaIcon 和 requiresAuth
//   metaIcon?: string;
//   requiresAuth?: boolean;
// }
type AppRouteConfig = RouteRecordRaw & {
  orderNum: number;
};

export function menuTreeToRoutes(menus: MenuItem[]) {
  const sortMenu = menus.reduce<AppRouteConfig[]>((routes, menu) => {
    const matched = routesConfig.get(menu.menuCode);
    const isApp = menu.menuType === MenuType.APP;
    const route = {
      path: matched?.path || menu.path,
      // redirect: matched?.redirect || isApp ? { name: menu.children?.[0].menuCode } : undefined,
      // 这样判断会定位到菜单的第一个子菜单
      redirect: matched?.redirect || isApp ? { name: menu.children?.[0].children?.[0]?.menuCode ?? menu.children?.[0]?.menuCode } : undefined,
      name: menu.menuCode,
      orderNum: menu.orderNum,
      meta: {
        title: menu.menuName,
        icon: menu.icon,
        cache: menu.cache,
        frame: menu.frame,
        menuId: menu.menuId,
        selected: menu.selected,
        status: menu.status,
        visible: menu.visible,
      },
    } as unknown as AppRouteConfig;

    if (menu.children && menu.children.length > 0) {
      route.children = menuTreeToRoutes(menu.children);
    }

    routes.push(route);

    return routes.sort((a, b) => a.orderNum - b.orderNum);
  }, [] as AppRouteConfig[]);
  return sortMenu;
}

function getFullPath(route: RouteRecordRaw, parentPath = ''): string {
  const path = route.path.startsWith('/') ? route.path : `/${route.path}`;
  const fullPath = parentPath ? `${parentPath}${path}` : path;
  return fullPath.replace(/\/+$/, '');
}

function buildMenu(route: RouteRecordRaw, basePath = ''): NavMenuMenuItem {
  const fullPath = getFullPath(route, basePath);
  const children = route.children?.filter((r) => r.meta?.visible !== false) || [];

  return {
    label: route.meta?.title?.toString() || '',
    path: fullPath,
    icon: h(SvgIcon, { icon: route.meta?.icon as string }),
    ...(children.length > 0
      ? {
          children: children.map((child) => buildMenu(child, fullPath)),
          leaf: false,
        }
      : { leaf: true }),
  };
}

export function routesToMenus(menuCode?: string): NavMenuMenu {
  const { dynamicRoutes } = storeToRefs(usePermissionStore());

  if (menuCode) {
    const matchedRoute = dynamicRoutes.value?.find((route) => route.name === menuCode);
    if (!matchedRoute) return [];

    return (
      (matchedRoute.children?.filter((route) => route.meta?.visible !== false).map((route) => buildMenu(route, matchedRoute.path)) as NavMenuMenu) ||
      []
    );
  }

  return (
    dynamicRoutes.value?.map((route) => ({
      label: route.meta?.title?.toString() || '',
      path: route.path || '',
      ...(route.children?.length
        ? {
            children: route.children.filter((r) => r.meta?.visible !== false).map((child) => buildMenu(child, route.path)),
            leaf: false,
          }
        : { leaf: true }),
    })) || []
  );
}

export function setupRoutes(routes: RouteRecordRaw[]) {
  const addRoutes = (routes: RouteRecordRaw[], parentName?: string) => {
    routes.forEach((route) => {
      if (parentName) {
        router.addRoute(parentName, route);
      } else {
        router.addRoute(route);
      }

      if (route.children) {
        addRoutes(route.children, route.name as string);
      }
    });
  };

  addRoutes(routes);
}

export function defineRouteMap(input: Record<string, Partial<RouteRecordRaw>>) {
  const map = new Map<string, Partial<RouteRecordRaw>>();
  Object.entries(input).forEach(([key, value]) => {
    map.set(key, value);
  });

  return map;
}
