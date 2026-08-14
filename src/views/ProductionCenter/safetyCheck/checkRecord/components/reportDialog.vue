<template>
  <div class="">
    <!-- 检查通报 -->
    <DefaultDialog :title="dialogTitle" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <el-scrollbar height="500px" v-loading="loading">
        <div style="padding-bottom: 30px; overflow-x: hidden">
          <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="关联检查记录" prop="recordId">
                  <el-select disabled filter v-model="formInfo.recordId" placeholder="请选择" clearable>
                    <el-option v-for="item in recordOpts" :key="item.id" :label="item.notificationName" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="选择模板" prop="templateId">
                  <el-select @change="handleTemplateChange" filter v-model="formInfo.templateId" placeholder="请选择" clearable>
                    <el-option v-for="item in templateOpts" :key="item.id" :label="item.templateName" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="通报文件名称" prop="circularDocumentName">
                  <el-input v-model="formInfo.circularDocumentName" maxlength="50" clearable show-word-limit placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="检查标段" prop="checkOrgCodes">
                  <el-input maxlength="50" show-word-limit disabled v-model="formInfo.checkOrgCodes" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <!-- <el-col :span="24">
                <el-form-item label="检查标段" prop="checkOrgCodes">
                  <el-input maxlength="50" show-word-limit disabled v-model="formInfo.checkOrgCodes" placeholder="请输入" />
                </el-form-item>
              </el-col> -->
              <el-col :span="24">
                <el-form-item label="通报内容">
                  <el-input
                    :autosize="{ minRows: 5, maxRows: 20 }"
                    maxlength="800"
                    show-word-limit
                    type="textarea"
                    v-model="formInfo.notificationContent"
                    placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="通报文件" prop="circularDocumentName">
                  <div class="actionBox" style="color: #409eff; cursor: pointer" @click="createFile">开始生成文件</div>
                  <div class="w-full h-full" v-loading="fileLoading">
                    <li
                      v-if="formInfo?.file?.id"
                      :style="{ backgroundColor: '#fafbfb' }"
                      class="el-upload-list__item ele-upload-list__item-content items-center w-full flex gap-x-24px overflow-hidden h-[7vh] mt-3">
                      <el-link underline="never" class="flex-1 justify-start customLink overflow-hidden">
                        <span class="el-icon-document fileName flex-1">
                          <div>
                            <img class="w-25px h-auto" :src="docIcon" alt="" />
                          </div>
                          <div>{{ formInfo.circularDocumentName }}</div>
                        </span>
                      </el-link>
                      <div class="ele-upload-list__item-content-action">
                        <el-link underline="never" @click="handlePreview(formInfo?.file?.filePath || '')" type="primary">预览</el-link>
                        <el-link underline="never" @click="deleteFile" type="danger">删除</el-link>
                      </div>
                    </li>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-scrollbar>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <!-- <el-button :disabled="submitLoading" type="primary" @click="submitForm(0)">保存</el-button> -->
          <el-button :disabled="submitLoading" type="primary" @click="submitForm(0)">立即下发</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { checkNoticeQuetyPage, updateCircular } from '@/data/safetyCheck/index';
import { ref, inject } from 'vue';
import { ElMessage } from 'element-plus';
// import SvgIcon from '@/components/base/SvgIcon.vue';
import docIcon from '@/assets/icons/docIcon.svg?url';
import { handlePreview } from '@/utils/file';
import { getTemplateConfigService, getTemplateFieldService, getTemplateDataService } from '@/data/templateManageMent/templateManagement';
import { useRoute } from 'vue-router';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { exportTemplate, convertEmptyToEmptyString } from '@/components/biz/OnlyOfficeEditor/exportDoc';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { uploadFileService } from '@/data/ManMachineManage/deviceManage';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const route = useRoute();
// const props = defineProps({
//   // 对应模块导出code-具体见导出表
//   configCode: {
//     type: String,
//     default: '',
//   },
// });
const currentId = ref(null);
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
let formInfo = ref({
  files: [],
  file: {},
  circularDocumentName: '',
  notificationContent: '',
});
const rules = {
  recordId: [
    {
      required: true,
      message: '请选择关联记录',
      trigger: 'change',
    },
  ],
  templateId: [
    {
      required: true,
      message: '请选择模板',
      trigger: 'change',
    },
  ],
  circularDocumentName: [
    {
      required: true,
      message: '请输入通报文件名称',
      trigger: 'blur',
    },
  ],
};
const configCode = ref();
const titleMap = {
  add: '新增通报',
  detail: '详情',
  edit: '编辑通报',
};
const fileList = ref([]);
// 当前标段信息
let sectionInfo = {};
const dialogType = ref('');
function showDialog(row, type) {
  dialogVisible.value = true;
  currentId.value = row.id;
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  if (row?.inspectionNotificationId) {
    getRecordOpts(row.inspectionNotificationId);
    formInfo.value.recordId = row.inspectionNotificationId;
  }
  sectionInfo = getCurOrgAndProjectId(2);
  getTemplateOpts();
  // getTemplateExportList();
}

//获取模板opts
let configInfo = {};
const templateOpts = ref([]);

const handleTemplateChange = (val) => {
  if (val) {
    const selectedGroup = templateOpts.value.find((item) => item.id === val);
    formInfo.value.circularDocumentName = selectedGroup.templateName;
    configCode.value = selectedGroup.configCode;
  }
};

function getTemplateOpts() {
  if (!route?.meta?.menuId) {
    return;
  }
  getTemplateFieldService({ menuId: route?.meta?.menuId }).then((res) => {
    let data = res.data || [];
    if (data.length == 1) {
      // 只有一个或直接挂在菜单下
      configInfo = data[0] || {};
      let configId = data[0]?.id;
      getTemplateList(configId);
    } else {
      // 菜单下多个tab
      configInfo = data.find((item) => item.code == 'INSPECTION_RECORD') || {};
      getTemplateList(configInfo?.id);
    }
  });
}

// 获取模板列表
function getTemplateList(configId) {
  if (sectionInfo?.orgId && configId) {
    getTemplateConfigService({ orgIds: [sectionInfo?.orgId], configId, menuId: route?.meta?.menuId }).then((res) => {
      // 启用已发布的模板
      templateOpts.value = (res.data || []).filter((item) => item.status == 'PUSHED');
    });
  }
}
// 关联记录opts
const recordOpts = ref([]);

function getRecordOpts(val) {
  wrapLoading(async () => {
    checkNoticeQuetyPage({ orgIds: orgList.value.map((item) => item.id) }).then((res) => {
      let rowsData = res.rows;
      // 兼容接口返回为 res.data.rows 的情况
      if (res.data && res.data.rows) {
        rowsData = res.data.rows;
      }
      if (rowsData && rowsData?.length > 0) {
        const data = rowsData.filter((item) => item.checkStatus === 'COMPLETED');
        recordOpts.value = data;
        const selectedNotification = recordOpts.value.find((item) => item.id === val);
        if (selectedNotification) {
          formInfo.value.checkOrgCodes = selectedNotification.checkOrgCodes;
        }
      }
    });
  });
}
// 生成文件
let templateObj = {};
function createFile() {
  if (!formInfo.value?.templateId) {
    ElMessage.warning('请先选择一个模板!');
    return;
  }
  submitLoading.value = true;
  getTemplateDataService({ id: currentId.value, configCodes: [configInfo.code] })
    .then((res) => {
      let templateData = convertEmptyToEmptyString(res?.data[0] || {});
      templateObj = templateOpts.value.find((item) => item.id == formInfo.value.templateId);
      let modelUrl = templateObj?.files[0]?.filePath;
      exportTemplate(modelUrl, templateData, templateObj?.templateName || '导出', exportCallBack, false);
    })
    .catch(() => {
      submitLoading.value = false;
    });
}
const fileLoading = ref(false);
let uploadModule = ref(String(route.name || '').toUpperCase());
// 导出回调
async function exportCallBack(blob, error) {
  fileLoading.value = true;
  if (blob) {
    const file = new File([blob], (formInfo.value.circularDocumentName || '文件') + '.docx', {
      type: blob.ty,
      lastModified: Date.now(),
    });
    const formData = new FormData();
    formData.append('file', file);
    formData.append('storageType', 2);
    formData.append('module', uploadModule.value);
    formData.append('orgId', sectionInfo?.orgId || '0000000');
    formData.append('projectId', sectionInfo?.projectId || '0000000');
    const res2 = await uploadFileService(formData);
    const fileInfo = res2.data;
    // 将文件信息加入 fileList
    fileList.value = fileInfo;
    formInfo.value.file = fileInfo;
    // const fileNameWithoutExt = file.name.split('.').slice(0, -1).join('.');
    // formInfo.value.fileName = fileNameWithoutExt;
    submitLoading.value = false;
    ElMessage.success('已生成文件');
    fileLoading.value = false;
  } else {
    ElMessage.error('生成文档失败:', error);
  }
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { files: [], fileName: '', file: {}, notificationContent: '' };
  currentId.value = null;
  recordOpts.value = [];
  templateOpts.value = [];
  fileList.value = [];
}

const deleteFile = () => {
  formInfo.value.file = {};
};

const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');

function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = {
        fileIds: [formInfo.value.file.id],
        id: currentId.value,
        notificationContent: formInfo.value.notificationContent,
        circularDocumentName: formInfo.value.circularDocumentName,
      };
      wrapLoading(async () => {
        const { data } = await updateCircular(params);
        if (data.code === 200) {
          dialogVisible.value = false;
          ElMessage.success('操作成功!');
          emit('refreshData');
        }
      });
      submitLoading.value = true;
    }
  });
}
// function createParams() {
//   let { orgId, projectId } = sectionInfo;
//   let params = { ...formInfo.value, orgId: formInfo.value.orgId || orgId, projectId: formInfo.value.projectId || projectId };
//   params.fileIds = formInfo.value.files.map((item) => item.id);
//   return params;
// }
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
:deep(.hide .el-upload--picture-card) {
  display: none;
}

:deep(.myHidden) {
  .el-upload--picture-card {
    display: none;
  }
}
.actionBox {
  position: absolute;
  right: 10px;
  top: -30px;
}
.fileName {
  margin: 0 0 0 10px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: flex;
  gap: 5px;
  align-items: center;
  flex: 1;
}

.button {
  display: flex;
  align-items: center;
}

.upload-file-uploader {
  margin-bottom: 5px;
}

.upload-file-list .el-upload-list__item {
  // border: 1px solid #e4e7ed;
  background-color: #fafbfb;
  line-height: 2;
  margin-bottom: 10px;
  padding: 10px 2px;
  position: relative;
  display: flex;
  border-radius: 6px;
}

.upload-file-list .ele-upload-list__item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: inherit;
}

.ele-upload-list__item-content-action .el-link {
  margin-left: 10px;
  margin-right: 10px;
  flex-shrink: 0;
}

.acceptTypeTips {
  color: #999999;
  font-size: 13px;
  font-weight: 400;
  margin-left: 10px;
}
:deep(.customLink) {
  .el-link__inner {
    width: 100%;
  }
}
</style>
