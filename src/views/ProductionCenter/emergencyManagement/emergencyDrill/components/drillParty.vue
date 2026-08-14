<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 演练方案 -->
    <SearchForm :formConfig="[]" :customKey="'name'" @search="supervisionTreeFunc" placeholder="方案名称">
      <template #buttonGroup>
        <div class="flex items-center gap-2">
          <el-dropdown trigger="click" v-permission="'systemCenter:drillPartyAddOrEdit'">
            <el-button type="primary">
              新增方案<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="showDrillDialog('add')">在线编制</el-dropdown-item>
                <el-dropdown-item @click="showDrillUploadDialog('add')">文件上传</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button
            class="batch-btn"
            v-permission="'systemCenter:drillPartyExport'"
            v-show="sectionInfo.isOwnSection"
            type="primary"
            plain
            @click="exportExcel"
            >批量下载</el-button
          >
        </div>
      </template>
    </SearchForm>

    <el-table
      @selection-change="handleSelectionChange"
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      border
      :default-sort="{ prop: 'years', order: 'ascending' }"
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      :data="tableData"
      v-loading="loading">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        v-if="getTitleType('projectName')"
        :width="colWidths.projectName"
        min-width="100"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        min-width="100"
        show-overflow-tooltip
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        :width="colWidths.orgCode"
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="方案名称" show-overflow-tooltip align="left" prop="name" :width="colWidths.name" min-width="150"> </el-table-column>
      <el-table-column label="编制人" align="left" prop="makeBy" :width="colWidths.makeBy" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.makeBy?.name ? scope.row.makeBy?.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="最近更新时间" align="left" prop="updateTime" sortable="updateTime" :width="colWidths.updateTime" min-width="150">
      </el-table-column>
      <el-table-column label="创建人" align="left" prop="createBy" :width="colWidths.createBy" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.createBy?.name ? scope.row.createBy?.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建日期" align="left" prop="createTime" sortable="createTime" :width="colWidths.createTime" min-width="150">
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button
              v-permission="'systemCenter:drillPartyAddOrEdit'"
              v-show="sectionInfo.isOwnSection"
              link
              type="primary"
              @click="showDrillDialog('edit', row)"
              >编辑</el-button
            >
            <!-- type等于1是 不能编辑的因为数据走的是文件上传 -->
            <el-button
              v-permission="'systemCenter:drillPartyCompilation'"
              v-show="sectionInfo.isOwnSection"
              link
              type="primary"
              :disabled="row.type == '1'"
              @click="compile(row, 'edit')"
              >编制</el-button
            >
            <el-button v-permission="'systemCenter:drillPartyCompilationPreview'" link type="primary" @click="preview(row)">预览</el-button>
            <el-button
              v-permission="'systemCenter:drillPartyDelete'"
              v-show="sectionInfo.isOwnSection"
              link
              type="danger"
              @click="deletePartyFunc(row)"
              >删除</el-button
            >
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getPartyList()"
      v-show="totals > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals">
    </BasePagination>
    <!-- 新增 编辑 详情 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="titleMap[dialogType]"
      v-model="dialogVisible"
      destroy-on-close
      append-to-body
      width="700px"
      @close="dialogClosed">
      <div v-loading="addLoading">
        <el-form ref="deptFormRef" :model="formDrill" :rules="rules" label-position="top">
          <el-form-item label="关联演练计划" prop="planId">
            <el-select clearable v-model="formDrill.planId" placeholder="请选择">
              <el-option v-for="(item, index) in planIdList" :label="item.name" :value="item.id" :key="index" />
            </el-select>
          </el-form-item>
          <el-form-item label="方案名称" prop="name">
            <el-input v-model="formDrill.name" placeholder="请输入" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div style="text-align: center; margin-bottom: 20px" v-if="!addLoading">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :disabled="addLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 文件上传只有新增 -->
    <DefaultDialog
      :lock-scroll="false"
      title="文件上传"
      v-model="fileDialogVisible"
      destroy-on-close
      append-to-body
      width="600px"
      @close="fileDialogClosed">
      <div v-loading="addLoading">
        <el-form ref="fileFormRef" :model="formDrillUp" :rules="fileRules" label-position="top">
          <el-form-item label="关联演练计划" prop="planId">
            <el-select clearable v-model="formDrillUp.planId" placeholder="请选择">
              <el-option v-for="(item, index) in planIdList" :label="item.name" :value="item.id" :key="index" />
            </el-select>
          </el-form-item>
          <el-form-item label="方案名称" prop="name">
            <el-input v-model="formDrillUp.name" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="附件" prop="fileList">
            <div style="line-height: 1.2" class="w-550px">
              <FileUpload
                custom-module="EMERGENCY_DRILL_PLAN"
                :nameWidth="530"
                :showUploadBtn="formDrillUp?.fileList?.length < 1"
                :limit="1"
                :show-tips="true"
                :file-type="['pdf']"
                v-model="formDrillUp.fileList">
                <template #default>
                  <div class="w-[570px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </div>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div style="text-align: center; margin-bottom: 20px">
          <el-button @click="fileDialogClosed">取 消</el-button>
          <el-button :disabled="addLoading" @click="fileSubmitForm" type="primary">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { ref, onMounted, inject, watch, computed } from 'vue';
import { handlePreview } from '@/utils/file';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { UploadFilled, ArrowDown } from '@element-plus/icons-vue';
import {
  getDrillPlanList,
  addDrillScheme,
  getBscEmergencyPlan,
  detaDrillScheme,
  editDrillScheme,
  deleteDrillScheme,
} from '@/data/EmergencyResources/drillPlan';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useLoading } from '@/composables/useLoading';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { download } from '@/utils/utils';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateDrillLoading } = useLoading();
const TABLE_CONFIG_CODE = 'DRILL_SCHEME_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const totals = ref(0);
const paginationParams = ref({ pageNumber: 1 });
//搜索
const supervisionTreeFunc = (params) => {
  exportParams.value = { ...exportParams.value, ...params };
  getPartyList();
};
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
const exportParams = ref({
  orgId: userIdentity.value.orgId,
  projectId: userIdentity.value.projectId,
  orgIds: [],
});
// 排序
const sortChange = (data) => {
  exportParams.value.sort = SORT_MAP[data.order];
  exportParams.value.field = data.prop;
  getPartyList();
};
const tableData = ref([]);
const getPartyList = () => {
  const params = {
    ...exportParams.value,
    ...paginationParams.value,
  };
  params.orgIds = orgList.value.map((item) => item.id);
  if (params.orgIds.length > 0) {
    delete params.orgId;
  }
  wrapLoading(async () => {
    const res = await getDrillPlanList(params);
    tableData.value = res.rows;
    totals.value = res.total;
  });
};
// 清空弹框数据
const dialogClosed = () => {
  dialogVisible.value = false;
  formDrill.value = {};
};
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
const dialogVisible = ref(false);
const dialogType = ref('');
const titleMap = {
  edit: '编辑演练方案',
  add: '新增演练方案',
};
const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  planId: [{ required: true, message: '请选择关联演练计划', trigger: 'change' }],
};
const formDrill = ref({});
const deptFormRef = ref(null);
const showDrillDialog = (type, row) => {
  getBscEmergencyPlanList();
  dialogType.value = type;
  if (type === 'edit') {
    addLoading.value = true;
    detaDrillScheme({
      id: row.id,
    }).then((res) => {
      addLoading.value = false;
      // 用来判断是新增还是文件上传来打开对应的弹框
      if (row.type == '0') {
        formDrill.value = res.data;
        dialogVisible.value = true;
      } else {
        formDrillUp.value = res.data;
        formDrillUp.value.fileList = res.data.files;
        showDrillUploadDialog();
      }
    });
  } else {
    dialogVisible.value = true;
  }
};
const showDrillUploadDialog = (typeDialog) => {
  getBscEmergencyPlanList();
  fileDialogVisible.value = true;
  if (typeDialog == 'add') {
    formDrillUp.value = {
      fileList: [],
    };
  }
};
// 获取方案计划
const planIdList = ref([]);
const getBscEmergencyPlanList = () => {
  getBscEmergencyPlan({
    orgId: userIdentity.value.orgId,
  }).then((res) => {
    planIdList.value = res.rows;
  });
};
// 新增方案
const submitForm = async () => {
  deptFormRef.value?.validate((valid) => {
    if (valid) {
      updateDrillLoading(async () => {
        if (formDrill.value.id) {
          await editDrillScheme({ ...formDrill.value }).then(() => {
            ElMessage.success('操作成功');
            dialogClosed();
            getPartyList();
          });
        } else {
          formDrill.value.orgId = userIdentity.value.orgId;
          formDrill.value.projectId = userIdentity.value.projectId;
          await addDrillScheme({ ...formDrill.value }).then(() => {
            ElMessage.success('操作成功');
            dialogClosed();
            getPartyList();
          });
        }
      });
    }
  });
};
// 文件上传弹框
const fileDialogVisible = ref(false);
const formDrillUp = ref({
  fileList: [],
});
const fileFormRef = ref(null);
const fileRules = {
  planId: [{ required: true, message: '请选择关联演练计划', trigger: 'change' }],
  fileList: [{ required: true, message: '请上传文件', trigger: 'change' }],
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
};
const fileDialogClosed = () => {
  fileDialogVisible.value = false;
  formDrillUp.value = {};
};
const deletePartyFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await deleteDrillScheme(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功');
      getPartyList();
    });
  });
};
const fileSubmitForm = async () => {
  fileFormRef.value?.validate((valid) => {
    if (valid) {
      updateDrillLoading(async () => {
        formDrillUp.value.fileId = formDrillUp.value.fileList
          .map((item) => {
            return item.id;
          })
          .join(',');
        delete formDrillUp.value.fileList;
        formDrillUp.value.orgId = userIdentity.value.orgId;
        formDrillUp.value.projectId = userIdentity.value.projectId;

        if (formDrillUp.value.id) {
          editDrillScheme({ ...formDrillUp.value }).then(() => {
            ElMessage.success('操作成功');
            fileDialogClosed();
            getPartyList();
          });
        } else {
          await addDrillScheme({ ...formDrillUp.value }).then(() => {
            ElMessage.success('操作成功');
            fileDialogClosed();
            getPartyList();
          });
        }
      });
    }
  });
};
// 编制
const compile = (row, type) => {
  let path = '/planPreparation';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  // 携带窗口参数
  url.searchParams.append('fromPath', '/production/emergencyManagement/emergencyDrill');
  url.searchParams.append('configType', 'drillParty');
  url.searchParams.append('dataId', row.id);
  url.searchParams.append('model', type);

  url.searchParams.append('name', row?.name ?? '');
  url.searchParams.append('officeModule', 'EMERGENCY_DRILL_PLAN');
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'PLAN_PREPARATION');
};
// 预览
const preview = (row) => {
  if (row.type == '1') {
    handlePreview(row.files?.[0]?.filePath);
  } else {
    compile(row, 'view');
  }
};
const exportExcel = async () => {
  await download('/system/bscEmergencyScheme/downloadZip', { ...exportParams.value, ids: selectedUsers.value.map((item) => item.id) });
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getPartyList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getPartyList();
});
</script>
