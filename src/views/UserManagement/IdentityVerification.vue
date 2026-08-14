<script setup lang="ts">
// 后台身份审核
import type { UserAuditInfo } from '@/data/userAudit';
import { ApproveStatusEnum, ApproveStatusWithDescription } from '@/enums/userAuditEnum';
import { ref, onMounted, reactive, computed } from 'vue';
import type { FormRules, FormInstance } from 'element-plus';
import { Search } from '@element-plus/icons-vue';
import { IdentityType } from '@/views/SystemByCenter/enums';
import { identityVerification, getIdentityVerificationList, getAuditInfer, deleteAuditRecord } from '@/data/IdentityInterface';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
interface RuleForm {
  type: string;
  name: string;
  deptName: string;
  departmentName: string;
  postName: string;
  idNumber: string;
  approveStatus: string;
  roleName: string;
  roleId: string;
  approvePeopleName: string;
  approveInstructions?: string;
}

const initState = {
  orgName: '', // 单位名称
  orgCode: '', // 标段号
  projectName: '',
  approveDate: '',
  approveInstructions: '',
  createTime: '',
  orgId: '',
  type: '',
  name: '',
  deptName: '',
  departmentName: '', // 部门名称
  postName: '', //岗位名称
  idNumber: '',
  email: '',
  approveStatus: '',
  roleName: '',
  roleId: '',
  approvePeopleName: '', // 审核人
  userType: '',
  pageNumber: 1,
  pageSize: 10,
  total: 0,
};
const authForm = ref({ ...initState });

const dialogLoading = ref(false);
const auditTable = ref<UserAuditInfo[]>();

const authFormRef = ref<FormInstance>();

// const identityTypeOptions = IdentityType;

// const checkStatusList = ref([]);

// const checkTypeList = ref([]);

const rules = reactive<FormRules<RuleForm>>({
  approveStatus: [{ required: true, message: '请选择', trigger: 'blur' }],
  roleId: [{ required: true, message: '请选择分配系统操作权限', trigger: 'blur' }],
});
const dialogObjAudit = reactive({
  dialogVisible: false,
  dialogTitle: '审核',
});

const dialogObjDetail = reactive({
  dialogVisible: false,
  dialogTitle: '详情',
});

const isShowSearchOptions = ref(false);

// 获取审核信息
const handleAudit = async (id: string | number) => {
  dialogLoading.value = true;
  dialogObjAudit.dialogVisible = true;
  const data = await getAuditInfer(id);
  if (data) {
    const initialValues = {
      approveStatus: '',
      approveInstructions: '',
      roleId: '',
      roleName: '', //测试数据
    };
    Object.assign(authForm.value, data, initialValues);
    dialogLoading.value = false;
  }
};

// 获取身份审核记录详情
const handleDetails = async (id: string | number) => {
  dialogLoading.value = true;
  dialogObjDetail.dialogVisible = true;
  const data = await getAuditInfer(id);
  if (data) {
    Object.assign(authForm.value, data);
    dialogLoading.value = false;
  }
};

const handleDelete = async (id: string | number) => {
  ElMessageBox.confirm('是否确认删除本条数据?', '提示', { type: 'warning' }).then(async () => {
    await deleteAuditRecord(id).then(() => {
      ElMessage.success('删除成功');
      getList();
    });
  });
};

/** 查询用户列表 */
const getList = () => {
  wrapLoading(async () => {
    const { rows, total } = await getIdentityVerificationList({ ...authForm.value });
    auditTable.value = rows;
    initState.total = total;
  });
};

onMounted(() => {
  getList();
});

const dialogCloseAudit = () => {
  dialogObjAudit.dialogVisible = false;
  authForm.value = { ...initState };
  if (authFormRef.value) {
    authFormRef.value.resetFields();
  }
};

// const roleOpts = ref<{ id: string; label: string }[]>([]);
const resetForm = (formEl: FormInstance | undefined) => {
  dialogObjAudit.dialogVisible = false;
  authForm.value = { ...initState };
  if (!formEl) return;
  formEl.resetFields();
};

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  await formEl.validate(async (valid, fields) => {
    if (valid) {
      identityVerification({ ...authForm.value })
        .then(() => {
          dialogObjAudit.dialogVisible = false;
          authForm.value = { ...initState };
          getList();
        })
        .catch(() => {
          dialogObjAudit.dialogVisible = false;
          authForm.value = { ...initState };
        });
    } else {
      console.log('error submit!', fields);
    }
  });
};

// 关闭弹窗
const dialogCloseDet = () => {
  dialogObjDetail.dialogVisible = false;
  authForm.value = { ...initState };
};
// 确定
// const dialogSuccessDet = () => {
//   dialogObjDetail.dialogVisible = false;
// };

// const sortChange = (column: { prop: string; order: string }) => {
//   if (column) {
//     if (column.prop === 'createTime' && column.order === 'ascending') {
//       queryParams.isAsc = column.order.substring(0, 3);
//       getList();
//     } else if (column.prop === 'createTime' && column.order === 'descending') {
//       queryParams.isAsc = column.order.substring(0, 3);
//       getList();
//     }
//   }
// };

// 将状态转换为对应的文字描述
const getStatusText = (status: keyof typeof ApproveStatusEnum): string => {
  switch (status) {
    case ApproveStatusEnum.PENDING_REVIEW:
      return '审核中';
    case ApproveStatusEnum.APPROVAL:
      return '已通过';
    case ApproveStatusEnum.FAILED:
      return '未通过';
    default:
      return '审核中';
  }
};

// 获取状态对应的类型
const getStatusType = (status: keyof typeof ApproveStatusEnum): 'success' | 'warning' | 'info' | 'primary' | 'danger' => {
  switch (status) {
    case ApproveStatusEnum.PENDING_REVIEW:
      return 'warning';
    case ApproveStatusEnum.APPROVAL:
      return 'success';
    case ApproveStatusEnum.FAILED:
      return 'danger';
    default:
      return 'warning';
  }
};

// 获取状态对应的类名
const getStatusClass = (status: keyof typeof ApproveStatusEnum): string => {
  switch (status) {
    case ApproveStatusEnum.PENDING_REVIEW:
      return 'wait';
    case ApproveStatusEnum.APPROVAL:
      return 'has';
    case ApproveStatusEnum.FAILED:
      return 'danger';
    default:
      return 'wait';
  }
};

const handleQuery = () => {
  getList();
};

const resetQuery = () => {
  authForm.value.name = '';
  getList();
};
const handleSizeChange = (size: number) => {
  authForm.value.pageSize = size;
  getList();
};
const handleCurrentChange = async (page: number) => {
  authForm.value.pageNumber = page;
  getList();
};

// 身份类型
const matchedIdentityName = computed(() => {
  return IdentityType[authForm.value.type] || '-';
});

// 审核状态
const matchedStatusName = computed(() => {
  return ApproveStatusWithDescription[authForm.value.approveStatus as keyof typeof ApproveStatusWithDescription] || '审核中';
});
</script>
<template>
  <div class="w-100% px-6">
    <div class="pt-6 flex items-center pb-4">
      <el-input
        clearable
        class="searchBorder"
        style="width: 240px; margin-right: 10px"
        placeholder="姓名"
        :prefix-icon="Search"
        v-model="authForm.name" />
      <el-button @click="resetQuery">清空</el-button>
      <el-button type="primary" @click="handleQuery">查询</el-button>
      <!-- <QuerySvg class="w-4 cursor-pointer" @click="isShowSearchOptions = !isShowSearchOptions" /> -->
    </div>
    <!-- <div v-show="isShowSearchOptions" class="search-box py-4 px-6 mb-8">
      <el-row :gutter="36" class="pb-4">
        <el-col :span="12">
          <el-input v-model="input3" placeholder="请输入" class="input-with-select">
            <template #prepend> 姓名 </template>
          </el-input></el-col
        >
        <el-col :span="12">
          <div class="flex">
            <div class="w-44 input-color">身份类型</div>
            <el-checkbox-group v-model="checkTypeList" class="identity-type pl-6">
              <el-checkbox label="行业监管" value="Value A" />
              <el-checkbox label="项目监管" value="Value B" />
              <el-checkbox label="企业监管" value="Value C" />
              <el-checkbox label="项目管理" value="Value disabled" />
              <el-checkbox label="系统管理" value="Value selected and disabled" />
            </el-checkbox-group>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="36" class="pb-4">
        <el-col :span="12">
          <el-input v-model="input3" placeholder="请输入" class="input-with-select">
            <template #prepend> 项目名称 </template>
          </el-input></el-col
        >
        <el-col :span="12">
          <el-input v-model="input3" placeholder="请输入" class="input-with-select">
            <template #prepend> 标段号 </template>
          </el-input></el-col
        >
      </el-row>
      <el-row :gutter="36" class="pb-4">
        <el-col :span="12">
          <el-input v-model="input3" placeholder="请输入" class="input-with-select">
            <template #prepend> 单位名称 </template>
          </el-input></el-col
        >
        <el-col :span="12" class="pb-4">
          <div class="flex">
            <div class="w-44 input-color">审核状态</div>
            <el-checkbox-group v-model="checkStatusList" class="identity-type pl-6">
              <el-checkbox label="审核中" value="Value A" />
              <el-checkbox label="已通过" value="Value B" />
              <el-checkbox label="未通过" value="Value C" />
            </el-checkbox-group>
          </div>
        </el-col>
        <el-col :span="12" class="pb-4">
          <div class="flex">
            <div class="w-44 input-color">提交时间</div>
            <el-date-picker
              class="no-border"
              v-model="input3"
              value-format="YYYY-MM-DD"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              clearable></el-date-picker>
          </div>
        </el-col>
      </el-row>
      <div class="flex justify-end">
        <el-button @click="resetQuery">清空</el-button>
        <el-button type="primary" @click="handleQuery">查询</el-button>
      </div>
    </div> -->
    <el-table :data="auditTable" v-loading="loading">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column label="姓名" align="center" key="name" prop="name">
        <template #default="scope">
          <span>{{ scope.row.name ? scope.row.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="身份类型" align="center" key="phoneNumber" prop="phoneNumber">
        <template #default="scope">
          <span>{{ IdentityType[scope.row.type] }}</span>
        </template>
      </el-table-column>
      <el-table-column label="项目名称" align="center" key="projectName" prop="projectName">
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="标段号" align="center" key="postName" prop="postName">
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="单位名称" align="center" key="postName" prop="postName">
        <template #default="scope">
          <span>{{ scope.row.orgName ? scope.row.orgName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审核状态" align="center" key="status" prop="approveStatus">
        <template #default="{ row }">
          <el-tag :class="getStatusClass(row.approveStatus)" round :type="getStatusType(row.approveStatus)">
            {{ getStatusText(row.approveStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="提交时间" align="center" key="createTime" prop="createTime" show-overflow-tooltip sortable />
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button
            link
            :disabled="row.approveStatus === ApproveStatusEnum.APPROVAL || row.approveStatus === ApproveStatusEnum.FAILED"
            type="primary"
            @click="handleAudit(row.id)"
            >审核</el-button
          >
          <el-button link type="primary" @click="handleDetails(row.id)">详情</el-button>
          <el-button link @click="handleDelete(row.id)" el-button :disabled="row.approveStatus === 'PENDING_REVIEW'" type="danger">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-show="initState.total > 0 && !isShowSearchOptions"
      class="pt-6 flex justify-end"
      v-model:current-page="initState.pageNumber"
      :page-size="initState.pageSize"
      layout="total, sizes, prev, pager, next"
      :total="initState.total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange">
    </el-pagination>
    <!-- 审核 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="dialogObjAudit.dialogTitle"
      @close="dialogCloseAudit"
      v-model="dialogObjAudit.dialogVisible"
      width="40%">
      <div v-loading="dialogLoading">
        <el-row>
          <el-col :span="24"> 身份信息</el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12"> 身份类型：{{ matchedIdentityName }}</el-col>
            <el-col :span="12"> 姓名：{{ authForm.name ? authForm.name : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 项目名称： {{ authForm.projectName ? authForm.projectName : '-' }}</el-col>
            <el-col :span="12"> 标段名称： </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 单位名称：{{ authForm.deptName ? authForm.deptName : '-' }}</el-col>
            <el-col :span="12"> 部门： {{ authForm.departmentName ? authForm.departmentName : '-' }} </el-col>
          </el-row>
          <el-row>
            <el-col :span="24"> 岗位： {{ authForm.postName ? authForm.postName : '-' }}</el-col>
          </el-row>
        </div>
        <el-form ref="authFormRef" :model="authForm" label-position="top" :rules="rules">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="审核结果" prop="approveStatus">
                <el-select v-model="authForm.approveStatus" placeholder="请选择">
                  <el-option label="通过" value="APPROVAL" />
                  <el-option label="不通过" value="FAILED" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="分配系统操作权限" v-if="authForm.approveStatus === 'APPROVAL'" prop="roleId">
                <!-- 测试数据 -->
                <el-input v-model="authForm.roleName" placeholder="请输入"></el-input>
                <!-- <el-select v-model="authForm.roleId" placeholder="请选择">
                <el-option v-for="item in roleOpts" :key="item.id" :label="item.label" :value="item.id"> </el-option>
              </el-select> -->
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="说明">
                <el-input v-model="authForm.approveInstructions" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item class="btn mt-6">
                <el-button class="mr-5" @click="resetForm(authFormRef)">取消</el-button>
                <el-button type="primary" @click="submitForm(authFormRef)"> 确定 </el-button>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="dialogObjDetail.dialogTitle"
      @close="dialogCloseDet"
      v-model="dialogObjDetail.dialogVisible"
      width="40%">
      <div v-loading="dialogLoading">
        <el-row>
          <el-col :span="24"> 身份信息 </el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12"> 身份类型：{{ matchedIdentityName }}</el-col>
            <el-col :span="12"> 姓名：{{ authForm.name ? authForm.name : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 项目名称： {{ authForm.projectName ? authForm.projectName : '-' }}</el-col>
            <el-col :span="12"> 标段号：{{ authForm.orgCode ? authForm.orgCode : '-' }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 单位名称：{{ authForm.orgName ? authForm.orgName : '-' }}</el-col>
            <el-col :span="12"> 部门： {{ authForm.departmentName ? authForm.departmentName : '-' }} </el-col>
          </el-row>
          <el-row>
            <el-col :span="24"> 岗位： {{ authForm.postName ? authForm.postName : '-' }}</el-col>
          </el-row>
        </div>
        <el-row>
          <el-col :span="24"> 审核信息 </el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12"> 审核结果：{{ matchedStatusName }}</el-col>
            <el-col :span="12"> 审核人： {{ authForm.approvePeopleName ? authForm.approvePeopleName : '-' }}</el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 审核时间：{{ authForm.approveDate ? authForm.approveDate : '-' }}</el-col>
            <el-col :span="12"> 分配系统操作权限： {{ authForm.roleName ? authForm.roleName : '-' }} </el-col>
          </el-row>
          <el-row>
            <el-col :span="24"> 说明：{{ authForm.approveInstructions ? authForm.approveInstructions : '-' }} </el-col>
          </el-row>
        </div>
      </div>
    </DefaultDialog>
  </div>
</template>

<style scoped lang="scss">
.searchBorder {
  :deep(.el-input__wrapper) {
    border-radius: 95px;
  }
}
.search-box {
  background-color: rgba(241, 242, 244, 1);
}
.has,
.el-tag.el-tag--success.is-hit {
  border-color: #08c4a3 !important;
  color: #08c4a3;
}
.wait,
.el-tag.el-tag--success.is-hit {
  border-color: #ff8726 !important;
}
:deep(.el-input-group__prepend) {
  background-color: var(--el-fill-color-blank);
  width: 176px;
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
:deep(.el-overlay .el-overlay-dialog .jd-custom-dialog) {
  padding-bottom: 0 !important;
}
.isScroll {
  overflow: hidden;
}
.btn {
  :deep(.el-form-item__content) {
    display: flex;
    justify-content: center;
  }
}
.input-color {
  box-shadow:
    inset 0 1px 0 0 var(--el-input-border-color, var(--el-border-color)),
    /* 上边 */ inset 1px 0 0 0 var(--el-input-border-color, var(--el-border-color)),
    /* 左边 */ inset 0 -1px 0 0 var(--el-input-border-color, var(--el-border-color)); /* 底边 */
  text-align: center;
  background-color: #fff;
  color: #909399;
  display: inline-flex;
  // flex-grow: 1;
  align-items: center;
  justify-content: center;
  padding: 1px 11px;
  background-color: var(--el-input-bg-color, var(--el-fill-color-blank));
  background-image: none;
  border-radius: 3px 0 0 3px;
  cursor: text;
  transition: var(--el-transition-box-shadow);
  transform: translateZ(0);
  background-color: var(--el-input-bg-color, var(--el-fill-color-blank));
}
.identity-type {
  flex: 1;
  box-shadow:
    inset 0 1px 0 0 var(--el-input-border-color, var(--el-border-color)),
    /* 上边 */ inset 1px 0 0 0 var(--el-input-border-color, var(--el-border-color)),
    inset -1px 0 0 0 var(--el-input-border-color, var(--el-border-color)),
    /* 左边 */ inset 0 -1px 0 0 var(--el-input-border-color, var(--el-border-color)); /* 底边 */
  background-color: var(--el-input-bg-color, var(--el-fill-color-blank));
}
:deep(.el-date-editor.el-input__wrapper) {
  border-radius: 0 3px 3px 0;
}
</style>
