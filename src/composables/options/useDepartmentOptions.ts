import { computed, ref, unref, watch, type MaybeRef, type Ref } from 'vue';
import { getDepartList } from '@/data/IdentityInterface';

/** 身份类型别名 */
type IdentityType = string | undefined;

/** 组件/外部传入给 Hook 的入参类型定义 */
export interface DepartmentPostParams {
  /** 身份类型（如：INDUSTRY_SUPERVISION, ADMIN 等） */
  identityType?: IdentityType;
  /** 身份类型别名（兼容字段） */
  type?: IdentityType;
  /** 机构/组织 ID */
  orgId?: string | number;
  /** 监管单位 ID */
  supervisionId?: string | number;
  /** 是否展示全部部门（包含停用/隐藏等） */
  isShowAll?: boolean;
}

/** 规范化后的下拉框选项结构定义 */
export interface DepartmentPostOption<T = unknown> {
  /** 标识符 */
  id: string;
  /** 下拉框绑定的 value */
  value: string;
  /** 下拉框显示的文本 label */
  label: string;
  /** 对应的后端原始数据 */
  raw: T;
}

/** Hook 的配置项接口定义 */
interface DepartmentPostConfig {
  /** 是否启用接口请求（支持响应式 Ref），默认 true */
  enabled?: MaybeRef<boolean>;
  /** 是否启用数据缓存（支持响应式 Ref），默认 true */
  cache?: MaybeRef<boolean>;
  /** 初始化挂载时是否立即发起请求，默认 true */
  immediate?: boolean;
  /** 是否自动监听参数变化刷新，部分弹窗按 tab 手动刷新时可关闭 */
  watch?: MaybeRef<boolean>;
}

/** 接口返回的部门原始数据类型定义 */
export interface DepartmentRaw {
  id?: string | number;
  departmentName?: string;
  name?: string;
  posts?: PostRaw[]; // 部门下属的岗位列表
}

/** 接口返回的岗位原始数据类型定义 */
export interface PostRaw {
  id?: string | number;
  postName?: string;
  name?: string;
}

/** 实际发送给后端接口的入参结构 */
interface DepartmentRequestParams {
  isShowAll: boolean;
  orgId?: string | number;
  supervisionId?: string | number;
}

/** 需要按监管机构逻辑（传 supervisionId）处理的身份类型常量集合 */
const supervisionTypes = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];

/** 模块级部门数据 Map 缓存（跨组件实例共享） */
const departmentOptionsCache = new Map<string, DepartmentRaw[]>();

/**
 * 序列化请求参数，生成全局唯一的缓存 Key
 * @param params 实际发送给接口的参数对象
 * @returns 排序并去空后的 JSON 字符串
 */
function createCacheKey(params: DepartmentRequestParams) {
  return JSON.stringify(
    Object.keys(params)
      .sort()
      .reduce<Record<string, unknown>>((result, key) => {
        const value = params[key as keyof DepartmentRequestParams];
        if (value !== undefined && value !== null && value !== '') {
          result[key] = value;
        }
        return result;
      }, {})
  );
}

/**
 * 格式化部门原始数据为标准的下拉选项格式
 */
function normalizeDepartmentOption(item: DepartmentRaw): DepartmentPostOption<DepartmentRaw> {
  return {
    id: String(item.id || ''),
    value: String(item.id || ''),
    label: item.departmentName || item.name || '-', // 优先取 departmentName，兜底取 name
    raw: item,
  };
}

/**
 * 格式化岗位原始数据为标准的下拉选项格式
 */
function normalizePostOption(item: PostRaw): DepartmentPostOption<PostRaw> {
  return {
    id: String(item.id || ''),
    value: String(item.id || ''),
    label: item.postName || item.name || '-', // 优先取 postName，兜底取 name
    raw: item,
  };
}

/**
 * 根据外部传入的身份类型及 ID，构建符合后端需要的实际请求参数
 * @param params 外部传入的参数对象
 */
function buildDepartmentParams(params: DepartmentPostParams): DepartmentRequestParams {
  const identityType = params.identityType || params.type;
  const orgId = params.orgId;
  const requestParams: DepartmentRequestParams = {
    isShowAll: params.isShowAll ?? false,
  };

  // 1. 直接传入 supervisionId 时优先按监管单位查询
  if (params.supervisionId) {
    requestParams.supervisionId = params.supervisionId;
  }
  // 2. 监管类身份：后端要求将 orgId 作为 supervisionId 查询
  else if (identityType && supervisionTypes.includes(identityType)) {
    requestParams.supervisionId = orgId;
  }
  // 3. 超级管理员/系统管理员：优先用传入的 orgId 作 supervisionId，未传时兜底为 '100'
  else if (identityType === 'ADMIN') {
    requestParams.supervisionId = orgId || '100';
  }
  // 4. 项目类/参建单位类身份：按常规 orgId 查询
  else {
    requestParams.orgId = orgId;
  }

  return requestParams;
}

/**
 * 手动全局清空部门 Map 缓存（公开导出的辅助函数）
 */
export function clearDepartmentOptionsCache() {
  departmentOptionsCache.clear();
}

/**
 * 部门-岗位下拉选项管理 Hook
 * @param params 响应式或普通入参对象
 * @param config 响应式或普通配置对象
 */
export function useDepartmentPostOptions(params: MaybeRef<DepartmentPostParams> = {}, config: DepartmentPostConfig = {}) {
  // 响应式状态声明
  const rawDepartments: Ref<DepartmentRaw[]> = ref([]); // 接口返回的部门原始数据列表
  const departmentOptions: Ref<DepartmentPostOption<DepartmentRaw>[]> = ref([]); // 格式化后的部门下拉选项列表
  const postOptions: Ref<DepartmentPostOption<PostRaw>[]> = ref([]); // 当前选中部门对应的岗位下拉选项列表
  const loading = ref(false); // 加载状态
  const error = ref<unknown>(null); // 错误对象
  const selectedDepartmentId = ref(''); // 当前选中的部门 ID

  // 计算属性：动态转换外部入参为实际请求参数
  const queryParams = computed(() => buildDepartmentParams(unref(params) || {}));
  // 计算属性：是否允许请求（默认 true）
  const enabled = computed(() => unref(config.enabled) !== false);
  // 计算属性：是否开启缓存（默认 true）
  const cacheEnabled = computed(() => unref(config.cache) !== false);
  // 计算属性：当前请求参数对应的缓存 Key
  const cacheKey = computed(() => createCacheKey(queryParams.value));
  // 部门表格筛选需要展示所有岗位时，保留后端原始岗位字段
  const allPosts = computed<PostRaw[]>(() => rawDepartments.value.flatMap((item) => (Array.isArray(item.posts) ? item.posts : [])));
  const allPostOptions = computed<DepartmentPostOption<PostRaw>[]>(() => allPosts.value.map(normalizePostOption).filter((item) => item.id));

  /**
   * 写入并更新部门列表及其选项结构
   */
  function setDepartmentList(list: DepartmentRaw[]) {
    rawDepartments.value = Array.isArray(list) ? list : [];
    // 转成标准格式并过滤无有效 ID 的项
    departmentOptions.value = rawDepartments.value.map(normalizeDepartmentOption).filter((item) => item.id);
  }

  /**
   * 选择/切换当前部门，并联动更新其下的岗位选项列表
   * @param departmentId 选中的部门 ID
   */
  function selectDepartment(departmentId?: string | number) {
    selectedDepartmentId.value = departmentId ? String(departmentId) : '';
    // 找到匹配的部门原始数据
    const selectedDepartment = rawDepartments.value.find((item) => String(item.id) === selectedDepartmentId.value);
    // 提取该部门下的 posts 数组并格式化为岗位下拉选项
    postOptions.value = Array.isArray(selectedDepartment?.posts) ? selectedDepartment.posts.map(normalizePostOption).filter((item) => item.id) : [];
  }

  /**
   * 发起网络请求获取部门数据并刷新状态
   * @param force 是否忽略 Map 缓存强制刷新网络
   */
  async function refresh(force = false) {
    const currentParams = queryParams.value;

    // 参数校验：若禁用，或既没有 orgId 也没有 supervisionId，清空数据并终止请求
    if (!enabled.value || (!currentParams.orgId && !currentParams.supervisionId)) {
      clear();
      return [];
    }

    // 命中缓存：非强制刷新 + 开启缓存 + Map 存在该 Key
    if (!force && cacheEnabled.value && departmentOptionsCache.has(cacheKey.value)) {
      const cachedList = departmentOptionsCache.get(cacheKey.value) || [];
      setDepartmentList(cachedList);
      selectDepartment(selectedDepartmentId.value); // 重新建立当前部门与岗位的联动
      return cachedList;
    }

    loading.value = true;
    error.value = null;

    try {
      // 发起请求获取数据列表
      const list = await getDepartList(currentParams);
      const safeList = Array.isArray(list) ? (list as DepartmentRaw[]) : [];

      // 若开启缓存则写入全局缓存 Map
      if (cacheEnabled.value) {
        departmentOptionsCache.set(cacheKey.value, safeList);
      }

      setDepartmentList(safeList);
      selectDepartment(selectedDepartmentId.value); // 保留或重置选中的岗位选项列表
      return safeList;
    } catch (err) {
      error.value = err;
      clear();
      return [];
    } finally {
      loading.value = false;
    }
  }

  /**
   * 清空本地所有响应式变量和选择状态
   */
  function clear() {
    rawDepartments.value = [];
    departmentOptions.value = [];
    postOptions.value = [];
    selectedDepartmentId.value = '';
  }

  /**
   * 手动清除当前请求参数对应的单个缓存
   */
  function clearCache() {
    departmentOptionsCache.delete(cacheKey.value);
  }

  /**
   * 监听请求参数：一旦发生变化重新调用 refresh() 请求数据
   * deep: true 深度监听，immediate 可通过 config 配置控制（默认 true）
   */
  if (unref(config.watch) !== false) {
    watch(queryParams, () => refresh(), { immediate: config.immediate !== false, deep: true });
  }

  return {
    rawDepartments, // 部门原始数据列表
    departmentOptions, // 部门下拉选项列表
    postOptions, // 联动出来的岗位下拉选项列表
    allPosts, // 所有部门下岗位的原始列表
    allPostOptions, // 所有岗位的下拉选项列表
    selectedDepartmentId, // 当前选中的部门 ID
    loading, // 加载状态
    error, // 异常对象
    queryParams, // 格式化后的计算请求参数
    refresh, // 手动刷新/获取接口数据方法
    selectDepartment, // 选择部门触发岗位的联动方法
    clear, // 清空本地状态方法
    clearCache, // 删除当前参数对应的 Map 缓存
  };
}
