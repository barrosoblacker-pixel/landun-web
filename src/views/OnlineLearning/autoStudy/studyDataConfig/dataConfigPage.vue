<template>
  <div class="data-config-page w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      title="资料配置"
      use-latest-style
      ref="SearchFormRef"
      :formConfig="filterConfig"
      :custom-key="'likeName'"
      @search="handleSearch"
      placeholder="课程名称">
      <template #buttonGroup>
        <div class="data-config-actions">
          <el-button
            class="batch-btn"
            v-show="sectionInfo.isOwnSection"
            :disabled="(selectionList.length || 0) == 0"
            v-permission="'system:dataConfigCancel'"
            type="primary"
            @click="cancelPublished"
            plain
            >撤销发布</el-button
          >
          <el-button
            v-permission="'system:dataConfigAction'"
            type="primary"
            @click="showDataNameDialog(null, 'add')"
            v-show="sectionInfo.isOwnSection"
            >新增</el-button
          >
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      row-key="id"
      class="w-full no-border-table"
      border>
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        v-if="getTitleType('projectName')"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName"
        min-width="200"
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
        min-width="180"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="课程名称" prop="typeName" :width="colWidths.typeName" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="总学时" prop="politicalStatus" :width="colWidths.politicalStatus" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.classHour ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="发布范围" prop="name" :width="colWidths.name" min-width="280" show-overflow-tooltip>
        <template #default="{ row }">
          {{ PUB_SCOPE_MAP[row.distributionScope] ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="发布状态" prop="code" :width="colWidths.code" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag v-if="row.status" effect="light" round :options="PUB_STATUS" :value="String(row.status ?? '-')" />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" prop="entryDate" :width="colWidths.entryDate" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createBy?.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建时间" prop="exitDate" :width="colWidths.exitDate" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="更新记录" prop="phone" :width="colWidths.phone" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
        </template>
      </el-table-column>

      <el-table-column label="操作" fixed="right" align="left" width="200" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button type="primary" link @click="showStudyPersonalDialog(row)"> 学习人数 </el-button>
            <el-button
              v-if="sectionInfo.isOwnSection && row.status != 'PUBLISHED'"
              v-permission="'system:dataConfigAction'"
              type="primary"
              link
              @click="showConfigDialog(row)">
              配置
            </el-button>
            <el-button v-if="row.status == 'PUBLISHED'" type="primary" link @click="showConfigDialog(row)"> 配置 </el-button>
            <el-button
              v-show="sectionInfo.isOwnSection"
              v-permission="'system:dataConfigAction'"
              type="primary"
              :disabled="row.status == 'PUBLISHED'"
              link
              @click="showDataNameDialog(row, 'edit')">
              编辑
            </el-button>
            <el-button
              v-show="sectionInfo.isOwnSection"
              :disabled="row.status == 'PUBLISHED'"
              v-permission="'system:dataConfigDel'"
              type="danger"
              link
              @click="delRow(row)">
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
    <!-- 资料配置名称 -->
    <dataNameDialog ref="dataNameDialogRef" @refreshData="getDataList" />
    <!-- 学习人数 -->
    <studyPersonal ref="studyPersonalRef" />
    <!-- 资料配置 -->
    <studyConfigDrawer @refreshData="getDataList" ref="studyConfigDrawerRef" />
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import studyPersonal from './studyPersonal.vue';
import dataNameDialog from './dataNameDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import DictTag from '@/components/base/DictTag.vue';
import { ref, watch, inject, onMounted, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { PUB_STATUS, PUB_SCOPE_MAP } from '../constants';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
import studyConfigDrawer from './studyConfigDrawer.vue';
import { getDataConfigListApi, deleteDataConfigApi, cancelDataConfigApi } from '@/data/onlineLearningApi/studyDataConfigApi';
// import { useUserStore } from '@/store/userStore';
// const userStore = useUserStore();
// const { userIdentity } = storeToRefs(userStore);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'DATA_CONFIG_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, _oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
// const manageUserDialogRef = ref(null);
const loading = ref(false);
const filterConfig = ref([
  { label: '课程名称', key: 'likeName', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '发布状态',
    key: 'status',
    type: 'checkbox',
    options: PUB_STATUS,
  },
]);
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
const handleSearch = (params) => {
  paginationParams.value.pageNumber = 1;
  searchParams.value = {
    ...params,
  };

  getDataList();
};
// 修改记录 查看
const recordDialogRef = ref(null);
const recordDialogVisible = ref(false);
const operateRecordsDialogOpen = (id, event) => {
  recordDialogRef.value?.handleViewRecord(id, event);
};
// 关闭修改记录弹窗
const closeRecordDialog = () => {
  recordDialogVisible.value = false;
};
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 资料列表
const getDataList = () => {
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  getDataConfigListApi({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res?.data?.rows || [];
      selectionList.value = [];
      total.value = res?.data?.total;
    })
    .finally(() => {
      loading.value = false;
    });
};
const dataNameDialogRef = ref(null);
// 新增/编辑资料名称
function showDataNameDialog(row, type) {
  dataNameDialogRef.value.showDialog(row, type);
}
// 学习人数
const studyPersonalRef = ref(null);
function showStudyPersonalDialog(row) {
  studyPersonalRef.value.showDrawer(row);
}
//撤销发布
function cancelPublished() {
  ElMessageBox.confirm('是否确认撤销发布的学习资料，已获得学时将同步扣除', '提示', { type: 'warning' }).then(async () => {
    let ids = selectionList.value.map((i) => i.id);
    await cancelDataConfigApi(ids).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
}
//删除
function delRow(row) {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await deleteDataConfigApi(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
}
//资料配置
const studyConfigDrawerRef = ref(null);
function showConfigDialog(row) {
  studyConfigDrawerRef.value.showDrawer(row);
}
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
<style scoped lang="scss">
.data-config-page {
  min-height: 0;
}

.data-config-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.data-config-page :deep(.el-table) {
  flex: 1;
  min-height: 0;
}

.data-config-page :deep(.el-table th.el-table__cell) {
  background-color: #f2f2f2;
  color: #303133;
  font-weight: 500;
}

:deep(.el-form-item__content) {
  width: 100% !important;
}
:deep(.upload-file) {
  width: 100%;
}
:deep(.el-upload) {
  width: 100%;
}
:deep(.el-upload) {
  width: 100%;
}
</style>
