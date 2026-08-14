<script setup lang="ts">
// 标段审核
import type { RequestParams, OrgLogo } from '@/data/selectionAudit/selectionAudit';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum } from '@/utils/utils';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { StatusEnum, SectionType, SectionAuditStatus, SectionOptions, SectionStatusOptions } from '@/data/selectionAudit/selectionAudit';
import { ref, onMounted, reactive, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
const userManageTable = ref<RequestParams[]>();
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import type { FormInstance, FormRules } from 'element-plus';
import { getProjectList } from '@/data/projectAccess';
import {
  getSelectionAuditList,
  getSelectionAuditDetails,
  getSelectionAuditInfo,
  deleteProjectAudit,
  getSelectionAuditBatch,
} from '@/data/selectionAudit/selectionAuditApi';
import { defaultPageSizes } from '@/constants/app';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import type { ComponentProps } from 'vue-component-type-helpers';
const { loading, wrapLoading } = useLoading();
const StatusTypeOptions: Record<string, toTagsType> = {
  WAITING: { type: 'warning', label: '待审核', class: 'customClass' },
  APPROVAL: { type: 'success', label: '已通过', class: 'customClass' },
  FAILED: { type: 'danger', label: '未通过', class: 'customClass' },
};
const dialogObjAudit = reactive({
  dialogVisible: false,
  dialogTitle: '标段审核',
});

const dialogObjDetail = reactive({
  dialogVisible: false,
  dialogTitle: '详情',
});

const fileList = ref<OrgLogo[]>([]);

const rules = reactive<FormRules<RequestParams>>({
  status: [{ required: true, message: '请选择', trigger: 'blur' }],
});

const initState = {
  childOrgList: [],
  orgLogo: {} as OrgLogo,
  type: '', // 标段类型
  code: '', // 标段号
  name: '', // 单位名称
  logoFileId: '', //logo图片id
  projectName: '', // 项目名称
  status: '' as StatusEnum, //审核状态
  remark: '',
  createTime: '',
  pageNumber: 1,
  pageSize: 10,
  total: 0,
};
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const lotForm = ref<RequestParams>({ ...initState });
const dialogLoading = ref(false);
const lotFormRef = ref<FormInstance>();

const formConfig = reactive([
  {
    label: '项目名称',
    key: 'projectIds',
    type: 'select',
    props: { placeholder: '请选择', multiple: true, filterable: true, collapseTags: true, collapseTagsTooltip: true },
    options: computed(() => projectList.value),
  },
  { label: '标段类型', key: 'typeList', type: 'checkbox', options: SectionOptions.options },
  { label: '标段号', key: 'code', type: 'input', props: { placeholder: '请输入' } },
  { label: '单位名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '审核状态', key: 'statusList', type: 'checkbox', options: SectionStatusOptions.options },
  {
    label: '申请时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
]) as ComponentProps<typeof SearchForm>['formConfig'];

const currentSearchParams = ref<Record<string, FormValueType>>({ sort: 'DESC' });
const selectedUsers = ref<RequestParams[]>([]);

// 项目列表
const projectList = ref<{ value: string; label: string }[]>([]);
// const users = ref<UserManage[]>([]);

// 编辑
const handleEdit = async (id: string | number) => {
  dialogLoading.value = true;
  dialogObjAudit.dialogVisible = true;
  const data = await getSelectionAuditDetails(id);
  const initialValues = {
    status: '',
    remark: '',
  };
  if (data) {
    Object.assign(lotForm.value, data, initialValues);
    if (data.orgLogo) {
      fileList.value.push(data.orgLogo);
    }
    dialogLoading.value = false;
  }
};

// 详情
const handleDetails = async (id: string | number) => {
  dialogLoading.value = true;
  dialogObjDetail.dialogVisible = true;
  const data = await getSelectionAuditDetails(id);
  if (data) {
    Object.assign(lotForm.value, data);
    if (data.orgLogo) {
      fileList.value.push(data.orgLogo);
    }
    dialogLoading.value = false;
  }
};
function sortChange(data: { order: string }) {
  if (!data.order) {
    return;
  }
  const sortOrder = data.order as keyof typeof SORT_MAP;
  currentSearchParams.value.sort = SORT_MAP[sortOrder];
  getList();
}
const dialogCloseDetail = () => {
  dialogObjDetail.dialogVisible = false;
  fileList.value = [];
};

// 删除
const handleDelete = async (id: string | number) => {
  ElMessageBox.confirm('是否确认删除本条数据?', '提示', { type: 'warning' }).then(async () => {
    await deleteProjectAudit(id).then(() => {
      ElMessage.success('删除成功');
      getList();
    });
  });
};

const resetForm = (formEl: FormInstance | undefined) => {
  dialogObjAudit.dialogVisible = false;
  lotForm.value = { ...initState };
  if (!formEl) return;
  formEl.resetFields();
};

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  await formEl.validate(async (valid) => {
    dialogObjAudit.dialogVisible = true;
    if (valid) {
      dialogLoading.value = true;
      getSelectionAuditInfo({ ...lotForm.value })
        .then(() => {
          dialogObjAudit.dialogVisible = false;
          getList();
        })
        .catch(() => {
          dialogObjAudit.dialogVisible = false;
        });
    } else {
      dialogLoading.value = false;
    }
  });
};

const handleSearch = (params: Record<string, FormValueType> | undefined) => {
  const obj = { searchValue: '', startTime: '', endTime: '' };
  if (params?.keywords) {
    obj.searchValue = params.keywords;
  } else if (params?.createTime) {
    obj.startTime = params.createTime[0];
    obj.endTime = params.createTime[1];
  }
  const requestParams: Record<string, FormValueType> = { ...obj, ...params, sort: currentSearchParams.value.sort };
  if ('createTime' in requestParams) {
    delete requestParams.createTime;
  }
  currentSearchParams.value = requestParams;
  paginationParams.value.pageNumber = 1;
  getList();
};

const dialogCloseAudit = () => {
  dialogObjAudit.dialogVisible = false;
  lotForm.value = { ...initState };
  fileList.value = [];
  if (lotFormRef.value) {
    lotFormRef.value.resetFields();
  }
};

// 批量审核
const handleBatchDel = async () => {
  const ids = selectedUsers.value.map((user) => user.id!) as string[];
  getSelectionAuditBatch(ids).then(() => {
    getList();
  });
};

// 处理表格选择变化
const handleSelectionChange = (val: RequestParams[]) => {
  selectedUsers.value = val;
};

const getList = () => {
  wrapLoading(async () => {
    const { rows, total } = await getSelectionAuditList({
      ...paginationParams.value,
      ...currentSearchParams.value,
    });
    userManageTable.value = rows;
    initState.total = total;
  });
};
// 查询项目类型
// const projectTypeList = ref();
// const managementListFunc = () => {
//   managementList({ managementDifferentiation: 'PROJECT' }).then((res) => {
//     projectTypeList.value = arrayToTree(res.data || []);
//     projectTypeList.value = projectTypeList.value.filter((item) => item.children && item.children.length > 0);
//   });
// };
const queryProjectList = async () => {
  await getProjectList().then((res) => {
    if (res.data) {
      projectList.value = res.data.map((item) => {
        return {
          value: item.id,
          label: item.name,
        };
      });
    }
  });
};
onMounted(() => {
  getList();
  // managementListFunc();
  queryProjectList();
});

const displayStatus = computed(() => {
  const status = lotForm.value.status;
  if (!status) return '-';
  const found = SectionAuditStatus?.find((item) => item.value === status);
  return found ? found.label : '-';
});

const canDelete = computed(() => {
  if (selectedUsers.value.length < 1) return false;
  const ineligibleStatusExists = selectedUsers.value.some((type) => type.status !== StatusEnum.WAITING);
  return !ineligibleStatusExists;
});

const orgLogStatus = computed(() => {
  const status = lotForm.value.type;
  if (!status) return '-';
  const found = SectionType?.find((item) => item.value === status);
  return found ? found.label : '-';
});
</script>
<template>
  <div class="w-full h-full overflow-hidden flex flex-col p-4">
    <SearchForm placeholder="项目名称/标段号/单位名称/姓名" :form-config="formConfig" @search="handleSearch">
      <template #buttonGroup>
        <el-button class="mb-4" type="primary" v-permission="'system:selectionAudit:batchDel'" plain @click="handleBatchDel" :disabled="!canDelete"
          >批量审核</el-button
        >
      </template>
    </SearchForm>

    <el-table
      class="flex-1"
      :data="userManageTable"
      @selection-change="handleSelectionChange"
      ref="tableRef"
      v-loading="loading"
      @sort-change="sortChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="50" align="center" fixed />
      <el-table-column align="center" label="序号" width="55" type="index" fixed />
      <el-table-column
        fixed
        label="申请接入项目"
        align="center"
        key="projectName"
        prop="projectName"
        min-width="250"
        show-overflow-tooltip
        v-if="getTitleType('projectName')">
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="标段类型" align="center" key="type" prop="type" min-width="120" show-overflow-tooltip>
        <template #default="scope">
          {{ SectionType.find((item) => item.value === scope.row.type)?.label || '-' }}
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="center"
        key="code"
        prop="code"
        min-width="120"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row.code ? scope.row.code : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="单位名称" align="center" key="name" prop="name" min-width="250" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.name ? scope.row.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审核状态" align="center" key="status" prop="status" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag v-if="row.status" round :options="objectToTagsEnum(StatusTypeOptions)" :value="row?.status" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="申请人" align="center" key="postName" prop="postName" min-width="120" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.createBy ? scope.row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="申请时间" align="center" prop="createTime" min-width="160" how-overflow-tooltip sortable></el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            v-permission="'system:selectionAudit:audit'"
            link
            type="primary"
            :disabled="[StatusEnum.APPROVAL, StatusEnum.FAILED].includes(scope.row.status)"
            @click="handleEdit(scope.row.id)"
            >审核</el-button
          >
          <el-button link type="primary" v-permission="'system:selectionAudit:details'" @click="handleDetails(scope.row.id)">详情 </el-button>
          <el-button
            link
            type="danger"
            v-permission="'system:selectionAudit:del'"
            @click="handleDelete(scope.row.id)"
            :disabled="scope.row.status === StatusEnum.WAITING"
            >删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :page-sizes="defaultPageSizes"
      :total="initState.total"
      @change="() => getList()" />

    <!-- 审核 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="dialogObjAudit.dialogTitle"
      @close="dialogCloseAudit"
      v-model="dialogObjAudit.dialogVisible"
      width="38%">
      <el-scrollbar max-height="500px">
        <div v-loading="dialogLoading" class="overflow-x-hidden">
          <div class="details-box">
            <el-row :gutter="20" class="pb-6">
              <el-col :span="12" class="truncate">
                申请接入项目：
                <el-tooltip class="name-truncate" effect="dark" :content="lotForm.projectName" placement="top-start">
                  {{ lotForm.projectName ? lotForm.projectName : '-' }}
                </el-tooltip>
              </el-col>
              <el-col :span="12"> 标段类型：{{ orgLogStatus }}</el-col>
            </el-row>
            <el-row :gutter="20" class="pb-6">
              <el-col :span="12"> 标段号： {{ lotForm.code ? lotForm.code : '-' }}</el-col>
              <el-col :span="12"> 单位名称： {{ lotForm.name ? lotForm.name : '-' }}</el-col>
            </el-row>
            <el-row :gutter="20" class="pb-6">
              <el-col :span="12" class="truncate" v-if="!['CONSTRUCTION_COMPANY_SECTION', 'CONSTRUCTION_SECTION'].includes(lotForm.type || '')">
                监管施工标段： {{ lotForm.childOrgList?.length ? lotForm.childOrgList.join(', ') : '-' }}</el-col
              >
              <el-col :span="12"> 申请人： {{ lotForm.createBy ? lotForm.createBy?.name : '-' }}</el-col>
            </el-row>
            <el-row :gutter="20" class="pb-6">
              <el-col :span="12"> 申请时间： {{ lotForm.createTime ? lotForm.createTime : '-' }} </el-col>
            </el-row>
            <el-row>
              <el-col :span="12">
                LOGO：
                <FileUpload
                  v-if="fileList?.length != 0"
                  :disabled="true"
                  :project-id="''"
                  :org-id="''"
                  :upload-type="'picture'"
                  v-model="fileList"
                  :limit="1"
                  :file-type="['png', 'jpeg', 'jpg']" />
                <span v-else>{{ '-' }}</span>
              </el-col>
            </el-row>
          </div>

          <el-form ref="lotFormRef" :model="lotForm" label-position="top" :rules="rules">
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="审核结果" prop="status">
                  <el-select v-model="lotForm.status" placeholder="请选择">
                    <el-option label="通过" value="APPROVAL" />
                    <el-option label="不通过" value="FAILED" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="说明">
                  <el-input maxlength="800" show-word-limit v-model="lotForm.remark" type="textarea" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-scrollbar>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="resetForm(lotFormRef)">取消</el-button>
          <el-button type="primary" @click="submitForm(lotFormRef)"> 确定 </el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="dialogObjDetail.dialogTitle"
      @close="dialogCloseDetail"
      v-model="dialogObjDetail.dialogVisible"
      width="38%">
      <div v-loading="dialogLoading">
        <el-row>
          <el-col :span="24">申请信息</el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12"
              >申请接入项目：
              <el-tooltip class="name-truncate" effect="dark" :content="lotForm.projectName" placement="top-start">
                {{ lotForm.projectName ? lotForm.projectName : '-' }}
              </el-tooltip></el-col
            >
            <el-col :span="12">标段类型：{{ orgLogStatus }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">标段号：{{ lotForm.code ? lotForm.code : '-' }}</el-col>
            <el-col :span="12">单位名称：{{ lotForm.name ? lotForm.name : '-' }}</el-col>
          </el-row>

          <el-row class="pb-6">
            <el-col :span="12" v-if="!['CONSTRUCTION_COMPANY_SECTION', 'CONSTRUCTION_SECTION'].includes(lotForm.type || '')"
              >监管施工标段：{{ lotForm.childOrgList?.length ? lotForm.childOrgList.join(', ') : '-' }}</el-col
            >

            <el-col :span="12">申请人：{{ lotForm.createBy ? lotForm.createBy?.name : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <!-- <el-col :span="12">申请人：{{ lotForm.createBy ? lotForm.createBy?.name : '-' }}</el-col> -->
            <el-col :span="24">申请时间：{{ lotForm.createTime ? lotForm.createTime : '-' }}</el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              LOGO：
              <FileUpload
                v-if="fileList?.length != 0"
                :disabled="true"
                :project-id="''"
                :org-id="''"
                :upload-type="'picture'"
                v-model="fileList"
                :limit="1"
                :file-type="['png', 'jpeg', 'jpg']" />
              <span v-else>{{ '-' }}</span>
            </el-col>
          </el-row>
        </div>
        <el-row>
          <el-col :span="24">审核信息</el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12">审核结果：{{ displayStatus }}</el-col>
            <el-col :span="12">审核人：{{ lotForm.updateBy ? lotForm.updateBy?.name : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="24">审核时间：{{ lotForm.updateTime ? lotForm.updateTime : '-' }}</el-col>
          </el-row>

          <el-row>
            <el-col :span="24">说明：{{ lotForm.remark ? lotForm.remark : '-' }}</el-col>
          </el-row>
        </div>
      </div>
    </DefaultDialog>
  </div>
</template>

<script setup name="User" lang="ts"></script>

<style lang="scss" scoped>
.has,
.el-tag.el-tag--success.is-hit {
  border-color: #08c4a3 !important;
  color: #08c4a3;
}
.wait,
.el-tag.el-tag--success.is-hit {
  border-color: #ff8726 !important;
}
:deep(.hide-scrollbar) {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.danger,
.el-tag.el-tag--success.is-hit {
  border-color: #ff3c3c !important;
  color: #ff3c3c;
}
.btn {
  :deep(.el-form-item__content) {
    display: flex;
    justify-content: center;
  }
}
.details-box {
  margin: 15px 0;
  padding: 16px;
  border-radius: 10px;
  background-color: #f8f9fa;
}
.name-truncate {
  display: inline-block;
  max-width: 150px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
