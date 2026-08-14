<template>
  <DrawerDialog
    :with-header="false"
    :title="title"
    :show-close="false"
    v-model="drawerVisible"
    size="80%"
    append-to-body
    destroy-on-close
    @close="handleClose">
    <div class="flex">
      <div>
        <div class="cursor-pointer flex items-center w-[100px]" @click="handleClose">
          <el-icon size="16" color="#3F97F8">
            <workInfoBack />
          </el-icon>
          <span style="margin-left: 8px; color: #3f97f8">返回</span>
        </div>
      </div>
      <div class="drawer-content">
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
          <!-- 问题类型和分值 -->
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="问题类型" prop="questionType">
                <el-select v-model="form.questionType" placeholder="请选择" clearable style="width: 100%" @change="handleQuestionTypeChange">
                  <el-option v-for="dict in questionTypeOptions" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <!-- <el-col :span="12">
              <el-form-item label="分值" prop="score">
                <el-input v-model.number="form.score" type="number" :min="1" :controls="false" placeholder="请输入分值" style="width: 100%" />
              </el-form-item>
            </el-col> -->
          </el-row>

          <!-- 题干 -->
          <el-form-item label="题干" prop="description">
            <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请输入题干内容" />
          </el-form-item>

          <!-- 图片/视频上传 -->
          <el-form-item v-if="showUpload" :prop="isUploadRequired ? 'fileIdList' : ''">
            <FileUpload
              :show-label="true"
              :labelRequired="isUploadRequired"
              :form-label="'视频/图片'"
              :nameWidth="400"
              :showDownload="false"
              :show-tips="true"
              class="w-full"
              :org-id="orgId"
              :limit="9"
              :project-id="projectId || ''"
              :file-type="['mp4', 'jpg', 'jpeg', 'png']"
              v-model="form.fileIdList">
              <template #default>
                <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                  <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                  <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                </div>
              </template>
            </FileUpload>
          </el-form-item>

          <!-- 题库管理的案例子题不提供主观题选项。 -->
          <template v-if="isCaseQuestion">
            <el-form-item label="案例试题" prop="sysActivityStudyQuestionBos">
              <CaseQuestionList v-model="form.sysActivityStudyQuestionBos" :is-question-bank="true" />
            </el-form-item>
          </template>
          <template v-else>
            <!-- 答案设置 -->
            <el-form-item label="答案设定" prop="answer">
              <div class="answer-actions">
                <el-button type="primary" plain @click="handleAddAnswer"> 添加答案 </el-button>
                <el-button type="danger" plain :disabled="answerMultiple" @click="handleDeleteAnswer"> 删除 </el-button>
              </div>

              <el-table :data="answerList" @selection-change="handleAnswerSelectionChange">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column label="选项" width="120" align="center">
                  <template #default="{ row }">
                    <span>{{ row.number }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="选项内容" align="center">
                  <template #default="{ row }">
                    <el-input v-model="row.content" type="textarea" :rows="1" @input="handleAnswerChange" placeholder="请输入选项内容" />
                  </template>
                </el-table-column>
                <el-table-column label="正确答案" width="180" align="center">
                  <template #default="{ row }">
                    <template v-if="isSingleChoice">
                      <el-radio-group
                        v-if="form.questionType == 'SINGLE' || form.questionType == 'JUDGE'"
                        v-model="row.correct"
                        @change="changeRadio(row)">
                        <el-radio :value="true" size="large">是</el-radio>
                      </el-radio-group>
                    </template>
                    <template v-else>
                      <el-checkbox v-model="row.correct" />
                    </template>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>

            <!-- 答案解析 -->
            <el-form-item label="答案解析" prop="parse">
              <el-input v-model="form.parse" type="textarea" :rows="4" placeholder="请输入答案解析" />
            </el-form-item>
            <el-form-item style="width: 100%">
              <template #label
                >答案解析图片<span style="color: #999999; font-size: 13px; font-weight: 400; margin-left: 5px">(选填)</span>
                <span style="color: #999999; font-size: 13px; font-weight: 400; margin-left: 5px">支持上传.jpeg.jpg.png文件格式</span></template
              >
              <FileUpload
                :showDownload="false"
                :limit="9"
                class="w-full"
                :org-id="orgId"
                :project-id="projectId || ''"
                :file-type="['jpg', 'jpeg', 'png']"
                v-model="form.parseFiles"
                @on-success="handleParseFileChange"
                @on-delete="handleParseFileChange">
                <template #default>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-form-item>
          </template>
        </el-form>
      </div>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="props.submitting" @click="handleSubmit"> 保存 </el-button>
      </div>
    </template>
  </DrawerDialog>
</template>

<script setup>
import { madeUUIDidem, objectToEnum } from '@/utils/utils';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, supervisionId, type } = userIdentity.value;
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { ref, computed, watch } from 'vue';
import { UploadFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import CaseQuestionList from '../../eventManagement/component/QuestionConfigurationList/caseQuestionList.vue';
import {
  QUESTION_CONFIG_TYPE,
  QUESTION_UPLOAD_REQUIRED_TYPE,
  QUESTION_UPLOAD_TYPE,
} from '../../eventManagement/component/QuestionConfigurationList/config';
const props = defineProps({
  visible: Boolean,
  title: String,
  formData: {
    type: Object,
    default: () => ({
      questionType: '',
      score: 0,
      description: '',
      fileIdList: [],
      parseFiles: [],
      parseFileIds: [],
      parse: '',
      answer: [],
      sysActivityStudyQuestionBos: [],
    }),
  },
  questionTypeOptions: {
    type: Array,
    default: () => objectToEnum(QUESTION_CONFIG_TYPE),
  },
  submitting: {
    type: Boolean,
    default: false,
  },
});
const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});
const emit = defineEmits(['update:visible', 'submit', 'close', 'add-answer', 'delete-answer', 'update:formData']);

const formRef = ref(null);
const form = ref({ ...props.formData });
const answerList = ref([]);

const getAnswerNumber = (index) => {
  let value = index;
  let label = '';
  do {
    label = String.fromCharCode(65 + (value % 26)) + label;
    value = Math.floor(value / 26) - 1;
  } while (value >= 0);
  return label;
};

const normalizeAnswerNumbers = (list) => list.map((item, index) => ({ ...item, number: getAnswerNumber(index) }));

const getUploadIds = (fileList = []) =>
  fileList.reduce((ids, item) => {
    const id = item?.id ?? item?.ossId;
    if (id) ids.push(String(id));
    return ids;
  }, []);

// 答案解析图片使用 parseFiles 回显，提交时只把 parseFileIds 传给后端。
const handleParseFileChange = (fileList) => {
  form.value.parseFileIds = getUploadIds(Array.isArray(fileList) ? fileList : (form.value.parseFiles ?? []));
};

// 初始化answerList（为props中的answer添加id）
const initAnswerList = (answerData) => {
  if (!answerData || !Array.isArray(answerData)) return [];
  return normalizeAnswerNumbers(
    answerData.map((item) => ({
      ...item,
      id: item.id || madeUUIDidem(), // 已有id则保留，无则生成
    }))
  );
};
// 初始化赋值
answerList.value = initAnswerList(props.formData.answer);
// const answerList = ref([...(props.formData.answer.map((item) => ({ ...item, id: madeUUIDidem() })) || [])]);

const selectedAnswers = ref([]);
// 所有监管类型枚举
const supervisionTypes = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
const isSingleChoice = computed(() => ['SINGLE', 'JUDGE'].includes(form.value.questionType));
const isCaseQuestion = computed(() => form.value.questionType === 'CASE_STUDY_QUESTION');
// 上传区域由题型配置控制，RESOURCE 保持必填，其余配置内题型为选填。
const showUpload = computed(() => QUESTION_UPLOAD_TYPE.includes(form.value.questionType || ''));
const isUploadRequired = computed(() => QUESTION_UPLOAD_REQUIRED_TYPE.includes(form.value.questionType || ''));
const answerMultiple = computed(() => selectedAnswers.value.length === 0);

const rules = ref({
  questionType: [{ required: true, message: '请选择问题类型', trigger: 'change' }],
  // score: [
  //   { required: true, message: '请输入分值', trigger: 'blur' },
  //   { type: 'number', min: 1, message: '分值必须大于0', trigger: 'blur' },
  // ],
  description: [{ required: true, message: '请输入题干内容', trigger: 'blur' }],
  fileIdList: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (isUploadRequired.value && !form.value.fileIdList?.length) {
          callback(new Error('请上传视频/图片'));
        } else {
          callback(undefined);
        }
      },
    },
  ],
  sysActivityStudyQuestionBos: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (isCaseQuestion.value && !form.value.sysActivityStudyQuestionBos?.length) {
          callback(new Error('请添加案例试题'));
        } else {
          callback(undefined);
        }
      },
    },
  ],
  answer: [
    {
      required: true,
      trigger: ['blur', 'change'],
      validator(rule, value, callback) {
        // 案例题校验子试题列表，跳过普通答案校验。
        if (isCaseQuestion.value) {
          callback(undefined);
          return;
        }
        if (answerList.value?.length <= 0) {
          callback(new Error('请设置答案'));
        } else {
          callback(undefined);
        }
      },
    },
  ],
});

const resetForm = () => {
  // 重置表单验证状态
  if (formRef.value) {
    formRef.value.resetFields();
  }
  // 重置表单数据为初始值
  form.value = {
    questionType: '',
    score: 0,
    description: '',
    fileIdList: [],
    parseFiles: [],
    parseFileIds: [],
    parse: '',
    answer: [],
    sysActivityStudyQuestionBos: [],
  };
  // 重置答案列表
  answerList.value = [];
  // 重置选中的答案
  selectedAnswers.value = [];
};

watch(
  () => props.formData,
  (newVal) => {
    form.value = { ...newVal, sysActivityStudyQuestionBos: newVal.sysActivityStudyQuestionBos ?? [] };
    // 同步answerList并添加id
    answerList.value = initAnswerList(newVal.answer);
    // answerList.value = [...(newVal.answer || [])];
    // 处理文件回显
    if (newVal.files && newVal.files.length > 0) {
      form.value.fileIdList = newVal.files.map((file) => ({
        id: file.id,
        fileName: file.fileName,
        filePath: file.filePath,
        fileUrl: file.fileUrl,
        url: file.filePath,
      }));
    } else {
      form.value.fileIdList = [];
    }
    form.value.parseFiles = newVal.parseFiles ?? [];
    form.value.parseFileIds = newVal.parseFileIds?.length ? newVal.parseFileIds : getUploadIds(form.value.parseFiles);
  },
  { deep: true, immediate: true }
);

const handleAnswerChange = () => {
  formRef.value.clearValidate('answer');
};

const changeRadio = (row) => {
  handleAnswerChange();
  // 单选 判断只能选一个正确答案
  if (form.value.questionType == 'SINGLE' || form.value.questionType == 'JUDGE') {
    answerList.value.forEach((item) => {
      item.correct = false;
    });
    row.correct = true;
  }
};

const handleQuestionTypeChange = (type) => {
  formRef.value.clearValidate();
  // 切换问题类型时重置答案
  if (type === 'JUDGE') {
    answerList.value = [
      { id: madeUUIDidem(), number: 'A', content: '正确', correct: false },
      { id: madeUUIDidem(), number: 'B', content: '错误', correct: false },
    ];
  } else if (type === 'CASE_STUDY_QUESTION') {
    answerList.value = [];
    form.value.sysActivityStudyQuestionBos = [];
  } else {
    answerList.value = [];
  }
};

const updateAnswerNumbers = () => {
  answerList.value.forEach((item, index) => {
    item.number = String.fromCharCode(65 + index);
  });
};

const handleAddAnswer = () => {
  if (answerList.value.length >= 26) {
    ElMessage.warning('最多允许添加26个答案');
    return;
  }
  // const newId = answerList.value.length > 0 ? Math.max(...answerList.value.map((a) => a.id)) + 1 : 1;
  answerList.value.push({
    id: madeUUIDidem(),
    number: getAnswerNumber(answerList.value.length),
    content: '',
    correct: false,
  });
  updateAnswerNumbers();
  emit('add-answer');
};

const handleDeleteAnswer = () => {
  // 删除选中的答案selectedAnswers.value
  // answerList.value = answerList.value.filter((item) => !selectedAnswers.value.includes(item));
  answerList.value = normalizeAnswerNumbers(answerList.value.filter((item) => !selectedAnswers.value.includes(item.id)));
  selectedAnswers.value = [];
  updateAnswerNumbers();
  emit('delete-answer');
};

const handleAnswerSelectionChange = (selection) => {
  selectedAnswers.value = selection.map((item) => item.id);
  // selectedAnswers.value = selection;
};

const validateForm = () => {
  // 案例题只要求至少维护一条子试题。
  if (isCaseQuestion.value) {
    if (!form.value.sysActivityStudyQuestionBos?.length) {
      ElMessage.error('请添加案例试题');
      return false;
    }
    return true;
  }
  // 验证逻辑
  if (!answerList.value.every((item) => item.content && item.number)) {
    ElMessage.error('请完善答案选项内容与选项');
    return false;
  }
  // 验证逻辑
  if (isSingleChoice.value && !answerList.value.some((a) => a.correct)) {
    ElMessage.error('请选择一个正确答案');
    return false;
  }
  // 多选、看图/视频题、不定性选择题都允许 checkbox，至少一个正确答案。
  if (!isSingleChoice.value && answerList.value.filter((a) => a.correct).length < 1) {
    ElMessage.error('请至少选择一个正确答案');
    return false;
  }
  if (answerList.value.length === 0) {
    ElMessage.error('请至少添加一个答案选项');
    return false;
  }
  const hasCorrect = answerList.value.some((item) => item.correct);
  if (!hasCorrect) {
    ElMessage.error('请设置正确答案');
    return false;
  }
  return true;
};

const handleSubmit = () => {
  formRef.value.validate((valid) => {
    if (valid && validateForm()) {
      form.value.parseFileIds = getUploadIds(form.value.parseFiles ?? []);
      const baseParams = {
        ...form.value,
        answer: answerList.value,
      };
      const dynamicParams = {};
      if (form.value.questionType === 'RESOURCE') {
        if (!supervisionTypes.includes(type)) {
          dynamicParams.orgId = orgId;
          dynamicParams.projectId = projectId;
        } else {
          dynamicParams.orgId = supervisionId;
          dynamicParams.projectId = supervisionId;
        }
      }
      const params = { ...baseParams, ...dynamicParams };
      emit('submit', params);
    }
  });
};

const handleClose = () => {
  resetForm();
  emit('update:visible', false);
  emit('close');
};
</script>

<style lang="scss" scoped>
:deep(.el-upload) {
  width: 100%;
}
.drawer-content {
  flex: 1;
  overflow: hidden;
  padding: 40px;
  background: #fff;
  border-radius: 8px;

  .upload-tip {
    color: #999;
    font-size: 12px;
    margin-left: 8px;
    font-weight: normal;
  }

  .answer-actions {
    margin-bottom: 16px;

    .el-button {
      margin-right: 12px;
    }
  }

  .answer-number {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 32px;
    height: 32px;
    font-weight: 500;
    color: #303133;
  }
}

.drawer-footer {
  display: flex;
  justify-content: center;
  padding: 16px;
  border-top: 1px solid #ebeef5;
}

:deep(.el-textarea__inner) {
  min-height: 100px;
}
</style>
