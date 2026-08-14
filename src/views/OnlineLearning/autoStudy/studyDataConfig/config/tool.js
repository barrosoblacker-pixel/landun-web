/**
 * 根据给定的 orgId 和 id 列表，将数据源中对应节点的 active 属性设为 true
 * @param {Array} dataSource - 原始数据源（会被直接修改）
 * @param {Array} configList - 配置列表，格式：[{ orgId: '...', ids: ['id1', 'id2'] }]
 * @returns {Array} 修改后的数据源
 */
export function updateActiveStatus(dataSource, configList) {
  if (!Array.isArray(dataSource) || !Array.isArray(configList)) {
    return dataSource;
  }

  // 1. 预处理配置列表，构建一个快速查找映射表 (Map)
  // 结构: Map<orgId, Set<id>>
  const configMap = new Map();
  
  configList.forEach(item => {
    if (item.orgId && Array.isArray(item.ids) && item.ids.length > 0) {
      // 使用 Set 存储 ids 以便 O(1) 时间复杂度查找
      configMap.set(item.orgId, new Set(item.ids));
    }
  });

  // 2. 遍历数据源
  dataSource.forEach(orgItem => {
    const currentOrgId = orgItem.orgId;
    
    // 如果当前 orgId 不在配置列表中，跳过
    if (!configMap.has(currentOrgId)) {
      return;
    }

    const targetIdsSet = configMap.get(currentOrgId);

    // 3. 遍历 jobCategoryOrgNameList
    if (Array.isArray(orgItem.jobCategoryOrgNameList)) {
      orgItem.jobCategoryOrgNameList.forEach(category => {
        // 4. 遍历具体的岗位列表 jobCategoryOrgList
        if (Array.isArray(category.jobCategoryOrgList)) {
          category.jobCategoryOrgList.forEach(node => {
            // 5. 核心判断：如果节点 id 在目标集合中，则设置 active 为 true
            if (node.id && targetIdsSet.has(node.id)) {
              node.active = true;
            }
          });
        }
      });
    }
  });

  return dataSource;
}
/**
 * 抽取数据源中 active 为 true 的节点 ID，并按 orgId 分组
 * @param {Array} dataSource - 原始数据数组
 * @returns {Array} 格式为 [{ orgId: '...', ids: ['id1', 'id2'] }] 的数组
 */
export function extractActiveNodesByOrgId(dataSource) {
  if (!Array.isArray(dataSource)) {
    return [];
  }

  const result = [];

  dataSource.forEach(item => {
    // 1. 获取 orgId，如果不存在则跳过
    const orgId = item.orgId;
    if (!orgId) return;

    const activeIds = [];

    // 2. 遍历 jobCategoryOrgNameList (领导层等分类)
    if (Array.isArray(item.jobCategoryOrgNameList)) {
      item.jobCategoryOrgNameList.forEach(category => {
        // 3. 遍历具体的岗位列表 jobCategoryOrgList
        if (Array.isArray(category.jobCategoryOrgList)) {
          category.jobCategoryOrgList.forEach(node => {
            // 4. 核心判断：仅提取 active 显式为 true 的节点
            if (node.active === true && node.id) {
              activeIds.push(node.id);
            }
          });
        }
      });
    }

    // 5. 过滤掉 ids 为空的数据
    if (activeIds.length > 0) {
      result.push({
        orgId: orgId,
        ids: activeIds
      });
    }
  });

  return result;
}