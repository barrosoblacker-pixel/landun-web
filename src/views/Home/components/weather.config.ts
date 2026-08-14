import cloudyIcon from '@/assets/icons/ProductionCenter/Home/duoyun.svg?url';
import windIcon from '@/assets/icons/ProductionCenter/Home/feng.svg?url';
import sunnyIcon from '@/assets/icons/ProductionCenter/Home/qing.svg?url';
import partlyCloudyIcon from '@/assets/icons/ProductionCenter/Home/qzdy.svg?url';
import fogIcon from '@/assets/icons/ProductionCenter/Home/wu.svg?url';
import lightSnowIcon from '@/assets/icons/ProductionCenter/Home/xiaoxue.svg?url';
import lightRainIcon from '@/assets/icons/ProductionCenter/Home/xiaoyu.svg?url';
import rainSnowIcon from '@/assets/icons/ProductionCenter/Home/yjx.svg?url';

export const weatherIcons: Record<string, string> = {
  晴: sunnyIcon,
  晴转多云: partlyCloudyIcon,
  多云: cloudyIcon,
  少云: cloudyIcon,
  阴: cloudyIcon,
  雨夹雪: rainSnowIcon,
  霾: fogIcon,
  雾: fogIcon,
  雨: lightRainIcon,
  雪: lightSnowIcon,
  风: windIcon,
  小雨: lightRainIcon,
};

export interface UserInfoForm {
  name: string;
  type: string;
  departmentId: string;
  postId: string;
  orgId: string;
  accountId: string;
  [key: string]: string;
  // accountName: string;
}
// 岗位信息接口
export interface Post {
  allowDel: string;
  builtFlag: boolean;
  createBy: null | string;
  createTime: null | string;
  delFlag: boolean;
  id: string;
  orgId: string;
  postCode: string;
  postName: string;
  postSort: number;
  projectId: null | string;
  remark: null | string;
  status: string;
  type: string;
  updateBy: null | string;
  updateTime: string;
}

// 部门信息接口
export interface Department {
  allowDel: string;
  builtFlag: boolean;
  createBy: null | string;
  createByName: null | string;
  createTime: null | string;
  delFlag: boolean;
  departmentName: string;
  departmentResponsibilities: null | string;
  id: string;
  orgId: string;
  post: boolean;
  posts: Post[];
  projectId: null | string;
  remark: null | string;
  sort: number;
  status: string;
  type: string;
  updateBy: null | string;
  updateTime: string;
  name?: string;
}

// 接口返回的数据类型
export interface ApiResponse {
  data: Department[];
}
