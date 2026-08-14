import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';

// 所有监管类型枚举
const supervisionTypes = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
// 监理、建设（获取本标段下的管理人员）
const projectManagement = ['CONSTRUCTION_COMPANY', 'SUPERVISOR_UNIT'];

/**
 * 判断是否为自己所在的标段或监管单位
 * @param {Object} [projectInfo] - 项目信息对象
 * @returns {boolean}
 */
function checkIsOwnSection(projectInfo, module = 1) {
  const sectionStore = useSectionStore();
  const userStore = useUserStore();

  const { sectionId, supervisionId: curSupervisionId, anyFilterEnabled, supervisionList } = sectionStore;
  const { orgId, supervisionId, type } = userStore.userIdentity || {};
  const { orgList } = sectionStore;

  if (supervisionTypes.includes(type)) {
    let supervisionKey = curSupervisionId || supervisionList?.[0]?.id || null;
    if (module == 2) {
      // 监管单位：比较监管 ID
      return anyFilterEnabled ? (projectInfo ? projectInfo.supervisionId === supervisionId : supervisionId === supervisionKey) : true;
    } else {
      return projectInfo ? projectInfo.supervisionId === supervisionId : supervisionId === curSupervisionId;
    }
  } else if (sectionId) {
    // 普通用户且已选中标段：比较组织 ID
    return projectInfo ? projectInfo.orgId === orgId : orgId === sectionId;
  } else {
    // 未选中标段，参建三方登录：检查是否为唯一组织
    return projectInfo ? projectInfo.orgId === orgId : orgList?.length === 1 && orgId === orgList[0]?.id;
  }
}

/**
 * 获取当前组织ID与项目ID
 * @param {number} [way=2] - 获取方式：
 *                           1: 优先身份信息，其次标段信息
 *                           2: 仅使用身份信息（默认）
 * @param {Object} [projectInfo] - 项目信息对象，用于对比判断行数据
 * @returns {{ orgId: string | null, projectId: string | null, isOwnSection: boolean }}
 */
export function getCurOrgAndProjectId(way = 2, projectInfo) {
  const sectionStore = useSectionStore();
  const userStore = useUserStore();
  const { sectionId, projectId: sectionProjectId } = sectionStore;
  const { orgId, projectId: userProjectId, supervisionId: spId } = userStore.userIdentity || {};
  const isOwnSection = checkIsOwnSection(projectInfo, 2);
  let result;
  if (way === 2) {
    result = { orgId, projectId: userProjectId, supervisionId: spId, isOwnSection };
  } else {
    if (orgId !== null && userProjectId !== undefined) {
      result = { orgId, projectId: userProjectId, supervisionId: spId, isOwnSection };
    } else {
      result = { orgId: sectionId, projectId: sectionProjectId, supervisionId, isOwnSection };
    }
  }

  return result;
}

/**
 * 获取当前选择的标段类型
 * @returns {string | null} 标段类型，若无或多个则返回 null
 */
export function getCurSelectBidSectionType() {
  const { orgList } = useSectionStore();
  return orgList?.length === 1 ? orgList[0].type : null;
}

/**
 * 根据用户身份获取当前组织或监管单位 ID
 * @param {Object} [projectInfo] - 项目信息对象，用于对比判断行数据
 * @returns {{
 *   orgId: string | null,
 *   supervisionId: string | null,
 *   isOwnSection: boolean
 * }}
 */
export function getCurOrgIdByIdentity(projectInfo) {
  const sectionStore = useSectionStore();
  const userStore = useUserStore();

  const { supervisionId: curSupervisionId, projectId: curProjectId } = sectionStore;
  const { userIdentity } = userStore;

  if (!userIdentity) return { orgId: null, supervisionId: null, isOwnSection: false, projectId: null };

  const { type, orgId, supervisionId, projectId } = userIdentity;

  const isOwnSection = checkIsOwnSection(projectInfo);

  // 当前选中监管单位
  if (curSupervisionId && supervisionTypes.includes(type)) {
    return { orgId: null, supervisionId: curSupervisionId, isOwnSection, projectId: null };
  }

  if (projectManagement.includes(type)) {
    return { orgId: orgId, projectId: curProjectId, supervisionList: null, isOwnSection };
  }

  if (type === 'ADMIN') {
    const { sectionId } = sectionStore;
    return { orgId: sectionId, supervisionId: null, isOwnSection, projectId: curProjectId || null };
  }

  if (supervisionTypes.includes(type)) {
    return { orgId: null, supervisionId, isOwnSection, projectId: null };
  }

  return { orgId, supervisionId: null, isOwnSection, projectId };
}
