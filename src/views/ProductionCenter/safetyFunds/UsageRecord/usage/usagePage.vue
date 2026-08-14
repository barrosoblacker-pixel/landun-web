<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
      :formConfig="filterConfig"
      :customKey="'name'"
      :batch-actions="['提交审核', '撤销审核', '台账导出']"
      batch-button-position="original"
      @search="handleSearch"
      placeholder="计划名称">
      <template #buttonGroup>
        <div class="flex">
          <el-button class="batch-btn" type="primary" @click="configurationFunc" plain v-permission="'system:usage:audit'">审核流程配置</el-button>
          <el-button
            type="primary"
            plain
            :disabled="selectedUsers.length === 0 || selectedUsers.some((user) => user.auditStatus == 'IN_REVIEW' || user.auditStatus == 'PASSED')"
            @click="auditLoadingFunc"
            v-permission="'system:usage:audit'"
            >提交审核</el-button
          >
          <el-button
            type="primary"
            plain
            :disabled="
              selectedUsers.length === 0 ||
              selectedUsers.some(
                (user) =>
                  user.auditStatus == 'TO_BE_SUBMITTED' || user.auditStatus == 'FAIL' || user.auditStatus == 'PASSED' || user.auditStatus == 'REVOKED'
              )
            "
            @click="cancelAuditFunc"
            v-permission="'system:usage:audit'"
            >撤销审核</el-button
          >
          <el-button :disabled="!selectedUsers?.length" type="primary" v-permission="'system:usage:drillRecordExport'" plain @click="exportExcel"
            >台账导出</el-button
          >
          <el-button type="primary" @click="addRecordEditFunc('add')" v-permission="'system:usage:add'">新增记录</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      v-loading="loading"
      :data="usageTable"
      border
      style="flex: 1"
      row-key="id"
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName"
        show-overflow-tooltip
        v-if="getTitleType('projectName')">
        <template #default="{ row }">{{ row.projectName || '-' }}</template>
      </el-table-column>
      <el-table-column align="left" label="标段号" prop="orgCode" :width="colWidths.orgCode" v-if="getTitleType('bidSectionName')">
        <template #default="{ row }">{{ row.orgCode || '-' }}</template>
      </el-table-column>
      <el-table-column align="left" label="名称" prop="name" :width="colWidths.name" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">{{ row.name || '-' }}</template>
      </el-table-column>
      <!-- <el-table-column align="left" label="选择现场签认记录" prop="planName" width="220" /> -->
      <el-table-column align="left" label="审核状态" prop="auditStatus" :width="colWidths.auditStatus">
        <template #default="{ row }">
          <DictTag effect="light" round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.auditStatus ?? '-')" />
        </template>
      </el-table-column>
      <el-table-column align="left" label="投入总价（元）" prop="totalPrice" :width="colWidths.totalPrice" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">{{ row.totalPrice ?? '-' }}</template>
      </el-table-column>
      <el-table-column align="left" label="关联签认记录" prop="siteEndorses" :width="colWidths.siteEndorses" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">
          <div @click="signDialogRef.signDialogVisibleOpen(row.siteEndorses, 'details')" class="text-[#0079fd] cursor-pointer">
            {{ row.siteEndorses?.length ?? '-' }}
          </div>
        </template>
      </el-table-column>
      <el-table-column align="left" label="审核金额（元）" prop="auditPrice" :width="colWidths.auditPrice" min-width="120">
        <template #default="{ row }">
          <el-popover class="box-item" :content="textConversion(row.auditPriceDetail)" placement="left">
            <template #reference>
              <div class="text-[#0079fd] cursor-pointer">
                {{ row.auditPrice ?? '-' }}
              </div>
            </template>
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" prop="createBy" :width="colWidths.createBy" min-width="120">
        <template #default="scope">
          {{ scope.row.createBy?.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建时间"
        prop="createTime"
        :width="colWidths.createTime"
        sortable="custom"
        min-width="120"
        show-overflow-tooltip>
        <template #default="{ row }">{{ row.createTime || '-' }}</template>
      </el-table-column>
      <el-table-column align="left" label="提交审核时间" prop="auditSubmitTime" :width="colWidths.auditSubmitTime" min-width="200" sortable="custom">
        <template #default="{ row }">{{ row.auditSubmitTime || '-' }}</template>
      </el-table-column>
      <el-table-column align="left" label="修改记录" column-key="record" :width="colWidths.record" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="操作" width="300" fixed="right" :resizable="false">
        <template #default="{ row }">
          <el-button :disabled="row.isAuditUser == false" link type="primary" @click="detailReviewPlanFunc('audit', row.name, row.id)"
            >审核
          </el-button>
          <el-button
            v-permission="'system:usage:useRecord'"
            link
            type="primary"
            :disabled="row.auditStatus == 'IN_REVIEW' || row.auditStatus == 'PASSED'"
            @click="handleUseRecord(row.name, row)"
            >使用记录
          </el-button>
          <el-button link type="primary" @click="addRecordEditFunc('edit', row)" v-permission="'system:usage:add'">编辑 </el-button>
          <el-button link type="primary" @click="usageDetailsDialogFunc(row.id)" v-permission="'system:usage:detail'">详情 </el-button>
          <el-button link type="danger" @click="deleteRecordFunc(row)" v-permission="'system:usage:delete'">删除 </el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getUseRecordListFunc()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>

    <!-- 提交审核弹窗 -->
    <DefaultDialog
      destroy-on-close
      append-to-body
      :lock-scroll="false"
      ref="submitAuditDialogRef"
      title="选择审批流程"
      v-model="dialogVisible"
      width="400px">
      <div v-loading="submitLoading">
        <el-select v-model="configId" clearable placeholder="请选择审批流程">
          <el-option v-for="item in approvalOptions" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 新增/编辑记录弹窗 -->
    <DefaultDialog
      destroy-on-close
      append-to-body
      :lock-scroll="false"
      ref="addRecordDialogRef"
      :title="recordText"
      v-model="addRecordDialogVisible"
      @close="dialogRecordClosed"
      width="400px">
      <el-form :model="formRecordData" :rules="recordRules" ref="formRef" label-position="top" label-width="120px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="formRecordData.name" placeholder="请输入" maxlength="50" />
        </el-form-item>
        <el-form-item label="选择现场签认记录" prop="planId">
          <el-input readonly @click="signDialogRef.signDialogVisibleOpen(selectedSignUsers)" v-model="formRecordData.planId" placeholder="请选择" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogRecordClosed">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitRecordForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 使用记录 -->
    <usageRecordDialog ref="usageRecordDialogRef" @obtainList="getUseRecordListFunc" />
    <!-- 签认记录弹窗 -->
    <signDialog ref="signDialogRef" @signDialogVisibleConfirm="signDialogVisibleConfirm" />
    <!-- 审核 -->
    <reviewDetailsDialog ref="reviewDetailsDialogRef" @obtainList="getUseRecordListFunc"></reviewDetailsDialog>
    <!-- 详情 -->
    <usageDetailsDialog ref="usageDetailsDialogRef" @obtainList="getUseRecordListFunc"> </usageDetailsDialog>
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>

<script setup>
import usageDetailsDialog from './component/usageDetailsDialog.vue';
import { queryFundingConfig } from '@/data/systemRuleConfig/fundingConfig';
import reviewDetailsDialog from './component/reviewDetailsDialog.vue';
import signDialog from './component/signDialog.vue';
import { download, objectToTagsEnum } from '@/utils/utils';
import { useRecordAdd, useRecordPage, useRecordUpdate, submitReview, revokeReview, useRecordDelete } from '@/data/safetyFunds/usagePage';
import usageRecordDialog from './component/usageRecordDialog.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { useLoading } from '@/composables/useLoading';
import BasePagination from '@/components/base/BasePagination.vue';
import { globalAuditStatusTagsOptions } from '@/enums/global';
import DictTag from '@/components/base/DictTag.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { ref, onMounted, watch, computed } from 'vue';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
const { loading, wrapLoading } = useLoading();
const TABLE_CONFIG_CODE = 'FUND_RECORD_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const recordDialogVisible = ref(false);
const recordDialogRef = ref(null);
// 修改记录 查看
const operateRecordsDialogOpen = (id, event) => {
  recordDialogRef.value?.handleViewRecord(id, event);
};
// 关闭修改记录弹窗
const closeRecordDialog = () => {
  recordDialogVisible.value = false;
};
const addRecordDialogRef = ref(null);
const addRecordDialogVisible = ref(false);
const recordText = ref('');
const usageRecordDialogRef = ref(null);
const addRecordEditFunc = (type, row) => {
  recordText.value = type === 'add' ? '新增记录' : '编辑记录';
  if (type === 'edit') {
    formRecordData.value.id = row.id;
    formRecordData.value.name = row.name;
    formRecordData.value.orgId = row.orgId;
    formRecordData.value.projectId = row.projectId;
    signDialogVisibleConfirm(row.siteEndorses);
  }
  addRecordDialogVisible.value = true;
};
const textConversion = (text) => {
  if (!text) return '';
  return text.replace(/<br>/g, '\n');
};
// 新增编辑记录
const recordRules = ref({
  name: [{ required: true, message: '请输入名称', trigger: ['blur'] }],
  planId: [{ required: true, message: '请选择选择现场签认记录', trigger: ['change'] }],
});
const formRecordData = ref({
  name: '',
});
const formRef = ref(null);
const submitRecordForm = async () => {
  if (!formRef.value) return;
  await formRef.value.validate((valid, fields) => {
    if (valid) {
      if (recordText.value === '新增记录') {
        submitLoading.value = true;
        useRecordAdd({
          name: formRecordData.value.name,
          siteEndorseIds: selectedSignUsers.value.map((item) => item.id),
          orgId: userIdentity.value.orgId,
          projectId: userIdentity.value.projectId,
        }).then((res) => {
          ElMessage.success(res.msg);
          dialogRecordClosed();
          getUseRecordListFunc();
        });
      } else {
        useRecordUpdate({
          id: formRecordData.value.id,
          name: formRecordData.value.name,
          orgId: formRecordData.value.orgId,
          projectId: formRecordData.value.projectId,
          siteEndorseIds: selectedSignUsers.value.map((item) => item.id),
        }).then((res) => {
          ElMessage.success(res.msg);
          dialogRecordClosed();
          getUseRecordListFunc();
        });
      }
    } else {
      console.log('error submit!', fields);
    }
  });
};
// 现场签认
const signDialogRef = ref(null);
const selectedSignUsers = ref([]);
const signDialogVisibleConfirm = (val) => {
  selectedSignUsers.value = val;
  formRecordData.value.planId = val.map((item) => item.name).join(',');
};
//  新增编辑记录弹窗关闭
const dialogRecordClosed = () => {
  if (!formRef.value) return;
  formRef.value.resetFields();
  addRecordDialogVisible.value = false;
  formRecordData.value = {};
  selectedSignUsers.value = [];
  submitLoading.value = false;
};

const filterConfig = ref([
  { label: '名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '审核状态',
    key: 'auditStatusList',
    type: 'checkbox',
    options: [
      { label: '待提交', value: 'TO_BE_SUBMITTED' },
      { label: '审核中', value: 'IN_REVIEW' },
      { label: '已通过', value: 'PASSED' },
      { label: '未通过', value: 'FAIL' },
      { label: '已撤销', value: 'REVOKED' },
    ],
  },
]);
const paginationParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const total = ref(0);
const exportParams = ref({
  orgId: userIdentity.value.orgId,
  orgIds: orgList.value.map((item) => item.id),
});
const handleSearch = async (params) => {
  let { sortColumn, sortType } = exportParams.value;
  exportParams.value = {
    projectId: userIdentity.value.projectId,
    orgId: userIdentity.value.orgId,
    orgIds: orgList.value.map((item) => item.id),
    sortColumn,
    sortType,
    ...params,
  };

  await getUseRecordListFunc();
};

let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  exportParams.value.sortColumn = data.prop;
  exportParams.value.sortType = SORT_MAP[data.order];
  getUseRecordListFunc();
}
// 表格
const usageTable = ref([
  // {
  //   id: '3a0b2195e43e4826931726f782ef2ee4',
  //   projectName: '使用记录清单1',
  //   orgCode: 'TO_BE_SUBMITTED',
  //   planName: '计划名称',
  //   totalPrice: 1000,
  //   auditPrice: 1000, //审核金额
  //   auditPriceDetail: 'TO_BE_SUBMITTED', //审核金额详情
  //   files: [], //款项凭证
  //   isAuditUser: true, //是否审核用户
  //   name: 'xxxx', //名称
  //   createBy: {
  //     name: '张三',
  //   }, //创建人
  //   createTime: '2023-01-01', //创建时间
  //   auditSubmitTime: '2023-01-01', //提交审核时间
  //   auditStatus: 'TO_BE_SUBMITTED', //审核状态
  // },
]);
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
// 列表
const getUseRecordListFunc = async () => {
  wrapLoading(async () => {
    const res = await useRecordPage({
      ...paginationParams.value,
      ...exportParams.value,
      identityId: userIdentity.value.id,
    });
    usageTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
// 撤销审核
const cancelAuditFunc = () => {
  ElMessageBox.confirm('确定撤销审核吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    let ids = selectedUsers.value.map((item) => item.id);
    revokeReview(ids).then((res) => {
      ElMessage.success(res.msg);
      getUseRecordListFunc();
      dialogVisible.value = false;
    });
  });
};
// 提交审核弹窗
const dialogVisible = ref(false);
const approvalOptions = ref([]);
const approvalOptionsFunc = async () => {
  const res = await queryFundingConfig({
    projectId: userIdentity.value.projectId,
    orgIds: [userIdentity.value.orgId],
    type: 'RECORD', //使用记录
  });
  if (res.code === 200) {
    approvalOptions.value = res.data || [];
  }
};
const configId = ref(''); //审核配置的id
const submitLoading = ref(false);
const auditLoadingFunc = () => {
  configId.value = '';
  submitLoading.value = false;
  dialogVisible.value = true;
  approvalOptionsFunc();
};
// 提交审核
const submitForm = () => {
  if (!configId.value) {
    ElMessage.warning('请选择审批流程');
    return;
  }
  submitReview({
    ids: selectedUsers.value.map((item) => item.id),
    configId: configId.value,
  }).then((res) => {
    ElMessage.success(res.msg);
    getUseRecordListFunc();
    dialogVisible.value = false;
  });
};
// 打开使用记录
const handleUseRecord = (title, row) => {
  usageRecordDialogRef.value.handleDrawerVisible(title, row.id);
};
const reviewDetailsDialogRef = ref(null);
/**
 * 详情 审核
 */
const detailReviewPlanFunc = (typeDialog, nameValue, id) => {
  reviewDetailsDialogRef.value.handleDrawerVisible(typeDialog, nameValue, id);
};
// 详情
const usageDetailsDialogRef = ref(null);
const usageDetailsDialogFunc = (id) => {
  usageDetailsDialogRef.value.handleDrawerVisible(id);
};

// 删除
const deleteRecordFunc = (row) => {
  ElMessageBox.confirm('确定删除该签认记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    if (row.auditStatus === 'PASSED') {
      ElMessage.warning('审核通过后不允许删除');
      return;
    }
    useRecordDelete({ id: row.id }).then((res) => {
      if (res.code === 200) {
        ElMessage.success(res.msg);
        getUseRecordListFunc();
      }
    });
  });
};
// 审核流程配置
const configurationFunc = () => {
  window.open('/systemCenter/systemRuleConfig');
};
/** 导出 */
// const handleExport = async () => {
//   ElMessage.warning('功能开发中！');
//   return;
// };
const exportExcel = async () => {
  await download('/useRecord/exportData', { ids: selectedUsers.value.map((item) => item.id) });
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  await getUseRecordListFunc();
});
watch(
  () => orgList.value,
  () => {
    exportParams.value.orgIds = orgList.value.map((item) => item.id);
    getUseRecordListFunc();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
/**
 *解决弹框后面内容挤压的问题
*/
:deep(.el-dialog__header) {
  display: none;
}
:deep(.el-overlay) {
  .jd-custom-dialogBody.el-dialog__body {
    padding: 0 !important;
  }
}
</style>
