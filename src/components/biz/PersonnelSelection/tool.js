// 标段类型常量定义
const SECTION_TYPES = {
  //建设标段
  CONSTRUCTION: 'CONSTRUCTION_SECTION',
  //监理标段
  SUPERVISION: 'SUPERVISION_SECTION',
  //施工标段
  CONSTRUCTION_COMPANY_SECTION:'CONSTRUCTION_COMPANY_SECTION'
};
let tabMap = {
  // 建设身份-项目下所有标段
  CONSTRUCTION: (data, identityInfo, selectType,model) => {
    return createJsTab(data, identityInfo, selectType,model);
  },
  SUPERVISOR_UNIT: (data, identityInfo, selectType,model) => {
    // 监理身份-
    return createJlTab(data, identityInfo, selectType,model);
  },
  CONSTRUCTION_COMPANY: (data, identityInfo, selectType,model) => {
    return createSgTab(data, identityInfo, selectType,model);
  },
};
// 构建建设身份标段tab
function createJsTab(data, identityInfo, selectType) {
  if (selectType == 'manage') {
    //管理人员
    return data;
  } else {
    // 工人-所有施工标段
    return data.filter((i) => i.type == SECTION_TYPES.CONSTRUCTION_COMPANY_SECTION);
  }
}
// 构建施工身份tab
function createSgTab(data, identityInfo, selectType,model) {
  const selfInfo = data.find(item => item.orgId === identityInfo.orgId);
  if (!selfInfo) return [];
  //所属监理标段
  const supervisedSections = selfInfo?.relateOrg||[];
  // 管理人员：包含 建设标段 + 当前施工标段 + 所属监理标段
  if (selectType === 'manage') {
    // 查找建设标段（CONSTRUCTION_SECTION）
    if (model=='down') {
      //向下查找不显示建设标段
      return [...supervisedSections,selfInfo,].filter(Boolean)
    }
    //主模式
    const constructionSection = data.find(item => item.type === SECTION_TYPES.CONSTRUCTION);
    const result = [constructionSection, ...supervisedSections,selfInfo,].filter(Boolean); // 过滤 undefined/null
    return result;
  }

  // 工人：仅返回本施工标段
  return [selfInfo];
}


/**
 * 构建监理身份下的标段 tab 数据
 * @param {Array} data - 所有标段数据
 * @param {Object} identityInfo - 当前用户身份信息
 * @param {string} selectType - 选择人员类型：'manage'（管理人员）或 其他（如工人）
 * @returns {Array} 返回符合要求的标段列表
 */
function createJlTab(data, identityInfo, selectType,model) {
  const selfInfo = data.find(item => item.orgId === identityInfo.orgId);
  if (!selfInfo) return [];
   //监理的施工标段
  const supervisedSections = selfInfo.relateOrg||[];
  // 管理人员：包含 建设标段 + 当前监理标段 + 被监理的施工标段
  if (selectType === 'manage') {
    if (model=='down') {
      const result = [selfInfo, ...supervisedSections].filter(Boolean); // 过滤 undefined/null
      return result;
    }
    // 查找建设标段（CONSTRUCTION_SECTION）
    const constructionSection = data.find(item => item.type === SECTION_TYPES.CONSTRUCTION);
    const result = [constructionSection, selfInfo, ...supervisedSections].filter(Boolean); // 过滤 undefined/null
    return result;
  }

  // 工人：仅返回所监理的施工标段
  return supervisedSections;
}
// 标段tab构建
export function createSectionTabs(tabs, identityInfo, selectType,model) {
  let identityType = identityInfo?.type;
  if (identityType) {
    return tabMap[identityType](tabs, identityInfo, selectType,model);
  } else {
    return [];
  }
}
