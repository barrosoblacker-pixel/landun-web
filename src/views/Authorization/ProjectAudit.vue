<script setup lang="ts">
import type { RequestParams } from '@/data/projectAudit/projectAudit';
import { StatusEnum, ProjectAuditStatus } from '@/data/projectAudit/projectAudit';
import { ref, onMounted, reactive, computed } from 'vue';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum, arrayToTree } from '@/utils/utils';
import { SectionStatusOptions } from '@/data/selectionAudit/selectionAudit';
const projectTable = ref<RequestParams[]>();
import type { FormInstance, FormRules } from 'element-plus';
import {
  getProjectAudiList,
  getProjectAuditDetails,
  getProjectAuditInfo,
  deleteProjectAudit,
  projectAuditBatch,
  getDistrictTree,
} from '@/data/projectAudit/projectAuditApi';
import BasePagination from '@/components/base/BasePagination.vue';
import { defaultPageSizes } from '@/constants/app';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';

const { orgList } = storeToRefs(useSectionStore());
import type { ComponentProps } from 'vue-component-type-helpers';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const StatusTypeOptions: Record<string, toTagsType> = {
  WAITING: { type: 'warning', label: '待审核', class: 'customClass' },
  APPROVAL: { type: 'success', label: '已通过', class: 'customClass' },
  FAILED: { type: 'danger', label: '未通过', class: 'customClass' },
};
interface RawNode {
  id: string;
  parentId: string;
  name: string;
  type: string;
  children?: RawNode[] | null;
}
// 级联选择器节点结构，一般是 value、label、children
interface CascaderNode {
  id: string;
  label: string;
  children?: CascaderNode[];
}
const currentSearchParams = ref({ sort: 'DESC' });
const formConfig = reactive([
  {
    label: '地区',
    key: 'position',
    type: 'cascader',
    props: {
      props: {
        label: 'label',
        value: 'id',
        children: 'children',
        multiple: true,
        emitPath: false,
      },
      clearable: true,
      collapseTags: true,
      collapseTagsTooltip: true,
      options: computed(() => cascaderOptions.value),
    },
  },
  { label: '行业监管单位', key: 'industrySupervise', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '项目类型',
    key: 'projectType',
    type: 'cascader',
    props: {
      props: {
        label: 'managementTypeName',
        value: 'id',
        children: 'children',
        multiple: true,
        emitPath: false,
        checkStrictly: true,
      },
      options: computed(() => projectTypeList.value),
    },
  },
  // { label: '项目类型', key: 'projectType', type: 'input', props: { placeholder: '请输入' } },
  { label: '项目监管单位', key: 'projectSupervise', type: 'input', props: { placeholder: '请输入' } },
  { label: '项目名称', key: 'projectName', type: 'input', props: { placeholder: '请输入' } },
  { label: '审核状态', key: 'statusList', type: 'checkbox', options: SectionStatusOptions.options },
]) as ComponentProps<typeof SearchForm>['formConfig'];
// 省份列表
// const provincialList = ref<RegionVo[]>([]);
// 市级列表
// const cityList = computed(() => {
//   const data = provincialList.value.find((item) => item.id === form.value.provincial);
//   return data?.children ?? [];
// });
const dialogObjAudit = reactive({
  dialogVisible: false,
  dialogTitle: '项目审核',
});

const dialogObjDetail = reactive({
  dialogVisible: false,
  dialogTitle: '详情',
});
const cascaderOptions = ref<CascaderNode[]>([]);
const rules = reactive<FormRules<RequestParams>>({
  status: [{ required: true, message: '请选择', trigger: 'blur' }],
});

const projectFormRef = ref<FormInstance>();
function sortChange(data: { order: string }) {
  if (!data.order) {
    return;
  }
  const sortOrder = data.order as keyof typeof SORT_MAP;
  currentSearchParams.value.sort = SORT_MAP[sortOrder];
  getList();
}
const initState = {
  auditStatus: '',
  position: '', // 地区
  projectType: '', // 项目类型
  projectName: '', // 项目名称
  industrySupervise: '', // 行业监管单位
  status: '' as StatusEnum,
  remark: '',
  createTime: '',
  pageNumber: 1,
  pageSize: 10,
  total: 0,
};

const projectForm = ref<RequestParams>({
  ...initState,
});
const dialogLoading = ref(false);

const selectedUsers = ref<RequestParams[]>([]);

// 审核
const handleEdit = async (id: string | number) => {
  dialogLoading.value = true;
  dialogObjAudit.dialogVisible = true;
  const data = await getProjectAuditDetails(id);
  const initialValues = {
    status: '',
    remark: '',
  };
  projectForm.value.auditStatus = data.status;
  if (data) {
    Object.assign(projectForm.value, data, initialValues);
    dialogLoading.value = false;
  }
};

const handleSearch = (params: Record<string, FormValueType> | undefined) => {
  const obj = { searchValue: '' };
  if (params?.keywords) {
    obj.searchValue = params.keywords;
  }
  currentSearchParams.value = { ...obj, ...params, sort: currentSearchParams.value.sort };
  paginationParams.value.pageNumber = 1;
  getList();
};

// 详情
const handleDetails = async (id: string | number) => {
  dialogLoading.value = true;
  dialogObjDetail.dialogVisible = true;
  const data = await getProjectAuditDetails(id);
  if (data) {
    Object.assign(projectForm.value, data);
    dialogLoading.value = false;
  }
};

const dialogCloseDetail = () => {
  dialogObjDetail.dialogVisible = false;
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

function convertToCascaderData(nodes: RawNode[]): CascaderNode[] {
  return nodes.map((node) => {
    const cascaderNode: CascaderNode = {
      id: node.id,
      label: node.name,
    };
    if (node.children && node.children.length > 0) {
      cascaderNode.children = convertToCascaderData(node.children);
    }
    return cascaderNode;
  });
}

const getDeviceTypeList = () => {
  getDistrictTree().then((res) => {
    const children = res.data[0].children || [];
    /* eslint-disable */ // @ts-ignore
    cascaderOptions.value = convertToCascaderData(children);
  });
};

const resetForm = (formEl: FormInstance | undefined) => {
  dialogObjAudit.dialogVisible = false;
  projectForm.value = { ...initState };
  if (!formEl) return;
  formEl.resetFields();
};

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  await formEl.validate(async (valid) => {
    if (valid) {
      dialogLoading.value = true;
      projectForm.value.position = null;
      getProjectAuditInfo({ ...projectForm.value })
        .then(() => {
          dialogLoading.value = false;
          dialogObjAudit.dialogVisible = false;
          getList();
        })
        .catch(() => {
          dialogLoading.value = false;
          dialogObjAudit.dialogVisible = false;
        });
    } else {
      dialogLoading.value = false;
    }
  });
};

const dialogCloseAudit = () => {
  dialogObjAudit.dialogVisible = false;
  projectForm.value = { ...initState };
  if (projectFormRef.value) {
    projectFormRef.value.resetFields();
  }
};

// 批量审核
const handleBatchDel = async () => {
  const ids = selectedUsers.value.map((user) => user.id!) as string[];
  projectAuditBatch(ids).then(() => {
    getList();
  });
};

// 处理表格选择变化
const handleSelectionChange = (val: RequestParams[]) => {
  selectedUsers.value = val;
};

const canDelete = computed(() => {
  if (selectedUsers.value.length < 1) return false;
  const ineligibleStatusExists = selectedUsers.value.some((type) => type.status !== StatusEnum.WAITING);
  return !ineligibleStatusExists;
});

const displayStatus = computed(() => {
  const status = projectForm.value.status;
  if (!status) return '-';
  const found = ProjectAuditStatus?.find((item) => item.value === status);
  return found ? found.label : '-';
});

const displayAuditStatus = computed(() => {
  const status = projectForm.value.auditStatus;
  if (!status) return '-';
  const found = ProjectAuditStatus?.find((item) => item.value === status);
  return found ? found.label : '-';
});

const getList = () => {
  wrapLoading(async () => {
    const { rows, total } = await getProjectAudiList({
      ...paginationParams.value,
      orgIds: orgList.value?.length ? orgList.value.map((item) => item.id ?? '') : undefined,
      ...currentSearchParams.value,
    });
    projectTable.value = rows;
    initState.total = total;
  });
};
// 查询项目类型
const projectTypeList = ref();
const managementListFunc = () => {
  managementList({ managementDifferentiation: 'PROJECT' }).then((res) => {
    projectTypeList.value = arrayToTree(res.data || []);
    projectTypeList.value = projectTypeList.value.filter((item) => item.children && item.children.length > 0);
  });
};
onMounted(async () => {
  getList();
  getDeviceTypeList();
  managementListFunc();
  // const [DistrictTree, projectType] = await Promise.all([getDistrictTree(), getProjectTypeList()]);
  // provincialList.value = DistrictTree?.data?.[0]?.children ?? [];
  // projectTypeList.value = projectType.data ?? [];
});
</script>
<template>
  <div class="p-4 flex flex-col h-full w-full">
    <SearchForm :form-config="formConfig" @search="handleSearch" placeholder="项目名称/姓名">
      <template #buttonGroup>
        <el-button class="mb-4" type="primary" v-permission="'system:projectAudit:batchDel'" plain @click="handleBatchDel" :disabled="!canDelete"
          >批量审核</el-button
        >
      </template>
    </SearchForm>
    <el-table
      class="flex-1"
      :data="projectTable"
      @selection-change="handleSelectionChange"
      ref="tableRef"
      v-loading="loading"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      @sort-change="sortChange">
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column align="center" label="序号" width="55" type="index" fixed />
      <el-table-column label="地区" align="center" key="position" prop="position" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.position ? scope.row.position : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="行业监管单位" align="center" key="industrySupervise" prop="industrySupervise" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.industrySupervise ? scope.row.industrySupervise : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="项目类型" align="center" key="projectType" prop="projectType" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectType ? scope.row.projectType : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="项目监管单位" align="center" key="projectSupervise" prop="projectSupervise" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectSupervise ? scope.row.projectSupervise : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="项目名称" align="center" key="projectName" prop="projectName" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审核状态" align="center" key="status" prop="status" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag v-if="row.status" round :options="objectToTagsEnum(StatusTypeOptions)" :value="row?.status" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="申请人" align="center" key="createBy" prop="createBy" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.createBy ? scope.row.createBy?.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="申请时间" align="center" prop="createTime" min-width="200" how-overflow-tooltip sortable></el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            v-permission="'system:projectAudit:edit'"
            :disabled="[StatusEnum.APPROVAL, StatusEnum.FAILED].includes(scope.row.status)"
            @click="handleEdit(scope.row.id)"
            >审核</el-button
          >
          <el-button link type="primary" v-permission="'system:projectAudit:details'" @click="handleDetails(scope.row.id)">详情 </el-button>
          <el-button
            link
            type="danger"
            v-permission="'system:projectAudit:del'"
            @click="handleDelete(scope.row.id)"
            :disabled="scope.row.status === 'WAITING'"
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
      width="40%">
      <div v-loading="dialogLoading">
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12"> 地区：{{ projectForm.position ? projectForm.position : '-' }}</el-col>
            <el-col :span="12"> 行业监管单位：{{ projectForm.industrySupervise ? projectForm.industrySupervise : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 项目类型： {{ projectForm.projectType ? projectForm.projectType : '-' }}</el-col>
            <el-col :span="12"> 项目监管单位： {{ projectForm.projectSupervise ? projectForm.projectSupervise : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 项目名称：{{ projectForm.projectName ? projectForm.projectName : '-' }}</el-col>
            <el-col :span="12"> 审核状态： {{ displayAuditStatus }} </el-col>
          </el-row>
          <el-row>
            <el-col :span="12"> 申请人： {{ projectForm.createBy ? projectForm.createBy?.name : '-' }}</el-col>
            <el-col :span="12"> 申请时间： {{ projectForm.createTime ? projectForm.createTime : '-' }} </el-col>
          </el-row>
        </div>
        <el-form ref="projectFormRef" :model="projectForm" label-position="top" :rules="rules">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="审核结果" prop="status">
                <el-select v-model="projectForm.status" placeholder="请选择">
                  <el-option label="通过" value="APPROVAL" />
                  <el-option label="不通过" value="FAILED" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="说明">
                <el-input v-model="projectForm.remark" type="textarea" placeholder="请输入" maxlength="800" show-word-limit />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer v-if="!dialogLoading">
        <div class="dialog-footer">
          <el-button @click="resetForm(projectFormRef)">取消</el-button>
          <el-button type="primary" @click="submitForm(projectFormRef)"> 确定 </el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="dialogObjDetail.dialogTitle"
      @close="dialogCloseDetail"
      v-model="dialogObjDetail.dialogVisible"
      width="43%"
      style="height: 60vh">
      <div v-loading="dialogLoading" class="px-4 pt-2">
        <el-row>
          <el-col :span="24">申请信息</el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12">地区：{{ projectForm.position ? projectForm.position : '-' }}</el-col>
            <el-col :span="12">行业监管单位：{{ projectForm.industrySupervise ? projectForm.industrySupervise : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">项目类型：{{ projectForm.projectType ? projectForm.projectType : '-' }}</el-col>
            <el-col :span="12">项目监管单位：{{ projectForm.projectSupervise ? projectForm.projectSupervise : '-' }}</el-col>
          </el-row>

          <el-row class="pb-6">
            <el-col :span="12">项目名称：{{ projectForm.projectName ? projectForm.projectName : '-' }}</el-col>
            <el-col :span="12">审核状态：{{ displayStatus }}</el-col>
          </el-row>
          <el-row>
            <el-col :span="12">申请人：{{ projectForm.createBy ? projectForm.createBy?.name : '-' }}</el-col>
            <el-col :span="12">申请时间：{{ projectForm.createTime ? projectForm.createTime : '-' }}</el-col>
          </el-row>
        </div>
        <el-row>
          <el-col :span="24">审核信息</el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12">审核结果：{{ displayStatus }}</el-col>
            <el-col :span="12">审核人：{{ projectForm.updateBy ? projectForm.updateBy?.name : '-' }}</el-col>
          </el-row>
          <!-- 单位名称仅在非项目管理时显示 -->
          <el-row class="pb-6">
            <el-col :span="24">审核时间：{{ projectForm.updateTime ? projectForm.updateTime : '-' }}</el-col>
          </el-row>

          <el-row>
            <el-col :span="24">说明：{{ projectForm.remark ? projectForm.remark : '-' }}</el-col>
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
.details-box {
  margin: 15px 0;
  padding: 16px;
  border-radius: 10px;
  background-color: #f8f9fa;
}

// :deep(.el-loading-mask) {
//   height: 54vh !important;
// }
</style>
