<template>
  <!-- 动态审批 -->
  <div>
    <DrawerDialog v-model="drawerVisible" title="动态审批" size="35%" custom-class="drawer" @close="closeDrawer" header-color>
      <template #title>
        <div>
          <span>动态审批</span>
          <span class="text-[12px] text-[#9C9C9D]"> ({{ playTypeDic.map((item) => item.label).join('、') }})</span>
        </div>
      </template>
      <el-button class="mb-4" type="primary" @click="handleAdd('add', null)" plain>文件上传</el-button>
      <el-scrollbar class="h-[90%]" v-loading="loading">
        <template v-if="pageData?.length > 0">
          <div class="text-sm mb-2 bg-[#fafbfb] rounded-md p-4" v-for="o in pageData" :key="o.id">
            <div class="flex justify-between">
              <el-row>
                <el-col :span="24">
                  <div class="pb-3">名称：{{ o.name }}</div>
                </el-col>
              </el-row>
              <el-dropdown trigger="click">
                <el-icon :size="14" @click.stop>
                  <MoreFilled class="cursor-pointer" />
                </el-icon>
                <template #dropdown>
                  <el-dropdown-menu class="flex flex-col items-center">
                    <el-dropdown-item
                      ><el-button :disabled="['PASSED', 'IN_REVIEW'].includes(o.status)" link type="primary" @click="handleAdd('edit', o)"
                        >编辑</el-button
                      ></el-dropdown-item
                    >
                    <el-dropdown-item><el-button link type="primary" @click="handleDownload(o)">下载</el-button></el-dropdown-item>
                    <el-dropdown-item>
                      <InitiateApprovalButton
                        toBody
                        link
                        type="primary"
                        :disabled="['PASSED', 'IN_REVIEW'].includes(o?.status ?? '')"
                        :modelName="ApprovalFlowModuleEnum.DYNAMIC_REVIEW"
                        :callback="() => [o.id]"
                        @submit-success="getList" />
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <RevokeApprovalButton
                        link
                        type="primary"
                        :disabled="o?.status !== 'IN_REVIEW'"
                        :modelName="ApprovalFlowModuleEnum.DYNAMIC_REVIEW"
                        :callback="() => [o.id]"
                        @submit-success="getList" />
                    </el-dropdown-item>
                    <el-dropdown-item><el-button link type="primary" @click="handleAdd('details', o)">详情</el-button></el-dropdown-item>
                    <el-dropdown-item><el-button link type="danger" @click="handleDelete(o.id)">删除</el-button></el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
            <el-row>
              <el-col :span="24">
                <div v-for="file in o.files" :key="file.id" class="flex pb-3">
                  <div class="flex grid gap-2">
                    <SvgIcon :icon="'pdf'" :size="20" />
                    <AppViewer :file-url="file.filePath ?? ''" :viewer-type="'custom'" :file-list="o.files ?? []">
                      <template #custom>
                        <el-text class="mx-1" type="primary">{{ file?.fileName }}</el-text>
                      </template>
                    </AppViewer>
                  </div>
                </div>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <div class="pb-3 text-xs" style="color: #999999">{{ `${o.createBy?.name}，${o.createTime} 上传` }}</div>
              </el-col>
            </el-row>
            <el-row class="flex">
              <DictTag class="mr-2" round :options="objectToTagsEnum(statusPlayType)" :value="String(o.playType ?? '-')" />
              <DictTag round :options="objectToTagsEnum(StatusTypeOptions)" :value="String(o.status ?? '')" />
            </el-row>
          </div>
        </template>
        <template v-else>
          <el-empty description="暂无数据" :image-size="150" />
        </template>
      </el-scrollbar>
    </DrawerDialog>
    <DefaultDialog
      :lock-scroll="false"
      v-model="dialogObj.dialogVisible"
      width="35%"
      class="min-h-120"
      destroy-on-close
      :title="dialogObj.title"
      @close="dialogClose">
      <div v-loading="addLoading">
        <el-form ref="formRef" :model="form" label-position="top" :rules="rules">
          <el-row :gutter="20">
            <el-col :span="24">
              <template v-if="isEdit">
                <el-form-item label="名称" prop="name">
                  <el-input maxlength="50" clearable v-model="form.name" placeholder="请输入" />
                </el-form-item>
              </template>
              <template v-else>
                <div class="pb-3">名称：{{ form.name }}</div>
              </template>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <template v-if="isEdit">
                <el-form-item label="方案类别" prop="playType">
                  <el-select v-model="form.playType" placeholder="请选择" clearable>
                    <el-option v-for="item in playTypeDic" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </template>
              <template v-else>
                <!-- <div class="pb-4">关联危险作业：{{ getMatchedNames() }}</div> -->
                <div class="pb-4">方案类别：{{ form.playType ? playTypeDic.find((item) => item.value === form.playType)?.label : '-' }}</div>
              </template>
            </el-col>
          </el-row>
          <!-- <el-row :gutter="20">
            <el-col :span="24">
              <template v-if="isEdit">
                <el-form-item label="关联危险作业" prop="workIds">
                  <el-select v-model="form.workIds" placeholder="请选择" multiple clearable>
                    <el-option v-for="item in workIdDic" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </template>
              <template v-else>
                <div class="pb-4">关联危险作业：{{ getMatchedNames() }}</div>
              </template>
            </el-col>
          </el-row> -->
          <el-row :gutter="20">
            <el-col :span="24">
              <template v-if="isEdit">
                <el-form-item label="备注" prop="remark">
                  <el-input type="textarea" maxlength="800" show-word-limit clearable v-model="form.remark" placeholder="请输入" />
                </el-form-item>
              </template>
              <template v-else>
                <div class="pb-4">备注：{{ form.remark ? form.remark : '-' }}</div>
              </template>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-scrollbar height="300px">
                <el-form-item label="附件" prop="fileIds" class="w-full"
                  ><span v-if="isEdit" class="absolute left-13" style="top: -36px; color: #999999; font-size: 12px">仅支持上传pdf格式</span>
                  <div class="w-full">
                    <FileUpload
                      :customModule="'SPECIAL_CONSTRUCTIONDESING'"
                      :show-del="isEdit"
                      :org-id="form.orgId || ''"
                      :project-id="form.projectId || ''"
                      :multiple="true"
                      :file-type="['pdf']"
                      :showDownload="!isEdit"
                      :showUploadBtn="isEdit"
                      :limit="!isEdit ? form.fileIds?.length : undefined"
                      v-model="form.fileIds">
                      <template #default>
                        <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                          <el-icon color="#dce3ec" size="35" class="el-icon--upload"><upload-filled /></el-icon>
                          <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                        </div>
                      </template>
                    </FileUpload>
                  </div>
                </el-form-item>
              </el-scrollbar>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer v-if="isEdit && !addLoading">
        <div class="dialog-footer">
          <el-button @click="dialogClose">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, watch, reactive, computed } from 'vue';
import DictTag from '@/components/base/DictTag.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import MoreFilled from '~icons/ep/more-filled';
import SvgIcon from '@/components/base/SvgIcon.vue';
import { StatusTypeOptions } from '@/views/SystemByCenter/enums';
import { objectToTagsEnum, download } from '@/utils/utils';
import AppViewer from '@/components/biz/AppViewer.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
import {
  getBscSchemeReviewList,
  addBscSchemeReview,
  updateBscSchemeReview,
  deleteBscSchemeReview,
  getBscSchemeReviewInfo,
} from '@/data/majorHazardousProjects/constructionPlan';
import { useLoading } from '@/composables/useLoading';
import { ApprovalFlowModuleEnum } from '@/enums/global.js';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
const emit = defineEmits(['gitList']);
const drawerVisible = ref(false);
const visible = ref(false);
const initState = {
  name: '',
  // workIds: [],
  remark: '',
  fileIds: [],
  playType: '', // 方案类别
  schemeId: '', // 主键id
};
const fileList = ref([]);
const isEdit = ref(true);
const playTypeDic = ref([
  { label: '补充方案', value: 'SUPPLEMENT' },
  { label: '监测监控方案', value: 'MONITOR' },
  { label: '第三方复核方案', value: 'THIRD' },
  { label: '其他方案', value: 'OTHER' },
]);
const statusPlayType = ref({
  SUPPLEMENT: {
    type: 'primary',
    label: '补充方案',
  },
  MONITOR: {
    type: 'primary',
    label: '监测监控方案',
  },
  THIRD: {
    type: 'primary',
    label: '第三方复核方案',
  },
  OTHER: {
    type: 'primary',
    label: '其他方案',
  },
});
const form = reactive({ ...initState });
// const rules = reactive({
//   name: [{ required: true, message: '请输入方案名称', trigger: 'blur' }],
//   planId: [{ required: true, message: '请选择关联方案编制计划', trigger: 'blur' }],
//   workIds: [{ required: true, message: '请选择关联危险作业', trigger: 'blur' }],
//   fileIds: [{ required: true, message: '请上传附件', trigger: 'blur' }],
// });
const rules = computed(() => {
  const baseRules = {
    name: [{ required: true, message: '请输入方案名称', trigger: 'blur' }],
    planId: [{ required: true, message: '请选择关联方案编制计划', trigger: 'blur' }],
    // workIds: [{ required: true, message: '请选择关联危险作业', trigger: 'blur' }],
    playType: [{ required: true, message: '请选择方案类别', trigger: 'blur' }],
    fileIds: [{ required: isEdit.value ? isEdit.value : false, message: '请上传附件', trigger: 'blur' }],
  };
  return baseRules;
});
const formRef = ref();
const workIdDic = ref([]);
const pageData = ref([]);
const dialogObj = reactive({
  title: '',
  dialogVisible: false,
});
const handleAdd = (type, row) => {
  resetForm();
  const titleMap = {
    add: '新增方案',
    edit: '编辑方案',
    details: '详情',
  };
  visible.value = true;
  dialogObj.dialogVisible = true;
  dialogObj.title = titleMap[type] || '';
  if (type === 'details') {
    isEdit.value = false;
  } else {
    isEdit.value = true;
  }
  if (row) {
    getDetail(row);
  } else {
    form.id = '';
  }
};

const dialogClose = () => {
  dialogObj.dialogVisible = false;
  resetForm();
};
const getDetail = (row) => {
  updateTrrLoading(async () => {
    const { data } = await getBscSchemeReviewInfo(row.id);
    Object.assign(form, data);
    form.fileIds = data.files;
    fileList.value = data.files;
  });
};

const handleDownload = async (row) => {
  await download('/system/bscSchemeReview/downloadZip', [row?.id]);
};

// const getMatchedNames = () => {
//   if (form.workIds) {
//     const names = [];
//     form.workIds.forEach((id) => {
//       const matched = workIdDic.value.find((item) => item.value === id);
//       if (matched) {
//         names.push(matched.label);
//       }
//     });
//     return names.length > 0 ? names.join(', ') : '-';
//   }
// };

const resetForm = () => {
  form.name = '';
  // form.workIds = [];
  form.remark = '';
  form.fileIds = [];
  isEdit.value = true;
  if (!formRef.value) return;
  formRef.value.resetFields();
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteBscSchemeReview(id);
    getList();
  });
};
const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        form.fileIds = form.fileIds.map((item) => item.id);
        if (form.id) {
          const obj = {
            ...form,
            files: undefined,
          };
          await updateBscSchemeReview(obj).then((data) => {
            if (data) {
              ElMessage.success('编辑成功');
            }
          });
        } else {
          const obj = {
            ...form,
            id: undefined,
          };
          await addBscSchemeReview(obj).then((data) => {
            if (data) {
              ElMessage.success('新增成功');
            }
          });
        }
        dialogObj.dialogVisible = false;
        getList();
      });
    }
  });
};
const getList = () => {
  const obj = {
    projectId: form.projectId || projectId,
    // sectionId: form.sectionId || sectionId.value,
    orgId: form.orgId || orgId,
    schemeId: form.schemeId,
  };
  wrapLoading(async () => {
    const { data } = await getBscSchemeReviewList(obj);
    pageData.value = data;
  });
};
watch(
  () => orgList.value,
  () => {
    getList();
  },
  { deep: true }
);

function openDrawer(row, data) {
  form.schemeId = row.id;
  form.projectId = row.projectId;
  form.sectionId = row.sectionId;
  form.orgId = row.orgId;
  drawerVisible.value = true;
  getList(row);
  workIdDic.value = data;
}
const closeDrawer = () => {
  emit('gitList');
};
defineExpose({
  openDrawer,
});
</script>
