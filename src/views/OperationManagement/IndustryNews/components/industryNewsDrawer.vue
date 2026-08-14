<template>
  <div class="industryNewsDrawer">
    <DrawerDialog
      :show-close="false"
      :model-value="drawerVisible"
      direction="rtl"
      size="85%"
      close-on-click-modal
      append-to-body
      destroy-on-close
      @close="dialogClosed">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="dialogClosed">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <!-- <template #header>
        <div class="title">
          {{ titleMap[drawerType] }}
        </div>
      </template> -->
      <div class="formContent" v-loading="loading">
        <el-form ref="lawFormRef" :model="formInfo" :rules="rules" label-width="80px" label-position="top" style="margin: 0 50px">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="名称" prop="name">
                <el-input maxlength="50" show-word-limit :disabled="drawerType == 'detail'" v-model="formInfo.name" placeholder="请输入名称" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="声明" prop="reproductionStatement">
                <el-input
                  :disabled="drawerType == 'detail'"
                  maxlength="50"
                  show-word-limit
                  v-model="formInfo.reproductionStatement"
                  placeholder="请输入声明" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="内容" prop="content">
                <JDEditor :read-only="drawerType == 'detail'" :show-tool-bar="drawerType != 'detail'" v-model="formInfo.content"></JDEditor>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="备注">
                <el-input
                  :autosize="{ minRows: 5, maxRows: 20 }"
                  maxlength="800"
                  show-word-limit
                  :disabled="drawerType == 'detail'"
                  type="textarea"
                  v-model="formInfo.remark"
                  placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer v-if="drawerType != 'detail'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :loading="submitLoading" type="primary" @click="submitForm(0)">保存</el-button>
          <!-- <el-button :loading="submitLoading" type="primary" @click="submitForm(1)">保存并审核</el-button> -->
        </div>
      </template>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { addIndustryNewsService, industryNewsDetailService, editIndustryNewsService } from '@/data/OperationManage/dataManage';
import JDEditor from '@/components/biz/JDEditor.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const props = defineProps({
  type: {
    type: String,
  },
});
const submitLoading = ref(false);
const formInfo = ref({
  content: '',
  orgId: '',
  projectId: '',
});
const drawerType = ref('');
// const titleMap = {
//   edit: '编辑',
//   detail: '详情',
//   add: '新增',
// };
const lawFormRef = ref(null);
const rules = {
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  content: [{ required: true, message: '内容不能为空', trigger: 'blur' }],
};
//drawer-开关
const drawerVisible = ref(false);
function showDrawer(row, type, source, obj) {
  drawerType.value = type;
  if (row?.id) {
    getDataDetail(row.id);
  }
  if (obj) {
    formInfo.value.projectId = obj.projectId;
    formInfo.value.orgId = obj.orgId;
  }
  formInfo.value.dataSource = source;
  drawerVisible.value = true;
}
// 获取数据详情
function getDataDetail(id) {
  wrapLoading(async () => {
    const res = await industryNewsDetailService(id);
    formInfo.value = res?.data || {};
  });
}
const emit = defineEmits(['refreshData']);
// 提交
function submitForm() {
  lawFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = { ...formInfo.value };
      if (props.type && props.type === 'projectDynamics') {
        formInfo.value.sourceAdmin = false;
      }
      // params.publishStatus = type == 0 ? 'WAIT_SUBMIT' : 'WAIT_REVIEW';
      params.sourceAdmin = true;
      if (drawerType.value == 'add') {
        addStandard(params);
      } else if (drawerType.value == 'edit') {
        editStandard(params);
      }
    }
  });
}
// 新增
function addStandard(params) {
  addIndustryNewsService(params)
    .then(() => {
      drawerVisible.value = false;
      emit('refreshData');
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
// 编辑
function editStandard(params) {
  editIndustryNewsService(params)
    .then(() => {
      drawerVisible.value = false;
      emit('refreshData');
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
// drawer-关闭
function dialogClosed() {
  submitLoading.value = false;
  formInfo.value = {};
  drawerVisible.value = false;
}
defineExpose({
  showDrawer,
});
</script>
<style>
.el-drawer__header {
  margin-bottom: 0 !important;
}
</style>
<style scoped>
.title {
  color: #434343;
  font-size: 18px;
  cursor: pointer;
}
</style>
