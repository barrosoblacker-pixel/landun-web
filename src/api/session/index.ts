import type {
  CreateSessionDTO,
  // CreateSessionVO,
  GetSessionListParams,
} from './types';
import { get, post } from '@/utils/chat/request';

// 查询会话列表历史记录（以替换接口
export function get_session_list(params: GetSessionListParams) {
  return post('/rag/flow/user/chat/queryLogList', params).json();
}

// 创建会话也就是新增标题（已替换
export function create_session_title(data: CreateSessionDTO) {
  return post('/rag/flow/user/chat/add', data).json();
}
// 创建会话也就是新增内容（返回的是流式 已替换
// export function create_session(data: CreateSessionDTO) {
//   return post('/rag/flow/user/chat/conversation', data);
// }

// 查询会话详情（已替换
export function get_session(id: string) {
  return get(`/rag/flow/user/chat/getDetail?id=${id}`).json();
}

// 删除会话（已替换
export function delete_session(id: string) {
  return get(`/rag/flow/user/chat/delete?id=${id}`).json();
}
// 获取图片缩略图
export function getImageThumbnail(imageId: string) {
  return get(`/rag/flow/knowledge/file/getImage?imageId=${imageId}`).json();
}
