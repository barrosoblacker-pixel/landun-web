<template>
  <div class="departPosition">
    <DrawerDialog :model-value="drawerVisible" direction="rtl" size="85%" close-on-click-modal append-to-body destroy-on-close @close="dialogClosed">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <div class="formContent">
        <el-scrollbar>
          <div class="contentBox">
            <div class="contentBox_top">
              <div class="contentBox_top_item">
                <div class="label">姓名：</div>
                <div class="value">{{ formInfo.name || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">政治面貌：</div>
                <div class="value">{{ POLITICAL_STATUS_MAP[formInfo.politicalStatus] || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">部门：</div>
                <div class="value">{{ formInfo.departmentName || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">岗位：</div>
                <div class="value">{{ formInfo.postName || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">进/退场日期：</div>
                <div class="value">
                  {{
                    `${formInfo.entryDate ? dayjs(formInfo.entryDate).format('YYYY-MM-DD') : '-'} 至 ${formInfo.exitDate ? dayjs(formInfo.exitDate).format('YYYY-MM-DD') : '-'}`
                  }}
                </div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">联系方式：</div>
                <div class="value">{{ formInfo.phone || formInfo.phoneNumber || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">紧急联系人：</div>
                <div class="value">{{ formInfo.emergencyContact || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">紧急联系人电话：</div>
                <div class="value">{{ formInfo.emergencyContactPhone || '-' }}</div>
              </div>
              <!-- <div class="contentBox_top_item">
                <div class="label">签订状态：</div>
                <div class="value">
                  <DictTag
                    class="text-tag"
                    effect="light"
                    round
                    :options="objectToTagsEnum(globalSignStatusTagsOptions)"
                    :value="String(formInfo.whetherSignLetter ?? '-')" />
                </div>
              </div> -->
            </div>
          </div>

          <!-- <div class="contentBox" v-if="drawerType == 'SIGN'"> -->
          <div class="contentBox" v-if="!attachmentFile?.length && (formInfo?.signFiles?.length || formInfo?.forwardSignFiles?.length)">
            <div class="content">
              <div class="content_title">岗位职责：</div>
              <div class="" v-html="formInfo.postResponsibilities || '-'"></div>
            </div>
          </div>

          <div class="contentBox contentFile" v-if="attachmentFile?.length">
            <!-- 岗位安全生产责任书 最优先展示 -->
            <!-- <div class="content">
              <FileUpload
                :showDel="false"
                :showUpload="false"
                :nameWidth="220"
                :showUploadBtn="false"
                :org-id="''"
                :project-id="''"
                :limit="10"
                :show-tips="false"
                :file-type="['jpg', 'jpeg', 'png', 'pdf']"
                v-model="attachmentFile">
              </FileUpload>
            </div> -->
            <Content :hasError="false" :data="attachmentFile" :mode-name="'MANAGE_USER_DETAIL'" />
          </div>

          <!-- 无 岗位安全生产责任书 也无 前面 时展示 -->
          <div
            class="contentBox"
            v-if="drawerType != 'SIGN' && !attachmentFile?.length && !formInfo?.signFiles?.length && !formInfo?.forwardSignFiles?.length">
            <el-empty description="暂无文件" />
          </div>
        </el-scrollbar>
      </div>
      <div style="padding: 20px 40px">
        <el-form
          v-if="drawerType == 'SIGN'"
          ref="formRef"
          :model="formInfo"
          :rules="rules"
          label-width="80px"
          label-position="top"
          style="margin: 0 50px">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="转移至部门领导签字" prop="departId">
                <el-select v-model="formInfo.departId" placeholder="请选择部门" clearable @change="updateDepart">
                  <el-option v-for="item in departmentOpts" :key="item.id" :label="item.departmentName" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="人员" prop="forwardId">
                <el-select v-model="formInfo.forwardId" placeholder="请选择人员" clearable>
                  <el-option v-for="item in userOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <!-- 签名 无 岗位安全生产责任书 才展示 -->
      <div
        class="signInfo"
        v-if="
          !attachmentFile?.length && (formInfo?.signFiles?.length || formInfo?.forwardSignFiles?.length) && formInfo?.whetherSignLetter != 'NO_SIGN'
        ">
        <div class="signBox" v-if="formInfo?.signFiles?.length">
          <div class="label">发起人签字</div>
          <div class="imgBox">
            <img :src="defile(formInfo?.signFiles[0]?.filePath || '')" alt="" />
          </div>
        </div>
        <div class="signBox" v-if="formInfo?.forwardSignFiles?.length">
          <div class="label">转交部门领导签字</div>
          <div class="imgBox">
            <img :src="defile(formInfo?.forwardSignFiles[0]?.filePath || '')" alt="" />
          </div>
        </div>
      </div>
      <template #footer v-if="drawerType == 'SIGN'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm">确认签订</el-button>
        </div>
      </template>
    </DrawerDialog>
    <signDialog ref="signDialogRef" @closeDialog="refresh" />
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
// import { globalSignStatusTagsOptions } from '@/enums/global';
import {
  // objectToTagsEnum,
  arrayToTree,
} from '@/utils/utils';
import { storeToRefs } from 'pinia';
import { getUserListByPostOrDepartment } from '@/data/ProcessManagement/ProcessManagementApi';
import signDialog from './signDialog.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
// import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { detailManageUserService } from '@/data/responsibilitySystem/index';
import { getDepartmentPostTree } from '@/data/departPosition';
import { useUserStore } from '@/store/userStore';

// src/views/ProcessManagement/AuditDrawer/ProcessContent.vue
import Content from '@/views/ProcessManagement/AuditDrawer/ProcessContent.vue';

import dayjs from 'dayjs';
import { POLITICAL_STATUS_MAP } from '../constants';
import { defile } from '@/utils/jsencrypt';
// import DictTag from '@/components/base/DictTag.vue';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const { userIdentity } = storeToRefs(useUserStore());
const formInfo = ref({
  content: '',
});
const submitLoading = ref(false);
const emit = defineEmits(['refreshData']);
const formRef = ref(null);
const rules = {
  departId: [{ required: true, message: '选择部门', trigger: 'blur' }],
  forwardId: [{ required: true, message: '请选择人员', trigger: 'blur' }],
};
//drawer-开关
const drawerVisible = ref(false);
const drawerType = ref(null);
function showDrawer(row, type) {
  drawerType.value = type;
  getDataDetail(row.id);
  drawerVisible.value = true;
  getDepartment();
}
function refresh() {
  drawerVisible.value = false;
  emit('refreshData');
}
const departmentOpts = ref([]);
// 获取部门岗位
const getDepartment = () => {
  let { orgId } = getCurOrgAndProjectId(2);
  getDepartmentPostTree({ orgId: formInfo.value?.orgId || orgId, isShowAll: false }).then((res) => {
    departmentOpts.value = arrayToTree(res?.data?.data || []);
  });
};
const attachmentFile = ref([]);
// 获取数据详情
function getDataDetail(id) {
  // const getDataDetail = async (id) => {
  detailManageUserService({ id }).then(async (res) => {
    formInfo.value = res?.data || {};

    attachmentFile.value = !formInfo.value?.signResponsibilityFiles
      ? []
      : [
          {
            ...formInfo.value?.signResponsibilityFiles,
          },
        ];
    // console.log('detailManageUserService attachmentFile ===>', attachmentFile.value);

    // 存在人员换部门等情况 需做一次过滤 避免无法匹配下拉数据
    formInfo.value.forwardId = userOpts.value.some((item) => {
      return item.id == res?.data.forwardId;
    })
      ? res?.data.forwardId
      : '';
    formInfo.value.departId = formInfo.value?.departId || formInfo.value?.departmentId || null;

    await getUserOpts(formInfo.value.departId, formInfo.value.orgId);
  });
}
function updateDepart(val) {
  if (val) {
    getUserOpts(val);
  } else {
    userOpts.value = [];
    formInfo.value.userId = null;
  }
}
const userOpts = ref([]);
// 获取部门下人员
const getUserOpts = async (val, orgId) => {
  await getUserListByPostOrDepartment('ACCORDING_DEPARTMENT_TYPES_OF_EVENTS', userIdentity.value?.orgId || orgId, val).then((res) => {
    userOpts.value = res?.data || [];
  });
};
// drawer-关闭
function dialogClosed() {
  formInfo.value = {};
  attachmentFile.value = [];
  drawerVisible.value = false;
}
const signDialogRef = ref(null);
// 确认签订
function submitForm() {
  formRef.value?.validate((valid) => {
    if (valid) {
      signDialogRef.value.openSignature(formInfo.value);
    }
  });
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
.title {
  color: #434343;
  font-size: 18px;
  cursor: pointer;
}
.signInfo {
  padding: 20px 100px;
  display: flex;
  font-size: 14px;
  justify-content: space-between;
  .signBox {
    width: 35%;
    .label {
      margin-bottom: 10px;
    }
    .imgBox {
      border: 1px solid #dfdfdf;
      height: 240px;
      width: 100%;
      img {
        width: 100%;
        height: 100%;
      }
    }
    .imgBox2 {
      // border: 1px solid #dfdfdf;
      height: 200px;
      width: 100%;
    }
  }
}
.contentBox {
  margin: 0 100px 10px;
  background-color: #f9f9f9;
  border-radius: 10px;
  overflow: hidden;
  padding: 20px;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  &_top {
    display: flex;
    flex-wrap: wrap;
    row-gap: 15px;
    &_item {
      width: 25%;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      .value {
        flex: 1;
      }
    }
  }
  .content {
    flex: 1;
  }
}
.contentFile {
  // height: 700px;
  height: calc(100vh - 300px);
  padding-top: 0;
}
.auditBox {
  margin-top: 15px;
}
</style>
