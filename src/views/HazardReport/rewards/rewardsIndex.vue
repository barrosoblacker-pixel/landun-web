<template>
  <div class="w-full h-full overflow-hidden p-20px flex flex-col">
    <!-- 查询条件 -->
    <SearchForm
      :title="'奖励发放'"
      class="searchBoSearchForm"
      @reset="() => (pageQuery = { pageNumber: 1, pageSize: pageQuery.pageSize })"
      :formConfig="filterConfig"
      :customKey="'overallSituation'"
      placeholder="交易编号/关联问题编号/收入账户/支出账户"
      @search="searchGetList">
      <template #buttonGroup>
        <div>
          <WithPermission v-show="sectionInfo.isOwnSection" :menuCode="'system:rewards:carryOut'">
            <el-button type="primary" @click="goIssue"> 奖励发放</el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:rewards:derive'">
            <el-button type="primary" plain @click="goAwardGrantsExport">台账导出</el-button>
          </WithPermission>
          <WithPermission v-show="sectionInfo.isOwnSection" :menuCode="'system:rewards:delete'">
            <el-button type="danger" plain @click="choiceRewardsDelete">批量删除</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <!-- 表格 -->
    <el-table
      v-if="tableConfigReady"
      :default-sort="{ prop: 'distributionPersonnelTime', order: 'descending' }"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
      @header-dragend="handleHeaderDragend"
      :data="tableData"
      style="width: 100%; flex: 1"
      v-loading="rewardsDangerLoading"
      class="no-border-table"
      border>
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column label="序号" fixed align="left" type="index" width="55" :resizable="false"> </el-table-column>
      <el-table-column
        align="left"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName"
        min-width="150"
        show-overflow-tooltip
        v-if="getTitleType('projectName')" />
      <el-table-column align="left" label="标段号" prop="orgCode" :width="colWidths.orgCode" min-width="150" v-if="getTitleType('bidSectionName')" />
      <el-table-column
        align="left"
        property="transactionNumber"
        :width="colWidths.transactionNumber"
        min-width="150"
        label="交易编号"
        show-overflow-tooltip />
      <el-table-column align="left" property="reportNum" :width="colWidths.reportNum" label="关联问题编号" show-overflow-tooltip min-width="150" />
      <el-table-column
        align="left"
        property="receivingAccountNum"
        :width="colWidths.receivingAccountNum"
        label="收入账户"
        show-overflow-tooltip
        min-width="150" />
      <el-table-column align="left" property="shouldAward" :width="colWidths.shouldAward" label="应发蓝盾币" min-width="150">
        <template #header>
          应发蓝盾币
          <el-tooltip class="box-item" effect="dark" content="举报的隐患问题被采纳后得到的奖励蓝盾币1蓝盾币=1元（人民币）" placement="top">
            <el-icon class="cursor-pointer">
              <QuestionFilled />
            </el-icon>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        property="paymentAccountNum"
        :width="colWidths.paymentAccountNum"
        label="支出账户"
        show-overflow-tooltip
        min-width="150">
        <template #default="scope">
          {{ scope.row.paymentAccountNum ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" property="actualAward" :width="colWidths.actualAward" label="实发蓝盾币" min-width="150">
        <template #default="scope">
          {{ scope.row.actualAward ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" property="execute" :width="colWidths.execute" label="奖励发放状态" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag round :options="objectToTagsEnum(DistributionStatus)" :value="String(row.execute ?? '')" />
        </template>
        <!-- <template #default="scope">
          <el-tag v-if="scope.row.execute == '1'" class="has" round color="#ECF8F5" hit type="success">已发放</el-tag>
          <el-tag v-if="scope.row.execute == '0'" round color="#FEF3EB" hit type="warning">待发放</el-tag>
        </template> -->
      </el-table-column>
      <el-table-column
        align="left"
        property="distributionPersonnelName"
        :width="colWidths.distributionPersonnelName"
        label="执行人员"
        min-width="150">
        <template #default="scope">
          {{ scope.row.distributionPersonnelName ? scope.row.distributionPersonnelName : '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        property="distributionPersonnelTime"
        :width="colWidths.distributionPersonnelTime"
        label="奖励发放时间"
        min-width="200"
        show-overflow-tooltip
        sortable>
        <template #default="scope">
          {{ scope.row.distributionPersonnelTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" property="id" label="操作" width="200" fixed="right" :resizable="false">
        <template #default="scope">
          <!--  v-permission="['system:rewards:carryOut']" -->
          <el-button
            v-show="sectionInfo.isOwnSection"
            v-permission="'system:rewards:carryOut'"
            link
            type="primary"
            @click="rewardsIssue(scope.row)"
            :disabled="scope.row.execute == '1'"
            >执行</el-button
          >
          <!-- v-permission="['system:rewards:details']" -->
          <el-button v-permission="'system:rewards:details'" link type="primary" @click="geDatailRewards(scope.row)">详情</el-button>
          <!-- v-permission="['system:rewards:delete']" -->
          <el-button v-show="sectionInfo.isOwnSection" v-permission="'system:rewards:delete'" link type="danger" @click="rewardsDelete(scope.row)">
            删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <BasePagination v-show="total > 0" :total="total" v-model:page="pageQuery.pageNumber" v-model:limit="pageQuery.pageSize" @change="getList" />
    <!-- 奖励发放详情 -->
    <rewardsDetail ref="rewardsDetailref" :rewardsDangerObj="rewardsDangerObj"></rewardsDetail>
    <!-- 奖励发放 -->
    <DefaultDialog
      style="height: 710px; overflow: auto"
      title="奖励发放"
      v-model="rewardsIssueDialog"
      width="700px"
      destroy-on-close
      append-to-body
      :before-close="handleClose">
      <div v-loading="rewardsloading">
        <el-form ref="detailFormRef" :model="rewardsIssueFrom" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="关联问题编号" prop="reportNum">
                <el-input disabled v-model="rewardsIssueFrom.reportNum" placeholder="请输入" clearable style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="应发蓝盾币" prop="shouldAward">
                <el-input disabled v-model="rewardsIssueFrom.shouldAward" placeholder="请输入" clearable style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item
                label="实发蓝盾币"
                prop="actualAward"
                :rules="[
                  { required: true, message: '请输入' },
                  { type: 'number', message: '请输入数字' },
                ]">
                <el-input v-model.number="rewardsIssueFrom.actualAward" placeholder="请输入" clearable style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item
                label="说明"
                prop="remark"
                :rules="[{ required: rewardsIssueFrom.actualAward != rewardsIssueFrom.shouldAward, message: '请输入' }]">
                <el-input maxlength="800" :rows="4" type="textarea" v-model="rewardsIssueFrom.remark" placeholder="请输入" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="照片">
                <template #label
                  >照片<span style="color: #999999; font-size: 13px; font-weight: 400; margin-left: 5px"
                    >支持上传.jpg.jpeg.png.pdf.tif.gif.cdr.psd文件格式</span
                  ></template
                >
                <div>
                  <FileUpload
                    :showUploadBtn="true"
                    :limit="3"
                    :file-type="['jpg', 'jpeg', 'png', 'pdf', 'tif', 'gif', 'cdr', 'psd']"
                    :disabled="false"
                    :showLabel="true"
                    :show-tips="false"
                    :showDel="false"
                    :showDownload="true"
                    v-model="rewardsIssueFrom.fileId">
                    <template #default>
                      <div class="w-[670px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                        <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                        <div class="flex item-center">
                          <div style="color: #1892ff">点击上传</div>
                        </div>
                      </div>
                    </template>
                  </FileUpload>
                  <!-- <image-upload
                    :file-type="['jpg', 'jpeg', 'png', 'tif', 'gif']"
                    :limit="3"
                    v-model="rewardsIssueFrom.fileId"
                    @on-success="handleLogUploadSuccess">
                    <template>
                      <img v-if="rewardsIssueFrom.imgUrl" :src="defile(rewardsIssueFrom.imgUrl)" class="avatar" />
                      <el-icon v-else class="avatar-uploader-icon">
                        <Plus />
                      </el-icon>
                    </template>
                  </image-upload> -->
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>

      <template #footer v-if="!rewardsloading">
        <div style="display: flex; justify-content: center">
          <el-button :type="'default'" @click="handleClose" plain>取消</el-button>
          <el-button :type="'primary'" @click="handleSubmit" plain :loading="rewardsButtonloading">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { removeRewards, getRewardsList, getRewardsDetail, updateAwardGrant, batchDistribution } from '@/data/hazardReport/rewardsApi';
import rewardsDetail from './components/rewardsDetail.vue';
import { useLoading } from '@/composables/useLoading';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { getTitleType } from '@/utils/titleTypeShow';
// import { useUserStore } from '@/store/userStore';
// import { defile } from '@/utils/jsencrypt';
import { download, objectToTagsEnum } from '@/utils/utils';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled, QuestionFilled } from '@element-plus/icons-vue';
import { onMounted, reactive, ref, watch, inject, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = useUserStore();
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'REWARDS_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, _oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { loading: rewardsloading, wrapLoading: rewardsLoadingFn } = useLoading();
const { loading: rewardsButtonloading, wrapLoading: rewardsButtonLoadingFn } = useLoading();
const { loading: rewardsDangerLoading, wrapLoading: rewardsSubmitLoading } = useLoading();
import DictTag from '@/components/base/DictTag.vue';
const total = ref(0); // 总条数
const ids = ref([]);
const rewardsDetailref = ref(null); // 奖励发放详情
const rewardsDangerObj = ref({
  transactionNumber: '',
  reportNum: '',
  receivingAccount: '',
  shouldAward: '',
  paymentAccount: '',
  actualAward: '',
  execute: '',
  distributionPersonnelName: '',
  distributionPersonnelTime: '',
  createTime: '',
  remark: '',
  files: [],
}); // 奖励发放详情

// 奖励发放
const detailFormRef = ref(null);
const rewardsIssueDialog = ref(false); // 奖励发放

const DistributionStatus = {
  0: { type: 'warning', label: '待发放' },
  1: { type: 'success', label: '已发放' },
};

const filterConfig = reactive([
  { label: '交易编号', key: 'transactionNumber', type: 'input' },
  { label: '关联问题编号', key: 'reportNum', type: 'input' },
  { label: '收入账户', key: 'receivingAccountNum', type: 'input' },
  { label: '支出账户', key: 'paymentAccountNum', type: 'input' },
  {
    label: '发放时间',
    key: 'daterange',
    type: 'date',
    props: {
      valueFormat: 'YYYY-MM-DD',
      rangeSeparator: '--',
      type: 'daterange',
      startPlaceholder: '开始日期',
      endPlaceholder: '结束日期',
      placeholder: '请选择',
      style: { width: '100%' },
    },
  },
  {
    label: '发放状态',
    key: 'execute',
    type: 'select',
    options: [
      { label: '待发放', value: '0' },
      { label: '已发放', value: '1' },
    ],
  },
]);

const rewardsIssueFrom = ref({
  // reportId: '', // 主键id
  reportNum: '', // 关联问题编号
  shouldAward: '', // 应发蓝盾币
  actualAward: '', // 实发蓝盾币
});

const pageQuery = ref({
  pageNumber: 1,
  pageSize: 10,
});
const queryParams = ref({
  orgId: userIdentity.orgId,
  projectId: userIdentity.projectId,
  transactionNumber: '', // 交易编号
  reportNum: '', // 关联问题编号
  receivingAccountNum: '', // 收入账户
  paymentAccountNum: '', // 支出账户
  execute: '', // 发放状态 1已发放 0待发放
  startTime: '', // 发放开始时间
  endTime: '', // 发放结束时间
  isAsc: 'desc', //desc倒序 asc正序 是否升序
  orgIds: orgList.value.map((item) => item.id) || [], // 组织id
});

const tableData = ref([]);

// 排序
const handleSortChange = (column) => {
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();
};

/** 多选框选中数据 */
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
  ids.value = selection.map((item) => item.id);
};
const searchGetList = (param) => {
  let { daterange } = param || {};
  queryParams.value.startTime = daterange ? daterange[0] : null;
  queryParams.value.endTime = daterange ? daterange[1] : null;
  let { pageQuery, isAsc, orgId, projectId, orgIds, endTime, startTime } = queryParams.value;
  queryParams.value = {
    pageQuery,
    orgId,
    projectId,
    isAsc,
    endTime,
    startTime,
    orgIds,
    ...param,
  };
  delete queryParams.value.daterange;
  getList();
};
const getList = () => {
  rewardsSubmitLoading(async () => {
    await getRewardsList({ ...queryParams.value, ...pageQuery.value }).then((res) => {
      tableData.value = res.rows || [];
      total.value = res.total || 0;
    });
  });
};

// 详情
const getRewardsDetailApi = async (id, type) => {
  await getRewardsDetail(id).then((res) => {
    rewardsDangerObj.value = res.data || {};
    if (type == '1') {
      // 执行弹框
      rewardsIssueFrom.value.reportNum = res.data.reportNum;
      rewardsIssueFrom.value.shouldAward = res.data.shouldAward;
      rewardsIssueFrom.value.actualAward = res.data.actualAward;
    }
  });
};
const geDatailRewards = async (row) => {
  rewardsDetailref.value?.open(row.id);
};

// 执行弹框
const rewardsIssue = async (row) => {
  rewardsIssueDialog.value = true;
  await rewardsLoadingFn(async () => {
    await getRewardsDetailApi(row.id, '1');
  });
};

// 表单验证
const handleSubmit = async () => {
  await detailFormRef.value?.validate();
  let obj = {
    ...rewardsDangerObj.value,
    ...rewardsIssueFrom.value, //表单数据
    remark: rewardsIssueFrom.value.remark || '',
    fileId: rewardsIssueFrom.value?.fileId ? rewardsIssueFrom.value.fileId.map((item) => item.id).join(',') : '',
  };
  rewardsButtonLoadingFn(async () => {
    await updateAwardGrant(obj).then(() => {
      ElMessage.success('操作成功');
      handleClose();
      getList();
    });
  });
};

// dialog关闭事件
function handleClose() {
  rewardsIssueFrom.value = {
    reportNum: '',
    // reportId: '', // Default value for reportId
    shouldAward: '', // Default value for shouldAward
    actualAward: '', // Default value for actualAward
  };
  rewardsIssueDialog.value = false;
}

// 多选的删除时间
const choiceRewardsDelete = async () => {
  //如果没有选中 就提示
  if (ids.value.length === 0) {
    ElMessage.error('请选择要删除的数据');
    return;
  }
  rewardsDelete();
};

/** 删除按钮操作 */
const rewardsDelete = async (row) => {
  const _ids = row?.id ? [row.id] : ids.value;
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      await removeRewards({ ids: _ids });
      ElMessage({
        message: '删除成功',
        type: 'success',
      });
      getList();
    })
    .catch(() => {});
};

// 导出
const goAwardGrantsExport = async () => {
  download('/system/pdAwardGrant/export', {
    ids: ids.value,
    orgIds: orgList.value.map((item) => item.id) || [],
  });
};

// 批量下发
const goIssue = async () => {
  if (ids.value.length === 0) {
    ElMessage.error('请选择要下发的数据');
    return;
  }

  ElMessageBox.confirm('确认下发奖励，确认后系统将自动执行奖励发放任务！', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    batchDistribution({
      ids: ids.value,
      // deptId: queryParams.value.deptId,
    }).then(() => {
      ElMessage.success('操作成功');
      getList();
    });
  });

  return;
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    queryParams.value.orgIds = orgList.value.map((item) => item.id) || [];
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

<style lang="scss" scoped>
:deep(.searchBoSearchForm .searchBorder) {
  width: 366px;
}
.has,
.el-tag.el-tag--success.is-hit {
  border-color: #08c4a3 !important;
  color: #08c4a3;
}

.details-box {
  margin-bottom: 10px;
  margin-top: 10px;
  padding: 10px;
  border-radius: 10px;
  background-color: #f8f9fa;
  height: 200px;
}

.details-box-img {
  margin-bottom: 10px;
  margin-top: 10px;
  padding: 10px;
  border-radius: 10px;
  background-color: #f8f9fa;
  min-height: 200px;
}

.component-upload-image {
  width: 100%;
}
</style>
