import { defineStore } from 'pinia';
import { ref } from 'vue';
import { getTableConfigService, saveTableConfigService } from '@/data/tableConfig';

export const useTableColStore = defineStore('tableColStore', () => {
  // 存储所有表格的完整模块配置，键名为表格的唯一标识 tableName
  const allTableConfigs = ref({});
  // 兼容旧页面：直接通过 allTableColWidths[tableName][prop] 读取列宽
  const allTableColWidths = ref({});

  const parseConfig = (config) => {
    if (typeof config !== 'string') return config;

    try {
      return JSON.parse(config);
    } catch (error) {
      console.error('Failed to parse table config', error);
      return {};
    }
  };

  const normalizeConfig = (config) => {
    let payload = parseConfig(config);

    if (payload && typeof payload === 'object' && payload.code !== undefined && Object.prototype.hasOwnProperty.call(payload, 'msg')) {
      payload = payload.data;
    }

    payload = parseConfig(payload);

    if (payload && typeof payload === 'object' && Object.prototype.hasOwnProperty.call(payload, 'tableConfig')) {
      payload = parseConfig(payload.tableConfig);
    }

    return payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
  };

  const getColumnWidths = (config) => {
    if (!config || typeof config !== 'object') return {};
    if (config.columnWidths && typeof config.columnWidths === 'object' && !Array.isArray(config.columnWidths)) {
      return getColumnWidths(config.columnWidths);
    }

    const legacyColumnWidths = {};
    Object.keys(config).forEach((key) => {
      if (typeof config[key] === 'number') {
        legacyColumnWidths[key] = config[key];
      } else if (typeof config[key] === 'string' && config[key].trim() !== '' && !Number.isNaN(Number(config[key]))) {
        legacyColumnWidths[key] = Number(config[key]);
      }
    });
    return legacyColumnWidths;
  };

  const setLocalTableConfig = (tableName, config = {}) => {
    const normalizedConfig = normalizeConfig(config);
    const columnWidths = getColumnWidths(normalizedConfig);
    allTableConfigs.value[tableName] = normalizedConfig;
    allTableColWidths.value[tableName] = columnWidths;
  };

  /**
   * 初始化/获取表格的列宽配置（异步调用后端接口）
   * @param {string} tableName 表格的全局唯一标识符（例如 'RESP_DEPT_TABLE'）
   *
   * @example 接口返回并注入到响应式对象的数据示例 (res.data):
   * {
   *   "projectName": 300,
   *   "orgCode": 150,
   *   "name": 200
   * }
   */
  const initTable = async (tableName) => {
    try {
      // 保证对象存在，避免模板渲染时报错
      if (!allTableConfigs.value[tableName]) {
        setLocalTableConfig(tableName);
      }

      const res = await getTableConfigService(tableName);
      if (res && res.data) {
        // 接口返回的数据合并至本地响应式对象
        setLocalTableConfig(tableName, res.data);
      }
    } catch (error) {
      console.error('Failed to init table config', error);
    }
  };

  /**
   * 更新指定表格某列的宽度，并持久化到后端接口
   * @param {string} tableName 表格的全局唯一标识符（例如 'RESP_DEPT_TABLE'）
   * @param {string} prop 表格列绑定的字段名（即 el-table-column 上的 prop 属性，例如 'projectName'）
   * @param {number} width 拖拽松开后最新的列宽（像素值，例如 350）
   *
   * @example
   * // 用户拖拽改变了“项目名称”列宽到 350px，底层将执行：
   * updateColWidth('RESP_DEPT_TABLE', 'projectName', 350)
   */
  const updateColWidth = async (tableName, prop, width) => {
    if (!allTableConfigs.value[tableName]) {
      setLocalTableConfig(tableName);
    }
    // 更新本地视图状态
    const { columnWidths, ...baseConfig } = allTableConfigs.value[tableName] || {};
    const nextConfig = {
      ...baseConfig,
      ...allTableColWidths.value[tableName],
      [prop]: width,
    };
    setLocalTableConfig(tableName, nextConfig);

    // 异步存储到后端数据库
    try {
      await saveTableConfigService(tableName, allTableConfigs.value[tableName]);
    } catch (error) {
      console.error('Failed to save table config', error);
    }
  };

  const updateTableConfig = async (tableName, configPatch) => {
    const { columnWidths, ...baseConfig } = allTableConfigs.value[tableName] || {};
    const nextConfig = {
      ...baseConfig,
      ...(configPatch || {}),
      ...(configPatch?.columnWidths || {}),
    };
    delete nextConfig.columnWidths;

    setLocalTableConfig(tableName, nextConfig);

    try {
      await saveTableConfigService(tableName, allTableConfigs.value[tableName]);
    } catch (error) {
      console.error('Failed to save table config', error);
    }
  };

  return {
    allTableConfigs,
    allTableColWidths,
    initTable,
    updateColWidth,
    updateTableConfig,
  };
});
