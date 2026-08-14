import { request } from '@/utils/request';

/* ------------------------------------- 知识库 ------------------------------------- */
// 新增知识库
export async function knowledgeAdd(params) {
  const { data } = await request({
    url: '/rag/flow/knowledge/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 重命名知识库
export async function knowledgeRename(params) {
  const { data } = await request({
    url: '/rag/flow/knowledge/rename',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除知识库
export async function knowledgeDelete(id) {
  const { data } = await request({
    url: `/rag/flow/knowledge/delete?id=${id}`,
    method: 'get',
  });
  return data;
}
// 查询知识库列表
export async function knowledgeQueryList(params) {
  const { data } = await request({
    url: '/rag/flow/knowledge/queryList',
    method: 'post',
    data: params,
  });
  return data;
}

/* ------------------------------------- 知识库文件 ------------------------------------- */
// 新增知识库文件
export async function knowledgeFileAdd(params) {
  const { data } = await request({
    url: '/rag/flow/knowledge/file/add',
    method: 'post',
    data: params,
  });
  return data;
}
// 重命名知识库文件
export async function knowledgeFileRename(params) {
  const { data } = await request({
    url: '/rag/flow/knowledge/file/rename',
    method: 'post',
    data: params,
  });
  return data;
}
// 启停用知识库文件
export async function knowledgeFileUsed(params) {
  const { data } = await request({
    url: '/rag/flow/knowledge/file/used',
    method: 'post',
    data: params,
  });
  return data;
}
// 重新解析知识库文件
export async function knowledgeFileReAnalysis(params) {
  const { data } = await request({
    url: '/rag/flow/knowledge/file/reAnalysis',
    method: 'post',
    data: params,
  });
  return data;
}
// 删除知识库文件
export async function knowledgeFileDeleteBatch(params) {
  const { data } = await request({
    url: '/rag/flow/knowledge/file/deleteBatch',
    method: 'post',
    data: params,
  });
  return data;
}
// 分页查询知识库文件
export async function knowledgeFileQueryPage(params) {
  const { data } = await request({
    url: '/rag/flow/knowledge/file/queryPage',
    method: 'post',
    data: params,
  });
  return data;
}
// 获取知识库文件地址
export async function knowledgeFileGetFile(docId) {
  const { data } = await request({
    url: `/rag/flow/knowledge/file/getFile?docId=${docId}`,
    method: 'get',
  });
  return data;
}

/* ------------------------------------- 历史对话 ------------------------------------- */
// 历史会话分页列表
export async function chatQueryLogList(params) {
  const { data } = await request({
    url: '/rag/flow/user/chat/queryLogList',
    method: 'post',
    data: params,
  });
  return data;
}
