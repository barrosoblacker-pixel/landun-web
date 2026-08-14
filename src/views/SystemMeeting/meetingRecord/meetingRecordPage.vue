<template>
  <div class="w-full h-full overflow-hidden flex flex-col p-6">
    <SearchForm :title="'会议记录'" :formConfig="filterConfig" :custom-key="'likeName'" @search="handleSearch" placeholder="关联会议通知">
      <template #buttonGroup>
        <div>
          <el-button
            v-permission="'system:meetingRecord:action'"
            type="primary"
            @click="showMeetingNotice(null, 'add')"
            v-show="sectionInfo.isOwnSection"
            >会议记录</el-button
          >
          <!-- <el-button v-permission="'system:meetingRecord:export'" type="primary" @click="exportData" plain :disabled="!selectionList?.length"
            >导出</el-button
          > -->
          <el-button v-permission="'system:meetingRecord:export'" type="primary" @click="customExport" plain :disabled="selectionList?.length != 1"
            >自定义导出</el-button
          >
        </div>
      </template>
    </SearchForm>
    <!-- 表格配置加载完成后再渲染，避免历史列宽未恢复时先按默认宽度渲染 -->
    <el-table
      v-if="tableConfigReady"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      row-key="id"
      border
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        v-if="getTitleType('projectName') && !jgArray.includes(userIdentity.type)"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName || 200"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        v-if="getTitleType('bidSectionName') && !jgArray.includes(userIdentity.type)"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode || 180"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="关联会议通知"
        prop="meetingName"
        column-key="meetingName"
        :width="colWidths.meetingName || 300"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.meetingName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="会议记录" prop="addRecord" :width="colWidths.addRecord || 200" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag class="text-tag" :options="recordStatus" :value="String(row.addRecord) || ''"></DictTag>
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建人"
        prop="createBy.name"
        column-key="createByName"
        :width="colWidths.createByName || 200"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建时间"
        prop="createTime"
        column-key="createTime"
        :width="colWidths.createTime"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="200" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button
              v-show="sectionInfo.isOwnSection"
              v-permission="'system:meetingRecord:action'"
              type="primary"
              link
              @click="showMeetingNotice(row, 'edit')">
              编辑
            </el-button>
            <el-button type="primary" link @click="showMeetingNotice(row, 'detail')"> 详情 </el-button>
            <el-button v-permission="'system:meetingRecord:del'" v-show="sectionInfo.isOwnSection" type="danger" link @click="deleteDangerFunc(row)">
              删除
            </el-button>
          </div>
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
    <meetingRecordDetail ref="meetingRecordDetailRef" />
    <meetingRecordDrawer ref="meetingRecordDrawerRef" @refreshData="getDataList" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="curExportCode" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
// import { download } from '@/utils/utils';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import DictTag from '@/components/base/DictTag.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { ref, watch, inject, onMounted, computed } from 'vue';
import dayjs from 'dayjs';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
import { getMeetingRecordService, delMeetingRecordService, getMeetingNoticeService } from '@/data/systemMeeting/index';
import meetingRecordDetail from '@/views/ProductionCenter/SafetyEducation/components/meetingRecordDetail.vue';
import { useUserStore } from '@/store/userStore';
import meetingRecordDrawer from './components/meetingRecordDrawer.vue';
import { recordStatus, meetingConfigOpts } from '../constants';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
let jgArray = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
const sectionInfo = ref(getCurOrgAndProjectId(2));
let { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
const loading = ref(false);
const filterConfig = ref([
  { label: '关联会议通知', key: 'meetingId', type: 'select', options: computed(() => noticeOpts.value), props: { placeholder: '选择' } },
  {
    label: '会议记录',
    key: 'addRecord',
    type: 'radio',
    options: [
      {
        label: '未关联',
        value: 'TO_BE_ASSOCIATED',
      },
      {
        label: '已添加',
        value: 'ADDED',
      },
      {
        label: '待完善',
        value: 'TO_BE_COMPLETED',
      },
    ],
  },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
]);
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
// 会议记录列表表格的唯一配置编码，用于持久化本页面列宽。
const TABLE_CONFIG_CODE = 'MEETING_RECORD_TABLE';
// 表格列宽配置是否初始化完成，完成后再显示表格。
const tableConfigReady = ref(false);
// 表格列宽 store，复用 DepartmentResponsibility.vue 的列宽拖拽持久化方式。
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

// 表头列宽拖拽结束事件：记录最新列宽并保存到后端配置。
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const handleSearch = (params) => {
  paginationParams.value.pageNumber = 1;
  let { createTime } = params || {};
  let startTime = createTime ? dayjs(createTime[0]).valueOf() : null;
  let endTime = createTime ? dayjs(createTime[1]).valueOf() : null;
  searchParams.value = { ...params, startTime, endTime };
  getDataList();
};
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 列表
const getDataList = () => {
  loading.value = true;
  if (jgArray.includes(userIdentity?.value?.type)) {
    searchParams.value.supervisionId = sectionInfo.value.supervisionId;
  } else {
    searchParams.value.orgIds = orgList.value.map((item) => item.id);
  }
  getMeetingRecordService({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.data.rows;
      selectionList.value = [];
      total.value = res.data.total || 0;
    })
    .finally(() => {
      loading.value = false;
    });
};
// 会议通知
let noticeOpts = ref([]);
function getNotice() {
  let params = {};
  if (jgArray.includes(userIdentity?.value?.type)) {
    params.supervisionId = sectionInfo.value.supervisionId;
  } else {
    params.orgIds = orgList.value.map((item) => item.id);
  }
  getMeetingNoticeService({ ...params }).then((res) => {
    noticeOpts.value = (res.data.rows || []).map((item) => {
      return { label: item.name, value: item.id };
    });
  });
}
// 会议记录-dialog
const meetingRecordDetailRef = ref(null);
const meetingRecordDrawerRef = ref(null);
function showMeetingNotice(row, type) {
  if (type == 'detail') {
    meetingRecordDetailRef.value.showDrawer(row?.id || null);
  } else {
    meetingRecordDrawerRef.value.showDrawer(row?.id || null, type);
  }
}
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delMeetingRecordService(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};
// 导出数据
// async function exportData() {
//   ElMessage.warning('开发中');
//   // let ids = selectionList.value.map((item) => item.id);
//   // await download('/system/bscWorkLiability/export', { ids });
// }
// 自定义导出
const customExportDialogRef = ref(null);
const curExportCode = ref(null);
const customExport = () => {
  let { meetingType } = selectionList.value[0];
  // 未关联会议通知默认为其他类型
  let type = meetingType || 'OTHER';
  let obj = meetingConfigOpts.find((item) => item?.type == type);
  curExportCode.value = obj?.exportCode || 'OTHER_CATEGORY';
  customExportDialogRef.value.showDialog(selectionList.value);
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDataList();
    getNotice();
  },
  { deep: true }
);
onMounted(async () => {
  // 先加载历史列宽配置，再渲染表格并查询列表数据。
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getDataList();
  getNotice();
});
</script>
<style scoped lang="scss">
:deep(.el-table__header),
:deep(.el-table__body) {
  width: 100% !important;
}
</style>
