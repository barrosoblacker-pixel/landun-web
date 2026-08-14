<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="titleMap[dialogType]"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="800px"
    @close="dialogClosed">
    <div v-loading="submitLoading">
      <div v-if="dialogType == 'detail'" class="mb-4">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4"> 协议名称：{{ formInfoDetail.fileName }} </el-col>
          <el-col :span="12" class="mb-4"> 协议类型：{{ agreementTypeOptions.mapper[formInfoDetail.agreementType] || '-' }} </el-col>

          <el-col :span="12"> 签订日期：{{ formInfoDetail.signDate }} </el-col>
          <el-col :span="12" class="mb-4">
            施工队伍：{{ formInfoDetail.constructionName || '-' }}<span v-if="formInfoDetail.crewName">-{{ formInfoDetail.crewName || '-' }}</span>
          </el-col>
          <el-col :span="12" class="mb-4">公司名称 （甲方）：{{ formInfoDetail.firstParty || '-' }} </el-col>
          <el-col :span="12">公司名称 （乙方）：{{ formInfoDetail.secondParty || '-' }} </el-col>
          <el-col :span="12" class="mb-4">提交人：{{ formInfoDetail.createBy?.name }} </el-col>
          <el-col :span="12">提交时间：{{ formInfoDetail.createTime }} </el-col>
          <el-col :span="12">
            <p>资格条件（营业执照）</p>
            <div v-if="formInfoDetail.eligibilityList.length > 0">
              <FileUpload
                :showDel="false"
                :showUpload="false"
                :nameWidth="220"
                :showUploadBtn="false"
                :org-id="orgId"
                :project-id="projectId || ''"
                :limit="10"
                :show-tips="false"
                :file-type="['jpg', 'jpeg', 'png', 'pdf']"
                v-model="formInfoDetail.eligibilityList">
              </FileUpload>
            </div>
          </el-col>
          <el-col :span="12">
            <p>合同</p>
            <div>
              <FileUpload
                :showDel="false"
                :showUpload="false"
                :nameWidth="220"
                :showUploadBtn="false"
                :org-id="orgId"
                :project-id="projectId || ''"
                :limit="10"
                :show-tips="false"
                :file-type="['jpg', 'jpeg', 'png', 'pdf']"
                v-model="formInfoDetail.contractList">
              </FileUpload>
            </div>
          </el-col>
        </el-row>
      </div>
      <div v-else>
        <el-form ref="deptFormRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="协议名称" prop="fileName">
                <el-input maxlength="50" show-word-limit v-model="formInfo.fileName" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="协议类型" prop="agreementType">
                <el-select filter v-model="formInfo.agreementType" placeholder="请选择" clearable>
                  <el-option v-for="item in agreementTypeOptions.options || []" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.fileName" placeholder="劳务合同、分包合同、租赁合同" /> -->
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="签订日期" prop="signDate">
                <el-date-picker
                  value-format="YYYY-MM-DD"
                  :disabled-date="disabledDate"
                  class="!w-full"
                  v-model="formInfo.signDate"
                  type="date"
                  placeholder="请选择时间" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="施工队伍" prop="constructionId">
                <el-select clearable v-model="formInfo.constructionId" placeholder="请选择" @change="obtainTeamFunc">
                  <el-option :label="item.crewName" :value="item.id" v-for="(item, index) in constructionTeam" :key="index" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="施工班组" prop="crewId">
                <el-select clearable v-model="formInfo.crewId" placeholder="请选择">
                  <el-option :label="item.crewName" :value="item.id" v-for="(item, index) in teamList" :key="index" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="公司名称 （甲方）" prop="firstParty">
                <el-autocomplete v-model="formInfo.firstParty" :fetch-suggestions="remoteCompany" clearable placeholder="请输入" />
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.firstParty" placeholder="请输入名称" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="公司名称 （乙方）" prop="secondParty">
                <el-autocomplete v-model="formInfo.secondParty" :fetch-suggestions="remoteCompany" clearable placeholder="请输入" />
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.secondParty" placeholder="请输入名称" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="资格条件（营业执照）" prop="conditionFileList">
                <div style="line-height: 1.2" class="w-full">
                  <FileUpload
                    :showDownload="false"
                    :nameWidth="220"
                    :showUploadBtn="formInfo?.conditionFileList?.length < 9"
                    :org-id="orgId"
                    :project-id="projectId || ''"
                    :limit="10"
                    :show-tips="false"
                    :file-type="['jpg', 'jpeg', 'png', 'pdf']"
                    v-model="formInfo.conditionFileList">
                    <template #default>
                      <div class="w-[380px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                        <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                        <div class="el-upload__text">
                          <span style="color: #1892ff">点击上传,</span>
                          <span class="text-[#999999] text-[13px]"> 支持上传jpg、jpeg、png、pdf文件格式</span>
                        </div>
                      </div>
                    </template>
                  </FileUpload>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="合同" prop="contractFileList">
                <div style="line-height: 1.2" class="w-full">
                  <FileUpload
                    :showDownload="false"
                    :nameWidth="220"
                    :showUploadBtn="formInfo?.contractFileList?.length < 9"
                    :org-id="orgId"
                    :project-id="projectId || ''"
                    :limit="10"
                    :show-tips="false"
                    :file-type="['pdf']"
                    v-model="formInfo.contractFileList">
                    <template #default>
                      <div class="w-[380px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                        <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                        <div class="el-upload__text">
                          <span style="color: #1892ff">点击上传,</span>
                          <span class="text-[#999999] text-[13px]"> 支持上传pdf文件格式</span>
                        </div>
                      </div>
                    </template>
                  </FileUpload>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>

    <template #footer>
      <div class="dialog-foote flex" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading && dialogType !== 'detail'">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button :disabled="submitLoading" type="primary" @click="submitForm('TO_BE_SUBMITTED')">保存</el-button>
        <!-- <InitiateApprovalButton
          class="ml-2"
          type="primary"
          :buttonText="'保存并审核'"
          :disabled="submitLoading"
          :modelName="ApprovalFlowModuleEnum.STAKEHOLDER_MANAGEMENT"
          :callback="callback"
          @submit-success="getPersonnelList" /> -->
        <!-- <el-button :disabled="submitLoading" type="primary" @click="submitForm('IN_REVIEW')">保存并审核</el-button> -->
      </div>
    </template>
  </DefaultDialog>
</template>
<script setup>
import { queryKeyWordsList } from '@/data/OperationManage/dataManage';
import { ref, computed } from 'vue';
import { agreementTypeOptions } from '@/enums/stakeholder';
import { relatedManageAdd, relatedManageEdit, relatedManageDetail } from '@/data/ManagementSystem/StakeholderManagement';
import { getWorkCrewList } from '@/data/bidSectionGroup/bidSectionGroup';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage } from 'element-plus';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
// import { ApprovalFlowModuleEnum } from '@/enums/global';
// import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const deptFormRef = ref();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;

const emit = defineEmits(['refreshData']);
let formInfo = ref({
  contractFileList: [],
  conditionFileList: [],
});
const rules = {
  agreementType: [{ required: true, message: '请选择协议类型', trigger: 'blur' }],
  fileName: [{ required: true, message: '请输入协议名称', trigger: 'blur' }],
  signDate: [{ required: true, message: '请选择时间', trigger: 'blur' }],
  contractFileList: [{ required: true, message: '请上传文件', trigger: 'blur' }],
  firstParty: [{ required: true, message: '甲方不能为空', trigger: 'blur' }],
  secondParty: [{ required: true, message: '乙方不能为空', trigger: 'blur' }],
};
// 合同签订日期禁用当前日期以后的日期
const disabledDate = (time) => {
  const today = new Date().setHours(0, 0, 0, 0);
  const timeValue = time.getTime();
  return timeValue > today;
};
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
const constructionTeam = ref([]);
const teamList = ref([]);
const dialogType = ref('');

const showDialog = async (type, row) => {
  dialogType.value = type; //新增还是编辑
  dialogVisible.value = true;
  if (type !== 'detail') {
    submitLoading.value = true;
    // 获取施工队伍列表
    await getWorkCrewList({ orgId: userIdentity.value.orgId, projectId: userIdentity.value.projectId, status: true }).then((res) => {
      constructionTeam.value = res.data;
      submitLoading.value = false;
    });
  }
  if (row?.id) {
    getDataDetail(row.id);
  }
};
const obtainTeamFunc = (value, type) => {
  if (type !== 'edit') {
    teamList.value = [];
    formInfo.value.crewId = '';
  }
  if (value) {
    // 递归查找
    const findChildren = (arr, value) => {
      let result = [];

      // 定义内部递归函数处理嵌套结构
      const search = (items) => {
        for (const item of items) {
          if (item.parentId === value) {
            result.push(item);
          }
          if (item.children && item.children.length > 0) {
            search(item.children); // 递归处理子元素
          }
        }
      };

      search(arr); // 开始搜索
      return result;
    };
    teamList.value = findChildren(constructionTeam.value, value);
  }
};
// 获取数据详情
const formInfoDetail = ref({
  eligibilityList: [],
});
function getDataDetail(id) {
  submitLoading.value = true;
  relatedManageDetail(id).then((res) => {
    submitLoading.value = false;
    if (dialogType.value == 'edit') {
      formInfo.value.id = res.data.id;
      formInfo.value.orgId = res.data.orgId;
      formInfo.value.projectId = res.data.projectId;
      formInfo.value.agreementType = res.data.agreementType;
      formInfo.value.fileName = res.data.fileName;
      formInfo.value.constructionId = res.data.constructionId;
      formInfo.value.crewId = res.data.crewId;
      formInfo.value.firstParty = res.data.firstParty;
      formInfo.value.secondParty = res.data.secondParty;
      formInfo.value.signDate = res.data.signDate;
      formInfo.value.contractFileList = res.data.contractList || []; //合同
      formInfo.value.conditionFileList = res.data.eligibilityList || []; //资格条件
      formInfo.value.contractNo = res.data.contractNo; //合同
      formInfo.value.eligibilityNo = res.data.eligibilityNo; //资格条件
      obtainTeamFunc(res.data.constructionId, 'edit');
      // teamList.value = findChildren(constructionTeam.value, formInfo.value.constructionId);
    } else {
      formInfoDetail.value = res.data;
    }
  });
}
//审核回调
// const callback = () => {
//   return formInfo.value?.id ? [formInfo.value.id] : [];
// };
// const getPersonnelList = () => {
//   dialogVisible.value = false;
//   emit('refreshData');
// };
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { conditionFileList: [], contractFileList: [] };
}
const isSameParty = computed(() => {
  const first = formInfo.value.firstParty?.trim();
  const second = formInfo.value.secondParty?.trim();

  // 都为空时不认为相同
  if (!first && !second) return false;

  return first === second;
});
function submitForm(typeSubmit) {
  //提交
  deptFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = {
        ...formInfo.value,
        projectId: projectId,
        orgId: orgId,
        conditionFileIds: formInfo.value.conditionFileList.map((item) => item.id),
        contractFileIds: formInfo.value.contractFileList.map((item) => item.id),
        status: typeSubmit,
      };
      delete params.contractFileList;
      delete params.conditionFileList;
      if (isSameParty.value) {
        ElMessage.error('甲乙方公司名称不能相同');
        submitLoading.value = false;
        return;
      }
      if (dialogType.value == 'add') {
        addRiskAssess(params);
      } else if (dialogType.value == 'edit') {
        editRiskAssess(params);
      }
    }
  });
}
// 新增
function addRiskAssess(params) {
  relatedManageAdd(params)
    .then(() => {
      dialogVisible.value = false;
      emit('refreshData');
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
// 编辑
function editRiskAssess(params) {
  relatedManageEdit(params)
    .then(() => {
      dialogVisible.value = false;
      emit('refreshData');
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
// 公司名称
const remoteCompany = (queryString, cd) => {
  if (!queryString) {
    cd([]);
    return;
  }
  queryKeyWordsList({ keyWords: queryString, type: 'RELATED_MANAGE_PARTY' })
    .then((res) => {
      cd(res.data);
    })
    .catch(() => {
      cd([]);
    });
};

defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
