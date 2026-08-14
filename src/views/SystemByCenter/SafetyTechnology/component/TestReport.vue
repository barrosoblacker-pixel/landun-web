<template>
  <div class="flex flex-col h-full w-full pt-4">
    <!-- 防雷检测报告 -->
    <SearchForm title="防雷检测报告" :form-config="formConfig" @search="handleQuery" placeholder="文件名称" :customKey="'fileName'">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'system:testReport:upload'">
            <el-button @click="fileUpload('add', null)" type="primary">文件上传</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:testReport:batchDownload'">
            <el-button type="primary" plain @click="handleDownload" class="batch-btn">批量下载</el-button>
          </WithPermission>
        </div>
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
      @selection-change="handleSelectionChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        v-if="getTitleType('projectName')"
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
        min-width="120"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="文件名称" align="left" key="fileName" prop="fileName" :width="colWidths.fileName" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <el-text type="primary" class="cursor-pointer" @click="attachmentPreview(scope.row)">{{
            scope.row.fileName ? scope.row.fileName : '-'
          }}</el-text>
        </template>
      </el-table-column>
      <el-table-column label="提交人" align="left" key="createBy" prop="createBy" :width="colWidths.createBy" min-width="120">
        <template #default="{ row }">
          <span>{{ row.createBy ? row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        sortable="custom"
        label="提交时间"
        align="left"
        key="createTime"
        prop="createTime"
        :width="colWidths.createTime"
        min-width="150" />
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:testReport:edit'">
            <el-button link type="primary" @click="fileUpload('edit', row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:testReport:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:testReport:delete'">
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
      width="35%"
      class="min-h-48">
      <div v-loading="addLoading" class="mb-20">
        <el-form ref="formRef" :model="form" label-position="top" :rules="rules">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="文件名称" prop="fileName">
                <el-input maxlength="50" clearable v-model="form.fileName" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="附件 " prop="fileIds" class="w-full"
                ><span class="absolute left-12" style="top: -36px; color: #999999; font-size: 12px">仅支持上传pdf格式</span>
                <FileUpload
                  :customModule="'TESTREPORT_UPLOAD'"
                  ref="FileUploadVo"
                  :model-value="fileList"
                  @update:model-value="fileList = $event"
                  :show-download="false"
                  :limit="1"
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
    <DefaultDialog destroy-on-close :lock-scroll="false" :title="'详情'" v-model="dialogDetails.dialogVisible" width="40%" class="min-h-2/4">
      <div v-loading="addLoading" class="px-4">
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12">项目名称：{{ form.projectName ? form.projectName : '-' }}</el-col>
            <el-col :span="12">标段号：{{ form.orgCode ? form.orgCode : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">文件名称：{{ form.fileName ? form.fileName : '-' }}</el-col>
            <el-col :span="12">提交人：{{ form.createBy ? form.createBy.name : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">提交时间：{{ form.createTime }}</el-col>
          </el-row>
          <el-row class="pb-3">
            <el-col :span="24">
              <div class="pb-3">附件：</div>
              <FileUpload
                :customModule="'TESTREPORT_UPLOAD'"
                ref="FileUploadVo"
                :model-value="fileList"
                @update:model-value="fileList = $event"
                :show-del="false"
                :limit="1"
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
            </el-col>
          </el-row>
        </div>
      </div>
    </DefaultDialog>

    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { defile } from '@/utils/jsencrypt';
import { download, pdfViewByType } from '@/utils/utils';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { UploadFilled } from '@element-plus/icons-vue';
import BasePagination from '@/components/base/BasePagination.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import {
  getDetectionList,
  addDetection,
  deleteDetection,
  editDetection,
} from '@/data/temporaryElectricityUse/temporaryElectricity/temporaryElectricity';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const TABLE_CONFIG_CODE = 'LIGHT_TEST_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const formConfig = reactive([{ label: '文件名称', key: 'fileName', type: 'input', props: { placeholder: '请输入' } }]);
const rules = reactive({
  fileName: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
  fileIds: [{ required: true, message: '请上传附件', trigger: 'blur' }],
});
const selectionIds = ref([]);
const fileList = ref([]);
const paginationParams = ref({ pageNumber: 1 });
const formRef = ref();
const totals = ref(0);
const tableData = ref([]);
const searchData = ref({
  sort: 'desc',
});
const dialogDetails = reactive({
  dialogVisible: false,
});
const dialogObj = reactive({
  title: '',
  dialogVisible: false,
});

const initState = {
  orgId: '',
  fileName: '',
  type: '1',
  fileIds: [],
};
const form = ref({ ...initState });
function handleQuery(params) {
  searchData.value = {
    ...params,
  };
  getList();
}
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

const attachmentPreview = (scope) => {
  pdfViewByType({ file: defile(scope.files[0].filePath), page: 1 });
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
    fileList.value = [...row.files];
    form.value.fileIds = row.files.map((file) => file.id);
    Object.assign(form.value, row);
  }
};

const handleDetails = (row) => {
  dialogDetails.dialogVisible = true;
  fileList.value = row.files;
  const ids = row.files.map((file) => file.id);
  Object.assign(form.value, row);
  form.value.fileIds = ids;
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteDetection([id]);
    getList();
  });
};
const handleSelectionChange = (row) => {
  selectionIds.value = row.map((item) => item.id);
};
const handleDownload = async () => {
  if (selectionIds.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行下载');
    return;
  }
  await download('/design/detection/download/zip', selectionIds.value);
};
const handleUploadSuccess = async (file) => {
  fileList.value = [file];
  const idArr = (fileList.value || []).map((item) => item.id);
  form.value.fileIds = idArr;
};

//删除附件
// const delFileItem = async (file, index) => {
//   fileList.value.splice(index, 1);
//   let arr = (fileList.value || [])?.map((item) => item.id) || [];
//   form.value.fileIds = arr;
// };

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
      form.value.orgId = orgId;
      form.value.type = '1';
      updateTrrLoading(async () => {
        if (form.value.id) {
          const { ...filteredForm } = form.value;
          await editDetection(filteredForm);
        } else {
          form.value.orgId = orgId;
          form.value.projectId = projectId;
          await addDetection({ ...form.value });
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
    type: '1',
    orgId: orgId || '',
    projectId: projectId || '',
    orgIds: orgList.value.map((item) => item.id),
    ...searchData.value,
  };
  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getDetectionList(obj);
    tableData.value = rows;
    totals.value = total;
  });
};
watch(
  () => orgList.value,
  (val) => {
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
:deep(.upload-file) {
  width: 100% !important;
  text-align: center;
  background-color: #fafbfb;
}
:deep(.upload-file-list) {
  text-align: left;
}
.auditBox {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 20px;
  width: 65px;
}
</style>
