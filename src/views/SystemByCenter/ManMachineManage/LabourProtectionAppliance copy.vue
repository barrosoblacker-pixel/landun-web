<template>
  <!-- 劳保用品验收 -->
  <div class="w-full h-full overflow-hidden flex flex-col">
    <div class="flex justify-between pb-6">
      <div>
        <el-button v-permission="'systemCenter:mmmgmt:add'" @click="handleAdd(null)" type="primary" plain>新增劳保用品</el-button>
        <el-button v-permission="'systemCenter:mmmgmt:export'" @click="handleExport" type="primary" plain>台账导出</el-button>
      </div>
      <inputSearch hintText="劳保用品名称" class="search-input" input-width="300px" @search-change="supervisionTreeFunc"></inputSearch>
    </div>
    <el-table
      class="flex-1"
      :data="tableData"
      v-loading="loading"
      @sort-change="sortChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" fixed />
      <el-table-column
        label="项目名称"
        align="center"
        key="projectName"
        prop="projectName"
        v-if="getTitleType('projectName')"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="center"
        key="orgCode"
        prop="orgCode"
        v-if="getTitleType('bidSectionName')"
        min-width="120"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="劳保用品名称" align="center" key="ppeName" prop="ppeName" min-width="180" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.ppeName ? scope.row.ppeName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="进场数量" key="ppeTotalNumber" prop="ppeTotalNumber" align="center" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.ppeTotalNumber ? row.ppeTotalNumber : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="使用数量" align="center" key="ppeUseNumber" prop="ppeUseNumber" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.ppeUseNumber ? row.ppeUseNumber : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="验收记录" align="center" key="checkNumber" prop="checkNumber" min-width="80" show-overflow-tooltip>
        <template #default="scope">
          <el-button v-permission="'systemCenter:mmmgmt:viewRecords'" link type="primary" @click="openDrawer(scope.row)">{{
            scope.row.checkNumber ? scope.row.checkNumber : 0
          }}</el-button>
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="center" key="createBy" prop="createBy" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.createBy ? row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" key="createTime" prop="createTime" sortable="custom" min-width="150" show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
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
      width="30%"
      style="min-height: 45%">
      <div v-loading="addLoading">
        <template v-if="dialogObj.type === 'add'">
          <el-form ref="formRef" :model="form" label-position="top">
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="名称" prop="ppeName" :rules="[{ required: true, message: '请输入' }]">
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
          <el-row class="pb-6">
            <el-col :span="12">项目名称：{{ form.projectName ? form.projectName : '-' }}</el-col>
            <el-col :span="12">标段号：{{ form.orgCode ? form.orgCode : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">名称：{{ form.ppeName }}</el-col>
            <el-col :span="12">单位：{{ form.unit }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">进场数量：{{ form.ppeTotalNumber ? form.ppeTotalNumber : '-' }}</el-col>
            <el-col :span="12">使用数量：{{ form.ppeUseNumber ? form.ppeUseNumber : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">创建人：{{ form.createBy ? form.createBy.name : '-' }}</el-col>
            <el-col :span="12">创建时间：{{ form.createTime }}</el-col>
          </el-row>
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
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
    <AcceptanceRecords :userIdentity="userIdentity" ref="acceptanceRecordsRef" @closeDrawer="closeDrawer" />
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { getTitleType } from '@/utils/titleTypeShow';
import { ElMessage, ElMessageBox } from 'element-plus';
import BasePagination from '@/components/base/BasePagination.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import inputSearch from '@/components/biz/inputSearch.vue';
import {
  getLabourProtectionApplianceList,
  addLabourProtectionAppliance,
  editLabourProtectionAppliance,
  detailLabourProtectionAppliance,
  deleteLabourProtectionAppliance,
} from '@/data/labourProtectionAppliance/labourProtectionAppliance';
import AcceptanceRecords from './component/AcceptanceRecords.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const selectedRecord = ref(null);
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
const acceptanceRecordsRef = ref(null);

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

const supervisionTreeFunc = (val) => {
  searchData.value.ppeName = val;
  getList();
};

// const handlePageChange = (page) => {
//   console.log(page);
//   // this.currentPage = page;
//   // this.fetchData(page, this.sortField, this.sortOrder);
// };

const openDrawer = async (row) => {
  if (acceptanceRecordsRef.value) {
    acceptanceRecordsRef.value.openDrawer(row);
    selectedRecord.value = row;
  }
};

const closeDrawer = () => {
  getList();
};

const handleDetails = async (row) => {
  dialogObj.title = '详情';
  dialogObj.visible = true;
  dialogObj.type = 'details';
  updateTrrLoading(async () => {
    Object.assign(form.value, row);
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
        if (form.value.id) {
          await editLabourProtectionAppliance({ ...form.value, ...paginationParams.value }).finally(() => ElMessage.success('编辑成功'));
        } else {
          await addLabourProtectionAppliance({ ...form.value, ...paginationParams.value }).finally(() => ElMessage.success('新增成功'));
        }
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

onMounted(() => {
  getList();
});
</script>
<style scoped>
.container {
  display: flex;
}
/* .el-aside {
  padding: 20px;
}
.el-header {
  line-height: 60px;
} */
:deep(.el-input-number .el-input__inner) {
  text-align: left !important;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
</style>
