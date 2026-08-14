import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 蓝盾币管理----路由文件配置信息
 * @author renYangLong
 * @date 2026-6-2
 * @update 2026-6-2
 */
const CurrencyManagementLayout = () => import('@/layouts/currencyManagementLayout.vue');
const currencyPrizePoolPage = () => import('@/views/currencyManagement/prizePool/currencyPrizePoolPage.vue'); // 资金池
const RewardDetailsPage = () => import('@/views/currencyManagement/rewardDetails/rewardDetailsPage.vue'); // 奖励明细
const RulesSettingsPage = () => import('@/views/currencyManagement/RulesSettings/ruleSettings.vue'); // 规则设置
const NewTransactionRecord = () => import('@/views/currencyManagement/Record/newTransactionRecord.vue'); // 交易记录

export const currencyManagementRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  CURRENCYMANAGEMENT: { component: CurrencyManagementLayout, path: '/currencyManagement' },
  CURRENCYPRIZEPOOL: { component: currencyPrizePoolPage }, // 资金池
  CURRENCYREWARDDETAILS: { component: RewardDetailsPage }, // 奖励明细
  NEWTRANSACTIONRECORD: { component: NewTransactionRecord }, // 交易记录
  CURRENCYRULESSETTINGS: { component: RulesSettingsPage }, // 规则设置
};

export default currencyManagementRouteMap;
