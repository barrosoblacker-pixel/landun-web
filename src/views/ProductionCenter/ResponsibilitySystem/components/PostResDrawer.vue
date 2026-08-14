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
              <el-form-item label="部门/岗位" prop="postId">
                <el-cascader
                  @change="updatePost"
                  v-model="formInfo.postId"
                  :options="postOpts"
                  :props="{ label: 'label', value: 'value', children: 'children', multiple: false, emitPath: false }"
                  style="width: 100%" />
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.userName" placeholder="姓名" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="姓名" prop="userIds">
                <el-select filterable v-model="formInfo.userIds" multiple placeholder="请选择" clearable>
                  <el-option v-for="item in sectionUserOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="岗位职责" prop="liability">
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
import { ElMessage } from 'element-plus';
import { getDepartmentPostTree } from '@/data/departPosition';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
// import JDEditor from '@/components/biz/JDEditor.vue';
import { addPostResService, editPostResService, detailPostResService } from '@/data/responsibilitySystem/index';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useLatestRequest } from '@/composables/useLatestRequest';
const submitLoading = ref(false);
const formInfo = ref({});
const formRef = ref(null);
const rules = {
  postId: [{ required: true, message: '请选择岗位', trigger: 'blur' }],
  userIds: [{ required: true, message: '请选择人员', trigger: 'blur' }],
  liability: [{ required: true, message: '职责不能为空', trigger: 'blur' }],
};
const drawerType = ref('');
let titleMap = ref({
  add: '新增岗位责任制',
  edit: '编辑岗位责任制',
});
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
    getPostOpts(requestId);
    querySectionUserFunc(requestId);
  }
}
// 获取岗位
const postOpts = ref([]);
const getPostOpts = (requestId) => {
  let { orgId } = sectionInfo;
  getDepartmentPostTree({ orgId: formInfo.value.orgId || orgId, isShowAll: false }).then((res) => {
    if (!isLatestRequest(requestId) || !drawerVisible.value) return;
    postOpts.value = res?.data?.data || [];
    let arr = postOpts.value.map((item) => {
      let postList = item?.posts || [];
      // 构建子结构，获取未添加职责岗位
      let children = postList.map((p) => {
        return { ...p, label: p.postName, value: p.id };
      });
      return { ...item, label: item.departmentName, value: item.id, children };
    });
    postOpts.value = arr.filter((item) => item.children && item.children.length > 0);
  });
};
function updatePost(postId) {
  formInfo.value.userIds = [];
  sectionUserOpts.value = allUsers.value.filter((i) => i.postId == postId);
}
let sectionUserOpts = ref([]);
let allUsers = ref([]);
// 获取当前标段下的人员
const querySectionUserFunc = (requestId) => {
  let { orgId } = sectionInfo;
  getIdentityList({ orgId: formInfo.value?.orgId || orgId, approveStatus: 'APPROVAL', status: 'ACTIVE', excludeIdentityTypes: ['WORKER'] }).then(
    (res) => {
      if (!isLatestRequest(requestId) || !drawerVisible.value) return;
      allUsers.value = res.rows || [];
      sectionUserOpts.value = allUsers.value.filter((i) => i.postId == formInfo.value.postId);
      if (formInfo.value?.userIds?.length) {
        formInfo.value.userIds = formInfo.value.userIds.filter((id) => sectionUserOpts.value.some((obj) => obj.id == id));
      }
    }
  );
};
// 获取数据详情
function getDataDetail(id, requestId) {
  detailPostResService({ id }).then((res) => {
    if (!isLatestRequest(requestId) || !drawerVisible.value) return;
    formInfo.value = res.data || {};
    formInfo.value.userIds = formInfo.value?.users?.map((item) => item.identityId);
    querySectionUserFunc(requestId);
    getPostOpts(requestId);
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
        addPostResService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            if (type != 1) {
              drawerVisible.value = false;
            } else {
              formInfo.value = {};
              const requestId = beginRequest();
              getPostOpts(requestId);
              querySectionUserFunc(requestId);
            }
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        editPostResService(params)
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
  params.departmentId = findParentByChildId(postOpts.value, params.postId)?.value || '';
  params.userIds = formInfo.value.userIds.toString();
  return params;
}
function findParentByChildId(tree, targetId) {
  for (const parent of tree) {
    if (parent.children && Array.isArray(parent.children)) {
      const hasChild = parent.children.some((child) => child.id === targetId);
      if (hasChild) {
        return parent;
      }
    }
  }
  return null; // 未找到
}
// drawer-关闭
function dialogClosed() {
  // 关闭后不再接收旧记录的详情、岗位和人员响应。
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
