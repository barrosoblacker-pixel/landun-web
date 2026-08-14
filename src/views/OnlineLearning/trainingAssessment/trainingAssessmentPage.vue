<script setup>
/**
 * 培训考核
 */
import { queryTraining, deleteTraining, revokeBatch } from '@/data/onlineLearningApi/trainingAssessment.js';

import { ActivityStatusEnum, PerAssActivityStatusSelect } from '@/data/onlineLearningApi/eventManagementApi.ts';
import { objectToEnum, objectToTagsEnum } from '@/utils/utils';

import trainingRecord from './component/trainingRecord.vue';
import trainingDetails from './component/trainingDetails.vue';
import questionConfig from './component/questionConfig.vue';
import addTrainingAssessment from './component/addTrainingAssessment.vue';
import dayjs from 'dayjs';
import WithPermission from '@/components/base/WithPermission.vue';
import { onMounted, reactive, ref, watch, computed } from 'vue';
import { useLoading } from '@/composables/useLoading';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowDown } from '@element-plus/icons-vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import DictTag from '@/components/base/DictTag.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { getCurOrgIdByIdentity } from '@/utils/section';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useTableColStore } from '@/store/tableColStore';
const { userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();
const { orgList, projectId } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'TRAININGASSESSMENT_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, _oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const addTrainingAssessmentRef = ref(null);
const trainingRecordRef = ref();
const trainingDetailsRef = ref();

// 查询表单
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
// 活动列表数据
const activityList = ref([]);
// 选择的活动列表数据
const selectedActivityList = ref([]);

// 活动配置实例
const questionConfigRef = ref(null);
// 列表total总数
const total = ref(0);
// 排序规则
const sortRules = ref({ isAsc: 'DESC' });

const filterConfig = reactive([
  {
    label: '培训名称',
    key: 'likeName',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '状态',
    key: 'status',
    type: 'checkbox',
    options: objectToEnum(PerAssActivityStatusSelect),
  },
]);
// 列表排序事件
function handleSortChange(data) {
  const { prop, order } = data;
  if (prop && order) {
    const pattern = order.replace(/ending$/, '');
    sortRules.value = { sortName: prop == 'createTime' ? 'create_time' : prop, direction: pattern ?? '' };
  } else {
    sortRules.value = {};
  }
  getActivityList();
}

const searchParams = ref({});

const handleSearch = (params) => {
  searchParams.value = { ...params };
  paginationParams.value.pageNumber = 1;
  getActivityList();
};

const getActivityList = async () => {
  wrapLoading(async () => {
    let orgIds = orgList?.value?.map((item) => item.id) || [];
    await queryTraining({
      orgIds,
      projectId: userIdentity.value.projectId || projectId.value,
      ...paginationParams.value,
      ...searchParams.value,
      ...sortRules.value,
    }).then((res) => {
      activityList.value = res?.data?.rows || [];
      total.value = res?.data.total ?? 0;
    });
  });
};

// 活动列表选择事件
const handleSelectionChange = (section) => {
  selectedActivityList.value = section ?? [];
};

// 活动配置事件函数
const handlequestionConfig = (row) => {
  questionConfigRef.value?.config(row);
};

// 参赛人员事件函数
const handleParticipants = (row) => {
  let orgIds = orgList?.value?.map((item) => item.id) || [];
  const parameters = { ...row, orgIds };
  trainingRecordRef.value?.open(parameters);
};

// 新增/修改/变更活动事件函数
const handleCreate = (actionType, row) => {
  addTrainingAssessmentRef.value.showDialog(actionType, row);
};

const handleDetails = (actionType) => {
  trainingDetailsRef.value?.showWindow(actionType);
};

const recordDialogVisible = ref(false);
const recordDialogRef = ref(null);

// 更新记录（修改记录）查看
const operateRecordsDialogOpen = (id, event) => {
  recordDialogRef.value?.handleViewRecord(id, event);
};

// 关闭 更新记录（修改记录）弹窗
const closeRecordDialog = () => {
  recordDialogVisible.value = false;
};

// 取消活动事件函数
const handleActivityCancel = async () => {
  let ids = selectedActivityList.value.map((item) => item.id ?? '');
  revokeBatch(ids).then(({ msg }) => {
    ElMessage.success(msg);
    getActivityList();
  });
};

// 活动列表删除事件
const handleDelete = (row) => {
  ElMessageBox.confirm('是否确认删除选中的培训考核?', '提示', { type: 'warning' }).then(async () => {
    await deleteTraining(row?.id ?? '').then(() => {
      ElMessage.success('删除成功');
      getActivityList();
    });
  });
};

// 刷新列表
const refreshData = () => {
  getActivityList();
};

// 进行中、已结束按钮禁用
const isStartDisabled = (state, disabledStates = ['IN_PROGRESS', 'ENDED']) => {
  if (!state) return false;
  return disabledStates.includes(state);
};

const isDisabledDel = (state, disabledStates = ['IN_PROGRESS']) => {
  if (!state) return false;
  return disabledStates.includes(state);
};

const isCancelDisabled = computed(() => {
  const hasSelected = selectedActivityList.value.length > 0;
  if (!hasSelected) return true;
  const validStates = ['TO_BEGIN', 'IN_PROGRESS'];
  const allValid = selectedActivityList.value.every((row) => validStates.includes(row.state));
  return !allValid;
});

// 打开题库配置
const handleOpenQuestionConfig = (newRow) => {
  handlequestionConfig(newRow);
};

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getActivityList();
});

watch(
  () => orgList.value,
  () => {
    getActivityList();
  }
);
</script>

<template>
  <div class="online-learning-list-page w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      title="培训考核"
      :customKey="'likeName'"
      :formConfig="filterConfig"
      placeholder="培训名称"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
      @search="handleSearch">
      <template #buttonGroup>
        <div>
          <WithPermission :menuCode="'system:trainingAssessment:cancel'">
            <el-button class="batch-btn" type="primary" plain :disabled="isCancelDisabled" @click="handleActivityCancel"> 取消培训 </el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:trainingAssessment:create'">
            <el-button
              type="primary"
              :disabled="!getCurOrgIdByIdentity()?.isOwnSection"
              @click="() => handleCreate('add', { projectId: userIdentity.projectId, orgId: userIdentity.orgId })"
              >新增</el-button
            >
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      v-loading="loading"
      style="flex: 1"
      class="no-border-table"
      border
      :data="activityList"
      @selection-change="handleSelectionChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      @sort-change="handleSortChange"
      @header-dragend="handleHeaderDragend">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column label="序号" align="left" type="index" width="60" :resizable="false" />
      <el-table-column
        align="left"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName"
        min-width="200"
        show-overflow-tooltip
        v-if="getTitleType('projectName')" />
      <el-table-column align="left" label="标段号" prop="orgCode" :width="colWidths.orgCode" min-width="180" v-if="getTitleType('bidSectionName')" />
      <el-table-column label="培训名称" align="left" prop="name" :width="colWidths.name" min-width="300" show-overflow-tooltip>
        <template #default="{ row }">
          <el-tooltip :content="row.name ?? ''" placement="top">
            <span class="truncate px-24px">{{ row.name ?? '-' }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="发布状态" align="left" :width="colWidths.state" min-width="100" prop="state" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag round v-if="row.state" :options="objectToTagsEnum(ActivityStatusEnum)" :value="String(row.state ?? '-')" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="考核时间"
        align="left"
        column-key="assessmentTime"
        :width="colWidths.assessmentTime"
        show-overflow-tooltip
        min-width="260">
        <template #default="{ row }"
          >{{ dayjs(row.dateStart).format('YYYY-MM-DD HH:mm') }} 至 {{ dayjs(row.dateEnd).format('YYYY-MM-DD HH:mm') }}</template
        >
      </el-table-column>
      <el-table-column label="创建人" align="left" column-key="creator" :width="colWidths.creator" min-width="100">
        <template #default="{ row }">
          {{ row?.createBy?.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" align="left" :width="colWidths.createTime" min-width="220" sortable>
        <template #default="{ row }">
          {{ row?.createTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="更新记录" column-key="updateRecord" :width="colWidths.updateRecord" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="left" width="90" fixed="right" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-tooltip trigger="click" placement="bottom" effect="light">
              <template #content>
                <div class="flex flex-col items-start gap-1">
                  <div>
                    <WithPermission :menu-code="'system:trainingAssessment:configure'">
                      <el-button link type="primary" @click="handlequestionConfig(row)">题库配置</el-button>
                    </WithPermission>
                  </div>
                  <div>
                    <WithPermission :menu-code="'system:trainingAssessment:record'">
                      <el-button link type="primary" @click="handleParticipants(row)">考核记录</el-button>
                    </WithPermission>
                  </div>
                  <div>
                    <WithPermission :menu-code="'system:trainingAssessment:edit'">
                      <el-button :disabled="isStartDisabled(row.state)" link type="primary" @click="handleCreate('edit', row)">编辑</el-button>
                    </WithPermission>
                  </div>
                  <div>
                    <WithPermission :menu-code="'system:trainingAssessment:details'">
                      <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
                    </WithPermission>
                  </div>
                  <div>
                    <WithPermission :menu-code="'system:trainingAssessment:delete'">
                      <el-button link type="danger" :disabled="isDisabledDel(row.state)" @click="handleDelete(row)">删除</el-button>
                    </WithPermission>
                  </div>
                </div>
              </template>
              <span class="!text-[#409eff] cursor-pointer">
                更多
                <el-icon class="el-icon--right">
                  <arrow-down />
                </el-icon>
              </span>
            </el-tooltip>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <BasePagination
      v-show="total > 0"
      :total="total"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      @change="() => getActivityList()" />

    <!-- 题库配置 -->
    <questionConfig ref="questionConfigRef" @init="getActivityList" />

    <!-- 新增、编辑 -->
    <addTrainingAssessment ref="addTrainingAssessmentRef" @refreshData="refreshData" @openQuestionConfig="handleOpenQuestionConfig" />

    <!-- 详情 -->
    <trainingDetails ref="trainingDetailsRef" />

    <!-- 考核记录 -->
    <trainingRecord ref="trainingRecordRef" />

    <!-- 更新记录（修改记录）弹窗 使用公共接口-->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>

<style scoped lang="scss">
.online-learning-list-page {
  min-height: 0;
  padding: 16px 16px 0;
  background: #fff;
  border-radius: 16px 16px 0 0;
}

:deep(.el-card.listCard) {
  display: flex;
  flex-direction: column;
  flex: 1;
  .el-card__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
}
</style>
