<script setup>
import { ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import EpCirclePlusFilled from '~icons/ep/circle-plus-filled';
import { Delete } from '@element-plus/icons-vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import AddConfigDrawer from './configComponents/addConfigDrawer.vue';
import { addPlan, editPlan, getPlanDetailsList, delPla } from '@/data/gridManger/gridManger.js';
import GridCommonCard from './gridCommonCard.vue';
import ViewEditplan from './configComponents/viewEditplan.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const props = defineProps({
  unitTreeList: {
    type: Array,
    default: () => [],
  },
  planlistSelectData: {
    type: Array,
    default: () => [],
  },
  configListItem: {
    type: Object,
    default: () => ({}),
  },
  deviceList: {
    type: Array,
    default: () => [],
  },
  projectList: {
    type: Array,
    default: () => [],
  },
  level1Names: {
    type: Array,
    default: () => [],
  },
  level2Names: {
    type: Array,
    default: () => [],
  },
  workIdDic: {
    type: Array,
    default: () => [],
  },
  onRefresh: Function,
});
const emit = defineEmits(['back']); // 定义返回事件
const drawerRef = ref(null);
const timeValue = ref('');
const localPlanlistData = ref([]);

const allChildrenStatus = (level) => {
  if (!level.childrenConfig || level.childrenConfig.length === 0) {
    return false; // 如果没有 childrenConfig，默认显示
  }
  return level.childrenConfig.every((child) => child.status === '0');
};

// 打开抽屉的方法
const openDrawer = () => {
  // drawerRef.value.open(contentDrawer.value ?? undefined);
  drawerRef.value.open();
};
const handleClose = () => {
  emit('back'); // 触发返回事件
};
const handleSave = async (data) => {
  const params = {
    ...data,
    startTime: timeValue.value[0],
    endTime: timeValue.value[1],
    gridMgmtId: props.configListItem.id,
    orgId: props.configListItem.orgId,
    projectId: props.configListItem.projectId,
  };
  const res = await addPlan(params);
  if (res.code === 200) {
    ElMessage.success('添加成功');
    drawerRef.value.close();
    if (props.onRefresh) {
      await props.onRefresh({
        type: 'drawer',
        item: props.configListItem,
      });
    }
  } else {
    ElMessage.error('添加失败');
  }
  drawerRef.value.close();
};
const handleDateChange = (value) => {
  if (props.onRefresh) {
    props.onRefresh({
      type: 'dateChange',
      dateRange: value,
      item: props.configListItem,
    });
  }
};
const checkEditDisabledOrgId = (child) => {
  const chargePersonParse = JSON.parse(child.chargePerson);
  if (chargePersonParse) {
    const allIds = chargePersonParse.map((item) => item.id);
    if (allIds.includes(userIdentity.value?.id) || allIds.includes(userIdentity.value?.departmentId) || allIds.includes(userIdentity.value?.postId)) {
      return false;
    }
  }
  return true;
};
const checkEditDisabled = (child, level, gridData) => {
  const configs = gridData.configs || [];
  const levelIndex = configs.findIndex((cfg) => cfg.id === level.id);
  // 如果是第一个层级，直接允许编辑
  if (levelIndex === 0) return false;
  // 递归检查上级层级
  let currentIndex = levelIndex;
  while (currentIndex > 0) {
    const prevLevel = configs[currentIndex - 1];
    // 如果没有上一层级或子配置为空，视为未填写
    if (!prevLevel || !prevLevel.childrenConfig || prevLevel.childrenConfig.length === 0) {
      return true;
    }
    // 检查当前层级是否所有字段status都为0
    const allStatusZero = prevLevel.childrenConfig.every((item) => item.status === '0');
    if (!allStatusZero) {
      // 如果当前层级不是所有status都为0，则检查是否已填写
      const isPrevFilled = prevLevel.childrenConfig.every((item) => {
        // 如果status为1是打开了可配置的按钮
        if (item.status === '1') {
          if (['PROJECT', 'DANGEROUS_OPERATION', 'INVOLVE_DEVICE', 'INVOLVE_CONSTRUCTION'].includes(item.code)) {
            return !!item.associated;
          } else if (item.code === 'WORK_PLAN') {
            // 对于WORK_PLAN类型，不检查content是否为空
            return true;
          } else {
            // 其他类型仍然需要检查content
            return !!item.content;
          }
        } else {
          return true;
        }
      });
      return !isPrevFilled;
    }
    // 如果当前层级所有status都为0，继续检查上一层级
    currentIndex--;
  }
  // 如果所有上级层级的status都为0，则允许编辑
  return false;
};
// 判断是否显示编辑按钮的方法
const checkShowEdit = (child) => {
  if (child) {
    const currentTime = Date.now();
    const [year, month, day] = child.split('-').map(Number);
    const planTime = new Date(year, month - 1, day).getTime(); // 月份要减1
    const planTimeEndOfDay = planTime + 24 * 60 * 60 * 1000 - 1; // 当天的23:59:59.999
    return currentTime < planTimeEndOfDay ? true : false;
  }
};
const viewEditplanRef = ref(null);
const configViewData = ref({});

const handleView = async (child, gridData, type) => {
  const params = {
    planId: gridData.id,
    configId: child.config,
  };
  const res = await getPlanDetailsList(params);
  if (res.code === 200) {
    configViewData.value = res.data;
  } else {
    ElMessage.error('获取详情失败');
  }
  viewEditplanRef.value.open(child, configViewData.value, type);
};

const savePlan = async (data) => {
  const params = {
    configId: data.id,
    parentId: data.parentId,
    gridMgmtId: data.gridMgmtId,
    content: data.content,
    orgId: data.orgId,
    projectId: data.projectId,
    planId: data.planId,
    associated: data.associated,
    code: data?.code,
    riskUnitIds: data?.riskUnitIds || [],
    planTime: data?.planTime,
    havePlan: data?.havePlan,
    workContent: data?.workContent,
  };
  const res = await editPlan(params);
  if (res.code === 200) {
    ElMessage.success('编辑成功');
    viewEditplanRef.value.close();
    if (props.onRefresh) {
      await props.onRefresh({
        type: 'drawer',
        item: props.configListItem,
      });
      // await props.onRefresh({
      //   type: 'allGridEdit',
      //   date: newDate,
      // });
    }
  } else {
    ElMessage.error('编辑失败');
  }
  viewEditplanRef.value.close();
};

// 删除计划的方法
const handleDelete = async (gridData) => {
  // 检查计划时间是否在当前日期之前
  const planDate = new Date(gridData.planTime);
  const currentDate = new Date();
  // 重置时间为当天开始，只比较日期部分
  currentDate.setHours(0, 0, 0, 0);
  planDate.setHours(0, 0, 0, 0);
  if (planDate < currentDate) {
    ElMessage.warning('仅支持删除当前日期之后的施工计划，之前的不可删除');
    return;
  }

  try {
    const params = {
      planId: gridData.id,
    };
    const { code } = await delPla(params);
    if (code === 200) {
      ElMessage.success('删除成功');
      if (props.onRefresh) {
        await props.onRefresh({
          type: 'drawer',
          item: props.configListItem,
        });
      }
    } else {
      ElMessage.error('删除失败，请稍后重新尝试～');
      // console.error('删除失败', code);
    }
  } catch (error) {
    console.log(error);
  }
};

const contentDrawer = ref(null);
watch(
  () => props.planlistSelectData,
  async (newVal) => {
    try {
      localPlanlistData.value = [...newVal];
      contentDrawer.value = localPlanlistData.value[0]?.configs[0]?.childrenConfig[0]?.content;
    } catch (error) {
      console.error('selectGrid数据加载失败:', error);
    }
  },
  { immediate: true, deep: true }
);
</script>
<template>
  <div class="header-section">
    <div class="p-4 pt-0 pb-2 sticky top-0 bg-white z-10 flex justify-between items-center">
      <div class="flex items-center gap-4">
        <div class="title cursor-pointer flex items-center" @click="handleClose">
          <el-icon size="20" color="#3F97F8">
            <workInfoBack />
          </el-icon>
          <span style="margin-left: 15px; color: #3f97f8">返回</span>
        </div>
        <div class="p-2 text-[#000000] flex items-center">
          网格信息
          <el-icon color="#0F79F0" size="20" class="cursor-pointer ml-2" @click="openDrawer" v-permission="'systemCenter:gridManger:addplan'">
            <EpCirclePlusFilled />
          </el-icon>
        </div>
      </div>
      <div>
        <el-date-picker
          v-model="timeValue"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          size="default"
          @change="handleDateChange"
          value-format="YYYY-MM-DD" />
      </div>
    </div>

    <!-- 当前网格列表展示 -->
    <!-- 可滚动内容区域 -->
    <div class="scrollable-content">
      <!-- 网格列表循环 -->
      <div v-for="(gridData, gridIndex) in localPlanlistData" :key="gridData.id + gridIndex" class="grid-item">
        <!-- 计划列表 -->
        <div class="plan-list">
          <div class="pb-10px plan-time-container">
            <span>计划日期: {{ gridData.planTime }}</span>
            <el-icon
              class="delete-icon cursor-pointer"
              color="#F56C6C"
              size="20"
              @click="handleDelete(gridData)"
              v-permission="'systemCenter:gridManger:delplan'">
              <Delete />
            </el-icon>
          </div>
          <!-- 循环每个级别配置 -->
          <template v-for="(level, levelIndex) in gridData.configs || []" :key="level.id + levelIndex">
            <div v-if="!allChildrenStatus(level)" class="level-container">
              <div :class="{ 'level-header': level.status === '1' && level?.childrenConfig }">
                <div v-if="levelIndex === 0 && level?.childrenConfig" class="titleLevel">
                  <div class="mr-20px">
                    {{ level.name }}
                  </div>
                  <div class="color-[#b2b2b2]">注：以下内容需要按照层级进行填写，上一层级内容未填写的状态下下一层级内容无法进行添加</div>
                </div>
                <div class="level-title" v-else-if="level.status === '1' && level?.childrenConfig">{{ level.name }}</div>
              </div>
              <!-- 子配置卡片网格 -->
              <div class="grid-container" v-if="level.status === '1'">
                <GridCommonCard
                  v-for="child in level.childrenConfig || []"
                  :status="child.status === '1' ? true : false"
                  :key="child.id"
                  :flexOptions="true"
                  :title="child.name"
                  :note="child.note"
                  :showEdit="checkShowEdit(gridData.planTime)"
                  :disabledEdit="checkEditDisabled(child, level, gridData)"
                  :disabledEditOrgId="checkEditDisabledOrgId(child)"
                  @view="handleView(child, gridData, 'view')"
                  @edit="handleView(child, gridData, 'edit')" />
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
  <AddConfigDrawer ref="drawerRef" @save="handleSave" :unitTreeList="unitTreeList" :configListItem="props.configListItem" />
  <ViewEditplan
    :unitTreeList="unitTreeList"
    ref="viewEditplanRef"
    :configViewData="configViewData"
    @savePlan="savePlan"
    :level1Names="props.level1Names"
    :level2Names="props.level2Names"
    :deviceList="props.deviceList"
    :workIdDic="props.workIdDic"
    :projectList="props.projectList" />
</template>
<style scoped>
.header-section {
  padding: 16px 20px;
  background: white;
  z-index: 1;
  border-radius: 20px;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
/* 可滚动内容区域 */
.scrollable-content {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  margin: 0 -8px;
  margin-bottom: 70px;

  /* 自定义滚动条样式 */
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 4px;

    &:hover {
      background: #a8a8a8;
    }
  }
}

.date-selector {
  padding: 10px 0;
  border-radius: 4px;
}

.date-radio-group {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 8px;
}

/* 网格项样式 */
.grid-item {
  margin-bottom: 24px;
  background: #f7f7f7;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

  &:last-child {
    margin-bottom: 0;
  }
}
/* 计划列表样式 */
.plan-list {
  padding: 12px 0;
}

.level-container {
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
}

.level-header {
  padding-bottom: 12px;
}

.level-title {
  color: #333;
  margin: 0 0 8px 0;
}

.level-tips {
  font-size: 12px;
  color: #999;
}

/* 网格布局 */
.grid-container {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;

  & > * {
    flex: 0 0 calc(33.333% - 8px);
    max-width: calc(33.333% - 8px);
    box-sizing: border-box;

    @media (max-width: 992px) {
      flex: 0 0 calc(50% - 8px);
      max-width: calc(50% - 8px);
    }

    @media (max-width: 576px) {
      flex: 0 0 100%;
      max-width: 100%;
    }
  }
}
.titleLevel {
  display: flex;
  align-items: center;
}

.plan-time-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.delete-icon {
  transition: all 0.3s ease;
}

.delete-icon:hover {
  transform: scale(1.1);
  opacity: 0.8;
}
</style>
