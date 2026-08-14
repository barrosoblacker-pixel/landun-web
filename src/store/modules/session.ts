import type {
  ChatSessionVo,
  CreateSessionDTO,
  // GetSessionListParams,
} from '@/api/session/types';
import { ElMessage } from 'element-plus';
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import {
  // create_session_title,
  // delete_session,
  // get_session_list,
  getConversationList,
  createConversation,
  rmConversation,
} from '@/api';
// import { useUserStore } from './user';
import { useUserStore } from '@/store/userStore';
import { v4 as uuidv4 } from 'uuid';

export type ProcessedSession = ChatSessionVo & {
  title: string;
  conversationId: string;
  dialogId: string;
  group: string;
};

export const useSessionStore = defineStore('session', () => {
  const router = useRouter();
  const route = useRoute();
  const userStore = useUserStore();

  // 当前选中的会话信息
  const currentSession = ref<ProcessedSession | null>(null);
  // 设置当前会话
  const setCurrentSession = (session: ProcessedSession | null) => {
    currentSession.value = session;
  };

  // 会话列表核心状态
  const sessionList = ref<ProcessedSession[]>([]); // 会话数据列表
  const currentPage = ref(1); // 当前页码（从1开始）
  const pageSize = ref(25); // 每页显示数量
  const hasMore = ref(true); // 是否还有更多数据
  const isLoading = ref(false); // 全局加载状态（初始加载/刷新）
  const isLoadingMore = ref(false); // 加载更多状态（区分初始加载）

  // 创建新对话（按钮点击）
  const createSessionBtn = async () => {
    try {
      // 清空当前选中会话信息
      setCurrentSession(null);
      const agentChatId = route.query?.agentChatId as string;
      // 注：dialogId 在打新对话页 其实不需要
      // const dialogId = route.query?.dialogId as string;
      // router.replace({ name: 'CHATA', query: { agentChatId, dialogId } });
      router.replace({ name: 'CHATA', query: { agentChatId } });
    } catch (error) {
      console.error('createSessionBtn错误:', error);
    }
  };

  /**
   * 直接创建 隐患识别 聊天页面
   */
  const createHazardIdentSession = async () => {
    const agentChatId = (route.query?.agentChatId as string) || '';
    const conversationId = uuidv4().replace(/-/g, '');
    const content = '您好！我是隐患识别助手，您可以上传包含现场作业环境、设备设施等的照片，或者直接输入文字描述，我会为您识别并分析其中的安全隐患。';

    try {
      const resobj = await createConversation({
        mode: 'classify',
        dialog_id: agentChatId,
        name: 'New Chat', // 默认名称
        is_new: true,
        conversation_id: conversationId,
        message: {
          role: 'assistant',
          content,
          conversationId: conversationId,
        },
      });

      // 1. 安全解析返回数据
      let res: Record<string, unknown> = {};
      try {
        if (resobj && resobj.data) {
          if (typeof resobj.data === 'string') {
            res = JSON.parse(resobj.data as string);
          } else {
            res = resobj.data as Record<string, unknown>;
          }
        }
      } catch (e) {
        console.warn('解析 createConversation 返回数据失败:', e);
      }

      // 2. 确定最终 ID
      const id = String(res?.id || conversationId);

      // 3. 更新侧边栏列表
      const tempSession: ProcessedSession = {
        id,
        sessionTitle: 'New Chat',
        title: 'New Chat',
        conversationId: id,
        dialogId: agentChatId,
        group: '历史会话',
      };

      // 如果当前列表里还没有，则插入头部
      if (!sessionList.value.some((s) => s.id === id)) {
        sessionList.value.unshift(tempSession);
      }
      setCurrentSession(tempSession);

      // 4. 立即跳转，提升用户感知
      router.replace({
        name: 'HAZARDIDENT',
        query: {
          id,
          agentChatId,
          conversationId: id,
          dialogId: agentChatId,
        },
      });

      // 5. 后台静默刷新列表（传入 classify 模式确保匹配正确）
      requestSessionList(1, true, 'classify');
    } catch (error) {
      console.error('createHazardIdentSession 错误:', error);
      ElMessage.error('创建隐患识别会话失败');
    }
  };

  // 获取会话列表（核心分页方法）
  const requestSessionList = async (page: number = currentPage.value, force: boolean = false, modeParam?: string) => {
    // 如果没有token就直接清空
    if (!userStore.token) {
      sessionList.value = [];
      return;
    }
    // 强制刷新时才清空，或者第一页刷新时清空，避免加载更多时列表闪烁
    if (page === 1 && force) {
      sessionList.value = [];
    }

    if (!force && ((page > 1 && !hasMore.value) || isLoading.value || isLoadingMore.value)) return;

    isLoading.value = page === 1; // 第一页时标记为全局加载
    isLoadingMore.value = page > 1; // 非第一页时标记为加载更多

    try {
      const mode = modeParam || (route.name === 'HAZARDIDENT' ? 'classify' : 'ragflow');
      const resArr = await getConversationList({ dialog_id: (route.query?.agentChatId as string) || '', mode });

      // 预处理会话分组 并添加前缀图标
      // const res = processSessions(resArr.data.rows || []);
      const res = processSessions((resArr.data as unknown as ChatSessionVo[]) || []);

      const allSessions = new Map(sessionList.value.map((item) => [item.id, item])); // 现有所有数据
      res.forEach((item) => allSessions.set(item.id, { ...item })); // 更新/添加数据

      // 按服务端排序重建列表（假设分页数据是按时间倒序，第一页是最新，后续页依次递减）
      // 此处需根据接口返回的排序规则调整，假设每页数据是递增的（第一页最新，第二页次新，第三页 oldest）
      if (page === 1) {
        // 第一页是最新数据，应排在列表前面
        sessionList.value = [
          ...res, // 新的第一页数据（最新）
          ...Array.from(allSessions.values()).filter((item) => !res.some((r) => r.id === item.id)), // 保留未被第一页覆盖的旧数据
        ];
      } else {
        // 非第一页数据是更旧的数据，追加到列表末尾
        sessionList.value = [
          ...sessionList.value.filter((item) => !res.some((r) => r.id === item.id)), // 保留现有数据（除了被当前页更新的）
          ...res, // 追加当前页的新数据（更旧的）
        ];
      }

      // 判断是否还有更多数据（当前页数据量 < pageSize 则无更多）
      if (!force) hasMore.value = (res?.length || 0) === pageSize.value;
      if (!force) currentPage.value = page; // 仅非强制刷新时更新页码
    } catch (error) {
      console.error('requestSessionList错误:', error);
    } finally {
      isLoading.value = false;
      isLoadingMore.value = false;
      // 会话列表更新后，自动匹配当前会话
      matchCurrentSession();
    }
  };

  // 发送消息后创建新会话
  const createSessionList = async (data: Omit<CreateSessionDTO, 'id'>) => {
    try {
      let res: Record<string, unknown> & { id?: string; data?: unknown } = {};
      const mode = route.name === 'HAZARDIDENT' ? 'classify' : 'ragflow';
      const agentChatId = (route.query?.agentChatId as string) || '';

      if (!route.query?.id) {
        const dataAny = data as unknown as Record<string, unknown>;
        const resobj = await createConversation({
          mode,
          dialog_id: agentChatId,
          name: dataAny.content as string,
          is_new: true,
          conversation_id: String(dataAny.dialogId || ''),
          message: {
            role: 'assistant',
            content: dataAny.content as string,
            conversationId: String(dataAny.dialogId || ''),
          },
        });

        if (resobj && resobj.data) {
          if (typeof resobj.data === 'string') {
            res = JSON.parse(resobj.data as string);
          } else {
            res = resobj.data as Record<string, unknown>;
          }
        }
        res.data = res.id;

        // 更新
        const id = String(res.id || dataAny.dialogId || '');
        const tempSession: ProcessedSession = {
          id,
          sessionTitle: dataAny.content as string,
          title: dataAny.content as string,
          conversationId: id,
          dialogId: agentChatId,
          group: '历史会话',
        };

        if (!sessionList.value.some((s) => s.id === id)) {
          sessionList.value.unshift(tempSession);
        }
        setCurrentSession(tempSession);

        // 立即跳转
        router.replace({
          name: 'AGENT',
          query: {
            id,
            agentChatId,
            conversationId: id,
            dialogId: (route.query?.dialogId || route.query?.agentChatId || '') as string,
            isSelectThinking: String(data.isSelectThinking ?? ''),
            files: data.files,
          },
        });
      }

      // 后台刷新
      requestSessionList(1, true, mode);
    } catch (error) {
      console.error('createSessionList错误:', error);
    }
  };

  // 加载更多会话（供组件调用）
  const loadMoreSessions = async () => {
    if (hasMore.value) await requestSessionList(currentPage.value + 1);
  };

  // 删除会话（供组件调用）
  const deleteSessions = async (id: string) => {
    try {
      const mode = route.name === 'HAZARDIDENT' ? 'classify' : 'ragflow';
      // await delete_session(id);
      const targetSession = sessionList.value.find((s) => s.id === id);
      const dialog_id = targetSession?.dialogId || ((route.query?.dialogId || route.query?.agentChatId || '') as string);
      const res = await rmConversation({
        dialog_id,
        conversation_ids: [id],
        mode,
      });
      if (res.code !== 0) {
        ElMessage.error('删除会话错误');
      }
      // console.log('rmConversation res ===>', res);
      // 1. 先找到被修改会话在 sessionList 中的索引（假设 sessionList 是按服务端排序的完整列表）
      const targetIndex = sessionList.value.findIndex((session) => session.id === id);
      // 2. 计算该会话所在的页码（页大小固定为 pageSize.value）
      const targetPage =
        targetIndex >= 0
          ? Math.floor(targetIndex / pageSize.value) + 1 // 索引从0开始，页码从1开始
          : 1; // 未找到时默认刷新第一页（可能因排序变化导致位置改变）
      // 3. 刷新目标页数据
      await requestSessionList(targetPage, true);
    } catch (error) {
      console.error('删除会话错误:', error);
    }
  };

  // 匹配当前会话（根据路由id）
  const matchCurrentSession = () => {
    const sessionId = route.query?.id;
    if (sessionId && typeof sessionId === 'string') {
      const matchedSession = sessionList.value.find((item) => item.id === sessionId);
      if (matchedSession) {
        setCurrentSession(matchedSession);
      } else if (sessionList.value.length > 0) {
        // 如果找不到匹配会话，但列表有数据，设置第一个为当前会话
        // setCurrentSession(sessionList.value[0]);
      } else {
        // 列表为空，清空当前会话
        setCurrentSession(null);
      }
    } else if (sessionList.value.length > 0) {
      // 没有路由id，但列表有数据，设置第一个为当前会话
      // setCurrentSession(sessionList.value[0]);
    } else {
      // 没有路由id且列表为空，清空当前会话
      setCurrentSession(null);
    }
  };

  // 在获取会话列表后添加预处理逻辑（适配 /v1/conversation/list 返回结构）
  function processSessions(sessions: ChatSessionVo[]): ProcessedSession[] {
    return sessions.map((session) => {
      // 新接口字段：id（会话ID）、name（标题）、dialog_id（智能体ID）
      const conversationId = String(session.id ?? '');
      const dialogId = session.dialog_id ?? session.dialogId ?? '';
      const title = session.name ?? session.sessionTitle ?? '';

      return {
        ...session,
        id: conversationId, // 统一使用字符串 ID，供 Conversations 组件 row-key 使用
        title, // 会话标题，供 Aside 显示（label-key="title"）
        conversationId, // 供路由 query 使用：conversationId
        dialogId, // 供路由 query 使用：dialogId
        group: '历史会话', // 分组标题
      };
    });
  }

  return {
    // 当前选中的会话
    currentSession,
    // 设置当前会话
    setCurrentSession,
    // 列表状态
    sessionList,
    currentPage,
    pageSize,
    hasMore,
    isLoading,
    isLoadingMore,
    // 列表方法
    createSessionBtn,
    createSessionList,
    requestSessionList,
    loadMoreSessions,
    deleteSessions,
    matchCurrentSession,
    createHazardIdentSession,
  };
});
