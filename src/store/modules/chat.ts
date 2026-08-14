import type { ChatMessageVo } from '@/api/chat/types';
import { defineStore, storeToRefs } from 'pinia';
import LogoSvg from '@/assets/icons/zhiji.svg?url';
import { getConversationDeatil } from '@/api';
import { useRoute } from 'vue-router';
// import { useUserStore } from './user';
import { useUserStore } from '@/store/userStore';
import { ref, computed } from 'vue';
import { defile } from '@/utils/jsencrypt';
import { extractThkContentAfter } from '@/utils/chat/extractThkContentAfter';
export { extractThkContentAfter };
export const useChatStore = defineStore('chat', () => {
  const userStore = useUserStore();
  const { userAccount } = storeToRefs(userStore);
  // H5 模式
  const isZhiJiH5 = computed(() => sessionStorage.getItem('isZhiJiH5') === 'true');

  // 用户头像
  const avatar = computed(() => {
    return defile(userAccount.value?.avatar ?? 'https://avatars.githubusercontent.com/u/76239030?v=4');
  });

  // 是否开启深度思考
  const isDeepThinking = ref<boolean>(false);

  const setDeepThinking = (value: boolean) => {
    isDeepThinking.value = value;
  };

  // 会议ID对应-聊天记录 map对象
  const chatMap = ref<Record<string, ChatMessageVo[]>>({});

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const setChatMap = (id: string, data: ChatMessageVo[], chatLog: { message: any[]; reference: any[] }) => {
    chatMap.value[id] = data?.map((item: ChatMessageVo) => {
      const isUser = item.role === 'user';
      const thinkContent = extractThkContent(item.content as string);
      const thinkingItems = buildThinkingItems(item.content as string);
      const reference = buildMessageItemReference({ message: chatLog.message, reference: chatLog.reference }, item);
      return {
        reference,
        ...item,
        key: item.id,
        id: item.id,
        placement: isUser ? 'end' : 'start', // 气泡的位置(左右侧)
        isMarkdown: !isUser, // 是否将 content 内容作为 Markdown 格式处理
        // variant: 'shadow', // 气泡的样式变体
        // shape: 'corner', // 气泡的形状
        avatar: isUser ? avatar.value : LogoSvg, // 气泡头像
        avatarSize: isZhiJiH5.value ? '0px' : '32px', // 设置头像占位大小
        typing: false, // 是否开启打字效果
        maxWidth: isZhiJiH5.value ? '92%' : '80%', // 气泡内容的最大宽度
        reasoning_content: thinkContent,
        thinkingStatus: 'end',
        thinkingItems: thinkingItems,
        content: item.content as string, // 气泡内要展示的文本内容
        displaycontent: extractThkContentAfter(item.content as string, reference),
        thinlCollapse: false,
        noStyle: !isUser, // 是否去除样式 为 true 时，将去除气泡内置 padding 和 背景色
      };
    });
  };

  // 获取当前会话的聊天记录
  const requestChatList = async (sessionId: string) => {
    // 如果没有 token 则不查询聊天记录
    if (!userStore.token) return;
    try {
      // 根据当前路由判断 mode
      const route = useRoute();
      const mode = route.name === 'HAZARDIDENT' ? 'classify' : 'ragflow';

      // 使用新的会话详情接口：/v1/conversation/get
      const res = await getConversationDeatil({
        conversation_id: String(sessionId || ''),
        dialog_id: (route.query?.dialogId || route.query?.agentChatId || '') as string,
        mode,
      });

      if (res && res.code === 0 && res.data) {
        // 新接口直接返回结构化数据：
        // {
        //   id, dialog_id, name, message: [...], reference: [...]
        // }
        const conversation = res.data as unknown as {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          message: any[];
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          reference: any[];
        };
        const chatLog = {
          message: conversation.message || [],
          reference: conversation.reference || [],
        };

        setChatMap(sessionId, chatLog.message as unknown as ChatMessageVo[], chatLog);
      }
    } catch (error) {
      console.error('getChatList:', error);
    }
  };
  // 模拟isEmpty函数
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isEmpty = (obj: any) => {
    return obj === undefined || obj === null || Object.keys(obj).length === 0;
  };
  // 匹配引用的附件
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function buildMessageItemReference(conversation: { message: any[]; reference: any[] }, message: any) {
    // 如果第一个消息是 ai 发送（一般是开场白）直接删除
    let conversationMessage = conversation.message || [];
    if (conversationMessage.length > 0 && conversationMessage[0].role === 'assistant') {
      conversationMessage = conversationMessage.slice(1);
    }
    const assistantMessages = conversationMessage.filter((x) => x.role === 'assistant');

    const referenceIndex = assistantMessages.findIndex((x) => x.id === message.id);

    const reference = !isEmpty(message?.reference) ? message?.reference : (conversation?.reference ?? [])[referenceIndex];

    return reference ?? { doc_aggs: [], chunks: [], total: 0 };
  }

  // TODO: 考虑重构到共享 util，避免重复逻辑
  // 提取 <think> 标签中的内容并构建思维链项
  function buildThinkingItems(content: string) {
    const regex = /<think>([\s\S]*?)<\/think>/g;
    const items: {
      id: string;
      thinkTitle?: string;
      thinkContent: string;
      status: 'loading' | 'success' | 'error';
      isCanExpand: boolean;
      isDefaultExpand: boolean;
      isMarkdown: boolean;
    }[] = [];
    let match;
    let index = 0;
    while ((match = regex.exec(content)) !== null) {
      const thinkContent = match[1].trim();
      if (!thinkContent) continue;
      items.push({
        id: `history-think-${index++}-${match.index}`,
        thinkTitle: index === 1 ? '思考内容' : `思考内容 (${index})`,
        thinkContent,
        status: 'success',
        isCanExpand: true,
        isDefaultExpand: true,
        isMarkdown: true,
      });
    }
    return items;
  }

  // 对思考中的内容回显做处理 - 提取 <think> 标签内的内容
  // 优化：支持提取多个  标签内的内容，处理边缘情况
  function extractThkContent(content: string) {
    const matches: string[] = [];
    const regex = /<think>([\s\S]*?)<\/think>/g;
    let match;
    while ((match = regex.exec(content)) !== null) {
      const thinkContent = match[1].replace(/\n$/, '').trim();
      if (thinkContent) {
        matches.push(thinkContent);
      }
    }
    return matches.length > 0 ? matches.join('\n') : '';
  }

  // // 选择的智能体 类型ID 先选择智能体后在进入聊天
  // const selectedChatTypeId = ref<string>('');
  // function chatNameType(params: string) {
  //   selectedChatTypeId.value = params;
  // }

  return {
    chatMap,
    requestChatList,
    isDeepThinking,
    setDeepThinking,
    isZhiJiH5,
    // selectedChatTypeId,
    // chatNameType,
  };
});
