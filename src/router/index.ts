import { createRouter, createWebHistory, type RouteComponent, type RouteRecordRaw } from 'vue-router';
import { storeToRefs } from 'pinia';

import { contextPath } from '@/constants/app';
import { usePermissionStore } from '@/store/permissionStore';
import { useSetupRoutesAndPermission } from '@/composables/useSetupRoutesAndPermission';
import { useUserStore } from '@/store/userStore';
import { setupRoutes, defineRouteMap } from '@/utils/route';
import { goUrbanAreaPermissionfunc } from '@/utils/selectPermission';
import { selectRouterList } from '@/utils/selectPermissionEnums';
const NotFoundPage = () => import('@/views/NotFoundPage.vue');
const AuthLayout = () => import('@/layouts/AuthLayout.vue');
const ProjectWorkLayout = () => import('@/layouts/ProjectWorkLayout.vue');
const LoginPage = () => import('@/views/auth/LoginPage/LoginPage.vue');
const RegisterPage = () => import('@/views/auth/RegisterPage.vue');
const ResetPassPage = () => import('@/views/auth/ResetPassPage.vue');
const AiHomePage = () => import('@/views/ApiPlatform/aiHomePage.vue');

import zhijiFavicon from '@/assets/svg/chat/zhiji.ico';

const routeModules = Object.values(
  import.meta.glob<{ default: Record<string, { component: RouteComponent; path?: string }> }>('@/router/modules/*.ts', { eager: true })
).reduce<Record<string, { component: RouteComponent; path?: string }>>((acc, module) => ({ ...acc, ...module.default }), {});

export const routesConfig = defineRouteMap(routeModules);

function isAppWebViewRoute(query: Record<string, unknown>) {
  const sourceType = String(query.sourceType || '').trim();
  return sourceType === 'App' || sourceType === 'App_harmony' || window.sessionStorage?.getItem('isZhiJiH5') === 'true';
}

function canRedirectToNativeApp(query: Record<string, unknown>) {
  const sourceType = String(query.sourceType || '').trim();
  return (
    sourceType === 'App' ||
    sourceType === 'App_harmony' ||
    typeof (window as Window & { plus?: unknown }).plus !== 'undefined' ||
    /Html5Plus|DCloud|uni-app/i.test(window.navigator?.userAgent || '')
  );
}

function redirectAppWebViewLogin() {
  useUserStore().clearLoginState();
  usePermissionStore().clearPermissions();
  window.location.href = 'zhijiapp://ai-platform/login-expired?reason=no-token';
}

function redirectAppWebViewHome() {
  window.location.href = 'zhijiapp://ai-platform/go-home?reason=web-route';
}

function isNotFoundRoute(to: { matched: Array<{ path: string }> }) {
  return to.matched.some((route) => route.path === '/:catchAll(.*)*');
}

const homeRoutes: RouteRecordRaw[] = [
  {
    name: 'homeIndex',
    path: '/',
    component: () => import('@/views/Home/HomePage.vue'),
  },
  {
    name: 'AI_HOME_PAGE',
    path: '/aiHomePage',
    component: AiHomePage,
    beforeEnter: (to) => {
      return isAppWebViewRoute(to.query) ? true : { name: 'homeIndex' };
    },
  },
  // 公共首页-法律法规
  {
    name: 'lawsAndRegulationsDetails',
    path: '/lawsAndRegulationsDetails',
    component: () => import('@/views/Home/components/PublicInfo/LawsAndRegulationsDetail.vue'),
    meta: {
      title: '法律法规',
    },
  },
  // 公共首页-项目动态
  {
    name: 'industryNewsDetails',
    path: '/industryNewsDetails',
    component: () => import('@/views/Home/components/PublicInfo/IndustryNewsDetail.vue'),
    meta: {
      title: '项目动态',
    },
  },
  // 公共首页-标准规范
  {
    name: 'standardSpecificationDetails',
    path: '/standardSpecificationDetails',
    component: () => import('@/views/Home/components/PublicInfo/StandardSpecificationDetail.vue'),
    meta: {
      title: '标准规范',
    },
  },
  // 公共首页-教育视频
  {
    name: 'homeEducationVideos',
    path: '/homeEducationVideos',
    component: () => import('@/views/Home/components/PublicInfo/EducationVideosDetail.vue'),
    meta: {
      title: '教育视频',
    },
  },
  {
    name: 'personalInfo',
    path: '/personalInfo',
    component: () => import('@/views/Home/PersonalInfo.vue'),
  },
  {
    name: 'projectApplication',
    path: '/projectApplication',
    component: () => import('@/views/Home/ProjectAccess.vue'),
  },
  {
    name: 'projectWorkStandalone',
    path: '/projectWork',
    component: ProjectWorkLayout,
    redirect: { name: 'projectWorkStandaloneView' },
    children: [
      {
        name: 'projectWorkStandaloneView',
        path: 'projectWork/view',
        component: () => import('@/views/SystemByCenter/ProjectInfo/ProjectBaseInfo.vue'),
        meta: {
          title: '项目工作台',
        },
      },
    ],
  },
  // 设备档案
  {
    name: 'deviceArchives',
    path: '/deviceArchives',
    component: () => import('@/views/SystemByCenter/ManMachineManage/ShipMachineryEquipment/deviceArchives.vue'),
    meta: {
      title: '设备档案',
    },
  },
  {
    name: 'personnelFile',
    path: '/personnelFile',
    component: () => import('@/views/SystemByCenter/ManMachineManage/component/PersonnelFile/newPersonnelFile.vue'),
    // component: () => import('@/views/SystemByCenter/ManMachineManage/component/PersonnelFile/PersonnelFile.vue'),
    meta: {
      title: '人员档案',
    },
  },
  // 自主学习详情播放页面
  {
    name: 'autonomyStudy',
    path: '/autonomyStudy',
    component: () => import('@/views/OnlineLearning/autoStudy/studyData/components/autonomyStudy.vue'),
    meta: {
      title: '自主学习',
    },
  },
  // docx预览
  {
    name: 'docxPreview',
    path: '/docxPreview',
    component: () => import('../components/biz/docxPreview.vue'),
    meta: {
      title: '预览',
    },
  },

  // 编制
  {
    name: 'planPreparation',
    path: '/planPreparation',
    component: () => import('../components/biz/planPreparation/PlanPreparationPage.vue'),
    meta: {
      title: '编制',
    },
  },
  // 模板管理-配置
  {
    name: 'templateEditor',
    path: '/templateEditor',
    component: () => import('@/views/TemplateManage/templateEditorPage.vue'),
    meta: {
      title: '模板配置',
    },
  },
  // 全局搜索页
  {
    name: 'publicSearch',
    path: '/publicSearch',
    component: () => import('@/views/PublicSearch/PublicSearchPage.vue'),
  },
  {
    name: 'dataFilling',
    path: '/dataFilling',
    component: () => import('@/views/statisticalReport/components/DataFilling.vue'),
    meta: {
      title: '数据填报',
    },
  },
  // excel预览
  {
    name: 'excelPreview',
    path: '/excelPreview',
    component: () => import('../components/document/excel-preview.vue'),
    meta: {
      title: '预览',
    },
  },
  {
    name: 'helpCenter',
    path: '/helpCenter',
    component: () => import('../views/helpCenter/HelpCenterPage.vue'),
    meta: {
      title: '帮助中心',
    },
  },
];

const authRoutes: RouteRecordRaw[] = [
  {
    name: 'auth',
    path: '/auth',
    component: AuthLayout,
    children: [
      {
        name: 'auth.login',
        path: 'login',
        component: LoginPage,
      },
      {
        name: 'auth.register',
        path: 'register',
        component: RegisterPage,
      },
      {
        name: 'auth.resetPass',
        path: 'resetPass',
        component: ResetPassPage,
      },
    ],
  },
  {
    name: 'peopleInfoH',
    path: '/peopleInfoH',
    component: () => import('@/views/SystemByCenter/ManMachineManage/component/PeopleInfoH5.vue'),
    meta: {
      title: '人员信息',
    },
  },
  {
    name: 'managerUserH',
    path: '/managerUserH',
    component: () => import('@/views/ProductionCenter/ResponsibilitySystem/components/ManagerUserH5.vue'),
    meta: {
      title: '人员信息', //负责人信息
    },
  },
  {
    name: 'personnelEducationH',
    path: '/personnelEducationH',
    component: () => import('@/views/SystemByCenter/ManMachineManage/component/PersonnelEducationH5.vue'),
    meta: {
      title: '岗前教育',
    },
  },
  {
    name: 'deviceH',
    path: '/deviceH',
    component: () => import('@/views/SystemByCenter/ManMachineManage/ShipMachineryEquipment/components/deviceH5.vue'),
    meta: {
      title: '设备信息',
    },
  },
  {
    name: 'landunApp',
    path: '/landunApp',
    component: () => import('@/views/Home/landunApp.vue'),
    meta: {
      title: 'lan_dunApp',
    },
  },
  {
    name: 'reportH5',
    path: '/reportH5',
    component: () => import('@/views/Home/reportH5.vue'),
    meta: {
      title: '隐患上报',
    },
  },
];

const whiteList = [
  'auth',
  'auth.login',
  'auth.register',
  'auth.resetPass',
  'peopleInfoH',
  'managerUserH',
  'personnelEducationH',
  'deviceH',
  'landunApp',
  'reportH5',
];

export const constantRoutes: RouteRecordRaw[] = [
  ...authRoutes,
  ...homeRoutes,

  {
    path: '/:catchAll(.*)*',
    component: NotFoundPage,
    meta: {
      title: '页面不存在！',
    },
  },
];

export const router = createRouter({
  routes: constantRoutes,
  history: createWebHistory(contextPath),
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0, left: 0, behavior: 'smooth' };
    }
  },
});

// const findChildrenPath = (routes: RouteRecordRaw[]) => {
//   if (routes[0]?.children?.length) {
//     return findChildrenPath(routes[0]?.children);
//   } else {
//     return routes?.[0]?.name;
//   }
// };

export const changeFavicon = (src: string) => {
  const link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']") || document.createElement('link');
  link.type = 'image/x-icon';
  link.rel = 'shortcut icon';
  link.href = src;
  document.getElementsByTagName('head')[0].appendChild(link as HTMLLinkElement);
  // console.log('changeFavicon', src);
};

router.beforeEach(async (to, from, next) => {
  const { routesRegistry, isRoutesReady } = storeToRefs(usePermissionStore());
  const permissionStore = usePermissionStore();
  const userStore = useUserStore();
  const { token } = storeToRefs(userStore);

  // 在 token 检查之前 先处理 auth_sync 参数（用于移动端 WebView 打开知几聊天页面）
  // 这样可以避免路由守卫在组件代码之前就跳转到登录页
  let shouldCleanAuthSync = false;
  if (to.query.auth_sync) {
    try {
      const authData = JSON.parse(String(to.query.auth_sync));
      if (authData.token) {
        token.value = authData.token;
      }
      if (authData.userInfo) {
        userStore.userIdentity = authData.userInfo;
      }
      if (authData.accountInfo) {
        userStore.userAccount = authData.accountInfo;
      }
      // 设置 H5 标识
      if (to.query.sourceType) {
        const paramValue = String(to.query.sourceType).trim();
        const isZhiJiH5 = paramValue === 'App' || paramValue === 'App_harmony';
        sessionStorage.setItem('isZhiJiH5', String(isZhiJiH5));
      }
      permissionStore.clearPermissions();
      isRoutesReady.value = false;
      // 标记需要清理 URL 参数
      shouldCleanAuthSync = true;
    } catch (e) {
      console.error('[router] auth_sync 解析失败:', e);
    }
  }

  // 如果有 auth_sync 参数 清理 URL 参数并重定向（避免敏感信息暴露在 URL 中）
  if (shouldCleanAuthSync) {
    const cleanQuery = { ...to.query };
    delete cleanQuery.auth_sync;
    delete cleanQuery.sourceType;
    // 使用 replace 避免产生历史记录
    return next({ ...to, query: cleanQuery, replace: true });
  }

  const shouldUseNativeRedirect = canRedirectToNativeApp(to.query);

  if (shouldUseNativeRedirect && to.name === 'auth.login') {
    redirectAppWebViewLogin();
    return;
  }

  if (shouldUseNativeRedirect && to.name === 'homeIndex') {
    redirectAppWebViewHome();
    return;
  }

  if (selectRouterList[to.name as keyof typeof selectRouterList]) {
    goUrbanAreaPermissionfunc(selectRouterList[to.name as keyof typeof selectRouterList]);
  } else {
    goUrbanAreaPermissionfunc(null);
  }

  // 设置 favicon
  changeFavicon(to.name === 'CHATA' ? zhijiFavicon : '/favicon.ico');
  // changeFavicon('/favicon.ico');

  if (token.value) {
    if (!routesRegistry.value) {
      await useSetupRoutesAndPermission();
      // permissionStatus.value = false;
    }

    if (isRoutesReady.value) {
      if (shouldUseNativeRedirect && isNotFoundRoute(to)) {
        redirectAppWebViewHome();
        return;
      }
      // if (isRoutesReady.value && !permissionStatus.value) {
      // const deepestName = findChildrenPath(to.matched);
      // permissionStatus.value = true;
      // // 如果 deepestName 存在并且和 to.name 不同，说明可能是个叶子节点
      // if (deepestName && deepestName !== to.name) {
      //   next({ name: String(deepestName) });
      //   return;
      // }

      next(); // 正常放行
    } else {
      setupRoutes(routesRegistry.value!);
      isRoutesReady.value = true;

      next({
        path: to.path,
        query: to.query,
        hash: to.hash,
        replace: true,
      });
    }
  } else {
    if (shouldUseNativeRedirect) {
      redirectAppWebViewLogin();
      return;
    }
    userStore.clearLoginState();
    usePermissionStore().clearPermissions();

    if (whiteList.includes(to.name as string)) {
      next();
    } else {
      next({ name: 'auth.login', query: { redirect: from.path } });
    }
  }
});
