<template>
  <div class="flex flex-col h-full w-full">
    <SearchForm
      ref="formSearchRef"
      :form-config="formConfig"
      @search="handleQuery"
      @valueChange="valueChange"
      placeholder="姓名/账号"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
      <template #buttonGroup>
        <div>
          <el-button v-permission="'addAccount'" @click="handleExport" type="primary" plain>导出</el-button>
          <el-button v-permission="'freezeAccount'" @click="generateWorkLog" type="primary" plain>生成工作日志</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      @sort-change="sortChange"
      :data="tableData"
      v-loading="loading"
      class="flex-1"
      @selection-change="handleSelectionChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column label="账号" align="center" prop="accountId" min-width="120" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.accountId ? scope.row.accountId : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="姓名" align="center" prop="accountName" min-width="120" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.accountName ? scope.row.accountName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="项目名称" align="center" key="projectName" prop="projectName" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="标段号" align="center" key="orgName" prop="orgName" min-width="120" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgName ? scope.row.orgName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="日志内容" align="center" prop="operativeFunction" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.operativeFunction ? scope.row.operativeFunction : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="工作日志转化" align="center" prop="logContent" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.logContent ? scope.row.logContent : '-' }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="工作日志转化后" align="center" prop="logConversion" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.logConversion ? scope.row.logConversion : '-' }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="日志纠正" align="center" prop="checkPeople" min-width="80">
        <template #default="{ row }">
          <el-button link type="primary" @click="logCorrection(row)"> {{ row.logConversionType ? '查看' : '纠正' }}</el-button>
        </template>
      </el-table-column>
      <el-table-column sortable="custom" label="操作时间" align="center" key="createTime" prop="createTime" min-width="150" show-overflow-tooltip />
    </el-table>

    <!-- 日志纠正 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="form.logConversionType ? '日志纠正' : '日志查看'"
      v-model="visible"
      width="38%"
      class="min-h-2/4"
      @close="resetForm">
      <div class="px-4" v-loading="addLoading">
        <el-scrollbar class="h-35 details-box p-3">
          <div class="details-box">
            {{ form.logContent }}
          </div>
        </el-scrollbar>
        <el-form ref="formRef" :model="form" label-position="top" class="pt-4">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="纠正内容" prop="logConversion" :rules="[{ required: true, message: '请输入纠正内容', trigger: 'blur' }]">
                <el-input
                  v-if="!form.logConversionType"
                  :rows="5"
                  size="large"
                  maxlength="800"
                  show-word-limit
                  v-model="form.logConversion"
                  type="textarea"
                  placeholder="请输入" />
                <el-text v-else class="min-h-20 details-box p-3 w-full"> {{ form.logConversion }}</el-text>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer v-if="!form.logConversionType">
        <div class="flex flex-row justify-center">
          <el-button @click="resetForm">取消</el-button>
          <el-button type="primary" @click="submitForm"> 确定 </el-button>
        </div>
      </template>
    </DefaultDialog>
    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
  </div>
</template>
<script setup>
import { reactive, ref, onMounted, computed } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { download } from '@/utils/utils';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { getOperationLogList, detailOperationLog, editOperationLog } from '@/data/logManage/logManage';
import { getProjectList } from '@/data/projectAccess';
import { querySelectionList } from '@/data/IdentityInterface';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
const selectionIds = ref([]);
const tableData = ref([]);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const formConfig = reactive([
  { label: '账号', key: 'accountId', type: 'input', props: { placeholder: '请输入' } },
  { label: '姓名', key: 'accountName', type: 'input', props: { placeholder: '请输入' } },
  { label: '项目名称', key: 'projectIds', type: 'select', props: { placeholder: '请选择' }, options: computed(() => projectList.value) },
  { label: '标段号', key: 'orgIds', type: 'select', props: { placeholder: '请选择' }, options: computed(() => orgList.value) },
  { label: '单位名称', key: 'supervisionName', type: 'input', props: { placeholder: '请输入' } },
  { label: '日志内容', key: 'logContent', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '操作时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
]);
const formSearchRef = ref();
const visible = ref(false);
const totals = ref(0);
const searchData = ref({
  sort: 'DESC',
});
// 项目列表
const projectList = ref([]);
// 标段列表
const orgList = ref([]);
const form = reactive({});
const formRef = ref();

let lastProjectIds = null;

const valueChange = async (val) => {
  if (val.projectIds === lastProjectIds) {
    return;
  }
  if (val.projectIds) {
    lastProjectIds = val.projectIds;
    orgList.value = [];
    let params = { ...val };
    delete params?.orgIds;
    formSearchRef.value?.updateForm(params);
    const data = await querySelectionList({ projectId: val.projectIds });
    if (Array.isArray(data) && data?.length !== 0) {
      orgList.value = data.map((item) => {
        return {
          value: item.id,
          label: item.code,
        };
      });
    }
  } else {
    lastProjectIds = null;
  }
};

function handleQuery(params) {
  const { createTime, projectIds, orgIds, ...restParams } = params || {};
  let startDate, endDate;
  if (createTime && createTime.length === 2) {
    [startDate, endDate] = createTime;
  }
  const processedProjectIds = projectIds ? (Array.isArray(projectIds) ? projectIds : projectIds.split(',').filter(Boolean)) : [];
  const processedOrgIds = orgIds ? (Array.isArray(orgIds) ? orgIds : orgIds.split(',').filter(Boolean)) : [];
  const searchDataObj = {
    startDate,
    endDate,
    ...restParams,
  };
  if (processedProjectIds.length > 0) {
    searchDataObj.projectIds = processedProjectIds;
  }
  if (processedOrgIds.length > 0) {
    searchDataObj.orgIds = processedOrgIds;
  }
  searchData.value = searchDataObj;
  getList();
}

const resetForm = () => {
  if (!formRef.value) return;
  formRef.value.resetFields();
  visible.value = false;
};

const submitForm = async () => {
  if (!formRef.value) return;
  updateTrrLoading(async () => {
    await formRef.value.validate(async (valid) => {
      if (valid) {
        await editOperationLog(form).finally(() => {
          visible.value = false;
          ElMessage.success('纠正成功');
          getList();
        });
      }
    });
  });
};

const handleExport = async () => {
  if (selectionIds.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行下载');
    return;
  }
  const params = { ids: selectionIds.value };
  await download('/operationLog/operationLogExport', params);
};
const generateWorkLog = () => {
  formSearchRef.value?.updateForm({});
  ElMessage.warning('功能开发中！');
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

const handleSelectionChange = (row) => {
  selectionIds.value = row.map((item) => item.id);
};

const logCorrection = async (row) => {
  visible.value = true;
  addLoading.value = true;
  const { data } = await detailOperationLog(row.id);
  if (data) {
    Object.assign(form, data);
    addLoading.value = false;
  }
};

const getList = () => {
  const pageQuery = {
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
  };
  const params = {
    ...searchData.value,
    pageQuery,
  };
  wrapLoading(async () => {
    const { rows, total } = await getOperationLogList(params);
    tableData.value = rows;
    totals.value = total;
  });
};
onMounted(async () => {
  getList();
  await getProjectList().then((res) => {
    if (res.data) {
      projectList.value = res.data.map((item) => {
        return {
          value: item.id,
          label: item.name,
        };
      });
    }
  });
});
</script>
<style scoped lang="scss">
.details-box {
  background-color: rgba(249, 250, 251, 1);
  border-radius: 10px;
}
</style>
