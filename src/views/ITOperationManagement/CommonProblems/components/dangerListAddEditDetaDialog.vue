<template>
  <DefaultDialog :lock-scroll="false" :title="titleText" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
    <div v-loading="loading">
      <div v-if="titleText == '详情'" class="content-box">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4">
            <span class="font-bold">作业活动/工艺类型：</span>
            {{ detaInfo.questionCategoryName }}
          </el-col>
          <el-col :span="12" class="mb-4">
            <span class="font-bold">危险有害因素：</span>
            {{ detaInfo.questionTypeName }}
          </el-col>
          <el-col :span="24" class="mb-4">
            <span class="font-bold">可能导致的事故类型：</span>
            {{ detaInfo.typeFinallyName }}
          </el-col>
          <el-col :span="24" class="mb-4"> <span class="font-bold">问题描述：</span>{{ detaInfo.dangerDescription }} </el-col>
          <el-col :span="24" class="mb-4"> <span class="font-bold">标准规范依据：</span>{{ detaInfo.accordingTo }} </el-col>
          <el-col :span="24" class="mb-4"> <span class="font-bold">法律法规依据：</span>{{ detaInfo.regulatoryBasis }} </el-col>
          <el-col :span="24" class="mb-4"> <span class="font-bold">重大事故隐患依据：</span>{{ detaInfo.basisMajorAccidentHazards }} </el-col>
          <el-col :span="24" class="mb-4" v-if="detaInfo.files?.length > 0">
            <span class="font-bold">照片：</span>
            <FileUpload
              :uploadType="'picture'"
              v-model="detaInfo.files"
              :limit="detaInfo.files?.length"
              :disabled="true"
              class="w-full"
              :fileType="['jpg', 'png', 'jpeg']" />
          </el-col>
        </el-row>
      </div>
      <el-form v-else ref="dangersFormRef" :model="formInfo" :rules="rules" label-position="top" class="content-box">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="作业活动/工艺类型" prop="selectedCategoryId">
              <el-select style="width: 100%" v-model="formInfo.selectedCategoryId">
                <el-option v-for="item in treeSelect" :key="item.id" :label="item.managementTypeName" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="危险有害因素" prop="questionType">
              <el-select style="width: 100%" v-model="formInfo.questionType" multiple clearable>
                <el-option v-for="item in hazardousHarmfulFactorsSelect" :key="item.id" :label="item.managementTypeName" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="可能导致的事故类型">
              <el-select style="width: 100%" v-model="formInfo.typeFinally" multiple clearable>
                <el-option v-for="item in accidentSelect" :key="item.id" :label="item.managementTypeName" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="问题描述" prop="dangerDescription">
              <el-input :rows="2" type="textarea" maxlength="800" show-word-limit v-model="formInfo.dangerDescription" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="标准规范依据" prop="accordingTo">
              <el-input :rows="2" type="textarea" maxlength="800" show-word-limit v-model="formInfo.accordingTo" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="法律法规依据" prop="regulatoryBasis">
              <el-input :rows="2" type="textarea" maxlength="800" show-word-limit v-model="formInfo.regulatoryBasis" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="重大事故隐患依据" prop="basisMajorAccidentHazards">
              <el-input :rows="2" type="textarea" maxlength="800" show-word-limit v-model="formInfo.basisMajorAccidentHazards" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="照片" tip="支持上传jpg、jpeg、png文件格式">
              <FileUpload :uploadType="'picture'" v-model="formInfo.files" :limit="5" class="w-full" :fileType="['jpg', 'png', 'jpeg']" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="titleText != '详情'">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm" :disabled="loading">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { commonProblemsAdd, commonProblemsUpdate, commonProblemsDetail } from '@/data/CommonProblems/commonProblems';

import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const emit = defineEmits(['update']);
const props = defineProps({
  treeSelect: {
    type: Array,
    default: () => [],
  },
  accidentSelect: {
    type: Array,
    default: () => [],
  },
  hazardousHarmfulFactorsSelect: {
    type: Array,
    default: () => [],
  },
});
const treeSelect = computed(() => {
  const data = props.treeSelect || [];
  // 确保数据是数组格式
  const result = Array.isArray(data) ? data : [];
  return result;
});
const accidentSelect = computed(() => {
  const data = props.accidentSelect || [];
  // 确保数据是数组格式
  const result = Array.isArray(data) ? data : [];
  return result;
});
const hazardousHarmfulFactorsSelect = computed(() => {
  const data = props.hazardousHarmfulFactorsSelect || [];
  // 确保数据是数组格式
  const result = Array.isArray(data) ? data : [];
  return result;
});

const loading = ref(false);
const dangersFormRef = ref(null);
const dialogVisible = ref(false);
const titleText = ref('');
const formInfo = ref({
  selectedCategoryId: '', // 问题类型 选中的id 回显用
  // selectedCategoryIds: [], // 问题类型 选中的id 数组
  files: [], // 上传的照片

  id: null,
  questionCategory: '', // 问题类别（问题类型 一级id）
  questionType: [], // 问题类型（问题类型 二级id） //改为了危险有害因素
  typeFinally: [], // 最后一级（问题类型 三级id） //改为了可能导致的事故类型
  dangerDescription: '', // 问题描述
  accordingTo: '', // 标准规范依据
  regulatoryBasis: '', // 法律法规依据
  basisMajorAccidentHazards: '', // 重大事故隐患依据
  filesId: '', // 附件主键id
});
const detaInfo = ref({});
const rules = {
  // selectedCategoryId: [{ required: true, message: '请选择问题类型', trigger: 'change' }],
  // questionType: [{ required: true, message: '请选择危险有害因素', trigger: 'change' }],
  dangerDescription: [{ required: true, message: '请输入', trigger: 'blur' }],
};

// 处理问题类型选择变化
// const handleCategoryChange = (value) => {
//   if (!value) {
//     formInfo.value.selectedCategoryId = '';
//     formInfo.value.selectedCategoryIds = [];
//     return;
//   }
//   // 查找选中的节点及其所有上级节点
//   const findNodePath = (nodes, targetId, path = []) => {
//     for (const node of nodes) {
//       if (node.id === targetId) {
//         return [...path, node];
//       }
//       if (node.children && node.children.length > 0) {
//         const result = findNodePath(node.children, targetId, [...path, node]);
//         if (result) return result;
//       }
//     }
//     return null;
//   };

//   const nodePath = findNodePath(treeSelect.value, value);
//   if (nodePath) {
//     // 选择的id 和 id数组
//     formInfo.value.selectedCategoryId = value;
//     formInfo.value.selectedCategoryIds = nodePath.map((node) => node.id);
//   }
// };

const showDialog = async (type, id) => {
  if (type == 'add') {
    titleText.value = '新增';
  } else if (type == 'edit') {
    titleText.value = '编辑';
  } else {
    titleText.value = '详情';
  }

  resetForm();

  if (type == 'edit' || type == 'deta') {
    loading.value = true;
    commonProblemsDetail(id)
      .then((res) => {
        if (type == 'edit') {
          formInfo.value = {
            id: id,
            selectedCategoryId: res.data.questionCategory,
            questionType: res.data.questionType,
            typeFinally: res.data.typeFinally,
            dangerDescription: res.data.dangerDescription,
            accordingTo: res.data.accordingTo,
            regulatoryBasis: res.data.regulatoryBasis,
            basisMajorAccidentHazards: res.data.basisMajorAccidentHazards,
            filesId: res.data.files ? res.data.files.map((item) => item.id) : [],
            // 三级id typeFinally 可能没有
            // selectedCategoryId: !res.data.typeFinally ? res.data.questionType : res.data.typeFinally,
            // selectedCategoryIds: !res.data.typeFinally
            //   ? [res.data.questionCategory, res.data.questionType, res.data.typeFinally]
            //   : [res.data.questionCategory, res.data.typeFinally],
            files: res.data.files ? res.data.files : [],
          };
        } else {
          detaInfo.value = res.data;
        }
      })
      .finally(() => {
        loading.value = false;
      });
  }

  dialogVisible.value = true;
};
const dialogClosed = () => {
  dialogVisible.value = false;
};
const resetForm = () => {
  formInfo.value = {
    selectedCategoryId: '',
    // selectedCategoryIds: [],
    files: [],

    questionCategory: '',
    questionType: '',
    typeFinally: '',
    dangerDescription: '',
    accordingTo: '',
    regulatoryBasis: '',
    basisMajorAccidentHazards: '',
    filesId: '',
  };
  dangersFormRef.value?.resetFields();
};
const submitForm = () => {
  dangersFormRef.value?.validate((valid) => {
    if (valid) {
      const params = {
        ...formInfo.value,
        questionCategory: formInfo.value.selectedCategoryId,
        questionType: formInfo.value.questionType, // 至少会选到二级
        typeFinally: formInfo.value.typeFinally, // 可能没有三级
        filesId: formInfo.value.files.map((item) => item.id),
      };
      delete params.files;
      // delete params.selectedCategoryIds;
      delete params.selectedCategoryId;
      if (titleText.value == '编辑') {
        commonProblemsUpdate(params)
          .then(() => {
            ElMessage.success('修改成功');
            dialogClosed();
            emit('update');
          })
          .finally(() => {
            loading.value = false;
          });
      } else {
        loading.value = true;
        commonProblemsAdd(params)
          .then(() => {
            ElMessage.success('新增成功');
            dialogClosed();
            emit('update');
          })
          .finally(() => {
            loading.value = false;
          });
      }
    }
  });
};
defineExpose({
  showDialog,
});
</script>

<style lang="scss" scoped>
.content-box {
  max-height: 600px;
  overflow-y: auto;
  overflow-x: hidden;
}
</style>
