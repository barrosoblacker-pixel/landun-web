<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm
      :batch-actions="['文字替换', '台账导出', '自定义导出']"
      :form-config="[]"
      title="岗位责任制"
      placeholder="岗位名称"
      @search="handleSearch"
      @reset="handleReset">
      <template #buttonGroup>
        <div class="flex gap-x-5px">
          <el-button v-permission="'postRes:add'" type="primary" @click="showResponsibilityDrawer(null, 'add')" v-show="sectionInfo.isOwnSection"
            >新增岗位职责</el-button
          >
          <el-button
            v-permission="'postRes:edit'"
            type="primary"
            v-show="sectionInfo.isOwnSection"
            @click="showUpdateText"
            plain
            :disabled="!selectionList?.length"
            >文字替换</el-button
          >
          <el-button v-permission="'postRes:export'" type="primary" @click="exportData" plain :disabled="!selectionList?.length">台账导出</el-button>
          <el-button v-permission="'postRes:export'" type="primary" @click="customExport" plain :disabled="selectionList?.length != 1"
            >自定义导出</el-button
          >
        </div>
      </template>
    </SearchForm>

    <el-table
      v-if="tableConfigReady"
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
        min-width="200"
        show-overflow-tooltip />
      <el-table-column
        align="left"
        v-if="getTitleType('bidSectionName')"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode"
        min-width="180"
        show-overflow-tooltip />
      <el-table-column align="left" label="部门/岗位" prop="postName" :width="colWidths.postName" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span v-if="row.departmentName">{{ row.departmentName }}/</span>
          {{ row.postName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="姓名" prop="userNames" :width="colWidths.userNames" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.userNames ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="修改记录" column-key="record" align="left" :width="colWidths.record" min-width="160">
        <template #default="scope">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(scope.row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建时间"
        :width="colWidths.createTime"
        min-width="200"
        sortable="custom"
        prop="createTime"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" min-width="180" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center gap-15px">
            <el-button
              v-permission="'postRes:edit'"
              v-show="sectionInfo.isOwnSection"
              type="primary"
              link
              @click="showResponsibilityDrawer(row, 'edit')">
              编辑
            </el-button>
            <el-button v-permission="'postRes:detail'" type="primary" link @click="showResponsibilityDrawer(row, 'detail')"> 详情 </el-button>
            <el-button v-permission="'postRes:del'" v-show="sectionInfo.isOwnSection" type="danger" link @click="deleteDangerFunc(row)">
              删除</el-button
            >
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
    <!-- 岗位职责 -->
    <PostResDrawer ref="PostResDrawerRef" @refreshData="getDataList(1)" />
    <!-- 文字替换 -->
    <updateTextDialog ref="updateTextDialogRef" @refreshData="getDataList()" />
    <!-- 职责详情 -->
    <responsibilityDetail ref="responsibilityDetailRef" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'POSTRES_EXPORT'" />
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import { ref, watch, inject, onMounted, computed } from 'vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { useTableColStore } from '@/store/tableColStore';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { download } from '@/utils/utils';
import { SORT } from '../constants';
import { useSectionStore } from '@/store/sectionStore';
import PostResDrawer from './PostResDrawer.vue';
import { getPostResService, delPostResService } from '@/data/responsibilitySystem';
import updateTextDialog from './updateTextDialog.vue';
import responsibilityDetail from './responsibilityDetail.vue';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const PostResDrawerRef = ref(null);
const responsibilityDetailRef = ref(null);
const updateTextDialogRef = ref(null);
const loading = ref(false);
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
const TABLE_CONFIG_CODE = 'RESP_POST_TABLE';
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
function sortChange(data) {
  if (!data.order) {
    searchParams.value.orders = null;
    return;
  }
  if (data.prop == 'updateTime') {
    // 最近更新时间
    searchParams.value.orders = [
      {
        field: 'updateTime',
        direction: SORT[data.order],
      },
    ];
  } else {
    searchParams.value.orders = [
      {
        field: 'createTime',
        direction: SORT[data.order],
      },
    ];
  }
  getDataList();
}
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 职责-dialog
function showResponsibilityDrawer(row, type) {
  if (type != 'detail') {
    PostResDrawerRef.value.showDrawer(row?.id || null, type);
  } else {
    responsibilityDetailRef.value.showDialog(row, 'post');
  }
}

// 列表
const getDataList = (type) => {
  if (type == 1) {
    paginationParams.value.pageNumber = 1;
  }
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  getPostResService({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.rows;
      selectionList.value = [];
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
};

const handleSearch = (params) => {
  searchParams.value = { ...searchParams.value, ...params };
  getDataList(1);
};

const handleReset = () => {
  paginationParams.value.pageNumber = 1;
  searchParams.value = {};
};

const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delPostResService(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};
//导出
async function exportData() {
  let ids = selectionList.value.map((item) => item.id);
  await download('/system/bscPostLiability/export', { ids });
}
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
};
// 文字替换
function showUpdateText() {
  updateTextDialogRef.value.showDialog(selectionList.value, 'post');
}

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
