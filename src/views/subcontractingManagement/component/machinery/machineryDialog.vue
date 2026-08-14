<template>
  <DefaultDialog destroy-on-close :show-close="true" :title="titleMap[dialogType]" v-model="dialogVisible" @close="closeDialog" width="900px">
    <!-- flex justify-center -->
    <div class="w-full">
      <div v-if="dialogType != 'detail'" class="w-full flex justify-center">
        <el-form v-loading="submitLoading" class="w-94%" label-position="top" ref="fillinFormRef" :model="formInfo">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="设备名称" prop="name" :rules="[{ required: true, message: '请输入设备名称', trigger: 'blur' }]">
                <el-input v-model="formInfo.name" placeholder="请输入" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="型号" prop="model" :rules="[{ required: true, message: '请输入型号', trigger: 'blur' }]">
                <el-input v-model="formInfo.model" placeholder="请输入型号" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="性能" prop="performance" :rules="[{ required: true, message: '请输入性能', trigger: 'blur' }]">
                <el-input v-model="formInfo.performance" placeholder="请输入性能" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="数量" prop="num" :rules="[{ required: true, message: '请输入数量', trigger: 'blur' }, rulesTheWhole]">
                <el-input v-model="formInfo.num" placeholder="请输入数量" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item
                label="进场日期"
                class="entryDate-item"
                prop="inDate"
                :rules="[{ required: true, message: '请选择进场日期', trigger: 'blur' }]">
                <el-date-picker style="width: 100%" v-model="formInfo.inDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择进场日期" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item
                label="承诺违约金（元/日）"
                prop="liquidatedDamages"
                :rules="[{ required: true, message: '请输入承诺违约金（元/日）', trigger: 'blur' }, rulesTheWhole]">
                <el-input v-model="formInfo.liquidatedDamages" placeholder="请输入承诺违约金（元/日）" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input type="textarea" :rows="4" v-model="formInfo.remark" placeholder="请输入备注" maxlength="10000" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <!-- 详情 -->
      <div v-else class="w-full h-400px overflow-auto">
        <div class="w-98%">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="row">
                <div class="label">设备名称：</div>
                <div class="value">{{ formInfo.name || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">型号：</div>
                <div class="value">{{ formInfo.model || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">性能：</div>
                <div class="value">{{ formInfo.performance || '-' }}</div>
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
                <div class="label">进场日期：</div>
                <div class="value">{{ formInfo.inDate || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">承诺违约金（元/日）：</div>
                <div class="value">{{ formInfo.liquidatedDamages || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="row">
                <div class="label">备注：</div>
                <div class="value">{{ formInfo.remark || '-' }}</div>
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
    </div>

    <div v-if="dialogType != 'detail'" class="flex justify-center items-center gap-4 px-6 py-4">
      <el-button @click="closeDialog">取 消</el-button>
      <el-button type="primary" @click="submitForm">保存</el-button>
    </div>
  </DefaultDialog>
</template>

<script setup>
import { agreementAgDeviceAdd, agreementAgDeviceDetail, agreementAgDeviceUpdate } from '@/data/subcontractingManagement/machineryContent.js';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref } from 'vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const emit = defineEmits(['closeDialog']);
const props = defineProps({
  fatherSubcontractingId: {
    type: String,
    default: '',
  },
});
const submitLoading = ref(false);
const formInfo = ref({});
const dialogVisible = ref(false);
const dialogType = ref('add');
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
const rulesTheWhole = {
  pattern: /^[1-9]\d*(\.\d{1,2})?$/,
  message: '请输入正整数或保留两位小数',
  trigger: 'blur',
};
const closeDialog = () => {
  // 弹窗关闭时，重置表单数据
  // fieldsFrom.value = [];
  // 抛出弹窗关闭事件. 调用父组件方法
  formInfo.value = {};
  dialogVisible.value = false;
  emit('closeDialog');
};
// 打开弹窗
const paramsId = ref('');
const openDialog = (paramsType, params) => {
  if (paramsType != 'add') {
    paramsId.value = params.id; //列表的ID
    agreementAgDeviceDetail({ id: paramsId.value }).then((res) => {
      if (res.code == 200) {
        formInfo.value = res.data || {};
      } else {
        ElMessage.error(res.msg || '详情失败');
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
        agreementAgDeviceAdd(formInfo.value).then((res) => {
          if (res.code == 200) {
            ElMessage.success('新增成功');
            closeDialog();
            // 抛出给父组件的方法
            emit('submitForm', formInfo.value);
          } else {
            ElMessage.error(res.msg || '新增失败');
          }
        });
      } else {
        agreementAgDeviceUpdate(formInfo.value).then((res) => {
          if (res.code == 200) {
            ElMessage.success('更新成功');
            closeDialog();
            // 抛出给父组件的方法
            emit('submitForm', formInfo.value);
          } else {
            ElMessage.error(res.msg || '更新失败');
          }
        });
      }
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
