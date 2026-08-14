<script setup lang="ts">
import {
  type ActivityListVo,
  type ActivityPeopleVo,
  type ActivitySwitchBackendLogVo,
  getActivityPeopleApi,
  getRecordListApi,
  putActivityPeopleStateApi,
  SwitchRecordType,
  cancelActivitySignUp,
  increaseAnswerCountApi,
} from '@/data/onlineLearningApi/eventManagementApi';
import CaseToBeReviewed from './CaseToBeReviewed.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useLoading } from '@/composables/useLoading';
import { onMounted, ref, computed } from 'vue';
import { download } from '@/utils/utils';
import { ElMessage, ElMessageBox } from 'element-plus';
import ParticipantsAddDialog from './ParticipantsAddDialog.vue';
import ActivityQuiz from '@/views/OnlineLearning/onlineQuiz/components/ActivityQuiz.vue';
import ActivityQuizDetailList from '@/views/OnlineLearning/onlineQuiz/components/ActivityQuizDetailList.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
const { userIdentity, superviseType } = storeToRefs(useUserStore());
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const props = withDefaults(
  defineProps<{
    data: ActivityListVo;
    showInfo?: boolean;
    isDetail?: boolean;
  }>(),
  { showInfo: true, isDetail: false }
);
const { loading, wrapLoading } = useLoading();
const { loading: recordLoading, wrapLoading: recordWrapLoading } = useLoading();
const { loading: btnLoading, wrapLoading: BtnWrapLoading } = useLoading();
const sortRules = ref<SortRules>({});
const total = ref(0);
const peopleList = ref<ActivityPeopleVo[]>([]);
// 答题板实例
const ActivityQuizListRef = ref<InstanceType<typeof ActivityQuizDetailList> | null>(null);
// 待评审案例实例
const CaseToBeReviewedRef = ref<InstanceType<typeof CaseToBeReviewed> | null>(null);
// 新增人员实例
const ParticipantsAddDialogRef = ref<InstanceType<typeof ParticipantsAddDialog> | null>(null);

const filterConfig = ref([]);
const identityName = ref('');
const handleSearch = (params: Record<string, never>) => {
  identityName.value = params?.identityName ?? '';
  // paginationParams.value.pageNumber = 1;
  // let { sort } = searchParams.value;
  queryParams.value = { ...params, ...queryParams.value };
  getPeopleList();
};

const queryParams = ref({
  pageNumber: 1,
  pageSize: 10,
});

const switchRecords = ref<ActivitySwitchBackendLogVo[]>([]);
// 列表排序事件
function handleSortChange(data: { prop: string; order: string }) {
  const { prop, order } = data;
  if (prop && order) {
    const pattern = order.replace(/ending$/, '');
    sortRules.value = { sortName: prop, direction: pattern ?? '' };
  } else {
    sortRules.value = {};
  }
  getPeopleList();
}

// 获取列表数据
const getPeopleList = () => {
  wrapLoading(async () => {
    await getActivityPeopleApi({
      orgIds: orgList.value?.length ? orgList.value.map((item) => item.id ?? '') : undefined,
      activityManagementId: props.data?.id ?? '',
      ...queryParams.value,
      ...sortRules.value,
      identityName: identityName.value,
    }).then((res) => {
      peopleList.value = res.rows ?? [];
      total.value = res.total ?? 0;
    });
  });
};

// 待评审案例事件
const handleCaseToBeReviewed = (row: ActivityPeopleVo) => {
  CaseToBeReviewedRef.value?.open(row?.activityManagementId ?? '', row?.identityId ?? '');
};

// 切换后台记录
const handleViewRecord = (id: string) => {
  recordWrapLoading(async () => {
    await getRecordListApi(id).then((res) => {
      switchRecords.value = res?.data ?? [];
    });
  });
};

// 新增人员
const handelParticipantsAdd = async () => {
  ParticipantsAddDialogRef.value?.showDialog({ id: props.data?.id ?? '' }, 'add');
};
// 选择的活动列表数据
const selectedTableList = ref<ActivityPeopleVo[]>([]);
// 列表选择事件
const handleSelectionChange = (section: ActivityPeopleVo[]) => {
  selectedTableList.value = section ?? [];
};
// 取消报名事件
const handleCancelActivitySignUp = () => {
  // console.log('handleCancelActivitySignUp ===>', selectedTableList.value);
  ElMessageBox.confirm('是否确认取消选中人员的报名?', '提示', { type: 'warning' }).then(async () => {
    await cancelActivitySignUp({ ids: selectedTableList.value.map((item) => item.id) }).then(() => {
      ElMessage.success('取消成功');
      getPeopleList();
    });
  });
};
// 成绩是否有效
const handleScoreValidChange = async (value: string | number | boolean | undefined, id: string) => {
  await putActivityPeopleStateApi({ id: id, scoreValid: String(value ?? '') }).then(() => {
    ElMessage.success('操作成功');
    getPeopleList();
  });
};

// 成绩导出
const handleExport = async () => {
  await download('/system/ActivityEventManagement/activity/projectAverageScore', { id: props.data?.id ?? '' }, '参加活动人员成绩.xlsx');
};

// 答题详情
const handleDisAgree = async (id: string, identityId: string) => {
  ActivityQuizListRef.value?.getDetail(id, identityId);
};
// 禁止答题
const handleChangeQuestion = (id: string) => {
  BtnWrapLoading(async () => {
    await putActivityPeopleStateApi({ ids: [id], answeringQuestionStatus: true }).then(() => {
      ElMessage.success('操作成功');
      getPeopleList();
    });
  });
};

// 解除禁止
const handleRemoveBan = () => {
  ElMessageBox.confirm('是否确认解除选中人员的禁止答题状态?', '提示', { type: 'warning' }).then(async () => {
    BtnWrapLoading(async () => {
      // for (const item of selectedTableList.value) {
      //   await putActivityPeopleStateApi({ ids: item.id, answeringQuestionStatus: false });
      // }
      await putActivityPeopleStateApi({ ids: selectedTableList.value.map((item) => item.id), answeringQuestionStatus: false });

      ElMessage.success('操作成功');
      getPeopleList();
    });
  });
};

const isAllBanned = computed(() => {
  if (!selectedTableList.value.length) return false;
  // 每一项都必须是禁止状态（answeringQuestionStatus 为 true）
  return selectedTableList.value.every((row) => row.answeringQuestionStatus === true);
});
// 增加用户答题次数
const handleIncreaseAnswerCountFunc = async () => {
  await increaseAnswerCountApi({
    identityIds: selectedTableList.value.map((item) => item.identityId),
    activityManagementId: selectedTableList.value[0].activityManagementId,
  }).then(() => {
    ElMessage.success('操作成功');
    getPeopleList();
  });
};

onMounted(() => {
  getPeopleList();
});
</script>
<template>
  <div class="w-full h-full flex flex-col overflow-hidden pb-24px">
    <SearchForm
      ref="SearchFormRef"
      v-if="!isDetail"
      :formConfig="filterConfig"
      :custom-key="'identityName'"
      @search="handleSearch"
      placeholder="姓名">
      <template #buttonGroup>
        <div>
          <el-button class="mb-10px w-100px" :disabled="loading" :type="'primary'" plain @click="handelParticipantsAdd">新增人员</el-button>
          <el-button
            class="mb-10px w-100px"
            :disabled="loading || !selectedTableList.length"
            :type="'primary'"
            plain
            @click="handleCancelActivitySignUp"
            >取消报名</el-button
          >
          <el-button
            v-if="showInfo"
            class="mb-10px w-100px"
            :disabled="!selectedTableList.length"
            :type="'primary'"
            plain
            @click="handleIncreaseAnswerCountFunc"
            >答题次数+1</el-button
          >
          <el-button v-if="showInfo" class="mb-10px w-100px" :disabled="loading" :type="'primary'" plain @click="handleExport">成绩导出</el-button>
          <el-button
            v-if="showInfo"
            class="mb-10px w-100px"
            :disabled="loading || !selectedTableList.length || !isAllBanned"
            :type="'danger'"
            plain
            @click="handleRemoveBan"
            >解除禁止</el-button
          >
        </div>
      </template>
    </SearchForm>

    <el-table :data="peopleList" style="flex: 1" v-loading="loading" @sort-change="handleSortChange" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" v-if="!isDetail" />
      <el-table-column type="index" label="序号" width="55" align="center" />
      <el-table-column
        prop="proName"
        align="center"
        label="项目名称"
        width="200"
        show-overflow-tooltip
        v-if="userIdentity?.type === 'ADMIN' || superviseType">
        <template #default="{ row }">
          {{ row.proName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        prop="code"
        label="标段号"
        width="100"
        align="center"
        v-if="userIdentity?.type === 'ADMIN' || superviseType || userIdentity?.type === 'CONSTRUCTION' || userIdentity?.type === 'SUPERVISOR_UNIT'">
        <template #default="{ row }">
          {{ row.code ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        prop="unitName"
        label="单位名称"
        width="100"
        align="center"
        show-overflow-tooltip
        v-if="userIdentity?.type === 'ADMIN' || superviseType || isDetail">
        <template #default="{ row }">
          {{ row.unitName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="nickName" label="姓名" align="center">
        <template #default="{ row }">
          {{ row?.nickName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="score" label="得分" align="center" width="80" sortable>
        <template #default="{ row }">
          <span v-if="row.score !== null">{{ Number(row.score).toFixed(1) ?? '-' }}</span>
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="studyQuestion" v-if="showInfo && !isDetail" label="待评案例题" align="center" width="120">
        <template #default="{ row }">
          <el-button link :type="'primary'" :disabled="!row.studyQuestion" @click="() => handleCaseToBeReviewed(row)">{{ '开始评分' }}</el-button>
        </template>
      </el-table-column>
      <el-table-column prop="switchRecords" v-if="showInfo && !isDetail" label="切换后台记录" align="center" width="120">
        <template #default="{ row }">
          <el-tooltip placement="left-start" trigger="click" effect="light">
            <template #content>
              <div class="w-300px max-h-200px min-h-150px overflow-y-auto p-10px" v-loading="recordLoading">
                <el-timeline class="max-w-300px h-full" v-if="switchRecords.length">
                  <el-timeline-item v-for="(record, index) in switchRecords" :key="index">
                    <span>{{ record.createTime }} {{ SwitchRecordType[record.cutIn] }}</span>
                  </el-timeline-item>
                </el-timeline>
                <el-empty :image-size="50" class="w-full h-full" v-else />
              </div>
            </template>
            <span class="text-[#409EFF] cursor-pointer" @click="() => handleViewRecord(row.id)">{{ row.switchRecords ?? '0' }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column prop="duration" label="答题耗时" align="center" width="150" sortable>
        <template #default="{ row }">
          <span v-if="row.duration"
            >{{ String(Math.floor(row.duration / 60)).padStart(2, '0') }}:{{ String(Math.floor(row.duration % 60)).padStart(2, '0') }}</span
          >
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="scoreValid" label="成绩是否有效" width="150" align="center" v-if="!isDetail">
        <template #default="{ row }">
          <el-radio-group v-model="row.scoreValid" @change="(value) => handleScoreValidChange(value, row.id)">
            <el-radio :value="true">是</el-radio>
            <el-radio :value="false">否</el-radio>
          </el-radio-group>
        </template>
      </el-table-column>
      <el-table-column prop="phonenumber" label="联系方式" width="150" align="center" v-if="!isDetail">
        <template #default="{ row }">
          {{ row?.phonenumber ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="departmentName" label="部门" align="center">
        <template #default="{ row }">
          {{ row.departmentName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="postName" label="岗位" align="center">
        <template #default="{ row }">
          {{ row.postName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="registration_time" label="报名时间" align="center" width="160" sortable v-if="!isDetail">
        <template #default="{ row }">
          {{ row.registrationTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="start_time" label="考试时间" align="center" width="160" sortable v-if="!isDetail">
        <template #default="{ row }">
          {{ row.startTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column v-if="showInfo && !isDetail" label="操作" align="center" width="180" fixed="right">
        <template #default="{ row }">
          <el-button :type="'warning'" :disabled="btnLoading || row.answeringQuestionStatus" link @click="() => handleChangeQuestion(row?.id)"
            >禁止答题</el-button
          >
          <el-button type="primary" link @click="() => handleDisAgree(row?.activityManagementId, row?.identityId)">答题详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNumber"
      v-model:limit="queryParams.pageSize"
      @change="() => getPeopleList()" />
    <ActivityQuiz ref="ActivityQuizRef" />
    <ActivityQuizDetailList ref="ActivityQuizListRef" />
    <CaseToBeReviewed ref="CaseToBeReviewedRef" @init="getPeopleList" />

    <ParticipantsAddDialog ref="ParticipantsAddDialogRef" @refreshData="getPeopleList" />
  </div>
</template>
<style scoped lang="scss">
.el-timeline-item {
  padding-bottom: 5px;
}
:deep(.el-table__cell .el-radio) {
  margin-right: 10px !important;
}
</style>
