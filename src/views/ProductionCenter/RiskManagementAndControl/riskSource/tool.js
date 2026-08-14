//工具函数
  //查找树分支
  export function findPathById(tree, targetId,childrenLabel='children') {
    function dfs(node, path) {
      // 将当前节点名称加入路径
      path.push(node.name);
  
      // 如果找到目标节点，返回路径和 unitCode
      if (node.id === targetId) {
        return {
          path: path.slice().join('/'), // 路径字符串
          unitCode: node.unitCode || null // 返回 unitCode，若不存在则为 null
        };
      }
  
      // 遍历子节点
      if (node[childrenLabel]&& Array.isArray(node[childrenLabel])) {
        for (let child of node[childrenLabel]) {
          const result = dfs(child, path);
          if (result) return result; // 找到就直接返回
        }
      }
  
      // 回溯：移除当前节点
      path.pop();
      return null;
    }
  
    // 遍历根节点
    for (let root of tree) {
      const result = dfs(root, []);
      if (result) return result;
    }
  
    return null; // 没找到目标节点
  }
  /**
   * 过滤并截断树结构
   * @param {Array} data - 树形节点数组
   * @param {Number} targetDepth - 目标深度（例如：3 表示处理到第三级）
   * @param {Boolean} pruneEmpty - 是否剔除无法到达 targetDepth 的节点
   * @returns {Array} 处理后的树结构
   */
  export function filterTreeByMaxDepth(data, targetDepth = 3, pruneEmpty = false, childrenLabel = 'childrenList') {
    if (!Array.isArray(data)) return [];
    if (targetDepth < 1) return [];
  
    /**
     * 判断从当前节点开始，是否能到达目标深度（向下还需要多少层）
     */
    function hasPathToTarget(node, currentDepth) {
      if (currentDepth >= targetDepth) return true; // 已经达到或超过目标深度
      if (Array.isArray(node[childrenLabel]) && node[childrenLabel].length > 0) {
        return node[childrenLabel].some(child =>
          hasPathToTarget(child, currentDepth + 1)
        );
      }
      return false;
    }
  
    /**
     * 递归处理节点：截断 + 条件性剔除无效分支
     */
    function processNode(node, currentDepth) {
      // 如果当前已达到目标深度，直接返回（无 children）
      if (currentDepth >= targetDepth) {
        const { [childrenLabel]: _, ...rest } = node;
        return rest;
      }
  
      // 否则处理子节点
      if (Array.isArray(node[childrenLabel])) {
        let childNodes = node[childrenLabel]
          .map(child => processNode(child, currentDepth + 1))
          .filter(Boolean); // 过滤掉 processNode 返回 false/null/undefined 的
  
        // 如果启用 pruneEmpty，则只保留那些“子树能到达 targetDepth”的子节点
        if (pruneEmpty) {
          childNodes = childNodes.filter(childNode => 
            hasPathToTarget(childNode, currentDepth + 1)
          );
        }
  
        if (childNodes.length > 0) {
          return { ...node, [childrenLabel]: childNodes };
        }
      }
  
      // 如果没有有效子节点
      if (!pruneEmpty) {
        // 不剪空：保留当前节点，但无 children
        const { [childrenLabel]: _, ...rest } = node;
        return rest;
      } else {
        // 剪空：如果当前节点无法通向目标深度，则剔除
        if (hasPathToTarget(node, currentDepth)) {
          const { [childrenLabel]: _, ...rest } = node;
          return rest;
        } else {
          return null; // 表示剔除
        }
      }
    }
  
    return data
      .map(node => processNode(node, 1))
      .filter(Boolean);
  }
  /**
   * 在树形结构中根据 id 查找节点
   * @param {Array|Object} data - 树形数据（数组或根节点）
   * @param {*} id - 要查找的节点 id
   * @param {String} idKey - 节点中表示 id 的字段名，默认 'id'
   * @returns {Object|null} 找到的节点，未找到返回 null
   */
  export function findTreeNodeById(data, id, idKey = 'id',childrenLabel='children') {
    // 统一处理：data 可以是数组或单个节点
    const list = Array.isArray(data) ? data : [data];
  
    for (const node of list) {
      if (node[idKey] === id) {
        return node; // 找到，直接返回节点
      }
  
      if (node[childrenLabel] && Array.isArray(node[childrenLabel])) {
        const found = findTreeNodeById(node[childrenLabel], id, idKey);
        if (found) return found;
      }
    }
  
    return null; // 未找到
  }