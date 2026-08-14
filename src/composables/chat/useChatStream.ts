import { ref, type Ref } from 'vue';
import { useHookFetch } from 'hook-fetch/vue';
import { sendConversation } from '@/api';
import LogoSvg from '@/assets/icons/zhiji.svg?url';
import { madeUUIDidem } from '@/utils/utils';

export type AnyObject = Record<string, unknown>;

export interface SSEChunk {
  code?: number;
  data:
    | {
        answer?: string;
        content?: string;
        message?: string;
        delta?: string | { content?: string };
        text?: string;
        output?: string;
        start_to_think?: boolean;
        end_to_think?: boolean;
        reference?: ReferenceData;
        references?: ReferenceData;
        session_id?: string;
        conversation_id?: string;
        final?: boolean;
        done?: boolean;
        event?: string;
        status?: string;
        choices?: Array<{
          delta?: { content?: string };
          message?: { content?: string };
          text?: string;
        }>;
      }
    | string
    | boolean;
}

// MessageItem 类型定义（与 chatWithId/index.vue 保持一致）
export type ThinkingItem = {
  id: string;
  title?: string;
  thinkTitle?: string;
  thinkContent?: string;
  status: 'loading' | 'success' | 'error';
  isCanExpand?: boolean;
  isDefaultExpand?: boolean;
  isMarkdown?: boolean;
  typing?: boolean;
};

export type TraceItem = {
  id: string;
  title: string;
  status: 'loading' | 'success' | 'error';
  statusText: string;
  summary: string;
  detail?: string;
  traceType?: string;
  toolCallId?: string;
};

export type ReferenceData = {
  doc_aggs?: Array<{ doc_id?: string; doc_name?: string; id?: string }>;
  chunks?: Array<{
    content?: string;
    doc_type?: string;
    image_id?: string;
    document_id?: string;
    positions?: unknown;

    document?: unknown;
    // 自定义头部插槽
    headerSlot?: unknown;
    // 自定义前缀插槽
    prefixSlot?: unknown;
  }>;
  total?: number;
};

export type MessageItem = {
  displaycontent?: string;
  key: number;
  role: 'assistant' | 'user';
  avatar: string;
  thinkingStatus?: 'loading' | 'success' | 'error' | 'thinking' | 'end' | 'start';
  thinlCollapse?: boolean;
  reasoning_content?: string;
  thinkingItems?: ThinkingItem[];
  traceItems?: TraceItem[];
  thinkingDraft?: string;
  id: string | number;
  reference?: ReferenceData;
  session_id?: string;
  files?: Array<{
    id: string;
    name: string;
    extension?: string;
    mime_type?: string;
    size?: number;
    created_at?: number;
    created_by?: string;
    preview_url?: string;
  }>;

  referenceData?: {
    chunks?: {
      content: string;
      document: unknown;
    }[];
  };
  content?: string | unknown;
  avatarSize?: string;
  maxWidth?: string;
  placement?: 'start' | 'end';
  isMarkdown?: boolean;
  loading?: boolean;
  noStyle?: boolean;
  [key: string]: unknown;
};

export interface BackendMessage {
  role: 'assistant' | 'user';
  id?: string | number;
  content?: string | unknown;
  files?: Array<{
    id: string;
    name: string;
    extension?: string;
    mime_type?: string;
    size?: number;
    created_at?: number;
    created_by?: string;
    preview_url?: string;
  }>;
  reference?: ReferenceData;
  session_id?: string;
  [key: string]: unknown;
}

export interface UseChatStreamOptions {
  onError?: (err: unknown) => void;
  onFinish?: () => void;
  onChunkData?: (data: SSEChunk['data'] | AnyObject, message: MessageItem) => void;
  request?: typeof sendConversation;
}

const THINK_PLACEHOLDER = '​'; // 占位符

// 从内容中提取 <think> 标签内的思考内容
function extractThinkingContent(content: string): string {
  if (!content) return '';
  const regex = /<think>([\s\S]*?)<\/think>/g;
  const matches: string[] = [];
  let match;
  while ((match = regex.exec(content)) !== null) {
    const thinkContent = match[1].trim();
    if (thinkContent) {
      matches.push(thinkContent);
    }
  }
  return matches.length > 0 ? matches.join('\n') : '';
}

function pushThinkingItem(message: MessageItem, content: string) {
  const trimmedContent = content.trim();
  if (!trimmedContent) return;
  if (!message.thinkingItems) {
    message.thinkingItems = [];
  }
  message.thinkingItems.push({
    id: `thinking-${Date.now()}-${message.thinkingItems.length}`,
    thinkTitle: '思考内容',
    thinkContent: trimmedContent,
    status: 'success',
    isCanExpand: true,
    isDefaultExpand: true,
    isMarkdown: true,
  });
}

function appendToCurrentThinkingItem(message: MessageItem, content: string) {
  const trimmedContent = content.trim();
  if (!trimmedContent) return;
  if (!message.thinkingItems) {
    message.thinkingItems = [];
  }
  const items = message.thinkingItems;
  if (items.length === 0) {
    pushThinkingItem(message, trimmedContent);
    return;
  }
  const last = items[items.length - 1];
  const current = last.thinkContent || '';
  if (current === THINK_PLACEHOLDER || !current.trim()) {
    last.thinkContent = trimmedContent;
  } else {
    last.thinkContent = `${current}${trimmedContent}`;
  }
}

function pushTraceItem(message: MessageItem, item: TraceItem) {
  if (!message.traceItems) {
    message.traceItems = [];
  }
  if (item.traceType === 'tool_result') {
    const resultIndex = message.traceItems.findIndex((trace) => trace.toolCallId && trace.toolCallId === item.toolCallId);
    if (resultIndex < 0) return;
    message.traceItems[resultIndex] = {
      ...message.traceItems[resultIndex],
      status: item.status,
      statusText: item.statusText,
      detail: item.detail || message.traceItems[resultIndex].detail,
    };
    return;
  }
  if (item.traceType && item.traceType !== 'tool_call') return;

  const existingIndex = message.traceItems.findIndex((trace) => (item.toolCallId && trace.toolCallId === item.toolCallId) || trace.id === item.id);
  if (existingIndex >= 0) {
    message.traceItems[existingIndex] = {
      ...message.traceItems[existingIndex],
      ...item,
      summary: item.summary || message.traceItems[existingIndex].summary,
      detail: item.detail || message.traceItems[existingIndex].detail,
    };
    return;
  }
  message.traceItems.push(item);
}

function getTraceStatus(data: AnyObject): TraceItem['status'] {
  const rawStatus = String(data.status || '').toLowerCase();
  if (['running', 'processing', 'in_progress', 'pending'].includes(rawStatus)) return 'loading';
  if (['error', 'failed', 'fail'].includes(rawStatus)) return 'error';
  return 'success';
}

function getTraceStatusText(status: TraceItem['status']): string {
  if (status === 'loading') return '进行中';
  if (status === 'error') return '失败';
  return '已完成';
}

function formatTraceSummary(data: AnyObject): string {
  const output = data.output;
  if (typeof output === 'string' && output.trim()) return output.trim();
  if (output && typeof output === 'object') {
    const outputObject = output as AnyObject;
    if (typeof outputObject.summary === 'string' && outputObject.summary.trim()) return outputObject.summary.trim();
    if (typeof outputObject.message === 'string' && outputObject.message.trim()) return outputObject.message.trim();
    if (typeof outputObject.text === 'string' && outputObject.text.trim()) return outputObject.text.trim();
  }
  if (typeof data.summary === 'string' && data.summary.trim()) return data.summary.trim();
  if (typeof data.message === 'string' && data.message.trim()) return data.message.trim();
  if (typeof data.text === 'string' && data.text.trim()) return data.text.trim();
  if (data.input && typeof data.input === 'object') {
    const input = data.input as AnyObject;
    if (typeof input.query === 'string' && input.query.trim()) return `输入：${input.query.trim()}`;
  }
  return '';
}

function formatTraceDetail(data: AnyObject): string {
  const lines: string[] = [];
  if (typeof data.tool_name === 'string' && data.tool_name.trim()) {
    lines.push(`工具：${data.tool_name.trim()}`);
  }
  if (typeof data.title === 'string' && data.title.trim()) {
    lines.push(`标题：${data.title.trim()}`);
  }
  if (data.input && typeof data.input === 'object') {
    const input = data.input as AnyObject;
    if (typeof input.query === 'string' && input.query.trim()) {
      lines.push(`输入：${input.query.trim()}`);
    }
  }
  const summary = formatTraceSummary(data);
  if (summary) {
    lines.push(`结果：${summary}`);
  }
  return lines.join('\n');
}

function buildTraceItem(data: AnyObject): TraceItem {
  const status = getTraceStatus(data);
  const traceType = String(data.type || data.event || '');
  const toolCallId = String(data.tool_call_id || data.toolCallId || data.id || '').trim();
  const title = String(data.title || data.tool_name || data.type || '执行流程').trim() || '执行流程';
  const stableId =
    toolCallId || [data.request_id || data.session_id || 'trace', data.tool_name || title || data.type || 'task'].map(String).join('-');
  return {
    id: stableId,
    title,
    status,
    statusText: getTraceStatusText(status),
    summary: formatTraceSummary(data),
    detail: formatTraceDetail(data),
    traceType,
    toolCallId,
  };
}

function getChunkData(chunk: SSEChunk): SSEChunk['data'] | AnyObject {
  const parseData = (data: unknown) => {
    if (typeof data !== 'string') return data;
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  };

  if (chunk && typeof chunk === 'object' && 'data' in chunk) {
    const data = parseData(chunk.data);
    const event = (chunk as AnyObject).event || (chunk as AnyObject).type;
    if (event && data && typeof data === 'object') {
      return { ...(data as AnyObject), event };
    }
    return data as SSEChunk['data'] | AnyObject;
  }

  if (chunk && typeof chunk === 'object' && 'result' in chunk) {
    return getChunkData((chunk as AnyObject).result as SSEChunk);
  }
  return chunk as unknown as AnyObject;
}

function isSuccessChunk(chunk: SSEChunk) {
  return chunk?.code === undefined || chunk.code === 0 || chunk.code === 200;
}

function getAnswerChunk(data: SSEChunk['data'] | AnyObject): string | undefined {
  if (typeof data === 'string') return data;
  if (!data || typeof data !== 'object') return undefined;

  const record = data as AnyObject;
  const directValue = record.answer ?? record.content ?? record.message ?? record.text ?? record.output;
  if (typeof directValue === 'string') return directValue;
  if (typeof directValue === 'number') return String(directValue);
  if (directValue && typeof directValue === 'object') {
    const directContent = (directValue as AnyObject).content ?? (directValue as AnyObject).text;
    if (typeof directContent === 'string') return directContent;
    if (typeof directContent === 'number') return String(directContent);
  }

  const delta = record.delta;
  if (typeof delta === 'string') return delta;
  if (delta && typeof delta === 'object' && typeof (delta as AnyObject).content === 'string') {
    return (delta as AnyObject).content as string;
  }

  const choices = Array.isArray(record.choices) ? (record.choices as AnyObject[]) : [];
  const firstChoice = choices[0];
  const choiceDelta = firstChoice?.delta as AnyObject | undefined;
  const choiceMessage = firstChoice?.message as AnyObject | undefined;
  const choiceContent = choiceDelta?.content ?? choiceMessage?.content ?? firstChoice?.text;
  return typeof choiceContent === 'string' ? choiceContent : undefined;
}

function getChunkReference(data: SSEChunk['data'] | AnyObject): ReferenceData | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const record = data as AnyObject;
  return (record.reference || record.references) as ReferenceData | undefined;
}

function getChunkTrace(data: SSEChunk['data'] | AnyObject): TraceItem | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const record = data as AnyObject;
  if (record.event !== 'trace' && record.type !== 'tool_call' && record.type !== 'tool_result') return undefined;
  return buildTraceItem(record);
}

function getChunkSessionId(data: SSEChunk['data'] | AnyObject): string | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const record = data as AnyObject;
  const sessionId = record.session_id || record.conversation_id;
  return sessionId == null ? undefined : String(sessionId);
}

function isFinalChunk(data: SSEChunk['data'] | AnyObject) {
  if (data === true) return true;
  if (!data || typeof data !== 'object') return false;
  const record = data as AnyObject;
  const event = String(record.event || '');
  const type = String(record.type || '');
  if (event === 'trace' || event === 'artifact_import' || type === 'tool_call' || type === 'tool_result') return false;
  if (event === 'result') return record.status === 'completed';
  return record.final === true || record.done === true || event === 'done' || record.status === 'done' || record.status === 'finished';
}

function shouldReplaceWithFinalAnswer(data: SSEChunk['data'] | AnyObject) {
  if (!data || typeof data !== 'object') return false;
  const record = data as AnyObject;
  const event = String(record.event || '');
  const type = String(record.type || '');
  if (event === 'trace' || event === 'artifact_import' || type === 'tool_call' || type === 'tool_result') return false;
  return event === 'result' && record.status === 'completed';
}

function parseStreamString(value: string): SSEChunk[] {
  const source = value.trim();
  if (!source) return [];
  if (source === '[DONE]') return [{ data: true }];

  const blocks = source.includes('\n\n') || source.includes('\r\n\r\n') ? source.split(/\r?\n\r?\n/).filter(Boolean) : [source];
  return blocks.map(parseStreamBlock).filter(Boolean) as SSEChunk[];
}

function parseStreamBlock(source: string): SSEChunk | undefined {
  const block = source.trim();
  if (!block || block === '[DONE]') return { data: true };

  const lines = block.split(/\r?\n/);
  const eventLine = lines.find((line) => line.startsWith('event:'));
  const dataLines = lines.filter((line) => line.startsWith('data:')).map((line) => line.replace(/^data:\s*/, ''));
  const event = eventLine?.replace(/^event:\s*/, '').trim();
  const dataSource = dataLines.length ? dataLines.join('\n') : block.replace(/^data:\s*/, '');

  try {
    const data = JSON.parse(dataSource);
    if (event && data && typeof data === 'object') {
      return { data: { ...(data as AnyObject), event } };
    }
    return { data };
  } catch {
    if (event) {
      return { data: { event, text: dataSource } };
    }
    return { data: dataSource };
  }
}

export function useChatStream(options: UseChatStreamOptions = {}) {
  const { onError, onFinish, onChunkData, request = sendConversation } = options;
  const isLoading = ref(false);
  const isFinish = ref(false);

  const { stream, cancel } = useHookFetch({
    request,
    onError: (err) => {
      console.warn('SSE error:', err);
      onError?.(err);
    },
  });

  // 同步气泡内容
  async function syncBubbleContent(
    message: MessageItem,
    mergedContent: string,
    reference?: ReferenceData,
    sessionId?: string,
    onImageRequest?: (imageId: string) => Promise<string>
  ) {
    message.loading = false;
    message.content = mergedContent;
    // 导入 extractThkContentAfter
    const { extractThkContentAfter } = await import('@/utils/chat/extractThkContentAfter');
    message.displaycontent = extractThkContentAfter(mergedContent, reference || message.reference);
    if (reference) {
      message.reference = reference;
    }
    if (sessionId) {
      message.session_id = sessionId;
    }
    const currentReference = reference || message.reference;
    if (onImageRequest) {
      // 1. 扫描附件中的图片
      if (currentReference?.chunks) {
        for (const refChunk of currentReference.chunks) {
          if (refChunk.doc_type === 'image' && refChunk.image_id) {
            await onImageRequest(refChunk.image_id);
          }
        }
      }
      // 2. 扫描正文 Markdown 中的图片 ID
      const imgRegex = /!\[.*?\]\((.*?\/v1\/document\/image\/(.*?))\)/g;
      let match;
      while ((match = imgRegex.exec(mergedContent)) !== null) {
        const imageId = match[2];
        if (imageId) {
          await onImageRequest(imageId);
        }
      }
    }
  }

  // 处理 SSE 数据块
  async function handleDataChunk(chunk: SSEChunk, bubbleItems: Ref<MessageItem[]>, onImageRequest?: (imageId: string) => Promise<string>) {
    try {
      if (isSuccessChunk(chunk)) {
        const data = getChunkData(chunk);
        if (!data && data !== '') return;
        const isDataObject = typeof data === 'object' && data !== null;

        const answerChunk = getAnswerChunk(data);
        const reference = getChunkReference(data);
        const traceItem = getChunkTrace(data);
        const sessionId = getChunkSessionId(data);
        const hasLastMessage = bubbleItems.value.length > 0;
        const lastIndex = bubbleItems.value.length - 1;
        const lastMessage = hasLastMessage ? bubbleItems.value[lastIndex] : undefined;
        const isStartThink = isDataObject ? (data as AnyObject).start_to_think === true : false;
        const isEndThink = isDataObject ? (data as AnyObject).end_to_think === true : false;

        const isFirstStartThink = isStartThink && lastMessage && lastMessage.thinkingStatus !== 'thinking';
        if (isFirstStartThink && lastMessage) {
          lastMessage.thinkingStatus = 'thinking';
          lastMessage.thinkingDraft = '';
          lastMessage.loading = false;
          if (!lastMessage.thinkingItems) {
            lastMessage.thinkingItems = [];
          }
          const initialContent = answerChunk ? (answerChunk.includes('<think>') ? extractThinkingContent(answerChunk) : answerChunk.trim()) : '';
          if (initialContent) {
            pushThinkingItem(lastMessage, initialContent);
          } else {
            pushThinkingItem(lastMessage, '​');
          }
          lastMessage.content = '';
          lastMessage.displaycontent = '';
        }

        const isFinalDataChunk = isFinalChunk(data);
        if (isDataObject && lastMessage) {
          onChunkData?.(data, lastMessage);
        }
        if (traceItem && lastMessage) {
          pushTraceItem(lastMessage, traceItem);
        }
        if ((answerChunk !== undefined || reference) && lastMessage) {
          if (lastMessage.thinkingStatus !== 'thinking') {
            const prevContent = (lastMessage.content as string) || '';
            const shouldReplace = isFinalDataChunk && answerChunk && shouldReplaceWithFinalAnswer(data);
            const mergedContent = shouldReplace ? answerChunk : `${prevContent}${answerChunk || ''}`;
            await syncBubbleContent(lastMessage, mergedContent, reference, sessionId, onImageRequest);
          } else if (answerChunk) {
            lastMessage.thinkingDraft = `${lastMessage.thinkingDraft || ''}${answerChunk}`;
            const thinkContent = answerChunk.includes('<think>') ? extractThinkingContent(answerChunk) : answerChunk.trim();
            if (thinkContent) {
              appendToCurrentThinkingItem(lastMessage, thinkContent);
            }
          }
        }

        if (isEndThink && lastMessage) {
          const hadItems = (lastMessage.thinkingItems?.length ?? 0) > 0;
          const draft = (lastMessage.thinkingDraft || '').trim();
          if (draft && !hadItems) {
            const thinkContent = extractThinkingContent(draft) || draft;
            pushThinkingItem(lastMessage, thinkContent);
          } else if (hadItems && draft) {
            const lastItem = lastMessage.thinkingItems![lastMessage.thinkingItems!.length - 1];
            const fullContent = extractThinkingContent(draft) || draft;
            lastItem.thinkContent = fullContent.trim();
          }
          lastMessage.thinkingDraft = '';
          lastMessage.thinkingStatus = 'end';
        }

        if (isFinalDataChunk) {
          isFinish.value = true;
          if (hasLastMessage) {
            bubbleItems.value[lastIndex].loading = false;
            bubbleItems.value[lastIndex].thinkingStatus = 'end';
            bubbleItems.value[lastIndex].typing = false;
          }
        }
      }
    } catch (err) {
      console.error('解析数据时出错:', err);
    }
  }

  // 处理传给后端的数据
  async function handleChatContent(chatContent: MessageItem[]): Promise<BackendMessage[]> {
    const filtered = chatContent.filter((item) => item.content);
    const processed = filtered.map((item) => {
      const {
        displaycontent,
        placement,
        avatarSize,
        key,
        avatar,
        loading,
        thinkingStatus,
        thinkingDraft,
        thinkingItems,
        traceItems,
        thinlCollapse,
        noStyle,
        typing,
        maxWidth,
        isMarkdown,
        reasoning_content,
        ...rest
      } = item;
      return rest;
    });
    return processed;
  }

  // 添加消息
  function addMessage(
    bubbleItems: Ref<MessageItem[]>,
    message: string,
    isUser: boolean,
    userFiles?: MessageItem['files'],
    avatar?: string,
    isZhiJiH5: boolean = false
  ) {
    const i = bubbleItems.value.length;
    const obj: MessageItem = {
      key: i,
      avatar: isUser ? avatar || '' : LogoSvg,
      avatarSize: isZhiJiH5 ? '0px' : '32px',
      maxWidth: isZhiJiH5 ? '92%' : '80%',
      id: madeUUIDidem(),
      role: isUser ? 'user' : 'assistant',
      placement: isUser ? 'end' : 'start',
      isMarkdown: !isUser,
      loading: !isUser,
      content: message || '',
      reasoning_content: '',
      thinkingStatus: 'start',
      thinkingItems: [],
      traceItems: [],
      thinlCollapse: false,
      noStyle: !isUser,
      files: isUser ? userFiles : undefined,
    };
    bubbleItems.value.push(obj);
  }

  // 启动 SSE
  async function startSSE(params: {
    conversationId: string;
    dialogId: string;
    reasoning: boolean;
    messages: BackendMessage[];

    userFilesPayload?: MessageItem['files'];
    bubbleItems: Ref<MessageItem[]>;
    inputValue: Ref<string>;
    onImageRequest?: (imageId: string) => Promise<string>;
    avatar?: string;
    isZhiJiH5?: boolean;
    mode?: string;
  }) {
    const { conversationId, dialogId, reasoning, messages, bubbleItems, inputValue, onImageRequest, avatar, isZhiJiH5, mode } = params;

    try {
      isLoading.value = true;
      inputValue.value = '';

      addMessage(bubbleItems, '', false, undefined, avatar, isZhiJiH5);
      bubbleItems.value[bubbleItems.value.length - 1].loading = true;

      const apiMessages = messages.map((m) => ({
        content: m.content as string,
        role: m.role,
        id: m.id != null ? String(m.id) : undefined,
        files:
          m.role === 'user'
            ? (m.files || []).map((f) => ({
                ...f, // 透传所有字段
                id: f.id,
                name: f.name,
                size: f.size,
                extension: f.extension,
                mime_type: f.mime_type,
                preview_url: (f as Record<string, unknown>).preview_url as string | undefined,
              }))
            : undefined,
      }));

      for await (const chunk of stream({
        conversation_id: String(conversationId || ''),
        dialog_id: String(dialogId || ''),
        reasoning,
        internet: false,
        messages: apiMessages,
        mode,
      })) {
        const result = chunk.result;
        if (result === undefined || result === null) continue;

        if (result === true) {
          isFinish.value = true;
        } else if (typeof result === 'object') {
          await handleDataChunk(result as unknown as SSEChunk, bubbleItems, onImageRequest);
        } else if (typeof result === 'string') {
          try {
            const parsedChunks = parseStreamString(result);
            for (const parsed of parsedChunks) {
              await handleDataChunk(parsed as SSEChunk, bubbleItems, onImageRequest);
            }
          } catch (e) {
            console.error('解析 SSE 字符串失败:', e, '原始数据:', result);
          }
        }

        if (isFinish.value) {
          if (bubbleItems.value.length) {
            bubbleItems.value[bubbleItems.value.length - 1].loading = false;
            bubbleItems.value[bubbleItems.value.length - 1].thinkingStatus = 'end';
            bubbleItems.value[bubbleItems.value.length - 1].typing = false;
          }
          break;
        }
      }
    } catch (err) {
      handleError(err);
    } finally {
      isLoading.value = false;
      isFinish.value = false;
      if (bubbleItems.value.length) {
        bubbleItems.value[bubbleItems.value.length - 1].typing = false;
        bubbleItems.value[bubbleItems.value.length - 1].loading = false;
        bubbleItems.value[bubbleItems.value.length - 1].thinkingStatus = 'end';
      }
      onFinish?.();
    }
  }

  function handleError(err: unknown) {
    console.error('Fetch error:', err);
    onError?.(err);
  }

  return {
    stream,
    cancel,
    isLoading,
    isFinish,
    handleDataChunk,
    handleChatContent,
    startSSE,
    addMessage,
  };
}
