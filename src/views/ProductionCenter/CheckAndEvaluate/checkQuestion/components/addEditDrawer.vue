<template>
  <div>
    <DrawerDialog v-if="drawerVisible" v-model="drawerVisible" :with-header="false" size="90%" :before-close="handleClose">
      <div v-loading="loading">
        <div>
          <div class="cursor-pointer flex items-center" @click="handleClose">
            <el-icon size="20" color="#3F97F8">
              <workInfoBack />
            </el-icon>
            <span style="margin-left: 15px; color: #3f97f8">返回</span>
          </div>
        </div>
        <div class="drawer-container">
          <el-form ref="formRef" :model="formData" :rules="rules" label-position="top">
            <h2 class="section-title">问题信息登记</h2>
            <!-- <div class="form-section">
              <el-form-item label="检查名称" prop="checkName">
                <el-input clearable :maxlength="50" v-model="formData.checkName" placeholder="请输入检查名称" :disabled="isEditDisable" />
              </el-form-item>
            </div> -->
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="检查项目" prop="inspectionItemsId">
                  <el-select
                    clearable
                    v-model="formData.inspectionItemsId"
                    @change="inspectionItemsIdHandleChange"
                    :disabled="inspectionItemsDisabled || isEditDisable"
                    placeholder="请选择"
                    style="width: 100%">
                    <el-option v-for="item in projectList" :key="item.id" :label="item.name" :value="item.id"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="检查标段号" prop="checkOrgIds">
                  <el-select
                    clearable
                    v-model="formData.checkOrgIds"
                    placeholder="请选择"
                    style="width: 100%"
                    :disabled="isEditDisable || !formData.inspectionItemsId">
                    <el-option v-for="item in sectionListOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="作业活动/工艺类型" prop="problemCategory">
                  <!-- <el-select
                  @change="changeProblemCategory"
                  clearable
                  v-model="formData.problemCategory"
                  placeholder="请选择"
                  style="width: 100%"
                  :disabled="isEditDisable">
                  <el-option v-for="item in questionTypeArr" :key="item.value" :label="item.label" :value="item.value"></el-option>
                </el-select> -->
                  <el-select clearable v-model="formData.problemCategory" placeholder="请选择" style="width: 100%" :disabled="isEditDisable">
                    <el-option v-for="item in problemCategoryOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="问题描述" prop="problemDescription">
                  <el-autocomplete
                    v-model="formData.problemDescription"
                    :fetch-suggestions="querySearch"
                    @select="handleProblemDescriptionSelect"
                    type="textarea"
                    maxlength="10000"
                    show-word-limit
                    :autosize="{ minRows: 3 }"
                    :disabled="isEditDisable"
                    class="inline-input w-full"
                    placeholder="请输入，边输入边查询" />
                </el-form-item>
              </el-col>
              <!-- 此注释待删除：实际展示在问题描述的同一行 但放在同 el-form-item 标签下 会导致 querySearch 被反复触发 -->
              <span
                v-if="questionPhotosExample && questionPhotosExample.length > 0"
                class="text-[#3F97F8] cursor-pointer form-item-btn"
                @click="handleShowImageDialog">
                问题照片示例
              </span>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="问题依据" prop="problemBasis">
                  <el-input
                    v-model="formData.problemBasis"
                    type="textarea"
                    maxlength="10000"
                    show-word-limit
                    :autosize="{ minRows: 3 }"
                    :disabled="isEditDisable"
                    placeholder="请输入问题依据" />
                </el-form-item>
              </el-col>
              <span class="text-[#7F69FF] cursor-pointer form-item-btn" @click="handleConversationFoundation"> AI 提示 </span>
            </el-row>
            <div class="form-section">
              <div style="position: relative">
                <el-form-item label="危险有害因素" prop="questionType">
                  <!-- <el-select
                    @change="changeQusetionType"
                    clearable
                    v-model="formData.questionType"
                    placeholder="请选择"
                    style="width: 100%"
                    :disabled="isEditDisable">
                    <el-option v-for="item in questionTypeArr2" :key="item.value" :label="item.label" :value="item.value"></el-option>
                  </el-select> -->
                  <el-select multiple clearable v-model="formData.questionType" placeholder="请选择" style="width: 100%" :disabled="isEditDisable">
                    <el-option v-for="item in questionTypeOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
                  </el-select>
                </el-form-item>
                <span class="text-[#7F69FF] cursor-pointer form-item-btn" style="right: 0" @click="handleAIClassify('HAZARDOUS_HARMFUL_FACTORS')">
                  AI 提示
                </span>
              </div>
              <div style="position: relative">
                <el-form-item label="可能导致的事故类型" prop="typeFinally">
                  <el-select multiple clearable v-model="formData.typeFinally" placeholder="请选择" style="width: 100%" :disabled="isEditDisable">
                    <el-option v-for="item in typeFinallyOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
                  </el-select>
                </el-form-item>
                <span class="text-[#7F69FF] cursor-pointer form-item-btn" style="right: 0" @click="handleAIClassify('ACCIDENT_TYPE')"> AI 提示 </span>
              </div>
            </div>

            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item
                  label="是否属于隐患"
                  prop="hiddenDangerIssue"
                  :rules="[{ required: formData.hiddenDangerIssue === '0', trigger: 'change' }]">
                  <el-select
                    clearable
                    v-model="formData.hiddenDangerIssue"
                    @change="handleChangeHiddenDangerIssue"
                    placeholder="请选择"
                    style="width: 100%"
                    :disabled="isEditDisable">
                    <el-option label="是" value="1"></el-option>
                    <el-option label="否" value="0"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="&nbsp;" prop="selectHazardCategory" :rules="[{ validator: validateSelectHazardCategory, trigger: 'change' }]">
                  <el-select
                    clearable
                    v-model="formData.selectHazardCategory"
                    placeholder="请选择隐患类别"
                    style="width: 100%"
                    :default-value="new Date(2010, 9, 1)"
                    :disabled="isEditDisable || formData.hiddenDangerIssue === '0'">
                    <el-option label="一般事故隐患" value="0"></el-option>
                    <el-option label="重大事故隐患" value="1"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="检查日期" prop="inspectionDate">
                  <el-date-picker
                    clearable
                    v-model="formData.inspectionDate"
                    :disabled-date="disabledFutureDates"
                    type="date"
                    placeholder="年/月/日"
                    format="YYYY/MM/DD"
                    value-format="YYYY-MM-DD"
                    style="width: 100%"
                    :disabled="isEditDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item prop="inspectorsIdentity" class="icon_label">
                  <template #label>
                    <span>检查人员</span>
                    <el-tooltip class="box-item" effect="dark" placement="top">
                      <template v-slot:content>
                        <div class="text-wrapper">
                          {{ prompt }}
                        </div>
                      </template>
                      <el-icon size="17" color="#9d9d9d" class="ml-2">
                        <QuestionFilled />
                      </el-icon>
                    </el-tooltip>
                  </template>
                  <!-- 检查人员参见三方身份使用下拉 -->
                  <template v-if="identityType.includes(userIdentity.type)">
                    <el-select
                      v-if="existIdentity"
                      v-model="formData.inspectorsIdentity"
                      placeholder="请选择"
                      @change="handleSelect"
                      :disabled="isEditDisable">
                      <el-option
                        v-for="item in personnelList"
                        :key="item.inspectorsIdentity"
                        :label="item.inspectorsName"
                        :value="item.inspectorsIdentity" />
                    </el-select>
                    <!-- 检查人员不在当前标段下则直接回显名称 -->
                    <el-input v-else disabled clearable v-model="formData.inspectorsName" />
                  </template>
                  <!-- 行业专家身份直接禁用 -->
                  <template v-else>
                    <el-input disabled clearable v-model="formData.inspectorsName" />
                  </template>

                  <!-- <el-autocomplete
                    v-model="formData.inspectorsName"
                    :fetch-suggestions="querySearchAsync"
                    placeholder="请输入"
                    @select="handleSelect"
                    clearable
                    class="w-full" /> -->
                </el-form-item>
              </el-col>
            </el-row>

            <div class="form-section">
              <el-form-item label="整改类型" prop="rectificationType">
                <el-select
                  clearable
                  v-model="formData.rectificationType"
                  @change="handleRectificationTypeChange"
                  placeholder="请选择"
                  style="width: 100%"
                  :disabled="isEditDisable">
                  <el-option v-for="(item, index) in rectificationTypeOpts" :label="item.label" :key="index" :value="item.value"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="整改截止日期" prop="deadlineRectification">
                <el-date-picker
                  clearable
                  v-model="formData.deadlineRectification"
                  type="date"
                  :disabled="formData.rectificationType === '0' || isEditDisable"
                  placeholder="年/月/日"
                  format="YYYY/MM/DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%" />
              </el-form-item>
            </div>

            <el-form-item label="整改建议" prop="rectificationSuggestions">
              <el-input
                v-model="formData.rectificationSuggestions"
                maxlength="10000"
                show-word-limit
                type="textarea"
                :autosize="{ minRows: 3 }"
                :disabled="isEditDisable" />
            </el-form-item>
            <el-form-item prop="problemPhotosIds">
              <template #label
                >问题照片
                <span class="color-[#999999] text-[12px]">仅支持上传.png.jpg.jpeg文件格式</span>
              </template>
              <FileUpload
                :project-id="projectId || ''"
                :customModule="'QUESTIONBANK'"
                :disabled="isEditDisable"
                :showDel="!isEditDisable"
                :org-id="orgId"
                :upload-type="'picture'"
                v-model="formData.problemPhotosIds"
                :limit="10"
                :file-type="['png', 'jpeg', 'jpg']" />
              <!-- <FileUpload
                class="w-full"
                :limit="10"
                :showLabel="true"
                :formLabel="'问题照片'"
                :customModule="'QUESTIONBANK'"
                :show-tips="true"
                :file-type="['pdf', 'jpg', 'jpeg', 'png']"
                v-model="formData.problemPhotosIds"
                :showDownload="false"
                :org-id="orgId"
                :disabled="isEditDisable"
                :showDel="!isEditDisable"
                :project-id="projectId || ''">
                <template #default>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div class="flex item-center">
                      <div style="color: #1892ff">点击上传</div>
                    </div>
                  </div>
                </template>
              </FileUpload> -->
            </el-form-item>

            <!-- 整改信息部分 -->
            <div v-if="isShowInfo">
              <h2 class="section-title">整改信息登记</h2>
              <div class="form-section">
                <el-form-item label="问题所在网格区域" prop="problemIsLocated" :class="{ 'is-required': !isJSOrJL }">
                  <div v-if="isJSOrJL" class="w-full">
                    <el-input clearable :maxlength="50" v-model="formData.problemIsLocated" placeholder="请输入问题所在网格区域" />
                  </div>
                  <div v-else class="w-full">
                    <GridAreaSelect
                      v-model="formData.problemIsLocated"
                      :params="gridOptionParams"
                      :enabled="isGridAreaSelectEnabled"
                      style="width: 100%" />
                  </div>
                </el-form-item>
                <el-row :gutter="20">
                  <el-col :span="12">
                    <!-- 原 整改方式 -->
                    <el-form-item label="责任部门/班组" prop="rectificationMethod">
                      <el-select
                        @change="handleRectificationMethodChange"
                        clearable
                        :disabled="isJSOrJL"
                        v-model="formData.rectificationMethod"
                        placeholder="请选择"
                        style="width: 100%">
                        <el-option label="由管理部门整改" value="0"></el-option>
                        <el-option label="由施工队伍/班组整改" value="1"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item
                      label="&nbsp;"
                      class="table_head"
                      :prop="
                        formData.rectificationMethod === '0'
                          ? 'rectificationTeamName.selectDepartment'
                          : formData.rectificationMethod === '1'
                            ? 'rectificationTeam'
                            : 'null'
                      ">
                      <el-select
                        :disabled="!formData.rectificationMethod"
                        v-if="formData.rectificationMethod == '0'"
                        clearable
                        @change="handleDepartmentChange"
                        v-model="formData.rectificationTeamName.selectDepartment"
                        placeholder="请选择"
                        style="width: 100%">
                        <el-option v-for="item in departmentList" :key="item.value" :label="item.label" :value="item.value" />
                      </el-select>
                      <el-tree-select
                        :disabled="!formData.rectificationMethod"
                        v-if="formData.rectificationMethod == '1'"
                        v-model="formData.rectificationTeam"
                        :data="departmentListTree"
                        @node-click="handleTeamSelect"
                        :render-after-expand="false"
                        style="width: 100%" />
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>
              <div class="form-section">
                <el-form-item label="整改人员" prop="rectification.rectificationPersonnelIdentity">
                  <el-select
                    :disabled="!formData.rectificationTeamName.selectDepartment && !formData.rectificationTeam"
                    clearable
                    v-model="formData.rectification.rectificationPersonnelIdentity"
                    placeholder="请选择"
                    style="width: 100%">
                    <el-option v-for="item in nameList" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </div>
            </div>
            <div class="drawer-footer">
              <el-button @click="drawerVisible = false">取消</el-button>
              <el-button type="primary" @click="submitForm(true)">保存</el-button>
              <!-- 编辑时 不展示此按钮 -->
              <el-button type="primary" v-show="model === 'add'" @click="submitForm(false)">保存并继续</el-button>
            </div>
          </el-form>
        </div>
      </div>
    </DrawerDialog>

    <!-- 图片预览弹窗 -->
    <el-dialog v-model="imageDialogVisible" title="问题照片示例" :width="dialogWidth" :before-close="() => (imageDialogVisible = false)" center>
      <div class="image-gallery">
        <div class="grid gap-4" :class="gridColsClass">
          <div v-for="(file, index) in questionPhotosExample" :key="index" class="image-item">
            <el-image
              :src="defile(file.filePath)"
              :alt="file.fileName"
              fit="cover"
              class="w-full h-48 rounded-lg cursor-pointer hover:shadow-lg transition-shadow"
              :preview-src-list="questionPhotosExample.map((f) => defile(f.filePath))"
              :initial-index="index"
              loading="lazy">
              <template #error>
                <div class="flex items-center justify-center h-full bg-gray-100 text-gray-400">
                  <el-icon size="40"><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <!-- <div class="mt-2 text-sm text-gray-600 truncate" :title="file.fileName">
              {{ file.fileName }}
            </div> -->
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue';
import { QuestionFilled, Picture } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus';
import dayjs from 'dayjs';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import GridAreaSelect from '@/components/biz/GridAreaSelect.vue';
import { defile } from '@/utils/jsencrypt';
import { objectToEnum } from '@/utils/utils';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
// import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { getExpertList, getWorkCrewList } from '@/data/gridManger/gridManger.js';
import { useDepartmentPostOptions } from '@/composables/options/useDepartmentOptions';
import { getProjectTypeList } from '@/data/management';
import { dangerListList } from '@/data/ITOperationManagement/ListOfHiddenDangers';
import { queryContractionTeam } from '@/data/EmergencyResources/EmergencyCrew';
import { addQuestion, editQuestion, getQuestionListDetail } from '@/data/checkQuestion/checkQuestion';
import { commonProblemsSelectOptions, commonProblemsDetail } from '@/data/CommonProblems/commonProblems';
import { conversationFoundation, conversationClassify } from '@/api/chat';
import { ensureSaveToken } from '@/utils/chat/auth';
import { IdentityTypeEnum, rectificationTypeEnum } from '@/enums/global';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
const props = defineProps({
  fromModule: {
    type: String,
    default: '', // 默认空字符，仅 行业专家 - 工作台 - 检查问题登记 进入时会传值：WORK_BRANCH_EXPERT
  },
});
const rectificationTypeOpts = objectToEnum(rectificationTypeEnum);
const existIdentity = ref(true);
let identityType = ['PROJECT_MANAGER', 'CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'];
const personnelList = ref([]);
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId: userProjectId, type: userType, name: userName } = userIdentity.value;
const departmentOptionParams = computed(() =>
  identityType.includes(userIdentity.value.type) ? { isShowAll: false, orgId } : { isShowAll: false, supervisionId: userIdentity.value.supervisionId }
);
const { departmentOptions: sharedDepartmentOptions, refresh: refreshDepartmentOptions } = useDepartmentPostOptions(departmentOptionParams, {
  immediate: false,
  watch: false,
});

const projectId = ref(userProjectId || ''); // 行业专家 projectId会为空
const { sectionList, projectList: originProjectList, orgList } = storeToRefs(useSectionStore());
const gridOptionParams = computed(() => ({
  orgIds: orgList.value.map((item) => item.id).length > 0 ? orgList.value.map((item) => item.id) : orgId ? [orgId] : [],
  projectId: projectId.value || userProjectId,
}));
// 行业专家入口沿用原逻辑，不主动拉取网格下拉数据。
const isGridAreaSelectEnabled = computed(() => props.fromModule !== 'WORK_BRANCH_EXPERT');
const drawerVisible = ref(false);
const formRef = ref(null);
const model = ref('add');
const title = ref('新增问题');
const questionPhotosExample = ref([]);
const formData = reactive({
  checkId: '', // 检查通知ID
  // checkName: '', // 检查名称
  inspectionItems: '', // 检查项目
  inspectionItemsId: '',
  checkOrgIds: '', // 检查标段号
  problemCategory: '', // 作业活动/工艺类型
  questionType: [], // 危险有害因素
  typeFinally: [], // 可能导致的事故类型
  questionsDatabaseId: '', // 选择的问题描述数据id - 编辑时回显示例图片用
  problemDescription: '', // 问题描述
  problemBasis: '', // 问题依据
  hiddenDangerIssue: '', // 是否属于隐患
  selectHazardCategory: '', // 隐患类别
  inspectionDate: '', // 检查日期
  inspectorsIdentity: '', // 检查人员
  inspectorsName: '', // 检查人员
  rectificationSuggestions: '', // 整改建议
  problemPhotosIds: [], // 问题照片ID
  problemPhotosId: [], // 问题照片ID
  problemIsLocated: '', // 问题所在网格区域
  rectificationType: '', // 整改类型
  deadlineRectification: '', // 整改截止日期
  rectificationMethod: '', // 责任部门/班组 - 原 整改方式
  rectification: {
    rectificationPersonnelIdentity: null, // 整改人员id
    rectificationPersonnelIdentityName: '', // 整改人员label
  },
  // problemRectification: '', // 问题整改负责人
  rectificationTeamName: {
    selectDepartment: '', // 选择部门ID
    teamId: '', // 施工队伍
    selectDepartmentName: '', // 选择部门/班组Name
  }, // 选择部门后选择当前检查标段号下单部门, 选择施工队伍/班组后选择检查标段号下的施工队伍/班组
  rectificationTeam: '', // 整改施工队伍/班组
});
const normalizeArrayField = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (value === null || value === undefined || value === '') {
    return [];
  }

  return [value];
};
const isShowInfo = computed(() => {
  if (formData.checkOrgIds === userIdentity.value.orgId && props.fromModule !== 'WORK_BRANCH_EXPERT') {
    return true;
  }
  return false;
});

const projectList = computed(() => {
  return originProjectList.value.filter((item, index, self) => index === self.findIndex((t) => t.id === item.id));
});
const validateSelectHazardCategory = (rule, value, callback) => {
  if (formData.hiddenDangerIssue === '1') {
    if (!value) {
      callback(new Error('请选择隐患类别'));
    } else {
      callback();
    }
  } else {
    callback();
  }
};

// 获取问题描述对应的图片
const getQuestionDescription = async (id) => {
  const res = await commonProblemsDetail(id);
  if (res.code === 200) {
    questionPhotosExample.value = res.data.files || [];
  }
};
// 问题描述 边输入边查询 TODO 待调整
const querySearch = async (queryString, cb) => {
  // 作业活动/工艺类型、危险有害因素、可能导致的事故类型 均有值才查询
  if (!formData.problemCategory || formData.questionType.length == 0 || formData.typeFinally.length == 0 || !queryString) {
    cb([]);
    return;
  }
  // 新增问题库 下拉查询
  const res = await commonProblemsSelectOptions({
    questionCategory: formData.problemCategory,
    questionType: formData.questionType,
    typeFinally: formData.typeFinally,
  });

  const list = res.data || [];
  const suggestions = list.map((item) => ({
    value: item.dangerDescription,
    ...item,
  }));
  cb(suggestions);
};
const handleProblemDescriptionSelect = (val) => {
  // 问题描述 formData.problemDescription ===> val.dangerDescription
  // 问题依据 formData.problemBasis ===> val.accordingTo
  formData.questionsDatabaseId = val.id;
  formData.problemDescription = val.dangerDescription;
  formData.problemBasis = `${val.accordingTo || ''}${!val.regulatoryBasis ? '' : `\n${val.regulatoryBasis}`}${!val.basisMajorAccidentHazards ? '' : `\n${val.basisMajorAccidentHazards}`}`;
  questionPhotosExample.value = val.files || [];
};

// 整改人员 校验
// const validatePerson = (rule, value, callback) => {
//   if (formData.rectificationMethod === '1') {
//     if (!value) {
//       callback(new Error('请选择整改人员'));
//     } else {
//       callback();
//     }
//   } else {
//     callback();
//   }
// };
// 问题所在网格区域 校验
const validateProblemIsLocated = (rule, value, callback) => {
  // console.log('validateProblemIsLocated value ===>', value);
  if (isJSOrJL.value) {
    callback(); // 当isJSOrJL为true时，不进行校验
  } else {
    if (!value) {
      callback(new Error('请选择问题所在网格区域'));
    } else {
      callback();
    }
  }
};
const prompt =
  '1、针对于参建三方检查的问题遵循检查人即复查人规则\n2、行业监管、行业专家检查的问题遵循系统中心-规则配置下整改复查配置规则\n2、针对作业人员提交的问题检查人将会变更为问题下发人，同时也将指定为整改复查人员';
const rules = computed(() => ({
  inspectorsName: [{ required: true, message: '请输入检查人员', trigger: 'change' }],
  inspectionItemsId: [{ required: true, message: '请选择检查项目', trigger: 'change' }],
  checkOrgIds: [{ required: true, message: '请选择检查标段号', trigger: 'change' }],
  // problemCategory: [{ required: true, message: '请选择作业活动/工艺类型', trigger: 'change' }],
  // questionType: [{ required: true, message: '请选择危险有害因素', trigger: 'change' }],
  // typeFinally: [{ required: true, message: '请选择可能导致的事故类型', trigger: 'change' }],
  problemDescription: [{ required: true, message: '请选择问题描述', trigger: 'change' }],
  // problemBasis: [{ required: true, message: '请输入问题依据', trigger: 'change' }],
  hiddenDangerIssue: [{ required: true, message: '请选择是否属于隐患', trigger: 'change' }],
  inspectionDate: [{ required: true, message: '请选择检查时间', trigger: 'change' }],
  problemIsLocated: [{ validator: validateProblemIsLocated, trigger: 'change' }],
  rectificationType: [{ required: true, message: '请选择整改类型', trigger: 'change' }],
  deadlineRectification: [{ required: true, message: '请选择整改截止日期', trigger: 'change' }],
  rectificationMethod: [{ required: true, message: '请选择责任部门/班组', trigger: 'change' }],
  'rectificationTeamName.selectDepartment': [{ required: true, message: '请选择部门', trigger: 'change' }],
  rectificationTeam: [{ required: true, message: '请选择整改施工队伍/班组', trigger: 'change' }],
  // v2.7 选择施工班组进行整时取消整改人员必填项的限制
  // 'rectification.rectificationPersonnelIdentity': [
  //   {
  //     required: formData.rectificationMethod === '1',
  //     message: '请选择整改人员',
  //     trigger: 'change',
  //   },
  // ],
}));

const handleChangeHiddenDangerIssue = (val) => {
  if (val === '0') {
    formRef.value?.clearValidate('selectHazardCategory');
    formData.selectHazardCategory = undefined;
  }
};

const handleSelect = (val) => {
  const selectedGroup = personnelList.value.find((item) => item.inspectorsIdentity === val);
  if (selectedGroup) {
    formData.inspectorsName = selectedGroup.inspectorsName;
    formData.inspectorsIdentity = selectedGroup.inspectorsIdentity;
  } else {
    formData.inspectorsName = '';
  }
};

const getQuestionDetail = async (id) => {
  loading.value = true;
  try {
    const res = await getQuestionListDetail(id);
    if (res.code === 200) {
      Object.assign(formData, {
        ...res.data,
      });

      if (res.data.sysFiles) {
        formData.problemPhotosIds = res.data.sysFiles.map((item) => {
          return {
            id: item.id,
            filePath: item.filePath,
            fileUrl: item.fileUrl,
            fileName: item.fileName,
          };
        });
      }
      // 特殊处理嵌套属性
      formData.rectificationTeamName.selectDepartment = departmentList.value.find((item) => item.value === res.data.selectDepartment)?.value;
      if (res.data.teamId) {
        formData.rectificationTeamName.teamId = res.data.teamId;
      }
      formData.rectificationTeam = res.data.teamId;
      handleDepartmentChange(formData.rectificationTeamName.selectDepartment);
      // changeProblemCategory(formData.problemCategory);
      // getDepartListFunc();
      getContractionTeam(res.data.selectDepartment, res.data.teamId);
      formData.rectification.rectificationPersonnelIdentity = res.data.rectificationPersonnelIdentity;
      // 行业专家登记的检查问题 需要默认 由管理部门整改
      if (formData.inspectorsType == 'INDUSTRY_EXPERT' && formData.rectificationMethod === '') {
        formData.rectificationMethod = '0';
      }
      // 仅编辑时 查询回显示例图片
      if (formData.questionsDatabaseId) {
        getQuestionDescription(formData.questionsDatabaseId);
      }
      formData.inspectorsName = res.data.inspectorsName;
      // console.log(formData, 'formData');
    }
  } catch (error) {
    console.log(error, '获取问题详情失败');
  } finally {
    loading.value = false;
  }
};
// 是否建设或监理
const isJSOrJL = ref(false);
// 检查项目是否禁用
const inspectionItemsDisabled = ref(false);
// 是否编辑
const isEdit = ref(false);
const open = async (type, row) => {
  resetForm();
  inspectionItemsDisabled.value = false;
  model.value = type;
  if (props.fromModule === 'WORK_BRANCH_EXPERT') {
    // 行业专家 - 工作台 - 检查问题登记 编辑时 草稿、待下发 可编辑
    isEdit.value = row?.problemStatus === 'TO_BE_IMPROVED' ? true : false;
  } else {
    // inspectorsStats 是否有整改信息登记权限
    isEdit.value = row?.inspectorsStats ? false : true;
  }
  console.log(isEdit.value);
  title.value = type === 'add' ? '新增问题' : '编辑问题';

  const userType = userIdentity.value.type;
  const isJS = userType === IdentityTypeEnum.CONSTRUCTION; // 参建三方--建设
  const isJL = userType === IdentityTypeEnum.SUPERVISOR_UNIT; // 参建三方--监理
  const isSG = userType === IdentityTypeEnum.CONSTRUCTION_COMPANY; // 参建三方--施工
  if (isJS || isJL || isSG) {
    formData.inspectionItems = projectList.value[0].name;
    formData.inspectionItemsId = projectList.value[0].id;

    inspectionItemsDisabled.value = true;

    isJSOrJL.value = isJS || isJL;
    formData.rectificationMethod = isJSOrJL.value ? '0' : '';
  }

  if (identityType.includes(userType)) {
    querySearchAsync();
  }

  // inspectionItemsDisabled.value = false;
  drawerVisible.value = true;
  if (type === 'edit') {
    await getQuestionDetail(row.id);
  } else {
    formData.inspectorsName = userName;
    formData.inspectorsIdentity = userIdentity.value.id;
    formRef.value?.resetFields();
  }
};
const isEditDisable = computed(() => {
  if (model.value === 'edit' && isEdit.value) {
    return true;
  }
  return false;
});
const loading = ref(false);
const imageDialogVisible = ref(false);
const emits = defineEmits(['saveSuccess']);

const submitForm = (needClose) => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        // 保存 和 保存并继续 都传 SAVE
        const params = { ...formData, type: 'SAVE' };
        params.questionType = normalizeArrayField(params.questionType);
        // 编辑时要将返回详情数据的orgId保留提交
        params.orgId = !params.orgId ? orgId : params.orgId;
        params.deadlineRectification = params.deadlineRectification
          ? dayjs(formData.deadlineRectification).endOf('day').format('YYYY-MM-DD HH:mm:ss')
          : '';
        const foundItem = nameList.value.find((item) => item.value === formData.rectification.rectificationPersonnelIdentity);
        params.rectificationPersonnelIdentityName = foundItem?.label || '';

        params.problemPhotosId = params.problemPhotosIds.map((item) => item.id);
        params.problemPhotosId = params.problemPhotosId.join(',');
        params.selectDepartment = params.rectificationTeamName.selectDepartment;
        params.selectDepartmentName = params.rectificationTeamName.selectDepartmentName;
        // if (formData.rectificationMethod === '1') {
        //   params.selectDepartment = params.rectificationTeamName.selectDepartment;
        //   params.selectDepartmentName = params.rectificationTeamName.selectDepartmentName;
        // } else {
        //   params.selectDepartment = params.rectificationTeamName.selectDepartment;
        //   params.selectDepartmentName = params.rectificationTeamName.selectDepartmentName;
        // }
        params.rectificationPersonnelIdentity = formData.rectification.rectificationPersonnelIdentity;
        params.teamId = params.rectificationTeamName.teamId;

        // 非参见三方传当前登录人的身份
        if (!identityType.includes(userIdentity.value.type)) {
          params.inspectorsIdentity = userIdentity.value.id;
        }
        delete params.rectificationTeamName;
        delete params.problemPhotosIds;
        // params.inspectorsName = formData.inspectorsName; //传参数检查人
        delete params.inspectorsName;
        delete params.rectification;
        if (model.value === 'edit') {
          params.buttonType = 'PROBLEM_BASE';
        }
        const res = model.value === 'add' ? await addQuestion(params) : await editQuestion(params);
        if (res.code === 200) {
          if (needClose) {
            ElMessage.success('保存成功');
            // 保存 直接关闭抽屉
            drawerVisible.value = false;
          } else {
            ElMessage.success('保存成功，请继续登记');
            // 保存并继续 清空以下字段即可
            formData.problemCategory = ''; // 作业活动/工艺类型
            formData.questionType = []; // 危险有害因素
            formData.typeFinally = []; // 可能导致的事故类型
            formData.problemDescription = ''; // 问题描述
            formData.problemBasis = ''; // 问题依据
            formData.hiddenDangerIssue = ''; // 是否属于隐患
            formData.selectHazardCategory = ''; // 隐患类别
            formData.problemPhotosIds = []; // 问题照片ID
            formData.problemPhotosId = []; // 问题照片ID
            questionPhotosExample.value = []; // 示例图片
          }
          emits('saveSuccess');
        }
      } catch (error) {
        console.log(error, '保存错误');
      } finally {
        loading.value = false;
      }
    }
  });
};

const handleClose = () => {
  drawerVisible.value = false;
  resetForm();
};

// AI 提示 - 公共封装逻辑
const executeAIPrompt = async (checkField, actionContent) => {
  if (!formData.problemDescription) {
    ElMessage.error('请先输入问题描述');
    return;
  }

  if (checkField) {
    try {
      await ElMessageBox.confirm('是否要重新生成？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      });
    } catch {
      return;
    }
  }

  const loading = ElLoading.service({
    lock: true,
    text: 'AI 提示生成中...',
    background: 'rgba(0, 0, 0, 0.7)',
  });

  try {
    await ensureSaveToken();
    await actionContent();
  } catch (error) {
    console.error(error);
  } finally {
    loading.close();
  }
};

// AI 提示 - 获取 问题依据
const handleConversationFoundation = () => {
  executeAIPrompt(formData.problemBasis, async () => {
    const res = await conversationFoundation({
      messages: [
        {
          role: 'user', // 角色写死即可
          content: formData.problemDescription, // 问题描述
        },
      ],
    });

    if (res.code === 0) {
      if (!res.data?.answer) {
        ElMessage.error('AI 提示返回异常');
      } else {
        formData.problemBasis = res.data.answer;
      }
    } else {
      ElMessage.error('AI 提示请求错误');
    }
    // console.log(`handleConversationFoundation ===>`, res);
  });
};

// AI 提示 - 危险有害因素、可能导致的事故类型
const handleAIClassify = (type) => {
  const isHazardous = type === 'HAZARDOUS_HARMFUL_FACTORS';
  const checkField = isHazardous ? formData.questionType.length > 0 : formData.typeFinally.length > 0;

  executeAIPrompt(checkField, async () => {
    const res = await conversationClassify({
      ques_description: formData.problemDescription,
      type,
    });

    if (res.code === 0) {
      const resultData = res.data || [];
      if (resultData.length === 0) {
        ElMessage.error('未检索到与该问题直接相关的可选项');
        return;
      }
      if (isHazardous) {
        formData.questionType = resultData.filter((id) => questionTypeOptions.value.some((opt) => opt.value === id));
      } else {
        formData.typeFinally = resultData.filter((id) => typeFinallyOptions.value.some((opt) => opt.value === id));
      }
    } else {
      ElMessage.error(res.message || 'AI 提示请求错误');
    }
    // console.log(`handleAIClassify ===>`, res);
  });
};

// 显示图片预览弹窗
const handleShowImageDialog = () => {
  imageDialogVisible.value = true;
};
// 计算弹窗宽度
const dialogWidth = computed(() => {
  if (!questionPhotosExample.value || questionPhotosExample.value.length === 0) {
    return '400px';
  }
  const imageCount = questionPhotosExample.value.length;
  if (imageCount === 1) {
    return '500px';
  } else if (imageCount <= 2) {
    return '600px';
  } else if (imageCount <= 4) {
    return '700px';
  } else {
    // 5张图片
    return '800px';
  }
});
// 计算网格列数
const gridColsClass = computed(() => {
  if (!questionPhotosExample.value || questionPhotosExample.value.length === 0) {
    return 'grid-cols-1';
  }
  const imageCount = questionPhotosExample.value.length;
  if (imageCount === 1) {
    return 'grid-cols-1';
  } else if (imageCount <= 2) {
    return 'grid-cols-2';
  } else if (imageCount <= 4) {
    return 'grid-cols-2';
  } else {
    // 5张图片：3列布局，最后一行2张
    return 'grid-cols-3';
  }
});

const handleRectificationTypeChange = (value) => {
  if (value === '0') {
    // 立即整改
    // 获取当前日期
    const today = new Date();
    // 设置为后一天的23:59:59
    const nextDay = new Date(today);
    nextDay.setDate(today.getDate() + 1);
    nextDay.setHours(23, 59, 59, 0);
    // 格式化为YYYY-MM-DD格式（Element UI的日期选择器会自动处理时间部分）
    const formattedDate = nextDay.toISOString().split('T')[0];
    formData.deadlineRectification = formattedDate;
  } else {
    // 限期整改时清空日期
    formData.deadlineRectification = '';
  }
};
const desorptionList = ref([]);
const getDispartList = async () => {
  const res = await dangerListList({ contentLikes: '' });
  desorptionList.value = res.data.rows.map((item) => ({
    descriptionLabel: item.description,
    groundsLabel: item.grounds,
    // value: item.id,
    value: item?.description,
    link: item?.id,
  }));
};
// 检查项目change事件
const inspectionItemsIdHandleChange = (value) => {
  if (!value) {
    formData.inspectionItems = '';
  } else {
    formData.inspectionItems = projectList.value.find((item) => item.id === value)?.name;
  }
  formData.checkOrgIds = '';
};
// 检查项目和标段号
const sectionListOptions = computed(() => {
  let currentProjectId = null;
  if (['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION'].includes(userType)) {
    currentProjectId = formData.inspectionItemsId;
  } else {
    currentProjectId = props.fromModule === 'WORK_BRANCH_EXPERT' ? formData.inspectionItemsId : projectId.value;
  }

  if (currentProjectId) {
    return sectionList.value?.filter((item) => item.projectId === currentProjectId).map((item) => ({ label: item.code, value: item.id }));
  } else {
    return sectionList.value?.map((item) => ({ label: item.code, value: item.id }));
  }
});

// 监听检查项目变化，更新 projectId
watch(
  () => formData.inspectionItemsId,
  (newValue) => {
    if (props.fromModule === 'WORK_BRANCH_EXPERT') {
      projectId.value = newValue || '';
    }
  }
);

const problemCategoryOptions = ref([]); // 作业活动/工艺类型 原-问题类别
const questionTypeOptions = ref([]); // 危险有害因素 原-问题类型
const typeFinallyOptions = ref([]); // 可能导致的事故类型
// 获取项目类型列表
const getProjectTypeListApi = async (options, managementDifferentiation) => {
  try {
    const res = await getProjectTypeList({ managementDifferentiation });
    if (res.code === 200) {
      options.value = res.data.map((item) => ({
        label: item.managementTypeName,
        value: item.id,
        managementDifferentiation: item.managementDifferentiation,
      }));

      // console.log(`getProjectTypeListApi ${managementDifferentiation} ===>`, options.value);
    }
  } catch (error) {
    ElMessage.error('获取项目类型列表失败');
    console.error(error);
  }
};

// 查询当前标段下的人员
const querySearchAsync = async () => {
  const res = await getIdentityList({
    orgId: orgId,
    approvestatus: 'APPROVAL',
    status: 'ACTIVE',
    projectId: userProjectId,
    orgIds: orgList.value.map((item) => item.id).length > 0 ? orgList.value.map((item) => item.id) : orgId ? [orgId] : [], // 组织机构ID数组
    excludeIdentityTypes: ['WORKER'],
    includeIdentityTypes: [userType],
  });
  const list = res.rows || [];
  const suggestions = list.map((item) => ({
    inspectorsName: item.name,
    inspectorsIdentity: item.id,
  }));
  personnelList.value = suggestions;
  // 判断检查人员是否在当前标段下
  if (model.value === 'edit') {
    existIdentity.value = personnelList.value.some((item) => item.id === formData.inspectorsIdentity);
  }
};

const departmentListTree = ref([]);
const getWorkList = async () => {
  const params = {
    orgId: orgId,
    orgIds: orgList.value?.map((item) => item?.id ?? '')?.filter(Boolean) ?? [], // 组织机构ID数组
  };
  const res = await getWorkCrewList(params);
  if (res.code === 200) {
    departmentListTree.value = res.data.map((item) => ({
      label: item.crewName,
      value: item.id,
      parentId: item.parentId,
      children: item.children
        ? item.children.map((child) => ({
            label: child.crewName,
            value: child.id,
            parentId: item.id, // 保留父级ID
          }))
        : [],
    }));
  }
};
// 查询施工班组的人
const nameList = ref([]);
const getContractionTeam = async (constructionId, teamId) => {
  if (!constructionId || !teamId) {
    return;
  }
  try {
    const params = {
      constructionId,
      teamId,
    };
    const res = await queryContractionTeam(params);
    if (res.data && res.data?.length > 0) {
      nameList.value = res.data.map((item) => {
        return {
          label: item.fullName,
          value: item.id,
          cellphone: item.cellphone,
        };
      });
    } else {
      nameList.value = [];
    }
  } catch (error) {
    console.log('查询施工班组的人失败', error);
  }
};
const handleTeamSelect = (nodeData) => {
  formData.rectification.rectificationPersonnelIdentity = null;
  if (nodeData.parentId) {
    formData.rectificationTeamName.teamId = nodeData.value;
    formData.rectificationTeamName.selectDepartment = nodeData.parentId || null;
    formData.rectificationTeamName.selectDepartmentName = nodeData.label || null;
  }
  getContractionTeam(formData.rectificationTeamName.selectDepartment, formData.rectificationTeamName.teamId);
};

const departmentList = ref([]);
// 获取部门列表
// 参建三方枚举

const getDepartListFunc = async () => {
  await refreshDepartmentOptions(true);
  departmentList.value = sharedDepartmentOptions.value.map((item) => ({
    label: item.label,
    value: item.value,
  }));
};
const handleRectificationMethodChange = () => {
  formData.rectificationTeamName.selectDepartment = '';
  formData.rectification.rectificationPersonnelIdentity = null;
  formData.rectificationTeam = '';
  nameList.value = [];
};
// 管理部门整改 整改人员
const handleDepartmentChange = async (val) => {
  formData.rectification.rectificationPersonnelIdentity = null;
  if (formData.rectificationMethod === '0') {
    // 获取 部门名称
    formData.rectificationTeamName.selectDepartmentName = departmentList.value.find((item) => item.value === val)?.label;
    // 获取 整改人员
    const res = await getExpertList({
      orgId,
      departmentId: val || '',
      status: 'ACTIVE',
      orgIds: orgList.value?.length ? orgList.value.map((item) => item.id ?? '')?.filter(Boolean) : undefined,
      excludeIdentityTypes: ['WORKER'],
    });
    if (res.rows?.length > 0) {
      nameList.value = res.rows.map((item) => ({
        label: item.name,
        value: item.id,
      }));
    } else {
      nameList.value = [];
    }
  }
};

// 禁用今天之后的日期
const disabledFutureDates = (date) => {
  return date > new Date();
};

const initData = () => {
  // 作业活动/工艺类型
  getProjectTypeListApi(problemCategoryOptions, 'COMMON_PROBLEM_TYPES');
  // 危险有害因素
  getProjectTypeListApi(questionTypeOptions, 'HAZARDOUS_HARMFUL_FACTORS');
  // 可能导致的事故类型
  getProjectTypeListApi(typeFinallyOptions, 'ACCIDENT_TYPE');
  getWorkList();
  // queryPersonNames();
  getDispartList();
  getDepartListFunc();
};
onMounted(() => {
  formData.inspectorsName = userIdentity.value.name;
  initData();
});

// 新增：重置表单的方法
const resetForm = () => {
  Object.assign(formData, {
    checkId: '',
    inspectorsName: '',
    // checkName: '',
    inspectionItems: '',
    inspectionItemsId: '',
    checkOrgIds: '',
    problemCategory: '',
    questionType: [],
    typeFinally: [],
    problemDescription: '',
    problemBasis: '',
    hiddenDangerIssue: '',
    selectHazardCategory: '',
    inspectionDate: new Date().toISOString().slice(0, 10),
    rectificationSuggestions: '',
    problemPhotosIds: [],
    problemPhotosId: [],
    problemIsLocated: '',
    rectificationType: '',
    deadlineRectification: '',
    rectificationMethod: '',
    rectification: {
      rectificationPersonnelIdentity: null,
      rectificationPersonnelIdentityName: '',
    },
    // problemRectification: '',
    rectificationTeamName: {
      selectDepartment: '',
      teamId: '',
    },
    rectificationTeam: '',
  });
  existIdentity.value = true;
  questionPhotosExample.value = [];
};
defineExpose({
  open,
});

watch(
  () => formData,
  (newValue) => {
    for (const key in newValue) {
      if (key === 'questionType' && !Array.isArray(newValue[key])) {
        formData[key] = normalizeArrayField(newValue[key]);
        continue;
      }

      if (newValue[key] === null || newValue[key] === undefined) {
        formData[key] = '';
      }
    }
  },
  { deep: true, immediate: true }
);
</script>

<style scoped>
.drawer-container {
  padding: 0 200px;
  height: calc(100vh - 120px);
  overflow-y: auto;
}

.header-back {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  color: #409eff;
  cursor: pointer;
}

.header-back .el-icon {
  margin-right: 5px;
}
.section-title {
  position: relative;
  margin: 20px 10px 15px;
  font-size: 16px;
  color: #333;
  font-weight: bold;
}
.section-title::before {
  content: '';
  position: absolute;
  left: -10px;
  top: 50%;
  transform: translateY(-50%);
  height: 60%;
  width: 4px;
  background-color: #409eff;
  border-radius: 2px;
}
.form-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  position: relative;
}
.form-item-btn {
  position: absolute;
  right: 16px;
  top: 2px;
  font-size: 14px;
}

.drawer-footer {
  margin-top: 30px;
  text-align: center;
}

.el-form-item {
  margin-bottom: 20px;
}

/* 自定义必填星号样式 */
:deep(.el-form-item.is-required .el-form-item__label::before) {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

:deep(.table_head .el-form-item__label:before) {
  display: none;
}
/* :deep(.icon_label label) {
  display: flex;
  align-items: center;
} */
.text-wrapper {
  /* white-space: normal;
  word-wrap: break-word; */
  white-space: pre-line;
  line-height: 1.5;
}
</style>
