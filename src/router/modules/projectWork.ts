/**
 * @description 项目工作台----路由文件配置信息
 */
import type { RouteRecordRaw } from 'vue-router';

const ProjectWorkLayout = () => import('@/layouts/ProjectWorkLayout.vue');
const ProjectBaseInfo = () => import('@/views/SystemByCenter/ProjectInfo/ProjectBaseInfo.vue');
const SectionInfo = () => import('@/views/SystemByCenter/ProjectInfo/SectionInfo.vue');

export const projectWorkRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  PROJECTWORK: { component: ProjectWorkLayout, path: '/projectWork', redirect: { name: 'PROJECTWORKVIEW' } },
  projectWork: { component: ProjectWorkLayout, path: '/projectWork', redirect: { name: 'projectWorkView' } },
  PROJECTWORKVIEW: { component: ProjectBaseInfo, path: 'projectWork/view' },
  projectWorkView: { component: ProjectBaseInfo, path: 'projectWork/view' },
  PROJECT_WORK_VIEW: { component: ProjectBaseInfo, path: 'projectWork/view' },
  PROJECTBASEINFO: { component: ProjectBaseInfo, path: 'projectWork/view' },
  SECTIONINFO: { component: SectionInfo },
};

export default projectWorkRouteMap;
