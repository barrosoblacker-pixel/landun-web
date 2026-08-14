<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 检查通知 -->
    <SearchForm :formConfig="filterConfig" @search="handleSearch" :customKey="'notificationName'" placeholder="检查名称">
      <template #buttonGroup>
        <div>
          <el-button
            class="batch-btn"
            type="primary"
            plain
            v-permission="'system:checkNotice:cancel'"
            :disabled="!selectedTableRows.length || batchCancelRowFuncButton"
            @click="batchCancelRowFunc()"
            >取消检查</el-button
          >
          <!-- 默认导出列表所有字段，excel文件 -->
          <el-button class="batch-btn" type="primary" plain v-permission="'system:checkNotice:customExport'" @click="batchCustomExportRowFunc"
            >台账导出</el-button
          >
          <!-- 对接自定义导出 -->
          <el-button
            class="batch-btn"
            type="primary"
            plain
            v-permission="'system:checkNotice:export'"
            :disabled="selectedTableRows.length == 0"
            @click="batchExportRowFunc()"
            >自定义导出</el-button
          >
          <el-button type="primary" v-permission="'system:checkNotice:add'" @click="addRowFunc('add')">新增通知</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      @sort-change="handleSortChange"
      @header-dragend="handleHeaderDragend"
      :data="tableData"
      style="flex: 1"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      border
      row-key="id"
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        show-overflow-tooltip
        label="项目名称"
        :width="colWidths.projectName"
        min-width="150"
        prop="projectName"
        v-if="getTitleType('projectName')" />
      <el-table-column
        align="left"
        show-overflow-tooltip
        label="标段号"
        :width="colWidths.orgCode"
        min-width="150"
        prop="orgCode"
        v-if="getTitleType('bidSectionName')" />
      <el-table-column
        align="left"
        show-overflow-tooltip
        label="检查名称"
        :width="colWidths.notificationName"
        min-width="180"
        prop="notificationName" />
      <el-table-column align="left" show-overflow-tooltip label="检查类型" prop="checkType" :width="colWidths.checkType" min-width="180">
        <template #default="{ row }">
          <div v-if="row.checkType?.length > 0">
            {{ row.checkType.map((item) => checkSafetyTypeMap[item]).join(', ') }}
            <!-- <span v-for="(item, index) in row.checkType" :key="index">
              {{ checkSafetyTypeMap[item] }}
              <template v-if="index < row.checkType.length - 1">, </template>
            </span> -->
          </div>
          <div v-else>'-'</div>
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="检查开始日期"
        prop="checkStartDate"
        :width="colWidths.checkStartDate"
        min-width="130"
        sortable
        show-overflow-tooltip />
      <el-table-column
        align="left"
        label="检查结束日期"
        prop="checkEndDate"
        :width="colWidths.checkEndDate"
        min-width="130"
        sortable
        show-overflow-tooltip />
      <el-table-column align="left" label="检查状态" prop="checkStatus" :width="colWidths.checkStatus" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          <dict-tag effect="light" round :options="objectToTagsEnum(checkSafetyStatusTagOptions)" :value="row.checkStatus ?? '-'" />
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" column-key="createByName" :width="colWidths.createByName" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建时间" prop="createTime" :width="colWidths.createTime" min-width="180" sortable show-overflow-tooltip />
      <el-table-column label="修改记录" align="left" column-key="record" :width="colWidths.record">
        <template #default="scope">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(scope.row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <!-- 待开始、已取消状态可编辑 -->
          <el-button
            link
            type="primary"
            v-show="sectionInfo.isOwnSection"
            v-permission="'system:checkNotice:editor'"
            :disabled="row.checkStatus == 'IN_PROGRESS' || row.checkStatus == 'COMPLETED'"
            @click="editRowFunc('edit', row)"
            >编辑
          </el-button>
          <el-button link type="primary" v-permission="'system:checkNotice:detail'" @click="detailRowFunc(row)">详情 </el-button>
          <!-- 已结束已取消状态可删除 -->
          <el-button
            link
            type="danger"
            v-show="sectionInfo.isOwnSection"
            v-permission="'system:checkNotice:delete'"
            :disabled="row.checkStatus == 'TO_BE_STARTED' || row.checkStatus == 'IN_PROGRESS'"
            @click="deleteRowFunc(row.id)"
            >删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="() => getTableListFunc()">
    </BasePagination>

    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'SAFETY_INSPECTION_NOTICE'" />
    <!-- 新增/编辑 弹窗 -->
    <addEditDrawer ref="addEditDrawerRef" :treeSelect="treeSelect" @save-success="getTableListFunc" />
    <!-- 详情 弹窗 -->
    <detailDrawer ref="detailDrawerRef" :treeSelect="treeSelect" @save-success="getTableListFunc" />
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch, inject } from 'vue';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum, download } from '@/utils/utils';
import { getTitleType } from '@/utils/titleTypeShow';
import BasePagination from '@/components/base/BasePagination.vue';
import addEditDrawer from './components/addEditDrawer.vue';
import detailDrawer from './components/detailDrawer.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { checkNoticeQuetyPage, checkNoticeDelete, checkNoticeCancel } from '@/data/safetyCheck/index';
import { checkSafetyTypeMap, checkSafetyTypeOptions, checkSafetyStatusOptions, checkSafetyStatusTagOptions } from '../constants.js';

import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'CHECK_NOTICE_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const loading = ref(false);
const addEditDrawerRef = ref(null);
const detailDrawerRef = ref(null);
const paginationParams = ref({ pageNumber: 1 });
const searchFom = ref({});

const treeSelect = ref([]);

const filterConfig = computed(() => [
  {
    label: '检查名称',
    key: 'notificationName',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '检查类型',
    key: 'checkType',
    type: 'select',
    options: checkSafetyTypeOptions,
    props: { placeholder: '请选择' },
  },
  {
    label: '检查日期',
    key: 'checkDate',
    type: 'date',
    props: {
      placeholder: '请选择',
      type: 'daterange',
      startPlaceholder: '开始时间',
      endPlaceholder: '结束时间',
      valueFormat: 'YYYY-MM-DD',
      clearable: true,
    },
  },
  {
    label: '检查状态',
    key: 'checkStatusList',
    type: 'checkbox',
    options: checkSafetyStatusOptions,
  },
]);

const total = ref(0);
const tableData = ref([]);
const selectedTableRows = ref([]);
const getTableListFunc = async () => {
  loading.value = true;
  try {
    searchFom.value.orgIds = orgList.value.map((item) => item.id);
    const res = await checkNoticeQuetyPage({ ...paginationParams.value, ...searchFom.value });
    // console.log('checkNoticeQuetyPage ===>', res);
    if (res.code === 200) {
      selectedTableRows.value = [];
      tableData.value = res.data.rows;
      total.value = res.data.total;
    }
  } catch (error) {
    console.log(error, '获取检查通知列表失败');
  } finally {
    loading.value = false;
  }
};
// 筛选
const handleSearch = (params) => {
  searchFom.value = { ...params };
  searchFom.value.checkStartDate = params.checkDate ? params?.checkDate[0] : null;
  searchFom.value.checkEndDate = params.checkDate ? params?.checkDate[1] : null;
  delete searchFom.value.checkDate;
  getTableListFunc();
};
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
// 检查开始日期、检查结束日期、创建时间 排序
const handleSortChange = (data) => {
  if (!data.order) {
    return;
  }
  searchFom.value.sortColumn = data.prop;
  searchFom.value.sortType = SORT_MAP[data.order];
  getTableListFunc();
};

// 新增
const addRowFunc = async (type) => {
  addEditDrawerRef.value.open(type, '');
};
// 编辑
const editRowFunc = async (type, row) => {
  addEditDrawerRef.value.open(type, row);
};
// 详情
const detailRowFunc = async (row) => {
  detailDrawerRef.value.open(row || { id: '123' });
};
// 删除
const deleteRowFunc = (id) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    handleDelete([id]);
  });
};
const handleDelete = async (ids) => {
  await checkNoticeDelete({ ids: ids }).then(() => {
    ElMessage.success('删除成功');
    getTableListFunc();
  });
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

// 处理表格选择变化
const handleSelectionChange = (val) => {
  selectedTableRows.value = val;
};
// 过滤检查状态
const batchCancelRowFuncButton = computed(() => {
  return selectedTableRows.value.some((item) => item?.checkStatus !== 'TO_BE_STARTED');
});
// 取消检查 只有待开始的检查可以进行取消
const batchCancelRowFunc = () => {
  ElMessageBox.confirm('确定要取消吗?', '提示', { type: 'warning' }).then(async () => {
    const params = {
      ids: selectedTableRows.value.map((item) => {
        return item.id;
      }),
    };
    await checkNoticeCancel(params).then(() => {
      ElMessage.success('取消成功');
      getTableListFunc();
    });
  });
};
// 台账导出
const batchCustomExportRowFunc = async () => {
  const params = {
    ids: selectedTableRows.value.map((item) => item.id),
    // ids: selectedTableRows.value.map((item) => {
    //   return item.id;
    // }),
    orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
  };
  await download('/inspection/notice/export', params);
};
// 自定义导出
const customExportDialogRef = ref(null);
const batchExportRowFunc = () => {
  customExportDialogRef.value.showDialog(selectedTableRows.value);
};

watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getTableListFunc();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  await getTableListFunc();
});
</script>

<style lang="scss" scoped></style>
