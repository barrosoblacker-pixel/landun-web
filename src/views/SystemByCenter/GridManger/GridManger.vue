<!-- 网格管理主页面 -->
<script setup>
import { ref, markRaw, onMounted, watch, computed } from 'vue';
import EpCirclePlusFilled from '~icons/ep/circle-plus-filled';
import AddGridDialog from './components/addGridDialog.vue';
import GridCard from './components/gridCard.vue';
import AllGrid from './components/allGrid.vue';
import ConfigDetail from './components/configDetail.vue';
import SelectGrid from './components/selectGrid.vue';
import {
  getGridCardList,
  editGridCardlist,
  deleteGridCardlist,
  configList,
  getPlanList,
  getBscSpecialSchemeList,
  getWorkCrewList,
} from '@/data/gridManger/gridManger.js';
import { dictDataList } from '@/data/dict/dict';
import { getDeviceService } from '@/data/ManMachineManage/deviceManage';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { clearGridOptionsCache } from '@/composables/options/useGridOptions.js';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const dialogRef = ref();
const selectedCardId = ref(null);
const loading = ref(false);
const updateLoading = ref(false);
const configData = ref([]);
const planlistAllData = ref([]);
const planlistSelectData = ref([]);
const configListItem = ref({});
const currentRightComponent = ref(markRaw(AllGrid)); // 新增：控制右侧显示的组件
const addGrid = () => {
  dialogRef.value.open();
};
// 点击网格卡片的时候调用接口获取网格卡片详情
const handleCardSelect = async (item, date) => {
  unitTreeList.value = item.riskUnitTree || []; //单元树
  updateLoading.value = true;
  configListItem.value = { ...item };
  selectedCardId.value = item.id; // 只存储选中卡片的ID
  currentRightComponent.value = markRaw(SelectGrid); // 选中卡片时默认显示AllGrid
  try {
    const params = {
      orgId: item.orgId,
      projectId: item.projectId,
      gridMgmtId: item.id,
    };
    if (date) {
      const [startTime, endTime] = date;
      params.startTime = startTime;
      params.endTime = endTime;
    }
    const res = await getPlanList(params);
    if (res.code === 200) {
      planlistSelectData.value = res.data;
    }
  } catch (error) {
    console.log(error);
  } finally {
    updateLoading.value = false;
  }
};
// 默认获取一次全部网格卡片数据
const getplanlistAllData = async (date) => {
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const params = {
    orgIds: orgList.value.map((item) => item.id).length ? orgList.value.map((item) => item.id) : orgId ? [orgId] : [],
    orgId: orgId,
    projectId: projectId,
    planTime: getCurrentDate(),
  };
  // 因为编辑过后要重新查一下选中的时间的数据
  if (date?.date) {
    params.planTime = date.date;
  } else {
    params.planTime = allGridRef.value.selectedDate;
  }
  updateLoading.value = true;
  try {
    const res = await getPlanList(params);
    if (res.code === 200) {
      planlistAllData.value = res.data;
    }
  } catch (error) {
    console.log(error);
  } finally {
    updateLoading.value = false;
  }
};

const handleConfig = async (item) => {
  updateLoading.value = true;
  configListItem.value = { ...item };
  try {
    const params = {
      gridMgmtId: item.id,
      orgId: item.orgId,
      projectId: item.projectId,
    };
    const res = await configList(params);
    configData.value = res.data;
  } catch (error) {
    console.log(error);
  } finally {
    updateLoading.value = false;
  }
  selectedCardId.value = item.id;
  currentRightComponent.value = markRaw(ConfigDetail); // 点击配置时显示ConfigDetail
};
// 处理返回事件
const handleBackFromConfig = () => {
  currentRightComponent.value = markRaw(AllGrid); // 切换回AllGrid组件
  selectedCardId.value = null; // 清空选中的卡片ID
  getCardListData();
};
const gridData = ref([]);
const unitTreeList = ref([]); //关联的单元树
const getCardListData = async () => {
  loading.value = true;
  try {
    const params = {
      orgId: orgId,
      projectId: projectId,
      orgIds: orgList.value.map((item) => item.id).length ? orgList.value.map((item) => item.id) : orgId ? [orgId] : [],
    };
    const res = await getGridCardList(params);
    gridData.value = res.data;
  } catch (error) {
    ElMessage.error(error.message || '未知错误');
    gridData.value = [];
  } finally {
    loading.value = false;
  }
};

// 切换状态
const handleStatusChange = async (item, newStatus) => {
  try {
    const params = {
      id: item.id,
      orgId: item.orgId,
      projectId: item.projectId,
      gridName: item.gridName,
      workContent: item.workContent,
      status: newStatus,
      riskUnitIds: item.riskUnitIds || [],
    };
    await editGridCardlist(params);
    clearGridOptionsCache();
    getCardListData();
  } catch (err) {
    console.log(err);
  }
};

const handleDelete = async (item) => {
  const params = [item.id];
  try {
    await deleteGridCardlist(params);
    clearGridOptionsCache();
    await getCardListData();
    await getplanlistAllData();
    currentRightComponent.value = markRaw(AllGrid); // 切换回AllGrid组件
  } catch (err) {
    console.log(err);
  }
};
// 在网格管理主页面中添加 refresh 处理
const handleRefresh = async (value) => {
  if (value.type === 'config') {
    handleConfig(value.item);
  } else if (value.type === 'drawer') {
    // drawer 新增计划保存刷新
    handleCardSelect(value.item);
  } else if (value.type === 'dateChange') {
    // 处理配置页面日期变化的情况
    handleCardSelect(value.item, value.dateRange);
  } else if (value.type === 'allGridEdit') {
    getplanlistAllData(value);
  } else {
    getCardListData();
  }
};
// 处理新增成功事件
const handleAddSuccess = () => {
  clearGridOptionsCache();
  getCardListData();
  getplanlistAllData();
  currentRightComponent.value = markRaw(AllGrid); // 重置右侧显示
};

// 获取计划中的配置 选项
const projectList = ref([]);
const getProjectList = async () => {
  const params = {
    orgId: orgId,
    orgIds: orgId ? [orgId] : [],
  };
  const res = await getBscSpecialSchemeList(params);
  if (res.code === 200) {
    projectList.value = res.rows.map((item) => ({
      name: item.name,
      id: item.id,
    }));
  }
};

const deviceList = ref([]);
const getDevice = async () => {
  const params = {
    inoutStatus: ['1'],
  };
  const res = await getDeviceService(params);
  if (res.code === 200) {
    deviceList.value = res.data.rows.map((item) => ({
      name: item.name,
      id: item.id,
    }));
  }
};
const level1Names = ref([]);
const level2Names = ref([]);
const getworkList = async () => {
  const params = {
    status: true,
    orgId: orgId,
    orgIds: orgId ? [orgId] : [],
  };
  const res = await getWorkCrewList(params);
  if (res.code === 200) {
    level1Names.value = res.data.map((item) => ({
      crewName: item.crewName,
      id: item.id,
    }));
    level2Names.value = res.data.flatMap((item) =>
      item.children
        ? item.children.map((child) => ({
            id: child.id,
            crewName: child.crewName,
            parentId: item.id,
          }))
        : []
    );
  }
};

// 危险作业
const workIdDic = ref([]);
const getDicDataList = async () => {
  const obj = {
    dictCode: 'sys_special_construction_plan',
    delFlag: true,
  };
  const { data } = await dictDataList(obj);
  workIdDic.value = data?.map((item) => ({
    id: item.id,
    name: item.name,
  }));
};

const init = async () => {
  getCardListData();
  getplanlistAllData();
  getProjectList();
  getDevice();
  getworkList();
  getDicDataList();
};
onMounted(() => {
  init();
});

watch(
  () => orgList.value,
  () => {
    getCardListData();
    getplanlistAllData();
    currentRightComponent.value = markRaw(AllGrid);
  },
  { deep: true }
);

const currentComponentProps = computed(() => {
  if (currentRightComponent.value === ConfigDetail) {
    return {
      configData: configData.value,
      configListItem: configListItem.value,
      gridData: gridData.value,
      onRefresh: handleRefresh,
    };
  } else if (currentRightComponent.value === SelectGrid) {
    return {
      planlistSelectData: planlistSelectData.value,
      configListItem: configListItem.value,
      deviceList: deviceList.value,
      workIdDic: workIdDic.value,
      level1Names: level1Names.value,
      level2Names: level2Names.value,
      projectList: projectList.value,
      onRefresh: handleRefresh,
    };
  } else if (currentRightComponent.value === AllGrid) {
    return {
      planlistAllData: planlistAllData.value,
      configListItem: configListItem.value,
      deviceList: deviceList.value,
      workIdDic: workIdDic.value,
      level1Names: level1Names.value,
      level2Names: level2Names.value,
      projectList: projectList.value,
      onRefresh: handleRefresh,
    };
  }
  return {};
});
const allGridRef = ref(null); //的allGridRef.value.selectedDate 是组件选中的时间
</script>
<template>
  <div class="w-full h-full flex gridMangerContainer">
    <div class="h-full gridMangerContainer_left" v-loading="loading">
      <div class="h-full flex flex-col">
        <!-- 新增flex布局 -->
        <div class="p-4 sticky top-0 bg-white z-10">
          <!-- 固定标题栏 -->
          <div class="p-2 text-[#000000] flex justify-start items-center">
            网格管理
            <el-icon color="#0F79F0" size="20" class="cursor-pointer ml-2" @click="addGrid" v-permission="'systemCenter:gridManger:addgrid'">
              <EpCirclePlusFilled />
            </el-icon>
          </div>
        </div>

        <!-- 可滚动内容区域 -->
        <div class="flex-1 overflow-y-auto p-4 pt-0">
          <!-- 添加滚动 -->
          <grid-card
            v-for="item in gridData"
            :key="item.id"
            :is-selected="selectedCardId === item.id"
            :data="item"
            @update:status="(status) => handleStatusChange(item, status)"
            @success="handleAddSuccess"
            @delete="() => handleDelete(item)"
            @select="handleCardSelect(item)"
            @config="handleConfig(item)"
            class="mb-1 grid-list" />

          <!-- 空状态提示 -->
          <div v-if="!loading && gridData.length === 0" class="text-gray-400 text-center py-10">暂无网格数据</div>
        </div>
      </div>
    </div>
    <div class="h-full gridMangerContainer_right" v-loading="updateLoading">
      <keep-alive>
        <component
          ref="allGridRef"
          :is="currentRightComponent"
          v-bind="currentComponentProps"
          :unitTreeList="unitTreeList"
          @back="handleBackFromConfig" />
      </keep-alive>
    </div>
  </div>
  <AddGridDialog ref="dialogRef" @success="handleAddSuccess" />
</template>
<style scoped>
.gridMangerContainer {
  height: calc(100vh - 60px); /* 根据实际布局调整 */
}

.gridMangerContainer_left {
  border-radius: 20px;
  background-color: white;
  width: 25%;
  margin-right: 10px;
  display: flex;
  flex-direction: column;
  overflow: hidden; /* 隐藏内部溢出 */
}

/* 滚动条样式 */
.gridMangerContainer_left ::-webkit-scrollbar {
  width: 6px;
}
.gridMangerContainer_left ::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}
.gridMangerContainer_left ::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

.gridMangerContainer_right {
  border-radius: 20px;
  width: 75%;
  background-color: white;
  overflow: hidden;
}
.grid-list {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  /* padding-bottom: 50px; */
}
</style>
