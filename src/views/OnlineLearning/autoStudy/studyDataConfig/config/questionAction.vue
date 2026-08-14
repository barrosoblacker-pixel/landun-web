<template>
  <DrawerDialog v-model="visible" size="85%" append-to-body destroy-on-close @closed="cancel">
    <template #header>
      <div style="display: flex; justify-content: space-between">
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="visible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>

        <div></div>
      </div>
    </template>
    <el-form style="margin: 0 50px" ref="questionFormRef" :model="form" :rules="rules" label-position="top" v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="问题类型" prop="type">
            <el-select v-model="form.type" placeholder="请选择" clearable style="width: 100%">
              <el-option v-for="dict in questionType" :key="dict.value" :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="题干" prop="title">
            <el-input v-model="form.title" type="textarea" :rows="4" maxlength="800" show-word-limit placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item style="width: 100%">
            <template #label
              >照片/视频<span style="color: #999999; font-size: 13px; font-weight: 400; margin-left: 5px">(选填)</span>
              <span style="color: #999999; font-size: 13px; font-weight: 400; margin-left: 5px">支持上传.jpeg.jpg.png.mp4文件格式</span></template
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

      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="答案设定" prop="answer">
            <el-row :gutter="10" class="mb8">
              <el-col :span="1.5">
                <el-button type="primary" plain @click="handleAddAnswer">添加答案</el-button>
              </el-col>
              <el-col :span="1.5">
                <el-button type="danger" plain :disabled="!answerIds.length" @click="handleDeleteAnswer">删除</el-button>
              </el-col>
            </el-row>
            <el-table :data="answerList" @selection-change="handleSelectionAnswer" row-key="uniqueKey">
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
                  <el-checkbox v-if="form.type == 'MULTIPLE'" v-model="scope.row.correct" />
                  <el-radio-group v-if="form.type == 'SINGLE' || form.type == 'JUDGE'" v-model="scope.row.correct" @change="changeRadio(scope.row)">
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
      <el-form-item style="width: 100%">
        <template #label
          >答案解析图片<span style="color: #999999; font-size: 13px; font-weight: 400; margin-left: 5px">(选填)</span>
          <span style="color: #999999; font-size: 13px; font-weight: 400; margin-left: 5px">支持上传.jpeg.jpg.png文件格式</span></template
        >
        <FileUpload
          v-model="form.parseFiles"
          :limit="9"
          class="w-full"
          :fileSize="100"
          :file-type="['jpg', 'jpeg', 'png']"
          @on-success="handleAnalysisUploadSuccess"
          @on-delete="handleAnalysisDelete">
          <template #default>
            <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
              <el-icon color="#dce3ec" size="50" class="el-icon--upload"><UploadFilled /></el-icon>
              <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
            </div>
          </template>
        </FileUpload>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="visible = false" :disabled="loading">取 消</el-button>
        <el-button :disabled="loading" type="primary" @click="submitForm">确 定</el-button>
      </div>
    </template>
  </DrawerDialog>
</template>
<script setup>
import { addTestQuestionApi, editTestQuestionApi, detailTestQuestionApi } from '@/data/onlineLearningApi/studyDataConfigApi';
import { objectToEnum } from '@/utils/utils';
import { QUESTION_CONFIG_TYPE } from '../../constants';
import { useLoading } from '@/composables/useLoading';
import { computed, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
const { loading, wrapLoading } = useLoading();
const emits = defineEmits(['init', 'updateCase']);
const props = defineProps({
  id: {
    type: String,
    default: '',
  },
});
const rowData = ref({});
const visible = ref(false);
const actionType = ref('ADD');
const answerList = ref([]);
const questionFormRef = ref(null);
const form = ref({});
const questionType = computed(() => {
  return objectToEnum(QUESTION_CONFIG_TYPE);
});
const answerIds = ref([]);
const rules = reactive({
  title: [{ required: true, message: '题干不能为空', trigger: 'blur' }],
  type: [{ required: true, message: '问题类型不能为空', trigger: 'change' }],
  answer: [
    {
      required: true,
      trigger: 'change',

      validator(_rule, _value, callback) {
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
const handleUploadSuccess = (file) => {
  form.value.fileList = form.value.questionFile?.length ? form.value.questionFile.map((item) => item.ossId) : [];
  if (file?.id) form.value.fileList = form.value?.sysFiles?.map((item) => item.id ?? '')?.filter(Boolean);
};

// 删除上传文件事件
const handleDelete = (fileList) => {
  form.value.fileList = fileList?.map((item) => item.id ?? '')?.filter(Boolean);
};

const getUploadIds = (fileList = []) =>
  fileList.reduce((ids, item) => {
    const id = item.id ?? item.ossId;
    if (id) ids.push(String(id));
    return ids;
  }, []);

// 答案解析图片上传成功后，只把图片 id 放到 parseFileIds 传给后端。
const handleAnalysisUploadSuccess = () => {
  form.value.parseFileIds = getUploadIds(form.value.parseFiles ?? []);
};

const handleAnalysisDelete = (fileList) => {
  form.value.parseFileIds = getUploadIds(fileList);
};

// 添加答案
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
  answerList.value.push({
    uniqueKey: `temp_${Date.now()}_${answerList.value.length}_${Math.random()}`,
    number: '',
    content: '',
    correct: false,
  });
  updateAnswerNumbers();
};

// 删除答案
const handleDeleteAnswer = () => {
  answerList.value = answerList.value.filter((item) => !answerIds.value.includes(item.uniqueKey));
  updateAnswerNumbers();
};

/** 答案多选框选中数据 */
const handleSelectionAnswer = (selection) => {
  answerIds.value = selection.map((item) => item.uniqueKey);
};

// 选择正确答案
const changeRadio = (row) => {
  // 单选 判断只能选一个正确答案
  if (form.value.type == 'SINGLE' || form.value.type == 'JUDGE') {
    answerList.value.forEach((item) => {
      item.correct = false;
    });
    row.correct = true;
  }
};
//校验题目信息
function validateQuestionInfo() {
  // 单选、判断题校验
  if (form.value.type == 'SINGLE' || form.value.type == 'JUDGE') {
    const num = answerList.value.filter((item) => item.correct).length;
    if (num != 1) {
      ElMessage({
        message: '请选择一个正确答案',
        type: 'error',
      });
      return false;
    }
  }
  // 多选题校验
  else if (form.value.type == 'MULTIPLE') {
    const num = answerList.value.filter((item) => item.correct).length;
    if (num <= 1) {
      ElMessage({
        message: '请选择多个正确答案',
        type: 'error',
      });
      return false;
    }
  }
  return true;
}
// 提交题目
const submitForm = async () => {
  wrapLoading(async () => {
    questionFormRef.value?.validate((v) => {
      if (v) {
        let validRes = validateQuestionInfo();
        if (validRes) {
          form.value.answer = answerList.value;
          const params = { ...form.value, courseId: props.id };
          if (actionType.value === 'add') {
            addTestQuestionApi(params).then(() => {
              ElMessage.success('新增成功');
              emits('init');
              reset();
            });
          } else {
            editTestQuestionApi(params).then(() => {
              ElMessage.success('修改成功');
              emits('init');
              reset();
            });
          }
        }
      }
    });
  });
};
const reset = () => {
  form.value = {};
  questionFormRef.value?.clearValidate();
  answerList.value = [];
  visible.value = false;
  rowData.value = {};
};

/** 取消按钮 */
const cancel = () => {
  reset();
};

const getQuestionDetail = (row) => {
  wrapLoading(async () => {
    await detailTestQuestionApi({ id: row?.id }).then((res) => {
      form.value = res?.data || {};
      form.value.parseFileIds = form.value.parseFileIds?.length ? form.value.parseFileIds : getUploadIds(form.value.parseFiles ?? []);
      form.value.fileList = form.value.fileList?.length ? form.value.fileList : getUploadIds(form.value.sysFiles ?? []);
      answerList.value = (res?.data?.answer ?? []).map((i, index) => {
        return { ...i, uniqueKey: i.id || `temp_${Date.now()}_${index}_${Math.random()}` };
      });
    });
  });
};

defineExpose({
  open: (type, row) => {
    visible.value = true;
    actionType.value = type;
    rowData.value = row ?? {};
    if (row) {
      getQuestionDetail(row);
    }
  },
});
</script>
<style lang="scss" scoped>
:deep(.el-upload) {
  width: 100%;
}
</style>
