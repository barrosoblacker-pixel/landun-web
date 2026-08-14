<template>
  <div class="flex flex-col h-full w-full new-settings">
    <SearchForm
      title="工作日志"
      :form-config="formConfig"
      @search="handleQuery"
      :custom-key="'keywords'"
      placeholder="姓名/工作日志转化"
      search-input-mode="hover"
      button-group-position="after-search"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
      <template #buttonGroup>
        <el-button v-permission="'systemCenter:workLog:export'" :disabled="!selectionRows?.length" @click="handleExport"> 台账导出 </el-button>
        <el-button v-permission="'systemCenter:workLog:export'" :disabled="selectionRows?.length != 1" @click="customExport"> 自定义导出 </el-button>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      @sort-change="sortChange"
      :data="tableData"
      v-loading="loading"
      class="flex-1 no-border-table"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      border
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        column-key="projectName"
        :width="colWidths.projectName"
        min-width="150"
        show-overflow-tooltip
        v-if="getTitleType('projectName')">
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        key="orgName"
        prop="orgName"
        column-key="orgName"
        :width="colWidths.orgName"
        min-width="120"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row.orgName ? scope.row.orgName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="姓名"
        align="left"
        prop="accountName"
        column-key="accountName"
        :width="colWidths.accountName"
        min-width="120"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.accountName ? scope.row.accountName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="日志内容"
        align="left"
        prop="operativeFunction"
        column-key="operativeFunction"
        :width="colWidths.operativeFunction"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.operativeFunction ? scope.row.operativeFunction : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="工作日志转化"
        align="left"
        prop="logContent"
        column-key="logContent"
        :width="colWidths.logContent"
        min-width="200"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.logContent ? scope.row.logContent : '-' }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="工作日志转化后" align="center" prop="logConversion" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.logConversion ? scope.row.logConversion : '-' }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="日志纠正" align="left" prop="checkPeople" column-key="checkPeople" :width="colWidths.checkPeople" min-width="80">
        <template #default="{ row }">
          <el-button v-permission="'systemCenter:workLog:view'" link type="primary" @click="logCorrection(row)">
            {{ row.logConversionType ? '查看' : '纠正' }}</el-button
          >
        </template>
      </el-table-column>
      <el-table-column
        sortable="custom"
        label="操作时间"
        align="left"
        key="createTime"
        prop="createTime"
        column-key="createTime"
        :width="colWidths.createTime"
        min-width="150"
        show-overflow-tooltip />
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
        <div class="flex flex-row justify-center gap-2">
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
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'WORK_LOG'" />
  </div>
</template>
<script setup>
import { getTitleType } from '@/utils/titleTypeShow';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { reactive, ref, onMounted, watch, computed } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { download } from '@/utils/utils';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { useLoading } from '@/composables/useLoading';
import { useTableColStore } from '@/store/tableColStore';

const TABLE_CONFIG_CODE = 'WORKLOG_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { getOperationLogList, detailOperationLog, editOperationLog } from '@/data/logManage/logManage';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value || {};
const { orgList } = storeToRefs(useSectionStore());
const selectionRows = ref([]);
const tableData = ref([]);
const paginationParams = ref({ pageNumber: 1 });
const formConfig = reactive([
  { label: '姓名', key: 'accountName', type: 'input', props: { placeholder: '请输入' } },
  { label: '日志内容', key: 'operativeFunction', type: 'input', props: { placeholder: '请输入' } },
  { label: '工作日志转化', key: 'logContent', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '操作时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
]);
const visible = ref(false);
const totals = ref(0);
const searchData = ref({
  sort: 'DESC',
});
const form = reactive({});
const formRef = ref();
// search搜索事件

function handleQuery(params) {
  const { createTime, ...restParams } = params || {};
  let startDateTime, endDateTime;
  if (createTime && createTime.length === 2) {
    [startDateTime, endDateTime] = createTime;
  }
  searchData.value = {
    startDateTime,
    endDateTime,
    ...restParams,
  };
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
        form.orgId = orgId;
        form.projectId = projectId;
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
  const params = { ids: selectionRows.value.map((item) => item.id) };
  await download('/operationLog/operationLogExport', params);
};
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionRows.value);
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

const handleSelectionChange = (row) => {
  selectionRows.value = row || [];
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
    orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
    orgId: orgId,
    projectId: projectId,
    ...searchData.value,
    pageQuery,
  };
  wrapLoading(async () => {
    const { rows, total } = await getOperationLogList(params);
    tableData.value = rows;
    totals.value = total;
  });
};

watch(
  () => orgList.value,
  () => {
    getList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});
</script>
<style scoped lang="scss">
.details-box {
  background-color: rgba(249, 250, 251, 1);
  border-radius: 10px;
}

.user-manage-toolbar-actions {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;

  :deep(.el-button) {
    margin-left: 0 !important;

    &:not(.el-button--primary) {
      background-color: #f1f2f4 !important;
      border-color: #f1f2f4 !important;
      color: #303133 !important;
      border-radius: 6px !important;
      font-weight: 500 !important;
      height: 32px;

      &:hover,
      &:focus {
        background-color: #e4e7ed !important;
        border-color: #e4e7ed !important;
        color: #303133 !important;
      }
    }
  }

  :deep(.el-dropdown) {
    line-height: 1;
  }
}

:global(.user-manage-toolbar-dropdown) {
  min-width: 110px;
  padding: 6px 0 !important;
}

:global(.user-manage-toolbar-dropdown .el-dropdown-menu__item) {
  justify-content: center;
  height: 32px;
  line-height: 32px;
  padding: 0 16px !important;
}
</style>
