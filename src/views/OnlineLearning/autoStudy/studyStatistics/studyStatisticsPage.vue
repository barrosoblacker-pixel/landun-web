<template>
  <div class="w-full h-full flex flex-col gap-4 min-h-0" v-loading="loading">
    <div class="w-full h-[26vh] border rounded-2">
      <ClassHourStatistics ref="ClassHourStatisticsRef" />
    </div>
    <div class="w-full flex-1 flex flex-col">
      <SearchForm ref="SearchFormRef" class="" :formConfig="filterConfig" @search="handleSearch" :custom-key="'likeName'" placeholder="姓名">
        <template #buttonGroup>
          <div>
            <el-button :disabled="selectionList?.length == 0" @click="exportData" type="primary" plain>台账导出</el-button>
          </div>
        </template>
      </SearchForm>
      <el-table
        v-if="tableConfigReady"
        style="flex: 1"
        class="no-border-table"
        border
        v-loading="tableLoading"
        :data="tableData"
        row-key="id"
        @selection-change="handleSelected"
        @header-dragend="handleHeaderDragend"
        body-class="tableBox">
        <el-table-column type="selection" width="50" :resizable="false" />
        <el-table-column label="项目名称" align="left" prop="projectName" :width="colWidths.projectName" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.projectName || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="标段号" prop="orgCode" align="left" :width="colWidths.orgCode" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.orgCode || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="姓名" prop="loginAccount" align="left" :width="colWidths.loginAccount" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="部门/施工队班组" prop="ip" align="left" :width="colWidths.ip" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.departmentName || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="岗位/施工班组" prop="location" align="left" :width="colWidths.location" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.postName || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="获得学时" prop="os" align="left" :width="colWidths.os" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.credit || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="最近一次学习" prop="browser" align="left" :width="colWidths.browser" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.createTime || '-' }}
          </template>
        </el-table-column>
      </el-table>
      <BasePagination
        @change="() => getDataList()"
        v-show="total > 0"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        :total="total">
      </BasePagination>
    </div>
  </div>
</template>

<script setup>
import { getDepartmentPostTree } from '@/data/departPosition';
import { download, arrayToTree } from '@/utils/utils';
import BasePagination from '@/components/base/BasePagination.vue';

import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { onMounted, ref, inject, computed, watch } from 'vue';
import { getWorkCrewList } from '@/data/bidSectionGroup/bidSectionGroup';
import ClassHourStatistics from './components/classHourStatistics.vue';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
import { storeToRefs } from 'pinia';
import { getStudyTimeStaticsApi } from '@/data/onlineLearningApi/studyDataConfigApi';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList, sectionId } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'STUDY_STATISTICS_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, _oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const departmentOpts = ref([]);
const postOpts = ref([]);
const SearchFormRef = ref(null);
// 施工队伍
const construction = ref([]);
const teamOpts = ref([]);
const filterConfig = ref([
  { label: '姓名', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '部门',
    key: 'departmentId',
    type: 'select',
    props: { placeholder: '请选择' },
    options: computed(() => departmentOpts.value),
    events: {
      change: (v) => {
        updateDepart(v);
      },
    },
  },
  { label: '岗位', key: 'postId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => postOpts.value) },
  {
    label: '施工队伍',
    key: 'constructionId',
    type: 'select',
    props: { placeholder: '请选择' },
    options: computed(() => construction.value),
    events: {
      change: (v) => {
        updateTeams(v);
      },
    },
  },
  { label: '施工班组', key: 'teamId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => teamOpts.value) },
]);
// 获取部门岗位
const getDepartment = () => {
  SearchFormRef.value?.updateFormByKeys('departmentId', null);
  // 项目标段接入后orgId传当前
  getDepartmentPostTree({ orgId: sectionId.value || sectionInfo.value.orgId, isShowAll: true }).then((res) => {
    departmentOpts.value = arrayToTree(res?.data?.data || []);
    departmentOpts.value = departmentOpts.value.map((item) => {
      return { ...item, label: item.departmentName, value: item.id };
    });
  });
};
//部门更新
function updateDepart(v) {
  const selectedDept = departmentOpts.value?.find((dept) => dept.id === v);
  if (selectedDept && Array.isArray(selectedDept.posts)) {
    postOpts.value = selectedDept.posts.map((post) => ({
      value: post.id,
      label: post.postName,
    }));
  }
  SearchFormRef.value?.updateFormByKeys('postId', null);
}
// 获取施工队伍
function getTeamOpts() {
  SearchFormRef.value?.updateFormByKeys('departmentIdon', null);
  let id = orgList.value.length == 1 ? orgList.value[0]?.id : null;
  if (id) {
    getWorkCrewList({ orgId: id }).then((res) => {
      construction.value = (res.data || []).map((item) => {
        return { ...item, label: item.crewName, value: item.id };
      });
    });
  } else {
    construction.value = [];
  }
}
// 施工班组更新
function updateTeams(v) {
  const selectedTeamDept = construction.value?.find((dept) => dept.id === v);
  teamOpts.value =
    selectedTeamDept.children?.map((team) => ({
      value: team.id,
      label: team.crewName,
    })) || [];

  SearchFormRef.value?.updateFormByKeys('teamOptsId', null);
}
const searchFom = ref({});
const handleSearch = (params) => {
  searchFom.value = { ...params };
  //子父联动筛选父级不存在子级直接清空
  if (!searchFom.value.departmentId) {
    postOpts.value = [];
    // searchFom.value.postId = null
    SearchFormRef.value?.updateFormByKeys('postId', null);
  }
  if (!searchFom.value.constructionId) {
    teamOpts.value = [];
    // searchFom.value.teamId = null
    SearchFormRef.value?.updateFormByKeys('teamId', null);
  }
  getDataList();
};

const tableLoading = ref(false);
const tableData = ref([]);
const loading = ref(false);
const total = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
function getDataList() {
  loading.value = true;
  searchFom.value.orgIds = orgList.value.map((item) => item.id);
  getStudyTimeStaticsApi({ ...searchFom.value, ...paginationParams.value })
    .then((res) => {
      tableData.value = res?.data?.rows || [];
      selectionList.value = [];
      total.value = res?.data?.total;
    })
    .finally(() => {
      loading.value = false;
    });
}
const selectionList = ref([]);
const handleSelected = (val) => {
  selectionList.value = val;
};
const ClassHourStatisticsRef = ref(null);
function exportData() {
  let ids = selectionList.value.map((i) => i.id);
  download('/learning/config/exportStudyRecord', {
    ids,
  });
}
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getDepartment();
  getTeamOpts();
  ClassHourStatisticsRef.value.initComponentData();
  getDataList();
});
watch(
  () => orgList.value,
  () => {
    getTeamOpts();
    getDepartment();
    //初始化图标数据
    ClassHourStatisticsRef.value.initComponentData();
    getDataList();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped></style>
