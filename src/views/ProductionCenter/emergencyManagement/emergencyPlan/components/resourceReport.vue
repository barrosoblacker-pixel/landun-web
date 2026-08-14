<template>
  <!-- 调查报告 -->
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm :formConfig="[]" :customKey="'name'" @search="handleSearch" placeholder="报告名称">
      <template #buttonGroup>
        <div class="flex items-center gap-[8px]">
          <el-dropdown v-if="visibleButtonsCount === 2" trigger="click">
            <el-button type="primary">
              新增报告<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="goPlan('add')">在线编制</el-dropdown-item>
                <el-dropdown-item @click="handleImport">文件上传</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button v-else-if="visibleButtonsCount === 1 && hasCompetePermission" type="primary" @click="goPlan('add')"> 在线编制 </el-button>
          <el-button v-else-if="visibleButtonsCount === 1 && hasUploadPermission" type="primary" @click="handleImport"> 文件上传 </el-button>
          <el-button class="batch-btn" v-permission="'system:report:download'" type="primary" plain @click="downloadTemplate()">批量下载</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      :data="comprePlanTable"
      v-loading="loading"
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      style="flex: 1"
      @selection-change="planningSelectionChange"
      row-key="id"
      class="w-full no-border-table"
      border>
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName"
        min-width="180"
        show-overflow-tooltip
        v-if="getTitleType('projectName')" />
      <el-table-column
        align="left"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode"
        min-width="120"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')" />
      <el-table-column align="left" label="文件名称" prop="name" :width="colWidths.name" min-width="150" show-overflow-tooltip />
      <el-table-column align="left" label="编制人" column-key="compilePeople" :width="colWidths.compilePeople" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.compilePeople?.name ? scope.row.compilePeople?.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="最近更新时间"
        prop="updateTime"
        sortable="custom"
        :width="colWidths.updateTime"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.updateTime ? scope.row.updateTime : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" column-key="createBy" :width="colWidths.createBy" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">
          <div>{{ row.createBy?.name ?? '-' }}</div>
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建时间"
        prop="createTime"
        sortable="custom"
        :width="colWidths.createTime"
        min-width="150"
        show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="left" min-width="200" :resizable="false">
        <template #default="{ row }">
          <el-button
            v-if="!row.fileRecordNo || canManageReportFile(row)"
            v-permission="'system:report:action'"
            link
            type="primary"
            @click="goPlan('edit', '', row)"
            >编辑</el-button
          >
          <el-button
            v-permission="'system:report:action'"
            link
            type="primary"
            @click="compile(row, 'edit')"
            :disabled="row.fileRecordNo ? true : false"
            >编制</el-button
          >
          <el-button link type="primary" @click="reviewFile(row)">预览</el-button>
          <el-button v-permission="'system:report:del'" link el-button type="danger" @click="planningDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getTableList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <!-- 新增/编辑-上传文件-->
    <DefaultDialog v-if="dialogVisible" :title="planDialogType === 'add' ? '新增' : '编辑'" v-model="dialogVisible" width="400px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        label-position="top"
        @keyup.enter="handleSubmit"
        v-loading="dialogLoading">
        <el-form-item label="报告名称" prop="name" required>
          <el-input v-model="form.name" placeholder="请输名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCancel">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="dialogLoading">保存</el-button>
        </span>
      </template>
    </DefaultDialog>
    <ImportDialog name-label="文件名称" ref="ImportDialogRef" @refreshData="getTableList" :customModule="'RESOURSEREPORT'" />
  </div>
</template>

<script setup>
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ArrowDown } from '@element-plus/icons-vue';
import { defile } from '@/utils/jsencrypt';
import { getCurOrgAndProjectId } from '@/utils/section';
import { getTitleType } from '@/utils/titleTypeShow';
import { download, pdfViewByType } from '@/utils/utils';
import BasePagination from '@/components/base/BasePagination.vue';
import { ref, onMounted, watch, computed } from 'vue';
import { useSectionStore } from '@/store/sectionStore';
import { usePermissionStore } from '@/store/permissionStore';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import ImportDialog from './componentsDialog/importDialog.vue';
import { getEmergencylist, addEmergencylist, editEmergencylist, delEmergency } from '@/data/emergencyPlan/emergencyPlan';
import { ElMessage } from 'element-plus';
import { emergencyEnum } from '../utils/emergencyEnum';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useTableColStore } from '@/store/tableColStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const { permissions } = storeToRefs(usePermissionStore());
const TABLE_CONFIG_CODE = 'EMG_RES_RPT_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const hasCompetePermission = computed(() => permissions.value?.includes('system:report:action'));
const hasUploadPermission = computed(
  () => !!permissions.value?.includes('system:report:action') && (getCurOrgAndProjectId(2)?.isOwnSection ?? false)
);
const canManageReportFile = (row) => !!permissions.value?.includes('system:report:action') && (getCurOrgAndProjectId(2, row)?.isOwnSection ?? false);
const visibleButtonsCount = computed(() => {
  let count = 0;
  if (hasCompetePermission.value) count++;
  if (hasUploadPermission.value) count++;
  return count;
});
const loading = ref(false);
const dialogVisible = ref(false);
const paginationParams = ref({ pageNumber: 1 });
const defaultParams = ref({
  orgIds: orgList.value.map((item) => item.id).length > 0 ? orgList.value.map((item) => item.id) : orgId ? [orgId] : [], // 组织机构ID数组
  orgId: orgId, // 组织机构ID
  projectId: projectId, // 项目ID
  emergencyPlanType: emergencyEnum.RESOURCE_REPORT, // RESOURCE_REPORT
});
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
const total = ref(0);
const comprePlanTable = ref([]);

const handleSearch = (params) => {
  defaultParams.value = {
    ...defaultParams.value,
    ...params,
  };
  getTableList();
};
// 查询列表
const getTableList = async () => {
  try {
    const params = {
      ...paginationParams.value,
      ...defaultParams.value,
    };
    loading.value = true;
    const res = await getEmergencylist(params);
    if (res.code === 200) {
      comprePlanTable.value = res.data.rows;
      total.value = res.data.total;
    }
  } catch (error) {
    console.log(error, '查询列表错误');
  } finally {
    loading.value = false;
  }
};

const sortChange = (data) => {
  if (!data.order) {
    return;
  }
  defaultParams.value.sort = SORT_MAP[data.order];
  getTableList();
};

// 删除操作
const planningDelete = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delEmergency([row.id]).then(() => {
      loading.value = true;
      ElMessage.success('删除成功');
      getTableList();
    });
  });
};
const planDialogType = ref('add');
const goPlan = (type, tabType, row) => {
  if (type === 'add') {
    resetForm();
    planDialogType.value = 'add';
    dialogVisible.value = true;
  } else if (type === 'edit' && row.fileRecordNo) {
    if (!canManageReportFile(row)) return;

    planDialogType.value = 'edit';
    ImportDialogRef.value.showDialog('edit', emergencyEnum.RESOURCE_REPORT, row, true);
  } else if (type === 'edit' && !row.fileRecordNo) {
    planDialogType.value = 'edit';
    dialogVisible.value = true;
    form.value = { ...row };
  }
};

// 编制
const compile = (row, type) => {
  let path = '/planPreparation';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  // 携带窗口参数
  url.searchParams.append('fromPath', '/production/emergencyManagement/emergencyPlan');
  url.searchParams.append('configType', 'emergencyPlan');
  url.searchParams.append('id', row.id);
  url.searchParams.append('emergencyPlanType', row.emergencyPlanType);
  url.searchParams.append('model', type);
  url.searchParams.append('name', row?.name);
  url.searchParams.append('officeModule', 'RESOURSEREPORT');
  if (row.compileRecordNo) {
    url.searchParams.append('compileRecordNo', row.compileRecordNo);
    // console.log(JSON.stringify(row.compileFiles[0]), 'row.compileFiles');
    url.searchParams.append('compileFiles', JSON.stringify(row.compileFiles[0]));
  }
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'PLAN_PREPARATION');
};

const selectionList = ref([]);
const planningSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 批量下载
const downloadTemplate = async () => {
  if (selectionList.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行下载');
    return;
  }
  const ids = selectionList.value.map((item) => item.id);
  const params = {
    ...paginationParams.value,
    ...defaultParams.value,
    ids: ids,
  };

  await download('/emergency/management/download', params);
};

const handleCancel = () => {
  dialogVisible.value = false;
};

// add dialog
const dialogLoading = ref(false);
const form = ref({
  name: '',
});
// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
    { min: 1, max: 50, message: '长度在2到50个字符', trigger: 'blur' },
  ],
};
const formRef = ref();
const resetForm = () => {
  form.value = {
    name: '',
  };
  formRef.value?.resetFields();
};
const handleSubmit = async () => {
  try {
    dialogLoading.value = true;
    await formRef.value.validate();
    const params = {
      name: form.value.name,
      ...defaultParams.value,
      emergencyPlanType: emergencyEnum.RESOURCE_REPORT,
    };
    if (planDialogType.value === 'edit') {
      params.id = form.value.id;
    }
    const res = planDialogType.value === 'add' ? await addEmergencylist(params) : await editEmergencylist(params);
    if (res.code === 200) {
      ElMessage.success('操作成功');
      getTableList();
      dialogVisible.value = false;
    }
  } finally {
    dialogLoading.value = false;
  }
};

// 上传文件
const ImportDialogRef = ref(null);
const handleImport = () => {
  if (!hasUploadPermission.value) return;

  ImportDialogRef.value.showDialog('add', emergencyEnum.RESOURCE_REPORT, '', true);
};

// 预览 如果文件上传的数据预览pdf 否则预览编制
const reviewFile = (row) => {
  if (row.fileRecordNo) {
    handlePreview(row.files?.[0]?.filePath);
  } else {
    compile(row, 'view');
  }
};

const handlePreview = (url) => {
  if ((defile(url).match(/\.([^.]*)$/)?.[1] || '') === 'pdf') {
    pdfViewByType({ file: defile(url), page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(defile(url).match(/\.([^.]*)$/)?.[1] || '')) {
    updateUrlList([defile(url)]);
    updateIsShowViewer(true);
  } else ElMessage.warning('暂不支持预览');
};

watch(
  () => orgList.value,
  () => {
    defaultParams.value.orgIds = orgList.value.map((item) => item.id);
    getTableList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getTableList();
});
</script>
