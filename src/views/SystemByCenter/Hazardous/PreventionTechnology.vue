<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { getTitleType } from '@/utils/titleTypeShow';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum, downloadFileByName } from '@/utils/utils';
import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions } from '@/enums/global';
import { PUBLISH_ENUM } from '@/views/SystemByCenter/Hazardous/component/StatusEnumeration';
import BasePagination from '@/components/base/BasePagination.vue';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
// import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import AppViewer from '@/components/biz/AppViewer.vue';
import SvgIcon from '@/components/base/SvgIcon.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import {
  getFirePrevTechList,
  addFirePrevTech,
  detailFirePrevTech,
  editFirePrevTech,
  deleteFirePrevTech,
} from '@/data/preventionTechnology/preventionTechnology';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import { useTableColStore } from '@/store/tableColStore';
import { usePermissionStore } from '@/store/permissionStore';
import { getCurOrgAndProjectId } from '@/utils/section';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { permissions } = storeToRefs(usePermissionStore());
const { orgId, projectId } = userIdentity.value;
import { handlePreview } from '@/utils/file';
const TABLE_CONFIG_CODE = 'FIREPREVTECH_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
// 文件上传实例
const FileUploadVo = ref();
const initState = {
  planFileName: '',
  fileId: [],
  otherFileId: [],
  otherFiles: [],
};
const searchData = ref({
  sort: 'desc',
});
// const recordDialogVisible = ref(false);
// const recordDialogRef = ref(null);
const selectedList = ref([]);
const totals = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableData = ref([]);
const form = ref({ ...initState });
const fileList = ref([]);
const formConfig = reactive([
  { label: '方案名称', key: 'planFileName', type: 'input', props: { placeholder: '请输入' } },
  { label: '审核状态', key: 'status', type: 'checkbox', options: PUBLISH_ENUM },
]);
const rules = reactive({
  planFileName: [{ required: true, message: '请输入', trigger: 'blur' }],
  fileId: [{ required: true, message: '请上传防火技术方案', trigger: 'blur' }],
});
const dialogObj = reactive({
  title: '',
  dialogVisible: false,
  type: '',
});
const dialogDetails = reactive({
  title: '',
  dialogVisible: false,
});
const formRef = ref();
const hasPermission = (permission) => permissions.value?.includes(permission) ?? false;
const isOwnSection = (row) => getCurOrgAndProjectId(2, row)?.isOwnSection ?? false;
const isCurrentSection = computed(() => getCurOrgAndProjectId(2)?.isOwnSection ?? false);
const isOwnCurrentRecord = computed(() => isOwnSection(form.value));
const canUploadPreviewAttachment = computed(() => isOwnCurrentRecord.value && hasPermission('systemCenter:firePrevTech:fileUpload'));

function handleQuery(params) {
  const { ...restParams } = params || {};

  searchData.value = {
    ...restParams,
  };
  getList();
}

const callback = () => {
  return selectedList.value?.map((item) => item?.id ?? '')?.filter(Boolean) ?? [];
};

function handleSelected(selection) {
  selectedList.value = selection ?? [];
}

const handleUploadSuccess = async () => {
  const idArr = (fileList.value || []).map((item) => item.id);
  if (dialogObj.type !== 'preview') {
    const canSave = form.value.id
      ? isOwnCurrentRecord.value && hasPermission('systemCenter:firePrevTech:edit')
      : isCurrentSection.value && hasPermission('systemCenter:firePrevTech:fileUpload');
    if (!canSave) return;
    form.value.fileId = idArr;
  } else {
    if (!canUploadPreviewAttachment.value) return;
    const fileIds = (form.value.files || []).map((item) => item.id);
    form.value.otherFileId = idArr;
    form.value.fileId = fileIds;
    await editFirePrevTech(form.value);
    getList();
  }
};

// 更新记录（修改记录）查看
// const operateRecordsDialogOpen = (id, event) => {
//   recordDialogRef.value?.handleViewRecord(id, event);
// };

//新增/编辑
const fileUpload = (row) => {
  const id = row?.id;
  const canOpen = id
    ? isOwnSection(row) && hasPermission('systemCenter:firePrevTech:edit')
    : isCurrentSection.value && hasPermission('systemCenter:firePrevTech:fileUpload');
  if (!canOpen) return;

  dialogObj.type = 'add';
  dialogObj.title = id ? '编辑' : '文件上传';
  dialogObj.dialogVisible = true;
  if (id) {
    updateTrrLoading(async () => {
      const { data } = await detailFirePrevTech(id);

      const files = data?.files ?? [];

      fileList.value = files;
      const ids = files.map((file) => file.id);
      Object.assign(form.value, data);
      form.value.fileId = ids;
    });
  }
};

const dialogClose = () => {
  resetForm();
};
const dialogCloseDetail = () => {
  dialogCloseDetail.dialogVisible = false;
  resetForm();
};

const handleDelete = (row) => {
  if (!isOwnSection(row) || !hasPermission('systemCenter:firePrevTech:delete')) return;

  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteFirePrevTech([row.id]);
    getList();
  });
};

const submitForm = () => {
  const canSave = form.value.id
    ? isOwnCurrentRecord.value && hasPermission('systemCenter:firePrevTech:edit')
    : isCurrentSection.value && hasPermission('systemCenter:firePrevTech:fileUpload');
  if (!canSave) return;

  formRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        if (form.value.id) {
          const safeOtherFiles = Array.isArray(form.value.otherFiles) ? form.value.otherFiles : [];
          form.value.otherFileId = safeOtherFiles.map((item) => item.id);

          await editFirePrevTech(form.value);
        } else {
          form.value.projectId = projectId;
          form.value.orgId = orgId;
          const safeOtherFiles = Array.isArray(form.value.otherFiles) ? form.value.otherFiles : [];
          form.value.otherFileId = safeOtherFiles.map((item) => item.id);

          await addFirePrevTech(form.value);
        }
        getList();
        dialogClose();
      });
    }
  });
};

const resetForm = () => {
  dialogObj.dialogVisible = false;
  fileList.value = [];
  dialogObj.type = '';
  form.value = { ...initState };
  if (!formRef.value) return;
  formRef.value.resetFields();
};

/** 附件预览 */
const previewFile = (row) => {
  // console.log('row: ', row);
  dialogObj.title = '附件';
  dialogObj.type = 'preview';
  fileList.value = Array.isArray(row?.otherFiles) ? row.otherFiles : [];
  Object.assign(form.value, row);
  dialogObj.dialogVisible = true;
};

//删除附件
const delFileItem = async (file, index) => {
  if (!hasPermission('systemCenter:firePrevTech:delete')) return;
  if ((dialogObj.type === 'preview' || form.value.id) && !isOwnCurrentRecord.value) return;

  fileList.value.splice(index, 1);
  let arr = (fileList.value || [])?.map((item) => item.id) || [];
  if (dialogObj.type !== 'preview') {
    form.value.fileId = arr;
  } else {
    form.value.otherFileId = arr;
    let params = { ...form.value };
    delete params.files;
    await editFirePrevTech(params);
    getList();
  }
};
const handleDetails = (row) => {
  dialogDetails.title = '详情';
  dialogDetails.dialogVisible = true;
  updateTrrLoading(async () => {
    const { data } = await detailFirePrevTech(row.id);

    const originFiles = data?.files;
    const files = Array.isArray(originFiles) ? originFiles : [];

    fileList.value = files;
    const ids = files.map((file) => file.id);

    Object.assign(form.value, data);
    form.value.orgCode = row.orgCode;
    form.value.projectName = row.projectName;
    form.value.fileId = ids;
  });
};

const handleDownLoad = (filePath, fileName) => {
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
};

const getList = () => {
  let obj = {
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    orgIds: orgList.value.map((item) => item.id),
    orgId: orgId,
    projectId: projectId,
    ...searchData.value,
  };
  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getFirePrevTechList(obj);
    tableData.value = rows;
    totals.value = total;
  });
};

function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}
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
<template>
  <div class="w-full h-full flex flex-col overflow-hidden bg-[#f3f6fb]">
    <div class="flex-1 w-full bg-white rounded-[12px] overflow-hidden flex flex-col p-4">
      <SearchForm
        title="防火技术方案"
        :form-config="formConfig"
        @search="handleQuery"
        placeholder="方案名称"
        :custom-key="'planFileName'"
        @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
        <template #buttonGroup>
          <div class="flex items-center gap-1">
            <WithPermission :menu-code="'systemCenter:firePrevTech:fileUpload'" v-if="isCurrentSection">
              <el-button @click="fileUpload()" type="primary">文件上传</el-button>
            </WithPermission>
            <WithPermission :menu-code="'systemCenter:firePrevTech:submitReview'">
              <InitiateApprovalButton
                type="primary"
                :disabled="!selectedList.length || selectedList.some((item) => item?.status === 'IN_REVIEW' || item?.status === 'PASSED')"
                :modelName="ApprovalFlowModuleEnum.FIRE_PREVENTION_PLAN"
                :callback="callback"
                @submit-success="getList" />
            </WithPermission>
            <WithPermission :menu-code="'systemCenter:firePrevTech:submitReview'">
              <RevokeApprovalButton
                type="primary"
                :disabled="!selectedList.length || selectedList.some((item) => item?.status !== 'IN_REVIEW')"
                :modelName="ApprovalFlowModuleEnum.FIRE_PREVENTION_PLAN"
                :callback="callback"
                @submit-success="getList" />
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
        @selection-change="handleSelected"
        :data="tableData"
        v-loading="loading">
        <el-table-column type="selection" width="55" :resizable="false" />
        <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
        <el-table-column
          label="项目名称"
          align="left"
          key="projectName"
          prop="projectName"
          :width="colWidths.projectName"
          min-width="180"
          show-overflow-tooltip
          v-if="getTitleType('projectName')">
          <template #default="scope">
            <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="标段号"
          align="left"
          key="orgCode"
          prop="orgCode"
          :width="colWidths.orgCode"
          min-width="100"
          show-overflow-tooltip
          v-if="getTitleType('bidSectionName')">
          <template #default="scope">
            <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="方案名称"
          align="left"
          key="planFileName"
          prop="planFileName"
          :width="colWidths.planFileName"
          min-width="200"
          show-overflow-tooltip>
          <template #default="scope">
            <el-text type="primary" @click="scope.row.files?.[0]?.filePath && handlePreview(scope.row.files[0].filePath)" class="cursor-pointer">
              {{ scope.row.planFileName || '-' }}
            </el-text>
          </template>
        </el-table-column>
        <!-- <el-table-column label="方案名称" align="left" key="planFileName" prop="planFileName" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <el-text type="primary" @click="handlePreview(scope.row.files[0].filePath)" class="cursor-pointer">
            {{ scope.row.planFileName ? scope.row.planFileName : '-' }}
          </el-text>
        </template>
      </el-table-column> -->
        <el-table-column label="审核状态" key="status" prop="status" align="left" :width="colWidths.status" min-width="100" show-overflow-tooltip>
          <template #default="{ row }">
            <DictTag v-if="row.status" :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.status ?? '')" round />
            <span v-else>{{ '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="消防设施平面布置图" align="left" key="otherFiles" prop="otherFiles" :width="colWidths.otherFiles" min-width="120">
          <template #default="scope">
            <WithPermission :menu-code="'system:bscPreparationPlan:details'">
              <el-button link type="primary" @click="previewFile(scope.row)">{{ scope.row.otherFiles ? scope.row.otherFiles.length : 0 }}</el-button>
            </WithPermission>
          </template>
        </el-table-column>
        <el-table-column label="提交人" align="left" key="createBy" prop="createBy" :width="colWidths.createBy" min-width="100" show-overflow-tooltip>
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
            <WithPermission :menu-code="'systemCenter:firePrevTech:edit'" v-if="isOwnSection(row)">
              <el-button :disabled="['PASSED', 'IN_REVIEW'].includes(row.status)" link type="primary" @click="fileUpload(row)">编辑</el-button>
            </WithPermission>
            <WithPermission :menu-code="'systemCenter:firePrevTech:details'">
              <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
            </WithPermission>
            <WithPermission :menu-code="'systemCenter:firePrevTech:delete'" v-if="isOwnSection(row)">
              <el-button link @click="handleDelete(row)" type="danger">删除</el-button>
            </WithPermission>
          </template>
        </el-table-column>
      </el-table>

      <!-- 编辑/新增 -->
      <DefaultDialog
        :lock-scroll="false"
        :title="dialogObj.title"
        @close="dialogClose"
        destroy-on-close
        v-model="dialogObj.dialogVisible"
        width="35%"
        class="max-h-48">
        <div v-loading="addLoading">
          <el-form ref="formRef" :model="form" label-position="top" :rules="rules">
            <el-row :gutter="20">
              <el-col :span="24" v-if="dialogObj.type !== 'preview'">
                <el-form-item label="文件名称" prop="planFileName">
                  <el-input size="large" clearable v-model="form.planFileName" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-scrollbar height="260">
                  <el-form-item prop="fileId" class="w-full">
                    <template #label v-if="dialogObj.type !== 'preview'">
                      <span>防火技术方案</span><span class="text-[#999] text-[12px] ml-10px">仅支持上传jpg/jpeg/pdf/png/gif/tif/psd/cdr格式</span>
                    </template>
                    <el-empty
                      v-if="dialogObj.type === 'preview' && fileList.length === 0"
                      class="attachment-empty"
                      description="暂无数据"
                      :image-size="100" />
                    <div
                      v-for="(file, index) in fileList"
                      :key="file.id"
                      class="w-full flex justify-between items-center bg-[#fafbfb] pb-2.5 rounded-md mb-2.5 h-15">
                      <div class="flex pl-3 grid gap-2 items-center">
                        <SvgIcon :icon="'pdf'" :size="20" />
                        <AppViewer :file-url="file.filePath ?? ''" :viewer-type="'custom'">
                          <template #custom>
                            <el-text class="mx-1" type="primary">{{ file?.fileName }}</el-text>
                          </template>
                        </AppViewer>
                      </div>
                      <WithPermission :menu-code="'systemCenter:firePrevTech:delete'" v-if="dialogObj.type !== 'preview' || isOwnCurrentRecord">
                        <div class="pr-3"><el-button @click="delFileItem(file, index)" type="danger" link> 删除 </el-button></div>
                      </WithPermission>
                    </div>
                    <el-col :span="24" class="pt-1.5 w-full" style="padding: 0">
                      <FileUpload
                        v-if="dialogObj.type !== 'preview' || canUploadPreviewAttachment"
                        :customModule="'FIREPREVTECH_UPLOAD'"
                        ref="FileUploadVo"
                        v-model="fileList"
                        multiple
                        :showFile="false"
                        :org-id="''"
                        :project-id="''"
                        :link="true"
                        :file-type="['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr']"
                        @on-success="handleUploadSuccess">
                        <template #default>
                          <div
                            class="h-16 flex flex-col justify-center items-center px-0 py-2.5 rounded-md fileupload"
                            v-if="dialogObj.type !== 'preview'">
                            <el-icon color="#dce3ec" size="30" class="el-icon--upload"><upload-filled /></el-icon>
                            <div style="color: #1892ff" class="text-sm">点击上传</div>
                          </div>
                          <div class="h-16 flex flex-col justify-center items-center px-0 py-2.5 rounded-md fileupload" v-else>
                            <el-icon color="#dce3ec" size="30" class="el-icon--upload"><upload-filled /></el-icon>
                            <div class="flex items-center">
                              <div style="color: #1892ff" class="text-sm">点击上传</div>
                              <span class="text-xs ml-3" style="color: #999999">仅支持上传jpg/jpeg/pdf/png/gif/tif/psd/cdr格式</span>
                            </div>
                          </div>
                        </template>
                      </FileUpload>
                    </el-col>
                  </el-form-item>
                </el-scrollbar>
              </el-col>
            </el-row>
          </el-form>
        </div>
        <template #footer>
          <div class="dialog-footer" v-if="dialogObj.type !== 'preview'">
            <el-button @click="resetForm">取 消</el-button>
            <el-button type="primary" @click="submitForm">保 存</el-button>
          </div>
        </template>
      </DefaultDialog>

      <!-- 详情 -->
      <DefaultDialog
        :lock-scroll="false"
        :title="dialogDetails.title"
        @close="dialogCloseDetail"
        v-model="dialogDetails.dialogVisible"
        width="45%"
        destroy-on-close
        class="min-h-3/5">
        <div v-loading="addLoading">
          <div class="details-box p-4">
            <el-row :gutter="20" class="pb-6">
              <el-col :span="12" class="truncate"
                >项目名称：
                {{ form.projectName ? form.projectName : '-' }}
              </el-col>
              <el-col :span="12">标段号：{{ form.orgCode ? form.orgCode : '-' }}</el-col>
            </el-row>
            <el-row class="pb-6" :gutter="20">
              <el-col :span="12">文件名称：{{ form.planFileName ? form.planFileName : '-' }}</el-col>
              <el-col :span="12"
                >审核状态：{{ globalAuditStatusTagsOptions[form?.status]?.label ? globalAuditStatusTagsOptions[form?.status]?.label : '-' }}</el-col
              >
            </el-row>
            <el-row class="pb-6" :gutter="20">
              <el-col :span="12">提交人：{{ form.createBy ? form.createBy.name : '-' }}</el-col>
              <el-col :span="12">提交时间：{{ form.createTime }}</el-col>
            </el-row>
            <el-row class="pb-3">
              <el-col :span="24">防火技术方案：</el-col>
            </el-row>
            <el-col :span="24">
              <el-empty v-if="fileList.length === 0" class="attachment-empty attachment-empty--detail" description="暂无数据" :image-size="100" />
              <div
                v-for="file in fileList"
                :key="file.id"
                class="w-full flex justify-between items-center bg-[#fafbfb] pb-2.5 rounded-md mb-2.5 h-15">
                <div class="flex pl-3 grid gap-2">
                  <SvgIcon :icon="'pdf'" :size="20" />
                  <AppViewer :file-url="file.filePath ?? ''" :viewer-type="'custom'" :file-list="fileList ?? []">
                    <template #custom>
                      <el-text class="mx-1" type="primary">{{ file?.fileName }}</el-text>
                    </template>
                  </AppViewer>
                </div>
                <div class="pr-3"><el-button @click="handleDownLoad(file.filePath, file.fileName)" type="primary" link> 下载 </el-button></div>
              </div>
            </el-col>
            <el-row> </el-row>
          </div>
        </div>
      </DefaultDialog>

      <BasePagination
        class="flex justify-end"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        :total="totals"
        @change="getList" />
      <!-- <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" /> -->
    </div>
  </div>
</template>

<style scoped lang="scss">
:deep(.upload-file) {
  width: 100% !important;
  text-align: center;
  background-color: #fafbfb;
}
.attachment-empty {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.attachment-empty--detail {
  height: 160px;
}
.auditBox {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 20px;
  min-width: 60px;
}
</style>
