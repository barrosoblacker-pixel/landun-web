import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 在线学习----路由文件配置信息
 * @author renYangLong
 * @date 2025-7-1
 * @update 2025-7-1
 */
const OnlineLearningLayout = () => import('@/layouts/OnlineLearningLayout.vue');
const EventManagementPage = () => import('@/views/OnlineLearning/eventManagement/eventManagementPage.vue');
const PerAssPage = () => import('@/views/OnlineLearning/perAss/perAssPage.vue');
const OnlineQuizPage = () => import('@/views/OnlineLearning/onlineQuiz/onlineQuizPage.vue');
const QuestionPagePage = () => import('@/views/OnlineLearning/question/questionPage.vue');
const questionConfig = () => import('@/views/OnlineLearning/questionConfig/questionConfigPage.vue'); //规则配置
const autoStudy = () => import('@/views/OnlineLearning/autoStudy/autoStudyPage.vue'); //自主学习
const trainingAssessment = () => import('@/views/OnlineLearning/trainingAssessment/trainingAssessmentPage.vue'); // 培训考核
export const operationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  ONLINE_LEARNING: { component: OnlineLearningLayout, path: '/onlineLearning', redirect: { name: 'EVENT_MANAGEMENT' } },
  EVENT_MANAGEMENT: { component: EventManagementPage }, // 知识竞赛 - 原 活动管理
  PER_ASS: { component: PerAssPage }, // 定期考核
  ONLINE_QUIZ: { component: OnlineQuizPage }, // 在线练习 - 原 在线答题
  QUESTION: { component: QuestionPagePage }, // 题库管理
  QUESTION_CONFIG: { component: questionConfig }, //规则配置
  AUTO_STUDY: { component: autoStudy },
  TRAININGASSESSMENT: { component: trainingAssessment }, // 培训考核
};

/**
 * 数据中中台 - 知识竞赛 eventManagement
 * system:activityCenter:classRank      SYSTEM:ACTIVITYCENTER:CLASSRANK 成绩排名
 * system:activityCenter:participants   SYSTEM:ACTIVITYCENTER:PARTICIPANTS 参赛人员
 *
 *
 * 在线学习 - 知识竞赛 eventManagement
 * system:eventManagement:page    菜单
 * system:activity:add            SYSTEM:ACTIVITY:ADD 新增竞赛 即 活动管理--新增
 * system:activity:put            SYSTEM:ACTIVITY:PUT 时间变更 即 活动管理--变更
 * system:activity:cancel         SYSTEM:ACTIVITY:CANCEL 取消竞赛 即 活动管理--活动取消
 * system:activity:export         SYSTEM:ACTIVITY:EXPORT 成绩导出 即 活动管理--活动导出
 * system:activity:config         SYSTEM:ACTIVITY:CONFIG 活动配置 即 活动管理--活动配置
 * system:activity:classRank      SYSTEM:ACTIVITY:CLASSRANK 成绩排名
 * system:activity:participants   SYSTEM:ACTIVITY:PARTICIPANTS 参赛人员
 * system:activity:edit           SYSTEM:ACTIVITY:EDIT 编辑 即 活动管理--编辑
 * system:activity:view           SYSTEM:ACTIVITY:VIEW 详情 即 活动管理--详情
 * system:activity:delete         SYSTEM:ACTIVITY:DELETE 删除 即 活动管理--删除
 * system:activity:UrbanArea      SYSTEM:ACTIVITY:URBANAREA 省市下拉
 * system:activity:Supervision    SYSTEM:ACTIVITY:SUPERVISION 机构下拉
 * system:activity:Project        SYSTEM:ACTIVITY:PROJECT 项目下拉
 * system:activity:Section        SYSTEM:ACTIVITY:SECTION 标段下拉
 *
 * 在线学习 - 定期考核 perAss
 * system:perAss:page           菜单
 * system:perAss:add            SYSTEM:PERASS:ADD 创建考核
 * system:perAss:cancel         SYSTEM:PERASS:CANCEL 取消考核
 * system:perAss:config         SYSTEM:PERASS:CONFIG 考核配置
 * system:perAss:participants   SYSTEM:PERASS:PARTICIPANTS 考核记录
 * system:perAss:edit           SYSTEM:PERASS:EDIT 编辑
 * system:perAss:view           SYSTEM:PERASS:VIEW 详情
 * system:perAss:delete         SYSTEM:PERASS:DELETE 删除
 * system:perAss:UrbanArea      SYSTEM:PERASS:URBANAREA 省市下拉
 * system:perAss:Supervision    SYSTEM:PERASS:SUPERVISION 机构下拉
 * system:perAss:Project        SYSTEM:PERASS:PROJECT 项目下拉
 * system:perAss:Section        SYSTEM:PERASS:SECTION 标段下拉
 *
 */

export default operationRouteMap;
