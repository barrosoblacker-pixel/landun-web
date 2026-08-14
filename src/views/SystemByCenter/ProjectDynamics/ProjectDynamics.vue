<template>
  <div class="industryNews w-full h-full overflow-hidden flex flex-col new-settings">
    <!-- 项目动态 -->
    <!-- 操作按钮组及筛选 -->
    <SearchForm
      title="项目动态"
      :form-config="formConfig"
      @search="handleQuery"
      placeholder="标题"
      :custom-key="'keyWord'"
      search-input-mode="hover"
      button-group-position="after-search">
      <template #buttonGroup>
        <el-button
          v-permission="'system:projectDynamics:submitReview'"
          :disabled="!selectionIds.length || selectionIds.some((item) => item?.publishStatus === 'IN_REVIEW' || item?.publishStatus === 'PASSED')"
          @click="() => initiateRef?.trigger()">
          提交审核
        </el-button>
        <el-button
          v-permission="'system:projectDynamics:revokeApprovalReview'"
          :disabled="!selectionIds.length || selectionIds.some((item) => item?.publishStatus !== 'IN_REVIEW')"
          @click="() => revokeRef?.trigger()">
          撤销审核
        </el-button>
        <el-button v-permission="'systemCenter:projectDynamics:batchDel'" :disabled="selectedRow.length == 0" @click="delRows()">
          批量删除
        </el-button>
        <WithPermission :menu-code="'systemCenter:projectDynamics:add'">
          <el-button @click="showLawDrawer(null, 'add', '1')" type="primary">新增</el-button>
        </WithPermission>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      class="flex-1 no-border-table"
      @sort-change="sortChange"
      v-loading="tableLoading"
      :data="dataList"
      row-key="id"
      @selection-change="handleSelected"
      @header-dragend="handleHeaderDragend"
      border
      body-class="tableBox">
      <el-table-column type="selection" width="50" />
      <el-table-column label="序号" align="left" type="index" width="60" fixed />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        column-key="projectName"
        :width="colWidths.projectName"
        v-if="getTitleType('projectName')"
        min-width="180"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        column-key="orgCode"
        :width="colWidths.orgCode"
        v-if="getTitleType('bidSectionName')"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="标题" prop="name" column-key="name" :width="colWidths.name" align="left" :show-overflow-tooltip="true" min-width="200">
        <template #default="{ row }">
          {{ row?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="审核状态" prop="publishStatus" column-key="publishStatus" :width="colWidths.publishStatus" align="left">
        <template #default="{ row }">
          <DictTag
            v-if="row.publishStatus"
            :options="objectToTagsEnum(globalAuditStatusTagsOptions)"
            :value="String(row.publishStatus ?? '')"
            round />
          <span v-else>{{ '-' }}</span>
        </template>
        <!-- <template #default="{ row }">
          <dict-tag effect="light" round :options="PUBLISH_ENUM" :value="row.publishStatus" />
        </template> -->
      </el-table-column>
      <el-table-column label="发布状态" prop="status" column-key="status" :width="colWidths.status" align="left" min-width="150">
        <template #default="{ row }">
          <el-switch v-model="row.status" :disabled="!isSwitchEnabled(row.publishStatus)" @change="handleStatusChange(row)" />
        </template>
      </el-table-column>
      <el-table-column label="浏览量" prop="count" column-key="count" :width="colWidths.count" align="left">
        <template #default="{ row }">
          {{ row.count || 0 }}
        </template>
      </el-table-column>
      <el-table-column label="创建人" prop="userName" column-key="userName" :width="colWidths.userName" align="left">
        <template #default="{ row }">
          {{ row.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        sortable="custom"
        label="创建时间"
        prop="createTime"
        column-key="createTime"
        :width="colWidths.createTime"
        align="left"
        min-width="200">
        <template #default="{ row }">
          {{ row?.createTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        label="备注"
        prop="remark"
        column-key="remark"
        :width="colWidths.remark"
        align="left"
        :show-overflow-tooltip="true"
        min-width="200">
        <template #default="{ row }">
          {{ row?.remark ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="left" width="240" fixed="right">
        <template #default="{ row }">
          <!-- <WithPermission :menu-code="'systemCenter:projectDynamics:audit'">
            <el-button link type="primary" :disabled="row.publishStatus != 'WAIT_REVIEW'" @click="auditRows(row, 'audit')">审核</el-button>
          </WithPermission> -->
          <WithPermission :menu-code="'systemCenter:projectDynamics:edit'">
            <el-button
              link
              type="primary"
              :disabled="row.publishStatus == 'IN_REVIEW' || row.publishStatus == 'PASSED'"
              @click="showLawDrawer(row, 'edit', '1')"
              >编辑</el-button
            >
          </WithPermission>
          <WithPermission :menu-code="'systemCenter:projectDynamics:detail'">
            <el-button link type="primary" @click="auditRows(row, 'detail')">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'systemCenter:projectDynamics:del'">
            <el-button link type="danger" :disabled="row.publishStatus === 'PASSED' && row.status === true" @click="delRows(row)">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="getTableList" />
    <industryNewsDrawer ref="industryNewsDrawerRef" @refresh-data="getTableList" :type="'projectDynamics'" />
    <auditDrawer ref="auditDrawerRef" @refresh-data="getTableList" />
    <div style="display: none">
      <InitiateApprovalButton
        ref="initiateRef"
        :to-body="true"
        :modelName="ApprovalFlowModuleEnum.PROJECT_UPDATES"
        :callback="callback"
        @submit-success="
          () => {
            isTriggeredByTargetButtons = true;
            getTableList();
          }
        " />
      <RevokeApprovalButton
        ref="revokeRef"
        :modelName="ApprovalFlowModuleEnum.PROJECT_UPDATES"
        :callback="callback"
        @submit-success="
          () => {
            isTriggeredByTargetButtons = true;
            getTableList();
          }
        " />
    </div>
  </div>
</template>
<script setup>
import { objectToTagsEnum } from '@/utils/utils';
import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions } from '@/enums/global';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getTitleType } from '@/utils/titleTypeShow';
import { onMounted, reactive, ref, watch, computed } from 'vue';
import BasePagination from '@/components/base/BasePagination.vue';
import DictTag from '@/components/base/DictTag.vue';
import { SORT_MAP, validateSelectedRow } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import industryNewsDrawer from '@/views/OperationManagement/IndustryNews/components/industryNewsDrawer.vue';
import auditDrawer from '@/views/OperationManagement/IndustryNews/components/auditDrawer.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { searchIndustryNewsListService, delIndustryNewsService, editIndustryNewsService } from '@/data/OperationManage/dataManage.js';
import WithPermission from '@/components/base/WithPermission.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';

const TABLE_CONFIG_CODE = 'PROJECTDYNAMICS_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const selectionIds = ref([]);
const dataList = ref([]);
const selectedRow = ref([]);
const tableLoading = ref(false);
const industryNewsDrawerRef = ref(null);
const auditDrawerRef = ref(null);
const initiateRef = ref(null);
const revokeRef = ref(null);
const total = ref(0);
const searchData = ref({
  sort: 'DESC',
});
const auditStatusOptions = [
  { label: '待提交', value: 'TO_BE_SUBMITTED' },
  { label: '待审核', value: 'IN_REVIEW' },
  { label: '已通过', value: 'PASSED' },
  { label: '未通过', value: 'FAIL' },
  { label: '已撤销', value: 'REVOKED' },
];
const { options } = globalAuditStatusTagsOptions;
console.log(options);
const isTriggeredByTargetButtons = ref(false);
// const value1 = ref(true);
const paginationParams = ref({ pageNumber: 1 });
const formConfig = reactive([
  { label: '标题', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '审核状态',
    key: 'statusList',
    type: 'checkbox',
    options: auditStatusOptions,
  },
  // { label: '创建人', key: 'searchCreateBy', type: 'input' },
  {
    label: '发布状态',
    key: 'stList',
    type: 'checkbox',
    options: [
      { label: '开启', value: 1 },
      { label: '关闭', value: 0 },
    ],
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
// search搜索事件
function handleQuery(params) {
  paginationParams.value.pageNumber = 1;
  if (params) {
    let { createTime } = params;
    let { sort } = searchData.value;
    let startDate = createTime && createTime[0] ? createTime[0] : null;
    let endDate = createTime && createTime[1] ? createTime[1] : null;
    searchData.value = { ...params, createTime: undefined, sort, startDate, endDate };
    delete searchData.value.createTime;
  } else {
    searchData.value = { sort: 'DESC' };
  }
  getTableList();
}
const callback = () => {
  return selectionIds.value?.map((item) => item?.id ?? '')?.filter(Boolean) ?? [];
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getTableList();
}

// 获取列表
async function getTableList() {
  tableLoading.value = true;
  try {
    const res = await searchIndustryNewsListService({
      ...searchData.value,
      ...paginationParams.value,
      dataSource: '1',
      orgIds: orgList.value?.length ? orgList.value.map((item) => item.id ?? '') : undefined,
    });
    total.value = res.total || 0;
    dataList.value = res.rows || [];
    for (const row of dataList.value) {
      if (row.status === null || row.status === undefined) {
        row.status = false;
      }
      if (isTriggeredByTargetButtons.value && row.publishStatus === 'PASSED') {
        try {
          await editIndustryNewsService({ ...row, status: true });
          row.status = true;
        } catch (error) {
          console.error('更新 status 失败', error);
        }
      }
    }
    selectedRow.value = [];
  } catch (error) {
    console.error('获取表格数据失败', error);
  } finally {
    isTriggeredByTargetButtons.value = false;
    tableLoading.value = false;
  }
}
// 列表选择
function handleSelected(selection) {
  selectedRow.value = selection || [];
  selectionIds.value = selection ?? [];
}

const updateStatus = async (row) => {
  tableLoading.value = true;
  const { code } = await editIndustryNewsService(row);
  if (code === 200) {
    ElMessage.success('操作成功');
    getTableList();
  }
  tableLoading.value = false;
};

//   批量审核
function auditRows(row, type) {
  if (row) {
    auditDrawerRef.value.showDrawer(row, type);
  } else {
    // 批量审核
    let str = validateSelectedRow('publishStatus', ['RETRACTED', 'NOPASS', 'WAIT_SUBMIT', 'PUBLISHED'], selectedRow.value);
    if (str) {
      ElMessage.warning(`名称为${str}不可审核!`);
      return;
    }
    ElMessageBox.confirm(`是否确认将当前选中数据通过审核？`, '系统提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(() => {
      let ids = selectedRow.value.map((item) => item.id);
      editIndustryNewsService({ ids, publishStatus: 'PUBLISHED' }).then(() => {
        getTableList();
        ElMessage.success('操作成功!');
      });
    });
  }
}
// 批量删除
function delRows(row) {
  let delIds = [];
  if (row) {
    delIds = [row.id];
  } else {
    let str = validateSelectedRow('publishStatus', ['WAIT_REVIEW', 'PUBLISHED'], selectedRow.value);
    if (str) {
      ElMessage.warning(`名称为${str}不可删除!`);
      return;
    }
    delIds = selectedRow.value.map((item) => item.id);
  }
  ElMessageBox.confirm(`是否确认删除！`, '系统提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    delIndustryNewsService(delIds).then(() => {
      getTableList();
      ElMessage.success('操作成功!');
    });
  });
}

const handleStatusChange = (row) => {
  // 仅当审核状态为已通过时，允许变更发布状态
  if (row.publishStatus !== 'PASSED') {
    row.status = true;
    return;
  }
  updateStatus(row);
};

const isSwitchEnabled = (publishStatus) => {
  return publishStatus === 'PASSED';
};

// 新增法律法规
function showLawDrawer(row, type, source) {
  const obj = {
    orgId: orgId,
    projectId: projectId,
  };
  //edit-编辑 detail-详情 add-新增
  industryNewsDrawerRef.value.showDrawer(row, type, source, obj);
}
// 撤销审核
// function cancelAudit() {
//   let str = validateSelectedRow('publishStatus', ['NOPASS', 'PUBLISHED', 'RETRACTED', 'WAIT_SUBMIT', 'PUBLISHED'], selectedRow.value);
//   if (str) {
//     ElMessage.warning(`名称为${str}不可撤销!`);
//     return;
//   }
//   ElMessageBox.confirm(`是否确认将当前选中待审核数据撤销？`, '系统提示', {
//     confirmButtonText: '确认',
//     cancelButtonText: '取消',
//     type: 'warning',
//   }).then(() => {
//     let ids = selectedRow.value.map((item) => item.id);
//     editIndustryNewsService({ ids, publishStatus: 'RETRACTED', flag: 0 }).then(() => {
//       getTableList();
//       ElMessage.success('操作成功!');
//     });
//   });
// }
// 撤销发布
// function cancelPublish() {
//   let str = validateSelectedRow('publishStatus', ['WAIT_REVIEW', 'NOPASS', 'RETRACTED', 'WAIT_SUBMIT'], selectedRow.value);
//   if (str) {
//     ElMessage.warning(`名称为${str}不可撤销!`);
//     return;
//   }
//   ElMessageBox.confirm(`是否确认将当前选中已发布数据撤销？`, '系统提示', {
//     confirmButtonText: '确认',
//     cancelButtonText: '取消',
//     type: 'warning',
//   }).then(() => {
//     let ids = selectedRow.value.map((item) => item.id);
//     editIndustryNewsService({ ids, publishStatus: 'RETRACTED', flag: 1 }).then(() => {
//       getTableList();
//       ElMessage.success('操作成功!');
//     });
//   });
// }
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getTableList();
});
watch(
  () => orgList.value,
  () => {
    getTableList();
  },
  { deep: true }
);
</script>
<style lang="scss"></style>
<style lang="scss" scoped>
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

:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
.industryNews {
  .auditBox {
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 20px;
    min-width: 60px;
  }
  .topBox {
    margin-bottom: 10px;
    .actionBox {
      display: flex;
      justify-content: space-between;
      &_right {
        display: flex;
        align-items: center;
        gap: 5px;
        img {
          width: 20px;
          height: 20px;
        }
      }
    }
  }
  .searchBox {
    background-color: #f1f2f4;
    box-sizing: border-box;
    display: flex;
    //   flex-direction: column;
    flex-wrap: wrap;
    padding: 20px 30px;
    margin-top: 10px;
    gap: 30px;
    &_item {
      width: 48%;
      display: flex;
      align-items: center;
      background-color: white;
      // height: 30px;
      border-radius: 4px;
      padding: 0 14px;
      box-sizing: border-box;
      .label {
        width: 100px;
        border-right: 1px solid #d6d9dd;
      }
      .value {
        padding: 0 14px;
        flex: 1;
      }
    }
    &_footer {
      width: 100%;
      display: flex;
      justify-content: end;
    }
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
