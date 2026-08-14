<template>
  <DefaultDialog destroy-on-close v-model="visible" title="选择人员" width="50%" top="5vh" @close="reset">
    <!-- Tabs -->
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <el-tab-pane v-for="item in tabPaneList" :key="item.orgId" :label="item.orgCode" :name="item.orgId" />
    </el-tabs>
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
  </DefaultDialog>
</template>
<script setup>
import { ref, computed, nextTick, watch, watchEffect } from 'vue';
import { getGridTabList, getExpertList } from '@/data/gridManger/gridManger.js';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import DefaultDialog from '../DefaultDialog.vue';
import { orgPersonList } from '@/data/ManMachineManage/PersonnelManagementPage';
const props = defineProps({
  projectId: { type: String, required: true },
  selectedValues: { type: Object, default: () => ({}) },
  // 是否展示作业人员tab-仅施工身份
  showWorkerTab: {
    type: Boolean,
    default: true,
  },
  // 施工标段所属的监理标段
  jlUserBySg: {
    type: Boolean,
    default: false,
  },
  // 自定义标段
  customSection: {
    type: Boolean,
    default: false,
  },
  // 是否显示所有标段
  allSection: {
    type: Boolean,
    default: false,
  },
  // 筛选标段-customSection开启下生效
  orgIds: {
    type: Array,
    default: () => [],
  },
});
let { userIdentity } = storeToRefs(useUserStore());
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

/** 根据过滤方式返回列标题 */
const tableColumnTitle = computed(() =>
  filterTypeMap.value[activeTab.value] === 'departmentName'
    ? '部门名称'
    : filterTypeMap.value[activeTab.value] === 'postName'
      ? '岗位名称'
      : '姓名(手机号)'
);
const currentFilterType = computed(() => filterTypeMap.value[activeTab.value] || 'name');

/**
 * 计算当前 tab 的原始数据
 */
const originData = computed(() => originDataMap.value[activeTab.value] || []);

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

/** 获取 tab 列表 */
const getTabListApi = async () => {
  try {
    const { code, data } = await getGridTabList({ projectId: props.projectId });
    let tabData = [];
    if (props.customSection) {
      // 筛选指定标段
      tabData = (data || []).filter((item) => props.orgIds?.includes(item.orgId));
    } else if (props.allSection) {
      // 全部标段
      tabData = data || [];
    } else {
      // 根据身份显示标段-从上往下找
      tabData = createTabData(data);
    }
    if (code === 200 && tabData.length) {
      tabPaneList.value = tabData;
      activeTab.value = tabData[0].orgId; // 默认选中第一个 tab
      activeTabType.value = tabData[0].type; // 设置 tab 类型
      getExpertListApi(tabData[0].orgId); // 获取第一个 tab 的数据
    }
  } catch (e) {
    console.error('获取标签列表失败:', e);
  }
};
let tabMap = {
  // 建设身份-项目下所有标段
  CONSTRUCTION: (data) => {
    return data;
  },
  SUPERVISOR_UNIT: (data) => {
    // 监理身份-当前监理标段及所监理的施工标段
    let res = data.filter((item) => {
      let isJl = item.type == 'SUPERVISOR_SECTION' && item.orgId == userIdentity.value.orgId;
      let isSg = item.supervisorSectionId == userIdentity.value.orgId && item.type == 'CONSTRUCTION_COMPANY_SECTION';
      return isSg || isJl;
    });
    return res;
  },
  CONSTRUCTION_COMPANY: (data) => {
    if (props.jlUserBySg) {
      let res = [];
      // 施工所属监理标段人员
      let obj = data.find((item) => {
        return item.orgId == userIdentity.value.orgId;
      });
      if (obj.supervisorSectionId) {
        res = data.filter((item) => {
          return item.orgId == obj.supervisorSectionId;
        });
      }
      return [...res];
    } else {
      //施工身份-本标段
      let res = data.filter((item) => {
        return item.orgId == userIdentity.value.orgId;
      });
      // let {orgId,projectId} = userIdentity.value
      let workerTabs = { orgId: 'WORKER', type: 'WORKER', orgName: '施工作业人员' };
      return props.showWorkerTab ? [...res, workerTabs] : res;
    }
  },
};
// 构建tab数据
function createTabData(data) {
  if (userIdentity.value.type) {
    return tabMap[userIdentity.value.type](data);
  } else {
    return [];
  }
}
// 构建工人
async function getWorkerUser() {
  let res = await orgPersonList({
    projectId: userIdentity.value.projectId || '', // 项目ID
    orgId: userIdentity.value.orgId || '', // 组织ID
  });
  let rows = res.data.rows.map((item) => {
    return { ...item, name: item.fullName, phoneNumber: item.cellphone, isUser: false };
  });
  const currentSelected = [...(selectedData.value['WORKER'] || [])]; // 当前选中项
  const selectedMap = new Map(currentSelected.map((item) => [item.id, item])); // 转为 Map 方便查找
  // 合并数据：保留选中项的额外属性
  const merged = rows.map((row) => (selectedMap.has(row.id) ? { ...row, ...selectedMap.get(row.id) } : row));
  // 保留不在当前返回数据中的选中项（比如已被删除的）
  const missing = currentSelected.filter((item) => !rows.some((r) => r.id === item.id));
  originDataMap.value['WORKER'] = [...merged, ...missing]; // 更新原始数据
  await nextTick();
  syncTableSelection();
}
const loading = ref(false);
/**
 * 获取当前tab人员
 * @param {string} orgId - 组织 ID
 */
const getExpertListApi = async (orgId) => {
  if (orgId == 'WORKER') {
    await getWorkerUser();
  } else {
    loading.value = true;
    try {
      const { code, rows } = await getExpertList({ orgId, status: 'ACTIVE', approveStatus: 'APPROVAL', excludeIdentityTypes: ['WORKER'] });
      if (code === 200) {
        // 管理人员标记
        let tabUser = rows?.map((item) => {
          return { ...item, isUser: true };
        });
        const currentSelected = [...(selectedData.value[orgId] || [])]; // 当前选中项
        const selectedMap = new Map(currentSelected.map((item) => [item.id, item])); // 转为 Map 方便查找
        // 合并数据：保留选中项的额外属性
        const merged = tabUser.map((row) => (selectedMap.has(row.id) ? { ...row, ...selectedMap.get(row.id) } : row));
        // 保留不在当前返回数据中的选中项（比如已被删除的）
        const missing = currentSelected.filter((item) => !tabUser.some((r) => r.id === item.id));
        originDataMap.value[orgId] = [...merged, ...missing]; // 更新原始数据
        await nextTick();
        syncTableSelection();
      }
    } catch (e) {
      console.error('获取人员列表失败:', e);
    } finally {
      loading.value = false;
    }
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
      filterTypeMap.value[orgId] = 'name';
    }
    await getExpertListApi(orgId);
  }
};

/**
 * 打开对话框
 * @param {Object} data - 初始数据
 *
 */

const open = (data = []) => {
  visible.value = true;

  // 重置所有状态（确保每次打开都是干净的）
  activeTab.value = '';
  activeTabType.value = '';
  originDataMap.value = {};
  filterTypeMap.value = {};
  tabPaneList.value = [];
  // 构建初始化数据
  let initialData = createInitData(data || []);
  getTabListApi().then(() => {
    // 从传入的 initialData 初始化选中数据和 filterType
    const newSelectedData = {};
    const newFilterTypeMap = {};

    tabPaneList.value.forEach((tab) => {
      const initialItems = initialData[tab.orgId] || [];
      // 设置 filterType（优先使用传入数据的，否则默认'name'）
      newFilterTypeMap[tab.orgId] = initialItems[0]?.filterType || 'name';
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
defineExpose({ open });
const emit = defineEmits(['confirm']);
/** 确认提交选中项 */
const confirm = () => {
  let selectData = Object.values(selectedData.value).flat();
  let rawData = selectData.map(
    ({
      accountId,
      departmentId,
      departmentName,
      displayText,
      id,
      idNumber,
      isUser,
      name,
      orgCode,
      orgId,
      orgName,
      phoneNumber,
      postId,
      postName,
      projectId,
      projectName,
      type,
    }) => {
      return {
        accountId,
        departmentId,
        departmentName,
        displayText,
        id,
        idNumber,
        isUser,
        name,
        orgCode,
        orgId,
        orgName,
        phoneNumber,
        postId,
        postName,
        projectId,
        projectName,
        type,
      };
    }
  );
  const selectedText = rawData.map((item) => item.displayText).join('、');
  emit('confirm', {
    rawData: rawData || [],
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
