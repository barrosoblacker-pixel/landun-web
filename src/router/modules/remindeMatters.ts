/**
 * @description 提醒事项----路由文件配置信息
 */
import type { RouteRecordRaw } from 'vue-router';
const ReminderLayout = () => import('@/layouts/ReminderLayout.vue');
const ReminderConfig = () => import('@/views/reminder/ReminderConfigPage.vue'); //提醒事项配置

export const reminderRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  REMINDER: { component: ReminderLayout, path: '/reminder', redirect: { name: 'REMINDER_CONFIG' } },
  REMINDER_CONFIG: { component: ReminderConfig },
};

export default reminderRouteMap;
