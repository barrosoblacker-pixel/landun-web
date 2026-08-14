export interface QuestionVO {
  /**
   * 主键
   */
  id: string | number;

  /**
   * 0-公共题库 1-个人题库
   */
  storeType: string;

  /**
   * 0-文件夹 1-题
   */
  dataType: string;

  /**
   * 文件夹名称
   */
  fileName: string;

  /**
   * 父级文件夹
   */
  parentFileId: string | number;

  /**
   * 0-单选 1-多选 2-判断 3-图/视频
   */
  questionType: string;

  /**
   * 0-启用 1-停用
   */
  questionState: string;

  /**
   * 题干(问题描述)
   */
  describe: string;

  /**
   * 分值
   */
  score: number;

  /**
   * 答案
   */
  answer: Answer[];

  /**
   * 项目ID
   */
  projectId: string | number;

  /**
   * 标段ID
   */
  sectionId: string | number;

  /**
   * 用户ID
   */
  userId: string | number;

  /**
   * 身份ID
   */
  identityId: string | number;

  /**
   * 单位ID
   */
  deptId: string | number;

  /**
   * 照片/视频
   */
  url?: string;

  /**
   * 照片/视频id
   */
  urlId?: string;
}
interface FileType {
  fileName?: string;
  url?: string;
  ossId?: string;
  fileUrl?: string;
}
export interface QuestionForm extends BaseEntity {
  /**
   * 主键
   */
  id?: string | number;

  /**
   * 0-公共题库 1-个人题库
   */
  storeType?: string;
  questionFile?: FileType[];

  /**
   * 0-文件夹 1-题
   */
  dataType?: string;

  /**
   * 文件夹名称
   */
  fileName?: string;

  /**
   * 父级文件夹
   */
  parentFileId?: string | number;

  /**
   * 0-单选 1-多选 2-判断 3-图/视频
   */
  questionType?: string;

  /**
   * 0-启用 1-停用
   */
  questionState?: string;

  /**
   * 题干(问题描述)
   */
  describetion?: string;

  /**
   * 分值
   */
  score?: number;

  /**
   * 答案
   */
  answer?: Answer[];

  /**
   * 项目ID
   */
  projectId?: string | number;

  /**
   * 标段ID
   */
  sectionId?: string | number;

  /**
   * 用户ID
   */
  userId?: string | number;

  /**
   * 身份ID
   */
  identityId?: string | number;

  /**
   * 单位ID
   */
  deptId?: string | number;

  /**
   * 照片/视频
   */
  url?: string;

  /**
   * 照片/视频id
   */
  urlId?: string;

  /**
   * 答案解析
   */
  parse?: string;

  fileFlag?: boolean;
}

export interface QuestionQuery extends PageQuery {
  /**
   * 0-公共题库 1-个人题库
   */
  storeType?: string;

  /**
   * 0-文件夹 1-题
   */
  dataType?: string;

  /**
   * 文件夹名称
   */
  fileName?: string;

  /**
   * 父级文件夹
   */
  parentFileId?: string | number;

  /**
   * 0-单选 1-多选 2-判断 3-图/视频
   */
  questionType?: string;

  /**
   * 0-启用 1-停用
   */
  questionState?: string;

  /**
   * 题干(问题描述)
   */
  describe?: string;

  /**
   * 分值
   */
  score?: number;

  /**
   * 答案
   */
  answer?: Answer[];

  /**
   * 项目ID
   */
  projectId?: string | number;

  /**
   * 标段ID
   */
  sectionId?: string | number;

  /**
   * 用户ID
   */
  userId?: string | number;

  /**
   * 身份ID
   */
  identityId?: string | number;

  /**
   * 单位ID
   */
  deptId?: string | number;

  /**
   * 日期范围参数
   */
  params?: unknown;

  /**
   * 导出范围
   */
  range?: number;

  /**
   * 导出格式
   */
  format?: number;

  roleId?: number | string;
}

export interface bankTree {
  /**
   * 唯一id
   */
  id?: number;
  parentFileId?: string | number;

  /**
   * 题库名称
   */
  fileName?: string;

  /**
   * 下级题库
   */
  children?: Array<bankTree>;

  value?: string | number;

  label?: string;

  storeType?: string;
}

export interface Answer {
  /**
   * 唯一id
   */
  id: number;

  /**
   * 选项
   */
  number: string;

  /**
   * 选项内容
   */
  content: string;

  /**
   * 正确答案
   */
  correct: boolean;
  selected?: boolean;
}

export interface moveForm {
  fileId?: string | number;

  ids?: Array<string | number>;
}
