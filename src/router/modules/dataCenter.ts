import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 数据中台----路由文件配置信息
 * @author renYangLong
 * @date 2025-7-1
 * @update 2025-7-1
 */
const dataCenterLayout = () => import('@/layouts/DataCenterLayout.vue');
const EventManagementCenterPage = () => import('@/views/DataCenter/eventManagement/eventManagementPage.vue');
const OnlineQuizCenterPage = () => import('@/views/DataCenter/onlineQuizCenter/onlineQuizCenterPage.vue');
const QuestionCenterPage = () => import('@/views/DataCenter/question/questionPage.vue');
const CheckQuestionBank = () => import('@/views/DataCenter/checkQuestionBank/checkQuestionBankPages.vue'); //检查问题库
const TripartiteinspectionPage = () => import('@/views/DataCenter/tripartiteinspection/TripartiteinspectionPage.vue'); //第三方检查

export const dataCenterRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  ONLINECENTER: { component: dataCenterLayout, path: '/dataCenter' },
  ACTIVITY_RECORD: { component: EventManagementCenterPage },
  ONLINE_QUIZ_RECORD: { component: OnlineQuizCenterPage },
  QUESTION_RECOED: { component: QuestionCenterPage },
  CHECKQUESTIONBANK: { component: CheckQuestionBank },
  TRIPARTITEINSPECTION: { component: TripartiteinspectionPage },
};

export default dataCenterRouteMap;
