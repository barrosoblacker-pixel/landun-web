<template>
  <!-- 劳保用品统计 -->
  <div class="labour-protection-card w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      title="劳保用品统计"
      class="labour-protection-search"
      :form-config="[]"
      :custom-key="'ppeName'"
      placeholder="劳保用品名称"
      @search="handleSearch">
      <template #buttonGroup>
        <div class="flex items-center gap-2px">
          <el-button v-permission="'systemCenter:mmmgmt:add'" @click="handleAdd(null)" type="primary">新增劳保用品</el-button>
          <el-button class="batch-btn" v-permission="'systemCenter:mmmgmt:export'" @click="handleExport" type="primary" plain>台账导出</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      class="labour-protection-table flex-1 no-border-table"
      :data="tableData"
      v-loading="loading"
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      border>
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        v-if="getTitleType('projectName')"
        min-width="150"
        :width="colWidths.projectName"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        v-if="getTitleType('bidSectionName')"
        min-width="120"
        :width="colWidths.orgCode"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="劳保用品名称"
        align="left"
        key="ppeName"
        prop="ppeName"
        min-width="180"
        :width="colWidths.ppeName"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.ppeName ? scope.row.ppeName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="采购数量"
        key="ppeTotalNumber"
        prop="ppeTotalNumber"
        align="left"
        min-width="100"
        :width="colWidths.ppeTotalNumber"
        show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.ppeTotalNumber ? row.ppeTotalNumber : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="使用数量"
        align="left"
        key="ppeUseNumber"
        prop="ppeUseNumber"
        min-width="100"
        :width="colWidths.ppeUseNumber"
        show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.ppeUseNumber ? row.ppeUseNumber : '-' }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="验收记录" align="left" key="checkNumber" prop="checkNumber" min-width="80" show-overflow-tooltip>
        <template #default="scope">
          <el-button v-permission="'systemCenter:mmmgmt:viewRecords'" link type="primary" @click="openDrawer(scope.row)">{{
            scope.row.checkNumber ? scope.row.checkNumber : 0
          }}</el-button>
        </template>
      </el-table-column> -->
      <el-table-column label="创建人" align="left" key="createBy" prop="createBy" min-width="120" :width="colWidths.createBy" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.createBy ? row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime"
        sortable="custom"
        min-width="150"
        :width="colWidths.createTime"
        show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleAdd(row.id)" v-permission="'systemCenter:mmmgmt:edit'">编辑</el-button>
          <el-button link type="primary" @click="handleDetails(row)" v-permission="'systemCenter:mmmgmt:details'">详情</el-button>
          <el-button link @click="handleDelete(row.id)" type="danger" v-permission="'systemCenter:mmmgmt:delete'">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增、编辑、详情 -->
    <DefaultDialog
      destroy-on-close
      :show-close="true"
      :title="dialogObj.title"
      v-model="dialogObj.visible"
      @close="closeDialog"
      :width="dialogObj.type === 'details' ? '45%' : '35%'"
      style="min-height: 45%">
      <div v-loading="addLoading">
        <template v-if="dialogObj.type === 'add'">
          <el-form ref="formRef" :model="form" label-position="top">
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="劳保用品名称" prop="ppeName" :rules="[{ required: true, message: '请输入' }]">
                  <el-input maxlength="50" show-word-limit clearable v-model="form.ppeName" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="计量单位" prop="unit" :rules="[{ required: true, message: '请输入' }]">
                  <el-input maxlength="10" show-word-limit clearable v-model="form.unit" placeholder="例：顶、件、把..." />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </template>
        <template v-else>
          <div class="details-box">
            <!-- <el-row class="pb-6">
            <el-col :span="12" v-if="getTitleType('projectName')">项目名称：{{ form.projectName ? form.projectName : '-' }}</el-col>
            <el-col :span="12" v-if="getTitleType('bidSectionName')">标段号：{{ form.orgCode ? form.orgCode : '-' }}</el-col>
          </el-row> -->
            <el-row class="pb-2">
              <el-col :span="8">劳保用品名称：{{ form.ppeName }}</el-col>
              <el-col :span="8">单位：{{ form.unit }}</el-col>
              <el-col :span="8">采购数量：{{ form.ppeTotalNumber ? form.ppeTotalNumber : '-' }}</el-col>
            </el-row>
            <el-row>
              <el-col :span="8">剩余数量：{{ form.ppeUseNumber ? form.ppeUseNumber : '-' }}</el-col>
              <el-col :span="8">创建人：{{ form.createBy ? form.createBy.name : '-' }}</el-col>
              <el-col :span="8">创建时间：{{ form.createTime }}</el-col>
            </el-row>
          </div>
          <div v-if="form.bscPpeContentCheckVos?.length > 0" class="pt-3">
            <div>验收记录</div>
            <div class="details-box my-3" v-for="item in form.bscPpeContentCheckVos" :key="item.id">
              <el-row class="pb-2">
                <el-col :span="8">采购批次：{{ item.procurementBatch ? item.procurementBatch : '-' }}</el-col>
                <el-col :span="8">采购日期：{{ item.checkDate ? item.checkDate : '-' }}</el-col>
                <el-col :span="8">采购数量：{{ item.ppeNumber ?? '-' }}</el-col>
              </el-row>
              <el-row>
                <el-col :span="8">剩余数量：{{ item.procurementBatchUseNumber ? item.procurementBatchUseNumber : '-' }}</el-col>
                <el-col :span="8">生产厂家：{{ item.manufacturer ? item.manufacturer : '-' }}</el-col>
                <el-col :span="8">验收人：{{ item.checkPeople?.length > 0 ? item.checkPeople.map((item) => item.name).join(',') : '-' }}</el-col>
              </el-row>
            </div>
          </div>
        </template>
      </div>
      <template #footer v-if="dialogObj.type === 'add'">
        <div class="dialog-footer flex justify-center">
          <el-button @click="resetForm">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>

    <BasePagination
      class="labour-protection-pagination flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
    <!-- <AcceptanceRecords :userIdentity="userIdentity" ref="acceptanceRecordsRef" @closeDrawer="closeDrawer" /> -->
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { getTitleType } from '@/utils/titleTypeShow';
import { ElMessage, ElMessageBox } from 'element-plus';
import BasePagination from '@/components/base/BasePagination.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import {
  getLabourProtectionApplianceList,
  addLabourProtectionAppliance,
  editLabourProtectionAppliance,
  detailLabourProtectionAppliance,
  deleteLabourProtectionAppliance,
  getListDetails,
} from '@/data/labourProtectionAppliance/labourProtectionAppliance';
// import AcceptanceRecords from './component/AcceptanceRecords.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'LPA_STAT_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

// const selectedRecord = ref(null);
const initState = {
  ppeName: '',
  unit: '',
  normalInput: '',
};

const searchData = ref({
  sort: 'DESC',
});

const totals = ref(0);
const paginationParams = ref({ pageNumber: 1 });
const handleExport = () => {
  ElMessage.warning('功能开发中');
};
const form = ref({ ...initState });
const dialogObj = reactive({
  visible: false,
  title: '',
  type: '',
});
const tableData = ref([]);
const formRef = ref();

// 删除
const handleDelete = async (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteLabourProtectionAppliance([id]);
    ElMessage({
      message: '删除成功',
      type: 'success',
    });
    getList();
  });
};

const closeDialog = () => {
  resetForm();
};

const handleSearch = (params) => {
  searchData.value.ppeName = params?.ppeName;
  getList();
};

const handleDetails = async (row) => {
  dialogObj.title = '详情';
  dialogObj.visible = true;
  dialogObj.type = 'details';
  updateTrrLoading(async () => {
    const res = await getListDetails({ id: row.id });
    if (res.code === 200) {
      Object.assign(form.value, res.data);
    }
  });
};

const handleAdd = (id) => {
  dialogObj.title = id ? '编辑' : '新增劳保用品';
  resetForm();
  dialogObj.type = 'add';
  dialogObj.visible = true;
  if (id) {
    updateTrrLoading(async () => {
      const { data } = await detailLabourProtectionAppliance(id);
      Object.assign(form.value, data);
    });
  }
};
const dialogClose = () => {
  resetForm();
};
const resetForm = () => {
  dialogObj.visible = false;
  dialogObj.type = '';
  form.value = { ...initState };
  if (!formRef.value) return;
  formRef.value.resetFields();
};

const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      form.value.projectId = projectId;
      form.value.orgId = orgId;
      updateTrrLoading(async () => {
        const isEdit = Boolean(form.value.id);
        let res;
        if (isEdit) {
          res = await editLabourProtectionAppliance({ ...form.value, ...paginationParams.value });
        } else {
          res = await addLabourProtectionAppliance({ ...form.value, ...paginationParams.value });
        }
        if (res?.code !== 200) return;
        ElMessage.success(isEdit ? '编辑成功' : '新增成功');
        dialogClose();
        getList();
      });
    }
  });
};

function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

const getList = () => {
  const orgIds = orgList.value.map((item) => item.id);
  let obj = {
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    orgIds: orgIds,
    orgId: orgId,
    projectId: projectId,
    ...searchData.value,
  };
  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getLabourProtectionApplianceList(obj);
    tableData.value = rows;
    totals.value = total;
  });
};
watch(
  () => orgList.value,
  () => {
    getList();
  },
  { deep: true }
);

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});
</script>
<style scoped lang="scss">
.labour-protection-card {
  min-height: 0;
  padding: 16px 0 0;
  background: #fff;
  border-radius: 12px 12px 0 0;
}

.labour-protection-search {
  flex: 0 0 auto;
}

.labour-protection-table {
  min-height: 0;

  :deep(.el-table__inner-wrapper::before) {
    display: none;
  }
}

.labour-protection-pagination {
  flex: 0 0 72px;

  :deep(.pagination-container) {
    padding: 20px 0;
  }
}

:deep(.labour-protection-search .search-hover-container) {
  height: 32px;
}

:deep(.labour-protection-search .batch-btn) {
  height: 32px;
  border-radius: 4px !important;
}

:deep(.el-input-number .el-input__inner) {
  text-align: left !important;
}

.details-box {
  /* margin: 10px 0; */
  padding: 15px;
  border-radius: 10px;
  background-color: #f8f9fa;
}
</style>
