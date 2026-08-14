<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="boxType == 'add' ? '新增' : boxType == 'detail' ? '详情' : '编辑'"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="700px"
    @close="dialogClosed">
    <div v-loading="submitLoading" class="h-340px" v-if="boxType != 'detail'">
      <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设备品牌" prop="bandId">
              <el-select v-model="formInfo.bandId" placeholder="请选择">
                <el-option v-for="item in bandNameList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备名称" prop="deviceName">
              <el-input v-model="formInfo.deviceName" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品型号" prop="model">
              <el-input v-model="formInfo.model" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最大额定起重量（t）" prop="weight">
              <el-input v-model="formInfo.weight" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="formInfo.status" placeholder="请选择">
                <el-option label="启用" :value="true" />
                <el-option label="停用" :value="false" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序" prop="sort">
              <el-input v-model="formInfo.sort" placeholder="请输入" type="number" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div v-else class="h-340px">
      <el-row :gutter="20" v-loading="submitLoading">
        <el-col :span="12" class="mb-20px">
          <span>设备品牌：</span>
          <span>{{ formInfo.bandName }}</span>
        </el-col>
        <el-col :span="12">
          <span>设备名称：</span>
          <span>{{ formInfo.deviceName }}</span>
        </el-col>
        <el-col :span="12" class="mb-20px">
          <span>产品型号：</span>
          <span>{{ formInfo.model }}</span>
        </el-col>
        <el-col :span="12">
          <span>最大额定起重量（t）：</span>
          <span>{{ formInfo.weight }}</span>
        </el-col>
        <el-col :span="12" class="mb-20px">
          <span>状态：</span>
          <span>{{ formInfo.status == true ? '启用' : '停用' }}</span>
        </el-col>
        <el-col :span="12">
          <span>排序：</span>
          <span>{{ formInfo.sort }}</span>
        </el-col>
        <el-col :span="12">
          <span>创建人：</span>
          <span>{{ formInfo.createBy?.name || '-' }}</span>
        </el-col>
        <el-col :span="12">
          <span>创建时间：</span>
          <span>{{ formInfo.createTime }}</span>
        </el-col>
      </el-row>
    </div>
    <template #footer>
      <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="boxType != 'detail'">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import {
  getLiftingEquipmentBrandDetail,
  addLiftingEquipmentBrand,
  updateLiftingEquipmentBrand,
} from '@/data/CarHanging/carTypeModel/carTypeModel.js';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref } from 'vue';
import { getProjectTypeList } from '@/data/equipmentinspection/equipmentinspection.js';
// 刷新父组件
const emit = defineEmits(['refresh']);
const formRef = ref(null);
// 校验是否为正整数
const rulesTheWhole = {
  pattern: /^[1-9]\d*$/,
  message: '请输入正整数',
  trigger: 'blur',
};

const rules = {
  bandId: [{ required: true, message: '请选择设备品牌', trigger: 'blur' }],
  deviceName: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
  model: [{ required: true, message: '请输入产品型号', trigger: 'blur' }],
  weight: [{ required: true, message: '请输入最大额定起重量（t）', trigger: 'blur', validator: rulesTheWhole }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
};

const formInfo = ref({
  status: true,
  sort: '',
});
const boxType = ref('');
const submitLoading = ref(false);
const dialogVisible = ref(false);
const showDialog = (type, row) => {
  boxType.value = type;
  dialogVisible.value = true;
  if (type != 'detail') {
    getProjectTypeListFun();
  }
  // 有id的话调用详情接口
  if (row) {
    submitLoading.value = true;
    getLiftingEquipmentBrandDetail({ id: row.id }).then((res) => {
      formInfo.value = res.data;
      submitLoading.value = false;
    });
  }
};
// 获取设备品牌
const bandNameList = ref([]);
const getProjectTypeListFun = async () => {
  await getProjectTypeList({ managementDifferentiation: 'LIFTING_EQUIPMENT_BAND_TYPE', status: true }).then((res) => {
    bandNameList.value = res.data.map((item) => ({
      label: item.managementTypeName,
      value: item.id,
    }));
  });
};
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {
    status: true,
  };
}
// 提交
function submitForm() {
  formRef.value.validate((valid) => {
    if (valid) {
      formInfo.value.bandName = bandNameList.value.find((item) => item.value == formInfo.value.bandId).label;
      submitLoading.value = true;
      if (boxType.value == 'add') {
        addLiftingEquipmentBrand(formInfo.value)
          .then((res) => {
            ElMessage.success(res.msg);
          })
          .finally(() => {
            submitLoading.value = false;
            dialogClosed();
            emit('refresh');
          });
      } else {
        // 编辑接口
        updateLiftingEquipmentBrand(formInfo.value)
          .then((res) => {
            ElMessage.success(res.msg);
          })
          .finally(() => {
            submitLoading.value = false;
            dialogClosed();
            emit('refresh');
          });
      }
    }
  });
}
defineExpose({
  showDialog,
});
</script>

<style lang="scss" scoped></style>
