<template>
  <div class="departPosition">
    <el-drawer :model-value="drawerVisible" direction="rtl" size="85%" close-on-click-modal append-to-body destroy-on-close @close="dialogClosed">
      <template #header>
        <div class="title">
          {{ titleMap[drawerType] }}
        </div>
      </template>
      <div class="formContent">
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
                  maxlength="50"
                  show-word-limit
                  :disabled="drawerType == 'detail'"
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
                  maxlength="800"
                  show-word-limit
                  :disabled="drawerType == 'detail'"
                  type="textarea"
                  v-model="formInfo.remark"
                  placeholder="内容" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer v-if="drawerType != 'detail'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :loading="submitLoading" type="primary" @click="submitForm(0)">保存</el-button>
          <el-button :loading="submitLoading" type="primary" @click="submitForm(1)">保存并审核</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { addStandardService, detailStandardService, editStandardService } from '@/data/OperationManage/dataManage';
import JDEditor from '@/components/biz/JDEditor.vue';
const submitLoading = ref(false);
const formInfo = ref({
  content: '',
});
const drawerType = ref('');
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
const lawFormRef = ref(null);
const rules = {
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  content: [{ required: true, message: '内容不能为空', trigger: 'blur' }],
};
//drawer-开关
const drawerVisible = ref(false);
function showDrawer(row, type) {
  drawerType.value = type;
  if (row?.id) {
    getDataDetail(row.id);
  }
  drawerVisible.value = true;
}
// 获取数据详情
function getDataDetail(id) {
  detailStandardService(id).then((res) => {
    formInfo.value = res?.data || {};
  });
}
const emit = defineEmits(['refreshData']);
// 提交
function submitForm(type) {
  lawFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = { ...formInfo.value };
      params.publishStatus = type == 0 ? 'WAIT_SUBMIT' : 'WAIT_REVIEW';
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
  addStandardService(params)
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
  editStandardService(params)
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
