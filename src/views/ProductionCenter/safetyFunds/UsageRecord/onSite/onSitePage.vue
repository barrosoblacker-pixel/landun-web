<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
      :formConfig="filterConfig"
      :customKey="'name'"
      :batch-actions="['提交审核', '撤销审核', '批量导入', '台账导出']"
      batch-button-position="original"
      @search="handleSearch"
      placeholder="名称">
      <template #buttonGroup>
        <div class="flex">
          <el-button class="batch-btn" type="primary" @click="configurationFunc" plain v-permission="'system:onSite:audit'">审核流程配置</el-button>
          <!-- 审核中、已通过 不允许 其他均可 -->
          <el-button
            type="primary"
            @click="submitReviewFunc('topBtn')"
            plain
            :loading="loading"
            v-permission="'system:onSite:audit'"
            :disabled="selectedSiteEndorse.length === 0"
            >提交审核</el-button
          >
          <!-- 仅 审核中 可撤销 -->
          <el-button
            type="primary"
            @click="revokeReviewFunc"
            plain
            :loading="loading"
            v-permission="'system:onSite:audit'"
            :disabled="selectedSiteEndorse.length === 0"
            >撤销审核</el-button
          >
          <el-button type="primary" plain @click="importDialogVisibleFunc" v-permission="'system:onSite:add'">批量导入</el-button>
          <el-button
            :disabled="!selectedSiteEndorse?.length"
            type="primary"
            v-permission="'system:onSite:drillRecordExport'"
            plain
            @click="exportExcel"
            >台账导出</el-button
          >
          <el-button type="primary" @click="addRecordEditFunc('add')" :loading="loading" v-permission="'system:onSite:add'">新增签认</el-button>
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
      <el-table-column align="left" label="审核状态" prop="auditStatus" :width="colWidths.auditStatus">
        <template #default="{ row }">
          <DictTag effect="light" round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.auditStatus ?? '-')" />
        </template>
      </el-table-column>
      <el-table-column align="left" label="计量状态" column-key="used" :width="colWidths.used">
        <template #default="{ row }">
          <DictTag class="text-tag" :options="objectToTagsEnum(usedStatusOptions)" :value="String(row.used ?? '-')" />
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
        show-overflow-tooltip
        min-width="120"
        sortable="custom">
        <template #default="{ row }">{{ row.createTime || '-' }}</template>
      </el-table-column>
      <el-table-column
        align="left"
        min-width="120"
        show-overflow-tooltip
        label="提交审核时间"
        prop="auditSubmitTime"
        :width="colWidths.auditSubmitTime"
        sortable="custom">
        <template #default="{ row }">{{ row.auditSubmitTime || '-' }}</template>
      </el-table-column>
      <el-table-column align="left" label="修改记录" column-key="record" :width="colWidths.record" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="操作" width="300" fixed="right" :resizable="false">
        <template #default="{ row }">
          <!-- 仅规则配置当前引用审核流程内人员可审核 实际上非当前数据的审核人员 直接不会返回数据 故审核按钮不走权限控制 -->
          <el-button link type="primary" @click="handleReview(row)" :disabled="!row.isAuditUser">审核 </el-button>
          <el-button
            link
            type="primary"
            @click="handleSignRecord('addOrUpdate', row)"
            :disabled="row.auditStatus === 'PASSED' || row.auditStatus === 'IN_REVIEW'"
            v-permission="'system:onSite:signRecord'"
            >签认记录
          </el-button>
          <!-- 仅待提交、未通过、审核中可正常编辑，其他均不可编辑 v2.20 改为无限制 -->
          <!-- :disabled="row.auditStatus !== 'TO_BE_SUBMITTED' && row.auditStatus !== 'FAIL' && row.auditStatus !== 'IN_REVIEW'" -->
          <el-button link type="primary" @click="addRecordEditFunc('edit', row)" v-permission="'system:onSite:add'">编辑 </el-button>
          <el-button link type="primary" @click="handleSignRecordDetails('details', row)" v-permission="'system:onSite:detail'">详情 </el-button>
          <el-button link type="danger" @click="deleteSiteEndorseFunc(row)" v-permission="'system:onSite:delete'">删除 </el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getSiteEndorseListFun()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <!-- 新增or编辑 签认  -->
    <DefaultDialog
      destroy-on-close
      append-to-body
      :lock-scroll="false"
      ref="addRecordDialogRef"
      :title="recordText"
      v-model="addRecordDialogVisible"
      @close="dialogConfirmation"
      width="400px">
      <div>
        <el-input v-model="formConfirmation.name" placeholder="请输入" maxlength="50" />
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogConfirmation">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitConfirmation()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 提交审核 弹窗 -->
    <SubmitReviewDialog ref="submitReviewDialogRef" @parentCallBackFun="getSiteEndorseListFun" />
    <!-- 签认记录 弹窗 -->
    <SignRecordDialog ref="signRecordDialogRef" @parentCallBackFun="getSiteEndorseListFun" />
    <!-- 签认记录详情 弹窗 -->
    <signRecordDatails ref="signRecordDatailsDialogRef" />
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
    <!-- 导入弹窗 -->
    <Import ref="importDialogRef" title="批量导入" :templateObj="templateObj" @submit="submitImpot" :fileType="['xls', 'xlsx']">
      <!-- <template #tips>
        <div class="color-[#666666] w-full pl-4 pb-4">
          注：批量登记进场后需要分配权限才可正常使用，部门/岗位需要同系统内保持一致，初始密码均为 jsjd8888
        </div>
      </template> -->
    </Import>
  </div>
</template>

<script setup>
import Import from '@/components/biz/ImportDialog.vue';
import signRecordDatails from './component/signRecordDatails.vue';
import { ElMessage, dayjs } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import SubmitReviewDialog from './component/submitReviewDialog.vue';
import SignRecordDialog from './component/signRecordDialog.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import {
  siteEndorseAdd,
  getSignImport,
  siteEndorsePage,
  siteEndorseUpdate,
  siteEndorseRevokeReview,
  siteEndorseDelete,
} from '@/data/safetyFunds/onSitePage';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { useLoading } from '@/composables/useLoading';
import BasePagination from '@/components/base/BasePagination.vue';
import { globalAuditStatusTagsOptions } from '@/enums/global';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum, download } from '@/utils/utils';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { ref, onMounted, watch, computed } from 'vue';
import { useTableColStore } from '@/store/tableColStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
const { loading, wrapLoading } = useLoading();
const TABLE_CONFIG_CODE = 'FUND_SIGN_TABLE';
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

const signRecordDialogRef = ref(null);
// 打开签认记录
const handleSignRecord = (type, row) => {
  if (type === 'addOrUpdate' && (row.auditStatus === 'PASSED' || row.auditStatus === 'IN_REVIEW')) {
    ElMessage.warning('审核中、审核通过后不允许编辑');
    return;
  }
  signRecordDialogRef.value.handleDrawerVisible(type, row.id);
};
const usedStatusOptions = {
  0: {
    type: 'primary',
    label: '未计量',
    class: 'customClass',
  },
  1: {
    class: 'customClass',
    type: 'success',
    label: '已计量',
  },
};
// 详情
const signRecordDatailsDialogRef = ref(null);
const handleSignRecordDetails = (type, row) => {
  if (type === 'adOrUpdate' && row.auditStatus === 'PASSED') {
    ElMessage.warning('审核通过后不允许编辑');
    return;
  }
  signRecordDatailsDialogRef.value.handleDrawerVisible(type, row.id);
};
// 审核
const handleReview = (row) => {
  signRecordDialogRef.value.handleDrawerVisible('review', row.id);
};

// 删除
const deleteSiteEndorseFunc = (row) => {
  ElMessageBox.confirm('确定删除该签认记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    handleDelete(row);
  });
};
const handleDelete = async (row) => {
  /**
   * 不可删除情况：
   * 审核通过后 前端判断
   * 被引用 后端判断 接口会500 并返回对于msg
   */
  if (row.auditStatus === 'PASSED') {
    ElMessage.warning('审核通过后不允许删除');
    return;
  }
  try {
    loading.value = true;
    const params = {
      id: row.id,
    };
    const res = await siteEndorseDelete(params);
    if (res.code === 200) {
      ElMessage.success('删除成功');
      getSiteEndorseListFun();
    } else {
      ElMessage.error(res.msg);
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};

const submitReviewDialogRef = ref(null);
// 提交审核
const submitReviewFunc = () => {
  let isInReviewOrPassed = false;
  if (selectedSiteEndorse.value.length === 0) {
    ElMessage.warning('请选择要提交审核的签认记录');
    return;
  }
  isInReviewOrPassed = selectedSiteEndorse.value.some((item) => item.auditStatus === 'IN_REVIEW' || item.auditStatus === 'PASSED');
  if (isInReviewOrPassed) {
    ElMessage.warning('审核中、已通过的签认记录不允许提交审核');
    return;
  }
  submitReviewDialogRef.value.dialogOpen(selectedSiteEndorse.value);
};
// 撤销审核
const revokeReviewFunc = async () => {
  let isNotInReview = false;
  if (selectedSiteEndorse.value.length === 0) {
    ElMessage.warning('请选择要提交审核的签认记录');
    return;
  }
  isNotInReview = selectedSiteEndorse.value.some((item) => item.auditStatus !== 'IN_REVIEW');
  if (isNotInReview) {
    ElMessage.warning('非审核中的签认记录不允许撤销审核');
    return;
  }

  try {
    loading.value = true;
    const ids = selectedSiteEndorse.value.map((item) => item.id);
    const res = await siteEndorseRevokeReview(ids);
    if (res.code === 200) {
      ElMessage.success('撤销审核成功');
      selectedSiteEndorse.value = [];
      getSiteEndorseListFun();
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};

// 处理表格选择变化
const selectedSiteEndorse = ref([]);
const handleSelectionChange = (val) => {
  selectedSiteEndorse.value = val;
};

// 新增/编辑 相关
const addRecordDialogVisible = ref(false);
const recordText = ref('');
const formConfirmation = ref({
  name: '',
});
const submitLoading = ref(false);
const addRecordEditFunc = (type, row) => {
  recordText.value = type === 'add' ? '新增签认' : '编辑签认';
  if (type == 'edit') {
    formConfirmation.value.name = row.name;
    formConfirmation.value.id = row.id;
  } else {
    formConfirmation.value.name = `${dayjs().format('YYYYMMDD')}现场签认`;
  }
  addRecordDialogVisible.value = true;
};
const dialogConfirmation = () => {
  addRecordDialogVisible.value = false;
  submitLoading.value = false;
};
const submitConfirmation = async () => {
  if (!formConfirmation.value.name) {
    ElMessage.error('请输入名称');
    return;
  }
  submitLoading.value = true;
  if (recordText.value === '新增签认') {
    siteEndorseAdd({
      ...formConfirmation.value,
      orgId: userIdentity.value.orgId,
      projectId: userIdentity.value.projectId,
    }).then((res) => {
      ElMessage.success(res.msg);
      dialogConfirmation();
      getSiteEndorseListFun();
    });
  } else {
    siteEndorseUpdate({
      ...formConfirmation.value,
      orgId: userIdentity.value.orgId,
      projectId: userIdentity.value.projectId,
    }).then((res) => {
      ElMessage.success(res.msg);
      dialogConfirmation();
      getSiteEndorseListFun();
    });
  }
};

// 筛选相关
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
  {
    label: '计量状态',
    key: 'used',
    type: 'radio',
    options: [
      { label: '未计量', value: '0' },
      { label: '已计量', value: '1' },
    ],
  },
]);
const paginationParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const total = ref(0);
const exportParams = ref({
  identityId: userIdentity.value.id,
  orgId: userIdentity.value.orgId,
  orgIds: orgList.value.map((item) => item.id),
});
const handleSearch = async (params) => {
  let { sortColumn, sortType } = exportParams.value;
  exportParams.value = {
    identityId: userIdentity.value.id,
    projectId: userIdentity.value.projectId,
    orgId: userIdentity.value.orgId,
    orgIds: orgList.value.map((item) => item.id),
    sortColumn,
    sortType,
    ...params,
  };

  await getSiteEndorseListFun();
};
// 排序相关
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  exportParams.value.sortColumn = data.prop === 'createTime' ? 'create_time' : 'audit_submit_time';
  exportParams.value.sortType = SORT_MAP[data.order];
  getSiteEndorseListFun();
}
// 表格
const usageTable = ref([]);
// 获取列表
const getSiteEndorseListFun = async () => {
  wrapLoading(async () => {
    const res = await siteEndorsePage({
      ...paginationParams.value,
      ...exportParams.value,
    });
    usageTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
// 审核流程配置
const configurationFunc = () => {
  window.open('/systemCenter/systemRuleConfig');
};

// 导入
const templateObj = ref({
  title: '批量导入模版.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8xcoDRz2sPR3DDUoX0dHxfw36b+hBRH5PKl/9aT/KerECHmESdGxi9xBWJUGpPn5Lf+PrWuBtppc44XGvzYeLZAKhAFBUhUdE7eAQ9MLMoRguJUXjuo+pSCutllE0zVxiU4UrHUmLg1H5CHaYCx9joAXimtSDbgsyWblwMY2DMY0cV7BtM2on/LziKuqfBhBDQ==',
});
const importDialogRef = ref();
const importDialogVisibleFunc = () => {
  importDialogRef.value.showDialog();
};
// 导入的方法
const submitImpot = (formData) => {
  formData.set('orgId', userIdentity.value.orgId);
  formData.set('projectId', userIdentity.value.projectId);
  getSignImport(formData).then((res) => {
    // if (res?.data?.length > 0) {
    //   res.data.forEach((item) => {
    //     ElMessage.error(item);
    //   });
    // } else {
    //   ElMessage.success(res.msg);
    // }

    const data = res?.data || [];
    if (Array.isArray(data) && data.length > 0) {
      data.forEach((item) => {
        ElMessage.error(item);
      });
    } else {
      ElMessage.success(res?.msg ?? '');
    }
    getSiteEndorseListFun();
  });
};
const exportExcel = async () => {
  await download('/siteEndorse/exportData', { ids: selectedSiteEndorse.value.map((item) => item.id) });
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  await getSiteEndorseListFun();
});
watch(
  () => orgList.value,
  () => {
    exportParams.value.orgIds = orgList.value.map((item) => item.id);
    getSiteEndorseListFun();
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
