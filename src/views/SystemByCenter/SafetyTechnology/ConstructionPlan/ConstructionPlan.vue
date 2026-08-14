<template>
  <div class="flex flex-col h-full w-full overflow-hidden pt-4">
    <!-- 专项施工方案 -->
    <SearchForm
      title="专项施工方案"
      :form-config="formConfig"
      :batch-actions="['提交审核', '撤销审核', '批量下载']"
      batch-button-position="original"
      @search="handleQuery"
      placeholder="方案名称">
      <template #buttonGroup>
        <div class="flex items-center gap-1">
          <WithPermission :menu-code="'system:constructionPlan:onlineLetter'">
            <el-button class="batch-btn" type="primary" plain @click="openOnlineArgument">发起在线论证</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:constructionPlan:submitReview'">
            <InitiateApprovalButton
              type="primary"
              :disabled="!selectionIds.length || selectionIds.some((item) => item?.status === 'IN_REVIEW' || item?.status === 'PASSED')"
              :modelName="ApprovalFlowModuleEnum.SPECIAL_CONSTRUCTION_PLAN"
              :callback="callback"
              @submit-success="getList" />
          </WithPermission>
          <WithPermission :menu-code="'system:constructionPlan:submitReview'">
            <RevokeApprovalButton
              type="primary"
              :disabled="!selectionIds.length || selectionIds.some((item) => item?.status !== 'IN_REVIEW')"
              :modelName="ApprovalFlowModuleEnum.SPECIAL_CONSTRUCTION_PLAN"
              :callback="callback"
              @submit-success="getList" />
          </WithPermission>
          <WithPermission :menu-code="'system:constructionPlan:download'">
            <el-button class="batch-btn" type="primary" plain @click="handleDownload">批量下载</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:constructionPlan:upload'">
            <el-button @click="fileUpload('add', null)" type="primary">方案上传</el-button>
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
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        :width="colWidths.projectName"
        min-width="200"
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
        min-width="150"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="方案名称" align="left" key="name" prop="name" :width="colWidths.name" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <!-- <el-text class="cursor-pointer" @click="attachmentPreview(scope.row)" type="primary">{{ scope.row.name ? scope.row.name : '-' }}</el-text> -->
          <el-text>{{ scope.row.name ? scope.row.name : '-' }}</el-text>
        </template>
      </el-table-column>

      <el-table-column label="审核状态" key="status" prop="status" align="left" :width="colWidths.status" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.status ?? '')" />
        </template>
      </el-table-column>
      <el-table-column
        label="关联危险作业"
        align="left"
        key="workStatus"
        prop="workStatus"
        :width="colWidths.workStatus"
        min-width="180"
        show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.workName ? row.workName : '-' }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="作业状态" align="left" key="workStatus" prop="workStatus" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.workStatus ? row.workStatus : '-' }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="论证结论" align="left" key="result" prop="result" :width="colWidths.result" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <el-text class="mx-1" :type="getReviewType(row.result)">
            {{ getReviewLabel(row.result) }}
          </el-text>
        </template>
      </el-table-column>
      <el-table-column
        label="动态审批"
        align="left"
        key="reviewCount"
        prop="reviewCount"
        :width="colWidths.reviewCount"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          <WithPermission :menu-code="'system:constructionPlan:approval'">
            <el-button link type="primary" @click="dynamicApproval(row)"> {{ row.reviewCount }}</el-button>
          </WithPermission>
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
        min-width="180" />
      <el-table-column label="备注" align="left" key="remark" prop="remark" :width="colWidths.remark" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.remark ? row.remark : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:constructionPlan:edit'">
            <el-button :disabled="['PASSED', 'IN_REVIEW'].includes(row.status)" link type="primary" @click="fileUpload('edit', row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:constructionPlan:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:constructionPlan:delete'">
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
      width="46%"
      class="max-h-48"
      destroy-on-close>
      <el-scrollbar max-height="610px">
        <div v-loading="addLoading" class="overflow-hidden">
          <el-form ref="formRef" :model="form" label-position="top" :rules="rules">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="关联危大工程清单" prop="planId">
                  <el-select v-model="form.planId" placeholder="请选择" clearable @change="handlePlanChange">
                    <el-option v-for="item in schemeOpts" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="方案名称" prop="name">
                  <el-input maxlength="50" clearable v-model="form.name" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="关联分部分项" prop="unitIds">
                  <el-tree-select
                    collapse-tags
                    collapse-tags-tooltip
                    :max-collapse-tags="3"
                    disabled
                    show-checkbox
                    multiple
                    filterable
                    clearable
                    ref="treeRef"
                    :data="unitList"
                    v-model="form.unitIds"
                    node-key="id"
                    :props="treeProps"
                    style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="关联危险作业" prop="workIds">
                  <el-select
                    v-model="form.workIds"
                    placeholder="请选择"
                    multiple
                    clearable
                    collapse-tags
                    collapse-tags-tooltip
                    :max-collapse-tags="2">
                    <el-option v-for="item in workIdDic" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="备注" prop="remark">
                  <el-input type="textarea" maxlength="800" show-word-limit v-model="form.remark" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="附件 " prop="schemeId" class="w-full">
                  <template #label> <span>附件</span><span class="text-[13px] text-[#c3c3c3] pl-2">仅支持上传pdf格式</span> </template>
                  <div class="w-full">
                    <FileUpload
                      :customModule="'SPECIAL_CONSTRUCTIONDESING'"
                      :showUploadBtn="true"
                      :org-id="orgId || ''"
                      :project-id="projectId || ''"
                      :limit="9"
                      :multiple="true"
                      :showDownload="false"
                      :file-type="['pdf']"
                      v-model="fileList">
                      <template #default>
                        <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                          <el-icon color="#dce3ec" size="35" class="el-icon--upload"><upload-filled /></el-icon>
                          <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                        </div>
                      </template>
                    </FileUpload>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 仅详情展示 -->
            <!-- <el-row :gutter="20" v-if="form.id && historyFileList?.length > 0">
              <el-col :span="24">
                <el-form-item label="历史上传：" class="w-full">
                  <FileUpload
                    :customModule="'SPECIAL_CONSTRUCTIONDESING'"
                    class="w-full"
                    :showDel="false"
                    :showUploadBtn="false"
                    :org-id="orgId || ''"
                    :project-id="projectId || ''"
                    :file-type="['pdf']"
                    v-model="historyFileList">
                    <template #default>
                      <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                        <el-icon color="#dce3ec" size="35" class="el-icon--upload"><upload-filled /></el-icon>
                        <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                      </div>
                    </template>
                  </FileUpload>
                </el-form-item>
              </el-col>
            </el-row> -->
          </el-form>
        </div>
      </el-scrollbar>
      <template #footer>
        <div class="dialog-footer" v-if="!addLoading">
          <el-button @click="dialogClose">取 消</el-button>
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
      class="min-h-2/4"
      @close="dialogClose">
      <el-scrollbar max-height="610px">
        <div v-loading="addLoading" class="px-4">
          <div class="detail-item pt-3">
            <el-row class="pb-6" v-if="getTitleType('projectName') || getTitleType('bidSectionName')">
              <el-col :span="12" v-if="getTitleType('projectName')">项目名称：{{ form.projectName ? form.projectName : '-' }}</el-col>
              <el-col :span="12" v-if="getTitleType('bidSectionName')">标段号：{{ form.orgCode ? form.orgCode : '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">关联方案编制计划：{{ form.name ? form.name : '-' }}</el-col>
              <el-col :span="12">方案名称：{{ form.name ? form.name : '-' }}</el-col>
            </el-row>
            <!-- <el-row class="pb-6">
              <el-col :span="24">关联分部分项：{{ unitName ? unitName : '-' }}</el-col>
            </el-row> -->
            <el-row class="pb-6">
              <el-col :span="12">关联危险作业：{{ workNames }}</el-col>
              <el-col :span="12">审核状态： {{ statusLabel }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">论证结论：{{ getReviewLabel(form.result) }}</el-col>
              <el-col :span="12">提交人：{{ form.createBy?.name || '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">提交时间：{{ form.createTime }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24">备注：{{ form?.remark || '-' }}</el-col>
            </el-row>
          </div>
          <el-row class="pb-3">
            <el-col :span="24">
              <p class="pb-3">附件：</p>
              <div v-if="fileList?.length > 0" class="detail-item">
                <p class="pt-3">{{ `${form.updateBy?.name || '-'}，${form.updateTime || '-'}` }}</p>
                <FileUpload
                  :showDel="false"
                  :customModule="'SPECIAL_CONSTRUCTIONDESING'"
                  :nameWidth="500"
                  :showUploadBtn="false"
                  :listBac="'#ffffff'"
                  :org-id="orgId || ''"
                  :project-id="projectId || ''"
                  :limit="1"
                  :showDownload="true"
                  :file-type="['pdf']"
                  v-model="fileList">
                  <template #default>
                    <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="35" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </div>
              <span v-else>{{ '-' }}</span>
            </el-col>
          </el-row>
          <el-row class="pb-3" :gutter="20" v-if="form.id && historyFileList?.length > 0">
            <el-col :span="24">
              <!-- 原 历史上传： -->
              <p class="pb-3">历史审核方案：</p>
              <div class="detail-item" v-for="(history, index) in historyFileList || []" :key="index">
                <!-- TODO 提交人，提交时间 -->
                <p class="pt-3">{{ `${history.createBy?.name || '-'}，${history.createTime || '-'}` }}</p>
                <FileUpload
                  :customModule="'SPECIAL_CONSTRUCTIONDESING'"
                  class="w-full"
                  :showDel="false"
                  :showUploadBtn="false"
                  :listBac="'#ffffff'"
                  :org-id="orgId || ''"
                  :project-id="projectId || ''"
                  :limit="1"
                  :file-type="['pdf']"
                  v-model="history.files">
                  <template #default>
                    <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="35" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </div>
            </el-col>
          </el-row>
          <!-- 关联分部分项 参考：系统中心 - 网格管理 - 详情（弹窗） - 关联单元划分 -->
          <el-row class="pb-6">
            <el-col :span="24">
              <p class="pb-3">关联分部分项：</p>
              <el-table :data="flatData" :span-method="handleSpanMethod" border>
                <el-table-column align="left" prop="unitName" label="单位工程" min-width="180" show-overflow-tooltip />
                <el-table-column align="left" prop="partName" label="分部工程" min-width="180" show-overflow-tooltip />
                <el-table-column align="left" prop="itemName" label="分项工程" min-width="180" show-overflow-tooltip />
              </el-table>
            </el-col>
          </el-row>
        </div>
      </el-scrollbar>
    </DefaultDialog>
    <onlineArgument ref="onlineArgumentRef" @updateList="getList" />
    <DynamicApproval ref="dynamicApprovalRef" @gitList="getList" />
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
import DictTag from '@/components/base/DictTag.vue';
import onlineArgument from '@/views/SystemByCenter/SafetyTechnology/component/onlineArgument.vue';
// import { defile } from '@/utils/jsencrypt';
import {
  objectToTagsEnum,
  download,
  // pdfViewByType,
  windowOpenOnlineLetter,
} from '@/utils/utils';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { UploadFilled } from '@element-plus/icons-vue';
import BasePagination from '@/components/base/BasePagination.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import DynamicApproval from './DynamicApproval.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { REVIEW_CONCLUSION, STATUS_TYPE } from '@/views/SystemByCenter/SafetyTechnology/component/Enumeration.js';
import {
  getBscSpecialSchemeList,
  addBscSpecialScheme,
  updateBscSpecialScheme,
  deleteBscSpecialScheme,
  getBscSpecialSchemeDetail,
} from '@/data/majorHazardousProjects/constructionPlan';
import { getProjectTypeList } from '@/data/management';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const TABLE_CONFIG_CODE = 'SPEC_CONST_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
import { getRiskUnitList } from '@/data/riskSource/module/unitDivision';
const formConfig = reactive([
  { label: '方案名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '审核状态', key: 'statusList', type: 'checkbox', options: STATUS_TYPE },
  {
    label: '关联危险作业',
    key: 'workIds',
    type: 'select',
    options: computed(() => workIdDic.value),
    props: { placeholder: '请选择', multiple: true, filterable: true, clearable: false },
  },
  //{ label: '状态', key: 'schemeName', type: 'input', props: { placeholder: '请输入' } },
  { label: '论证结论', key: 'resultList', type: 'checkbox', options: REVIEW_CONCLUSION },
]);
const workIdDic = ref([]);
const schemeOpts = ref([]);
import { getBscPreparationPlanList } from '@/data/majorHazardousProjects/planPreparationSchedule';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions, globalAuditStatusOptions } from '@/enums/global';
const dynamicApprovalRef = ref();
const rules = reactive({
  name: [{ required: true, message: '请输入方案名称', trigger: 'blur' }],
  planId: [{ required: true, message: '请选择关联危大工程清单', trigger: 'blur' }],
  workIds: [{ required: true, message: '请选择关联危险作业', trigger: 'blur' }],
  schemeId: [{ required: true, message: '请上传附件', trigger: 'blur' }],
  unitIds: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (form.value.unitIds?.length <= 0) {
          callback(new Error('请选择关联分部分项'));
        } else {
          callback(undefined);
        }
      },
    },
  ],
});
const selections = ref([]);
const single = ref(true);
const onlineArgumentRef = ref();
const historyFileList = ref([]);
const paginationParams = ref({ pageNumber: 1 });
const formRef = ref();
const totals = ref(0);
const tableData = ref([]);
const searchData = ref({
  sort: 'DESC',
});
const selectionIds = ref([]);
const dialogDetails = reactive({
  dialogVisible: false,
});
const fileList = ref([]);
const dialogObj = reactive({
  title: '',
  dialogVisible: false,
});

const flatData = ref([]);

const treeProps = {
  label: 'name',
  value: 'id',
  children: 'childrenList',
};
// const workNames = ref([]);
const unitName = ref('');
const unitList = ref([]);

const initState = {
  planId: '',
  name: '',
  workIds: [],
  schemeId: [],
  status: '',
  remark: '',
  result: '',
  unitIds: [],
};
const form = ref({ ...initState });
function handleQuery(params) {
  if (params.keywords) {
    searchData.value = { keywords: params.keywords };
  } else if (params) {
    let { sort } = searchData.value;
    searchData.value = { sort, ...params };
  } else {
    searchData.value = { ...searchData.value, ...params };
  }
  // paginationParams.value.pageNum = 1;
  getList();
}
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

const dynamicApproval = (row) => {
  if (dynamicApprovalRef.value) {
    dynamicApprovalRef.value.openDrawer(row, workIdDic.value);
  }
};

// 选择关联方案
const handlePlanChange = (planId) => {
  if (!planId) {
    form.value.name = '';
    return;
  }
  const selected = schemeOpts.value.find((opt) => opt.value === planId);
  if (selected) {
    form.value.name = selected.label;
    if (Array.isArray(selected.planUnitList)) {
      form.value.unitIds = selected.planUnitList.map((item) => item.unitId);
    } else {
      form.value.unitIds = [];
    }
  }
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
  await download('/system/bscSpecialScheme/downloadZip', ids);
};

// 新增、编辑
const fileUpload = (type, row) => {
  resetForm();
  const titleMap = {
    add: '新增方案',
    edit: '编辑方案',
  };
  dialogObj.dialogVisible = true;
  dialogObj.title = titleMap[type] || '';
  getSolutionList();
  getDicDataList();
  queryListTree();
  if (row) {
    getDetail(row.id);
  }
};

const getDetail = (id) => {
  updateTrrLoading(async () => {
    const { data } = await getBscSpecialSchemeDetail(id);
    Object.assign(form.value, data);
    if (data.schemeFile && data.schemeFile?.length > 0) {
      // schemeFile 改为数组返回
      fileList.value = data.schemeFile;
      form.value.schemeId = fileList.value.map((item) => item.id);
    } else {
      fileList.value = [];
    }
    if (data.files || data.schemeFile?.length > 0) {
      historyFileList.value = data.files;
    } else {
      historyFileList.value = [];
    }
    if (Array.isArray(data.planUnitList)) {
      unitName.value = data.planUnitList.map((item) => item.name).join(',');
    }

    const tree = data?.riskUnitTree || [];
    flatData.value = [];
    flatData.value = treeToArray(tree);
  });
};

function treeToArray(treeNodes) {
  const result = [];
  // 强制补全至3层（type0→type1→type2）
  const targetLevel = 3;

  // 生成指定type的占位节点
  const createPlaceholder = (parent, type) => {
    return {
      ...parent,
      id: `${parent.id}_placeholder_type${type}`,
      type: type, // 明确设置type为1或2
      name: '-',
      parentId: parent.parentId,
      childrenList: [],
    };
  };

  // 补全空节点的层级至3层（严格匹配type：0→1→2）
  const completeTo3Levels = (node, currentLevel) => {
    const level = currentLevel + 1;
    // 若当前节点无子节点且未达到3层，则补全
    if ((!node.childrenList || node.childrenList.length === 0) && level < targetLevel) {
      // 确定下一层的type（0→1，1→2）
      const nextType = node.type + 1;
      if (nextType <= 2) {
        const placeholder = createPlaceholder(node, nextType);
        node.childrenList = [placeholder];
        // 递归补全下一层
        completeTo3Levels(placeholder, level);
      }
    } else if (node.childrenList && node.childrenList.length > 0) {
      // 已有子节点则继续递归
      node.childrenList.forEach((child) => completeTo3Levels(child, level));
    }
  };

  // 处理原始数据：为所有type=0节点补全至3层
  const processedNodes = treeNodes.map((node) => {
    const copy = JSON.parse(JSON.stringify(node)); // 深拷贝
    if (copy.type === 0) {
      completeTo3Levels(copy, 0); // 从根节点（type=0）开始补全至3层
    }
    return copy;
  });

  // 遍历生成扁平数据，按type映射列
  const traverse = (node) => {
    const newNode = {
      ...node,
      unitName: node.type === 0 ? node.name : '-',
      partName: node.type === 1 ? node.name : '-',
      itemName: node.type === 2 ? node.name : '-',
    };
    delete newNode.childrenList;
    result.push(newNode);

    if (node.childrenList && node.childrenList.length > 0) {
      node.childrenList.forEach(traverse);
    }
  };

  processedNodes.forEach(traverse);

  return result;
}
// 处理单元格合并逻辑
const handleSpanMethod = ({ row, rowIndex, columnIndex }) => {
  const data = flatData.value;
  if (!data.length) return { rowspan: 1, colspan: 1 };

  const currentCode = row.code;
  const currentType = row.type;

  // 单位工程列（type=0）：合并所有子节点
  if (columnIndex === 0) {
    if (currentType === 0) {
      let rowspan = 1;
      for (let i = rowIndex + 1; i < data.length; i++) {
        // 子节点的code以当前code开头（包含多级子节点）
        if (data[i].code.startsWith(currentCode)) {
          rowspan++;
        } else {
          break;
        }
      }
      return { rowspan, colspan: 1 };
    } else {
      return { rowspan: 0, colspan: 0 };
    }
  }

  // 分部工程列（type=1）：合并其下属type=2节点
  if (columnIndex === 1) {
    if (currentType === 1) {
      let rowspan = 1;
      for (let i = rowIndex + 1; i < data.length; i++) {
        if (data[i].code.startsWith(currentCode)) {
          rowspan++;
        } else {
          break;
        }
      }
      return { rowspan, colspan: 1 };
    } else {
      return { rowspan: 0, colspan: 0 };
    }
  }

  // 分项工程列（type=2）：不合并
  if (columnIndex === 2) {
    return currentType === 2 ? { rowspan: 1, colspan: 1 } : { rowspan: 0, colspan: 0 };
  }

  return { rowspan: 1, colspan: 1 };
};

// 获取关联危险作业
const getDicDataList = async () => {
  getProjectTypeList({
    distinguishData: '',
    managementDifferentiation: 'DANGEROUS_WORK_TYPE',
    managementTypeName: '',
  }).then(({ data }) => {
    if (data && data?.length > 0) {
      // 过滤掉停用的危险作业类型
      const workData = data
        .filter((i) => i.status !== 0)
        .map((item) => {
          return {
            label: item.managementTypeName,
            value: item.id,
          };
        });
      workIdDic.value = workData;
    } else {
      workIdDic.value = [];
    }
  });
};

const openOnlineArgument = () => {
  windowOpenOnlineLetter();
};

const handleDetails = (row) => {
  dialogDetails.dialogVisible = true;
  getDetail(row.id);
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteBscSpecialScheme(id);
    getList();
  });
};
// 过滤单位工程施工工序
function filterOutType(data, childrenField = 'childrenList') {
  if (!Array.isArray(data)) return [];
  return data
    .filter((item) => item.type !== 3) // 过滤施工工序
    .map((item) => ({
      ...item,
      [childrenField]: filterOutType(item[childrenField], childrenField),
    }));
}

// 查询单元划分
const queryListTree = () => {
  wrapLoading(async () => {
    const { data } = await getRiskUnitList({
      projectId,
      orgId,
      orgIds: orgList.value.map((item) => item.id),
    });

    const tree = data?.data || [];
    const filteredTree = filterOutType(tree, 'childrenList');
    unitList.value = filteredTree;
  });
};

const dialogClose = () => {
  dialogObj.dialogVisible = false;
  resetForm();
};

const resetForm = () => {
  fileList.value = [];
  historyFileList.value = [];
  form.value = { ...initState };
  if (!formRef.value) return;
  formRef.value.resetFields();
};

const submitForm = () => {
  // schemeId 提交改为数组形式
  form.value.schemeId = fileList.value.map((item) => item.id);

  formRef.value?.validate((valid) => {
    if (valid) {
      form.value.orgId = orgId;
      updateTrrLoading(async () => {
        if (form.value.id) {
          const obj = {
            ...form.value,
            files: undefined,
          };
          await updateBscSpecialScheme(obj).then((data) => {
            if (data) {
              ElMessage.success('编辑成功');
            }
          });
        } else {
          form.value.orgId = orgId;
          form.value.projectId = projectId;
          await addBscSpecialScheme({ ...form.value }).then((data) => {
            if (data) {
              ElMessage.success('新增成功');
            }
          });
        }
        dialogObj.dialogVisible = false;
        getList();
        getDicDataList();
      });
    }
  });
};

// 获取方案编制计划列表
const getSolutionList = async () => {
  const obj = {
    pageNumber: 1,
    pageSize: 10,
    projectId: projectId || '',
    orgIds: orgList.value.map((item) => item.id),
    ...searchData.value,
  };
  const { rows } = await getBscPreparationPlanList(obj);
  schemeOpts.value = rows?.map((item) => {
    return {
      ...item,
      value: item.id,
      label: item.name,
    };
  });
};

const getList = () => {
  const obj = {
    orgId: orgId || '',
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    projectId: projectId || '',
    orgIds: orgList.value.map((item) => item.id),
    ...searchData.value,
  };
  wrapLoading(async () => {
    const { rows, total } = await getBscSpecialSchemeList(obj);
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

const statusLabel = computed(() => {
  return globalAuditStatusOptions?.options.find((item) => item.value === form.value.status)?.label;
});

// 计算关联危险作业名称
const workNames = computed(() => {
  if (form.value.workIds && Array.isArray(form.value.workIds)) {
    const names = form.value.workIds
      .map((id) => {
        const matchItem = workIdDic.value.find((item) => item.value === id);
        return matchItem ? matchItem.label : '-';
      })
      .join(',');
    return names;
  } else {
    return '-';
  }
});
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
  getDicDataList();
});
</script>
<style scoped lang="scss">
:deep(.el-upload) {
  width: 100% !important;
}
/* 表格内容居中 */
// :deep(.el-table__cell) {
//   text-align: center !important;
// }
.detail-item {
  margin-bottom: 10px;
  padding-left: 10px;
  padding-right: 10px;
  background-color: #fbfbfb;
  border-radius: 5px;
}
</style>
