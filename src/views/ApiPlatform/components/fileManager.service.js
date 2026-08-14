import { clientId, language } from '@/constants/app';
import { ClientType } from '@/enums/auth';
import { useUserStore } from '@/store/userStore';
import { CHAT_PROXY_URL } from '@/utils/chat/request';

function buildHeaders(contentType) {
  // 文件中心接口走 CHAT_PROXY_URL，同时仍复用主系统 token 与客户端标识。
  const userStore = useUserStore();
  const headers = {
    Clientid: clientId,
    ClientType: ClientType.PC,
    'Content-Language': language,
  };
  if (contentType) headers['Content-Type'] = contentType;
  if (userStore.token) headers.Authorization = userStore.token;
  return headers;
}

// 发起文件中心 JSON 请求，自动拼接代理地址并兼容后端错误消息格式。
async function requestJson(path, { method = 'POST', body, headers, fallbackPaths = [] } = {}) {
  // 少数接口在联调阶段可能存在临时路径，保留 fallbackPaths 能降低前后端切换成本。
  const paths = [path, ...fallbackPaths];
  let lastError;

  for (const currentPath of paths) {
    try {
      const response = await fetch(`${CHAT_PROXY_URL}${currentPath}`, {
        method,
        headers,
        body,
      });
      const text = await response.text();
      const result = text ? JSON.parse(text) : {};
      if (!response.ok || result.code === 500 || result.code === 400) {
        throw new Error(result.msg || result.message || `请求失败：${response.status}`);
      }
      return result;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
}

// 下载二进制文件内容，用于文件管理中的下载功能。
async function requestBlob(path, { method = 'GET', headers } = {}) {
  const response = await fetch(`${CHAT_PROXY_URL}${path}`, {
    method,
    headers,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `请求失败：${response.status}`);
  }
  return response.blob();
}

// 创建文件夹并返回后端结果。
export function createFileFolder({ name, parentId }) {
  const payload = JSON.stringify({
    name,
    parent_id: parentId || '',
  });

  return requestJson('/api/file/folder', {
    headers: buildHeaders('application/json'),
    body: payload,
  });
}

// 重命名文件或文件夹。
export function renameFileItem({ id, name }) {
  const payload = JSON.stringify({
    name,
  });

  return requestJson(`/api/file/${encodeURIComponent(id)}/rename`, {
    method: 'PUT',
    headers: buildHeaders('application/json'),
    body: payload,
  });
}

// 删除文件或文件夹。
export function deleteFileItem({ id }) {
  return requestJson(`/api/file/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: buildHeaders('application/json'),
  });
}

// 下载文件 Blob。
export function downloadFileItem({ id }) {
  return requestBlob(`/api/file/download/${encodeURIComponent(id)}`, {
    headers: buildHeaders(),
  });
}

// 上传文件到当前文件管理目录。
export function uploadFileToManager({ file, parentId, relativePath }) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('parent_id', parentId || '');
  if (relativePath) {
    formData.append('relative_path', relativePath);
    formData.append('webkit_relative_path', relativePath);
  }

  return requestJson('/api/file/upload', {
    headers: buildHeaders(),
    body: formData,
  });
}

// 同步 RAGFlow 知识库文件到当前文件管理模块。
export function syncRagFlowFiles() {
  // 对接接口文档：POST /api/file/ragflow/sync，将 RAGFlow 文件同步到文件管理模块。
  return requestJson('/api/file/ragflow/sync', {
    headers: buildHeaders('application/json'),
    body: JSON.stringify({}),
  });
}
