<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm
      :batch-actions="['台账导出', '自定义导出']"
      :form-config="[]"
      title="持证管理"
      placeholder="证件名称/执业编号"
      @search="handleSearch"
      @reset="handleReset">
      <template #buttonGroup>
        <div class="flex gap-x-5px">
          <el-button v-permission="'certificate:add'" type="primary" @click="showCertificateDrawer(null, 'add')" v-show="sectionInfo.isOwnSection"
            >新增</el-button
          >
          <el-button v-permission="'certificate:export'" type="primary" @click="exportData" plain>台账导出</el-button>
          <el-button v-permission="'certificate:export'" :disabled="selectionList?.length != 1" type="primary" plain @click="customExport"
            >自定义导出</el-button
          >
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
        min-width="150"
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
        min-width="120"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="姓名"
        prop="userName"
        column-key="userName"
        :width="colWidths.userName"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.userName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="证件名称" prop="name" column-key="name" :width="colWidths.name" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="编号/管理号/执业证号"
        prop="number"
        column-key="number"
        :width="colWidths.number"
        min-width="150"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.number ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="发证机关"
        prop="certificateAuthority"
        column-key="certificateAuthority"
        :width="colWidths.certificateAuthority"
        min-width="200"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.certificateAuthority ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="证件有效期日期"
        prop="validDateEnd"
        column-key="validDateEnd"
        :width="colWidths.validDateEnd"
        min-width="200"
        show-overflow-tooltip>
        <template #default="{ row }">
          <span :style="{ color: isWithin30Days(row.validDateEnd) ? 'red' : '' }"> {{ row.validDateStart + '至' + row.validDateEnd || '' }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" fixed="right" align="left" width="200" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center gap-15px">
            <el-button
              v-permission="'certificate:edit'"
              type="primary"
              v-show="sectionInfo.isOwnSection"
              link
              @click="showCertificateDrawer(row, 'edit')">
              编辑
            </el-button>
            <el-button v-permission="'certificate:detail'" type="primary" link @click="showCertificateDrawer(row, 'detail')"> 详情 </el-button>
            <el-button v-permission="'certificate:del'" type="danger" v-show="sectionInfo.isOwnSection" link @click="deleteDangerFunc(row)">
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
    <certificateDrawer ref="certificateDrawerRef" @refresh-data="getDataList(1)" />
    <!-- 详情 -->
    <certificateDetail ref="certificateDetailRef" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'PERSON_CERTIFICATE'" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import certificateDrawer from './certificateDrawer.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { ref, watch, inject, onMounted, computed } from 'vue';
import { useTableColStore } from '@/store/tableColStore';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';

const TABLE_CONFIG_CODE = 'RESP_CERT_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { SORT } from '../constants';
import { useSectionStore } from '@/store/sectionStore';
import certificateDetail from './certificateDetail.vue';
import { download } from '@/utils/utils';
import { getCertificateListService, delCertificateService } from '@/data/responsibilitySystem/index';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const certificateDrawerRef = ref(null);
const certificateDetailRef = ref(null);
const loading = ref(false);
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchParams.value.sort = SORT[data.order];
  getDataList();
}
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 证件-dialog
function showCertificateDrawer(row, type) {
  if (type == 'detail') {
    certificateDetailRef.value.showDialog(row);
  } else {
    certificateDrawerRef.value.showDrawer(row?.id || null, type);
  }
}
// 证件列表
const getDataList = (type) => {
  if (type == 1) {
    paginationParams.value.pageNumber = 1;
  }
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  getCertificateListService({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.rows || [];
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
    await delCertificateService(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};
function isWithin30Days(dateString) {
  // 将传入的日期字符串转为 Date 对象
  const inputDate = new Date(dateString);
  const currentDate = new Date();

  // 检查是否为有效日期
  if (isNaN(inputDate.getTime())) {
    throw new Error("Invalid date format. Please use 'YYYY-MM-DD'.");
  }

  // 计算两个日期的时间差（以毫秒为单位）
  const diffInMs = Math.abs(currentDate - inputDate);

  // 转换为天数
  const diffInDays = diffInMs / (1000 * 60 * 60 * 24);

  // 判断是否在 30 天以内
  return diffInDays <= 30;
}
// 导出
async function exportData() {
  const params = {
    ids: selectionList.value.map((item) => item.id),
    orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
  };
  await download('/system/bscCertificate/export', params);
}
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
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
