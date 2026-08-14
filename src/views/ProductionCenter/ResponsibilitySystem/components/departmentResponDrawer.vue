<template>
  <div class="departPosition">
    <DrawerDialog :model-value="drawerVisible" direction="rtl" size="45%" close-on-click-modal append-to-body destroy-on-close @close="dialogClosed">
      <template #header>
        <div class="title">{{ titleMap[drawerType] }}</div>
      </template>
      <div class="formContent">
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-width="80px" label-position="top" style="margin: 0 50px">
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="选择部门" prop="departmentId">
                <el-select v-model="formInfo.departmentId" placeholder="请选择" clearable>
                  <el-option v-for="item in departmentOpts" :key="item.id" :label="item.departmentName" :value="item.id" />
                </el-select>
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.userName" placeholder="姓名" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="部门职责" prop="liability">
                <el-input
                  :disabled="drawerType == 'detail'"
                  maxlength="10000"
                  show-word-limit
                  v-model="formInfo.liability"
                  placeholder="请输入"
                  :autosize="{ minRows: 18, maxRows: 20 }"
                  type="textarea"></el-input>
                <!-- <JDEditor :read-only="drawerType == 'detail'" :show-tool-bar="false" v-model="formInfo.liability"></JDEditor> -->
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :loading="submitLoading" type="primary" @click="submitForm()">保存</el-button>
          <el-button v-if="drawerType == 'add'" :loading="submitLoading" type="primary" @click="submitForm(1)">保存并继续</el-button>
        </div>
      </template>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
import { arrayToTree } from '@/utils/utils';
import { ElMessage } from 'element-plus';
import { getDepartmentPostTree } from '@/data/departPosition';
// import JDEditor from '@/components/biz/JDEditor.vue';
import { addDepartmentResService, editDepartmentResService, detailDepartmentResService } from '@/data/responsibilitySystem/index';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useLatestRequest } from '@/composables/useLatestRequest';
const submitLoading = ref(false);
const formInfo = ref({});
const formRef = ref(null);
const rules = {
  departmentId: [{ required: true, message: '请选择部门', trigger: 'blur' }],
  liability: [{ required: true, message: '职责不能为空', trigger: 'blur' }],
};
const drawerType = ref('');
let titleMap = ref({
  add: '新增部门责任制',
  edit: '编辑部门责任制',
});
//drawer-开关
const drawerVisible = ref(false);
const { beginRequest, isLatestRequest, invalidateRequest } = useLatestRequest();
function showDrawer(id, type) {
  const requestId = beginRequest();
  drawerType.value = type;
  drawerVisible.value = true;
  if (id) {
    getDataDetail(id, requestId);
  } else {
    getDepartment(requestId);
  }
}
const departmentOpts = ref([]);
// 获取部门岗位
const getDepartment = (requestId) => {
  let { orgId } = getCurOrgAndProjectId(2);
  getDepartmentPostTree({ orgId: formInfo.value?.orgId || orgId, isShowAll: false }).then((res) => {
    if (!isLatestRequest(requestId) || !drawerVisible.value) return;
    departmentOpts.value = arrayToTree(res?.data?.data || []);
    // // 获取无责任制部门
    // departmentOpts.value = departmentOpts.value.filter((item) => !item.hasLiability);
  });
};
// 获取数据详情
function getDataDetail(id, requestId) {
  detailDepartmentResService({ id }).then((res) => {
    if (!isLatestRequest(requestId) || !drawerVisible.value) return;
    formInfo.value = res.data || {};
    getDepartment(requestId);
  });
}

const emit = defineEmits(['refreshData']);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
// 提交
function submitForm(type) {
  formRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      // 构建参数
      let params = createParams();
      if (drawerType.value == 'add') {
        addDepartmentResService(params)
          .then(() => {
            ElMessage.success('提交成功!');
            if (type != 1) {
              drawerVisible.value = false;
            } else {
              formInfo.value = {};
              getDepartment(beginRequest());
            }
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        editDepartmentResService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            drawerVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      }
    }
  });
}
function createParams() {
  let { orgId, projectId } = getCurOrgAndProjectId(2);
  let params = { ...formInfo.value, orgId: formInfo.value?.orgId || orgId, projectId: formInfo.value.projectId || projectId };
  return params;
}
// drawer-关闭
function dialogClosed() {
  // 关闭后让尚未返回的详情/选项请求全部失效。
  invalidateRequest();
  submitLoading.value = false;
  formInfo.value = { photos: [], fileList: [] };
  drawerVisible.value = false;
}
defineExpose({
  showDrawer,
});
</script>
<style>
.el-drawer__header {
  margin-bottom: 0 !important;
}
</style>
<style scoped lang="scss">
.identificationResults {
  width: 100%;
  height: 150px;
  background: #fafafa;
  border-radius: 3%;
  border: 1px dashed #cdd0d6;
  padding: 10px;
  display: flex;
  flex-direction: column;
  overflow: auto;
}
.frontPictureImg :hover {
  background-color: #000000;
}
</style>
