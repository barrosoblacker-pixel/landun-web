<script setup lang="ts">
import {
  addQuestionApi,
  getQuestionCaseDetailApi,
  getQuestionDetailApi,
  type QuestionVo,
  updateQuestionApi,
} from '@/data/onlineLearningApi/eventManagementApi';
import { objectToEnum } from '@/utils/utils';
import { QUESTION_CONFIG_TYPE, QUESTION_ITEM_TYPE } from './config';
import { defile } from '@/utils/jsencrypt';
import CaseQuestionList from './caseQuestionList.vue';
import type { answerQuestionListItem, QuestionListAnswerItem } from '@/data/onlineLearningApi/eventManagementType';
import { useLoading } from '@/composables/useLoading';
import { computed, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import type { UploadItem } from '@/components/biz/FileUpload/composable';
const { loading, wrapLoading } = useLoading();
const emits = defineEmits(['init', 'updateCase']);
const props = defineProps<{ id: string }>();
const rowData = ref<answerQuestionListItem>({});
const visible = ref(false);
const actionType = ref('ADD');
const answerList = ref<QuestionListAnswerItem[]>([]);
const caseFlag = ref<boolean>(false);
const caseList = ref<answerQuestionListItem[]>([]);
const questionFormRef = ref<ElFormInstance | null>(null);
const form = ref<QuestionVo>({ sysActivityStudyQuestionBos: [] });
const questionType = computed(() => {
  return caseFlag.value ? objectToEnum(QUESTION_ITEM_TYPE) : objectToEnum(QUESTION_CONFIG_TYPE);
});
const answerIds = ref<Array<string | number>>([]);

const getAnswerNumber = (index: number) => {
  let value = index;
  let label = '';
  do {
    label = String.fromCharCode(65 + (value % 26)) + label;
    value = Math.floor(value / 26) - 1;
  } while (value >= 0);
  return label;
};

const normalizeAnswerNumbers = (list: QuestionListAnswerItem[] = []) =>
  list.map((item, index) => ({
    ...item,
    id: item.id ?? index + 1,
    number: getAnswerNumber(index),
  }));

const rules = reactive({
  // score: [{ required: true, message: '分值不能为空', trigger: 'blur' }],
  sysFiles: [{ required: true, message: '照片/视频不能为空', trigger: 'blur' }],
  describetion: [{ required: true, message: '题干不能为空', trigger: 'blur' }],
  questionType: [{ required: true, message: '问题类型不能为空', trigger: 'change' }],
  sysActivityStudyQuestionBos: [
    {
      required: true,
      trigger: 'change',
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      validator(_rule: any, _value: string, callback: (arg0: Error | undefined) => void) {
        if (form.value.sysActivityStudyQuestionBos && form.value.sysActivityStudyQuestionBos?.length > 0) {
          callback(undefined);
        } else {
          callback(new Error('试题不能为空'));
        }
      },
    },
  ],
  answer: [
    {
      required: true,
      trigger: 'change',
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      validator(_rule: any, _value: string, callback: (arg0: Error | undefined) => void) {
        if (answerList.value && answerList.value.length > 0) {
          callback(undefined);
        } else {
          callback(new Error('答案不能为空'));
        }
      },
    },
  ],
});

// 上传文件
const handleUploadSuccess = (file: UploadItem) => {
  form.value.fileList = form.value.questionFile?.length ? form.value.questionFile.map((item) => item.ossId) : [];
  if (file?.id) form.value.fileList = form.value?.sysFiles?.map((item) => item.id ?? '')?.filter(Boolean);
};

// 删除上传文件事件
const handleDelete = (fileList: FileInfo[]) => {
  form.value.fileList = fileList?.map((item) => item.id ?? '')?.filter(Boolean);
};

const updateAnswerNumbers = () => {
  answerList.value.forEach((item, index) => {
    item.number = String.fromCharCode(65 + index);
  });
};

// 添加答案
const handleAddAnswer = () => {
  if (answerList.value.length >= 26) {
    ElMessage.warning('最多允许添加26个答案');
    return;
  }
  answerList.value.push({
    id: Date.now() + answerList.value.length,
    number: getAnswerNumber(answerList.value.length),
    content: '',
    correct: false,
  });
  updateAnswerNumbers();
};

// 删除答案
const handleDeleteAnswer = () => {
  answerList.value = answerList.value.filter((item: QuestionListAnswerItem) => !answerIds.value.includes(item.id));
  updateAnswerNumbers();
};

/** 答案多选框选中数据 */
const handleSelectionAnswer = (selection: QuestionListAnswerItem[]) => {
  answerIds.value = selection.map((item) => item.id);
};

// 选择正确答案
const changeRadio = (row: QuestionListAnswerItem) => {
  // 单选 判断只能选一个正确答案
  if (form.value.questionType == 'SINGLE' || form.value.questionType == 'JUDGE') {
    answerList.value.forEach((item: QuestionListAnswerItem) => {
      item.correct = false;
    });
    row.correct = true;
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const updateCase = (listItem: any) => {
  caseList.value = [...(caseList.value ?? []), listItem];
  let num = 0;
  caseList.value.forEach((item) => {
    num += item.score ?? 0;
  });
  form.value.score = num ? num : 0;
};

// 提交题目
const submitForm = () => {
  wrapLoading(async () => {
    await questionFormRef.value?.validate();
    if (caseFlag.value) {
      form.value.answer = answerList.value;
      form.value.sysActivityStudyQuestionBos = caseList.value ?? [];
      const params = { ...form.value, activityTopicId: props.id };
      emits('updateCase', params);
      reset();
    } else {
      // 单选、判断题校验
      if (form.value.questionType == 'SINGLE' || form.value.questionType == 'JUDGE') {
        const num = answerList.value.filter((item: QuestionListAnswerItem) => item.correct).length;
        if (num != 1) {
          ElMessage({
            message: '请选择一个正确答案',
            type: 'error',
          });
          return;
        }
      }
      // 多选题校验
      else if (form.value.questionType == 'MULTIPLE') {
        const num = answerList.value.filter((item: QuestionListAnswerItem) => item.correct).length;
        if (num <= 1) {
          ElMessage({
            message: '请选择多个正确答案',
            type: 'error',
          });
          return;
        }
      }
      // 图视频题校验
      else if (form.value.questionType == 'RESOURCE') {
        const num = answerList.value.filter((item: QuestionListAnswerItem) => item.correct).length;
        if (num < 1) {
          ElMessage({
            message: '请选择正确答案',
            type: 'error',
          });
          return;
        }
      }
      form.value.answer = answerList.value;
      const params = { ...form.value, activityTopicId: props.id };
      if (actionType.value === 'add') {
        params.score = 0;
        await addQuestionApi(params).then(() => {
          ElMessage.success('新增成功');
          emits('init');
          reset();
        });
      } else {
        await updateQuestionApi(params).then(() => {
          ElMessage.success('修改成功');
          emits('init');
          reset();
        });
      }
    }
  });
};

watch(
  () => form.value,
  (val) => {
    if (val.questionType === 'CASE_STUDY_QUESTION') {
      const num = val.sysActivityStudyQuestionBos?.reduce((num, item) => num + Number(item.score ?? 0), 0);
      form.value.score = num ? num : 0;
    }
  },
  { deep: true }
);

const reset = () => {
  form.value = { sysActivityStudyQuestionBos: [] };
  questionFormRef.value?.clearValidate();
  answerList.value = [];
  caseList.value = [];
  visible.value = false;
  rowData.value = {};
  caseFlag.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
};

const getQuestionDetail = (row: answerQuestionListItem, isCase?: boolean) => {
  wrapLoading(async () => {
    if (row?.id) {
      if (!isCase) {
        await getQuestionDetailApi(row?.id).then((res) => {
          form.value = res.data;
          answerList.value = normalizeAnswerNumbers(res.data.answer ?? []);
          if (res.data.url) {
            const data = defile(res.data.url).split('.');
            form.value.fileFlag = data[data.length - 1] == 'mp4';
          }
        });
      } else {
        await getQuestionCaseDetailApi(row?.id).then((res) => {
          form.value = res.data;
          answerList.value = normalizeAnswerNumbers(res.data.answer ?? []);
          if (res.data.url) {
            const data = defile(res.data.url).split('.');
            form.value.fileFlag = data[data.length - 1] == 'mp4';
          }
        });
      }
    } else {
      form.value = { ...row, sysActivityStudyQuestionBos: [], answer: row?.answer ?? [] };
      answerList.value = normalizeAnswerNumbers((row?.answer as QuestionListAnswerItem[]) ?? []);
      caseList.value = [];
      visible.value = true;
      actionType.value = 'edit';
    }
  });
};

defineExpose<{
  open: (type: 'add' | 'edit', isCase: boolean, row?: answerQuestionListItem) => void;
}>({
  open: (type: 'add' | 'edit', isCase: boolean, row?: answerQuestionListItem) => {
    visible.value = true;
    actionType.value = type;
    rowData.value = row ?? {};
    caseFlag.value = isCase;
    if (row) {
      getQuestionDetail(row, isCase ?? false);
    }
  },
});
</script>
<template>
  <DrawerDialog
    :title="actionType === 'add' ? '新增问题' : '修改问题'"
    v-model="visible"
    size="85%"
    append-to-body
    destroy-on-close
    :before-close="cancel">
    <el-form style="margin: 0 50px" ref="questionFormRef" :model="form" :rules="rules" label-position="top" v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="问题类型" prop="questionType">
            <el-select v-model="form.questionType" placeholder="请选择" clearable style="width: 100%">
              <el-option v-for="dict in questionType" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="12">
          <el-form-item label="分值" prop="score">
            <el-input
              type="number"
              :disabled="form?.questionType === 'CASE_STUDY_QUESTION'"
              style="width: 100%"
              v-model="form.score"
              :controls="false"
              :min="1"
              placeholder="请输入" />
          </el-form-item>
        </el-col> -->
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="题干" prop="describetion">
            <el-input v-model="form.describetion" type="textarea" :rows="4" maxlength="800" show-word-limit placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" v-if="form?.questionType == 'RESOURCE'">
        <el-col :span="24">
          <el-form-item label="照片/视频" prop="sysFiles" style="width: 100%">
            <template #label
              >照片/视频<span style="color: #999999; font-size: 13px; font-weight: 400">支持上传.jpeg.jpg.png.mp4文件格式</span></template
            >
            <FileUpload
              v-model="form.sysFiles"
              :limit="9"
              class="w-full"
              :fileSize="100"
              :file-type="['jpg', 'jpeg', 'png', 'mp4']"
              @on-success="handleUploadSuccess"
              @on-delete="handleDelete">
              <template #default>
                <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                  <el-icon color="#dce3ec" size="50" class="el-icon--upload"><UploadFilled /></el-icon>
                  <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                </div>
              </template>
            </FileUpload>
          </el-form-item>
        </el-col>
      </el-row>
      <template v-if="form?.questionType === 'CASE_STUDY_QUESTION'">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="案例试题" prop="sysActivityStudyQuestionBos">
              <CaseQuestionList v-model="form.sysActivityStudyQuestionBos" @updateCase="updateCase" @init="() => getQuestionDetail(rowData)" />
            </el-form-item>
          </el-col>
        </el-row>
      </template>
      <template v-else>
        <el-row :gutter="20">
          <el-col :span="24" v-if="form.questionType !== 'SUBJECTIVE_QUESTIONS'">
            <el-form-item label="答案设定" prop="answer">
              <el-row :gutter="10" class="mb8">
                <el-col :span="1.5">
                  <el-button type="primary" plain @click="handleAddAnswer">添加答案</el-button>
                </el-col>
                <el-col :span="1.5">
                  <el-button type="danger" plain :disabled="!answerIds.length" @click="handleDeleteAnswer">删除</el-button>
                </el-col>
              </el-row>
              <el-table :data="answerList" @selection-change="handleSelectionAnswer">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column label="选项" width="100" align="center" prop="number">
                  <template #default="scope">
                    <span>{{ scope.row.number }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="选项内容" align="center" prop="content">
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.content" :rows="1" placeholder="请输入" />
                  </template>
                </el-table-column>
                <el-table-column label="正确答案" width="220" align="center" prop="correct">
                  <template #default="scope">
                    <el-checkbox v-if="form.questionType == 'MULTIPLE' || form.questionType == 'RESOURCE'" v-model="scope.row.correct" />
                    <el-radio-group
                      v-if="form.questionType == 'SINGLE' || form.questionType == 'JUDGE'"
                      v-model="scope.row.correct"
                      @change="changeRadio(scope.row)">
                      <el-radio :value="true" size="large">是</el-radio>
                    </el-radio-group>
                    <span v-else></span>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="答案解析" prop="parse">
          <el-input v-model="form.parse" type="textarea" :rows="4" maxlength="800" show-word-limit placeholder="请输入" />
        </el-form-item>
      </template>
    </el-form>
    <template #footer>
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="cancel" :disabled="loading">取 消</el-button>
        <el-button :disabled="loading" type="primary" @click="submitForm">确 定</el-button>
      </div>
    </template>
  </DrawerDialog>
</template>
<style lang="scss" scoped>
:deep(.el-upload) {
  width: 100%;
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
</style>
