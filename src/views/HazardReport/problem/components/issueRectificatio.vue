<template>
  <DrawerDialog v-model="drawerVislble" :with-header="false" :before-close="handleClose">
    <div class="position-absolute top-22px z-10">
      <div class="cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">返回</span>
      </div>
    </div>

    <el-scrollbar class="drawer-container" v-loading="loading">
      <div class="px-4">
        <el-form :rules="problemDataRules" ref="problemDataRef" :model="problemData" :files="files" label-position="top">
          <h2 class="section-title">问题信息登记</h2>
          <div class="form-section">
            <el-form-item label="检查项目" prop="inspectionItems">
              <el-input disabled v-model="problemData.inspectionItems" />
            </el-form-item>
            <el-form-item label="检查标段号" prop="checkOrgIdsName">
              <el-input disabled v-model="problemData.checkOrgIdsName" />
            </el-form-item>
          </div>
          <div class="form-section">
            <el-form-item label="作业活动/工艺类型" prop="problemCategory">
              <el-select clearable v-model="problemData.problemCategory" placeholder="请选择" style="width: 100%">
                <el-option v-for="item in problemCategoryOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="危险有害因素" prop="questionType">
              <el-select multiple clearable v-model="problemData.questionType" placeholder="请选择" style="width: 100%">
                <el-option v-for="item in questionTypeOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div class="form-section">
            <el-form-item label="可能导致的事故类型" prop="typeFinally">
              <el-select multiple clearable v-model="problemData.typeFinally" placeholder="请选择" style="width: 100%">
                <el-option v-for="item in typeFinallyOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <!-- <div class="form-section">
            <el-form-item label="问题类别">
              <el-input disabled v-model="problemData.problemCategory" />
            </el-form-item>
            <el-form-item label="问题类型">
              <el-input disabled v-model="problemData.questionType" />
            </el-form-item>
          </div> -->
          <el-form-item label="问题描述" prop="problemDescription">
            <el-input
              type="textarea"
              disabled
              v-model="problemData.problemDescription"
              :maxlength="10000"
              placeholder="请输入边输入边查询"
              :autosize="{ minRows: 3, maxRows: 5 }" />
          </el-form-item>
          <el-form-item label="问题依据" prop="problemBasis">
            <el-input
              disabled
              type="textarea"
              v-model="problemData.problemBasis"
              :maxlength="100000"
              placeholder="请输入边输入边查询"
              :autosize="{ minRows: 3, maxRows: 5 }" />
          </el-form-item>
          <el-row :gutter="20">
            <el-col :span="6">
              <el-form-item label="是否属于隐患">
                <el-select disabled v-model="problemData.hiddenDangerIssue" placeholder="请选择" style="width: 100%">
                  <el-option label="是" value="1"></el-option>
                  <el-option label="否" value="0"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6"
              ><el-form-item label="&nbsp;">
                <el-select disabled v-model="problemData.categoryId" placeholder="请选择隐患类别" style="width: 100%">
                  <el-option v-for="dict in pdCategoryOpts" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="检查日期">
                <el-date-picker
                  disabled
                  v-model="problemData.inspectionDate"
                  type="date"
                  placeholder="年/月/日"
                  format="YYYY/MM/DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="&nbsp;">
                <el-input disabled v-model="problemData.inspectorsIdentityName" :maxlength="50" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="整改建议">
                <el-input
                  disabled
                  v-model="formData.rectificationSuggestions"
                  :maxlength="10000"
                  type="textarea"
                  placeholder="请输入"
                  :autosize="{ minRows: 3, maxRows: 5 }" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item prop="attachment">
            <FileUpload
              :showUploadBtn="false"
              :limit="problemData.sysFiles.length"
              :disabled="true"
              :showLabel="true"
              :formLabel="'问题照片'"
              :show-tips="true"
              :showDel="false"
              :file-type="['pdf', 'jpg', 'jpeg', 'png']"
              v-model="problemData.sysFiles"
              :showDownload="false">
              <template #default>
                <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                  <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                  <div class="flex item-center">
                    <div style="color: #1892ff">点击上传</div>
                  </div>
                </div>
              </template>
            </FileUpload>
          </el-form-item>
        </el-form>
        <!-- 整改信息部分 -->
        <!-- 当前的用户身份和被检查的orgid一致就显示整改信息登记(并且问题信息登记和整改信息登记都传给后端）。如果不一至就不显示(只传问题信息登记的数据传给后端 )  -->
        <h2 class="section-title" v-if="orgIdType">整改信息登记</h2>
        <el-form v-if="orgIdType" ref="formRef" :model="formData" :rules="rules" label-position="top">
          <div class="form-section">
            <el-form-item label="问题所在网格区域" prop="problemIsLocated" :required="isProblemIsLocatedRequired()">
              <el-input v-if="isJSOrJL" clearable :maxlength="50" v-model="formData.problemIsLocated" placeholder="请输入问题所在网格区域" />
              <GridAreaSelect v-else v-model="formData.problemIsLocated" :params="gridOptionParams" style="width: 100%" />
            </el-form-item>
            <el-form-item label="整改类型" prop="rectificationType">
              <el-select @change="rectificationTypeFunc" v-model="formData.rectificationType" placeholder="请选择" style="width: 100%" clearable>
                <el-option v-for="(item, index) in rectificationTypeOpts" :label="item.label" :key="index" :value="item.value"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div class="form-section">
            <el-form-item label="整改截止日期" prop="deadlineRectification">
              <el-date-picker
                :disabled="formData.rectificationType === '0'"
                v-model="formData.deadlineRectification"
                type="date"
                placeholder="年/月/日"
                format="YYYY/MM/DD"
                value-format="YYYY-MM-DD"
                style="width: 100%" />
            </el-form-item>
            <el-row :gutter="20">
              <el-col :span="12">
                <!-- 原 整改方式 -->
                <el-form-item label="责任部门/班组" prop="rectificationMethod">
                  <el-select
                    clearable
                    v-model="formData.rectificationMethod"
                    placeholder="请选择"
                    style="width: 100%"
                    @change="rectificationMethodFunc">
                    <el-option v-for="item in rectificationMethodOpts" :key="item.value" :label="item.label" :value="item.value"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="&nbsp;" prop="selectDepartment">
                  <el-tree-select
                    :loading="treeLoading"
                    clearable
                    :props="{ value: 'id', label: 'crewName', children: 'children', disabled: 'disabled' }"
                    v-model="formData.selectDepartment"
                    :data="rectificationPersonList"
                    check-strictly
                    @node-click="handleTeamSelect"
                    :render-after-expand="false" />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <div class="form-section">
            <el-form-item label="整改人员" prop="rectificationPersonnelIdentity">
              <el-select clearable v-model="formData.rectificationPersonnelIdentity" placeholder="请选择" style="width: 100%">
                <el-option v-for="(item, index) in rectificationPersonnelIdentityList" :label="item.name" :key="index" :value="item.id"></el-option>
              </el-select>
            </el-form-item>
            <!-- <el-form-item label="问题整改负责人" prop="problemRectification">
              <el-select clearable v-model="formData.problemRectification" placeholder="请选择" style="width: 100%">
                <el-option v-for="(item, index) in problemRectificationList" :label="item.name" :value="item.id" :key="index"></el-option>
              </el-select>
            </el-form-item> -->
          </div>
        </el-form>
      </div>
    </el-scrollbar>

    <template #footer>
      <div class="drawer-footer flex justify-center">
        <el-button @click="drawerVislble = false">取消</el-button>
        <el-button :disabled="loading" type="primary" @click="submitForm">保存</el-button>
        <el-button :disabled="loading" type="primary" @click="submitAndIssue"
          >保存并下发
          <el-tooltip class="box-item" effect="dark" placement="top">
            <template v-slot:content>
              <div class="text-wrapper">
                {{ prompt }}
              </div>
            </template>
            <el-icon size="17">
              <QuestionFilled />
            </el-icon>
          </el-tooltip>
        </el-button>
      </div>
    </template>
  </DrawerDialog>
</template>

<script setup>
import { getProjectTypeList } from '@/data/management';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import GridAreaSelect from '@/components/biz/GridAreaSelect.vue';
import { ref, reactive, onMounted, computed } from 'vue';
import dayjs from 'dayjs';
import { objectToEnum } from '@/utils/utils';
import { IdentityTypeEnum, rectificationTypeEnum } from '@/enums/global';
import { ElMessage } from 'element-plus';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled, QuestionFilled } from '@element-plus/icons-vue';
import { getParamProblemDetail, addQuestion } from '@/data/hazardReport/problemApi';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { getWorkCrewList } from '@/data/bidSectionGroup/bidSectionGroup';
import { getExpertList } from '@/data/productionCenter/riskManagementAndControl';
// import { addQuestion } from '@/data/checkQuestion/checkQuestion';
import { queryContractionTeam } from '@/data/EmergencyResources/EmergencyCrew';
import { getCategoryConfigList } from '@/data/hazardReport/hazard_reportApi';
import { useDepartmentPostOptions } from '@/composables/options/useDepartmentOptions';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = useUserStore();
const rectificationTypeOpts = objectToEnum(rectificationTypeEnum);
const problemIsLocatedOptionalIdentityTypes = [IdentityTypeEnum.CONSTRUCTION, IdentityTypeEnum.SUPERVISOR_UNIT];
const teamRectificationHiddenIdentityTypes = [IdentityTypeEnum.CONSTRUCTION, IdentityTypeEnum.SUPERVISOR_UNIT];
const isJSOrJL = computed(() => problemIsLocatedOptionalIdentityTypes.includes(userIdentity?.type));
const rectificationMethodOpts = computed(() => {
  const options = [{ label: '由管理部门整改', value: '0' }];

  if (!teamRectificationHiddenIdentityTypes.includes(userIdentity?.type)) {
    options.push({ label: '由施工队伍/班组整改', value: '1' });
  }

  return options;
});
const prompt = '1、作业人员上报的隐患问题下发人将被指定为整改复查人员，检查人将会变更为当前下发人员';
const emit = defineEmits(['close']);
const drawerVislble = ref(false);
const problemDataRef = ref(null);
const formRef = ref(null);
const loading = ref(false);
const files = reactive({
  attachmentFiles: [],
});
// 问题信息登记
const problemData = ref({
  sysFiles: [],
  problemCategory: '',
  questionType: [],
  typeFinally: [],
});

// 整改信息登记
const formData = ref({});
const gridOptionParams = ref({});

const problemCategoryOptions = ref([]); // 作业活动/工艺类型 原-问题类别
const questionTypeOptions = ref([]); // 危险有害因素 原-问题类型
const typeFinallyOptions = ref([]); // 可能导致的事故类型
const isProblemIsLocatedRequired = () => !isJSOrJL.value;
const validateProblemIsLocated = (rule, value, callback) => {
  if (!isProblemIsLocatedRequired()) {
    callback();
    return;
  }

  if (value !== undefined && value !== null && value !== '') {
    callback();
    return;
  }

  callback(new Error('请选择问题所在网格区域'));
};
const validateSelectDepartment = (rule, value, callback) => {
  if (!formData.value.rectificationMethod) {
    callback();
    return;
  }

  if (value !== undefined && value !== null && value !== '') {
    callback();
    return;
  }

  callback(new Error('请选择责任部门/班组'));
};
const rules = {
  problemIsLocated: [{ validator: validateProblemIsLocated, trigger: 'blur' }],
  rectificationType: [{ required: true, message: '请选择整改类型', trigger: 'blur' }],
  deadlineRectification: [{ required: true, message: '请选择整改截止日期', trigger: 'blur' }],
  rectificationMethod: [{ required: true, message: '请选择责任部门/班组', trigger: 'blur' }],
  selectDepartment: [{ validator: validateSelectDepartment, trigger: ['change', 'blur'] }],
  // rectificationPersonnelIdentity: [{ required: true, message: '请选择整改人', trigger: 'blur' }],
  // problemRectification: [{ required: true, message: '请选择问题整改负责人', trigger: 'blur' }],
};

const problemDataRules = {
  inspectionItems: [{ required: true, message: '请选择检查项目', trigger: 'blur' }],
  checkOrgIdsName: [{ required: true, message: '请选择检查标段号', trigger: 'blur' }],
  // problemCategory: [{ required: true, message: '请选择作业活动/工艺类型', trigger: 'blur' }],
  // questionType: [
  //   {
  //     required: true,
  //     trigger: ['change', 'blur'],
  //     validator(rule, value, callback) {
  //       if (problemData.value.questionType?.length > 0) {
  //         callback(undefined);
  //       } else {
  //         callback(new Error('请选择危险有害因素'));
  //       }
  //     },
  //   },
  // ],
  // typeFinally: [
  //   {
  //     required: true,
  //     trigger: ['change', 'blur'],
  //     validator(rule, value, callback) {
  //       if (problemData.value.typeFinally?.length > 0) {
  //         callback(undefined);
  //       } else {
  //         callback(new Error('请选择可能导致的事故类型'));
  //       }
  //     },
  //   },
  // ],
  problemDescription: [{ required: true, message: '请输入问题描述', trigger: 'blur' }],
  // problemBasis: [{ required: true, message: '请输入问题依据', trigger: 'blur' }],
};

// orgIdType 判断当前用户是不是被检查的组织
const orgIdType = ref(false);
const open = async (id) => {
  drawerVislble.value = true;
  loading.value = true;
  orgIdType.value = false;
  formData.value = {};
  rectificationPersonList.value = [];
  rectificationPersonnelIdentityList.value = [];
  try {
    const res = await getParamProblemDetail(id); // 用await简化.then
    initData();
    problemData.value = res.data.problem;
    formData.value.typeFinally = res.data.problem.typeFinally;
    formData.value.problemCategory = res.data.problem.problemCategory;
    formData.value.questionType = res.data.problem.questionType;
    formData.value.rectificationSuggestions = res.data.problem.rectificationSuggestions;
    // 当前身份是被检查的orgId一致
    if (problemData.value.orgId == userIdentity.orgId) {
      orgIdType.value = true;
      setGridOptionParams();
    }
    if (res.data.change) {
      const changeData = res.data.change;
      Object.assign(formData.value, changeData, {
        deadlineRectification: changeData.deadlineRectification ? dayjs(changeData.deadlineRectification).format('YYYY-MM-DD') : '',
      });
      await rectificationMethodFunc(changeData.rectificationMethod);
      const nodeData = {};
      // 如果是班组的话就是需要两个参数去查询整改人员 如果是部门就传一个参数
      if (changeData.rectificationMethod == '0') {
        nodeData.id = changeData.selectDepartment;
        nodeData.crewName = changeData.selectDepartmentName;
      } else {
        nodeData.id = changeData.selectDepartment;
        nodeData.parentId = changeData.teamId;
        nodeData.crewName = changeData.selectDepartmentName;
      }
      await handleTeamSelect(nodeData);
      formData.value.selectDepartment = changeData.selectDepartment;
      formData.value.rectificationPersonnelIdentity = changeData.rectificationPersonnelIdentity;
      // formData.value.problemRectification = res.data.change.problemRectification;
      loading.value = false;
    } else {
      loading.value = false;
    }
  } catch (error) {
    console.log(error);
    loading.value = false;
  }
};
// 整改类型选择 //立即整改后禁用时间
const rectificationTypeFunc = (value) => {
  formData.value.deadlineRectification = '';
  // 立即整改
  if (value === '0') {
    formData.value.deadlineRectification = dayjs().add(1, 'day').format('YYYY-MM-DD');
  } else if (value === '1' || value === '2') {
    formData.value.deadlineRectification = '';
  } else {
    formData.value.deadlineRectification = '';
  }
};

const rectificationPersonList = ref([]);
// 责任部门/班组 选择
const rectificationMethodFunc = async (value) => {
  formData.value.selectDepartment = '';
  formData.value.selectDepartmentName = '';
  formData.value.teamId = '';
  rectificationPersonList.value = [];
  formData.value.rectificationPersonnelIdentity = '';
  formData.value.rectificationPersonnelIdentityName = '';
  rectificationPersonnelIdentityList.value = [];
  treeLoading.value = true;
  if (value === '0') {
    await getDepartListFunc();
  } else if (value === '1') {
    await getWorkCrewListFunc();
  } else {
    treeLoading.value = false;
  }
};

const setGridOptionParams = () => {
  gridOptionParams.value = {
    orgIds: userIdentity.orgId ? [userIdentity.orgId] : [],
    projectId: userIdentity.projectId,
  };
};
// 获取施工队伍/班组
const getWorkCrewListFunc = async () => {
  await getWorkCrewList({
    projectId: userIdentity.projectId,
    orgId: userIdentity.orgId,
    status: true,
  }).then((res) => {
    treeLoading.value = false;
    rectificationPersonList.value = res.data.map((item) => {
      return {
        ...item,
        disabled: item.parentId === null,
      };
    });
  });
};
// 获取部门列表
// 参建三方枚举
let identityType = ['PROJECT_MANAGER', 'CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'];
const departmentOptionParams = computed(() =>
  identityType.includes(userIdentity.type)
    ? { isShowAll: false, orgId: userIdentity.orgId }
    : { isShowAll: false, supervisionId: userIdentity.supervisionId }
);
const { rawDepartments: sharedDepartmentList, refresh: refreshDepartmentOptions } = useDepartmentPostOptions(departmentOptionParams, {
  immediate: false,
  watch: false,
});
const getDepartListFunc = async () => {
  try {
    await refreshDepartmentOptions(true);
    rectificationPersonList.value = sharedDepartmentList.value.map((item) => ({
      crewName: item.departmentName,
      id: item.id,
    }));
  } finally {
    treeLoading.value = false;
  }
};
// 整改人员
const treeLoading = ref(false);
const rectificationPersonnelIdentityList = ref([]);
//获取整改人员接口 根据部门
const getContractionTeam = async (departmentId) => {
  await getExpertList({
    departmentId: departmentId,
    status: 'ACTIVE',
    orgId: userIdentity.orgId,
  }).then((res) => {
    if (res.rows.length !== 0) {
      rectificationPersonnelIdentityList.value = res.rows.map((item) => ({
        name: item.name,
        id: item.id,
      }));
    } else {
      formData.value.rectificationPersonnelIdentity = '';
      rectificationPersonnelIdentityList.value = [];
    }
  });
};
// 根据施工队伍班组查人
const getContractionTeamByTeam = async (parentId, teamId) => {
  await queryContractionTeam({
    constructionId: parentId,
    teamId: teamId,
  }).then((res) => {
    if (res.data.length !== 0) {
      rectificationPersonnelIdentityList.value = res.data.map((item) => ({
        name: item.fullName,
        id: item.id,
      }));
    } else {
      formData.value.rectificationPersonnelIdentity = '';
      rectificationPersonnelIdentityList.value = [];
    }
  });
};
// 获取问题整改负责任人
// const problemRectificationList = ref([]);
// // 获取整改负责人列表
// const responsibleFunc = () => {
//   let params = {
//     orgId: userIdentity.orgId,
//     status: 'ACTIVE',
//     includeIdentityTypes: ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'],
//     approveStatus: 'APPROVAL',
//   };
//   getExpertList(params).then((res) => {
//     problemRectificationList.value = res.rows.map((item) => ({
//       name: item.name,
//       id: item.id,
//     }));
//   });
// };

// 隐患类别下拉选项
const pdCategoryOpts = ref([]);
const getPdCategoryOpts = async () => {
  await getCategoryConfigList({
    projectId: userIdentity.projectId,
    orgId: userIdentity.orgId,
    type: '1',
  }).then((res) => {
    if (res.code === 200 && res.data) {
      pdCategoryOpts.value = res.data.map((item) => ({
        label: item.name ?? '',
        value: String(item.id ?? ''),
      }));
    }
  });
};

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

const handleTeamSelect = async (nodeData) => {
  if (!nodeData?.id) {
    return;
  }
  formData.value.selectDepartmentName = nodeData.crewName || nodeData.label || formData.value.selectDepartmentName || '';
  // 根据部门查人
  if (formData.value.rectificationMethod === '0') {
    formData.value.teamId = '';
    await getContractionTeam(nodeData.id);
  } else {
    // 根据施工队伍/班组查人
    if (nodeData.children == null) {
      formData.value.teamId = nodeData.parentId; //施工队伍的id
      await getContractionTeamByTeam(nodeData.parentId, nodeData.id);
    }
  }
};
const findTreeNodeById = (tree, id) => {
  for (const item of tree) {
    if (String(item.id) === String(id)) {
      return item;
    }
    if (item.children?.length) {
      const child = findTreeNodeById(item.children, id);
      if (child) {
        return child;
      }
    }
  }
  return null;
};
const validateForm = (formInstance, callback) => {
  if (!formInstance) {
    callback(true);
    return;
  }
  formInstance.validate(callback);
};
const buildSubmitParams = (problemStatus) => {
  const selectedDepartment = findTreeNodeById(rectificationPersonList.value, formData.value.selectDepartment);
  const selectedPersonnel = rectificationPersonnelIdentityList.value.find(
    (item) => String(item.id) === String(formData.value.rectificationPersonnelIdentity)
  );

  return {
    ...formData.value,
    deadlineRectification: formData.value.deadlineRectification
      ? dayjs(formData.value.deadlineRectification).endOf('day').format('YYYY-MM-DD HH:mm:ss')
      : '',
    problemStatus,
    id: problemData.value.id,
    problemCategory: problemData.value.problemCategory,
    questionType: problemData.value.questionType,
    typeFinally: problemData.value.typeFinally,
    selectDepartmentName: selectedDepartment?.crewName || formData.value.selectDepartmentName || '',
    rectificationPersonnelIdentityName: selectedPersonnel?.name || formData.value.rectificationPersonnelIdentityName || '',
  };
};
const submitForm = () => {
  problemDataRef.value.validate((problemDataValid) => {
    validateForm(formRef.value, (valid) => {
      if (valid && problemDataValid) {
        loading.value = true;
        addQuestion(buildSubmitParams('READY')).then(() => {
          loading.value = false;
          ElMessage.success('保存成功');
          drawerVislble.value = false;
          emit('close');
        });
      }
    });
  });
};

const submitAndIssue = () => {
  problemDataRef.value.validate((problemDataValid) => {
    validateForm(formRef.value, (valid) => {
      if (valid && problemDataValid) {
        loading.value = true;
        addQuestion(buildSubmitParams('FINISH')).then(() => {
          loading.value = false;
          ElMessage.success('保存并下发成功');
          drawerVislble.value = false;
          emit('close');
        });
      }
    });
  });
};

// 关闭抽屉
const handleClose = () => {
  console.log();
  drawerVislble.value = false;
  problemCategoryOptions.value = [];
  questionTypeOptions.value = [];
  typeFinallyOptions.value = [];
  formData.value = {};
  orgIdType.value = false;
  gridOptionParams.value = {};
  rectificationPersonList.value = [];
  rectificationPersonnelIdentityList.value = [];
  // 问题信息登记
  problemData.value = {
    sysFiles: [],
    problemCategory: '',
    questionType: [],
    typeFinally: [],
  };
};

const initData = () => {
  // 作业活动/工艺类型
  getProjectTypeListApi(problemCategoryOptions, 'COMMON_PROBLEM_TYPES');
  // 危险有害因素
  getProjectTypeListApi(questionTypeOptions, 'HAZARDOUS_HARMFUL_FACTORS');
  // 可能导致的事故类型
  getProjectTypeListApi(typeFinallyOptions, 'ACCIDENT_TYPE');

  getPdCategoryOpts();
};

onMounted(() => {
  // 初始化数据
});

defineExpose({
  open,
});
</script>

<style scoped>
.drawer-container {
  padding: 0 200px;
  height: 100%;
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
}

.drawer-footer {
  margin-top: 30px;
  text-align: center;
}

.el-form-item {
  margin-bottom: 20px;
}
.text-wrapper {
  /* white-space: normal;
  word-wrap: break-word; */
  white-space: pre-line;
  line-height: 1.5;
}
</style>
