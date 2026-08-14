<script setup>
import { ref, computed, nextTick, watch, watchEffect } from 'vue';
import { getExpertList } from '@/data/gridManger/gridManger.js';
import { useDepartmentPostOptions } from '@/composables/options/useDepartmentOptions';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());

const props = defineProps({
  projectId: { type: String, required: true },
  unionSupervisionId: { type: String, default: () => '' },
  selectedValues: { type: Object, default: () => ({}) },
});

const visible = ref(false);
const activeTab = ref(''); // 当前激活的 tab
const activeTabType = ref(''); // 当前 tab 的类型
const tableRef = ref(null);
const originDataMap = ref({}); //  存储每个组织的原始数据 { [orgId]: [...rows] }
const filterTypeMap = ref({}); // 存储每个组织的过滤类型 { [orgId]: 'name' | 'postName' | 'departmentName' }

const tabPaneList = ref([]); // 所有 tab 页签
const selectedData = ref({}); // 每个 tab 下勾选的数据 { [orgId]: [...] }

/** 渲染展示文本 */
const renderDisplayText = (row) => {
  const type = currentFilterType.value;
  return row[type] ?? '';
};

const enforcedFilterType = ref(null); // 强制使用的 filterType（null 表示未锁定）

const hasSelectedData = computed(() => {
  return enforcedFilterType.value !== null;
}); // 是否有选中数据

/** 根据过滤方式返回列标题 */
const tableColumnTitle = computed(() =>
  filterTypeMap.value[activeTab.value] === 'departmentName'
    ? '部门名称'
    : filterTypeMap.value[activeTab.value] === 'postName'
      ? '岗位名称'
      : '姓名(手机号)'
);
const currentFilterType = computed({
  get: () => enforcedFilterType.value || filterTypeMap.value[activeTab.value] || 'departmentName',
  set: (val) => {
    if (!hasSelectedData.value) {
      // 只有没数据时才能修改
      filterTypeMap.value[activeTab.value] = val;
    }
  },
});
const departmentList = ref([]);
const postNameList = ref([]);
const projectOrgIdentityTypes = ['PROJECT_MANAGER', 'CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'];
const departmentQueryParams = ref({});
const {
  rawDepartments: sharedDepartmentList,
  allPosts: sharedPostNameList,
  refresh: refreshDepartmentOptions,
} = useDepartmentPostOptions(departmentQueryParams, { immediate: false, watch: false });
/**
 * 计算当前 tab 的原始数据
 */
const originData = computed(() => {
  if (currentFilterType.value === 'departmentName') {
    return departmentList.value;
  } else if (currentFilterType.value === 'postName') {
    return postNameList.value;
  }
  return originDataMap.value[activeTab.value] || [];
});

/**
 * 处理表格勾选变化
 * @param {Array} rows - 当前选中的行数据
 */
const handleSelectionChange = (rows) => {
  const currentOrgId = activeTab.value;
  const oldList = selectedData.value[currentOrgId] || [];
  // 创建新选中项的 ID 集合
  const newIdSet = new Set(rows.map((r) => r.id));
  const mergedList = rows.map((row) => ({
    ...row,
    displayText: row.displayText || renderDisplayText(row),
    filterType: currentFilterType.value, // 记录这条数据是用哪个 Radio 选中的
  }));

  // 只保留当前表格中存在的旧选中项（通过ID匹配）
  const validOldItems = oldList.filter((item) => newIdSet.has(item.id));
  const combined = [...mergedList, ...validOldItems];
  // 去重处理（避免相同ID的项重复添加）
  const uniqueCombined = Array.from(new Map(combined.map((item) => [item.id, item])).values());
  // 更新选中数据
  selectedData.value[currentOrgId] = uniqueCombined;
  // 只要选中数据，就锁定当前 filterType，并同步到所有 tab
  if (uniqueCombined.length > 0) {
    enforcedFilterType.value = currentFilterType.value;
    // 强制所有 tab 使用相同的 filterType
    Object.keys(filterTypeMap.value).forEach((orgId) => {
      filterTypeMap.value[orgId] = enforcedFilterType.value;
    });
  } else {
    // 如果清空了数据，检查是否所有 tab 都没数据
    const hasAnyData = Object.values(selectedData.value).some((items) => items.length > 0);
    if (!hasAnyData) {
      enforcedFilterType.value = null; // 完全没数据时，解锁 radio
    }
  }
};
/**
 * 移除标签
 * @param {string} orgId - 组织 ID
 * @param {Object} row - 要移除的行数据
 */
const removeTag = (orgId, row) => {
  // 1. 移除选中的数据
  selectedData.value[orgId] = selectedData.value[orgId].filter((r) => r.id !== row.id);

  // 2. 检查是否还有选中的数据
  const hasAnyData = Object.values(selectedData.value).some((items) => items.length > 0);
  if (!hasAnyData) {
    enforcedFilterType.value = null; // 如果没有数据了，解锁 radio
  }

  // 3. 同步表格勾选状态
  syncTableSelection();
};
/**
 * 同步表格勾选状态
 */
const syncTableSelection = () => {
  nextTick(() => {
    if (!tableRef.value) return;
    tableRef.value.clearSelection(); // 清空所有勾选
    // 重新勾选应该在选中状态的行
    originData.value.forEach((row) => {
      if (selectedData.value[activeTab.value]?.some((r) => r.id === row.id)) {
        tableRef.value.toggleRowSelection(row, true);
      }
    });
  });
};

/** 监听切换 tab 或过滤数据，自动同步勾选状态 */
watch([originData, activeTab], syncTableSelection, { immediate: true });
const prevFilterTypeMap = ref({});

watchEffect(() => {
  const orgId = activeTab.value;
  const currentType = filterTypeMap.value[orgId];
  const prevType = prevFilterTypeMap.value[orgId];
  if (prevType && prevType !== currentType) {
    selectedData.value[orgId] = [];
    // 重新获取原始数据，避免数据污染
    getExpertListApi(orgId);
    syncTableSelection();
  }
  prevFilterTypeMap.value[orgId] = currentType;
});

const loading = ref(false);
/**
 * 获取当前tab人员
 * @param {string} orgId - 组织 ID
 */
const getExpertListApi = async (orgId) => {
  loading.value = true;
  try {
    const { code, rows } = await getExpertList({
      orgId, // 注: 实际此参数无效 可不传
      unionSupervisionId: props.unionSupervisionId || null, // 监管单位id
      status: 'ACTIVE',
      excludeIdentityTypes: ['WORKER'],
      approvalStatus: 'APPROVAL',
    });
    if (code === 200) {
      const currentSelected = [...(selectedData.value[orgId] || [])]; // 当前选中项
      const selectedMap = new Map(currentSelected.map((item) => [item.id, item])); // 转为 Map 方便查找
      // 合并数据：保留选中项的额外属性
      const merged = rows.map((row) => (selectedMap.has(row.id) ? { ...row, ...selectedMap.get(row.id) } : row));
      // 保留不在当前返回数据中的选中项（比如已被删除的）
      const missing = currentSelected.filter((item) => !rows.some((r) => r.id === item.id));
      originDataMap.value[orgId] = [...merged, ...missing]; // 更新原始数据
      await nextTick();
      syncTableSelection();
    }
  } catch (e) {
    console.error('获取专家列表失败:', e);
  } finally {
    loading.value = false;
  }
};

/**
 * 处理 tab 切换
 * @param {string} orgId - 切换到的组织 ID
 */
const handleTabChange = async (orgId) => {
  const currentTab = tabPaneList.value.find((item) => item.orgId === orgId);
  if (currentTab) {
    activeTab.value = orgId;
    activeTabType.value = currentTab.type;
    // 初始化该 tab 的过滤类型
    if (!filterTypeMap.value[orgId]) {
      filterTypeMap.value[orgId] = 'departmentName';
    }
    await getExpertListApi(orgId);
    getDepartListFunc(orgId);
  }
};

// 获取部门列表
// 参建三方枚举
const getDepartListFunc = async (orgIdFn) => {
  loading.value = true;
  departmentQueryParams.value = projectOrgIdentityTypes.includes(userIdentity.value.type)
    ? { isShowAll: false, orgId: orgIdFn }
    : { isShowAll: false, supervisionId: userIdentity.value.supervisionId };
  try {
    await refreshDepartmentOptions(true);
    departmentList.value = sharedDepartmentList.value;
    postNameList.value = sharedPostNameList.value;
  } finally {
    loading.value = false;
  }
};

function createInitData(data) {
  return data.reduce((result, item) => {
    // 判断 isUser 字段-是否为工人
    const key = item.isUser === false ? 'WORKER' : item.orgId;

    // 确保目标 key 是一个数组
    if (!result[key]) {
      result[key] = [];
    }

    // 将当前项加入对应数组
    result[key].push({ ...item });

    return result;
  }, {});
}

/**
 * 打开对话框
 * @param {Array} data - 初始数据
 * @param {Array} orgByTypeArr - tabs初始数据
 */

const open = (data = [], orgByTypeArr = []) => {
  enforcedFilterType.value = null; // 重置锁定状态
  visible.value = true;
  // 重置所有状态（确保每次打开都是干净的）
  activeTab.value = '';
  activeTabType.value = '';
  originDataMap.value = {};
  filterTypeMap.value = {};
  tabPaneList.value = [];
  let initialData = createInitData(data || []);

  // 根据传递的部门信息生成tabs
  tabPaneList.value = orgByTypeArr.map((item) => {
    return {
      orgCode: item.code,
      orgId: item.id,
      orgNam: item.name,
      projectId: props.projectId,
      projectName: null,
      type: item.type,
    };
  });
  let firstTab = {};
  if (tabPaneList.value.length) {
    // 激活第一个tab
    firstTab = tabPaneList.value[0];
    activeTab.value = firstTab.orgId;
    activeTabType.value = firstTab.type;
    getExpertListApi(firstTab.orgId);
    getDepartListFunc(firstTab.orgId);
  }

  // 从传入的 initialData 初始化选中数据和 filterType
  const newSelectedData = {};
  const newFilterTypeMap = {};

  // 获取第一个 tab 的初始过滤类型（如果传入数据有，否则默认 'departmentName'）
  // const firstTab = tabPaneList.value[0];
  const firstTabInitialItems = initialData[firstTab?.orgId] || [];
  const firstTabFilterType = firstTabInitialItems[0]?.filterType || 'departmentName';
  tabPaneList.value.forEach((tab) => {
    const initialItems = initialData[tab.orgId] || [];
    // 设置 filterType（优先使用传入数据的，否则默认'departmentName'）
    newFilterTypeMap[tab.orgId] = initialItems[0]?.filterType || firstTabFilterType;
    // 初始化选中数据（深拷贝避免污染原始数据）
    newSelectedData[tab.orgId] = initialItems.map((item) => ({
      ...item,
      orgId: tab.orgId,
      orgName: tab.orgName,
      type: tab.type,
      displayText: item.displayText || renderDisplayText(item),
      filterType: item.filterType || newFilterTypeMap[tab.orgId],
    }));
  });

  // 批量更新状态
  filterTypeMap.value = newFilterTypeMap;
  selectedData.value = newSelectedData;

  // 初始化过滤类型
  const hasInitialData = data.length > 0;
  if (hasInitialData) {
    const firstItemWithFilterType = data.find((item) => item.filterType);
    if (firstItemWithFilterType) {
      enforcedFilterType.value = firstItemWithFilterType.filterType;
      // 强制所有 tab 使用相同的 filterType
      Object.keys(filterTypeMap.value).forEach((orgId) => {
        filterTypeMap.value[orgId] = enforcedFilterType.value;
      });
    }
  }
};
defineExpose({ open });
const emit = defineEmits(['confirm']);
/** 确认提交选中项 */
const confirm = () => {
  const selectedText = Object.values(selectedData.value)
    .flat()
    .map((item) => item.displayText)
    .join('、');
  const rawData = Object.values(selectedData.value).flat();
  if (rawData.length === 0) {
    ElMessage.warning('请选择人员/岗位/部门');
    return;
  }
  emit('confirm', {
    rawData: rawData,
    displayText: selectedText,
  });
  visible.value = false;
};

/** 重置搜索框 */
const reset = () => {
  selectedData.value = {}; // 清空已选数据
  // originData.value = []; // 清空原始数据
};
</script>
<template>
  <div>
    <el-dialog v-model="visible" title="选择人员" width="50%" top="5vh" @close="reset" header-class="chooseDialog-header" class="chooseDialog">
      <!-- Tabs -->
      <el-tabs v-model="activeTab" @tab-change="handleTabChange" class="internal-tabs">
        <el-tab-pane v-for="item in tabPaneList" :key="item.orgId" :label="item.orgCode" :name="item.orgId" />
      </el-tabs>

      <!-- 过滤方式 -->
      <el-radio-group v-model="filterTypeMap[activeTab]" class="mb-3" :disabled="hasSelectedData">
        <el-radio value="departmentName">按部门</el-radio>
        <el-radio value="postName">按岗位</el-radio>
        <el-radio value="name">按人员</el-radio>
      </el-radio-group>

      <el-row :gutter="20">
        <!-- 左侧表格 -->
        <el-col :span="15">
          <el-table
            v-loading="loading"
            ref="tableRef"
            :data="originData"
            height="400"
            style="width: 100%"
            :row-key="(row) => row.id"
            @select="handleSelectionChange"
            @select-all="handleSelectionChange">
            <el-table-column type="selection" width="55" />
            <template v-if="currentFilterType === 'name'">
              <el-table-column label="姓名" prop="name" align="center" />
              <el-table-column label="手机号" prop="phoneNumber" align="center" />
            </template>
            <template v-else>
              <el-table-column :label="tableColumnTitle" align="center">
                <template #default="{ row }">
                  {{ row.displayText ?? renderDisplayText(row) }}
                </template>
              </el-table-column>
            </template>
          </el-table>
        </el-col>

        <!-- 右侧已选中标签 -->
        <el-col :span="9">
          <template v-for="tab in tabPaneList" :key="tab.orgId">
            <div v-if="selectedData[tab.orgId]?.length" class="mb-1 fw-semibold">
              {{ tab.orgCode }}
            </div>
            <div v-if="selectedData[tab.orgId]?.length" class="tag-group mb-3">
              <el-tag v-for="item in selectedData[tab.orgId]" :key="`${tab.orgId}-${item.id}`" closable @close="removeTag(tab.orgId, item)">
                {{ item.displayText }}
              </el-tag>
            </div>
          </template>
        </el-col>
      </el-row>

      <!-- Footer 按钮 -->
      <template #footer>
        <div class="flex justify-center">
          <el-button @click="visible = false">取消</el-button>
          <el-button type="primary" @click="confirm">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.fw-semibold {
  font-weight: 600;
}

:deep(.el-dialog__header.chooseDialog-header) {
  padding-bottom: 0 !important;
}
</style>
