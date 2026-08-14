/**
 * @description 隐患内部报告----路由文件配置信息
 * @author renYangLong
 * @date 2025-4-27
 * @update 2025-4-27
 */

import type { RouteRecordRaw } from 'vue-router';

const HazardReportLayout = () => import('@/layouts/HazardReportLayout.vue');
// const CapitalPoolPage = () => import('@/views/HazardReport/prizePool/prizePool.vue');
const ReportReviewPage = () => import('@/views/HazardReport/reportReview/reportReview.vue');
const RewardsPage = () => import('@/views/HazardReport/rewards/rewardsIndex.vue');
const ProblemPage = () => import('@/views/HazardReport/problem/problemIndex.vue');
const HazardListPage = () => import('@/views/HazardReport/hazardList/HazardList.vue');
// const ruleConfigPage = () => import('@/views/HazardReport/ruleConfig/ruleConfiguration.vue');

export const hazardReportRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  HIDDENDANGER: { component: HazardReportLayout, path: '/hazardReport' },
  // CAPITAL_POOL: { component: CapitalPoolPage }, // 资金池
  REPORT_REVIEW: { component: ReportReviewPage }, // 举报审核
  REWARDS: { component: RewardsPage }, // 奖励发放
  PROBLEM: { component: ProblemPage }, //问题下发
  HAZARD_LIST: { component: HazardListPage }, //隐患清单
  // RULE_CONFIG: { component: ruleConfigPage }, //规则配置
};

export default hazardReportRouteMap;
