import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 资金管理----路由文件配置信息
 */
const FundManagementLayout = () => import('@/layouts/FundManagementLayout.vue');
const FundPool = () => import('@/views/FundManagement/FundPool.vue'); // 资金池
// const TransactionRecord = () => import('@/views/FundManagement/TransactionRecord.vue'); // 交易记录
const TradingAccount = () => import('@/views/FundManagement/TradingAccount.vue'); // 交易账户

export const fundManagementRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  PRIZEPOOL: { component: FundManagementLayout, path: '/fundManagement' },
  FUNDPOOL: { component: FundPool }, // 资金池
  // TRANSCTION_RECORD: { component: TransactionRecord }, // 交易记录
  TRADINGACCOUNT: { component: TradingAccount }, // 交易账户
};

export default fundManagementRouteMap;
