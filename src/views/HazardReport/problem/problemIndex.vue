<template>
  <div class="w-full h-full overflow-hidden p-20px flex flex-col">
    <!-- 查询条件 -->
    <SearchForm :title="'问题下发'" :formConfig="filterConfig" placeholder="问题编号" @search="searchRewards">
      <template #buttonGroup>
        <div>
          <WithPermission :menuCode="'system:problem:derive'">
            <el-button type="primary" plain @click="goAwardGrantsExport">台账导出</el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:problem:dispenseWith'">
            <el-button type="primary" @click="goNoParamProblem" :disabled="!isButtonEnabled"> 无需下发 </el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:problem:delete'">
            <el-button type="danger" plain @click="choiceProblemDelete">批量删除</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <!-- 表格 -->
    <el-table
      v-if="tableConfigReady"
      :data="tableData"
      style="width: 100%; flex: 1"
      v-loading="rewardsDangerLoading"
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      class="no-border-table"
      border>
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        align="left"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName"
        v-if="getTitleType('projectName')"
        min-width="150"
        show-overflow-tooltip />
      <el-table-column
        align="left"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode"
        v-if="getTitleType('bidSectionName')"
        min-width="150"
        show-overflow-tooltip />
      <el-table-column align="left" property="issueNumber" :width="colWidths.issueNumber" label="问题编号" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row.issueNumber ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" property="categoryName" :width="colWidths.categoryName" label="隐患类别" min-width="200" show-overflow-tooltip />
      <el-table-column
        align="left"
        property="problemStatus"
        :width="colWidths.problemStatus"
        label="问题下发状态"
        min-width="150"
        show-overflow-tooltip>
        <template #default="{ row }">
          <!--  "READY","待下发"   "FINISH","已下发"  "NONEED","无需下发" -->
          <DictTag round :options="objectToTagsEnum(StatusTypeOptions)" :value="row?.problemStatus" />
        </template>
      </el-table-column>
      <el-table-column align="left" property="issuedPerson" :width="colWidths.issuedPerson" label="下发人" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row.issuedPerson ? scope.row.issuedPerson : '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        property="issuedTime"
        :width="colWidths.issuedTime"
        label="下发时间"
        sortable
        min-width="200"
        show-overflow-tooltip>
        <template #default="scope">
          {{ scope.row.issuedTime ? scope.row.issuedTime : '-' }}
        </template>
      </el-table-column>
      <el-table-column fixed="right" align="left" property="id" label="操作" width="200" :resizable="false">
        <template #default="scope">
          <!-- FINISH已下发 -->
          <WithPermission :menuCode="'system:problem:Rectification'">
            <el-button
              v-show="sectionInfo.isOwnSection"
              link
              type="primary"
              size="small"
              :disabled="scope.row.problemStatus == 'FINISH' || scope.row.problemStatus == 'NONEED'"
              @click="open(scope.row)"
              >整改下发</el-button
            >
          </WithPermission>

          <WithPermission :menuCode="'system:problem:details'">
            <el-button link type="primary" size="small" @click="detailsProblem(scope.row)">详情</el-button>
          </WithPermission>

          <!-- READY待下发 -->
          <WithPermission :menuCode="'system:problem:delete'">
            <el-button
              v-show="sectionInfo.isOwnSection"
              link
              type="danger"
              :disabled="scope.row.problemStatus != 'READY' ? false : true"
              @click="problemDelete(scope.row)">
              删除</el-button
            >
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      :total="total"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      @change="getList" />
    <!-- 整改下发 -->
    <IssueRectificatio @close="getList" ref="issueRectificatioRef"></IssueRectificatio>
    <problemDetail ref="problemDetailref" :data="detailForm"></problemDetail>

    <!-- 无需下发整改说明 -->
    <DefaultDialog
      destroy-on-close
      ref="submitAuditDialogRef"
      title="无需下发整改说明"
      v-model="dialogVisible"
      width="40%"
      :before-close="cancelFunc">
      <el-form ref="formRef" :model="form" label-position="top" class="font-norma">
        <el-form-item prop="remake" label="说明" :rules="[{ required: true, trigger: 'blur', message: '请输入' }]">
          <el-input
            type="textarea"
            :autosize="{ minRows: 3, maxRows: 5 }"
            maxlength="10000"
            show-word-limit
            clearable
            v-model="form.remake"
            placeholder="请输入" />
        </el-form-item>
        <el-form-item class="col-span-2 w-full" prop="fileIds">
          <template #label> 图片 <el-text type="info" size="small">仅支持上传 jpeg/jpg/png 格式文件</el-text> </template>
          <FileUpload upload-type="picture" :file-type="['png', 'jpeg', 'jpg']" :limit="9" v-model="form.fileIds" />
        </el-form-item>
      </el-form>
      <!-- </div> -->
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancelFunc">取 消</el-button>
          <el-button type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useLoading } from '@/composables/useLoading';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
// ElCascader,
import IssueRectificatio from './components/issueRectificatio.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import DictTag from '@/components/base/DictTag.vue';
import { getTitleType } from '@/utils/titleTypeShow';

import { useUserStore } from '@/store/userStore';
import { download, objectToTagsEnum } from '@/utils/utils';
import problemDetail from './components/problemDetail.vue';
import { getParamProblemList, getConfigList, deleteParamProblem, editParamProblem } from '@/data/hazardReport/problemApi';
import { onMounted, reactive, ref, watch, computed, inject } from 'vue';
const { loading: rewardsDangerLoading, wrapLoading: rewardsSubmitLoading } = useLoading();
const { userIdentity } = useUserStore();
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
import { storeToRefs } from 'pinia';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'PROBLEM_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, _oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const StatusTypeOptions = {
  READY: { type: 'primary', label: '待下发' },
  FINISH: { type: 'success', label: '已下发' },
  NONEED: { type: 'info', label: '无需下发' },
};
import { IssueStatusOptions } from '@/views/FundManagement/component/enum';
// const prompt = '1、支持批量选择；\n2、仅支持对状态为待下发的状态操作';
const problemDetailref = ref(null); // 详情
const total = ref(0); // 总条数
const detailForm = ref({}); // 详情
const ids = ref([]);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const queryParams = ref({
  // issueNumber: '', // 问题编号
  // issuedPerson: '', // 下发人
  // startDate: '', // 发放开始时间
  // endDate: '', // 发放结束时间
  // categoryId: '', // 隐患类别
  // orgIds: [], // 组织机构
  // orgId: userIdentity?.orgId,
});
const form = reactive({
  remake: '',
  fileIds: [],
});
const dialogVisible = ref(false);
const formRef = ref(null);
const hiddenDangersList = ref([]); // 隐患类别列表
const filterConfig = reactive([
  { label: '问题编号', key: 'issueNumber', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '隐患类别',
    key: 'categoryIds',
    type: 'select',
    props: { placeholder: '请选择', multiple: true, filterable: true, clearable: true },
    options: computed(() => hiddenDangersList.value),
    // options: [
    //   {
    //     value: 'Option1',
    //     label: 'Option1',
    //   },
    //   {
    //     value: 'Option2',
    //     label: 'Option2',
    //   },
    // ],
  },
  {
    label: '问题下发状态',
    key: 'problemStatusList',
    type: 'checkbox',
    options: IssueStatusOptions.options,
  },
  { label: '下发人', key: 'issuedPerson', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '下发时间',
    key: 'checkDate',
    type: 'date',
    props: {
      valueFormat: 'YYYY-MM-DD',
      rangeSeparator: '--',
      startPlaceholder: '开始日期',
      endPlaceholder: '结束日期',
      clearable: true,
      placeholder: '请选择',
      style: { width: '100%' },
    },
  },
]);

const isButtonEnabled = computed(() => {
  // 条件1：至少选中一行
  if (selectionList.value.length === 0) return false;
  // 条件2：所有选中项的 problemStatus 均为 "READY"（可按需改为：至少有一行是 READY）
  return selectionList.value.every((item) => item.problemStatus === 'READY');
});

const tableData = ref([
  {
    id: 1,
    issueNumber: '123456',
    problemStatus: 'READY',
  },
]); // 表格数据

let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
// 排序
const sortChange = (data) => {
  if (!data.order) {
    return;
  }
  // queryParams.value.sortColumn = data.prop;
  queryParams.value.sort = SORT_MAP[data.order];
  getList();
};
/** 多选框选中数据 */
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
  ids.value = selection.map((item) => item.id);
};

const submitForm = async () => {
  const fileList = form.fileIds.map((item) => item.id);
  form.fileIds = fileList;
  // return;
  // const fileList =
  await editParamProblem({ ...form, ids: ids.value }).then((res) => {
    dialogVisible.value = false;
    ElMessage({
      message: res.msg,
      type: 'success',
    });
    getList();
  });
};

const goNoParamProblem = () => {
  dialogVisible.value = true;
  form.remake = '';
  form.fileIds = [];
};

// 查询隐患类别

// 获取隐患类别列表
const goConfigList = async () => {
  let obj = {
    type: 1,
    projectId: userIdentity?.projectId,
    orgId: userIdentity?.orgId,
    orgIds: [],
    // deptId: bidStore.deptId,
    // orgId: bidStore.bidSectionId,
  };
  obj.orgIds = orgList.value.map((item) => item.id);
  const res = await getConfigList(obj);
  if (res.code == 200) {
    hiddenDangersList.value = res.data.map((item) => {
      return {
        value: item.id,
        label: item.name,
      };
    });
  }
};
// 列表数据
const getList = () => {
  rewardsSubmitLoading(() =>
    getParamProblemList({
      ...queryParams.value,
      ...paginationParams.value,
      orgIds: orgList.value.map((item) => item.id),
      // orgId: userIdentity?.orgId,
    }).then((res) => {
      if (res.code == 200) {
        tableData.value = res.rows || [];
        total.value = res.total;
      }
    })
  );
};
// 导出
const goAwardGrantsExport = async () => {
  download('/system/paramProblem/export', {
    ...queryParams.value,
    ids: ids.value,
    orgIds: orgList.value.map((item) => item.id),
  });
};
// 多选的删除
const choiceProblemDelete = async () => {
  //如果没有选中 就提示
  if (ids.value.length === 0) {
    ElMessage.error('请选择要删除的数据');
    return;
  }
  problemDelete();
};
/** 删除按钮操作 */
// BannerVO
const problemDelete = async (row) => {
  const _ids = row?.id || ids.value;
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      await deleteParamProblem([_ids]);
      ElMessage({
        message: '删除成功',
        type: 'success',
      });
      getList();
    })
    .catch(() => {});
};

// 整改下发
const issueRectificatioRef = ref(null);
const open = async (row) => {
  issueRectificatioRef.value.open(row.id);
};

const searchRewards = (params) => {
  let { sort } = queryParams.value;
  queryParams.value = { sort, ...params };
  getList();
};
//详情
// const goDetails = async (id: string) => {
//   console.log(id);
// const res = await getProblemDetail(id);
// detailForm.value = res.data || {};
// };
const detailsProblem = async (row) => {
  if (problemDetailref.value) {
    problemDetailref.value.open(row.id, row);
  }
};

const cancelFunc = () => {
  if (!formRef.value) return;
  formRef.value.validate();
  dialogVisible.value = false;
};

watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getList();
  },
  { deep: true }
);

// watch(
//   () => userIdentity?.orgId,
//   (newDidSectionId) => {
//     // queryParams.deptId = newDeptId;
//     queryParams.value.orgId = newDidSectionId;
//     // queryParams.projectTypeId = newProjectTypeId;
//     // 只有当deptId或projectTypeId发生变化时，这个回调函数会被调用
//     getList();
//   }
// );
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  // queryParams.deptId = bidStore.deptId;
  goConfigList();
  getList();
});
</script>

<style lang="scss" scoped>
.rewardsContent {
  height: 90vh;
  overflow: hidden;
  overflow-y: auto;
}

.userBox {
  display: flex;
  flex-direction: row;
  height: 400px;

  .userList {
    width: 60%;
    padding: 0 20px 0 4px;
    border-right: 2px solid #edf0f2;
  }

  .checkUser {
    width: 40%;
    padding: 0 4px 0 20px;

    .checkUserBox {
      :deep(.el-tag) {
        padding: 14px;
        font-size: 14px;
        margin-bottom: 10px;
      }
    }
  }
}

.nicknameItem {
  border-right: 1px solid #333;
}

.nicknameItem:last-child {
  border: none;
  padding-right: 0;
}

.dff,
.el-tag.el-tag--success.is-hit {
  border-color: #5ba8fa !important;
  color: #5ba8fa;
}

.yff,
.el-tag.el-tag--success.is-hit {
  border-color: #3fb79a !important;
  color: #3fb79a;
}

.wxff,
.el-tag.el-tag--success.is-hit {
  border-color: #a7b6b4 !important;
  color: #a7b6b4;
}

.text-wrapper {
  /* white-space: normal;
  word-wrap: break-word; */
  white-space: pre-line;
  line-height: 1.5;
}
</style>
