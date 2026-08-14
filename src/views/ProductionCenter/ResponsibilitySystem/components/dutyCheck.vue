<template>
  <!-- 责任考核 -->
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm
      title="责任考核"
      ref="SearchFormRef"
      :formConfig="filterConfig"
      :custom-key="'assessmentName'"
      @search="handleSearch"
      placeholder="名称">
      <template #buttonGroup>
        <div class="flex gap-x-5px">
          <el-button v-permission="'dutyCheck:add'" type="primary" @click="operateDutyCheck(null, 'ADD')">新增</el-button>
          <el-button class="batch-btn" v-permission="'dutyCheck:export'" type="primary" @click="exportData" plain>台账导出</el-button>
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
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      border
      row-key="id"
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        v-if="getTitleType('projectName')"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName || 200"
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
        :width="colWidths.orgCode || 180"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="名称" prop="typeName" :width="colWidths.typeName" min-width="200">
        <template #default="{ row }">
          <el-text class="cursor-pointer" type="primary" @click="showDutyCheckDrawer(row)">{{ row.assessmentName || '-' }}</el-text>
        </template>
      </el-table-column>
      <el-table-column align="left" label="考核频次" prop="frequencyCycle" :width="colWidths.frequencyCycle || 200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ FREQUENCY_CYCLE_MAP[row.frequencyCycle] || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="考核日期" prop="evaluationCycle" :width="colWidths.evaluationCycle || 200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.evaluationCycle ? dayjs(row.evaluationCycle).format('YYYY-MM-DD') : '-' }}
        </template>
      </el-table-column>
      <!-- <el-table-column align="left" label="考核周期" prop="signLetterDate" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ `${dayjs(row.startEvaluationCycle).format('YYYY-MM-DD')} 至 ${dayjs(row.endEvaluationCycle).format('YYYY-MM-DD')}` }}
        </template>
      </el-table-column> -->
      <el-table-column align="left" label="附件" prop="auditStatus" :width="colWidths.auditStatus" min-width="200">
        <template #default="{ row }">
          <el-text v-if="row.fileList?.[0]?.fileName" class="cursor-pointer" type="primary" @click="showPreview(row)">{{
            row.fileList?.[0]?.fileName
          }}</el-text>
          <div v-else>-</div>
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建时间" sortable="custom" prop="createTime" :width="colWidths.createTime || 200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime ? dayjs(row.createTime).format('YYYY-MM-DD hh:mm:ss') : '-' }}
        </template>
      </el-table-column>

      <el-table-column label="操作" fixed="right" align="left" min-width="200" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button v-permission="'dutyCheck:edit'" type="primary" link @click="operateDutyCheck(row, 'EDIT')"> 编辑 </el-button>
            <el-button v-permission="'dutyCheck:detail'" type="primary" link @click="operateDutyCheck(row, 'DETAIL')"> 详情 </el-button>
            <el-button v-permission="'dutyCheck:delete'" type="danger" link @click="deleteDangerFunc(row)"> 删除 </el-button>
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

    <!-- 新增 / 编辑 / 详情 弹窗 -->
    <DefaultDialog
      v-if="operateDialogVisible"
      :title="operateTitleMap[operateDialogType]"
      v-model="operateDialogVisible"
      width="500px"
      class="h-3/5"
      @closed="handleClose">
      <div v-if="operateDialogType == 'DETAIL'" class="detailBox" style="overflow-x: hidden">
        <el-row :gutter="40">
          <el-col :span="12">
            <div class="row">
              <div class="label">考核名称：</div>
              <div class="value">{{ detailInfo.assessmentName || '-' }}</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="row">
              <div class="label">考核频次：</div>
              <div class="value">{{ FREQUENCY_CYCLE_MAP[detailInfo.frequencyCycle] || '-' }}</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="row">
              <div class="label">考核日期：</div>
              <div class="value">{{ detailInfo.evaluationCycle ? dayjs(detailInfo.evaluationCycle).format('YYYY-MM-DD') : '-' }}</div>
            </div>
          </el-col>
          <!-- <el-col :span="12">
            <div class="row">
              <div class="label">考核周期：</div>
              <div class="value">
                {{ `${dayjs(detailInfo.startEvaluationCycle).format('YYYY-MM-DD')} 至 ${dayjs(detailInfo.endEvaluationCycle).format('YYYY-MM-DD')}` }}
              </div>
            </div>
          </el-col> -->
          <el-col :span="12">
            <div>创建人：{{ detailInfo.createBy?.name || '-' }}</div>
          </el-col>
          <el-col :span="12">
            <div>创建时间：{{ detailInfo.createTime || '-' }}</div>
          </el-col>
          <el-col :span="24">
            <div>考核附件：</div>
            <FileUpload
              :showDel="false"
              :showUpload="false"
              :nameWidth="220"
              :showUploadBtn="false"
              :org-id="orgId"
              :project-id="projectId || ''"
              :limit="10"
              :show-tips="false"
              :file-type="['jpg', 'jpeg', 'png', 'pdf']"
              v-model="detailInfo.fileList">
            </FileUpload>
          </el-col>
        </el-row>
      </div>
      <el-form
        v-if="operateDialogType != 'DETAIL'"
        class="dialog-content"
        ref="operateFormRef"
        :model="operateForm"
        :rules="rules"
        label-width="80px"
        label-position="top"
        v-loading="operateLoading">
        <el-form-item label="考核名称" prop="assessmentName" style="width: 100%">
          <el-input v-model="operateForm.assessmentName" maxlength="50" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="考核频次" prop="frequencyCycle">
          <el-select clearable v-model="operateForm.frequencyCycle" placeholder="请选择">
            <el-option v-for="item in FREQUENCY_CYCLE" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="考核日期" prop="evaluationCycle" style="width: 100%">
          <el-date-picker
            v-model="operateForm.evaluationCycle"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :type="'date'"
            clearable
            style="width: 100%" />
        </el-form-item>
        <el-form-item prop="fileId" style="width: 100%">
          <template #label>考核附件<span style="color: #999999; font-size: 13px; font-weight: 400"> 仅支持上传pdf文件格式</span> </template>
          <FileUpload
            :limit="1"
            :customModule="'MANAGERUSERTAB:SHOW'"
            :show-del="userIdentity.type !== 'ADMIN'"
            :file-type="['pdf']"
            v-model="attachmentFile">
            <template #default>
              <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
              </div>
            </template>
          </FileUpload>
        </el-form-item>
      </el-form>
      <template v-if="operateDialogType != 'DETAIL'" #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="operateDialogVisible = false">取 消</el-button>
          <el-button :disabled="operateLoading" type="primary" @click="submitForm()">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!--（考核）名称 抽屉 -->
    <dutyCheckDrawer ref="dutyCheckDrawerRef" @refreshData="getDataList" />
    <!-- 自定义导出 -->
    <!-- <customExportDialog ref="customExportDialogRef" :configCode="'MANAGEUSER_EXPORT'" /> -->
  </div>
</template>
<script setup>
import { UploadFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import dayjs from 'dayjs';
import { download } from '@/utils/utils';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref, watch, inject, onMounted, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { useTableColStore } from '@/store/tableColStore';
import { handlePreview } from '@/utils/file';
import { storeToRefs } from 'pinia';
import { SORT, FREQUENCY_CYCLE_MAP, FREQUENCY_CYCLE } from '../constants';
import { useSectionStore } from '@/store/sectionStore';
import {
  responsibilityAssessmentAdd,
  responsibilityAssessmentList,
  responsibilityAssessmentEdit,
  responsibilityAssessmentDelete,
} from '@/data/responsibilitySystem/index';
import { useUserStore } from '@/store/userStore';
import dutyCheckDrawer from './dutyCheckDrawer.vue';

const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());

const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
const { orgId, projectId } = userIdentity.value || {};

// 新增 / 编辑 / 详情 弹窗相关
const operateDialogVisible = ref(false);
const operateDialogType = ref('ADD');
const operateLoading = ref(false);
const operateFormRef = ref(null);
const operateForm = ref({});
const detailInfo = ref({});
const attachmentFile = ref([]);
const rules = {
  assessmentName: [{ required: true, message: '请输入考核名称', trigger: 'blur' }],
  frequencyCycle: [{ required: true, message: '请选择考核频次', trigger: 'change' }],
  evaluationCycle: [{ required: true, message: '请选择考核日期', trigger: 'change' }],
  // fileId: [{ required: true, message: '请上传考核文件', trigger: 'change' }],
};
const operateTitleMap = ref({
  ADD: '新增',
  EDIT: '编辑',
  DETAIL: '详情',
});
const operateDutyCheck = (row, type) => {
  operateDialogVisible.value = true;
  operateDialogType.value = type;
  if (type == 'EDIT') {
    operateForm.value = {
      id: row.id,
      assessmentName: row.assessmentName,
      frequencyCycle: row.frequencyCycle,
      evaluationCycle: dayjs(row.evaluationCycle).format('YYYY-MM-DD'),
      fileId: [row.fileList?.[0]?.id],
    };
    attachmentFile.value = row.fileList;
  } else if (type == 'DETAIL') {
    detailInfo.value = { ...row };
  }
};
const handleClose = () => {
  operateDialogVisible.value = false;
  operateForm.value = {};
  detailInfo.value = {};
  attachmentFile.value = [];
};
// 提交
const submitForm = async () => {
  operateForm.value.fileId = attachmentFile.value?.length ? [attachmentFile.value?.[0]?.id] : null;
  await operateFormRef.value.validate();
  try {
    operateLoading.value = true;

    const params = {
      ...operateForm.value,
      orgId,
      projectId,
    };
    const res = operateDialogType.value == 'ADD' ? await responsibilityAssessmentAdd(params) : await responsibilityAssessmentEdit(params);
    if (res.code === 200) {
      ElMessage.success('提交成功');
      handleClose();
      getDataList();
    }
  } catch (error) {
    console.log(error);
  } finally {
    operateLoading.value = false;
  }
};

// （考核）名称 抽屉相关
const dutyCheckDrawerRef = ref(null);
// 打开 抽屉
function showDutyCheckDrawer(row) {
  dutyCheckDrawerRef.value.showDrawer(row);
}

// 列表相关
const loading = ref(false);
const filterConfig = ref([]);
const SearchFormRef = ref(null);
const total = ref(0);
const searchParams = ref({ sort: 'DESC' });
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
const TABLE_CONFIG_CODE = 'RESP_CHECK_TABLE';
const tableConfigReady = ref(false);

const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const handleSearch = (params) => {
  paginationParams.value.pageNumber = 1;
  let { sort } = searchParams.value;
  searchParams.value = { ...params, sort };
  getDataList();
};
// 排序
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchParams.value.sort = SORT[data.order];
  getDataList();
}
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 列表
const getDataList = () => {
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  responsibilityAssessmentList({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res?.rows || [];
      selectionList.value = [];
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
};
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await responsibilityAssessmentDelete({ ids: [row.id] }).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};
// 导出
async function exportData() {
  const params = {
    ids: selectionList.value.map((item) => item.id),
    orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : [],
  };
  await download('/system/responsibilityAssessment/export', params);
}

// 预览
function showPreview(row) {
  handlePreview(row.fileList?.[0]?.filePath);
}
// 自定义导出
// const customExportDialogRef = ref(null);
// const customExport = () => {
//   customExportDialogRef.value.showDialog(selectionList.value);
// };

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

.dialog-content {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
}

.detailBox {
  background-color: #f9f9f9;
  border-radius: 10px;
  //   overflow: hidden;
  padding: 14px;
  box-sizing: border-box;
}
.el-col {
  padding-bottom: 10px;
  box-sizing: border-box;
}
.row {
  display: flex;
  .label {
    width: auto;
  }
  .value {
    flex: 1;
  }
}
</style>
