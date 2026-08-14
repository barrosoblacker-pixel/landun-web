<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="titleMap[dialogType]"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="600px"
    @close="dialogClosed">
    <div v-loading="submitLoading">
      <el-form ref="deptFormRef" :model="formInfo" :rules="rules" label-position="top">
        <el-form-item label="文件名称" prop="fileName">
          <el-input maxlength="50" show-word-limit v-model="formInfo.fileName" placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="关联专项施工方案" prop="preparationPlans" v-if="riskType === 'detailedRules'">
          <el-tree-select
            show-checkbox
            multiple
            filterable
            clearable
            ref="treeRef"
            :data="treeSelect"
            v-model="formInfo.preparationPlans"
            node-key="id"
            :props="treeProps"
            :default-expanded-keys="formInfo.preparationPlans"
            :default-checked-keys="formInfo.preparationPlans"
            style="width: 100%" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="fileList">
              <template #label> 附件 <span class="color-[#999999] text-[13px]">仅支持上传pdf格式</span></template>
              <div style="line-height: 1.2; width: 100%">
                <FileUpload
                  :customModule="customModule"
                  :nameWidth="430"
                  :showUploadBtn="formInfo?.fileList?.length < 1"
                  :org-id="orgId"
                  :project-id="projectId || ''"
                  :showDownload="dialogType !== 'add'"
                  :limit="1"
                  :show-tips="false"
                  :file-type="['pdf']"
                  v-model="formInfo.fileList">
                  <template #default>
                    <div class="w-[568px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
<script setup>
import { ref, computed } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { supervisionPlanAdd, supervisionPlanDetail, supervisionPlanEdit, selectSupervisionPlan } from '@/data/ManagementSystem/supervisionPlanning';
import { storeToRefs } from 'pinia';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const deptFormRef = ref();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const props = defineProps({
  customModule: {
    type: String,
    default: '',
  },
});

const treeSelect = ref([]);

const treeProps = {
  label: (node) => {
    if (node.codeName) {
      return node.codeName;
    } else {
      return node.name;
    }
  },
  value: 'id',
  children: 'children',
  disabled: (node) => {
    return node.level === 1 && (!node.children || node.children.length === 0);
  },
};
const customModule = computed(() => props.customModule);
const emit = defineEmits(['refreshData']);
let formInfo = ref({
  fileList: [],
  preparationPlans: [],
});
const rules = {
  fileName: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  fileList: [{ required: true, message: '请上传文件', trigger: 'blur' }],
};
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '文件上传',
};
const dialogType = ref('');
const riskType = ref(''); // 类型 是监理规划==>planning 还是监理细则==>detailedRules
function showDialog(type, jlType, row) {
  dialogType.value = type; //新增还是编辑
  riskType.value = jlType;
  if (row?.id) {
    getDataDetail(row.id);
  }
  getSupervisionPlan();
  dialogVisible.value = true;
}
// 获取数据详情
function getDataDetail(id) {
  submitLoading.value = true;
  supervisionPlanDetail(id).then((res) => {
    submitLoading.value = false;
    formInfo.value.id = res.data.id;
    formInfo.value.orgId = res.data.orgId;
    formInfo.value.fileName = res.data.fileName;
    formInfo.value.fileList = res.data.fileList || [];
    formInfo.value.projectId = res.data.projectId;
    formInfo.value.preparationPlans = res.data.preparationPlans;
  });
}

const addNodeLevel = (treeData, level = 1) => {
  if (!Array.isArray(treeData) || treeData.length === 0) return [];
  return treeData.map((node) => {
    const newNode = {
      ...node,
      level: level,
    };
    if (newNode.children && newNode.children.length > 0) {
      newNode.children = addNodeLevel(newNode.children, level + 1);
    }
    return newNode;
  });
};

const getSupervisionPlan = () => {
  selectSupervisionPlan(orgId).then(({ data }) => {
    const list = data || [];
    treeSelect.value = addNodeLevel(list);
  });
};
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { fileList: [], preparationPlans: [] };
}
function submitForm() {
  //提交
  deptFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = {
        ...formInfo.value,
        fileId: formInfo.value.fileList[0].id,
        preparationPlans: formInfo.value.preparationPlans || [],
        projectId: projectId,
        orgId: orgId,
        type: riskType.value == 'planning' ? 'SUPERVISION_PLAN' : 'SUPERVISION_RULES', //SUPERVISION_PLAN监理规划 SUPERVISION_RULES监理细则
      };
      delete params.fileList; // 删除fileList字段，因为它不需要发送到后端
      if (dialogType.value == 'add') {
        addRiskAssess(params);
      } else if (dialogType.value == 'edit') {
        editRiskAssess(params);
      }
    }
  });
}
// 新增
function addRiskAssess(params) {
  supervisionPlanAdd(params)
    .then(() => {
      dialogVisible.value = false;
      emit('refreshData');
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
// 编辑
function editRiskAssess(params) {
  supervisionPlanEdit(params)
    .then(() => {
      dialogVisible.value = false;
      emit('refreshData');
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
