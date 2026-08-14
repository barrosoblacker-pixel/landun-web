import type { ChatMessageVo, GetChatListParams, SendDTO } from './types';
import { get, post, chatGet, chatPost, clawGet, clawPost, CHAT_PROXY_URL, chatPut } from '@/utils/chat/request';
import { clientId, language } from '@/constants/app';
import { ClientType } from '@/enums/auth';
import { useUserStore } from '@/store/userStore';

type ZhijiFileInfo = {
  created_at?: number;
  created_by?: string;
  extension?: string;
  id?: string;
  mime_type?: string;
  name?: string;
  preview_url?: string | null;
  size?: number;
};

type ZhijiChatMessage = {
  content: string;
  role: string;
  id?: string | null;
  files?: ZhijiFileInfo[] | null;
  conversation_id?: string | null;
};

type NewChatRequest = {
  conversation_id?: string | null;
  reasoning?: boolean | null;
  internet?: boolean | null;
  messages: ZhijiChatMessage[];
  mode?: string | null;
  dialog_id?: string | null;
};

type ClawChatRequest = {
  session_id?: string | null;
  mode?: string;
  messages: ZhijiChatMessage[];
};

type ClawConversationListParams = {
  dialog_id?: string | null;
  mode?: string | null;
  page?: number;
  page_size?: number;
};

type ClawModelSwitchRequest = {
  session_id: string;
  model_override?: string | null;
  backend_model?: string | null;
  clear?: boolean;
};

type SessionMessage = {
  conversationId?: string | null;
  content?: string;
  role?: string;
};

type SessionCreateRequest = {
  dialog_id?: string | null;
  name: string;
  is_new: boolean;
  conversation_id?: string | null;
  mode?: string | null;
  message?: SessionMessage | null;
};

type ConversationPinRequest = {
  conversation_id: string;
  mode?: string | null;
};

// 发送消息
// export const send = (data: SendDTO) => post<null>('/chat/send', data);
export const send = (data: SendDTO) => post<null>('/rag/flow/user/chat/conversation', data);

// 新增对应会话聊天记录
export function addChat(data: ChatMessageVo) {
  return post('/system/message', data).json();
}

// 获取当前会话的聊天记录
export function getChatList(params: GetChatListParams) {
  return get<ChatMessageVo[]>('/system/message/list', params).json();
}
// 查询附件url
export function getFileUrl(params: { docId: string }) {
  return get('/rag/flow/knowledge/file/getFile', params).json();
}

/**
 * 保存token及用户信息到 知几 服务
 */
export async function saveToken(data: {
  token: string;
  userInfo: {
    id: string;
    name: string;
    phone?: string;
  };
}) {
  return chatPost('/api/save_token', data).json();
}

/**
 * 获取用户信息 get
 */
export async function getUserInfo() {
  return chatGet('/api/identity_info', {}).json();
}

/**
 * 获取聊天（智能体）详情 get
 */
export async function getDialogDetail(params: { dialog_id: string }) {
  return chatGet('/api/dialog/get', params).json();
}

/**
 * 获取会话列表 get
 */
export async function getConversationList(params: { dialog_id?: string | null; mode?: string | null; page?: number; page_size?: number }) {
  const finalParams = { mode: 'ragflow', ...params };
  return chatGet('/api/conversation/list', finalParams).json();
}

export async function getClawConversationList(params: ClawConversationListParams = {}) {
  const finalParams = {
    mode: 'safe-claw',
    page: 1,
    page_size: 30,
    ...params,
    dialog_id: params.dialog_id == null ? undefined : String(params.dialog_id),
  };
  return chatGet('/api/conversation/list', finalParams).json();
}

export async function searchConversationSessions(params: { keyword: string; mode?: string | null; page?: number; page_size?: number }) {
  return chatGet('/api/conversation/search', {
    keyword: String(params.keyword || '').trim(),
    mode: params.mode == null ? undefined : String(params.mode),
    page: params.page || 1,
    page_size: params.page_size || 30,
  }).json();
}

/**
 * 获取会话详情 get
 */
export async function getConversationDeatil(params: { conversation_id: string; dialog_id?: string | null; mode?: string | null }) {
  const finalParams = {
    mode: 'ragflow',
    ...params,
    conversation_id: String(params.conversation_id || ''),
    dialog_id: params.dialog_id == null ? undefined : String(params.dialog_id),
  };
  return chatGet('/api/conversation/get', finalParams).json();
}

export async function getClawConversationDetail(params: { conversation_id: string; dialog_id?: string | null }) {
  return getConversationDeatil({
    ...params,
    mode: 'safe-claw',
  });
}

export async function exportConversationPdf(params: { conversation_id: string; mode?: string | null }) {
  return chatGet('/api/conversation/export/pdf', {
    conversation_id: String(params.conversation_id || ''),
    mode: params.mode == null ? undefined : String(params.mode),
  }).blob();
}

export async function renameConversation(params: { conversation_id: string; name: string; mode?: string | null }) {
  return chatPut('/api/conversation/rename', {
    conversation_id: String(params.conversation_id || ''),
    name: String(params.name || '').trim(),
    mode: params.mode == null ? undefined : String(params.mode),
  }).json();
}

export async function pinConversation(data: ConversationPinRequest) {
  return chatPut('/api/conversation/pin', {
    conversation_id: String(data.conversation_id || ''),
    mode: data.mode == null ? undefined : String(data.mode),
  }).json();
}

export async function unpinConversation(data: ConversationPinRequest) {
  return chatPut('/api/conversation/unpin', {
    conversation_id: String(data.conversation_id || ''),
    mode: data.mode == null ? undefined : String(data.mode),
  }).json();
}

export async function getClawModels(params: { session_id?: string | null } = {}) {
  return clawGet('/api/claw/models', {
    session_id: params.session_id == null ? undefined : String(params.session_id),
  }).json();
}

export async function switchClawModel(data: ClawModelSwitchRequest) {
  const finalData: ClawModelSwitchRequest = {
    session_id: String(data.session_id || ''),
    model_override: data.model_override == null ? undefined : String(data.model_override),
    backend_model: data.backend_model == null ? undefined : String(data.backend_model),
    clear: Boolean(data.clear),
  };
  return clawPost('/api/claw/model', finalData).json();
}

/**
 * 创建会话 post
 * 入参：
 * {
 *  "mode":"ragflow", // 知几 传 ragflow ，隐患识别 传 classify
 *  "dialog_id":"80ce880ee62d11f0bc047ebe7deeea10",
 *  "name":"总体风险评估的结论中需要明确专项风险评估的对象",
 *  "is_new":true,
 *  "conversation_id":"5c34841440bf4d55a6ab632890113ce4", // 会话id TODO 需确认生成逻辑 实际没有调用接口
 *  "message":[
 *    {
 *      "role":"assistant", // 角色 TODO 待确认具体来源
 *      "content":"总体风险评估的结论中需要明确专项风险评估的对象", // 用户发送的第一信息
 *      "conversationId":"5c34841440bf4d55a6ab632890113ce4" // 会话id
 *    }
 *  ]
 * }
 */
export async function createConversation(data: SessionCreateRequest) {
  const finalData: SessionCreateRequest = {
    mode: 'ragflow',
    ...data,
    dialog_id: data.dialog_id == null ? undefined : String(data.dialog_id),
    conversation_id: data.conversation_id == null ? undefined : String(data.conversation_id),
    message: data.message
      ? {
          conversationId: data.message.conversationId == null ? undefined : String(data.message.conversationId),
          content: data.message.content || '',
          role: data.message.role || '',
        }
      : undefined,
  };
  return chatPost('/api/conversation/set', finalData).json();
}

/**
 * 发送信息 post
 * 入参：
 * {
 *  conversation_id: "5c34841440bf4d55a6ab632890113ce4" // 会话id
 *  internet: false // 是否 联网 模式
 *  messages: [{content: "欢迎使用工程专家。请描述您的问题，我将为您提供专业支持。", role: "assistant"},…] // 包含会话的所有上下文
 *  reasoning: false // 是否 Thinking 模式
 *  dialog_id: "5c34841440bf4d55a6ab632890113ce4" // 智能体id
 * }
 */
export function sendConversation(data: NewChatRequest) {
  const finalData: NewChatRequest = {
    mode: 'ragflow',
    ...data,
    conversation_id: data.conversation_id == null ? undefined : String(data.conversation_id),
    dialog_id: data.dialog_id == null ? undefined : String(data.dialog_id),
    messages: (data.messages || []).map((m) => ({
      content: String(m.content || ''),
      role: String(m.role || ''),
      id: m.id == null ? undefined : String(m.id),
      files: m.files || undefined,
      conversation_id: m.conversation_id == null ? undefined : String(m.conversation_id),
    })),
  };
  // 返回 HookFetchRequest 实例，以便前端通过 useHookFetch.stream 进行 SSE 流式处理
  return chatPost('/api/chat', finalData);
}

export function sendClawConversation(data: NewChatRequest | ClawChatRequest) {
  const messages = data.messages || [];
  const finalData: ClawChatRequest = {
    mode: 'safe-claw',
    session_id: String(('session_id' in data ? data.session_id : data.conversation_id) || ''),
    messages: messages.map((m) => ({
      content: String(m.content || ''),
      role: String(m.role || ''),
      id: m.id == null ? undefined : String(m.id),
      files: m.files || undefined,
      conversation_id: m.conversation_id == null ? undefined : String(m.conversation_id),
    })),
  };
  return clawPost('/api/claw/chat/artifact/stream', finalData);
}

/**
 * 获取文件缩略图 get
 */
export async function documentThumbnails(params: { doc_ids?: string }) {
  // const res = await chatGet('/v1/document/thumbnails', params).json();
  const res = await chatGet('/api/thumbnails', params).json();
  const data = (res as { data?: unknown })?.data;
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const fixed: Record<string, string> = {};
    for (const [k, v] of Object.entries(data as Record<string, string>)) {
      if (!v) continue;
      fixed[k] = /^https?:\/\//i.test(v) ? v : new URL(v, CHAT_PROXY_URL).toString();
    }
    (res as { data: Record<string, string> }).data = fixed;
  }
  return res;
}

/**
 * 获取图片 get
 */
export async function documentImage(imageId: string) {
  // 新接口返回的是二进制图片数据（image/png、image/jpeg 等），不能用 .json()
  // 这里统一以 Blob 返回，前端通过 URL.createObjectURL() 转成可展示的 url
  const image_id = encodeURIComponent(imageId);
  // return chatGet(`/v1/document/image/${image_id}`, {}).blob();
  return chatGet(`/api/document/image/${image_id}`, {}).blob();
}

/**
 * 获取文件 get
 */
export async function documentGet(docId: string) {
  // 新接口返回的是二进制文件数据，不能用 .json()
  // 这里统一以 Blob 返回，前端通过 URL.createObjectURL() 转成可展示的 url
  const doc_id = encodeURIComponent(docId);
  // return chatGet(`/v1/document/get/${doc_id}`, {}).blob();
  return chatGet(`/api/document/get/${doc_id}`, {}).blob();
}

/**
 * 删除会话 post
 * 入参：
 * {
 *  "dialog_id":"",
 *  "conversation_ids":["5c34841440bf4d55a6ab632890113ce4"],
 * }
 */
export async function rmConversation(data: { dialog_id: string; conversation_ids: string[]; mode?: string | null }) {
  const finalData = {
    mode: 'ragflow',
    ...data,
    dialog_id: String(data.dialog_id || ''),
    conversation_ids: (data.conversation_ids || []).map((id) => String(id)),
  };
  return chatPost('/api/conversation/rm', finalData).json();
}

/**
 * 文件上传 post
 * 入参：
 * {
 *  file: （二进制）
 *  conversation_id: 9a49b99948a2404c9b7662049929254a
 * }
 */
export async function chatUploadInfo(data: { conversation_id?: string | null; file: File; mode: string }) {
  const formData = new FormData();
  formData.append('file', data.file);
  formData.append('mode', data.mode || 'ragflow');
  if (data.conversation_id) {
    formData.append('conversation_id', String(data.conversation_id));
  }

  const userStore = useUserStore();
  const headers: Record<string, string> = {
    Clientid: clientId,
    ClientType: ClientType.PC,
    'Content-Language': language,
  };
  if (userStore.token) {
    headers.Authorization = userStore.token;
  }

  const response = await fetch(`${CHAT_PROXY_URL}/api/upload_info`, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Upload failed with status ${response.status}`);
  }

  return response.json();
}

/**
 * 获取文件（夹）列表 get
 * 待确定 额外字段：
 * orderby  排序字段
 * desc     是否降序
 */
export async function chatGetFileList(params: {
  parent_id?: string;
  keywords?: string;
  page_size?: number;
  page?: number;
  orderby?: string;
  desc?: boolean;
  general?: string;
}) {
  // return chatGet('/v1/file/list', params).json();
  return chatGet('/api/file/list', params).json();
}

export async function chatSearchFileList(params: {
  keywords: string;
  parent_id?: string;
  include_folders?: boolean;
  file_type?: string;
  extension?: string;
  page_size?: number;
  page?: number;
  orderby?: string;
  desc?: boolean;
}) {
  return chatGet('/api/file/search', params).json();
}

/**
 * 获取问题依据 post
 * 基于 sendConversation 接口 改为直接返回数据
 */
export function conversationFoundation(data: {
  messages: Array<{
    content?: string;
    role?: string;
  }>;
}) {
  // return chatPost('/v1/conversation/foundation', data).json();
  return chatPost('/api/foundation', data).json();
}

/**
 * 事故类型、危险因素AI对应识别接口 post
 */
export function conversationClassify(data: { ques_description: string; type: string }) {
  // return chatPost('/v1/conversation/classify', data).json();
  return chatPost('/api/classify', data).json();
}

/**
 * 语音朗读接口 post
 * 入参：
 * {
 *  "text":"你好"
 * }
 */
export function ttsConversation(data: { text: string }) {
  // return chatPost('/v1/conversation/tts', data);
  return chatPost('/api/tts', data);
}

/* ------ 隐患识别 专用 start ------ */
/**
 * 获取图片 get
 */
export async function hazardIdentImage(object_name: string) {
  // 恢复使用 chatGet，以便在 DevTools 网络面板中能正常预览图片
  const safeId = encodeURIComponent(object_name);
  return chatGet(`/api/images/${safeId}`, {}).blob();
}
/* ------ 隐患识别 专用 end ------ */
