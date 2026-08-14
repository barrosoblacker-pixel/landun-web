// import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());

/**
 *INDUSTRY_SUPERVISION: '行业监管',
  ENTERPRISE_SUPERVISION: '企业监管',
  PROJECT_SUPERVISION: '项目监管',
  INDUSTRY_EXPERT: '行业专家',
  ADMIN: '系统管理',
  CONSTRUCTION: '参建三方-建设',
  SUPERVISOR_UNIT: '参建三方-监理',
  CONSTRUCTION_COMPANY: '参建三方-施工',
  WORKER: '施工工人',
 */
// 判断项目名称
// 仅系统管理显示此字段；参建三方、行业监管、项目监管、企业监管不显示；
const projectName = ['ADMIN'];
// 判断标段
// 仅项目管理（建设单位、监理标段）、系统管理显示此字段；施工标段、行业监管、项目监管、企业监管不显示；
const bidSectionName = ['ADMIN', 'CONSTRUCTION', 'SUPERVISOR_UNIT'];

const nameList = {
  projectName,
  bidSectionName,
};
/**
 * 判断当前用户的角色类型是否在指定列表中
 * @param {string | Array<string>} param 若为字符串，可选值为 'projectName' 或 'bidSectionName'，用于从 nameList 中获取对应的角色列表；若为数组，则直接作为角色类型列表
 * @returns {boolean} 当前用户的角色类型是否在指定列表中的布尔值
 */
export function getTitleType(param) {
  if (typeof param === 'string' && nameList[param]) {
    return nameList[param].includes(userIdentity.value.type);
  }
  if (Array.isArray(param) && param.length > 0) {
    return param.includes(userIdentity.value.type);
  }
  // 若 param 不满足条件，默认返回 false
  return false;
  // if (name && nameList[name]) {
  //   return nameList[name].includes(userIdentity.value.type);
  // }
  // if (list && list.length > 0) {
  //   return list.includes(userIdentity.value.type);
  // }
  // // 若 name 和 list 都不满足条件，默认返回 false
  // return false;
}
