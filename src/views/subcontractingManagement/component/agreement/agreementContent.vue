<template>
  <div class="w-full h-full position-relative" style="display: flex; flex-direction: column; justify-content: space-between; width: 100%">
    <!-- 协议文件 -->
    <el-scrollbar height="100%">
      <div class="m-auto max-w-[1040px] w-full" v-loading="loading">
        <el-form ref="deptFormRef" :model="formInfo" :rules="rules" label-position="top" class="w-full">
          <el-row :gutter="10">
            <el-col :span="10">
              <el-form-item label="协议名称" prop="agreementName" class="party-member-item">
                <el-input v-model="formInfo.agreementName" placeholder="请输入" :disabled="editorDisable" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="10" :offset="4">
              <el-form-item label="签订日期" prop="signDate">
                <el-date-picker
                  v-model="formInfo.signDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  :disabled="editorDisable"
                  format="YYYY-MM-DD"
                  placeholder="请选择"
                  style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="施工队伍" prop="constructionTeamId">
                <el-input v-if="parameterType == 'detail'" v-model="formInfo.constructionTeamName" :disabled="editorDisable" maxlength="50" />
                <el-select
                  v-else
                  @clear="
                    () => {
                      formInfo.constructionUnitId = '';
                      teamList = [];
                    }
                  "
                  clearable
                  v-model="formInfo.constructionTeamId"
                  placeholder="请选择"
                  @change="obtainTeamFunc"
                  :disabled="editorDisable">
                  <el-option :label="item.crewName" :value="item.id" v-for="(item, index) in constructionTeam" :key="index" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10" :offset="4">
              <el-form-item label="施工班组" prop="constructionUnitId">
                <el-input v-if="parameterType == 'detail'" v-model="formInfo.constructionUnitName" :disabled="editorDisable" maxlength="50" />
                <el-select v-else :disabled="editorDisable" clearable v-model="formInfo.constructionUnitId" placeholder="请选择">
                  <el-option :label="item.crewName" :value="item.id" v-for="(item, index) in teamList" :key="index" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="公司名称 （甲方）" prop="companyA">
                <el-autocomplete
                  :disabled="editorDisable"
                  v-model="formInfo.companyA"
                  :fetch-suggestions="remoteCompany"
                  clearable
                  placeholder="请输入" />
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.companyA" placeholder="请输入名称" :disabled="editorDisable" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="10" :offset="4">
              <el-form-item label="公司名称 （乙方）" prop="companyB">
                <el-autocomplete
                  :disabled="editorDisable"
                  v-model="formInfo.companyB"
                  :fetch-suggestions="remoteCompany"
                  clearable
                  placeholder="请输入" />
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.companyB" placeholder="请输入名称" :disabled="editorDisable" /> -->
              </el-form-item>
            </el-col>
            <template v-for="(party, index) in formInfo.constructionOtherJson" :key="index">
              <el-col :span="10" :offset="index % 2 === 1 ? 4 : 0" class="">
                <el-form-item
                  class="company"
                  :label="`公司名称 （${party.type}）`"
                  :prop="`constructionOtherJson.${index}.value`"
                  :rules="additionalPartiesRules">
                  <template #label>
                    <span class="check-personnel"> 公司名称 （{{ party.type }}）</span>
                    <el-icon v-if="!editorDisable" @click="removeParty(index)" class="cursor-pointer !text-[#ff4d4f] ml-60%"><Delete /></el-icon>
                  </template>
                  <el-autocomplete
                    :disabled="editorDisable"
                    v-model="party.value"
                    :fetch-suggestions="remoteCompany"
                    clearable
                    placeholder="请输入" />
                  <!-- <el-input maxlength="50" show-word-limit v-model="party.value" placeholder="请输入名称" :disabled="editorDisable" /> -->
                </el-form-item>
              </el-col>
            </template>
            <el-col :span="24" v-if="formInfo.constructionOtherJson.length < 3 && parameterType !== 'detail' && !editorDisable" class="mb-10">
              <div class="footer" @click="addParty()">
                <div class="btn">添加公司主体 例:（丙方、丁方、戊方）</div>
              </div>
            </el-col>
            <el-col :span="24" v-for="(item, i) in fileTable" :key="i" class="w-full">
              <FileUpload
                :multiple="true"
                :disabled="editorDisable"
                custom-module="SUBCONTRACTING_MANAGEMENT"
                :show-label="true"
                :form-label="fileTableTypeName[item.type]"
                :label-required="item.required"
                :showUploadBtn="showUploadBtnFunc(item)"
                :limit="9"
                :showDel="parameterType !== 'detail' && !editorDisable"
                :show-tips="true"
                :file-type="['pdf']"
                :showPrompt="showPromptFunc(item.type)"
                v-model="item.fileList">
                <template #default>
                  <div class="w-[54vw] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </el-scrollbar>
    <div v-if="parameterType != 'detail'" class="position-absolute t-0 right-20">
      <el-button v-if="editorDisable == false" type="primary" @click="submitForm">保存</el-button>
      <el-button v-else type="primary" @click="editorDisable = false">编辑</el-button>
    </div>
  </div>
</template>

<script setup>
import { queryKeyWordsList } from '@/data/OperationManage/dataManage';
import { agreementAdd, agreementDetail, agreementUpdate } from '@/data/subcontractingManagement/agreementContent';
import { Delete, UploadFilled } from '@element-plus/icons-vue';
import { inject, ref, onMounted } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { getWorkCrewList } from '@/data/bidSectionGroup/bidSectionGroup';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const parameterType = inject('parameterType'); // 提供参数类型给子组件来判断是  add/edit/detail
const editorDisable = ref(false); // 是否禁用编辑
const constructionTeam = ref([]); // 施工队伍列表
const teamList = ref([]); // 施工班组列表
const props = defineProps({
  fatherSubcontractingId: {
    type: String,
    default: '',
  },
});
const agreementId = ref(''); //主键id
const loading = ref(false);
const emit = defineEmits(['subcontracting-id']);
const fileTableTypeName = {
  CONTRACT_INFO: '合同正文',
  ATTACHMENT: '附件及相关资料',
  COMPANY_INFO: '企业信息及相关资料',
};
const showUploadBtnFunc = (item) => {
  if (item.fileList?.length < 9 && parameterType.value !== 'detail') {
    return true;
  } else {
    return false;
  }
};
const fileTable = ref([
  {
    type: 'CONTRACT_INFO',
    typeName: '合同正文',
    fileList: [],
    fileId: '',
    required: true,
  },
  {
    type: 'ATTACHMENT',
    typeName: '附件及相关资料',
    fileList: [],
    fileId: '',
    required: true,
  },
  {
    type: 'COMPANY_INFO',
    typeName: '企业信息及相关资料',
    fileList: [],
    fileId: '',
    required: true,
  },
]);
// 提示信息函数
const showPromptFunc = (type) => {
  if (type == 'ATTACHMENT') {
    return '(分包人营业执照、安全生产许可证、银行开户证明、资质证书（如有）复印件）';
  }
  if (type == 'COMPANY_INFO') {
    return '(分包人有关企业信息介绍等资料)';
  }
  return '';
};
//获取施工队伍列表
const getWorkCrewListFunc = async () => {
  // 调用施工队伍列表接口
  await getWorkCrewList({ orgId: userIdentity.value.orgId, projectId: userIdentity.value.projectId, status: true }).then((res) => {
    constructionTeam.value = res.data;
    loading.value = false;
  });
};

// 自定义校验函数：检查公司名称唯一性
const checkPartyUnique = (rule, value, callback) => {
  if (!value) {
    callback();
    return;
  }

  // 收集所有已输入的公司名称
  const allParties = [formInfo.value.companyA, formInfo.value.companyB, ...formInfo.value.constructionOtherJson.map((party) => party.value)].filter(
    Boolean
  ); // 过滤掉空值

  // 检查当前值是否重复
  if (allParties.filter((party) => party === value).length > 1) {
    callback(new Error('该公司名称已被其他方使用，请输入不同名称'));
  } else {
    callback();
  }
};
// 额外方公司名称校验规则
const additionalPartiesRules = ref([
  { required: true, message: '请输入公司名称', trigger: ['blur'] },
  { validator: checkPartyUnique, trigger: ['blur', 'change'] },
]);
// 表单校验
const rules = ref({
  signDate: [{ required: true, message: '请输入签订日期', trigger: ['blur'] }],
  agreementName: [{ required: true, message: '请输入协议名称', trigger: ['blur'] }],
  companyA: [
    { required: true, message: '请输入甲方名称', trigger: ['blur'] },
    { validator: checkPartyUnique, trigger: ['blur', 'change'] },
  ],
  companyB: [
    { required: true, message: '请输入乙方名称', trigger: ['blur'] },
    { validator: checkPartyUnique, trigger: ['blur', 'change'] },
  ],
});
// 文件校验
function validateFile() {
  // let nameArr = fileTable.value.filter((item) => item.required && item.fileList.length == 0).map((item) => item.typeName);
  let nameArr = fileTable.value.filter((item) => item.required && item.fileList.length == 0).map((item) => fileTableTypeName[item.type]);
  if (nameArr.length) {
    let nameStr = nameArr.toString();
    ElMessage.warning(`${nameStr}不能为空!`);
    return false;
  }
  return true;
}
const partyTypes = ['丙方', '丁方', '戊方'];
const formInfo = ref({
  agreementName: '',
  companyA: '',
  companyB: '',
  constructionOtherJson: [],
  orgId: orgId,
  projectId: projectId,
  constructionTeamId: '',
  constructionUnitId: '',
  constructionTeamName: '',
  constructionUnitName: '',
});

// 为动态添加的额外方添加校验规则
const deptFormRef = ref();
// const validateAdditionalParty = (rule, value, callback) => {
//   if (!value) {
//     callback(new Error('请输入公司名称'));
//     return;
//   }
//   checkPartyUnique(rule, value, callback);
// };

const addParty = () => {
  if (formInfo.value.constructionOtherJson.length < 3) {
    // 获取已使用的类型
    const usedTypes = formInfo.value.constructionOtherJson.map((party) => party.type);
    // 找到第一个未使用的类型
    const unusedType = partyTypes.find((type) => !usedTypes.includes(type));
    if (unusedType) {
      formInfo.value.constructionOtherJson.push({ type: unusedType, value: '' });
    }
  }
};

const removeParty = (index) => {
  formInfo.value.constructionOtherJson.splice(index, 1);
};

// 施工班组列表
const obtainTeamFunc = (value) => {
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

// 提交表单保存接口
const submitForm = () => {
  // 提交表单
  deptFormRef.value.validate((valid) => {
    if (valid) {
      if (!validateFile()) {
        return;
      }
      let fileTables = fileTable.value.map((item) => {
        return {
          type: item.type,
          businessId: agreementId.value,
          // typeName: item.typeName,
          fileIds: item.fileList?.map((item) => item.id) || [],
        };
      });

      formInfo.value.files = fileTables;
      // 提交表单数据
      console.log('表单校验通过，提交数据:', formInfo.value);
      if (parameterType.value === 'add') {
        editorDisable.value = true;
        loading.value = true;
        agreementAdd(formInfo.value).then((res) => {
          if (res.code === 200) {
            ElMessage.success(res.msg || '新增成功');
            // add后接口返回id 赋值给分包ID
            emit('subcontracting-id', res.data.id);
            // 调用详情接口
            subAgreementDetailFunc(res.data.id);
          } else {
            ElMessage.error(res.msg || '新增失败');
          }
        });
      } else {
        editorDisable.value = true;
        loading.value = true;

        agreementUpdate(formInfo.value).then((res) => {
          if (res.code === 200) {
            ElMessage.success(res.msg || '更新成功');
            // add后接口返回id 赋值给分包ID
            emit('subcontracting-id', res.data.id);
            // 调用详情接口
            subAgreementDetailFunc(res.data.id);
          } else {
            ElMessage.error(res.msg || '更新失败');
          }
        });
      }

      // return;
      // // add后接口返回id 赋值给分包ID
      // emit('subcontracting-id', '123254657568');
      // // 调用详情接口
      // subAgreementDetailFunc();
    } else {
      console.log('表单校验失败');
    }
  });
};

// 协议详情
const subAgreementDetailFunc = async (ParameterAgreementId) => {
  // 调用详情接口
  await agreementDetail({ id: ParameterAgreementId || agreementId.value }).then((res) => {
    formInfo.value = {};
    formInfo.value = res.data;
    if (res.data.fileList?.length) {
      let fileList = res.data.fileList?.filter((item) => item.type == 'CONTRACT_INFO' || item.type == 'COMPANY_INFO' || item.type == 'ATTACHMENT');
      fileTable.value = fileList.map((item) => ({
        fileList: item.files || [],
        type: item.type,
        typeName: fileTableTypeName[item.type],
        required: true,
      }));
    }
    obtainTeamFunc(formInfo.value.constructionTeamId); // 施工班组列表回显
    loading.value = false;
  });
};
// 公司名称
// const orgOpts = ref([]);
// const cardloading = ref(false);
const remoteCompany = (queryString, cd) => {
  if (!queryString) {
    // orgOpts.value = [];
    cd([]);
    return;
  }
  queryKeyWordsList({ keyWords: queryString, type: 'AGREEMENT_COMPANY' })
    .then((res) => {
      // orgOpts.value = res.data;
      cd(res.data);
    })
    .catch(() => {
      cd([]);
    });
};

// agreementId.value = computed(() => props.fatherSubcontractingId);
onMounted(async () => {
  loading.value = true;
  if (parameterType.value === 'detail') {
    editorDisable.value = true;
  } else {
    await getWorkCrewListFunc();
  }
  // 调用详情接口
  if (props.fatherSubcontractingId) {
    agreementId.value = props.fatherSubcontractingId;
    await subAgreementDetailFunc();
  } else {
    formInfo.value = {
      constructionOtherJson: [],
    };
    formInfo.value.projectId = projectId || '';
    formInfo.value.orgId = orgId;
  }
});
</script>

<style lang="scss" scoped>
/* 必填星号 */
// .check-personnel::before {
//   content: '*';
//   color: #ff4d4f;
//   margin-right: 2px;
// }
.company :deep(.el-form-item__label) {
  width: 100%;
  display: flex;
  // justify-content: space-between;
  align-items: center;
  // justify-content: center;
}
.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border: 2px dashed #3a98ef;
  border-radius: 4px;
  cursor: pointer;
  .btn {
    display: flex;
    align-items: center;
    gap: 5px;
    color: #3a98ef;
  }
}
</style>
