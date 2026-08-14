<template>
  <!-- 三级节点才展示 -->
  <div class="w-full h-full overflow-hidden flex flex-col mt-12px pl-10px" style="position: relative">
    <!-- 风险条目 -->
    <SearchForm
      ref="SearchFormRef"
      title="风险条目"
      :formConfig="filterConfig"
      :custom-key="'likeName'"
      @search="handleSearch"
      placeholder="风险代码/风险名称/风险点">
      <template #buttonGroup>
        <div class="flex">
          <el-button
            type="primary"
            v-permission="'system:riskLibrary:action'"
            :disabled="parentInfo?.type !== 2"
            @click="showActionDialog(null, 'add')"
            >新增条目</el-button
          >
          <el-button class="batch-btn" type="primary" v-permission="'system:riskLibrary:import'" plain @click="importDialogVisibleFunc"
            >批量导入</el-button
          >
          <el-button
            class="batch-btn"
            type="danger"
            v-permission="'system:riskLibrary:del'"
            :disabled="parentInfo?.type !== 2 || !selectionList.length"
            plain
            @click="handleDelete(null, '1')"
            >批量删除</el-button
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
      @header-dragend="handleHeaderDragend"
      @selection-change="handleSelectionChange"
      row-key="id"
      class="w-full no-border-table"
      border>
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column align="left" label="风险代码" prop="code" :width="colWidths.code" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.code || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="风险名称" prop="name" :width="colWidths.name" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="风险点" prop="point" :width="colWidths.point" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.point || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="风险等级" column-key="level" :width="colWidths.level" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span :style="{ color: getLevelInfo(row?.level)?.bgColor || '' }">{{ getLevelInfo(row?.level)?.label || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="可能导致事故类型"
        prop="accidentType"
        :width="colWidths.accidentType"
        min-width="180"
        show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.accidentTypeName || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" column-key="createBy" :width="colWidths.createBy" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row?.createBy?.name || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建时间" prop="createTime" :width="colWidths.createTime" min-width="200" show-overflow-tooltip sortable>
        <template #default="{ row }">
          {{ row.createTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button
              v-show="sectionInfo.isOwnSection"
              v-permission="'system:riskLibrary:action'"
              :disabled="parentInfo?.type !== 2"
              type="primary"
              link
              @click="showActionDialog(row, 'edit')">
              编辑
            </el-button>
            <el-button v-permission="'system:checkRecord:details'" type="primary" link @click="showActionDialog(row, 'detail')"> 详情 </el-button>
            <el-button
              v-permission="'system:riskLibrary:del'"
              :disabled="parentInfo?.type !== 2"
              v-show="sectionInfo.isOwnSection"
              type="danger"
              link
              @click="handleDelete(row, '0')">
              删除
            </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination @change="() => getDataList()" v-model:page="paginationParams.pageNumber" v-model:limit="paginationParams.pageSize" :total="total">
    </BasePagination>
    <Import ref="importDialogRef" title="风险清单导入" :templateObj="templateObj" @submit="submitImport"></Import>
    <riskEntryDialog :parentInfo="parentInfo" :accidentOpts="accidentOpts" ref="riskEntryDialogRef" @refreshData="refreshData" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import Import from '@/components/biz/ImportDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { ref, inject, onMounted, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { RISK_LEVEL, getLevelInfo } from '../constants';
import riskEntryDialog from './components/riskEntryDialog.vue';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { identifyLibraryQueryPage, identifyLibraryDeleteBatch, identifyLibraryImportData } from '@/data/riskSource/index';
import { useTableColStore } from '@/store/tableColStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'RISK_LIB_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
let SORT = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};

const filterConfig = ref([
  {
    label: '风险等级',
    key: 'levelValues',
    type: 'checkbox',
    options: RISK_LEVEL,
  },
  {
    label: '可能导致的事故类型',
    key: 'accidentTypeValues',
    type: 'select',
    props: { placeholder: '请选择', multiple: true, filterable: true, clearable: true },
    options: computed(() => accidentOpts.value),
  },
]);
// 可能导致的事故类型
const accidentOpts = ref([]);
function getAccidentOpts() {
  managementList({
    managementDifferentiation: 'ACCIDENT_TYPE',
  }).then((res) => {
    accidentOpts.value = (res.data || []).map((item) => {
      return {
        label: item.managementTypeName,
        value: item.id,
      };
    });
  });
}

const emit = defineEmits(['refreshTree', 'resetTree']);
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
    const params = {
      ...searchParams.value,
      ...paginationParams.value,
      orgIds: orgList.value.map((item) => item.id),
      unitId: parentInfo.value?.id || null,
    };
    const { data } = await identifyLibraryQueryPage(params);
    tableList.value = data.data.rows;
    selectionList.value = [];
    total.value = data.data.total;
  });
};
// 刷新 列表、树
const refreshData = () => {
  getDataList();
  emit('refreshTree');
};

// 风险条目新增/编辑/详情
const riskEntryDialogRef = ref(null);
function showActionDialog(data, type) {
  riskEntryDialogRef.value.showDialog(data, type);
}
// 导入
const templateObj = ref({
  title: '风险清单导入模版.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8z8LbULjHLzAPPGgn6TTv8Ctrbq4mVbegdfjmjZP+YIYCIjNhzhGQnMF/UcPO6WDOpgK/KM4HAqwTth79OxGBgqeSzm8M7/BufarOOdmyvg0yttSPQ6AA9IFRs32wpYGJ29YJixK1ISdGe8ySD4nURkyx9aYfkJGrFLSafWO3VnzIL6CgWF+O6QHoxV/xOE1+g==',
});
const importDialogRef = ref();
const importDialogVisibleFunc = () => {
  importDialogRef.value.showDialog();
};
// 导入提交
const submitImport = (formData) => {
  identifyLibraryImportData(formData).then((res) => {
    if (res.data?.code == 200) {
      ElMessage.success(res.data?.data || '导入成功');
      emit('resetTree');
    } else {
      ElMessage.error(res.data?.msg || '导入失败');
    }
    console.log('identifyLibraryImportData res', res);
  });
};
const handleDelete = (row, type) => {
  let ids = [];
  if (type == '0') {
    ids = [row.id];
  } else {
    ids = selectionList.value.map((i) => i.id);
  }
  ElMessageBox.confirm('是否确认删除?', '提示', { type: 'warning' }).then(() => {
    wrapLoading(async () => {
      if (!ids.length) return;
      await identifyLibraryDeleteBatch(ids).then(() => {
        ElMessage.success('删除成功！');
        refreshData();
      });
    });
  });
};
const parentInfo = ref({});
// 初始化页面数据
function initPageData(data) {
  parentInfo.value = data || {};
  getDataList();
}
// 清空页面数据
function clearPageData() {
  parentInfo.value = {};
  tableList.value = [];
  selectionList.value = [];
  total.value = 0;
}
defineExpose({
  initPageData,
  clearPageData,
});
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getAccidentOpts();
});
</script>
<style scoped lang="scss"></style>
