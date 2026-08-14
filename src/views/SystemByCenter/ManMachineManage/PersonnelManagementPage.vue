<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <div class="header">
      <div class="header-count">
        <div class="header-count-grid">
          <div class="header-count-item" v-for="(o, index) in staticInfoList" :key="index" :style="{ '--card-color': o.color }">
            <div class="header-count-item-num">
              <div>{{ o.num }}</div>
              <div v-if="o.increaseNum > 0" class="ml-2 text-[12px] text-[#ef4444] font-normal">较昨日+{{ o.increaseNum }}</div>
            </div>
            <div class="header-count-item-label">{{ o.label }}</div>
          </div>
        </div>
      </div>
    </div>
    <div class="personnel-content-card p-4">
      <SearchForm
        :batch-actions="['提交审核', '撤销审核', '二次进场', '人员退场', '批量导入', '台账导出', '二维码导出', '自定义导出']"
        batch-button-position="original"
        title="作业人员"
        class="personnel-search"
        :formConfig="filterConfig"
        :custom-key="'likeName'"
        @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
        @search="handleSearch"
        placeholder="姓名/身份证号码/联系电话">
        <template #buttonGroup>
          <div class="personnel-toolbar-actions flex items-center gap-2">
            <personnelInput v-show="sectionInfo.isOwnSection" v-permission="'systemCenter:Personnel:add'" @enterSuccess="enterSuccess" />

            <el-button
              type="primary"
              plain
              @click="importDialogVisibleFunc"
              v-permission="'systemCenter:Personnel:Import'"
              v-show="sectionInfo.isOwnSection"
              >批量导入</el-button
            >

            <InitiateApprovalButton
              v-permission="'systemCenter:Personnel:submitAudit'"
              v-show="sectionInfo.isOwnSection"
              type="primary"
              :disabled="!selectionList.length || selectionListFunc"
              :modelName="ApprovalFlowModuleEnum.STAFF_MANAGEMENT"
              :callback="callback"
              @submit-success="getPersonnelList">
            </InitiateApprovalButton>

            <RevokeApprovalButton
              v-permission="'systemCenter:Personnel:submitAudit'"
              v-show="sectionInfo.isOwnSection"
              type="primary"
              :disabled="!selectionList.length || selectionListOnFunc"
              :modelName="ApprovalFlowModuleEnum.STAFF_MANAGEMENT"
              :callback="callback"
              @submit-success="getPersonnelList">
            </RevokeApprovalButton>
            <!-- <div> -->
            <!-- <el-button
              v-show="sectionInfo.isOwnSection"
              type="primary"
              plain
              :disabled="selectionList.length != 1"
              @click="dialogVisibleFunc('IN')"
              v-permission="'systemCenter:Personnel:the'"
              >进场日期变更</el-button
            > -->
            <el-button
              :disabled="personnelTable?.length <= 0"
              type="primary"
              plain
              @click="importQrCodeFunc"
              v-permission="'systemCenter:Personnel:qrCode'"
              >二维码导出</el-button
            >
            <el-button type="primary" plain @click="handleExport" v-permission="'systemCenter:Personnel:export'">台账导出</el-button>
            <el-button
              v-permission="'systemCenter:Personnel:export'"
              :disabled="selectionList?.length != 1"
              type="primary"
              plain
              @click="customExport"
              >自定义导出</el-button
            >
            <el-button type="primary" :disabled="!selectionList.length" plain @click="handleEntryBatch" v-permission="'systemCenter:Personnel:reIn'"
              >二次进场</el-button
            >
            <el-button
              v-show="sectionInfo.isOwnSection"
              type="primary"
              plain
              :disabled="!selectionList.length > 0"
              @click="dialogVisibleFunc('OUT')"
              v-permission="'systemCenter:Personnel:the'"
              >人员退场</el-button
            >
            <el-button type="danger" :disabled="!selectionList.length" plain @click="handleDeleteBatch" v-permission="'systemCenter:Personnel:delete'"
              >批量删除</el-button
            >
            <template v-if="visibleRegistrationActions.length === 1">
              <el-button type="primary" @click="visibleRegistrationActions[0].handler">
                {{ visibleRegistrationActions[0].label }}
              </el-button>
            </template>
            <el-dropdown v-else-if="visibleRegistrationActions.length > 1" trigger="click">
              <el-button type="primary">
                人员登记<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item v-for="item in visibleRegistrationActions" :key="item.key" @click="item.handler">
                    {{ item.label }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <!-- </div> -->
          </div>
        </template>
      </SearchForm>
      <el-table
        v-if="tableConfigReady"
        :default-sort="{ order: 'descending' }"
        :data="personnelTable"
        v-loading="loading"
        @sort-change="sortChange"
        @selection-change="handleSelectionChange"
        @header-dragend="handleHeaderDragend"
        row-key="id"
        border
        class="w-full flex-1 no-border-table">
        <el-table-column type="selection" width="52" fixed :resizable="false" />
        <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
        <el-table-column
          align="left"
          label="项目名称"
          prop="projectName"
          min-width="180"
          :width="colWidths.projectName"
          show-overflow-tooltip
          v-if="getTitleType('projectName')" />
        <el-table-column
          align="left"
          label="标段号"
          prop="orgCode"
          min-width="120"
          :width="colWidths.orgCode"
          show-overflow-tooltip
          v-if="getTitleType('bidSectionName')" />
        <el-table-column align="left" label="姓名" prop="fullName" min-width="100" :width="colWidths.fullName" show-overflow-tooltip />
        <el-table-column align="left" label="人员编码" prop="codeId" min-width="120" :width="colWidths.code" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.codeId ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="性别" prop="sex" min-width="80" :width="colWidths.sex" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.sex === 'MAN' ? '男' : '女' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="年龄" prop="age" min-width="80" :width="colWidths.age" show-overflow-tooltip />
        <!-- <el-table-column align="left" label="民族" prop="nation" /> -->
        <!-- <el-table-column align="left" label="联系电话" prop="cellphone" width="140" /> -->
        <el-table-column
          align="left"
          label="施工队伍"
          prop="constructionName"
          min-width="140"
          :width="colWidths.constructionName"
          show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.constructionName ?? '-' }}
          </template>
        </el-table-column>
        <!-- <el-table-column align="left" label="施工班组" prop="teamName" width="140">
        <template #default="{ row }">
          {{ row.teamName ?? '-' }}
        </template>
      </el-table-column> -->
        <el-table-column align="left" label="作业工种" prop="occupationName" min-width="140" :width="colWidths.occupationName" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.occupationName ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="交安码" column-key="trafficCode" min-width="80" :width="colWidths.trafficCode">
          <template #default="scope">
            <div class="flex items-center cursor-pointer">
              <!-- <img src="@/assets/images/qrCode.svg" style="width: 20px; height: 20px" @click="showQrcode(scope.row)" /> -->
              <img src="../../../assets/images/qrCode.svg?url" style="width: 20px; height: 20px" @click="showQrcode(scope.row)" />
            </div>
          </template>
        </el-table-column>
        <el-table-column align="left" label="人员编号" prop="code" width="140" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.code ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column
          align="left"
          label="进场日期"
          sortable="custom"
          prop="in_time"
          min-width="160"
          :width="colWidths.in_time"
          show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.inTime ? dayjs(row.inTime).format('YYYY-MM-DD ') : '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="人员状态" prop="inOutStatus" min-width="120" :width="colWidths.inOutStatus" show-overflow-tooltip>
          <template #default="{ row }">
            <DictTag effect="light" round :options="objectToTagsEnum(statusType)" :value="String(row.inOutStatus ?? '-')" />
          </template>
        </el-table-column>
        <el-table-column align="left" label="审核状态" prop="auditStatus" min-width="120" :width="colWidths.auditStatus" show-overflow-tooltip>
          <template #default="{ row }">
            <DictTag effect="light" round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.auditStatus ?? '-')" />
          </template>
        </el-table-column>
        <el-table-column
          align="left"
          label="退场日期"
          sortable="custom"
          prop="out_time"
          min-width="160"
          :width="colWidths.out_time"
          show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.outTime ? dayjs(row.outTime).format('YYYY-MM-DD ') : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" align="left" width="220" :resizable="false">
          <template #default="{ row }">
            <div class="flex items-center">
              <el-button type="primary" v-permission="'systemCenter:Personnel:Archives'" link @click="showDeviceArchives(row)"> 档案 </el-button>
              <el-button
                link
                type="primary"
                @click="editorPersonnelFunc(row)"
                v-permission="'systemCenter:Personnel:edtalis'"
                :disabled="row.inOutStatus === 'OUT' || ['IN_REVIEW'].includes(row.auditStatus)"
                v-show="sectionInfo.isOwnSection"
                >编辑</el-button
              >
              <el-button link type="primary" @click="detailsPersonnelFunc(row)" v-permission="'systemCenter:Personnel:details'">详情</el-button>
              <el-button
                v-show="sectionInfo.isOwnSection"
                link
                el-button
                type="danger"
                @click="deleteDangerFunc([row.id])"
                :disabled="row.inOutStatus === 'IN'"
                v-permission="'systemCenter:Personnel:delete'"
                >删除</el-button
              >
            </div>
          </template>
        </el-table-column>
      </el-table>

      <BasePagination
        @change="() => getPersonnelList()"
        v-show="total > 0"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        :total="total">
      </BasePagination>
    </div>
    <!-- 人员弹框 -->
    <PersonnelDialog ref="personnelDialogRef" @obtainList="getPersonnelList"></PersonnelDialog>
    <!-- 出场弹框 -->
    <DefaultDialog :lock-scroll="false" title="选择日期" v-model="dialogVisible" destroy-on-close append-to-body width="500px" @close="dialogClosed">
      <div v-loading="submitLoading">
        <el-date-picker class="!w-full" value-format="x" :disabled-date="disabledDate" v-model="recordTime" type="date" placeholder="请选择" />
      </div>

      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <Import
      ref="importDialogRef"
      title="批量导入"
      :templateObj="templateObj"
      @submit="submitImpot"
      :fileType="['xls', 'xlsx', 'jpg', 'jpeg', 'png']"
      @handleFileChangeFunc="handleFileChangeFunc">
      <template #tips>
        <div class="color-[#666666] w-full pl-4 pb-4">如需要批量导入身份证图片请以“身份证号码-人像面”“身份证号码-国徽面”导入上传。</div>
      </template>
    </Import>
    <!--二维码弹框 -->
    <el-dialog v-model="qrCodeDialog" :show-close="false" width="500">
      <template #header="{ titleId, titleClass }">
        <div class="my-header" style="text-align: center">
          <h4 :id="titleId" :class="titleClass">{{ qrcodePersonnelObj.orgCode }} {{ qrcodePersonnelObj.orgName }}</h4>
        </div>
      </template>
      <div>
        <el-row :gutter="20">
          <el-col :span="14">
            <h3 class="text-[17px] mb-[10px] color-[#1f2937]">{{ qrcodePersonnelObj.fullName ?? '-' }}</h3>
            <el-tooltip class="box-item" effect="dark" :content="qrcodePersonnelObj.constructionName ?? '-'" placement="top-start">
              <p class="no-wrap-text">施工队伍：{{ qrcodePersonnelObj.constructionName ?? '-' }}</p>
            </el-tooltip>
            <p class="mt-[4px]">班组：{{ qrcodePersonnelObj.teamName ?? '-' }}</p>
            <el-tooltip class="box-item" effect="dark" :content="qrcodePersonnelObj.occupationName ?? '-'" placement="top-start">
              <p class="mt-[4px] no-wrap-text">工种：{{ qrcodePersonnelObj.occupationName ?? '-' }}</p>
            </el-tooltip>
            <p class="mt-[4px]">进场日期：{{ dayjs(qrcodePersonnelObj.inTime).format('YYYY-MM-DD ') ?? '-' }}</p>
          </el-col>
          <el-col :span="10" style="display: flex; justify-content: center; align-items: center">
            <img :src="qrcodePersonnelObj.qrcodeImge" alt="" />
          </el-col>
        </el-row>
      </div>
    </el-dialog>
    <!-- 身份信息 -->
    <idCardInfo ref="idCardInfoRef" @refreshList="getPersonnelList"></idCardInfo>
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'BASIC_DEVICE_PERSON'" />

    <!-- 批量新增岗前教育 -->
    <DefaultDialog :lock-scroll="false" title="批量新增岗前教育" v-model="batchEduDialogVisible" width="80%" @close="batchEduDialogVisible = false">
      <PersonnelEducation
        ref="batchEduRef"
        v-if="batchEduDialogVisible"
        :isBatch="true"
        :batchList="selectionList"
        :fatherPersonnelInTime="getMinInTime(selectionList)"
        @save-success="
          () => {
            batchEduDialogVisible = false;
            getPersonnelList();
          }
        " />
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="batchEduDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="batchEduLoading" @click="submitBatchEdu">保存</el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 批量新增作业信息 -->
    <PersonnelConstructionDialog ref="batchWorkInfoRef" :isBatch="true" :batchList="selectionList" @success="getPersonnelList" />
  </div>
</template>

<script setup>
import { ArrowDown } from '@element-plus/icons-vue';
import { getTitleType } from '@/utils/titleTypeShow';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import Import from '@/components/biz/ImportDialog.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { generateQRCodeFile } from '@/utils/qrcode';
import BasePagination from '@/components/base/BasePagination.vue';
import PersonnelDialog from './component/PersonnelDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions } from '@/enums/global';
import dayjs from 'dayjs';
import idCardInfo from './component/idCardInfo.vue';
import personnelInput from './component/personnelInput.vue';
import PersonnelEducation from './component/PersonnelEducation.vue';
import PersonnelConstructionDialog from './component/PersonnelConstructionDialog.vue';
import {
  orgPersonList,
  orgPersonDelete,
  inOutAddBatch,
  getPersonnelImport,
  inOutAdd,
  orgPersonTopData,
  orgPersonUpdatePersonDate,
  uploadSFG,
} from '@/data/ManMachineManage/PersonnelManagementPage.js';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { objectToTagsEnum, arrayToTree, download } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import { ref, onMounted, watch, computed, inject } from 'vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { usePermissionStore } from '@/store/permissionStore';
import { useTableColStore } from '@/store/tableColStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList, projectId: sectionProjectId } = storeToRefs(useSectionStore());
const { permissions } = storeToRefs(usePermissionStore());
const TABLE_CONFIG_CODE = 'PERSONNEL_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const templateObj = ref({
  title: '人员导入模版.xlsx',
  // url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8z8LbULjHLzAPPGgn6TTv8Ctrbq4mVbegdfjmjZP+YIYCIjNhzhGQnMF/UcPO6WDOpgK/KM4HAqwTth79OxGBgp0rTacUAirYlXktnEU7ZIOfcX30fC9BXFbzmHGSLJ2ANBDT60ZJWWUW2qpXrDHEWzd+BLgM5r5KJA1p6ICLH0UGcEGlQvVmav/HH4sUBjP6g==',
  // url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8xcoDRz2sPR3DDUoX0dHxfw36b+hBRH5PKl/9aT/KerEL2+FnkULn2M3R2EGt1ZOpwW3dOkObR6ur02ksnBDQ2WIGq11mPIYIpmXr+pZhSVBPzmnUQn2pq7KDGrEmnDqQQyK694GTfb5s3Jm49AVGirP4Q7cgxchGkZOtfi4JnyAcV7BtM2on/LziKuqfBhBDQ==',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8xcoDRz2sPR3DDUoX0dHxfw36b+hBRH5PKl/9aT/KerEL2+FnkULn2M3R2EGt1ZOpwW3dOkObR6ur02ksnBDQ2U/mzq4KDDEE1vkFDn+A834hCTfWD8xJzTEKgs20xUf+zUI3BY1G8Z5VIdLJnzVavubqDe3ZpJXKPZCokbDCCUsgjIcIAM+hrZZKn55UIj4wg==',
});

const staticInfoList = ref([
  {
    label: '在场作业人员',
    key: 'entryExitLog',
    num: '0',
    color: '#2f80ed',
  },
  {
    label: '特种作业人员',
    key: 'specialOperationPersonnel',
    num: '0',
    color: '#9b51e0',
  },
  {
    label: '其它持证人员',
    key: 'otherCertifiedPersonnel',
    num: '0',
    color: '#f97316',
  },
  {
    label: '证件待复审人员',
    key: 'personnelAwaitingDocumentReview',
    num: '0',
    color: '#ef4444',
  },
  {
    label: '65 岁以上人员',
    key: 'individualsAged',
    num: '0',
    color: '#ec4899',
  },
  {
    label: '多标段在场人员',
    key: 'multipleSections',
    num: '0',
    color: '#5eead4',
  },
  {
    label: '类似项目经历人员',
    key: 'similarProjectExperiencePersonnel',
    num: '0',
    color: '#6366f1',
  },
]);

const statusType = ref({
  IN: { type: 'success', label: '在场' },
  OUT: { type: 'danger', label: '退场' },
});

let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
const selectionListFunc = computed(() => {
  return selectionList.value.some((item) => item?.auditStatus === 'IN_REVIEW' || item?.auditStatus === 'PASSED');
});
const selectionListOnFunc = computed(() => {
  return selectionList.value.some((item) => item?.auditStatus !== 'IN_REVIEW');
});
const personnelDialogRef = ref(null);
const loading = ref(false);
const classificationList = ref([]);
const filterConfig = ref([
  { label: '姓名', key: 'fullName', type: 'input', props: { placeholder: '请输入' } },
  { label: '身份证号码', key: 'idNo', type: 'input', props: { placeholder: '请输入' } },
  { label: '编码/编号', key: 'code', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '审核状态',
    key: 'auditStatus',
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
    label: '人员状态',
    key: 'inOutStatus',
    type: 'checkbox',
    options: [
      { label: '在场', value: 'IN' },
      { label: '退场', value: 'OUT' },
    ],
  },
  {
    label: '作业工种',
    key: 'occupationIds',
    type: 'cascader',
    props: {
      props: {
        label: 'managementTypeName',
        value: 'id',
        children: 'children',
        multiple: true,
        emitPath: false,
      },
      options: computed(() => classificationList.value),
    },
  },
  { label: '联系电话', key: 'cellphone', type: 'input', props: { placeholder: '请输入' } },
  // {
  //   label: '进/退场日期',
  //   key: 'createTime',
  //   type: 'date',
  //   props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  // },
  {
    label: '进场日期',
    key: 'inCreateTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
  {
    label: '退场日期',
    key: 'outCreateTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
const extension = ref('');
const submitLoading = ref(false);
const dialogVisible = ref(false);
const recordTime = ref();

const dialogClosed = () => {
  dialogVisible.value = false;
  recordTime.value = '';
};
let dialogType = ref('');
const dialogVisibleFunc = (type) => {
  let hasIn = selectionList.value.some((item) => item.inOutStatus == 'OUT');
  if (hasIn) {
    ElMessage.warning('已退场人员不允许退场');
    return;
  }
  dialogType.value = type;
  dialogVisible.value = true;
  // recordTime.value = dayjs().valueOf();
};
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
const disabledDate = (time) => {
  if (dialogType.value == 'IN') {
    let { outTime } = selectionList.value[0];
    return outTime ? time.getTime() > outTime : dayjs(time).isAfter(dayjs().startOf('day'));
  } else {
    return dayjs(time).isAfter(dayjs().startOf('day'));
  }
};
const idCardInfoRef = ref(null);
// 人员录入成功回调
function enterSuccess(info) {
  //成功录入回调
  idCardInfoRef.value.showDialog(info);
}
const total = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const exportParams = ref({
  orgIds: [],
});
const handleSearch = (params) => {
  let { sortColumn, sortType } = exportParams.value;
  exportParams.value = { sortColumn, sortType, ...params };
  exportParams.value.inTimeStart = params.inCreateTime ? dayjs(params.inCreateTime[0]).valueOf() : null;
  exportParams.value.inTimeEnd = params.inCreateTime ? dayjs(params.inCreateTime[1]).valueOf() : null;
  delete exportParams.value.inCreateTime;
  exportParams.value.outTimeStart = params.outCreateTime ? dayjs(params.outCreateTime[0]).valueOf() : null;
  exportParams.value.outTimeEnd = params.outCreateTime ? dayjs(params.outCreateTime[1]).valueOf() : null;
  delete exportParams.value.outCreateTime;

  getPersonnelList();
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  exportParams.value.sortColumn = data.prop;
  exportParams.value.sortType = SORT_MAP[data.order];
  getPersonnelList();
}

// 人员二次进场
const handleEntryBatch = async () => {
  if (selectionList.value.length == 0) {
    ElMessage.warning('请选择要进场的人员');
    return;
  }
  let hasIn = selectionList.value.some((item) => item.inOutStatus == 'IN');
  if (hasIn) {
    ElMessage.warning('仅状态为退场的人员可二次进场');
    return;
  }
  try {
    const res = await orgPersonUpdatePersonDate({
      ids: selectionList.value.map((item) => item.id),
    });
    if (res?.code === 200) {
      loading.value = true;
      ElMessage.success(res.msg);
      getPersonnelList();
    }
  } catch (error) {
    console.log(error);
  }
};

// 人员导入
const importDialogRef = ref();
const importDialogVisibleFunc = () => {
  importDialogRef.value.showDialog();
};
// 二维码导出
const importQrCodeFunc = async () => {
  await download('/orgPerson/QR/download/zip', {
    personIds: selectionList.value.map((item) => item.id),
    ...paginationParams.value,
    ...exportParams.value,
    projectId: projectId || '', // 项目ID
    orgId: orgId || '', // 组织ID
  });
  // getQRdownload().then((res) => {
  //   if (res.code == 200) {
  //     ElMessage.success(res.msg);
  //   }
  // });
};

// 台账导出
const handleExport = async () => {
  const params = {
    ...exportParams.value,
    ...paginationParams.value,
  };

  if (selectionList.value.length > 0) {
    params.personIds = selectionList.value.map((item) => item.id);
  }
  await download('/orgPerson/export', params);
};
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
};

function getFileExtension(filename) {
  if (!filename) return '';
  const dotIndex = filename.lastIndexOf('.');
  if (dotIndex > 0 && dotIndex < filename.length - 1) {
    return filename.slice(dotIndex + 1).toLowerCase();
  }
  return '';
}

const batchEduDialogVisible = ref(false);
const batchEduRef = ref(null);
const batchEduLoading = ref(false);

const batchWorkInfoRef = ref(null);

const getMinInTime = (list) => {
  if (!list || list.length === 0) return 0;
  return Math.min(...list.map((item) => item.inTime || 0));
};

const submitBatchEdu = async () => {
  try {
    batchEduLoading.value = true;
    await batchEduRef.value.handleSave();
    // 成功后弹窗内部会触发 save-success 事件来关闭并刷新列表
  } catch (e) {
    console.error(e);
  } finally {
    batchEduLoading.value = false;
  }
};

// 导入的方法
const submitImpot = (formData) => {
  const nativeFile = formData.get('files');

  loading.value = true;

  // 图片上传
  if (nativeFile) {
    const fileExt = getFileExtension(nativeFile?.name);
    if (['jpg', 'jpeg', 'png'].includes(fileExt)) {
      uploadSFG(formData)
        .then((res) => {
          if (res.data.length > 0) {
            res.data.forEach((item) => ElMessage.error(item));
          } else {
            ElMessage.success(res.msg);
          }
          getPersonnelList();
        })
        .catch(() => {
          ElMessage.error('图片上传失败，请重试');
        })
        .finally(() => {
          loading.value = false;
        });
    }
  } else {
    // 文件批量导入
    getPersonnelImport(formData)
      .then((res) => {
        if (res.data.length > 0) {
          res.data.forEach((item) => ElMessage.error(item));
        } else {
          ElMessage.success(res.msg);
        }
        getPersonnelList();
      })
      .catch(() => {
        ElMessage.error('人员导入失败，请重试');
      })
      .finally(() => {
        loading.value = false;
      });
  }
};

const handleFileChangeFunc = (file) => {
  const filename = file.name;
  const dotIndex = filename.lastIndexOf('.');
  extension.value = dotIndex > 0 && dotIndex < filename.length - 1 ? filename.slice(dotIndex + 1).toLowerCase() : '';
};
// 出场
const submitForm = () => {
  if (!recordTime.value) {
    ElMessage.error('请选择日期');
    return;
  }
  submitLoading.value = true;
  if (dialogType.value == 'IN') {
    // 进场日期变更
    let row = selectionList.value[0] || {};
    let params = {
      projectId: row?.projectId,
      orgId: row.orgId, //机构/标段id
      personId: row.id, //人员id
      fullName: row.fullName, //姓名
      recordType: 'IN', //类型 进场 出场IN OUT
      idNo: row.idNo, //身份证号
      recordTime: dayjs(recordTime.value).valueOf(), //记录时间
      updatePerson: true,
    };
    inOutAdd(params)
      .then(() => {
        ElMessage.success('修改成功');
        dialogClosed();
        getPersonnelList();
      })
      .finally(() => {
        submitLoading.value = false;
      });
  } else {
    // 退场登记 - 原 出场登记
    inOutAddBatch({
      recordType: 'OUT',
      recordTime: recordTime.value,
      personIds: selectionList.value.map((item) => item.id) || [],
    })
      .then(() => {
        submitLoading.value = false;
        ElMessage.success('退场登记成功');
        dialogClosed();
        getPersonnelList();
      })
      .finally(() => {
        submitLoading.value = false;
      });
  }
};
const personnelTable = ref([]);
const hasPermission = (permission) => permissions.value?.includes(permission);
const openPersonnelDialog = (row, type, activeTab = '0') => {
  personnelDialogRef.value.handleDrawerVisible(row, type, activeTab);
};
const registrationActions = computed(() => [
  {
    key: 'add',
    label: '新增人员',
    permission: 'systemCenter:Personnel:add',
    visible: sectionInfo.value?.isOwnSection,
    handler: () => openPersonnelDialog(null, 'add', '0'),
  },
  {
    key: 'education',
    label: '岗前教育',
    permission: 'systemCenter:Personnel:add',
    visible: sectionInfo.value?.isOwnSection,
    handler: () => {
      if (selectionList.value.length === 0) {
        ElMessage.warning('请选择人员');
        return;
      }
      const hasOut = selectionList.value.some((item) => item.inOutStatus === 'OUT');
      if (hasOut) {
        ElMessage.warning('退场状态人员不支持批量编辑');
        return;
      }
      batchEduDialogVisible.value = true;
    },
  },
  {
    key: 'workInfo',
    label: '作业信息',
    permission: 'systemCenter:Personnel:add',
    visible: sectionInfo.value?.isOwnSection,
    handler: () => {
      if (selectionList.value.length === 0) {
        ElMessage.warning('请选择人员');
        return;
      }
      const hasOut = selectionList.value.some((item) => item.inOutStatus === 'OUT');
      if (hasOut) {
        ElMessage.warning('退场状态人员不支持批量编辑');
        return;
      }
      batchWorkInfoRef.value.handleDrawerVisible('add');
    },
  },
]);
const visibleRegistrationActions = computed(() => {
  return registrationActions.value.filter((item) => item.visible && hasPermission(item.permission));
});
// 人员登记
// const registrationFunc = () => {
//   openPersonnelDialog(null, 'add', '0');
// };
// 人员二维码
const qrcodePersonnelObj = ref({});
const showQrcode = async (row) => {
  qrcodePersonnelObj.value = row;

  let address = `${import.meta.env.VITE_BACKEND_API}/peopleInfoH?personId=${row.id}`;
  // let address = `http://192.168.2.7:3000/peopleInfoH?personId=${row.id}`;
  let res = await generateQRCodeFile(address, 'qrcode.png', {
    width: '120',
  });
  qrcodePersonnelObj.value.qrcodeImge = res;
  qrCodeDialog.value = true;
  // qrcodeDialogRef.value.showDialog(row);
};
const qrCodeDialog = ref(false);
// const dialogQrCode = () => {
//   qrCodeDialog.value = false;
// };
// 人员档案
function showDeviceArchives(row) {
  let path = '/personnelFile';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  // 携带窗口参数
  url.searchParams.append('curId', row?.id || null);
  url.searchParams.append('fromPath', '/production/ManMachineManage/PersonnelManagementPage');
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'PEOPLE_ARCHIVES');
}

// 人员列表
const getPersonnelList = () => {
  loading.value = true;
  getTopData();
  exportParams.value.orgIds = orgList.value.map((item) => item.id);
  const params = {
    ...paginationParams.value,
    ...exportParams.value,
    projectId: projectId || '', // 项目ID
    orgId: orgId || '', // 组织ID
  };
  if (exportParams.value.orgIds.length > 0) {
    delete params.orgId;
  }
  orgPersonList(params).then((res) => {
    loading.value = false;
    personnelTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
// 获取工种列表
const getWorkTypeList = () => {
  managementList({
    managementDifferentiation: 'TYPEOF_HOMEWORK_OCCUPATION',
  }).then((res) => {
    classificationList.value = arrayToTree(res.data || []);
  });
};

// 获取头部统计信息
const getTopData = () => {
  orgPersonTopData({
    projectId: sectionProjectId.value || '',
    orgIds: orgList.value.map((item) => item.id),
  }).then((res) => {
    // console.log('orgPersonTopData res ===>', res)
    staticInfoList.value = staticInfoList.value.map((item) => {
      return {
        ...item,
        num: res.data?.[item.key] ? res.data[item.key] : 0,
        increaseNum: res.data?.[`${item.key}YesterdayIncrease`] ? res.data[`${item.key}YesterdayIncrease`] : 0,
      };
    });
  });
};
// 批量删除
const handleDeleteBatch = () => {
  if (selectionList.value.length == 0) {
    ElMessage.warning('请选择要删除的人员');
    return;
  }
  let hasIn = selectionList.value.some((item) => item.inOutStatus == 'IN');
  if (hasIn) {
    ElMessage.warning('支持删除状态为退场的人员');
    return;
  }
  deleteDangerFunc(selectionList.value.map((item) => item.id));
};
const deleteDangerFunc = (ids) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await orgPersonDelete({ ids }).then((res) => {
      loading.value = true;
      ElMessage.success(res.msg);
      getPersonnelList();
    });
  });
};
const editorPersonnelFunc = (row) => {
  personnelDialogRef.value.handleDrawerVisible(row, 'editor');
};
const detailsPersonnelFunc = (row) => {
  personnelDialogRef.value.handleDrawerVisible(row, 'details');
};
const callback = () => {
  return selectionList.value?.map((item) => item?.id ?? '')?.filter(Boolean) ?? [];
};

watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getPersonnelList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getWorkTypeList();
  getPersonnelList();
});
</script>

<style lang="scss" scoped>
:deep(.el-dialog.jd-custom-dialogPaddingBot) {
  .el-dialog__header {
    display: none;
  }
}
:deep(.el-overlay) {
  .jd-custom-dialogBody.el-dialog__body {
    padding: 0 !important;
  }
}
.header {
  margin-bottom: 12px;
  flex: none;

  &-count {
    width: 100%;

    &-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(150px, 1fr));
      gap: 12px;
      overflow-x: auto;
      overflow-y: hidden;
      padding-bottom: 2px;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    &-item {
      position: relative;
      min-width: 150px;
      height: 80px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      border-radius: 10px;
      background: #fff;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04);
      padding: 12px 16px 12px 20px;
      color: #1f2937;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 8px;
        bottom: 8px;
        left: 0;
        width: 4px;
        border-radius: 0 4px 4px 0;
        background: var(--card-color, #2f80ed);
      }

      &-num {
        position: relative;
        z-index: 1;
        font-weight: 700;
        font-size: 24px;
        line-height: 1;
        display: flex;
        align-items: baseline;
      }

      &-label {
        position: relative;
        z-index: 1;
        min-height: 20px;
        margin-top: 10px;
        display: flex;
        align-items: center;
        color: #4b5563;
        font-size: 13px;
        line-height: 1.25;
        white-space: nowrap;
      }
    }
  }
}

.personnel-content-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;

  border-radius: 12px 12px 0 0;
  background: #fff;
}

.personnel-search {
  flex: none;
  // padding-bottom: 10px;
}

.personnel-toolbar-actions {
  :deep(.el-button) {
    margin-left: 0 !important;
  }

  :deep(.el-dropdown) {
    line-height: 1;
  }
}
</style>
