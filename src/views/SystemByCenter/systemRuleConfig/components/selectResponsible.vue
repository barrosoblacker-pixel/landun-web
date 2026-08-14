<script setup>
// TODO 此文件未被 ./rectifiedConfig.vue 使用，待确认是否需要删除
import { ref, computed, nextTick, watch, watchEffect } from 'vue';
import { getGridTabList, getExpertList } from '@/data/gridManger/gridManger.js';
import { useDepartmentPostOptions } from '@/composables/options/useDepartmentOptions';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());

const props = defineProps({
  projectId: { type: String, required: true },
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
  if (row.evenType === 'POST') {
    return row.postName;
  } else if (row.evenType === 'DEPARTMENT') {
    return row.departmentName;
  } else if (row.evenType === 'PEOPLE') {
    return row.identityName;
  }
  return row[type] ?? '';
};

/** 根据过滤方式返回列标题 */
const tableColumnTitle = computed(() =>
  filterTypeMap.value[activeTab.value] === 'departmentName'
    ? '部门名称'
    : filterTypeMap.value[activeTab.value] === 'postName'
      ? '岗位名称'
      : '姓名(手机号)'
);
const currentFilterType = computed(() => filterTypeMap.value[activeTab.value] || 'departmentName');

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
};
/**
 * 移除标签
 * @param {string} orgId - 组织 ID
 * @param {Object} row - 要移除的行数据
 */
const removeTag = (orgId, row) => {
  selectedData.value[orgId] = selectedData.value[orgId].filter((r) => r.id !== row.id);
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
      if (
        selectedData.value[activeTab.value]?.some((r) => {
          if (r.evenType === 'POST') {
            return r.postId === row.postId;
          } else if (r.evenType === 'DEPARTMENT') {
            return r.departmentId === row.departmentId;
          } else if (r.evenType === 'PEOPLE') {
            return r.identityId === row.id;
          }
          // 默认情况
          return r.id === row.id;
        })
      ) {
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

/** 获取 tab 列表 */
const getTabListApi = async () => {
  try {
    const { code, data } = await getGridTabList({ projectId: props.projectId });
    if (code === 200 && data.length) {
      tabPaneList.value = data;
      activeTab.value = data[0].orgId; // 默认选中第一个 tab
      activeTabType.value = data[0].type; // 设置 tab 类型
      getExpertListApi(data[0].orgId); // 获取第一个 tab 的数据
      getDepartListFunc(data[0].orgId); //部门列表
    }
  } catch (e) {
    console.error('获取标签列表失败:', e);
  }
};

/**
 * 获取当前tab人员
 * @param {string} orgId - 组织 ID
 */
const getExpertListApi = async (orgId) => {
  try {
    const { code, rows } = await getExpertList({ orgId, status: 'ACTIVE', excludeIdentityTypes: ['WORKER'], approvalStatus: 'APPROVAL' });
    if (code === 200) {
      const currentSelected = [...(selectedData.value[orgId] || [])]; // 当前选中项
      const selectedMap = new Map(currentSelected.map((item) => [item.id, item])); // 转为 Map 方便查找
      // const merged = rows.map((row) => (selectedMap.has(row.id) ? { ...row, ...selectedMap.get(row.id) } : row));
      // 保留不在当前返回数据中的选中项（比如已被删除的）
      // const missing = currentSelected.filter((item) => !rows.some((r) => r.id === item.id));
      // 合并数据：保留选中项的额外属性
      const merged = rows.map((row) => {
        // 查找匹配逻辑
        const findMatch = (item) => {
          if (item.evenType === 'POST') return item.postId === row.postId;
          if (item.evenType === 'DEPARTMENT') return item.departmentId === row.departmentId;
          if (row.identityId) {
            return item.id === row.identityId;
          }
          return item.id === row.id;
        };

        const matchedItem = Array.from(selectedMap.values()).find(findMatch);
        return matchedItem ? { ...row, ...matchedItem } : row;
      });
      // 保留不在当前返回数据中的选中项（比如已被删除的）
      const missing = currentSelected.filter((item) => !rows.some((r) => r.id === item.id));
      // 合并并去重
      const seenKeys = new Set();
      originDataMap.value[orgId] = [...merged, ...missing].filter((item) => {
        let key;
        if (item.evenType === 'POST') {
          key = `post-${item.postId}`;
        } else if (item.evenType === 'DEPARTMENT') {
          key = `dept-${item.departmentId}`;
        } else if (item.evenType === 'PEOPLE') {
          key = `people-${item.id}`;
        } else {
          key = `id-${item.id}`;
        }

        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          return true;
        }
        return false;
      });
      await nextTick();
      syncTableSelection();
    }
  } catch (e) {
    console.error('获取专家列表失败:', e);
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
  departmentQueryParams.value = projectOrgIdentityTypes.includes(userIdentity.value.type)
    ? { isShowAll: false, orgId: orgIdFn }
    : { isShowAll: false, supervisionId: userIdentity.value.supervisionId };
  await refreshDepartmentOptions(true);
  departmentList.value = sharedDepartmentList.value;
  postNameList.value = sharedPostNameList.value;
};

/**
 * 打开对话框
 * @param {Object} initialData - 初始数据
 */
const open = (initialData) => {
  visible.value = true;
  // 重置所有状态（确保每次打开都是干净的）
  activeTab.value = '';
  activeTabType.value = '';
  originDataMap.value = {};
  filterTypeMap.value = {};
  tabPaneList.value = [];

  getTabListApi().then(() => {
    // 从传入的 initialData 初始化选中数据和 filterType
    const newSelectedData = {};
    const newFilterTypeMap = {};
    tabPaneList.value.forEach((tab) => {
      const initialItems = initialData[tab.orgId] || [];
      // 设置 filterType（优先使用传入数据的，否则默认'departmentName'）
      newFilterTypeMap[tab.orgId] = initialItems[0]?.filterType || 'departmentName';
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

    if (tabPaneList.value.length) {
      // 激活第一个tab
      const firstTab = tabPaneList.value[0];
      activeTab.value = firstTab.orgId;
      activeTabType.value = firstTab.type;
      getExpertListApi(firstTab.orgId);
    }
  });
};
defineExpose({ open });
const emit = defineEmits(['confirm']);
/** 确认提交选中项 */
const confirm = () => {
  console.log('confirm selectedData ===>', selectedData.value);
  const selectedText = Object.values(selectedData.value)
    .flat()
    .map((item) => item.displayText)
    .join('、');
  emit('confirm', {
    rawData: selectedData.value,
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
  <el-dialog v-model="visible" title="选择人员" width="50%" top="5vh" @close="reset">
    <!-- Tabs -->
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <el-tab-pane v-for="item in tabPaneList" :key="item.orgId" :label="item.orgCode" :name="item.orgId" />
    </el-tabs>

    <!-- 过滤方式 -->
    <el-radio-group v-model="filterTypeMap[activeTab]" class="mb-3">
      <el-radio value="departmentName">按部门</el-radio>
      <el-radio value="postName">按岗位</el-radio>
      <el-radio value="name">按人员</el-radio>
    </el-radio-group>

    <el-row :gutter="20">
      <!-- 左侧表格 -->
      <el-col :span="15">
        <el-table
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
</style>
