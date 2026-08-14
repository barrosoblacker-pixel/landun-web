<script setup lang="ts">
import {
  ActivityStatus,
  ActivityStatusEnum,
  ActivityStatusSelect,
  deleteActivityApi,
  getActivityListApi,
  updateActivityApi,
  type ActivityListVo,
} from '@/data/onlineLearningApi/eventManagementApi.ts';
import ActivityAction from './activityAction.vue';
import ActivityConfig from './activityConfig.vue';
import ClassRankDrawer from './classRankDrawer.vue';
import ParticipantsDrawer from './participantsDrawer.vue';
import { COMPETITION_TYPE_MAP } from './constants';
import { download, objectToEnum, objectToTagsEnum } from '@/utils/utils';
import WithPermission from '@/components/base/WithPermission.vue';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useLoading } from '@/composables/useLoading';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowDown } from '@element-plus/icons-vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import DictTag from '@/components/base/DictTag.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { getCurOrgIdByIdentity } from '@/utils/section';
const { loading, wrapLoading } = useLoading();
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
import { storeToRefs } from 'pinia';
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'EVENT_MANAGEMENT_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
type TableColumnWidths = Record<string, string | number>;
const colWidths = computed<TableColumnWidths>(() => {
  const allTableColWidths = tableColStore.allTableColWidths as Record<string, TableColumnWidths>;
  return allTableColWidths[TABLE_CONFIG_CODE] || {};
});
const handleHeaderDragend = (newWidth: number, _oldWidth: number, column: { columnKey?: string; property?: string }) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

// 权限相关
import { usePermissionStore } from '@/store/permissionStore';
const permissionStore = usePermissionStore();
const { permissions } = storeToRefs(permissionStore);
// const canConfig = computed(() => permissions.value?.includes('system:activity:config')); // 活动配置 即 活动管理--活动配置
const canClassRank = computed(() => permissions.value?.includes('system:activity:classRank')); // 活动管理--成绩排名
const canParticipants = computed(() => permissions.value?.includes('system:activity:participants')); // 活动管理--参赛人员
const canEdit = computed(() => permissions.value?.includes('system:activity:edit')); // 活动管理--编辑
const canView = computed(() => permissions.value?.includes('system:activity:view')); // 详情 即 活动管理--查看
const canDelete = computed(() => permissions.value?.includes('system:activity:delete')); // 活动管理--删除

// 查询表单
const paginationParams = ref<{ pageNumber: number; pageSize: number }>({ pageNumber: 1, pageSize: 10 });
// 活动列表数据
const activityList = ref<ActivityListVo[]>([]);
// 选择的活动列表数据
const selectedActivityList = ref<ActivityListVo[]>([]);
// 活动form表单ref
const ActivityActionRef = ref<InstanceType<typeof ActivityAction> | null>(null);
// 活动配置实例
const ActivityConfigRef = ref<InstanceType<typeof ActivityConfig> | null>(null);
// 参赛人员实例
const ParticipantsDrawerRef = ref<InstanceType<typeof ParticipantsDrawer> | null>(null);
// 成绩排名实例
const ClassRankDrawerRef = ref<InstanceType<typeof ClassRankDrawer> | null>(null);
// 列表total总数
const total = ref<number>(0);
// 排序规则
const sortRules = ref<SortRules>({});
const filterConfig: Array<SearchFormConfig> = reactive([
  { label: '竞赛名称', key: 'activityName', type: 'input', props: { placeholder: '请输入' } },
  { label: '活动状态', key: 'activeStates', type: 'checkbox', options: objectToEnum(ActivityStatusSelect) },
  {
    label: '报名时间',
    key: 'registrationInterval',
    type: 'date',
    props: { valueFormat: 'YYYY-MM-DD HH:mm', clearable: true, placeholder: '请选择', style: { width: '100%' } },
  },
  {
    label: '考试时间',
    key: 'eventInterval',
    type: 'date',
    props: { valueFormat: 'YYYY-MM-DD HH:mm', clearable: true, placeholder: '请选择', style: { width: '100%' } },
  },
]);

// 取消规则
const cancelRules = computed(() => {
  if (selectedActivityList.value.length) {
    // 草稿、已结束、进行中 不支持取消
    //2026-06-15 修改为 进行中 支持取消
    return selectedActivityList.value.length !== 1 || selectedActivityList.value.some((item) => ['DRAFT', 'ENDED'].includes(item.activeState || ''));
  } else {
    return true;
  }
});
// 变更规则
const changeRules = computed(() => {
  if (selectedActivityList.value.length) {
    // 草稿、已结束 不支持变更
    return selectedActivityList.value.length !== 1 || selectedActivityList.value.some((item) => ['DRAFT', 'ENDED'].includes(item.activeState || ''));
  } else {
    return true;
  }
});
// 获取活动列表数据事件函数
const getActivityList = async (val?: object) => {
  wrapLoading(async () => {
    let orgIds = orgList?.value?.map((item) => item.id) || [];
    await getActivityListApi({
      orgIds,
      type: 'KNOWLEDGE', // 知识竞赛-KNOWLEDGE 定期考核-COMPETITION
      pageQuery: { ...paginationParams.value },
      ...val,
      ...sortRules.value,
    }).then((res) => {
      activityList.value = res?.rows ?? [];
      total.value = res?.total ?? 0;
    });
  });
};

// 活动列表选择事件
const handleSelectionChange = (section: ActivityListVo[]) => {
  selectedActivityList.value = section ?? [];
};
// 活动配置事件函数
const handleActivityConfig = (type: string, row: ActivityListVo) => {
  ActivityConfigRef.value?.config(type, row);
};
// 参赛人员事件函数
const handleParticipants = (type: string, row: ActivityListVo) => {
  ParticipantsDrawerRef.value?.config(type, row);
};
// 成绩排名事件函数
const handleClassRank = (type: string, row: ActivityListVo) => {
  ClassRankDrawerRef.value?.config(type, row);
};

// 新增/修改/变更活动事件函数
const handleCreate = (actionType: string, row?: ActivityListVo) => {
  const data = actionType === 'change' ? selectedActivityList.value[0] : row;
  ActivityActionRef.value?.showWindow(actionType, data);
};

const recordDialogVisible = ref(false);
const recordDialogRef = ref<InstanceType<typeof RevisionRecordDialog> | null>(null);
// 更新记录（修改记录）查看
const operateRecordsDialogOpen = (id: string, event?: Event) => {
  recordDialogRef.value?.handleViewRecord(id, event);
};
// 关闭 更新记录（修改记录）弹窗
const closeRecordDialog = () => {
  recordDialogVisible.value = false;
};

// 取消活动事件函数
const handleActivityCancel = async () => {
  const params = {
    ids: selectedActivityList.value.map((item) => item.id ?? ''),
    activeState: 'EVENT_CANCELLATION' as keyof typeof ActivityStatus,
  };
  await updateActivityApi(params).then(() => {
    ElMessage.success('操作成功');
    getActivityList();
  });
};

const handleExportScore = () => {
  const ids = selectedActivityList.value.map((item) => item.id ?? '');
  download('/system/ActivityEventManagement/activityAnswerDetailsInfo/signupList/list', { ids: ids }, '活动成绩.xlsx');
};

// 活动列表删除事件
const handleDelete = (row: ActivityListVo) => {
  ElMessageBox.confirm('是否确认删除选中活动?', '提示', { type: 'warning' }).then(async () => {
    await deleteActivityApi({ ids: [row?.id ?? ''] }).then(() => {
      ElMessage.success('删除成功');
      getActivityList();
    });
  });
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
      :batch-actions="['时间变更', '取消竞赛', '成绩导出']"
      title="知识竞赛"
      :customKey="'activityName'"
      :formConfig="filterConfig"
      placeholder="竞赛名称"
      @search="getActivityList"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
      <template #buttonGroup>
        <div>
          <WithPermission :menuCode="'system:activity:add'">
            <el-button type="primary" :disabled="!getCurOrgIdByIdentity()?.isOwnSection" @click="() => handleCreate('add')">新增竞赛</el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:activity:put'">
            <el-button type="primary" plain :disabled="changeRules || !getCurOrgIdByIdentity()?.isOwnSection" @click="() => handleCreate('change')">
              时间变更
            </el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:activity:cancel'">
            <el-button type="primary" plain :disabled="cancelRules || !getCurOrgIdByIdentity()?.isOwnSection" @click="handleActivityCancel">
              取消竞赛
            </el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:activity:export'">
            <el-button type="primary" plain :disabled="!selectedActivityList.length" @click="handleExportScore">成绩导出</el-button>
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
      <el-table-column label="竞赛名称" align="left" prop="activityName" :width="colWidths.activityName" min-width="150">
        <template #default="{ row }">
          <el-tooltip :content="row.activityName ?? ''" placement="top">
            <span class="truncate px-24px">{{ row.activityName ?? '-' }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <!-- <el-table-column label="活动介绍" align="center" prop="activities">
        <template #default="{ row }">
          <el-tooltip :content="row.activities ?? ''" placement="top">
            <span class="truncate px-100px">{{ row.activities ?? '-' }}</span>
          </el-tooltip>
        </template>
      </el-table-column> -->
      <el-table-column label="竞赛类型" align="left" :width="colWidths.competitionType" min-width="120" prop="competitionType">
        <template #default="{ row }">
          {{ COMPETITION_TYPE_MAP[row.competitionType] ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="状态" align="left" :width="colWidths.activeState" min-width="100" prop="activeState">
        <template #default="{ row }">
          <DictTag v-if="row.activeState" :value="row.activeState" :options="objectToTagsEnum(ActivityStatusEnum)" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="报名时间" align="left" :width="colWidths.eventEndTime" min-width="260" prop="eventEndTime">
        <template #default="{ row }">{{ row.registrationTime }}-{{ row.registrationDeadline }}</template>
      </el-table-column>
      <el-table-column label="考试时间" align="left" :width="colWidths.eventStartTime" min-width="260" prop="eventStartTime">
        <template #default="{ row }">{{ row.eventStartTime }}-{{ row.eventEndTime }}</template>
      </el-table-column>
      <el-table-column label="创建人" prop="userName" align="left" :width="colWidths.userName" min-width="100">
        <template #default="{ row }">
          {{ row.createBy?.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" align="left" :width="colWidths.createTime" min-width="220">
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
            <el-dropdown trigger="click">
              <span class="!text-[#409eff]">
                更多
                <el-icon class="el-icon--right">
                  <arrow-down />
                </el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>
                    <el-button link type="primary" @click="handleActivityConfig('action', row)">活动配置</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button link type="primary" :disabled="!canClassRank" @click="handleClassRank('action', row)">成绩排名</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button link type="primary" :disabled="!canParticipants" @click="handleParticipants('action', row)">参赛人员</el-button>
                  </el-dropdown-item>

                  <el-dropdown-item>
                    <el-button
                      link
                      type="primary"
                      :disabled="!canEdit || row.activeState == 'IN_PROGRESS' || row.activeState == 'ENDED'"
                      @click="handleCreate('edit', row)"
                      >编辑</el-button
                    >
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button link type="primary" :disabled="!canView" @click="handleCreate('detail', row)">详情</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button link type="danger" :disabled="!canDelete || row.activeState == 'IN_PROGRESS'" @click="handleDelete(row)"
                      >删除</el-button
                    >
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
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
    <ActivityAction ref="ActivityActionRef" @init="getActivityList" />
    <ActivityConfig ref="ActivityConfigRef" @init="getActivityList" />

    <ParticipantsDrawer ref="ParticipantsDrawerRef" @init="getActivityList" />
    <ClassRankDrawer ref="ClassRankDrawerRef" @init="getActivityList" />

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
