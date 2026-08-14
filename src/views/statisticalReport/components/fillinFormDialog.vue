<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="titleMap[dialogType]"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="600px"
    @close="dialogClosed">
    <el-scrollbar height="400px">
      <el-form v-loading="submitLoading" class="w-94%" label-position="top" ref="fillinFormRef" :model="formInfo">
        <el-row :gutter="20">
          <template v-for="(item, index) in fieldsFrom" :key="item.fieldId">
            <!-- 单行文本 -->
            <el-col :span="12" class="mb-4" v-if="item.fieldType === 'TEXT'">
              <template #default>
                <el-form-item
                  :label="item.fieldName"
                  :prop="`fieldList[${index}].fieldData`"
                  :rules="[{ required: item.required, message: item.hint }]">
                  <el-input
                    :disabled="dialogType === 'detail'"
                    v-model="formInfo.fieldList[index].fieldData"
                    maxlength="50"
                    :placeholder="item.hint" />
                </el-form-item>
              </template>
            </el-col>
            <!-- 多行文本 -->
            <el-col :span="24" class="mb-4" v-else-if="item.fieldType === 'TEXTAREA'">
              <template #default>
                <el-form-item
                  :label="item.fieldName"
                  :prop="`fieldList[${index}].fieldData`"
                  :rules="[{ required: item.required, message: item.hint }]">
                  <el-input
                    :disabled="dialogType === 'detail'"
                    v-model="formInfo.fieldList[index].fieldData"
                    :placeholder="item.hint"
                    type="textarea"
                    maxlength="10000"
                    show-word-limit />
                </el-form-item>
              </template>
            </el-col>
            <!-- 金额 数字 -->
            <el-col :span="12" class="mb-4" v-else-if="item.fieldType === 'AMOUNT' || item.fieldType === 'NUMBER'">
              <template #default>
                <el-form-item
                  :label="item.fieldName"
                  :prop="`fieldList[${index}].fieldData`"
                  :rules="[
                    { required: item.required, message: item.hint, trigger: 'blur' },
                    { pattern: /^\d+(\.\d{1,2})?$/, message: '小数点超出限制，请保持在2位以内', trigger: 'blur' },
                  ]">
                  <el-input :disabled="dialogType === 'detail'" v-model="formInfo.fieldList[index].fieldData" :placeholder="item.hint" clearable />
                </el-form-item>
              </template>
            </el-col>
            <!-- 日期 -->
            <el-col :span="12" class="mb-4" v-else-if="item.fieldType === 'DATE'">
              <template #default>
                <el-form-item
                  :label="item.fieldName"
                  :prop="`fieldList[${index}].fieldData`"
                  :rules="[{ required: item.required, message: item.hint }]">
                  <el-date-picker
                    :disabled="dialogType === 'detail'"
                    class="!w-full"
                    v-model="formInfo.fieldList[index].fieldData"
                    type="date"
                    value-format="YYYY-MM-DD"
                    :placeholder="item.hint" />
                </el-form-item>
              </template>
            </el-col>
            <!-- 下拉选择 多选 + 单选 -->
            <el-col :span="12" class="mb-4" v-else-if="item.fieldType === 'SELECT' || item.fieldType === 'SELECT_CHOICE'">
              <template #default>
                <el-form-item
                  :label="item.fieldName"
                  :prop="`fieldList[${index}].fieldData`"
                  :rules="[{ required: item.required, message: item.hint }]">
                  <el-select
                    v-model="formInfo.fieldList[index].fieldData"
                    :disabled="dialogType === 'detail'"
                    :placeholder="item.hint"
                    :multiple="item.fieldType === 'SELECT'"
                    clearable>
                    <el-option v-for="option in item.selectsConfig" :key="option.value" :label="option.name" :value="option.selectsId" />
                  </el-select>
                </el-form-item>
              </template>
            </el-col>
            <!-- 上传图片（多） -->
            <el-col :span="24" class="mb-4" v-else-if="item.fieldType === 'UPLOAD_IMAGE'">
              <template #default>
                <el-form-item
                  :label="item.fieldName"
                  :prop="`fieldList[${index}].sysFileBOList`"
                  :rules="[{ required: item.required, message: item.hint }]">
                  <FileUpload
                    :multiple="true"
                    :uploadType="'picture'"
                    :nameWidth="430"
                    :show-tips="false"
                    :limit="dialogType === 'detail' ? formInfo.fieldList[index].sysFileBOList.length : 5"
                    :file-type="['jpg', 'jpeg', 'png']"
                    v-model="formInfo.fieldList[index].sysFileBOList">
                    <template #default>
                      <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                        <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                        <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                      </div>
                    </template>
                    <template #file="{ file }">
                      <div>
                        <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
                        <span class="el-upload-list__item-actions">
                          <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                            <el-icon><zoom-in /></el-icon>
                          </span>
                          <span class="el-upload-list__item-delete" @click="handleDownload(file)">
                            <el-icon><Download /></el-icon>
                          </span>
                          <span class="el-upload-list__item-delete" v-if="dialogType !== 'detail'" @click="handleDelete(file, index)">
                            <el-icon><Delete /></el-icon>
                          </span>
                        </span>
                      </div>
                    </template>
                  </FileUpload>
                </el-form-item>
              </template>
            </el-col>
            <!-- 上传附件（多） -->
            <el-col :span="24" class="mb-4 upload-attachments" v-else-if="item.fieldType === 'UPLOAD_ATTACHMENTS'">
              <template #default>
                <el-form-item
                  class="w-full"
                  :label="item.fieldName"
                  :prop="`fieldList[${index}].sysFileBOList`"
                  :rules="[{ required: item.required, message: item.hint }]">
                  <FileUpload
                    class="w-full"
                    :customModule="''"
                    :labelRequired="false"
                    :limit="dialogType === 'detail' ? formInfo.fieldList[index].sysFileBOList.length : 5"
                    :showLabel="false"
                    :formLabel="'附件'"
                    :show-tips="false"
                    :file-type="['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr']"
                    v-model="formInfo.fieldList[index].sysFileBOList"
                    :showDownload="false"
                    :showDel="dialogType !== 'detail'"
                    :org-id="orgId"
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
              </template>
            </el-col>
          </template>
        </el-row>
      </el-form>
    </el-scrollbar>
    <template #footer>
      <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="dialogType !== 'detail'">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { srDataEntryAdd, srDataEntryUpdate, srDataEntryDetail } from '@/data/statisticalReport/fillinApi';
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
// import { UploadFilled } from '@element-plus/icons-vue';

import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { Download, UploadFilled, Delete, ZoomIn } from '@element-plus/icons-vue';
import { handlePreview } from '@/utils/file';
import { downloadFileByName } from '@/utils/utils';

import { useRoute } from 'vue-router';
import { transformFieldName, RISK_LEVEL } from './constants';

const props = defineProps({
  managerOpts: { type: Array, default: () => [] },
  workerOpts: { type: Array, default: () => [] },
  bscSpecialSchemeOpts: { type: Array, default: () => [] },
  accidentOpts: { type: Array, default: () => [] },
});

const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
const { orgId, projectId } = userIdentity.value;
const route = useRoute();
const dialogVisible = ref(false);
const dialogType = ref('');
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
const fillinFormRef = ref(null);
const formInfo = ref({});
const emits = defineEmits(['saveSuccess']);
const dialogClosed = () => {
  // 弹窗关闭时，重置表单数据
  fieldsFrom.value = [];
};
const fillInId = ref('');

// 预览
const handlePictureCardPreview = (file) => {
  handlePreview(file.filePath);
};
// 下载
const handleDownload = (file) => {
  downloadFileByName(file.url, file.fileName);
};
// 删除附件
const handleDelete = (file, index) => {
  formInfo.value.fieldList[index].sysFileBOList = formInfo.value.fieldList[index].sysFileBOList.filter((item) => item.id !== file.id);
};

// 设置筛选项 查看时直接用详情数据回显
const setSelectsConfig = (item) => {
  let selects = item?.selects || [];
  if (item.fieldName === 'MANAGEMENT_PERSONNEL') {
    // 管理人员
    selects = dialogType.value === 'detail' ? selects : props.managerOpts;
  } else if (item.fieldName === 'OPERATOR') {
    // 作业人员
    selects = dialogType.value === 'detail' ? selects : props.workerOpts;
  } else if (item.fieldName === 'ENGINEERING_PROJECT') {
    // 危大工程名称
    selects = dialogType.value === 'detail' ? selects : props.bscSpecialSchemeOpts;
  } else if (item.fieldName === 'ACCIDENT_TYPE') {
    // 事故类型
    selects = dialogType.value === 'detail' ? selects : props.accidentOpts;
  } else if (item.fieldName === 'RISK_LEVEL') {
    // 风险等级
    selects = RISK_LEVEL;
  }

  return selects;
};
// 动态表单
const fieldsFrom = ref([]);
const showDialog = (type, row) => {
  dialogType.value = type; //新增还是编辑
  submitLoading.value = true;
  // add时候id为空
  srDataEntryDetail({ configId: route.query.configId, id: type == 'add' ? '' : row.id }).then((res) => {
    if (res.code === 200) {
      submitLoading.value = false;
      fillInId.value = res.data.id || '';
      fieldsFrom.value = res.data.fieldList.map((item) => ({
        ...item,
        selectsConfig: setSelectsConfig(item),
        fieldName: transformFieldName(item.fieldName),
        fieldData: fieldData(item),
      }));
      formInfo.value.fieldList = fieldsFrom.value;
    } else {
      ElMessage.error(res.msg || '查询失败');
    }
  });

  dialogVisible.value = true;
};
// 处理selects的选中的数据
const fieldData = (item) => {
  if (item.fieldType === 'SELECT') {
    return item.selects.filter((selectsItem) => selectsItem.choose).map((selectsItem) => selectsItem.selectsId);
  } else if (item.fieldType === 'SELECT_CHOICE') {
    return item.selects.find((selectsItem) => selectsItem.choose)?.selectsId || '';
  } else {
    return item.fieldData || '';
  }
};
const submitLoading = ref(false);
// 提交表单
function submitForm() {
  fillinFormRef.value.validate((valid) => {
    if (valid) {
      // submitLoading.value = true;
      let params = {
        orgId: orgId,
        projectId: projectId,
        configId: route.query.configId,
        fieldList: formInfo.value.fieldList.map((item) => {
          const {
            fieldId,
            fieldType,
            fieldData,
            // selectsConfig,
            sysFileBOList,
          } = item; // 只提取需要的字段，避免冗余
          if (fieldType === 'SELECT') {
            // SELECT 类型：只返回 fieldId + selects 数组（不是整个对象）
            let selects = [];
            if (Array.isArray(fieldData)) {
              selects = fieldData.map((id) => ({
                fieldId,
                selectsId: id,
                // name: selectsConfig.find((config) => config.value === id).name
              }));
            }
            return {
              fieldId, // 直接复用提取的 fieldId，无需重复赋值
              selects,
            };
          } else if (fieldType === 'SELECT_CHOICE') {
            // SELECT_CHOICE 类型
            return {
              fieldId, // 直接复用提取的 fieldId，无需重复赋值
              selects: [{ fieldId, selectsId: fieldData }],
            };
          } else if (fieldType === 'UPLOAD_IMAGE' || fieldType === 'UPLOAD_ATTACHMENTS') {
            // 上传图片（多）、上传附件（多） 类型
            return {
              fieldId,
              files: sysFileBOList.map((file) => file.id) || [],
            };
          } else {
            // 非 SELECT 类型：只返回 fieldId + 处理后的 fieldData（不是整个对象）
            return {
              fieldId, // 仅保留必要的 fieldId
              fieldData: fieldData || '', // 兜底空字符串，避免 undefined
            };
          }
        }),
      };
      if (dialogType.value == 'add') {
        // 新增
        srDataEntryAdd(params).then((res) => {
          if (res.code === 200) {
            submitLoading.value = false;
            ElMessage.success(res.msg || '新增成功');
            emits('saveSuccess', res.data || {});
            dialogVisible.value = false;
          }
        });
      } else {
        // 新增
        params.id = fillInId.value;
        // 更新
        srDataEntryUpdate(params).then((res) => {
          if (res.code === 200) {
            submitLoading.value = false;
            ElMessage.success(res.msg || '更新成功');
            emits('saveSuccess', res.data || {});
            dialogVisible.value = false;
          }
        });
      }
    } else {
      ElMessage.error('请填写完整信息');
    }
  });
}
defineExpose({
  showDialog,
});
</script>

<style lang="scss" scoped>
.upload-attachments {
  :deep(.el-upload) {
    width: 100%;
  }
}
</style>
