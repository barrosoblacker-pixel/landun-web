<template>
  <DefaultDialog destroy-on-close v-model="visible" :title="'选择人员'" width="50%" top="5vh" @close="reset">
    <div class="flex mb-3 items-center">
      <span class="mr-3">选择类型：</span>
      <el-radio-group v-model="personType" @change="handlePersonTypeChange">
        <el-radio label="all" v-if="isShowAll">全部人员</el-radio>
        <el-radio label="manager" v-if="isShowManager">管理人员</el-radio>
        <el-radio label="worker" v-if="isShowWorker">施工作业人员</el-radio>
      </el-radio-group>
    </div>

    <!-- Tabs（标段） -->
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <el-tab-pane v-for="item in tabPaneList" :key="item.orgId" :label="item.orgCode" :name="item.orgId" />
    </el-tabs>

    <el-row :gutter="20">
      <!-- 左侧表格 -->
      <el-col :span="15">
        <div class="flex mb-3 justify-between gap-1">
          <inputSearch
            class="search-input"
            v-model="likeName"
            input-width="200px"
            :hintText="'姓名'"
            @search-change="getExpertListApi(activeTab)"
            @search-click="getExpertListApi(activeTab)">
          </inputSearch>
        </div>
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

          <!-- 姓名列：全部人员时备注类型 -->
          <el-table-column label="姓名" align="center" show-overflow-tooltip>
            <template #default="{ row }">
              <span>
                {{ row.name || row.fullName }}
                <!-- 仅全部人员类型显示备注 -->
                <template v-if="personType === 'all'"> ({{ row.isUser ? '管理人员' : '施工作业人员' }}) </template>
              </span>
            </template>
          </el-table-column>

          <!-- 管理人员专属列：全部/管理类型显示 -->
          <el-table-column
            v-if="personType === 'manager' || personType === 'all'"
            label="手机号"
            prop="phoneNumber"
            align="center"
            show-overflow-tooltip>
            <template #default="{ row }">
              <span>{{ row.isUser ? row.phoneNumber || row.phone || row.cellphone || '-' : '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="personType === 'manager' || personType === 'all'"
            label="部门"
            prop="departmentName"
            align="center"
            show-overflow-tooltip>
            <template #default="{ row }">
              <span>{{ row.isUser ? row.departmentName || '-' : '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="personType === 'manager' || personType === 'all'" label="岗位" prop="postName" align="center" show-overflow-tooltip>
            <template #default="{ row }">
              <span>{{ row.isUser ? row.postName || '-' : '-' }}</span>
            </template>
          </el-table-column>

          <!-- 作业人员专属列：全部/作业类型显示 -->
          <el-table-column
            v-if="personType === 'worker' || personType === 'all'"
            label="施工队伍"
            prop="constructionName"
            align="center"
            show-overflow-tooltip>
            <template #default="{ row }">
              <span>{{ row.isUser ? '-' : row.constructionName || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="personType === 'worker' || personType === 'all'"
            label="施工班组"
            prop="teamName"
            align="center"
            show-overflow-tooltip>
            <template #default="{ row }">
              <span>{{ row.isUser ? '-' : row.teamName || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column
            v-if="personType === 'worker' || personType === 'all'"
            label="作业工种"
            prop="occupationName"
            align="center"
            show-overflow-tooltip>
            <template #default="{ row }">
              <span>{{ row.isUser ? '-' : row.occupationName || '-' }}</span>
            </template>
          </el-table-column>

          <!-- 通用列（非name过滤类型）- 保留原有逻辑 -->
          <template v-if="currentFilterType !== 'name'">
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
          <div v-if="getSelectedDataByOrg(tab.orgId).length" class="mb-1 fw-semibold">
            {{ tab.orgCode }}
          </div>
          <div v-if="getSelectedDataByOrg(tab.orgId).length" class="tag-group mb-3">
            <el-tag
              v-for="item in getSelectedDataByOrg(tab.orgId)"
              :key="`${tab.orgId}-${item.id}-${item.personType}`"
              closable
              @close="removeTag(tab.orgId, item)">
              {{ item.displayText }}
            </el-tag>
          </div>
        </template>
      </el-col>
    </el-row>

    <template #footer>
      <div class="flex justify-center">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="confirm">确定</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { ref, computed, nextTick, watch } from 'vue';
import inputSearch from '@/components/biz/inputSearch.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { createSectionTabs } from '@/components/biz/PersonnelSelection/tool.js';
import { getSectionByProjectService } from '@/data/personnelSelection.js';
import { getUnitPersonList } from '@/data/globalData';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';

// ========== Props 扩展：支持传入人员类型 ==========
const props = defineProps({
  projectId: { type: String },
  customSection: {
    type: Boolean,
    default: false,
  },
  isShowAll: {
    type: Boolean,
    default: true,
  },
  isShowManager: {
    type: Boolean,
    default: true,
  },
  isShowWorker: {
    type: Boolean,
    default: true,
  },
  initPersonType: {
    type: String,
    default: 'manager',
    // validator: (val) => ['worker', 'manager', 'all'].includes(val),
  },
  dialogTitle: {
    type: String,
    default: '选择人员',
  },
  longLength: {
    type: Number,
    default: 0,
  },
});
const likeName = ref('');
// ========== 基础状态 ==========
let { userIdentity } = storeToRefs(useUserStore());
const visible = ref(false);
const searchForm = ref({});
const activeTab = ref('');
const activeTabType = ref('');
const tableRef = ref(null);
const loading = ref(false);

// ========== 核心新增：人员类型管理 ==========
const personType = ref(props.initPersonType);

// ========== 数据存储：统一格式 selectedData[orgId][personType] ==========
const originDataMap = ref({}); // 原始数据：originDataMap[orgId][personType]
const filterTypeMap = ref({});
const selectedData = ref({}); // 选中数据：selectedData[orgId][personType]
const tabPaneList = ref([]);

// ========== 核心：统一获取选中数据（格式完全一致） ==========
const getCurrentSelectedDataByOrg = (orgId) => {
  // 统一返回 selectedData[orgId][personType]，兜底为空数组
  return Array.isArray(selectedData.value[orgId]?.[personType.value]) ? selectedData.value[orgId][personType.value] : [];
};

const getSelectedDataByOrg = (orgId) => {
  const orgSelected = selectedData.value[orgId] || {};
  const selectedList = Object.entries(orgSelected).flatMap(([type, list]) => {
    return Array.isArray(list) ? list.map((item) => ({ ...item, personType: item.personType || type })) : [];
  });

  return Array.from(new Map(selectedList.map((item) => [`${item.personType}-${item.identityId || item.id}`, item])).values());
};

// ========== 核心：原始数据计算属性（统一格式） ==========
const originData = computed(() => {
  if (!activeTab.value) return [];

  // 直接返回 originDataMap[orgId][personType]，兜底为空数组
  return Array.isArray(originDataMap.value[activeTab.value]?.[personType.value]) ? originDataMap.value[activeTab.value][personType.value] : [];
});

// 当前Tab的过滤类型
const currentFilterType = computed(() => {
  if (!activeTab.value) return 'name';
  return filterTypeMap.value[activeTab.value]?.[personType.value] || 'name';
});

// 表格列标题
const tableColumnTitle = computed(() => {
  const type = currentFilterType.value;
  if (personType.value === 'all') {
    return type === 'departmentName' ? '部门名称' : type === 'postName' ? '岗位名称' : '人员姓名';
  }
  if (personType.value === 'worker') {
    return type === 'departmentName' ? '部门名称' : type === 'postName' ? '岗位名称' : '姓名(手机号)';
  } else {
    return type === 'departmentName' ? '部门名称' : type === 'postName' ? '岗位名称' : '管理人员姓名';
  }
});

// ========== 核心方法：渲染展示文本 ==========
const renderDisplayText = (row) => {
  const type = currentFilterType.value;
  if (personType.value === 'all') {
    if (row.isUser) {
      return row[type] || row.name || `${row.fullName}(${row.phone || row.cellphone || ''})`;
    } else {
      return row[type] || row.name || `${row.fullName}(${row.cellphone || ''})`;
    }
  }
  if (personType.value === 'worker') {
    return row[type] || row.name || `${row.fullName}(${row.cellphone || ''})`;
  } else {
    return row[type] || row.name || `${row.fullName}(${row.phone || row.cellphone || ''})`;
  }
};

// 获取作业人员列表
async function getWorkerUser(orgId) {
  searchForm.value.fullName = likeName.value;
  let res = await getUnitPersonList({
    ...searchForm.value,
    projectId: userIdentity.value.projectId || '',
    orgIds: [orgId],
    inOutStatus: ['IN'],
  });

  let rows = res.data.map((item) => ({
    ...item,
    name: item.fullName,
    phoneNumber: item.cellphone,
    isUser: false, // 标记为作业人员
    personType: 'worker', // 新增：标记人员类型
  }));
  return rows;
}

// 获取管理人员列表
async function getManagerUser(orgId) {
  searchForm.value.name = likeName.value;
  let res = await getIdentityList({
    ...searchForm.value,
    projectId: userIdentity.value.projectId || '',
    orgIds: [orgId],
    status: 'ACTIVE',
    excludeIdentityTypes: ['WORKER'],
    approvalStatus: 'APPROVAL',
  });
  let rows = res.rows.map((item) => ({
    ...item,
    isUser: true, // 标记为管理人员
    personType: 'manager', // 新增：标记人员类型
  }));
  return rows;
}

// ========== 核心：加载数据（统一存储格式） ==========
const getExpertListApi = async (orgId) => {
  if (!orgId) return;
  loading.value = true;

  try {
    // 初始化基础结构
    if (!originDataMap.value[orgId]) originDataMap.value[orgId] = {};
    if (!filterTypeMap.value[orgId]) filterTypeMap.value[orgId] = {};
    if (!selectedData.value[orgId]) selectedData.value[orgId] = {};

    let targetRows = [];
    // 根据人员类型加载对应数据
    if (personType.value === 'all') {
      // all类型：合并管理人员+作业人员
      const [managerRows, workerRows] = await Promise.all([getManagerUser(orgId), getWorkerUser(orgId)]);
      targetRows = [...managerRows, ...workerRows];
      // 去重
      targetRows = Array.from(new Map(targetRows.map((item) => [item.id, item])).values());
    } else if (personType.value === 'worker') {
      // worker类型：仅加载作业人员
      targetRows = await getWorkerUser(orgId);
    } else if (personType.value === 'manager') {
      // manager类型：仅加载管理人员
      targetRows = await getManagerUser(orgId);
    }

    // 统一存储：originDataMap[orgId][personType]
    originDataMap.value[orgId][personType.value] = targetRows;
    // 初始化过滤类型
    if (!filterTypeMap.value[orgId][personType.value]) {
      filterTypeMap.value[orgId][personType.value] = 'name';
    }

    await nextTick();
    syncTableSelection();
  } catch (e) {
    console.error(`获取${personType.value}类型人员数据失败:`, e);
  } finally {
    loading.value = false;
  }
};

// ========== 勾选同步（统一格式） ==========
const syncTableSelection = () => {
  nextTick(() => {
    if (!tableRef.value || !activeTab.value) return;
    tableRef.value.clearSelection();

    // 统一获取选中数据：selectedData[orgId][personType]
    const selectedItems = personType.value === 'all' ? getSelectedDataByOrg(activeTab.value) : getCurrentSelectedDataByOrg(activeTab.value);

    // 匹配勾选（兼容identityId和id）
    originData.value.forEach((row) => {
      if (selectedItems.some((r) => r.identityId === row.id || r.id === row.id)) {
        tableRef.value.toggleRowSelection(row, true);
      }
    });
  });
};

// ========== 处理表格勾选变化（统一存储格式） ==========
const handleSelectionChange = (rows) => {
  const currentOrgId = activeTab.value;
  if (!currentOrgId) return;

  // 初始化选中数据结构
  if (!selectedData.value[currentOrgId]) selectedData.value[currentOrgId] = {};

  // 统一存储：selectedData[orgId][personType]
  const mergedList = rows.map((row) => ({
    ...row,
    displayText: row.displayText || renderDisplayText(row),
    filterType: currentFilterType.value,
    personType: row.personType || personType.value, // 保留人员类型
    identityId: row.identityId || row.id, // 兼容标识字段
    orgId: currentOrgId,
  }));

  // 去重后存储
  selectedData.value[currentOrgId][personType.value] = Array.from(new Map(mergedList.map((item) => [item.id, item])).values());
};

// ========== 移除标签（统一格式） ==========
const removeTag = (orgId, row) => {
  if (!selectedData.value[orgId]) return;

  const rowIdentityId = row.identityId || row.id;
  const rowPersonType = row.personType;

  Object.keys(selectedData.value[orgId]).forEach((type) => {
    selectedData.value[orgId][type] = selectedData.value[orgId][type].filter((item) => {
      const itemIdentityId = item.identityId || item.id;
      const itemPersonType = item.personType || type;
      return itemIdentityId !== rowIdentityId || itemPersonType !== rowPersonType;
    });
  });

  syncTableSelection();
};

// ========== Tab/人员类型切换 ==========
const handlePersonTypeChange = () => {
  searchForm.value = {};
  if (activeTab.value) {
    getExpertListApi(activeTab.value);
  }
};

const handleTabChange = async (orgId) => {
  searchForm.value = {};
  const currentTab = tabPaneList.value.find((item) => item.orgId === orgId);
  if (currentTab) {
    activeTab.value = orgId;
    activeTabType.value = currentTab.type;
    await getExpertListApi(orgId);
  }
};

// ========== 初始化 ==========
const getTabListApi = async () => {
  try {
    const { code, data } = await getSectionByProjectService({ projectId: props.projectId });
    let tabData = [];
    if (props.customSection) {
      tabData = emit('createSectionDta', data);
    } else {
      tabData = createSectionTabs(data, userIdentity.value, personType.value);
    }
    if (code === 200 && tabData.length) {
      tabPaneList.value = tabData;
      activeTab.value = tabData[0].orgId;
      activeTabType.value = tabData[0].type;
      getExpertListApi(tabData[0].orgId);
    }
  } catch (e) {
    console.error('获取标签列表失败:', e);
  }
};

function createInitData(data) {
  return data.reduce((result, item) => {
    const key = item.orgId;
    const type = props.initPersonType === 'all' ? 'all' : item.personType || personType.value;
    if (!result[key]) result[key] = {};
    if (!result[key][type]) result[key][type] = [];
    result[key][type].push({ ...item });
    return result;
  }, {});
}

const open = (data = [], currentPersonType) => {
  visible.value = true;
  activeTabType.value = '';
  originDataMap.value = {};
  filterTypeMap.value = {};
  selectedData.value = {};
  tabPaneList.value = [];
  personType.value = currentPersonType || props.initPersonType;
  const initialData = createInitData(data || []);

  getTabListApi().then(async () => {
    tabPaneList.value.forEach((tab) => {
      const orgId = tab.orgId;
      // 初始化结构
      if (!filterTypeMap.value[orgId]) filterTypeMap.value[orgId] = {};
      if (!selectedData.value[orgId]) selectedData.value[orgId] = {};

      Object.keys(initialData[orgId] || {}).forEach((type) => {
        // 初始化过滤类型
        filterTypeMap.value[orgId][type] = initialData[orgId]?.[type]?.[0]?.filterType || 'name';
        // 初始化选中数据（统一格式）
        selectedData.value[orgId][type] = (initialData[orgId]?.[type] || []).map((item) => ({
          ...item,
          orgId,
          orgName: tab.orgName,
          type: tab.type,
          displayText: item.displayText || renderDisplayText(item),
          filterType: item.filterType || 'name',
          personType: item.personType || type,
          identityId: item.identityId || item.id,
        }));
      });

      if (!filterTypeMap.value[orgId][personType.value]) {
        filterTypeMap.value[orgId][personType.value] = 'name';
      }
    });

    if (tabPaneList.value.length) {
      const firstTab = tabPaneList.value[0];
      activeTab.value = firstTab.orgId;
      activeTabType.value = firstTab.type;
      await getExpertListApi(firstTab.orgId);
      // 强制触发勾选同步
      await nextTick();
      syncTableSelection();
    }
  });
};

// ========== 确认提交（统一格式） ==========
const emit = defineEmits(['confirm', 'createSectionDta']);
const confirm = () => {
  let selectData = [];
  // 统一遍历：selectedData[orgId][personType]，提交所有已选类型
  Object.keys(selectedData.value).forEach((orgId) => {
    selectData = [...selectData, ...getSelectedDataByOrg(orgId)];
  });

  const rawData = selectData.map((item) => ({
    userId: item.accountId,
    identityId: item.identityId || item.id,
    name: item.name,
    orgId: item.orgId,
    projectId: item.projectId,
    type: item.type ? item.type : 'WORKER',
    displayText: item.displayText,
    personType: item.personType || personType.value,
  }));

  const selectedText = rawData.map((item) => item.displayText).join('、');
  if (props.longLength != 0) {
    if (rawData.length != 0) {
      if (rawData.length > props.longLength) {
        ElMessage.error(`最多选择${props.longLength}人`);
        return;
      }
    }
  }

  emit('confirm', {
    rawData: rawData || [],
    displayText: selectedText,
    personType: personType.value,
  });
  visible.value = false;
};

// ========== 重置 ==========
const reset = async () => {
  visible.value = false;

  activeTabType.value = '';
  originDataMap.value = {};
  filterTypeMap.value = {};
  selectedData.value = {};
  tabPaneList.value = [];

  searchForm.value = {};

  await nextTick();
};

// ========== 监听 ==========
watch([originData, activeTab, personType], syncTableSelection, { immediate: true, deep: true });

watch(
  () => props.initPersonType,
  (newVal) => {
    personType.value = newVal;
    if (activeTab.value) {
      getExpertListApi(activeTab.value);
    }
  },
  { immediate: true }
);

defineExpose({ open });
</script>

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
