<template>
  <div class="w-full h-full overflow-hidden flex flex-col mt-12px" style="position: relative">
    <!-- 动态辨识 -->
    <SearchForm ref="SearchFormRef" :formConfig="filterConfig" :custom-key="'likeName'" @search="handleSearch" placeholder="名称">
      <template #buttonGroup>
        <div class="flex">
          <el-button v-show="sectionInfo.isOwnSection" type="primary" v-permission="'system:dynamic:action'" @click="showActionDialog(null, 'add')"
            >新增风险</el-button
          >
          <WithPermission :menu-code="'system:dynamic:audit'">
            <InitiateApprovalButton
              type="primary"
              :disabled="!selectionList.length || selectionListOnfunc"
              :modelName="ApprovalFlowModuleEnum.DYNAMIC_RISK_IDENTIFICATION"
              :callback="callback"
              @submit-success="getDataList" />
          </WithPermission>
          <WithPermission :menu-code="'system:dynamic:audit'">
            <RevokeApprovalButton
              type="primary"
              :disabled="!selectionList.length || selectionListRevoke"
              :modelName="ApprovalFlowModuleEnum.DYNAMIC_RISK_IDENTIFICATION"
              :callback="callback"
              @submit-success="getDataList" />
          </WithPermission>
          <el-button
            class="batch-btn"
            v-show="sectionInfo.isOwnSection"
            type="primary"
            v-permission="'system:dynamic:import'"
            plain
            @click="importDialogVisibleFunc"
            >批量导入</el-button
          >
          <el-button
            class="batch-btn"
            type="primary"
            v-permission="'system:dynamic:export'"
            :disabled="!selectionList.length"
            plain
            @click="exportFn()"
            >台账导出</el-button
          >
          <el-button
            v-show="sectionInfo.isOwnSection"
            type="danger"
            v-permission="'system:dynamic:del'"
            :disabled="!selectionList.length"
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
      <el-table-column align="left" label="名称" column-key="name" :width="colWidths.name" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.name ? row.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="审核状态" prop="auditStatus" :width="colWidths.auditStatus" min-width="100">
        <template #default="{ row }">
          <DictTag effect="light" round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.reviewStatus ?? '-')" />
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" column-key="createBy" :width="colWidths.createBy" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建时间" prop="createTime" :width="colWidths.createTime" min-width="200" show-overflow-tooltip sortable>
        <template #default="{ row }">
          {{ row.createTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="修改记录" column-key="record" :width="colWidths.record" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button
              v-show="sectionInfo.isOwnSection"
              v-permission="'system:dynamic:action'"
              type="primary"
              link
              :disabled="['PASSED', 'IN_REVIEW'].includes(row.reviewStatus)"
              @click="showActionDialog(row, 'edit')">
              编辑
            </el-button>
            <el-button v-permission="'system:checkRecord:details'" type="primary" link @click="showActionDialog(row, 'detail')"> 详情 </el-button>
            <el-button
              :disabled="row.reviewStatus == 'IN_REVIEW'"
              v-permission="'system:dynamic:del'"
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
    <BasePagination
      @change="() => getDataList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <Import ref="importDialogRef" title="风险清单导入" :templateObj="templateObj" @submit="submitImport"></Import>
    <riskPage ref="riskPageRef" @refreshData="getDataList" />
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import Import from '@/components/biz/ImportDialog.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import riskPage from './components/riskDrawer.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions, globalAuditStatusOptions } from '@/enums/global';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { objectToTagsEnum, download } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import { ref, watch, inject, onMounted, computed, nextTick } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { getDynamicIdentificationService, deleteDynamicIdentificationService, importDynamicIdentificationService } from '@/data/riskSource/index';
import { useTableColStore } from '@/store/tableColStore';
let SORT = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'RISK_DYNAMIC_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const { options } = globalAuditStatusOptions;
const filterConfig = ref([
  { label: '名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '审核状态',
    key: 'reviewStatus',
    type: 'checkbox',
    options: options.filter((item) => !['ENABLE', 'DEACTIVATE', 'DRAFT'].includes(item?.value ?? '')),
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
  searchParams.value.orderByColumn = 'createTime';
  searchParams.value.isAsc = SORT[data.order];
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
    const { data } = await getDynamicIdentificationService({ ...searchParams.value, ...paginationParams.value });
    tableList.value = data.data?.rows || [];
    selectionList.value = [];
    total.value = data.data.total;
  });
};
const selectionListOnfunc = computed(() => {
  return selectionList.value.some((item) => ['PASSED', 'IN_REVIEW'].includes(item?.reviewStatus ?? ''));
  // return selectionList.value?.map((item) => item?.id ?? '').filter(Boolean);
});
const selectionListRevoke = computed(() => {
  return selectionList.value.some((item) => item?.reviewStatus !== 'IN_REVIEW');
});
const riskPageRef = ref(null);
// 动态辨识/新增/编辑/详情
const showRiskPage = ref(false);
function showActionDialog(data, type) {
  showRiskPage.value = true;
  nextTick(() => {
    riskPageRef.value.showDrawer(data, type);
  });
}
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
// 审核
const callback = () => {
  return selectionList.value?.map((item) => item?.id ?? '')?.filter(Boolean) ?? [];
};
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
  // let file = formData.get('file')
  importDynamicIdentificationService(formData).then((res) => {
    if (res.data.length > 0) {
      res.data.forEach((item) => {
        ElMessage.error(item);
      });
    } else {
      ElMessage.success(res?.data?.data || '导入成功');
    }
    getDataList();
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
      await deleteDynamicIdentificationService(ids).then(() => {
        ElMessage.success('删除成功！');
        getDataList();
      });
    });
  });
};
async function exportFn() {
  let ids = selectionList.value.map((i) => i.id);
  if (ids?.length) {
    await download('/identify/dynamic/export', { ids });
  }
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
<style scoped lang="scss"></style>
