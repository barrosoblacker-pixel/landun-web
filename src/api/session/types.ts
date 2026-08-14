import type { Component } from 'vue';

export interface GetSessionListParams {
  /**
   * 分页页码
   */
  pageNumber: number;
  /**
   * 用户id
   */
  accountId: string;
  /**
   * 智能体id
   */
  agentChatId?: string;
  /**
   * 创建者
   */
  createBy?: number;
  /**
   * 创建部门
   */
  createDept?: number;
  /**
   * 创建时间
   */
  createTime?: Date;
  /**
   * 主键
   */
  id?: number;
  /**
   * 排序的方向desc或者asc
   */
  isAsc?: string;
  /**
   * 排序列
   */
  orderByColumn?: string;
  /**
   * 当前页数
   */
  pageNum?: number;
  /**
   * 分页大小
   */
  pageSize?: number;
  /**
   * 请求参数
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params?: { [key: string]: { [key: string]: any } };
  /**
   * 备注
   */
  remark?: string;
  /**
   * 会话内容
   */
  sessionContent?: string;
  /**
   * 会话标题
   */
  sessionTitle?: string;
  /**
   * 更新者
   */
  updateBy?: number;
  /**
   * 更新时间
   */
  updateTime?: Date;
  /**
   * 用户id
   */
  userId?: number;
}

/**
 * ChatSessionVo，会话管理视图对象 chat_session
 */
export interface ChatSessionVo {
  /**
   * 会话记录
   */
  chatLog?: string;
  /**
   * 主键
   */
  // id?: number
  id?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 会话内容
   */
  sessionContent?: string;
  /**
   * 会话标题
   */
  sessionTitle?: string;
  /**
   * 用户id
   */
  userId?: number;
  /**
   * 创建时间
   */
  createTime?: Date;
  /**
   * 自定义的消息前缀图标字段
   */
  prefixIcon?: Component;
  /**
   * 智能体id
   */
  dialog_id?: string;
  /**
   * 智能体id
   */
  dialogId?: string;
  /**
   * 会话标题
   */
  name?: string;
}

/**
 * ChatSessionBo，会话管理业务对象 chat_session
 */
export interface CreateSessionDTO {
  /**
   * 会话内容
   */
  content?: string;
  /**
   * 会话内容
   */
  chatLog?: string;
  /**
   * 创建者
   */
  createBy?: number;
  /**
   * 创建部门
   */
  createDept?: number;
  /**
   * 创建时间
   */
  createTime?: Date;
  /**
   * 主键
   */
  // id?: number;
  id?: string;
  /**
   * 请求参数
   */
  params?: { [key: string]: { [key: string]: unknown } };
  /**
   * 备注
   */
  remark?: string;
  /**
   * 会话内容
   */
  sessionContent?: string;
  /**
   * 会话标题
   */
  sessionTitle: string;
  /**
   * 更新者
   */
  updateBy?: number;
  /**
   * 更新时间
   */
  updateTime?: Date;
  /**
   * 用户id
   */
  userId: number;
  /**
   * 是否开启 Thinking 模式
   */
  isSelectThinking?: boolean | string;
  /**
   * 智能体id
   */
  agentChatId?: string | string[] | null;
  /**
   * 对话id
   */
  dialogId?: string | number;
  /**
   * 附件数据
   */
  files?: string;
}

// export interface CreateSessionVO {
//   id: number;
// }
