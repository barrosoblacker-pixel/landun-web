<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <!-- 监理规划 -->
    <SearchForm
      title="监理规划"
      :formConfig="filterConfig"
      :custom-key="'fileName'"
      @search="handleSearch"
      @reset="handleReset"
      placeholder="文件名称">
      <template #buttonGroup>
        <div class="flex gap-x-5px">
          <el-button
            v-show="sectionInfo.isOwnSection"
            type="primary"
            @click="goPlanningFun('add', 'planning', '')"
            v-permission="'system:Planning:add'"
            >新增规划</el-button
          >
          <el-button type="info" @click="planningBatchDownload()" v-permission="'system:Planning:download'" class="batch-btn">批量下载</el-button>
        </div>
      </template>
    </SearchForm>

    <el-table
      v-if="tableConfigReady"
      :data="personnelTable"
      v-loading="loading"
      @sort-change="sortChange"
      @selection-change="planningSelectionChange"
      @header-dragend="handleHeaderDragend"
      row-key="id"
      border
      class="w-full flex-1 no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        label="项目名称"
        prop="projectName"
        min-width="100"
        :width="colWidths.projectName"
        show-overflow-tooltip
        v-if="getTitleType('projectName')" />
      <el-table-column
        align="left"
        label="标段号"
        prop="sectionNo"
        min-width="100"
        :width="colWidths.sectionNo"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')" />
      <el-table-column align="left" label="文件名称" prop="fileName" min-width="160" :width="colWidths.fileName" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="text-[#3F97F8] cursor-pointer" @click="handlePreview(row.fileList?.[0]?.filePath)">
            {{ row.fileName }}
          </div>
        </template>
      </el-table-column>
      <el-table-column align="left" label="提交人" column-key="createByName" min-width="100" :width="colWidths.createByName" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.createBy?.name || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="left" label=" 提交时间" sortable="custom" prop="createTime" min-width="160" :width="colWidths.createTime" />
      <el-table-column label="操作" fixed="right" align="left" min-width="100" :resizable="false">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="goPlanningFun('edit', 'planning', row)"
            v-permission="'system:Planning:details'"
            v-show="sectionInfo.isOwnSection"
            >编辑</el-button
          >
          <el-button link type="primary" @click="handleDownload(row.fileList?.[0]?.filePath, row.fileName)" v-permission="'system:Planning:download'"
            >下载</el-button
          >
          <el-button
            link
            el-button
            type="danger"
            @click="planningDelete(row)"
            v-permission="'system:Planning:delete'"
            v-show="sectionInfo.isOwnSection"
            >删除</el-button
          >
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
    <!-- 新增/编辑-上传文件-->
    <detailedRlanningRulesUploading :customModule="'JLGH_SHOW'" ref="detailedRlanningRulesUploadingRef" @refresh-data="getPersonnelList" />
  </div>
</template>

<script setup>
import { getTitleType } from '@/utils/titleTypeShow';
import { download, pdfViewByType, downloadFileByName } from '@/utils/utils';
import { defile } from '@/utils/jsencrypt';
import { useAppStore } from '@/store/app';
import { supervisionPlanList, supervisionPlanDelete } from '@/data/ManagementSystem/supervisionPlanning';
import detailedRlanningRulesUploading from './detailedRlanningRulesUploading.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ref, onMounted, watch, inject, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { updateIsShowViewer, updateUrlList } = useAppStore();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const loading = ref(false);
const detailedRlanningRulesUploadingRef = ref(null);
const TABLE_CONFIG_CODE = 'SUP_PLAN_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const filterConfig = [
  {
    label: '文件名称',
    key: 'fileName',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '提交人',
    key: 'submitter',
    type: 'input',
    props: {
      placeholder: '请输入',
    },
  },
];
const paginationParams = ref({ pageNumber: 1 });
const exportParams = ref({
  orgIds: [], // 组织机构ID数组
  orgId: orgId, // 组织机构ID
  projectId: projectId, // 项目ID
  type: 'SUPERVISION_PLAN', // 监理规划
});
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};

const total = ref(0);
const personnelTable = ref([]);
const handleSearch = (params) => {
  let { orgId, projectId, orderByColumn } = exportParams.value;
  exportParams.value = { orderByColumn, orgId, projectId, type: 'SUPERVISION_PLAN', ...params };
  getPersonnelList();
};
const handleReset = () => {
  paginationParams.value.pageNumber = 1;
  exportParams.value = {
    orgIds: orgList.value.map((item) => item.id),
    orgId: orgId,
    projectId: projectId,
    type: 'SUPERVISION_PLAN',
  };
  getPersonnelList();
};
// 人员列表
const getPersonnelList = () => {
  loading.value = true;
  exportParams.value.orgIds = orgList.value.map((item) => item.id);
  supervisionPlanList({ ...paginationParams.value, ...exportParams.value }).then((res) => {
    loading.value = false;
    personnelTable.value = res.rows;
    total.value = res.total;
  });
};
// 删除操作
const planningDelete = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await supervisionPlanDelete(row.id).then(() => {
      loading.value = true;
      ElMessage.success('删除成功');
      getPersonnelList();
    });
  });
};
// 预览文件
const handlePreview = (url) => {
  if ((defile(url).match(/\.([^.]*)$/)?.[1] || '') === 'pdf') {
    pdfViewByType({ file: defile(url), page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(defile(url).match(/\.([^.]*)$/)?.[1] || '')) {
    updateUrlList([defile(url)]);
    updateIsShowViewer(true);
  } else ElMessage.warning('暂不支持预览');
};
const handleDownload = (filePath, fileName) => {
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
};
const goPlanningFun = (type, jlType, row) => {
  detailedRlanningRulesUploadingRef.value.showDialog(type, jlType, row);
};

const selectionList = ref([]);
const planningSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 批量下载
const planningBatchDownload = async () => {
  if (selectionList.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行下载');
    return;
  }
  const ids = selectionList.value.map((item) => item.id);
  await download('system/supervisionPlan/download/zip', ids);
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  exportParams.value.orderByColumn = SORT_MAP[data.order];
  getPersonnelList();
}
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
  getPersonnelList();
});
</script>

<style lang="scss" scoped></style>
