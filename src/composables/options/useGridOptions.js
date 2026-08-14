import { computed, ref, unref, watch } from 'vue';
import { queryGridOptions } from '@/data/gridManger/grid.api.js';
import { useSectionStore } from '@/store/sectionStore';

// 模块级缓存 Map（在整个应用生命周期内共享缓存数据，跨组件实例可用）
const gridOptionsCache = new Map();

export function clearGridOptionsCache() {
  gridOptionsCache.clear();
}

/**
 * 规范化组织机构 ID 列表
 * @param {Array|String|Number} orgIds 传入的组织 ID（可能为数组、单值或空）
 * @returns {Array<String>} 过滤掉空值后的字符串数组
 */
function normalizeOrgIds(orgIds) {
  if (!orgIds) return [];
  const ids = Array.isArray(orgIds) ? orgIds : [orgIds];
  return ids.map((id) => id ?? '').filter(Boolean);
}

/**
 * 兼容不同后端接口的数据返回格式，统一提取列表数组
 * @param {Object|Array} response 后端接口返回的响应体
 * @returns {Array} 提取出的原始数据列表
 */
function normalizeGridList(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.rows)) return response.rows;
  if (Array.isArray(response?.data?.rows)) return response.data.rows;
  return [];
}

/**
 * 将后端返回的单条原始网格数据，格式化为 Dropdown/Select 组件所需的规范结构
 * @param {Object} item 原始数据项
 * @returns {Object} 包含 label, value 和 raw 原数据的对象
 */
function normalizeGridOption(item) {
  return {
    label: item.gridName || item.name || item.gridAreaName || '-', // 兼容多种 name 字段名
    value: item.id || item.gridId || item.gridAreaId, // 兼容多种 id 字段名
    raw: item, // 保留完整原始对象
  };
}

/**
 * 序列化请求参数，生成唯一缓存 Key
 * @param {Object} params 请求参数对象
 * @returns {String} 排序并去空后的 JSON 字符串作为 Cache Key
 */
function createCacheKey(params) {
  // 规范化 orgIds 并进行排序，确保相同 ID 但顺序不同时能命中同一个缓存
  const normalizedParams = {
    ...params,
    orgIds: normalizeOrgIds(params.orgIds).sort(),
  };

  // 按字母排序 key 并剔除 undefined / null / 空字符串
  return JSON.stringify(
    Object.keys(normalizedParams)
      .sort()
      .reduce((result, key) => {
        const value = normalizedParams[key];
        if (value !== undefined && value !== null && value !== '') {
          result[key] = value;
        }
        return result;
      }, {})
  );
}

/**
 * 网格选项列表获取 Hook
 * @param {Object|Ref} params 外部传入的查询参数（如 { projectId, orgIds, ... }）
 * @param {Object} config 配置项 { enabled, cache, immediate }
 */
export function useGridOptions(params = {}, config = {}) {
  const sectionStore = useSectionStore(); // 自动关联 Pinia 全局状态 store
  const options = ref([]); // 格式化后的下拉选项数组 [{ label, value, raw }]
  const rawList = ref([]); // 接口返回的未加工原始数据数组
  const loading = ref(false); // 接口请求等待状态
  const error = ref(null); // 捕获的异常信息
  let requestSeq = 0; // 请求递增序号（用于处理网络并发竞态问题）

  /**
   * 聚合后的最终请求参数计算属性
   * 优先使用外部传入参数；若外部未传，则自动降级兜底使用 Pinia Store 中的全局状态
   */
  const queryParams = computed(() => {
    const externalParams = unref(params) || {};
    const externalOrgIds = normalizeOrgIds(externalParams.orgIds);
    const storeOrgIds = normalizeOrgIds(sectionStore.orgList?.map((item) => item.id));
    const sectionOrgIds = normalizeOrgIds(sectionStore.sectionId);

    // 组织 ID 取值优先级：外部传入 > Store 组织列表 > Store 当前标段/部门 ID
    const orgIds = externalOrgIds.length ? externalOrgIds : storeOrgIds.length ? storeOrgIds : sectionOrgIds;

    return {
      projectId: externalParams.projectId || sectionStore.projectId, // 外部项目 ID 优先，兜底使用 Store 项目 ID
      ...externalParams,
      orgIds,
    };
  });

  // 计算是否启用请求（默认 true）
  const enabled = computed(() => unref(config.enabled) !== false);
  // 计算是否启用缓存（默认 true）
  const cacheEnabled = computed(() => unref(config.cache) !== false);
  // 根据当前请求参数生成对应的缓存 Key
  const cacheKey = computed(() => createCacheKey(queryParams.value));

  /**
   * 更新组件的响应式变量（同时更新 rawList 和 options）
   */
  function setGridList(list) {
    rawList.value = list;
    // 转换为 { label, value } 格式并过滤掉无有效 value 的项
    options.value = list.map(normalizeGridOption).filter((item) => item.value);
  }

  /**
   * 核心：发起网络请求刷新网格选项列表
   * @param {Boolean} force 是否强制重新发起网络请求（跳过 Map 缓存）
   */
  async function refresh(force = false) {
    const currentParams = queryParams.value;

    // 校验：若处于未启用状态，或既没有 projectId 也没有 orgIds，清空列表并直接返回（避免初始化时发送非法请求）
    if (!enabled.value || (!currentParams.projectId && !currentParams.orgIds.length)) {
      setGridList([]);
      return [];
    }

    // 缓存命中逻辑：非强制刷新 + 开启缓存 + Map 存在此 Key，直接读取缓存数据返回
    if (!force && cacheEnabled.value && gridOptionsCache.has(cacheKey.value)) {
      const cachedList = gridOptionsCache.get(cacheKey.value);
      setGridList(cachedList);
      return cachedList;
    }

    // 递增并发序号，标记当前最新的一次请求
    const currentSeq = ++requestSeq;
    loading.value = true;
    error.value = null;

    try {
      // 发起异步请求
      const response = await queryGridOptions(currentParams);
      const list = normalizeGridList(response);

      // 【竞态保障】：仅当响应返回时，该请求仍是最后一次发起的请求（currentSeq === requestSeq）才更新状态。
      // 避免当用户快速切换条件时，较慢返回的旧请求覆写了最新请求的结果。
      if (currentSeq === requestSeq) {
        if (cacheEnabled.value) {
          gridOptionsCache.set(cacheKey.value, list); // 写入缓存
        }
        setGridList(list);
      }

      return list;
    } catch (err) {
      // 同样进行竞态判断
      if (currentSeq === requestSeq) {
        error.value = err;
        setGridList([]);
      }
      return [];
    } finally {
      // 保证仅有最新一次请求完成后才关闭 loading
      if (currentSeq === requestSeq) {
        loading.value = false;
      }
    }
  }

  /**
   * 手动清除当前请求参数对应的 Map 缓存
   */
  function clearCache() {
    gridOptionsCache.delete(cacheKey.value);
  }

  /**
   * 侦听请求参数变化：只要参数发生改变，自动触发 refresh() 刷新数据
   * deep: true 保证深度监听对象属性，immediate 依据配置控制是否在初次挂载时立即调用
   */
  watch(queryParams, () => refresh(), { immediate: unref(config.immediate) !== false, deep: true });

  return {
    options, // 给组件使用的下拉选项列表 [{ label, value }]
    rawList, // 接口返回的原始数据列表
    loading, // 加载状态
    error, // 错误状态
    queryParams, // 计算后的参数对象
    refresh, // 重新请求/刷新方法
    clearCache, // 清除缓存方法
  };
}
