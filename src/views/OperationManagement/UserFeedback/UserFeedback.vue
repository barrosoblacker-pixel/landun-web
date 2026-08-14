<template>
  <div class="w-full p-4 h-full overflow-hidden flex flex-col">
    <SearchForm
      :formConfig="filterConfig"
      @search="handleSearch"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
      placeholder="问题描述"
      custom-key="issueDesc"
      @value-change="handleValueChange">
      <template #buttonGroup>
        <div>
          <WithPermission :menuCode="'system:feedback:export'">
            <el-button type="primary" @click="handleExport">导出</el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:feedback:delete'">
            <el-button type="danger" :disabled="!selectedRows.length" @click="() => handleDelete()">批量删除</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table
      :data="feedbackTable"
      v-loading="loading"
      style="flex: 1"
      row-key="id"
      header
      @selection-change="handleSelected"
      @sort-change="handleSortChange">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column label="项目名称" align="center" key="projectName" prop="projectName" show-overflow-tooltip v-if="getTitleType('projectName')">
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="标段号" align="center" key="orgName" prop="orgName" show-overflow-tooltip v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row?.orgCode ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="问题类型" align="center" key="questionType" prop="questionType" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.questionType ? mapper[scope.row.questionType] : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="问题描述" align="center" key="issueDesc" prop="issueDesc" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.issueDesc ? scope.row.issueDesc : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="反馈人" align="center" key="createBy" prop="createBy" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.createBy ? scope.row.createBy?.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="联系方式" align="center" key="createTime" min-width="120" prop="phoneNumber" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.phoneNumber ? scope.row.phoneNumber : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="反馈时间" align="center" key="createTime" min-width="160" prop="createTime" show-overflow-tooltip sortable>
        <template #default="scope">
          <span>{{ scope.row.createTime ? scope.row.createTime : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <WithPermission :menuCode="'system:feedback:answer'">
            <el-button link type="primary" :disabled="row.status == 1" @click="handleDetails(row.id, 'answer')">回复</el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:feedback:detail'">
            <el-button link type="primary" @click="handleDetails(row.id)">详情</el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:feedback:delete'">
            <el-button link @click="handleDelete(row)" el-button :disabled="row.approveStatus === 'PENDING_REVIEW'" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      :page-sizes="defaultPageSizes"
      @change="() => getList({})">
    </BasePagination>

    <FeedbackDetail ref="feedbackDetailRef" @refresh-list="getList" />
  </div>
</template>
<script setup>
// 后台身份审核
import { ref, onMounted, reactive, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import { defaultPageSizes } from '@/constants/app';
import { querySelectionList } from '@/data/IdentityInterface';
import { getProjectList } from '@/data/project';
import { delFeedback, getFeedbackList } from '@/data/account';
import { ProblemTypeOptions } from '@/enums/global';
import FeedbackDetail from '@/views/Home/components/Feedback/feedbackDetail.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { download } from '@/utils/utils';
import WithPermission from '@/components/base/WithPermission.vue';
import BasePagination from '@/components/base/BasePagination.vue';
// import type { ComponentProps } from 'vue-component-type-helpers';
import { getTitleType } from '@/utils/titleTypeShow';
const { loading, wrapLoading } = useLoading();

const total = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const feedbackDetailRef = ref(null);
const feedbackTable = ref([]);
const selectedRows = ref([]);
const exportParams = reactive({});
const sortRules = ref({});

// 获取身份审核记录详情
const handleDetails = async (id, type) => {
  feedbackDetailRef.value?.open(id, type);
};

const { mapper, options } = ProblemTypeOptions;

const filterConfig = ref([
  {
    label: '项目名称',
    key: 'projectIds',
    type: 'select',
    props: { placeholder: '请选择', multiple: true, filterable: true, collapseTags: true, collapseTagsTooltip: true },
    options: computed(() => projectOpts.value),
    events: {
      change: (v) => {
        getSectionOpts(v);
      },
    },
  },
  { label: '标段名称', key: 'orgId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => sectionOpts.value) },
  // { label: '项目名称', key: 'projectName', type: 'input', props: { placeholder: '请输入' } },
  // { label: '标段号', key: 'bidSection', type: 'input', props: { placeholder: '请输入' } },
  { label: '问题类型', key: 'type', type: 'checkbox', options: options },
  { label: '问题描述', key: 'issueDesc', type: 'input', props: { placeholder: '请输入' } },
  { label: '联系方式', key: 'phoneNumber', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '反馈时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
const SearchFormRef = ref(null);
const projectOpts = ref([]);
function getProjectOpts() {
  getProjectList({}).then((res) => {
    projectOpts.value = (res.data || []).map((i) => {
      return { label: i.name, value: i.id };
    });
  });
}
//项目选择更新
const sectionOpts = ref([]);
function getSectionOpts(value) {
  SearchFormRef.value?.updateFormByKeys('orgId', null);
  if (!value || value.length === 0) {
    sectionOpts.value = [];
  } else {
    const pId = Array.isArray(value) ? value.join(',') : value;
    querySelectionList({ projectId: pId }).then((res) => {
      sectionOpts.value = (res || []).map((i) => {
        return { label: i.code, value: i.id };
      });
    });
  }
}
const handleDelete = async (row) => {
  ElMessageBox.confirm(`是否确认删除${row ? '本条' : '已选择反馈'}数据?`, '提示', { type: 'warning' }).then(async () => {
    const ids = row?.id ? [row?.id ?? ''] : selectedRows.value.map((item) => item.id ?? '');
    await delFeedback(ids).then(() => {
      ElMessage.success('删除成功');
      getList();
    });
  });
};

/** 查询用户列表 */

const getList = () => {
  wrapLoading(async () => {
    // const { createTime = [], ...other } = val;
    await getFeedbackList({
      ...searchParams.value,
      ...paginationParams.value,
      ...sortRules.value,
    }).then((res) => {
      feedbackTable.value = res.rows ?? [];
      total.value = res.total ?? 0;
    });
  });
};

const handleSortChange = (data) => {
  const { prop, order } = data;
  if (prop && order) {
    const pattern = order.replace(/ending$/, '');
    sortRules.value = { sort: pattern.toLocaleUpperCase() };
  } else {
    sortRules.value = {};
  }
  getList({});
};

const handleSelected = (selection) => {
  selectedRows.value = selection ?? [];
};

onMounted(() => {
  getProjectOpts();
  getList({});
});

const handleExport = async () => {
  const params = { ...exportParams.value, idList: selectedRows.value.map((item) => item.id ?? '') };
  await download('/system/feedBack/export', params);
};

const handleValueChange = (val) => {
  exportParams.value = val;
};
const searchParams = ref({});
const handleSearch = (val) => {
  if (!val?.projectIds || val?.projectIds.length === 0) {
    sectionOpts.value = [];
    // searchFom.value.postId = null
    SearchFormRef.value?.updateFormByKeys('orgId', null);
  }
  searchParams.value = { ...val, startDate: val?.createTime?.[0], endDate: val?.createTime?.[1] };
  getList();
};
</script>
