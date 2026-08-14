<template>
  <div class="departPosition">
    <DrawerDialog
      :model-value="drawerVisible"
      direction="rtl"
      size="45%"
      close-on-click-modal
      append-to-body
      destroy-on-close
      @close="dialogClosed"
      :show-close="false">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="dialogClosed">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
        <!-- <div class="flex justify-between items-center">
          <div class="flex items-center gap-x-5px" @click="dialogClosed">
            <el-icon :size="25"><Back /></el-icon>
            <div class="text-[17px]">{{ '返回' }}</div>
          </div>
        </div> -->
      </template>
      <!-- <template #header>
        <div class="title">{{ titleMap[drawerType] }}</div>
      </template> -->
      <div class="formContent">
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-width="80px" label-position="top" style="margin: 0 50px">
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="选择工种" prop="workId">
                <el-cascader
                  v-model="formInfo.workId"
                  :options="WorkOpts"
                  :props="{ label: 'managementTypeName', value: 'id', children: 'children', multiple: false, emitPath: false }"
                  style="width: 100%" />
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.userName" placeholder="姓名" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="工种职责" prop="liability">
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
// import { userTypeList } from '@/data/productionCenter/frontDeskTypeManagementPage';
import { ElMessage } from 'element-plus';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
// import JDEditor from '@/components/biz/JDEditor.vue';
import { addWorkResService, editWorkResService, detailWorkResService } from '@/data/responsibilitySystem/index';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useLatestRequest } from '@/composables/useLatestRequest';
const submitLoading = ref(false);
const formInfo = ref({});
const formRef = ref(null);
const rules = {
  workId: [{ required: true, message: '请选择工种', trigger: 'blur' }],
  liability: [{ required: true, message: '职责不能为空', trigger: 'blur' }],
};
const drawerType = ref('');
// let titleMap = ref({
//   add: '新增工种责任制',
//   edit: '编辑工种责任制',
// });
//drawer-开关
let sectionInfo = {};
const drawerVisible = ref(false);
const { beginRequest, isLatestRequest, invalidateRequest } = useLatestRequest();
function showDrawer(id, type) {
  const requestId = beginRequest();
  drawerType.value = type;
  sectionInfo = getCurOrgAndProjectId(2);
  drawerVisible.value = true;
  if (id) {
    getDataDetail(id, requestId);
  } else {
    getWorkOpts(requestId);
  }
}
// 获取工种-无责任制
const WorkOpts = ref([]);
const getWorkOpts = (requestId) => {
  managementList({
    managementDifferentiation: 'TYPEOF_HOMEWORK_OCCUPATION',
    status: true,
  }).then((res) => {
    if (!isLatestRequest(requestId) || !drawerVisible.value) return;
    WorkOpts.value = arrayToTree(res.data || []);
    WorkOpts.value = WorkOpts.value.filter((item) => item.children && item.children.length > 0);
  });
};
// 获取数据详情
function getDataDetail(id, requestId) {
  detailWorkResService({ id }).then((res) => {
    if (!isLatestRequest(requestId) || !drawerVisible.value) return;
    formInfo.value = res.data || {};
    getWorkOpts(requestId);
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
        addWorkResService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            if (type != 1) {
              drawerVisible.value = false;
            } else {
              formInfo.value = {};
            }
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        editWorkResService(params)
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
  let { orgId, projectId } = sectionInfo;
  let params = { ...formInfo.value, orgId: formInfo.value?.orgId || orgId, projectId: formInfo.value.projectId || projectId };
  return params;
}
// drawer-关闭
function dialogClosed() {
  // 关闭后不允许旧详情覆盖下一次打开的表单。
  invalidateRequest();
  submitLoading.value = false;
  formInfo.value = {};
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
