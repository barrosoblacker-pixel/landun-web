<template>
  <DefaultDialog :lock-scroll="false" :title="titleText" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
    <div v-loading="loading">
      <div v-if="titleText == '详情'">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4">
            隐患类别：{{ detaInfo.type == 'NORMAL' ? '一般隐患' : detaInfo.type == 'NORMAL' ? '重大隐患' : '-' }}
          </el-col>
          <el-col :span="12"> 隐患类型： {{ detaInfo.category }}</el-col>
          <el-col :span="24" class="mb-4"> 隐患描述：{{ detaInfo.description }} </el-col>
          <el-col :span="24" class="mb-4"> 依据：{{ detaInfo.grounds }} </el-col>
          <el-col :span="12"> 创建人：{{ detaInfo.createBy?.name }} </el-col>
          <el-col :span="12"> 创建时间：{{ detaInfo.createTime }} </el-col>
        </el-row>
      </div>
      <el-form v-else ref="dangersFormRef" :model="formInfo" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="隐患类别" prop="type">
              <el-select v-model="formInfo.type" placeholder="请选择">
                <el-option label="一般事故隐患" :value="'NORMAL'" />
                <el-option label="重大事故隐患" :value="'MAJOR'" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="隐患类型" prop="category">
              <el-input maxlength="50" show-word-limit v-model="formInfo.category" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="隐患描述" prop="description">
              <el-input :rows="2" type="textarea" maxlength="50" show-word-limit v-model="formInfo.description" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="依据">
              <el-input :rows="2" type="textarea" maxlength="50" show-word-limit v-model="formInfo.grounds" placeholder="请输入" />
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
import { ref } from 'vue';
import { dangerListAdd, dangerListDetail, dangerListEdit } from '@/data/ITOperationManagement/ListOfHiddenDangers';

import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const emit = defineEmits(['update']);
const loading = ref(false);
const dangersFormRef = ref(null);
const dialogVisible = ref(false);
const titleText = ref('');
const formInfo = ref({
  type: '',
  category: '',
  description: '',
  grounds: '',
});
const detaInfo = ref({});
const rules = {
  type: [{ required: true, message: '请选择', trigger: 'change' }],
  category: [{ required: true, message: '请输入', trigger: 'blur' }],
  description: [{ required: true, message: '请输入', trigger: 'blur' }],
};
const showDialog = (type, id) => {
  if (type == 'add') {
    titleText.value = '新增';
  } else if (type == 'edit') {
    titleText.value = '编辑';
  } else {
    titleText.value = '详情';
  }
  // titleText.value = type == 'add' ? '新增' : '编辑';
  resetForm();
  if (type == 'edit' || type == 'deta') {
    loading.value = true;
    dangerListDetail(id)
      .then((res) => {
        if (type == 'edit') {
          formInfo.value.id = res.data.id;
          formInfo.value.type = res.data.type;
          formInfo.value.category = res.data.category;
          formInfo.value.description = res.data.description;
          formInfo.value.grounds = res.data.grounds;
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
    type: '',
    category: '',
    description: '',
    grounds: '',
  };
  dangersFormRef.value?.resetFields();
};
const submitForm = () => {
  dangersFormRef.value?.validate((valid) => {
    if (valid) {
      if (titleText.value == '编辑') {
        dangerListEdit(formInfo.value)
          .then((res) => {
            ElMessage.success(res.msg);
            dialogClosed();
            emit('update');
          })
          .finally(() => {
            loading.value = false;
          });
      } else {
        loading.value = true;
        dangerListAdd(formInfo.value)
          .then((res) => {
            ElMessage.success(res.msg);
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

<style lang="scss" scoped></style>
