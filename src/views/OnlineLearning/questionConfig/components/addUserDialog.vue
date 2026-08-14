<template>
  <div class="">
    <!-- 添加人员-dialog -->
    <DefaultDialog title="添加人员" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
      <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top" v-loading="loading">
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="维护人员" prop="identityIdList">
              <el-select multiple v-model="formInfo.identityIdList" placeholder="请选择">
                <el-option v-for="item in userOpts" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">确认</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { ref, inject } from 'vue';
import { addQuestionMaintainersService } from '@/data/onlineLearningApi/questionApi.js';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getCurOrgIdByIdentity } from '@/utils/section';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
let formInfo = ref({
  identityIdList: [],
});
const rules = {
  identityIdList: [{ required: true, message: '请选择人员', trigger: 'blur' }],
};
let actionType = null;
function showDialog(type, curUser) {
  actionType = type;
  dialogVisible.value = true;
  sectionInfo.value = getCurOrgAndProjectId(2);
  getUserOpts(curUser);
}

const props = defineProps({
  sectionUser: {
    type: Object,
    default: () => ({}),
  },
  projectUser: {
    type: Object,
    default: () => ({}),
  },
  uniUser: {
    type: Object,
    default: () => ({}),
  },
});

const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
let sectionInfo = ref(getCurOrgAndProjectId(2));
const userOpts = ref([]);
// 获取人员Opts
function getUserOpts() {
  wrapLoading(async () => {
    let { orgId, supervisionId } = getCurOrgIdByIdentity();
    if (orgId || supervisionId) {
      getIdentityList({ orgId, supervisionId, approveStatus: 'APPROVAL', status: 'ACTIVE', includeIdentityTypes: [userIdentity.value.type] }).then(
        (res) => {
          let arr = res?.rows || [];
          userOpts.value = arr;
          determineDefaultSelections();
          // let ids = curUser.map((item) => item.id);
          // 过滤掉已选择过的人员
          // userOpts.value = arr.filter((item) => !ids.includes(item.id));
        }
      );
    }
  });
}

const determineDefaultSelections = () => {
  const { sectionUser, projectUser, uniUser } = props;
  if (sectionUser && Array.isArray(sectionUser)) {
    formInfo.value.identityIdList = sectionUser.map((item) => item.id);
  } else if (projectUser && Array.isArray(projectUser)) {
    formInfo.value.identityIdList = projectUser.map((item) => item.id);
  } else {
    formInfo.value.identityIdList = uniUser.map((item) => item.id);
  }
};
// 弹窗关闭
function dialogClosed() {
  formInfo.value = {};
  dialogVisible.value = false;
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let { orgId, supervisionId, projectId } = userIdentity.value;
      let basicPrams = { ...formInfo.value, type: actionType, orgId, supervisionId, projectId };
      addQuestionMaintainersService({ ...basicPrams })
        .then(() => {
          emit('refreshData');
          ElMessage.success('操作成功!');
          dialogVisible.value = false;
        })
        .finally(() => {
          submitLoading.value = false;
        });
    }
  });
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.detailInfo {
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-sizing: border-box;
  border-radius: 6px;
  &_row {
    display: flex;
    .rowItem {
      width: 50%;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      .value {
        flex: 1;
      }
    }
  }
  &_fileBox {
    display: flex;
    flex-direction: column;
    gap: 8px;
    .fileRow {
      background-color: #ffffff;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .img {
        height: 200px;
        width: 100%;
        border-radius: 6px;
      }
    }
  }
}
</style>
