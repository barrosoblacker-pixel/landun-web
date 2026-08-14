<template>
  <div class="">
    <!-- 移动-dialog -->
    <DefaultDialog :width="150" title="移动至" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <div>
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="目录" prop="parentId">
                <el-tree-select
                  :props="{ label: 'title', children: 'children', value: 'id' }"
                  :check-strictly="true"
                  v-model="formInfo.parentId"
                  :data="directoryTree"
                  :render-after-expand="false"
                  style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { moveHelpCenterDirectoryApi, getHelpCenterTreeApi } from '@/data/helpCenter';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
let formInfo = ref({});

const rules = {
  parentId: [
    {
      required: true,
      message: '请选择一个目录',
      trigger: 'change',
    },
  ],
};

const dialogType = ref('');
const curNodeInfo = ref({}); //当前节点信息
function showDialog(row, type) {
  dialogType.value = type;
  curNodeInfo.value = { ...(row || {}) };
  getDirectoryTree();
  dialogVisible.value = true;
}
const directoryTree = ref([]);
function getDirectoryTree() {
  getHelpCenterTreeApi({ type: 1 }).then((res) => {
    directoryTree.value = res.data || [];
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let { parentId } = formInfo.value;
      moveHelpCenterDirectoryApi({ parentId, id: curNodeInfo.value.id }).then(() => {
        ElMessage.success('操作成功!');
        dialogVisible.value = false;
        emit('refreshData');
      });
    }
  });
}

defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
