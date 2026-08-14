import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 知识库----路由文件配置信息
 * @author lixiaobo
 * @date 2025-11-28
 * @update 2025-11-28
 */
const knowledgeBaseLayout = () => import('@/layouts/KnowledgeBaseLayout.vue');
// const KnowledgeBase = () => import('@/views/KnowledgeBase/base/basePage.vue');
// const AgentConfig = () => import('@/views/KnowledgeBase/agentConfig/agentConfigPage.vue');
const FileManage = () => import('@/views/KnowledgeBase/fileManage/fileManagePage.vue');
const HistoryRecord = () => import('@/views/KnowledgeBase/historyRecord/historyRecordPage.vue');

export const knowledgeBaseRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  KNOWLEDGEBASE: { component: knowledgeBaseLayout, path: '/knowledgeBase' },
  // KNOWLEDG_EBASE: { component: KnowledgeBase }, // 停用
  // AGENT_CONFIG: { component: AgentConfig }, // 停用
  FILE_MANAGE: { component: FileManage },
  HISTORY_RECORD: { component: HistoryRecord },
};

export default knowledgeBaseRouteMap;
