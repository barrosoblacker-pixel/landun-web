<script setup>
import GridCommonCard from '@/views/SystemByCenter/GridManger/components/gridCommonCard.vue';
import ViewEditplan from '@/views/SystemByCenter/GridManger/components/configComponents/viewEditplan.vue';
import { getPlanDetailsList, editPlan, getPlanList } from '@/data/gridManger/gridManger.js';
import { ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { useSectionStore } from '@/store/sectionStore';
const { orgList, sectionList } = storeToRefs(useSectionStore());
// import dayjs from 'dayjs';

const planlistAllData = ref([]);
const today = new Date();
today.setHours(0, 0, 0, 0);
const timeValue = ref('');
// 格式化日期为 YYYY-MM-DD
// function formatDate(date) {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, '0');
//   const day = String(date.getDate()).padStart(2, '0');
//   return `${year}-${month}-${day}`;
// }

const value = ref('');
const currentOrgId = ref(userIdentity.value?.orgId);
const checkEditDisabledOrgId = (child) => {
  const chargePersonParse = JSON.parse(child.chargePerson);
  if (chargePersonParse) {
    const allIds = chargePersonParse.map((item) => item.id);
    if (allIds.includes(userIdentity.value?.id)) {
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
  // 获取上一层级
  const prevLevel = configs[levelIndex - 1];
  if (!prevLevel || !prevLevel.childrenConfig || prevLevel.childrenConfig.length === 0) {
    return true; // 没有上一层级，或子配置为空，禁用编辑
  }
  // 检查上一层级的所有 childrenConfig 是否都已填写
  const isPrevFilled = prevLevel.childrenConfig.every((item) => {
    if (['PROJECT', 'DANGEROUS_OPERATION', 'INVOLVE_DEVICE', 'INVOLVE_CONSTRUCTION'].includes(item.code)) {
      return !!item.associated;
    } else {
      return !!item.content;
    }
  });
  return !isPrevFilled; // 如果上一层级没有全部填写，当前禁用编辑
}; // 判断是否显示编辑按钮的方法
const checkShowEdit = (child) => {
  const currentTime = Date.now();
  const [year, month, day] = child.split('-').map(Number);
  const planTime = new Date(year, month - 1, day).getTime(); // 月份要减1
  return currentTime < planTime ? true : false;
};
const hasOrgChanged = ref(false);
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

const handleOrgChange = (val) => {
  currentOrgId.value = val; // 更新当前选中的orgId
  hasOrgChanged.value = true; // 标记为已切换组织
  getplanlistAllData(); // 重新获取计划列表数据
};

const filteredSections = sectionList.value.filter((section) => {
  const { type: currentIdentity } = userIdentity.value;
  if (currentIdentity === 'CONSTRUCTION') {
    // 建设身份，显示选择所有施工、监理标段
    return section.type !== 'CONSTRUCTION_SECTION';
  } else if (currentIdentity === 'SUPERVISOR_UNIT') {
    // 监理身份，显示施工标段
    return section.type === 'CONSTRUCTION_COMPANY_SECTION';
  } else if (currentIdentity === 'CONSTRUCTION_COMPANY_SECTION') {
    // 施工身份，不显示
    return false;
  }
  return false;
});

const handleDateChange = (value) => {
  if (value) {
    getplanlistAllData(value);
  } else {
    // 没有值时可能需要调用默认日期的接口
    getplanlistAllData();
  }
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
  };
  const res = await editPlan(params);
  if (res.code === 200) {
    ElMessage.success('编辑成功');
    viewEditplanRef.value.close();
    if (props.onRefresh) {
      await props.onRefresh({
        type: 'allGridEdit',
        item: props.configListItem,
      });
    }
  } else {
    ElMessage.error('编辑失败');
  }
  viewEditplanRef.value.close();
};

const allChildrenStatus = (level) => {
  if (!level.childrenConfig || level.childrenConfig.length === 0) {
    return false; // 如果没有 childrenConfig，默认显示
  }
  return level.childrenConfig.every((child) => child.status === '0');
};

const getplanlistAllData = async (dateRange) => {
  wrapLoading(async () => {
    const getCurrentDate = () => {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const params = {
      orgId: userIdentity.value?.orgId,
      projectId: userIdentity.value?.projectId,
      planTime: getCurrentDate(),
      orgIds: hasOrgChanged.value
        ? currentOrgId.value
          ? [currentOrgId.value]
          : []
        : orgList.value.map((item) => item.id).length
          ? orgList.value.map((item) => item.id)
          : [],
    };
    if (dateRange) {
      params.startTime = dateRange[0];
      params.endTime = dateRange[1];
    }

    try {
      const res = await getPlanList(params);
      if (res.code === 200) {
        planlistAllData.value = res.data;
      }
    } catch (error) {
      console.log(error);
    } finally {
      //
    }
  });
};

onMounted(() => {
  getplanlistAllData();
});
</script>

<template>
  <div class="page-container">
    <div class="flex">
      <el-form :inline="true" class="demo-form-inline">
        <el-form-item label="计划日期：">
          <el-date-picker
            v-model="timeValue"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            size="default"
            @change="handleDateChange"
            value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="标段号" v-show="filteredSections?.length > 0">
          <el-select @change="handleOrgChange" clearable v-model="value" placeholder="请选择" style="width: 240px">
            <el-option v-for="item in filteredSections" :key="item.id" :label="item.code" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <!-- 顶部固定区域 -->
    <!-- 可滚动内容区域 -->
    <el-scrollbar v-loading="loading">
      <template v-if="planlistAllData.length > 0">
        <div v-for="(gridData, gridIndex) in planlistAllData" :key="gridData.id + gridIndex" class="grid-item">
          <!-- 计划列表 -->
          <div class="plan-list">
            <div class="grid-title" v-show="!['CONSTRUCTION_COMPANY'].includes(userIdentity?.type)">
              {{
                [gridData.orgCode, gridData.gridMgmtNameorgName, gridData.gridMgmtName]
                  .map((item) => item?.trim()) // 先去除前后空格
                  .filter((item) => item) // 过滤掉空值
                  .join('-')
              }}
            </div>
            <!-- 循环每个级别配置 -->
            <template v-for="(level, levelIndex) in gridData.configs || []" :key="level.id + levelIndex">
              <div v-if="!allChildrenStatus(level)" class="level-container">
                <div class="level-header">
                  <div v-if="levelIndex === 0" class="titleLevel">
                    <div class="mr-20px">
                      {{ level.name }}
                    </div>
                    <div class="color-[#b2b2b2]">注：以下内容需要按照层级进行填写，上一层级内容未填写的状态下下一层级内容无法进行添加</div>
                  </div>
                  <div class="level-title" v-else>{{ level.name }}</div>
                </div>

                <!-- 子配置卡片网格 -->
                <div class="grid-container">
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
      </template>
      <el-empty class="flex justify-center items-center h-full background-gray-100" v-else description="暂无数据" />
    </el-scrollbar>
    <ViewEditplan ref="viewEditplanRef" :configViewData="configViewData" @savePlan="savePlan"></ViewEditplan>
  </div>
</template>

<style scoped lang="scss">
/* 页面容器 */
.page-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  padding: 16px;
}

/* 顶部固定区域 */
.page-header {
  padding: 0 8px 16px;
  background: white;
  position: sticky;
  top: 0;
  z-index: 10;
}

/* 可滚动内容区域 */
// .scrollable-content {
//   flex: 1;
//   overflow-y: auto;
//   padding: 8px;
//   margin: 0 -8px;
//   /* 自定义滚动条样式 */
//   &::-webkit-scrollbar {
//     width: 8px;
//     height: 8px;
//   }

//   &::-webkit-scrollbar-track {
//     background: #f1f1f1;
//     border-radius: 4px;
//   }

//   &::-webkit-scrollbar-thumb {
//     background: #c1c1c1;
//     border-radius: 4px;

//     &:hover {
//       background: #a8a8a8;
//     }
//   }
// }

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

  &:last-child {
    margin-bottom: 0;
  }
}

/* 网格标题  */
.grid-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  padding-bottom: 12px;
  margin-bottom: 16px;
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

.titleLevel {
  display: flex;
  align-items: center;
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

/* 单选按钮样式 */
:deep(.radio-button .el-radio-button__inner) {
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-radius: 20px !important;
  border: 1px solid transparent;
  transition: all 0.3s;
}

:deep(.today .el-radio-button__inner) {
  color: var(--el-color-primary);
  border-color: var(--el-color-primary);
  background-color: #f5f7fa;
}

:deep(.is-active .el-radio-button__inner) {
  background-color: var(--el-color-primary) !important;
  color: white !important;
  border-color: var(--el-color-primary) !important;
}

:deep(.today.is-active .el-radio-button__inner) {
  background-color: var(--el-color-primary) !important;
  color: white !important;
}
</style>
