<template>
  <DefaultDialog destroy-on-close :show-close="true" :title="titleMap[dialogType]" v-model="dialogVisible" @close="closeDialog" width="900px">
    <!-- flex justify-center -->
    <el-scrollbar height="80%">
      <div v-if="dialogType != 'detail'" class="h-400px w-full flex justify-center">
        <el-form v-loading="submitLoading" class="w-94%" label-position="top" ref="fillinFormRef" :model="formInfo">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="子目号" prop="subitemNumber" :rules="[{ required: true, message: '请输入子目号', trigger: 'blur' }]">
                <el-input v-model="formInfo.subitemNumber" placeholder="请输入" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="子目名称" prop="subitemName" :rules="[{ required: true, message: '请输入子目名称', trigger: 'blur' }]">
                <el-input v-model="formInfo.subitemName" placeholder="请输入子目名称" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="子目特征" prop="subitemFeature" :rules="[{ required: true, message: '请输入子目特征', trigger: 'blur' }]">
                <el-input v-model="formInfo.subitemFeature" placeholder="请输入子目特征" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="单位" prop="unit" :rules="[{ required: true, message: '请输入单位', trigger: 'blur' }]">
                <el-input v-model="formInfo.unit" placeholder="请输入单位" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <!-- 数量 校验 只能输入正整数 保留两位小数 -->
              <el-form-item label="数量" prop="num" :rules="[{ required: true, message: '请输入数量', trigger: 'blur' }, rulesTheWhole]">
                <el-input v-model="formInfo.num" placeholder="请输入数量" maxlength="50" />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="单价" prop="price" :rules="[{ required: true, message: '请输入单价', trigger: 'blur' }, rulesTheWhole]">
                <el-input v-model="formInfo.price" placeholder="请输入单价" maxlength="50" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <!-- 详情 -->
      <div v-else class="w-full h-300px overflow-auto">
        <div class="w-98%" v-loading="submitLoading">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="row">
                <div class="label">子目号：</div>
                <div class="value">{{ formInfo.subitemNumber || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">子目名称：</div>
                <div class="value">{{ formInfo.subitemName || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">子目特征：</div>
                <div class="value">{{ formInfo.subitemFeature || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">单位：</div>
                <div class="value">{{ formInfo.unit || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">数量：</div>
                <div class="value">{{ formInfo.num || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">单价：</div>
                <div class="value">{{ formInfo.price || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">创建人：</div>
                <div class="value">{{ formInfo.createBy?.name || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">创建时间：</div>
                <div class="value">{{ formInfo.createTime || '-' }}</div>
              </div>
            </el-col>
          </el-row>
        </div>
      </div>
    </el-scrollbar>

    <div v-if="dialogType != 'detail'" class="flex justify-center items-center gap-4 px-6 py-4">
      <el-button @click="closeDialog">取 消</el-button>
      <el-button type="primary" @click="submitForm">保存</el-button>
    </div>
  </DefaultDialog>
</template>

<script setup>
import {
  agreementEngineeringAdd,
  agreementEngineeringUpdate,
  agreementEngineeringDetail,
} from '@/data/subcontractingManagement/engineeringContent.js';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref } from 'vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const emit = defineEmits(['closeDialog']);
const submitLoading = ref(false);
const rulesTheWhole = {
  pattern: /^[1-9]\d*(\.\d{1,2})?$/,
  message: '请输入正整数或保留两位小数',
  trigger: 'blur',
};
const props = defineProps({
  fatherSubcontractingId: {
    type: String,
    default: '',
  },
});
const formInfo = ref({
  subitemNumber: '',
  subitemName: '',
  subitemFeature: '',
  unit: '',
  num: '',
  price: '',
});
const dialogVisible = ref(false);
const dialogType = ref('add');
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
const closeDialog = () => {
  // 弹窗关闭时，重置表单数据
  // fieldsFrom.value = [];
  // 抛出弹窗关闭事件. 调用父组件方法
  formInfo.value = {};
  dialogVisible.value = false;
};
// 打开弹窗
const paramsId = ref('');
const openDialog = (paramsType, params) => {
  if (paramsType != 'add') {
    paramsId.value = params.id; //列表的ID
    submitLoading.value = true;
    agreementEngineeringDetail({ id: paramsId.value }).then((res) => {
      if (res.code == 200) {
        submitLoading.value = false;
        formInfo.value = res.data;
      } else {
        ElMessage.error(res.msg);
      }
    });
  }

  dialogType.value = paramsType;
  dialogVisible.value = true;
};

const fillinFormRef = ref(null);
// 提交表单
const submitForm = () => {
  // 校验表单
  fillinFormRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      formInfo.value.agId = props.fatherSubcontractingId || ''; // 关联分包协议id
      formInfo.value.orgId = orgId || '';
      formInfo.value.projectId = projectId || '';
      if (dialogType.value == 'add') {
        // 新增
        agreementEngineeringAdd(formInfo.value).then((res) => {
          if (res.code == 200) {
            ElMessage.success(res.msg);
            closeDialog();
            emit('closeDialog');
          } else {
            ElMessage.error(res.msg);
          }
        });
      } else {
        // 编辑
        formInfo.value.id = paramsId.value;
        agreementEngineeringUpdate(formInfo.value).then((res) => {
          if (res.code == 200) {
            ElMessage.success(res.msg);
            closeDialog();
            emit('closeDialog');
          } else {
            ElMessage.error(res.msg);
          }
        });
      }

      // 抛出给父组件的方法
      emit('submitForm', formInfo.value);
    } else {
      // 校验不通过，提示用户填写完整信息
      console.log('请填写完整信息');
    }
    submitLoading.value = false;
  });
};
// 抛出给父组件的方法
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<style lang="scss" scoped>
.entryDate-item :deep(.el-form-item__content) {
  width: 100% !important;
}
.idCardBox {
  height: 234px;
  width: 392px;
}
.idCardBoxbg :hover {
  background-color: #000000;
}
.el-col {
  padding-bottom: 10px;
  box-sizing: border-box;
}
.row {
  display: flex;
  .label {
    width: auto;
  }
  .value {
    flex: 1;
  }
}
</style>
