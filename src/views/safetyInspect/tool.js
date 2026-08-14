
/**
 * 校验数据列表中指定属性是否为空
 * 返回所有不完整数据的序号（如 内容01, 内容02），并提示“数据不完整”
 *
 * @param {Array<Object>} dataList - 数据列表
 * @param {Array<String>} propertyList - 需要校验的属性名列表
 * @param {Object} [options]
 * @param {Function} [options.formatIndex] - 可选：自定义序号格式化函数，默认为 `内容${index}`
 * @returns {{ valid: boolean, message?: string, invalidIndices?: number[] }}
 */
export function validateFieldsNotEmpty(dataList, propertyList,) {
    if (!Array.isArray(dataList)) {
      throw new Error('dataList 必须是一个数组');
    }
    if (!Array.isArray(propertyList)) {
      throw new Error('propertyList 必须是一个数组');
    }
    const invalidIndices = []; // 存储校验失败的数据索引（从1开始）
  
    dataList.forEach((item, index) => {
      const hasEmptyField = propertyList.some(prop => {
        const value = item[prop];
        return (
          value === null ||
          value === undefined ||
          (typeof value === 'string' && value.trim() === '')
        );
      });
  
      if (hasEmptyField) {
        invalidIndices.push(index + 1); // 记录第几个数据出错（从1开始）
      }
    });
  
    if (invalidIndices.length === 0) {
      return { valid: true };
    }
    return {
      valid: false,
      invalidIndices
    };
  }
  export function getContentIndex(index) {
    // 确保 index 是整数
    const num = parseInt(index, 10);
    if (isNaN(num) || num < 1) {
      throw new Error('索引必须是一个正整数');
    }
    // 转为字符串并补零到两位
    const padded = num.toString().padStart(2, '0');
    return `内容${padded}`;
  }