import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 智能体----路由文件配置信息
 *
 */
const chatLayout = () => import('@/layouts/chat/index.vue');
const chatDefault = () => import('@/views/chat/index.vue'); //路由出口布局
const chatHazardIdent = () => import('@/views/chat/layouts/chatImage/index.vue'); //隐患识别页面

export const operationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  AGENT: { component: chatLayout },
  CHATA: { component: chatDefault },
  HAZARDIDENT: { component: chatHazardIdent },
};
/**
 * 隐患识别
 * 菜单编号: HAZARDIDENT
 * 路由地址: /hazardIdent
 * 权限字符: system:hazardIdent
 *
 * 隐患识别聊天
 * HAZARDIDENTCHAT
 * system:hazardIdent:chat
 */

export default operationRouteMap;
