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
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="检查名称" prop="checkName">
                  <el-input disabled v-model="formData.checkName" placeholder="请输入" maxlength="50" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="检查项目" prop="inspectionItems">
                  <el-input disabled v-model="formData.inspectionItems" placeholder="请输入" maxlength="50" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="检查标段号" prop="checkOrgIds">
                  <el-input disabled v-model="formData.checkOrgIds" placeholder="请输入" maxlength="50" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="单位名称">
                  <el-input disabled v-model="formData.unitName" placeholder="请输入" maxlength="50" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="问题描述" prop="problemDescription" class="problemDescription-content">
              <span class="text-[#3F97F8] position-absolute bottom-98% right-0 z-10" @click="handleShowImageDialog"> 问题照片示例 </span>
              <el-autocomplete
                popper-class="problemDescription-autocomplete"
                v-model="formData.problemDescription"
                :fetch-suggestions="querySearch"
                @select="handleProblemDescriptionSelect"
                type="textarea"
                maxlength="10000"
                show-word-limit
                :autosize="{ minRows: 3 }"
                class="inline-input w-full"
                placeholder="请输入，边输入边查询">
                <template #default="{ item }">
                  <el-tooltip :content="item.value" placement="top">
                    <span>{{ item.value.length > 110 ? item.value.slice(0, 110) + '...' : item.value }}</span>
                  </el-tooltip>
                </template>
              </el-autocomplete>
            </el-form-item>
            <el-form-item label="问题依据" prop="problemBasis" class="acceptance-content">
              <template #label>
                <div class="flex justify-between !w-full">
                  <span>问题依据</span>
                  <span class="text-[#7F69FF]" @click="handleConversationFoundation"> AI 提示 </span>
                </div>
              </template>

              <el-input
                v-model="formData.problemBasis"
                type="textarea"
                maxlength="10000"
                show-word-limit
                :autosize="{ minRows: 3 }"
                placeholder="请输入问题依据" />
            </el-form-item>

            <el-row :gutter="20">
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
                    style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item prop="inspectorsName" class="icon_label">
                  <template #label>
                    <span>检查人员</span>
                  </template>
                  <el-input clearable v-model="formData.inspectorsName" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item prop="problemPhotosId">
              <template #label
                >问题照片
                <span class="color-[#999999] text-[12px]">仅支持上传.png.jpg.jpeg文件格式</span>
              </template>
              <FileUpload
                :project-id="''"
                :customModule="''"
                :org-id="''"
                :upload-type="'picture'"
                v-model="formData.problemPhotosId"
                :limit="10"
                :file-type="['png', 'jpeg', 'jpg']" />
            </el-form-item>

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
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';

import dayjs from 'dayjs';
import { getFileUrlServiceDetail, updateExternalQuestion } from '@/data/tripartiteinspection/index';
import { Picture } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { defile } from '@/utils/jsencrypt';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
// import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { dangerListList } from '@/data/ITOperationManagement/ListOfHiddenDangers';
import { commonProblemsDetail, commonProblemsSelectOptions } from '@/data/CommonProblems/commonProblems';
import { conversationFoundation } from '@/api/chat';
import { ensureSaveToken } from '@/utils/chat/auth';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';

const { userIdentity } = storeToRefs(useUserStore());
// const { orgId, projectId } = userIdentity.value;
// const projectId = ref(userProjectId || ''); // 行业专家 projectId会为空

const drawerVisible = ref(false);
const formRef = ref(null);
const model = ref('add');
const title = ref('新增问题');
const questionPhotosExample = ref([]);
const formData = reactive({
  checkName: '',
  inspectorsName: '',
  inspectionItems: '',
  checkOrgIds: '',
  problemDescription: '',
  problemBasis: '',
  inspectionDate: '',
  problemPhotosId: [],
  unitName: '',
});

// 获取问题描述对应的图片
const getQuestionDescription = async (id) => {
  const res = await commonProblemsDetail(id);
  if (res.code === 200) {
    questionPhotosExample.value = res.data.files || [];
  }
};
// 问题描述 边输入边查询 TODO 待调整
const querySearch = async (queryString, cb) => {
  // 新增问题库 下拉查询
  const res = await commonProblemsSelectOptions({
    keyWords: queryString,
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

// AI 提示 - 获取 问题依据
const handleConversationFoundation = async () => {
  if (!formData.problemDescription) {
    ElMessage.error('请先输入问题描述');
    return;
  }

  if (formData.problemBasis) {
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
    console.log(`handleConversationFoundation ===>`, res);
  } catch (error) {
    console.error(error);
  } finally {
    loading.close();
  }
};

const rules = computed(() => ({
  checkName: [{ required: true, message: '请输入检查名称', trigger: 'change' }],
  inspectorsName: [{ required: true, message: '请输入检查人员', trigger: 'change' }],
  inspectionItems: [{ required: true, message: '请选择检查项目', trigger: 'change' }],
  checkOrgIds: [{ required: true, message: '请选择检查标段号', trigger: 'change' }],
  problemDescription: [{ required: true, message: '请选择问题描述', trigger: 'change' }],
  inspectionDate: [{ required: true, message: '请选择检查时间', trigger: 'change' }],
}));

const getQuestionDetail = async (id) => {
  loading.value = true;
  try {
    const res = await getFileUrlServiceDetail(id);
    if (res.code === 200) {
      // Object.assign(formData, {
      //   ...res.data,
      // });
      // delete formData.typeFinally;
      formData.unitName = res.data.unitName;
      formData.checkOrgIds = res.data.checkOrgIds;
      formData.inspectionItems = res.data.inspectionItems;
      formData.problemDescription = res.data.problemDescription;
      formData.problemBasis = res.data.problemBasis;
      formData.inspectionDate = res.data.inspectionDate ? dayjs(res.data.inspectionDate).format('YYYY-MM-DD') : '';
      formData.questionsDatabaseId = res.data.questionsDatabaseId;
      formData.checkName = res.data.checkName;
      formData.id = res.data.id;
      if (res.data.sysFiles) {
        formData.problemPhotosId = res.data.sysFiles.map((item) => {
          return {
            id: item.id,
            filePath: item.filePath,
            fileUrl: item.fileUrl,
            fileName: item.fileName,
          };
        });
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

// 是否编辑
const open = async (type, row) => {
  resetForm();
  model.value = type;

  title.value = type === 'add' ? '新增问题' : '编辑问题';

  drawerVisible.value = true;
  if (type === 'edit') {
    await getQuestionDetail(row.id);
  } else {
    // formData.inspectorsName = userName;
    // formData.inspectorsIdentity = userIdentity.value.id;
    formRef.value?.resetFields();
  }
};

const loading = ref(false);
const imageDialogVisible = ref(false);
const emits = defineEmits(['saveSuccess']);

const submitForm = (needClose) => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        const params = JSON.parse(JSON.stringify(formData));
        // 编辑时要将返回详情数据的orgId保留提交
        // params.problemPhotosId = formData.problemPhotosId.map((item) => item.id).join(','); // 问题图片id列表
        if (formData.problemPhotosId && formData.problemPhotosId.length) {
          params.problemPhotosId = formData.problemPhotosId.map((item) => item.id).join(','); // 问题图片id列表
        } else {
          params.problemPhotosId = '';
        }
        const res = await updateExternalQuestion(params);
        if (res.code === 200) {
          if (needClose) {
            ElMessage.success('保存成功');
            // 保存 直接关闭抽屉
            drawerVisible.value = false;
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

// 禁用今天之后的日期
const disabledFutureDates = (date) => {
  return date > new Date();
};

const initData = () => {
  getDispartList();
};
onMounted(() => {
  formData.inspectorsName = userIdentity.value.name;
  initData();
});

// 新增：重置表单的方法
const resetForm = () => {
  questionPhotosExample.value = [];
};
defineExpose({
  open,
});

watch(
  () => formData,
  (newValue) => {
    for (const key in newValue) {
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
.question-photos-example-btn {
  position: absolute;
  right: 0;
  bottom: -24px;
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
.acceptance-content :deep(.el-form-item__label) {
  width: 100%;
}
.problemDescription-content :deep(.el-form-item__label) {
  /* width: 100%; */
  position: relative;
}
</style>
