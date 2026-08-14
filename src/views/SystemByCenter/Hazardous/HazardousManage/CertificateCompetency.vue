<template>
  <div class="flex flex-col h-full w-full content-card">
    <!-- 附件 -->
    <!-- :formConfig="formConfig" -->
    <SearchForm title="附件" :formConfig="[]" :customKey="'coaName'" placeholder="文件名称" @search="handleSearch" @reset="handleReset">
      <template #buttonGroup>
        <WithPermission :menu-code="'systemCenter:chemicalCoa:download'">
          <el-button class="batch-btn" type="primary" :disabled="isDownloadDisabled" plain @click="handleDownload">批量下载</el-button>
        </WithPermission>
        <WithPermission :menu-code="'systemCenter:chemicalCoa:fileUpload'">
          <el-button @click="fileUpload('add', null)" type="primary">文件上传</el-button>
        </WithPermission>
      </template>
    </SearchForm>

    <el-table
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      border
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      :data="tableData"
      v-loading="loading"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        v-if="getTitleType('projectName')"
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        :width="colWidths.projectName"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        v-if="getTitleType('bidSectionName')"
        :width="colWidths.orgCode"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="文件名称" align="left" key="coaName" prop="coaName" :width="colWidths.coaName" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <el-text type="primary" class="cursor-pointer" @click="attachmentPreview(scope.row)">{{
            scope.row.coaName ? scope.row.coaName : '-'
          }}</el-text>
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="left" key="createBy" prop="createBy" :width="colWidths.createBy" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.createBy ? row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        sortable="custom"
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime"
        :width="colWidths.createTime"
        min-width="150"
        show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'systemCenter:chemicalCoa:edit'">
            <el-button link type="primary" @click="fileUpload('edit', row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'systemCenter:chemicalCoa:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'systemCenter:chemicalCoa:del'">
            <el-button link @click="handleDelete(row.id)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <!-- 编辑/新增 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="dialogObj.title"
      @close="dialogClose"
      v-model="dialogObj.dialogVisible"
      width="40%"
      class="min-h-3/6">
      <div v-loading="addLoading" class="mb-20">
        <el-form ref="formRef" :model="form" label-position="top" :rules="rules">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="文件名称" prop="coaName">
                <el-input maxlength="50" clearable v-model="form.coaName" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="附件 " prop="fileIds" class="w-full"
                ><span class="absolute left-12" style="top: -35px; color: #999999; font-size: 12px">仅支持上传pdf格式</span>
                <FileUpload
                  :customModule="'HAZARDOUSTALLY'"
                  v-model="fileList"
                  :showUploadBtn="fileList?.length < 1"
                  :limit="1"
                  :showDownload="false"
                  :org-id="''"
                  :project-id="''"
                  :link="true"
                  :file-type="['pdf']"
                  @on-success="handleUploadSuccess">
                  <template #default>
                    <div class="h-16 flex flex-col justify-center items-center px-0 py-2.5 rounded-md fileupload">
                      <el-icon color="#dce3ec" size="30" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff" class="text-sm">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogObj.dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="'详情'"
      v-model="dialogDetails.dialogVisible"
      width="40%"
      class="min-h-3/6"
      @close="dialogClose">
      <div v-loading="addLoading" class="px-4">
        <div class="details-box">
          <el-row class="pb-3">
            <el-col :span="12">项目名称：{{ form.projectName ? form.projectName : '-' }}</el-col>
            <el-col :span="12">标段号：{{ form.orgCode ? form.orgCode : '-' }}</el-col>
          </el-row>
          <el-row class="pb-3">
            <el-col :span="12">文件名称：{{ form.coaName ? form.coaName : '-' }}</el-col>
            <el-col :span="12">提交人：{{ form.createBy ? form.createBy.name : '-' }}</el-col>
          </el-row>
          <el-row class="pb-3">
            <el-col :span="12">提交时间：{{ form.createTime }}</el-col>
          </el-row>
          <el-row class="pb-3">
            <el-col :span="24">附件：</el-col>
          </el-row>
          <el-col :span="24">
            <el-scrollbar max-height="260px">
              <FileUpload
                :customModule="'TESTREPORT:UPLOAD'"
                v-model="fileList"
                :limit="1"
                :showDel="false"
                :org-id="''"
                :project-id="''"
                :link="true"
                :file-type="['pdf']"
                @on-success="handleUploadSuccess">
                <template #default>
                  <div class="h-16 flex flex-col justify-center items-center px-0 py-2.5 rounded-md fileupload">
                    <el-icon color="#dce3ec" size="30" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff" class="text-sm">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-scrollbar>
          </el-col>
          <el-row> </el-row>
        </div>
      </div>
    </DefaultDialog>

    <BasePagination
      class="flex justify-end mt-4"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { defile } from '@/utils/jsencrypt';
import { pdfViewByType, downloadFileByName } from '@/utils/utils';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { UploadFilled } from '@element-plus/icons-vue';
import BasePagination from '@/components/base/BasePagination.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { getChemicalCoa, addChemicalCoa, deleteChemicalCoa, editChemicalCoa } from '@/data/hazardous/certificateCompetency/certificateCompetency';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const TABLE_CONFIG_CODE = 'HAZARD_FILE_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const rules = reactive({
  coaName: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
  fileIds: [{ required: true, message: '请上传附件', trigger: 'blur' }],
});
const selectionIds = ref([]);
const fileList = ref([]);
const paginationParams = ref({ pageNumber: 1 });
const formRef = ref();
const totals = ref(0);
const tableData = ref([]);
const searchData = ref({
  sort: 'DESC',
});
const dialogDetails = reactive({
  dialogVisible: false,
});
const dialogObj = reactive({
  title: '',
  dialogVisible: false,
});

// const formConfig = ref([{ label: '关键字', key: 'coaName', type: 'input', props: { placeholder: '请输入文件名称' } }]);

const initState = {
  orgId: '',
  coaName: '',
  type: '1',
  fileIds: [],
};
const form = ref({ ...initState });
const isDownloadDisabled = computed(() => {
  return selectionIds.value.length !== 1;
});
const getOrgIds = () => (orgList.value?.length ? orgList.value.map((item) => item.id).filter(Boolean) : undefined);
const getFiles = (row) => (Array.isArray(row?.files) ? row.files : []);

function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

const handleSearch = (params) => {
  searchData.value = {
    ...searchData.value,
    ...params,
  };
  paginationParams.value.pageNumber = 1;
  getList();
};

const handleReset = () => {
  searchData.value = {
    sort: 'DESC',
  };
  paginationParams.value.pageNumber = 1;
  getList();
};

const attachmentPreview = (scope) => {
  const [file] = getFiles(scope);
  if (!file?.filePath) {
    ElMessage.warning('暂无可预览附件');
    return;
  }
  pdfViewByType({ file: defile(file.filePath), page: 1 });
};

// 新增、编辑
const fileUpload = (type, row) => {
  const titleMap = {
    add: '文件上传',
    edit: '编辑',
  };

  dialogObj.title = titleMap[type] || '';
  resetForm(true);
  dialogObj.dialogVisible = true;
  resetForm(false);
  if (row) {
    const files = getFiles(row);
    fileList.value = [...files];
    form.value.fileIds = files.map((file) => file.id).filter(Boolean);
    Object.assign(form.value, row);
  }
};

const handleDetails = (row) => {
  resetForm();
  dialogDetails.dialogVisible = true;
  const files = getFiles(row);
  fileList.value = files;
  const ids = files.map((file) => file.id).filter(Boolean);
  Object.assign(form.value, row);
  form.value.fileIds = ids;
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteChemicalCoa([id]);
    getList();
  });
};
const handleSelectionChange = (row) => {
  selectionIds.value = row;
  if (selectionIds.value.length > 1) {
    selectionIds.value = [];
    ElMessage.warning('最多只能选择一条数据进行下载');
  }
};
const handleDownload = async () => {
  const [row] = selectionIds.value;
  const [file] = getFiles(row);
  if (file?.filePath && file?.fileName) {
    downloadFileByName(file.filePath, file.fileName);
    return;
  }
  ElMessage.warning('暂无可下载附件');
};
const handleUploadSuccess = async (file) => {
  fileList.value = [file];
  const idArr = (fileList.value || []).map((item) => item.id);
  form.value.fileIds = idArr;
};

const dialogClose = () => {
  dialogObj.dialogVisible = false;
  resetForm(true);
};

const resetForm = (resetFiles = true) => {
  if (resetFiles) {
    fileList.value = [];
    form.value = { ...initState };
    if (!formRef.value) return;
    formRef.value.resetFields();
  }
};

const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        if (form.value.id) {
          const obj = {
            ...form.value,
            files: undefined,
          };
          await editChemicalCoa(obj);
        } else {
          form.value.orgId = orgId;
          form.value.projectId = projectId;
          await addChemicalCoa({ ...form.value });
        }
        getList();
        dialogClose();
      });
    }
  });
};

const getList = () => {
  const obj = {
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    orgId: orgId || '',
    projectId: projectId || '',
    // 标段列表异步初始化时可能为空，查询参数需要兜底避免页面首次挂载报错。
    orgIds: getOrgIds(),
    ...searchData.value,
  };
  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getChemicalCoa(obj);
    tableData.value = rows;
    totals.value = total;
  });
};
watch(
  () => orgList.value,
  (val) => {
    console.log(val);
    if (val && val.length > 0) {
      const firstItem = val[0];
      form.value.orgId = firstItem.id;
      form.value.projectId = firstItem.projectId;
    }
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
.content-card {
  min-height: 0;
  // padding: 18px 18px 0;
  background: #fff;
  border-radius: 12px 12px 0 0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

:deep(.search-input) {
  .el-input__wrapper {
    border-radius: 20px !important;
  }
}
:deep(.upload-file) {
  width: 100% !important;
  background-color: #fafbfb;
}
:deep(.el-upload) {
  display: flex;
  justify-content: center;
}

.auditBox {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 20px;
  width: 65px;
}
</style>
