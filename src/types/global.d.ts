import type { BidSectionType, globalAuditStatusEnum, PersonInOutType } from '@/enums/global';
import type { Sex } from '@/enums/person';
import type * as ep from 'element-plus';
import type { ComponentInternalInstance as ComponentInstance, PropType as VuePropType } from 'vue';

declare global {
  /** vue Instance */
  declare type ComponentInternalInstance = ComponentInstance;
  /**vue */
  declare type PropType<T> = VuePropType<T>;

  type InputEpProp = EpPropMergeType<(new () => string | number) | (() => string | number | null | undefined), unknown, unknown>;
  type DateType = [string, string] | string;
  type RadioType = string | number | boolean | undefined;
  type FormValueType = InputEpProp | CheckboxGroupValueType | DateType | RadioType;
  /**
   * 界面字段隐藏属性
   */
  declare interface FieldOption {
    key: number;
    label: string;
    visible: boolean;
    children?: Array<FieldOption>;
  }

  /**
   * 弹窗属性
   */
  declare interface DialogOption {
    /**
     * 弹窗标题
     */
    title?: string;
    /**
     * 是否显示
     */
    visible: boolean;
  }

  declare interface UploadOption {
    /** 设置上传的请求头部 */
    headers: { [key: string]: string };

    /** 上传的地址 */
    url: string;
  }

  /**
   * 导入属性
   */
  declare interface ImportOption extends UploadOption {
    /** 是否显示弹出层 */
    open: boolean;
    /** 弹出层标题 */
    title: string;
    /** 是否禁用上传 */
    isUploading: boolean;

    /** 其他参数 */
    [key: string]: string | number | boolean | unknown;
  }
  /**
   * 字典数据  数据配置
   */
  declare interface DictDataOption {
    label: string;
    value: string;
    elTagType?: CustomTagType;
  }

  // tag对象类型
  declare interface toTagsType {
    type: CustomTagType;
    label: string;
    class?: string;
  }

  /**
   * 列表排序规则
   */
  declare interface SortRules {
    sortName?: string;
    direction?: string;
  }

  declare interface Props {
    url: string; // pdf文件地址
  }
  declare interface BaseEntity {
    createBy?: string | number;
    createByName?: string;
    createDept?: string;
    createTime?: string;
    updateBy?: string | number;
    updateTime?: string;
  }
  declare interface OptionsTypes {
    value: string;
    label: string;
    children?: OptionsTypes[];
  }
  /**
   * 分页查询参数
   */
  declare interface PageQuery {
    pageNumber?: number;
    pageSize?: number;
  }

  /**
   * 文件上传信息
   */
  declare interface FileInfo {
    id: string;
    projectId: string;
    orgId: string;
    createTime: string;
    updateTime: string;
    delFlag: boolean | number | string;
    createBy: {
      userId: string;
      name: string;
      identityId: string;
    };
    updateBy: string;
    fileName: string;
    fileHash: string;
    fileSize: number;
    ext: string; // 文件后缀
    fileUrl: string; // 文件访问地址
    filePath: string; // 文件存储路径
    storageType: string; // 文件存储类型
  }

  declare interface UploadList {
    name?: string;
    url?: string;
    uid?: string;
    // ossId?: string;
    id?: string;
    fileName?: string;
    fileUrl?: string;
    createTime?: string;
    filePath?: string;
    orgId?: string;
    projectId?: string;
  }

  declare interface NoticeInfoType {
    attach?: Array<fileItem>;
    audoId?: string;
    deptName?: string;
    link?: string;
    noticeContent?: string;
    noticeId?: string;
    id?: string;
    title?: string;
    noticeType?: string;
    otherAttach?: string;
    otherAttachName?: string;
    pageNo?: string;
    pageSize?: string;
    priority?: string;
    readFlag?: string;
    reviewer?: string;
    sendId?: string;
    createTime?: string;
    sender?: string;
    userId?: string;
    content?: string;
  }

  declare type UpLoadButtonType = 'button' | 'picture' | 'link' | 'custom';
  declare type SearchFormType = 'input' | 'checkbox' | 'date' | 'radio' | 'daterange' | 'select' | 'cascader' | 'el-tree-select';
  declare type UploadFile = typeof ep.UploadFile;

  interface SearchOptionsVo extends Record<string, unknown> {
    label: string;
    value: string;
    children?: SearchOptionsVo[];
  }

  declare interface SearchFormConfig {
    label: string;
    key: string;
    span?: number;
    type: SearchFormType;
    options?: SearchOptionsVo[];
    placeholder?: string;
    startPlaceholder?: string;
    endPlaceholder?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    props?: Record<string, any>;
    events?: Record<string, () => void>;
  }
}

// 工种类型/设备类型实例
export interface WorkOrEquipmentTypeVo {
  createBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  createTime?: string;
  id?: string;
  orderNum?: number;
  orgCode?: string;
  orgId?: string;
  orgName?: string;
  parentId?: string;
  projectId?: string;
  projectName?: string;
  status?: number; // 状态（0正常 1停用）
  typeName?: string;
  updateBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateTime?: string;
}

// 单位下人员实例
export interface UnitPeopleListVo {
  address?: string;
  addressHistory?: string;
  age?: number;
  auditStatus?: string;
  backPictures?: string;
  cellphone?: string;
  code?: string;
  constructionName?: string;
  contactPerson?: string;
  contactPersonPhone?: string;
  createBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  createTime?: string;
  degree?: string;
  delFlag?: boolean;
  frontPictures?: string;
  fullName?: string;
  name?: string;
  healthStatus?: string;
  id?: string;
  idNo?: string;
  inOutStatus?: PersonInOutType;
  inTime?: number;
  nation?: string;
  occupationId?: string;
  occupationName?: string;
  orgCode?: string;
  orgId?: string;
  orgName?: string;
  outTime?: string;
  partyMember?: boolean;
  phoneNumHistory?: string;
  photo?: string;
  photoFiles?: string;
  projectId?: string;
  projectName?: string;
  sex?: Sex;
  teamName?: string;
  updateBy?: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateTime?: string;
}

export interface NoticeOrgIdsOptions {
  id?: string;
  projectId?: string;
  logoFileId?: string;
  name?: string;
  code?: string;
  certification?: string;
  type?: 'CONSTRUCTION_SECTION';
  lng?: number;
  lat?: number;
  location?: unknown;
  price?: string;
  cost?: string;
  mileageSegment?: string;
  mileage?: string;
  startDate?: string;
  endDate?: string;
  signDate?: string;
  projectGeneralize?: string;
  climate?: string;
  hydrological?: string;
  topography?: string;
  intro?: string;
  safetyManage?: string;
  remark?: string;
  childOrgIds?: string;
  attachments?: string;
  orgApplication?: string;
  audited?: boolean;
}

export interface PeopleSelectOrgType {
  orgCode?: string;
  orgId?: string;
  orgName?: string;
  projectId?: string;
  projectName?: string;
  type?: BidSectionType;
  initData?: Array<{
    id?: string | number;
    name?: string;
    departmentName?: string;
    postName?: string;
    orgCode?: string;
  }>;
}

export interface ApprovalFlowConfigVo {
  approveName: string;
  createBy: {
    userId: string;
    name: string;
    identityId: string;
  };
  createTime: string;
  delFlag: false;
  id: string;
  orgId: string;
  processModeId: string;
  remark: string;
  type: globalAuditStatusEnum;
  updateBy: {
    userId: string;
    name: string;
    identityId: string;
  };
  updateTime: string;
}
