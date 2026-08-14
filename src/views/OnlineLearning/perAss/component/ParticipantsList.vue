<script setup lang="ts">
import {
  type ActivityListVo,
  type ActivityPeopleVo,
  type ActivitySwitchBackendLogVo,
  getActivityPeopleApi,
  getRecordListApi,
  SwitchRecordType,
} from '@/data/onlineLearningApi/eventManagementApi';
import { pubRewardApi } from '@/data/onlineLearningApi/questionMangerApi';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useLoading } from '@/composables/useLoading';
import { onMounted, ref } from 'vue';
import { download } from '@/utils/utils';
import ParticipantsAddDialog from './ParticipantsAddDialog.vue';
import ActivityQuiz from '@/views/OnlineLearning/onlineQuiz/components/ActivityQuiz.vue';
import ActivityQuizDetailList from '@/views/OnlineLearning/onlineQuiz/components/ActivityQuizDetailList.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
const { userIdentity, superviseType } = storeToRefs(useUserStore());
import { useSectionStore } from '@/store/sectionStore';
import dayjs from 'dayjs';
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
const sortRules = ref<SortRules>({});
const total = ref(0);
const peopleList = ref<ActivityPeopleVo[]>([]);
// 答题板实例
const ActivityQuizListRef = ref<InstanceType<typeof ActivityQuizDetailList> | null>(null);

const filterConfig = ref([]);
const handleSearch = (params: Object) => {
  queryParams.value = { ...queryParams.value, ...params };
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
      isMyself: false,
    }).then((res) => {
      peopleList.value = res.rows ?? [];
      total.value = res.total ?? 0;
    });
  });
};

// 切换后台记录
const handleViewRecord = (id: string) => {
  recordWrapLoading(async () => {
    await getRecordListApi(id).then((res) => {
      switchRecords.value = res?.data ?? [];
    });
  });
};

// 选择的活动列表数据
const selectedTableList = ref<ActivityPeopleVo[]>([]);
// 列表选择事件
const handleSelectionChange = (section: ActivityPeopleVo[]) => {
  selectedTableList.value = section ?? [];
};

// 成绩导出
const handleExport = async () => {
  await download(
    '/system/ActivityEventManagement/activity/regularlyAverage',
    {
      ids: selectedTableList.value.map((item) => item.id),
      activityManagementId: props.data?.id,
    },
    `${props.data?.activityName}${dayjs().format('YYYYMMDD')}.xlsx`
  );
};

// 考试详情 - 原 答题详情
const handleDisAgree = async (id: string, identityId: string) => {
  ActivityQuizListRef.value?.getDetail(id, identityId, '1');
};
//批量奖励发放
function handleReward() {
  let ids = selectedTableList.value.map((i) => i.id);
  pubRewardApi({ ids, id: props.data?.id }).then((res) => {
    ElMessage.success(res.data.msg);
    getPeopleList();
  });
}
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
          <el-button v-if="showInfo" class="mb-10px w-100px" :disabled="loading" :type="'primary'" plain @click="handleExport">成绩导出</el-button>
          <el-button class="mb-10px w-100px" :disabled="loading || selectedTableList?.length == 0" :type="'primary'" plain @click="handleReward"
            >奖励发放</el-button
          >
        </div>
      </template>
    </SearchForm>

    <el-table :data="peopleList" style="flex: 1" v-loading="loading" @sort-change="handleSortChange" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" v-if="!isDetail" />
      <el-table-column type="index" label="序号" width="55" align="center" />
      <el-table-column
        prop="code"
        label="标段号"
        width="100"
        align="center"
        v-if="
          userIdentity?.type === 'ADMIN' ||
          superviseType ||
          userIdentity?.type === 'CONSTRUCTION' ||
          userIdentity?.type === 'SUPERVISOR_UNIT' ||
          isDetail
        ">
        <template #default="{ row }">
          {{ row.code ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        prop="unitName"
        label="单位名称"
        align="center"
        show-overflow-tooltip
        v-if="userIdentity?.type === 'ADMIN' || superviseType || isDetail">
        <template #default="{ row }">
          {{ row.unitName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="nickName" width="100" label="姓名" align="center">
        <template #default="{ row }">
          {{ row?.nickName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="score" label="成绩" align="center" width="80" sortable>
        <template #default="{ row }">
          <span v-if="row.score !== null">{{ Number(row.score).toFixed(1) ?? '-' }}</span>
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column v-if="!isDetail" prop="distributionNum" label="奖励蓝盾币" align="center" width="150">
        <template #default="{ row }">
          <span v-if="row.distributionNum !== null">{{ Number(row.distributionNum || 0) ?? '-' }}</span>
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column v-if="!isDetail" prop="distributionStatus" label="发放状态" align="center" width="150">
        <template #default="{ row }">
          <el-tag v-if="row.distributionStatus == '1'" class="has" round color="#ECF8F5" hit type="success">已发放</el-tag>
          <el-tag v-if="row.distributionStatus == '0'" round color="#FEF3EB" hit type="warning">待发放</el-tag>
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
          <span v-if="row.duration">{{ Math.floor(row.duration / 60) }}:{{ Math.floor(row.duration % 60) }}</span>
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="phonenumber" label="联系方式" width="150" align="center" v-if="!isDetail">
        <template #default="{ row }">
          {{ row?.phonenumber ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="departmentName" label="部门/施工队伍" align="center">
        <template #default="{ row }">
          {{ row.departmentName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="postName" label="岗位/施工班组" align="center">
        <template #default="{ row }">
          {{ row.postName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="start_time" label="考试时间" align="center" width="160" sortable>
        <template #default="{ row }">
          {{ row.startTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column v-if="showInfo" label="操作" align="center" width="180" fixed="right">
        <template #default="{ row }">
          <!-- 原 答题详情 -->
          <el-button
            :disabled="row.identityId != userIdentity?.id"
            type="primary"
            link
            @click="() => handleDisAgree(row?.activityManagementId, row?.identityId)"
            >考试详情</el-button
          >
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
