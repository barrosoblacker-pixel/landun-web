<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 检查记录 -->
    <SearchForm ref="SearchFormRef" :formConfig="filterConfig" :custom-key="'circularDocumentName'" @search="handleSearch" placeholder="通报文件名称">
      <template #buttonGroup>
        <div class="flex gap-[8px] items-center">
          <el-button
            class="batch-btn"
            v-permission="'system:checkRecord:export'"
            type="primary"
            @click="customExport"
            plain
            :disabled="selectionList?.length != 1"
            >自定义导出</el-button
          >
          <el-button
            class="batch-btn"
            type="primary"
            :disabled="!canCancel"
            @click="showReport('CANCEL')"
            v-permission="'system:checkRecord:canCancel'"
            plain
            >撤销下发</el-button
          >

          <el-dropdown v-if="visibleButtonsCount === 2" trigger="click">
            <el-button type="primary">
              新增<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="showRecord(null, 'add')">新增记录</el-dropdown-item>
                <el-dropdown-item :disabled="!isButtonEnabled" @click="showReport('ADD')">新增通报</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button v-else-if="visibleButtonsCount === 1 && hasAddRecordPermission" type="primary" @click="showRecord(null, 'add')">
            新增记录
          </el-button>

          <el-button
            v-else-if="visibleButtonsCount === 1 && hasAddNoticePermission"
            type="primary"
            :disabled="!isButtonEnabled"
            @click="showReport('ADD')">
            新增通报
          </el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      border
      row-key="id"
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        v-if="getTitleType('projectName')"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        v-if="getTitleType('bidSectionName')"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <!-- <el-table-column align="left" label="检查名称" prop="sysFiles" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.checkName ? row.checkName : '-' }}</span>
        </template>
      </el-table-column> -->
      <el-table-column align="left" label="关联检查名称" column-key="notificationName" :width="colWidths.notificationName" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.notificationName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="通报文件" prop="sysFiles" :width="colWidths.sysFiles" show-overflow-tooltip>
        <template #default="{ row }">
          <el-text class="cursor-pointer" v-if="row?.sysFiles" type="primary" @click="handlePreview(row?.sysFiles[0]?.filePath || null)">{{
            row?.sysFiles[0].fileName.split('.').slice(0, -1).join('.')
          }}</el-text>
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="通报状态" prop="type" :width="colWidths.type">
        <template #default="{ row }">
          <el-text class="mx-1" :type="getReviewType(row.type)">
            {{ getReviewLabel(row.type) }}
          </el-text>
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" column-key="createBy" :width="colWidths.createBy" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建时间" prop="createTime" :width="colWidths.createTime" show-overflow-tooltip sortable>
        <template #default="{ row }">
          {{ row.createTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="修改记录" column-key="record" :width="colWidths.record" show-overflow-tooltip>
        <template #default="scope">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(scope.row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button
              v-show="sectionInfo.isOwnSection"
              :disabled="row.type == 'FINISH'"
              v-permission="'system:checkRecord:edit'"
              type="primary"
              link
              @click="showRecord(row, 'edit')">
              编辑
            </el-button>
            <el-button v-permission="'system:checkRecord:details'" type="primary" link @click="recordDetails(row, 'detail')"> 详情 </el-button>
            <el-button
              v-permission="'system:checkRecord:delete'"
              :disabled="row.notified == 'WAIT'"
              v-show="sectionInfo.isOwnSection"
              type="danger"
              link
              @click="handleDelete(row)">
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
    <!-- <leaderConfig @refreshData="getDataList()" ref="leaderConfigRef" />
    <manageUserDetail ref="manageUserDetailRef" @refreshData="getDataList" /> -->
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'INSPECTION_RECORD'" />
    <!-- 检查通报 -->
    <reportDialog ref="reportDialogRef" @refreshData="getDataList" :configCode="'INSPECTION_RECORD'" />
    <!-- 新增、编辑记录 -->
    <RecordDrawer ref="recordDrawerRef" @saveSuccess="getDataList" />
    <RecordDetails ref="recordDetailsRef" />
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>
<script setup>
import RecordDetails from './components/RecordDetails.vue';
import RecordDrawer from './components/RecordDrawer.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import reportDialog from './components/reportDialog.vue';
import { handlePreview } from '@/utils/file';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
// import { objectToTagsEnum } from '@/utils/utils';
// import DictTag from '@/components/base/DictTag.vue';
import { ref, watch, inject, onMounted, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { REPORT_STATUS } from '../constants';
import { useSectionStore } from '@/store/sectionStore';
import { getCheckRecordService, deleteCheckRecordService, updateCheckRecordService } from '@/data/safetyCheck/index';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { usePermissionStore } from '@/store/permissionStore';
import { ArrowDown } from '@element-plus/icons-vue';
import { useTableColStore } from '@/store/tableColStore';
let SORT = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
const recordDetailsRef = ref(null);
const recordDrawerRef = ref(null);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const { permissions } = storeToRefs(usePermissionStore());
const TABLE_CONFIG_CODE = 'CHECK_RECORD_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const hasAddRecordPermission = computed(() => permissions.value?.includes('system:checkRecord:add'));
const hasAddNoticePermission = computed(() => permissions.value?.includes('system:checkRecord:addNotice'));
const visibleButtonsCount = computed(() => {
  let count = 0;
  if (hasAddRecordPermission.value) count++;
  if (hasAddNoticePermission.value) count++;
  return count;
});
const filterConfig = ref([
  { label: '通报文件', key: 'circularDocumentName', type: 'input', props: { placeholder: '请输入通报文件名称' } },
  {
    label: '通报状态',
    key: 'typeStatus',
    type: 'checkbox',
    options: REPORT_STATUS,
  },
]);
const total = ref(0);
const searchParams = ref({ sortRot: 'DESC' });
const paginationParams = ref({ pageNumber: 1 });
const tableList = ref([]);
const handleSearch = (params) => {
  paginationParams.value.pageNumber = 1;
  let { sort } = searchParams.value;
  searchParams.value = { ...params, sort };
  getDataList();
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchParams.value.sortRot = SORT[data.order];
  getDataList();
}
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 列表
const getDataList = () => {
  wrapLoading(async () => {
    searchParams.value.orgIds = orgList.value.map((item) => item.id);
    const { data } = await getCheckRecordService({ ...searchParams.value, ...paginationParams.value });
    tableList.value = data.rows;
    selectionList.value = [];
    total.value = data.total;
  });
};
// 记录/新增/编辑/详情
function showRecord(data, type) {
  recordDrawerRef.value.open(data, type);
}

const recordDetails = (data) => {
  if (recordDetailsRef.value) {
    recordDetailsRef.value.openDrawer(data);
  }
};

const canCancel = computed(() => {
  const hasSelection = selectionList.value?.length >= 1;
  const allFinished = selectionList.value?.every((item) => item.type === 'FINISH');
  return hasSelection && allFinished;
});

const isButtonEnabled = computed(() => {
  const hasOneSelection = selectionList.value?.length === 1;
  const noFinishedStatus = selectionList.value?.every((item) => item.type !== 'FINISH');
  return hasOneSelection && noFinishedStatus;
});

const getReviewType = (value) => {
  const item = REPORT_STATUS.find((item) => item.value === value);
  return item ? item.type : 'info';
};

const getReviewLabel = (value) => {
  const item = REPORT_STATUS.find((item) => item.value === value);
  return item ? item.label : '-';
};
const reportDialogRef = ref(null);
//通报-新增/下发/撤销
let reportMap = {
  ADD: () => {
    //新增
    reportDialogRef.value.showDialog(selectionList.value[0], 'add');
  },
  ISSUED: () => {
    //通报下发
  },
  CANCEL: () => {
    //撤销下发
    const selectionIds = selectionList.value.map((item) => item.id);
    updateCheckRecordService({ ids: selectionIds }).then((res) => {
      if (res.data.code === 200) {
        getDataList();
        ElMessage.success('操作成功！');
      }
    });
  },
};
function showReport(type) {
  reportMap[type]();
}

const handleDelete = (row) => {
  ElMessageBox.confirm('是否确认删除该记录?', '提示', { type: 'warning' }).then(() => {
    wrapLoading(async () => {
      if (!row?.id) return;
      await deleteCheckRecordService({ ids: [row.id] }).then(() => {
        ElMessage.success('删除成功！');
        getDataList();
      });
    });
  });
};
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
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

watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDataList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getDataList();
});
</script>
<style scoped lang="scss"></style>
