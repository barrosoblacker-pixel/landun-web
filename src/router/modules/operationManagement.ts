/**
 * @description 系统管理后台-运营管理----路由文件配置信息
 */

import type { RouteRecordRaw } from 'vue-router';

const OperationManageLayout = () => import('@/layouts/OperationManageLayout.vue');
// 法律法规
const LawAndRegulations = () => import('@/views/OperationManagement/DataManagement/LawsAndRegulations/LawAndRegulationsPage.vue');
// 项目动态
const IndustryNews = () => import('@/views/OperationManagement/IndustryNews/IndustryNews.vue');
//教育视频
const EducationalVideos = () => import('@/views/OperationManagement/DataManagement/EducationalVideos/EducationalVideos.vue');
//标准规范
const StandardSpecification = () => import('@/views/OperationManagement/DataManagement/StandardSpecification/StandardSpecification.vue');
const SystemAnnouncement = () => import('@/views/OperationManagement/SystemAnnouncement/SystemAnnouncementPage.vue');

const NoticeTemplate = () => import('@/views/NoticeTemplate/NoticeTemplate.vue'); // 通知模板

const UserFeedback = () => import('@/views/OperationManagement/UserFeedback/UserFeedback.vue');
export const userManageRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  OPERATION_MANAGE: { component: OperationManageLayout, path: '/operationManage', redirect: { name: 'DATAMANAGE' } },
  LAWANDREGULATIONS: { component: LawAndRegulations },
  STANDARDSPECIFICATION: { component: StandardSpecification },
  INDUSTRYNEWS: { component: IndustryNews },
  EDUCATIONVIDEOS: { component: EducationalVideos },
  SYSTEM_ANNOUNCEMENT: { component: SystemAnnouncement },
  USER_FEEDBACK: { component: UserFeedback },
  NOTICETEMPLATE: { component: NoticeTemplate },
};

export default userManageRouteMap;
