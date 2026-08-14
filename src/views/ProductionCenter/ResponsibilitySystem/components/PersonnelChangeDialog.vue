<template>
  <div class="">
    <!-- 人员变更 -->
    <DefaultDialog :title="dialogTitle" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <el-scrollbar height="500px">
        <div style="padding-bottom: 30px; overflow-x: hidden">
          <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="变更岗位" prop="postId">
                  <el-cascader
                    v-model="formInfo.postId"
                    :options="postOpts"
                    :props="{ label: 'label', value: 'value', children: 'children', multiple: false, emitPath: false }"
                    style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="变更前人员" prop="beforeUserName">
                  <el-autocomplete
                    v-model="formInfo.beforeUserName"
                    :fetch-suggestions="querySearchAsync"
                    placeholder="请输入"
                    @input="handleBeforeUserInput"
                    @select="handleSelect"
                    @clear="clearBeforeUser"
                    clearable
                    class="w-full" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="变更后人员" prop="afterUserId">
                  <el-select filterable v-model="formInfo.afterUserId" placeholder="请选择" clearable>
                    <el-option v-for="item in sectionUserOpts" :key="item.id" :label="item.name" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="交接日期" prop="handoverDate">
                  <el-date-picker v-model="formInfo.handoverDate" value-format="YYYY-MM-DD" type="date" placeholder="选择日期" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="变更原因" prop="changeCause">
                  <el-input
                    :autosize="{ minRows: 5, maxRows: 20 }"
                    maxlength="800"
                    show-word-limit
                    type="textarea"
                    v-model="formInfo.changeCause"
                    placeholder="请输入原因" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item prop="files">
                  <div style="line-height: 1.2; width: 100%">
                    <FileUpload
                      :show-label="true"
                      :labelRequired="true"
                      :customModule="'PERSONNELCHANGES:SHOW'"
                      :form-label="'变更批复文件'"
                      multiple
                      :limit="999"
                      :show-tips="true"
                      :file-type="['pdf']"
                      v-model="formInfo.files">
                      <template #default>
                        <div class="w-[930px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                          <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                          <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                        </div>
                      </template>
                    </FileUpload>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-scrollbar>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { getDepartmentPostTree } from '@/data/departPosition';
import { UploadFilled } from '@element-plus/icons-vue';
import { editPersonnelChangeService, addPersonnelChangeService, detailPersonnelChangeService } from '@/data/responsibilitySystem';
//   import acceptDetail from './acceptDetail.vue';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import dayjs from 'dayjs';
import { useLatestRequest } from '@/composables/useLatestRequest';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
let formInfo = ref({
  files: [],
});
// 缓存最后一次从候选列表明确选择的人员，用于识别后续的手工输入。
const selectedBeforeUser = ref(null);
const { beginRequest, isLatestRequest, invalidateRequest } = useLatestRequest();
// 获取岗位
const postOpts = ref([]);
const getPostOpts = (requestId) => {
  let { orgId } = getCurOrgAndProjectId(2);
  getDepartmentPostTree({ orgId: formInfo.value.orgId || orgId, isShowAll: true }).then((res) => {
    if (!isLatestRequest(requestId) || !dialogVisible.value) return;
    postOpts.value = res?.data?.data || [];
    postOpts.value = postOpts.value.map((item) => {
      let children =
        item?.posts && item?.posts.length > 0
          ? item.posts.map((p) => {
              return { ...p, label: p.postName, value: p.id };
            })
          : null;
      return { ...item, label: item.departmentName, value: item.id, children };
    });
  });
};
const rules = {
  postId: [
    {
      required: true,
      message: '变更岗位不能为空',
      trigger: 'change',
    },
  ],
  beforeUserName: [
    {
      required: true,
      message: '变更前人员不能为空',
      trigger: 'change',
    },
  ],
  afterUserId: [
    {
      required: true,
      message: '变更后人员不能为空',
      trigger: 'change',
    },
  ],
  handoverDate: [
    {
      required: true,
      message: '交接日期不能为空',
      trigger: 'blur',
    },
  ],
  changeCause: [
    {
      required: true,
      message: '变更原因不能为空',
      trigger: 'change',
    },
  ],
  files: [
    {
      required: true,
      message: '附件不能为空',
      trigger: 'change',
    },
  ],
};
const titleMap = {
  edit: '人员变更',
  detail: '详情',
  add: '人员变更',
};
// 当前标段信息
let sectionInfo = {};
const dialogType = ref('');
function showDialog(row, type) {
  const requestId = beginRequest();
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  sectionInfo = getCurOrgAndProjectId(2);
  selectedBeforeUser.value = null;
  dialogVisible.value = true;
  if (row?.id) {
    getDataDetail(row.id, requestId);
  } else {
    getPostOpts(requestId);
    querySectionUserFunc(requestId);
    formInfo.value.handoverDate = dayjs(Date.now()).format('YYYY-MM-DD');
  }
}
// 获取详情
function getDataDetail(id, requestId) {
  detailPersonnelChangeService({ id }).then((res) => {
    if (!isLatestRequest(requestId) || !dialogVisible.value) return;
    formInfo.value = res?.data || {};
    selectedBeforeUser.value =
      formInfo.value.beforeUserId && formInfo.value.beforeUserName ? { id: formInfo.value.beforeUserId, name: formInfo.value.beforeUserName } : null;
    getPostOpts(requestId);
    querySectionUserFunc(requestId);
  });
}
// 弹窗关闭
function dialogClosed() {
  // 关闭弹窗时让旧详情及其关联选项请求失效。
  invalidateRequest();
  dialogVisible.value = false;
  selectedBeforeUser.value = null;
  formInfo.value = { files: [] };
}
let sectionUserOpts = ref([]);
// 获取当前标段下的人员
const querySectionUserFunc = (requestId) => {
  let { orgId } = sectionInfo;
  getIdentityList({ orgId: formInfo.value?.orgId || orgId, approveStatus: 'APPROVAL', status: 'ACTIVE', excludeIdentityTypes: ['WORKER'] }).then(
    (res) => {
      if (!isLatestRequest(requestId) || !dialogVisible.value) return;
      sectionUserOpts.value = res.rows;
    }
  );
};
const handleSelect = (item) => {
  selectedBeforeUser.value = { id: item.id, name: item.name };
  formInfo.value.beforeUserId = item.id;
  formInfo.value.beforeUserName = item.name;
};
const handleBeforeUserInput = (value) => {
  // 手工姓名允许提交；仅当文本仍匹配已选人员时才携带其系统 ID。
  const selectedUser = selectedBeforeUser.value;
  formInfo.value.beforeUserId = selectedUser && value === selectedUser.name ? selectedUser.id : null;
};
function clearBeforeUser() {
  selectedBeforeUser.value = null;
  formInfo.value.beforeUserId = null;
  formInfo.value.beforeUserName = null;
}
const querySearchAsync = async (queryString, cb) => {
  let { orgId } = sectionInfo;
  const res = await getIdentityList({
    orgId: formInfo.value?.orgId || orgId,
    name: queryString,
    approveStatus: 'APPROVAL',
    status: 'ACTIVE',
    excludeIdentityTypes: ['WORKER'], // 排除特定身份人员
  });
  const list = res.rows || [];
  const suggestions = list.map((item) => ({
    value: item.name,
    ...item,
  }));
  cb(suggestions);
};
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      submitLoading.value = true;
      if (dialogType.value == 'edit') {
        editPersonnelChangeService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        addPersonnelChangeService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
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
  let params = { ...formInfo.value, orgId: formInfo.value.orgId || orgId, projectId: formInfo.value.projectId || projectId };
  params.fileIds = formInfo.value.files.map((item) => item.id);
  return params;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
