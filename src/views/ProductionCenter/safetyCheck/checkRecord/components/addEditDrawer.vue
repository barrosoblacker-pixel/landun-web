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
            <!-- <h2 class="section-title">问题信息登记</h2> -->
            <div class="form-section">
              <el-form-item label="通知名称" prop="checkName">
                <el-input
                  clearable
                  :maxlength="50"
                  v-model="formData.noticeName"
                  placeholder="例：关于组织节前重大事故隐患专项检查通知"
                  :disabled="isEditDisable" />
              </el-form-item>
              <el-form-item label="检查名称" prop="checkName">
                <el-input clearable :maxlength="50" v-model="formData.checkName" placeholder="例：重大事故隐患专项检查" :disabled="isEditDisable" />
              </el-form-item>
            </div>
            <div class="form-section">
              <el-form-item label="检查日期" prop="deadlineRectification">
                <el-date-picker
                  clearable
                  v-model="formData.deadlineRectification"
                  type="datarange"
                  startPlaceholder="开始时间"
                  endPlaceholder="结束时间"
                  :disabled="formData.rectificationType === '0'"
                  format="YYYY/MM/DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%" />
              </el-form-item>
            </div>
            <div class="form-section">
              <el-form-item label="检查标段" prop="inspectionItemsId">
                <el-select
                  clearable
                  v-model="formData.inspectionItemsId"
                  @change="inspectionItemsIdHandleChange"
                  :disabled="isEditDisable"
                  placeholder="请选择"
                  style="width: 100%">
                  <el-option v-for="item in projectList" :key="item.id" :label="item.name" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <el-form-item label="检查内容" prop="problemBasis">
              <el-input
                v-model="formData.problemBasis"
                type="textarea"
                :maxlength="800"
                :autosize="{ minRows: 3 }"
                :disabled="isEditDisable"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item label="检查依据" prop="problemBasis">
              <el-input
                v-model="formData.problemBasis"
                type="textarea"
                :maxlength="800"
                :autosize="{ minRows: 3 }"
                :disabled="isEditDisable"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item label="检查重点" prop="problemBasis">
              <el-input
                v-model="formData.problemBasis"
                type="textarea"
                :maxlength="800"
                :autosize="{ minRows: 3 }"
                :disabled="isEditDisable"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item label="检查要求" prop="problemBasis">
              <el-input
                v-model="formData.problemBasis"
                type="textarea"
                :maxlength="800"
                :autosize="{ minRows: 3 }"
                :disabled="isEditDisable"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item prop="problemPhotosIds">
              <FileUpload
                class="w-full"
                :customModule="''"
                :labelRequired="true"
                :limit="10"
                :showLabel="true"
                :formLabel="'附件'"
                :show-tips="true"
                :file-type="['pdf']"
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
                      <div style="color: #1892ff">点击上传文件</div>
                    </div>
                  </div>
                </template>
              </FileUpload>
            </el-form-item>
            <div class="drawer-footer">
              <el-button @click="drawerVisible = false">取消</el-button>
              <el-button type="primary" @click="submitForm()">保存</el-button>
            </div>
          </el-form>
        </div>
      </div>
    </DrawerDialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { addQuestion, editQuestion, getQuestionListDetail } from '@/data/checkQuestion/checkQuestion';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';

const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId: userProjectId } = userIdentity.value;
const projectId = ref(userProjectId || ''); // 行业专家 projectId会为空
const { projectList } = storeToRefs(useSectionStore());
const drawerVisible = ref(false);
const formRef = ref(null);
const model = ref('add');
const title = ref('新增问题');
const formData = reactive({
  checkName: '', // 检查名称
});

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
// const rules = reactive({
//   rectificationMethod: [{ required: true, message: '请选择责任部门/班组', trigger: 'change' }],
//   'rectification.rectificationPersonnelIdentity': [{ validator: validatePerson, trigger: 'change' }],
// });
const rules = reactive({});

// 检查项目change事件
const inspectionItemsIdHandleChange = (value) => {
  if (!value) {
    formData.inspectionItems = '';
  } else {
    formData.inspectionItems = projectList.value.find((item) => item.id === value)?.name;
  }
  formData.checkOrgIds = '';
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
      if (res.data.teamId) {
        formData.rectificationTeamName.teamId = res.data.teamId;
      }
      formData.rectificationTeam = res.data.teamId;
      formData.rectification.rectificationPersonnelIdentity = res.data.rectificationPersonnelIdentity;
      console.log(formData, 'formData');
    }
  } catch (error) {
    console.log(error, '获取问题详情失败');
  } finally {
    loading.value = false;
  }
};
const isEdit = ref(false);
const open = async (type, row) => {
  resetForm();
  model.value = type;
  isEdit.value = row?.inspectorsStats ? false : true;
  title.value = type === 'add' ? '新增问题' : '编辑问题';
  drawerVisible.value = true;
  if (type === 'edit') {
    await getQuestionDetail(row.id);
  } else {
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
const emits = defineEmits(['saveSuccess']);
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        // 保存 和 保存并继续 都传 SAVE
        const params = { ...formData, type: 'SAVE' };

        if (model.value === 'edit') {
          params.buttonType = 'PROBLEM_BASE';
        }
        const res = model.value === 'add' ? await addQuestion(params) : await editQuestion(params);
        if (res.code === 200) {
          ElMessage.success('保存成功');
          // 保存 直接关闭抽屉
          drawerVisible.value = false;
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
// 新增：重置表单的方法
const resetForm = () => {
  Object.assign(formData, {
    checkName: '',
  });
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

.form-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  position: relative;
}

.drawer-footer {
  margin-top: 30px;
  text-align: center;
}

.el-form-item {
  margin-bottom: 20px;
}
:deep(.el-upload) {
  width: 100%;
}
</style>
