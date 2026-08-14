<script setup>
import { ref, reactive, computed } from 'vue';
const visible = ref(false);
const havePlan = ref(true);
const formRef = ref();

const formData = ref({
  planTime: '',
  content: '',
});
const props = defineProps({
  unitTreeList: {
    type: Array,
    default: () => [],
  },
  contentDrawer: {
    type: String,
    default: '',
  },
  configListItem: {
    type: Object,
    default: () => ({}),
  },
});

const rules = reactive({
  planTime: [{ required: true, message: '请选择计划日期', trigger: 'change' }],
  // content: [{ required: true, message: '请输入施工计划内容', trigger: 'blur' }],
  riskUnitIds: [{ required: true, message: '请选择关联单元划分', trigger: 'change' }],
});

const disabledDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7; // 86400000毫秒=1天
};
const open = () => {
  visible.value = true;
  if (formRef.value) {
    formRef.value.resetFields();
  }
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  formData.value.planTime = tomorrow.toISOString().split('T')[0];
  // formData.value.content = val;
};
const close = () => {
  visible.value = false;
  formRef.value.resetFields();
};

const handleClose = (done) => {
  formRef.value.resetFields();
  formData.value.content = props.contentDrawer;
  if (done !== 'Cancel') {
    done();
  } else {
    visible.value = false;
  }
};

const submitForm = () => {
  formRef.value.validate((valid) => {
    if (valid) {
      const submitData = {
        havePlan: havePlan.value,
        ...formData.value,
      };
      emit('save', submitData);
      visible.value = false;
      formRef.value.resetFields();
      formData.value.content = props.contentDrawer;
    } else {
      return false;
    }
  });
};
const treeSelect = computed(() => props.unitTreeList);
const treeProps = {
  label: 'name',
  value: 'id',
  children: 'childrenList',
};
defineExpose({
  open,
  close,
});

const emit = defineEmits(['save']);
</script>
<template>
  <el-drawer v-model="visible" size="30%" :before-close="handleClose">
    <template #header>
      <div style="background-color: #f0f0f0; padding: 20px; margin: -20px -20px 0 -20px">
        <h4 style="margin: 0">新增施工计划</h4>
      </div>
    </template>
    <el-form ref="formRef" :model="formData" :rules="rules" label-position="top">
      <div class="drawer-content">
        <el-radio-group v-model="havePlan">
          <el-radio :value="true">有施工计划</el-radio>
          <el-radio :value="false">无施工计划</el-radio>
        </el-radio-group>
        <div class="auto-content">{{ props.configListItem.workContent }}</div>
        <div v-if="havePlan" class="plan-section">
          <el-form-item prop="planTime" required label="计划日期">
            <el-date-picker
              v-model="formData.planTime"
              type="date"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              :disabled-date="disabledDate"
              style="width: 100%" />
          </el-form-item>
          <el-form-item label="关联单元划分" prop="riskUnitIds">
            <el-tree-select
              show-checkbox
              multiple
              filterable
              clearable
              ref="treeRef"
              :data="treeSelect"
              v-model="formData.riskUnitIds"
              node-key="id"
              :props="treeProps"
              :default-expanded-keys="formData.riskUnitIds"
              :default-checked-keys="formData.riskUnitIds"
              style="width: 100%" />
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="formData.content" type="textarea" :rows="4" placeholder="请输入" />
          </el-form-item>
        </div>

        <div class="drawer-footer">
          <el-button @click="handleClose('Cancel')">取消</el-button>
          <el-button type="primary" @click="submitForm">保存</el-button>
        </div>
      </div>
    </el-form>
  </el-drawer>
</template>

<style scoped>
.plan-section {
  margin-top: 20px;
}

.auto-content {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
  min-height: 200px;
}

.date-picker,
.plan-details {
  margin-bottom: 20px;
}

.drawer-footer {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
