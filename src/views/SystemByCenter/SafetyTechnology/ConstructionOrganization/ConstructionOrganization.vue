<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <!-- 施工组织设计 -->
    <SearchForm
      title="施工组织设计"
      :form-config="formConfig"
      :batch-actions="['提交审核', '撤销审核', '批量下载']"
      batch-button-position="original"
      @search="handleQuery"
      placeholder="文件名称">
      <template #buttonGroup>
        <div class="flex items-center gap-1">
          <WithPermission :menu-code="'system:constructionDesign:onlineLetter'">
            <el-button class="batch-btn" type="primary" plain @click="openOnlineArgument">发起在线论证</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:constructionDesign:submitReview'">
            <InitiateApprovalButton
              type="primary"
              :disabled="!selectionIds.length || selectionIds.some((item) => item?.reviewStatus === 'IN_REVIEW' || item?.reviewStatus === 'PASSED')"
              :modelName="ApprovalFlowModuleEnum.CONSTRUCTION_ORGANIZATION_DESIGN"
              :callback="callback"
              @submit-success="getList" />
          </WithPermission>
          <WithPermission :menu-code="'system:constructionDesign:submitReview'">
            <RevokeApprovalButton
              type="primary"
              :disabled="!selectionIds.length || selectionIds.some((item) => item?.reviewStatus !== 'IN_REVIEW')"
              :modelName="ApprovalFlowModuleEnum.CONSTRUCTION_ORGANIZATION_DESIGN"
              :callback="callback"
              @submit-success="getList" />
          </WithPermission>
          <WithPermission :menu-code="'system:constructionDesign:download'">
            <el-button class="batch-btn" type="primary" plain @click="handleDownload">批量下载</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:constructionDesign:upload'">
            <el-button @click="fileUpload('add', null)" type="primary">文件上传</el-button>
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
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: 10 })"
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
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="文件名称" align="left" key="fileName" prop="fileName" :width="colWidths.fileName" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <el-text class="cursor-pointer" type="primary" @click="attachmentPreview(scope.row)">{{
            scope.row.fileName ? scope.row.fileName : '-'
          }}</el-text>
        </template>
      </el-table-column>
      <el-table-column
        label="审核状态"
        key="reviewStatus"
        prop="reviewStatus"
        align="left"
        :width="colWidths.reviewStatus"
        min-width="120"
        show-overflow-tooltip>
        <template #default="{ row }">
          <span v-if="row.reviewStatus === 'TO_BE_SUBMITTED'">-</span>
          <DictTag v-else round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.reviewStatus ?? '')" />
        </template>
      </el-table-column>
      <el-table-column label="论证结论" align="left" key="status" column-key="status" min-width="120" :width="colWidths.status" show-overflow-tooltip>
        <template #default="{ row }">
          <el-text class="mx-1" :type="getReviewType(row.status)">
            {{ getReviewLabel(row.status) }}
          </el-text>
        </template>
      </el-table-column>
      <el-table-column label="提交人" align="left" key="createBy" prop="createBy" :width="colWidths.createBy" min-width="120" show-overflow-tooltip>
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
        min-width="150"
        show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:constructionDesign:edit'">
            <el-button :disabled="['PASSED', 'IN_REVIEW'].includes(row.reviewStatus)" link type="primary" @click="fileUpload('edit', row)"
              >编辑</el-button
            >
          </WithPermission>
          <WithPermission :menu-code="'system:constructionDesign:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:constructionDesign:delete'">
            <el-button link @click="handleDelete(row.id)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <!-- 编辑/新增 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="dialogObj.title"
      @close="dialogClose"
      v-model="dialogObj.dialogVisible"
      width="35%"
      class="min-h-48"
      destroy-on-close>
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
                ><span class="absolute left-12" style="top: -35px; color: #999999; font-size: 12px">仅支持上传pdf格式</span>
                <FileUpload
                  :customModule="'CONSTRUCTIONDESING_UPLOAD'"
                  ref="FileUploadVo"
                  :show-download="false"
                  :model-value="fileList"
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
          <el-button @click="dialogClose">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog destroy-on-close :lock-scroll="false" :title="'详情'" v-model="dialogDetails.dialogVisible" width="40%" class="min-h-2/4">
      <div v-loading="addLoading" class="px-4 pt-3">
        <el-row class="pb-3" v-if="getTitleType('projectName') || getTitleType('bidSectionName')">
          <el-col :span="12" v-if="getTitleType('projectName')">项目名称：{{ form.projectName ? form.projectName : '-' }}</el-col>
          <el-col :span="12" v-if="getTitleType('projectName')">标段号：{{ form.orgCode ? form.orgCode : '-' }}</el-col>
        </el-row>
        <el-row class="pb-3">
          <el-col :span="12">文件名称：{{ form.fileName ? form.fileName : '-' }}</el-col>
          <el-col :span="12"
            >审核状态：
            <span v-if="form.reviewStatus === 'TO_BE_SUBMITTED'">-</span>
            <span v-else>
              {{ AUDIT_STATUS[form.reviewStatus]?.label }}
            </span>
          </el-col>
        </el-row>
        <el-row class="pb-3">
          <el-col :span="12">论证结论：{{ getReviewLabel(form.status) }}</el-col>
          <el-col :span="12">提交人：{{ form.createBy ? form.createBy.name : '-' }}</el-col>
        </el-row>
        <el-row class="pb-3">
          <el-col :span="12">提交时间：{{ form.createTime }}</el-col>
        </el-row>
        <el-row class="pb-3">
          <el-col :span="24">附件：</el-col>
        </el-row>
        <el-col :span="24">
          <FileUpload
            :customModule="'CONSTRUCTIONDESING_UPLOAD'"
            ref="FileUploadVo"
            :show-del="false"
            :model-value="fileList"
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
        <el-row> </el-row>
      </div>
    </DefaultDialog>
    <!-- <onlineArgument ref="onlineArgumentRef" @updateList="getList" /> -->
    <BasePagination v-model:page="paginationParams.pageNumber" v-model:limit="paginationParams.pageSize" :total="totals" @change="getList" />
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue';
import { defile } from '@/utils/jsencrypt';
import { getTitleType } from '@/utils/titleTypeShow';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum, download, pdfViewByType, windowOpenOnlineLetter } from '@/utils/utils';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { UploadFilled } from '@element-plus/icons-vue';
import BasePagination from '@/components/base/BasePagination.vue';
// import onlineArgument from '@/views/SystemByCenter/SafetyTechnology/component/onlineArgument.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { AUDIT_STATUS, REVIEW_CONCLUSION, STATUS_TYPE } from '@/views/SystemByCenter/SafetyTechnology/component/Enumeration.js';
import {
  getDetectionList,
  addDetection,
  deleteDetection,
  editDetection,
} from '@/data/temporaryElectricityUse/temporaryElectricity/temporaryElectricity';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions } from '@/enums/global';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const TABLE_CONFIG_CODE = 'CONST_DESIGN_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const formConfig = reactive([
  { label: '文件名称', key: 'fileName', type: 'input', props: { placeholder: '请输入' } },
  { label: '审核状态', key: 'reviewStatusList', type: 'checkbox', options: STATUS_TYPE },
  { label: '论证结论', key: 'statusList', type: 'checkbox', options: REVIEW_CONCLUSION },
]);
const rules = reactive({
  fileName: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
  fileIds: [{ required: true, message: '请上传附件', trigger: 'blur' }],
});
const FileUploadVo = ref();
const selections = ref([]);
// const onlineArgumentRef = ref();
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const formRef = ref();
const totals = ref(0);
const tableData = ref([]);
const searchData = ref({
  sort: 'desc',
});
const single = ref(true);
const selectionIds = ref([]);
const dialogDetails = reactive({
  dialogVisible: false,
});
const fileList = ref([]);
const dialogObj = reactive({
  title: '',
  dialogVisible: false,
});

const initState = {
  orgId: '',
  fileName: '',
  type: '2',
  fileIds: [],
};
const form = ref({ ...initState });
function handleQuery(params) {
  if (params.keywords) {
    searchData.value = { fileName: params.keywords };
  } else if (params) {
    let { sort } = searchData.value;
    searchData.value = { sort, ...params };
  } else {
    searchData.value = { ...searchData.value, ...params };
  }
  getList();
}
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}
const openOnlineArgument = () => {
  windowOpenOnlineLetter();
};

const callback = () => {
  return selectionIds.value?.map((item) => item?.id ?? '')?.filter(Boolean) ?? [];
};

const handleSelectionChange = (row) => {
  selectionIds.value = row ?? [];
  single.value = row.length != 1;
  selections.value = row;
};
const handleDownload = async () => {
  if (selectionIds.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行下载');
    return;
  }
  const ids = selectionIds.value?.map((item) => item.id ?? '')?.filter(Boolean);
  await download('/design/detection/download/zip', ids);
};

// 新增、编辑
const fileUpload = (type, row) => {
  const titleMap = {
    add: '文件上传',
    edit: '编辑',
  };
  dialogObj.dialogVisible = true;
  dialogObj.title = titleMap[type] || '';
  if (type === 'add') {
    resetForm(true);
  } else {
    resetForm(true);
    if (row) {
      form.value = row;
      fileList.value = [...(row.files || [])];
      const ids = fileList.value.map((file) => file.id);
      form.value.fileIds = ids;
    }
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

const handleUploadSuccess = async (file) => {
  fileList.value = [file];
  const idArr = (fileList.value || []).map((item) => item.id);
  form.value.fileIds = idArr;
};

const attachmentPreview = (scope) => {
  pdfViewByType({ file: defile(scope.files[0].filePath), page: 1 });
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
    type: '2',
    // orgId: orgId || '',
    projectId: projectId || '',
    ...searchData.value,
    orgIds: orgList.value.map((item) => item.id),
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
  () => {
    getList();
  },
  { deep: true }
);
const getReviewLabel = (value) => {
  const item = REVIEW_CONCLUSION.find((item) => item.value === value);
  return item ? item.label : '-';
};

const getReviewType = (value) => {
  const item = REVIEW_CONCLUSION.find((item) => item.value === value);
  return item ? item.type : 'info';
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});
</script>
<style scoped lang="scss">
// :deep(.el-main) {
//   --el-main-padding: 0 !important;
// }
:deep(.upload-file) {
  width: 100% !important;
  text-align: center;
  background-color: #fafbfb;
}
.auditBox {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 20px;
  width: 65px;
}
:deep(.upload-file-list) {
  text-align: left;
}
</style>
