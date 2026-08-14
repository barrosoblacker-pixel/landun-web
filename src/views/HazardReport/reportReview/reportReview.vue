<script setup lang="ts">
import { useLoading } from '@/composables/useLoading';
import { HAZARD_AUDIT_ENUM_OPTION, HAZARD_AUDIT_TYPE, HAZARD_TYPE_ENUM, IDENTITY_TYPE, reportReview_TEXT, Reward_distribution } from './index.config';
import { QuestionFilled } from '@element-plus/icons-vue';
import { ReportReviewListVo } from '@/data/hazardReport/hazard_reportType';
import { delReportList, getReportList } from '@/data/hazardReport/hazard_reportApi';
import ReportReviewAudit from './components/reportReviewAudit.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import ReportReviewDetail from './components/reportReviewDetail.vue';
import { objectToTagsEnum, download, objectToEnum } from '@/utils/utils';
import { generateQRCodeFile } from '@/utils/qrcode';
import { dayjs, ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
import { getCurOrgAndProjectId } from '@/utils/section';
import DictTag from '@/components/base/DictTag.vue';
import { QuestionTypeOptions } from '@/views/FundManagement/component/enum';
const { loading: TableLoading, wrapLoading: wrapTableLoading } = useLoading();
const { loading: DeleteLoading, wrapLoading: wrapDeleteLoading } = useLoading();
const { loading: exportLoading, wrapLoading: wrapExportLoading } = useLoading();
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'REPORT_REVIEW_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
type TableColumnWidths = Record<string, string | number>;
const colWidths = computed<TableColumnWidths>(() => {
  const allTableColWidths = tableColStore.allTableColWidths as Record<string, TableColumnWidths>;
  return allTableColWidths[TABLE_CONFIG_CODE] || {};
});
const handleHeaderDragend = (newWidth: number, _oldWidth: number, column: { columnKey?: string; property?: string }) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());

const ReportReviewDetailRef = ref<InstanceType<typeof ReportReviewDetail> | null>(null);
const ReportReviewAuditRef = ref<InstanceType<typeof ReportReviewAudit> | null>(null);
const qrCodeDialog = ref(false);
type QrCodeResult = {
  qrCodeImage: string;
  title: string;
};
const qrCodeData = ref<QrCodeResult>({
  qrCodeImage: '',
  title: '',
});
const reportReviewList = ref<ReportReviewListVo[]>([]);
const reportReviewSelected = ref<ReportReviewListVo[]>([]);
const total = ref<number>(0);
const sortRules = ref<SortRules>({});
const paginationParams = ref<{ pageNumber: number; pageSize: number }>({ pageNumber: 1, pageSize: 10 });
const { options } = QuestionTypeOptions;
const { options: AUDIT_OPTIONS } = HAZARD_AUDIT_ENUM_OPTION;
const filterConfig: Array<SearchFormConfig> = reactive([
  { label: '身份状态', key: 'open', type: 'select', options: objectToEnum(IDENTITY_TYPE) },
  { label: '姓名', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '手机号', key: 'phoneNumber', type: 'input', props: { placeholder: '请输入' } },
  { label: '问题类型', key: 'type', type: 'select', options: options },
  { label: '审核状态', key: 'auditedStatus', type: 'select', options: AUDIT_OPTIONS },
  { label: '奖励发放状态', key: 'award', type: 'select', options: objectToTagsEnum(Reward_distribution) },
  {
    label: '提交时间',
    key: 'submitTime',
    type: 'date',
    props: {
      valueFormat: 'YYYY-MM-DD HH:mm',
      clearable: true,
      placeholder: '请选择',
      type: 'daterange',
      startPlaceholder: '开始日期',
      endPlaceholder: '结束日期',
      style: { width: '100%' },
    },
  },
]);

// 删除条件
function deleteCondition(data: ReportReviewListVo[] | ReportReviewListVo) {
  if (!Array.isArray(data)) {
    return data?.auditedStatus !== 'NOT_PASS' && data?.award !== '1';
  } else {
    return !data.every((item) => item?.auditedStatus === 'NOT_PASS' || item?.award === '1');
  }
}
// 审核事件
async function handleWriteReportReview(row?: ReportReviewListVo) {
  if (!row?.id) return;
  ReportReviewAuditRef.value?.open(row);
}

// 审核条件
function auditCondition(data: ReportReviewListVo) {
  const { permission, isAudit, way, auditedStatus } = data;
  if (auditedStatus !== 'UNDER_REVIEW') return true;
  if (way === '1') {
    // 会签
    return !permission || (permission && isAudit);
  } else if (way === '2') {
    // 或签
    return !permission;
  }
}

// 导出事件
async function handleExport() {
  // const params = {
  //   ids: selectionIds.value,
  //   orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
  // };
  await download('/system/report/export', {
    idList: reportReviewSelected.value?.map((item) => item?.id) || [],
  });
}

// 获取举报审核列表
function handleQueryReportReviewList() {
  wrapTableLoading(async () => {
    // 当没有传入新参数时，使用已保存的搜索条件
    // const searchParams = val || searchFom.value;
    const { submitTime = [], ...other } = { ...searchFom.value };
    const params: Record<string, unknown> = {
      ...paginationParams.value,
      orgIds: orgList.value?.map((item) => item?.id ?? '')?.filter(Boolean),
      ...other,
      ...sortRules.value,
    };
    if (submitTime?.length > 0) {
      params.startTime = submitTime?.[0] ? dayjs(submitTime[0]).format('YYYY-MM-DD') : '';
      params.endTime = submitTime?.[1] ? dayjs(submitTime[1]).format('YYYY-MM-DD') : '';
    }
    await getReportList(params).then((res) => {
      reportReviewList.value = res?.data?.rows ?? [];
      total.value = res?.data?.total ?? 0;
    });
  });
}
// 表格选择事件
function handleSelectionChange(selection: ReportReviewListVo[]) {
  reportReviewSelected.value = [...selection];
}

// 获取举报审核详情信息
function handleDetail(row?: ReportReviewListVo) {
  ReportReviewDetailRef.value?.open(row ?? {});
}

// 举报审核删除事件
function handleDelete(row?: ReportReviewListVo) {
  wrapDeleteLoading(async () => {
    ElMessageBox.confirm('确定要删除这些数据吗？', '提示', { type: 'warning' }).then(async () => {
      const sids = row?.id ? [row?.id || ''] : reportReviewSelected.value.map((item) => item?.id || '');
      await delReportList(sids ?? []).then(() => {
        ElMessage.success('删除成功');
        handleQueryReportReviewList();
      });
    });
  });
}

// 列表排序事件
function handleSortChange(data: { prop: string; order: string }) {
  const { prop, order } = data;
  if (prop && order) {
    const pattern = order.replace(/ending$/, '');
    sortRules.value = { sortName: prop, direction: pattern.toLocaleUpperCase() ?? '' };
  } else {
    sortRules.value = {};
  }
  handleQueryReportReviewList();
}

// 搜索事件
const searchFom = ref<object>({});
const handleSearch = (val?: object) => {
  searchFom.value = val || {};
  handleQueryReportReviewList();
};

// 生成二维码
const handleGenerateQRCode = async () => {
  let address = `${import.meta.env.VITE_BACKEND_API}/reportH5?orgId=${userIdentity.value?.orgId}&projectId=${userIdentity.value?.projectId}&projectName=${userIdentity.value?.projectName}&orgCode=${userIdentity.value?.orgCode}`;
  // let address = `http://192.168.2.84:3000/reportH5?orgId=${userIdentity.value?.orgId}&projectId=${userIdentity.value?.projectId}&projectName=${userIdentity.value?.projectName}&orgCode=${userIdentity.value?.orgCode}`;
  let res = await generateQRCodeFile(address, 'qrcode.png', {
    width: 120,
  });
  qrCodeData.value = {
    qrCodeImage: res as unknown as string,
    title: '码上报',
  };
  qrCodeDialog.value = true;
};

// 下载二维码图片
const downloadQRCode = () => {
  if (!qrCodeData.value.qrCodeImage) return;
  const link = document.createElement('a');
  link.href = qrCodeData.value.qrCodeImage;
  link.download = '隐患上报二维码.png';
  document.body.appendChild(link);
  link.click();
  link.remove();
};

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  handleQueryReportReviewList();
});

watch(
  () => orgList.value,
  () => {
    handleQueryReportReviewList();
  }
);
</script>
<template>
  <div class="w-full h-full overflow-hidden p-20px flex flex-col">
    <!-- 查询条件 -->
    <SearchForm :title="'奖励审核'" :formConfig="filterConfig" placeholder="姓名/手机号" @search="handleSearch">
      <template #buttonGroup>
        <div>
          <WithPermission :menuCode="'system:reportReview:report'">
            <el-tooltip class="box-item" effect="dark" content="扫描二维码即可上报隐患问题，点击下载二维码" placement="top-start">
              <el-button :loading="exportLoading" type="primary" @click="() => handleGenerateQRCode()">
                {{ reportReview_TEXT['REPORTCODE'] }}
                <el-icon :size="18"><QuestionFilled /></el-icon>
              </el-button>
            </el-tooltip>
          </WithPermission>
          <WithPermission :menuCode="'system:reportReview:export'">
            <el-button :loading="exportLoading" type="primary" plain @click="() => wrapExportLoading(async () => handleExport())">
              {{ reportReview_TEXT['EXPORT'] }}
            </el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:reportReview:remove'" v-if="getCurOrgAndProjectId()?.isOwnSection">
            <el-button
              type="danger"
              plain
              @click="() => handleDelete()"
              :disabled="!reportReviewSelected.length || deleteCondition(reportReviewSelected)"
              :loading="DeleteLoading"
              >{{ reportReview_TEXT['MU_DELETE'] }}
            </el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <!-- 表格 -->
    <el-table
      v-if="tableConfigReady"
      v-loading="TableLoading"
      class="flex-1 no-border-table"
      border
      :data="reportReviewList"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
      @header-dragend="handleHeaderDragend"
      body-class="tableBox">
      <el-table-column type="selection" width="50" :resizable="false" />
      <el-table-column label="序号" width="50" align="left" type="index" :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        min-width="180"
        :width="colWidths.projectName"
        prop="projectName"
        show-overflow-tooltip
        v-if="getTitleType('projectName')">
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        prop="orgCode"
        :width="colWidths.orgCode"
        min-width="150"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row?.orgCode ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="报告方式" align="left" prop="systemName" :width="colWidths.systemName" min-width="100">
        <template #default="{ row }">
          {{ IDENTITY_TYPE[row?.open ?? ''] || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="姓名" align="left" prop="name" :width="colWidths.name" min-width="100">
        <template #default="{ row }">
          {{ row?.open === '1' ? row.name || '-' : '****' }}
        </template>
      </el-table-column>
      <el-table-column label="手机号" align="left" prop="phoneNumber" :width="colWidths.phoneNumber" min-width="150">
        <template #default="{ row }">
          {{ row?.open === '1' ? row.phoneNumber || '-' : '****' }}
        </template>
      </el-table-column>
      <el-table-column label="问题类型" min-width="80" align="left" prop="type" :width="colWidths.type">
        <template #default="{ row }">
          {{ HAZARD_TYPE_ENUM[row.type] || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="提交时间" min-width="140" align="left" prop="createTime" :width="colWidths.createTime" sortable>
        <template #default="{ row }">
          {{ row?.createTime ? dayjs(row?.createTime).format('YYYY-MM-DD HH:mm') : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="审核状态" align="left" prop="auditedStatus" :width="colWidths.auditedStatus" min-width="120">
        <template #default="{ row }">
          <DictTag round :value="row.auditedStatus ?? ''" :options="objectToTagsEnum(HAZARD_AUDIT_TYPE)" />
        </template>
      </el-table-column>
      <el-table-column label="审核时间" align="left" prop="auditedTime" :width="colWidths.auditedTime" min-width="140" sortable>
        <template #default="{ row }">
          {{ row?.auditedTime ? dayjs(row?.auditedTime).format('YYYY-MM-DD HH:mm') : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="奖励发放状态" align="left" prop="award" :width="colWidths.award" min-width="120">
        <template #default="{ row }">
          <DictTag round v-if="row.award" :value="row.award ?? ''" :options="objectToTagsEnum(Reward_distribution)" />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="奖励发放时间" align="left" prop="awardTime" :width="colWidths.awardTime" min-width="140" sortable>
        <template #default="{ row }">
          {{ row?.awardTime ? dayjs(row?.awardTime).format('YYYY-MM-DD HH:mm') : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="200" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menuCode="'system:reportReview:audit'">
            <el-button :disabled="auditCondition(row)" link type="primary" @click="handleWriteReportReview(row)">
              {{ reportReview_TEXT['AUDIT'] }}
            </el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:reportReview:detail'">
            <el-button link type="primary" @click="handleDetail(row)">{{ reportReview_TEXT['DETAIL'] }} </el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:reportReview:remove'" v-if="getCurOrgAndProjectId(2, row)?.isOwnSection">
            <el-button link type="danger" :disabled="deleteCondition(row)" @click="handleDelete(row)">{{ reportReview_TEXT['DELETE'] }} </el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      :total="total"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      @change="handleQueryReportReviewList" />
    <ReportReviewDetail ref="ReportReviewDetailRef" />
    <ReportReviewAudit ref="ReportReviewAuditRef" @init="handleQueryReportReviewList" />

    <!-- 二维码对话框 -->
    <el-dialog v-model="qrCodeDialog" :title="qrCodeData.title" width="300px" center>
      <div class="flex flex-col items-center">
        <div class="mb-20px">
          <img v-if="qrCodeData.qrCodeImage" :src="qrCodeData.qrCodeImage" alt="二维码" class="w-200px h-200px" />
        </div>
        <div class="w-full flex justify-center">
          <el-button type="primary" @click="() => downloadQRCode()"> 下载二维码 </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<style scoped lang="scss">
.reportReviewBox {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

:deep(.el-card) {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  height: auto;
  max-height: 100%;
  overflow: hidden;

  .el-card__body {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;

    .tableBox {
      flex-grow: 1;
      overflow-y: auto; // 内容超出时显示滚动条
    }
  }
}
</style>
