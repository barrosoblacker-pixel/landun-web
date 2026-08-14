<script setup>
import { useForm } from '@/composables/useForm';
import { cloneDeep } from 'lodash';
import { ref, watchEffect, onMounted } from 'vue';
import { getExpertList } from '@/data/gridManger/gridManger.js';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId } = userIdentity.value;

// const props = defineProps({
//   originId: String,
// });
const userOptions = ref([]);
// 管理部门整改 整改人员
const handleDepartment = async () => {
  const params = {
    orgId,
    status: 'ACTIVE',
    approvalStatus: 'APPROVAL',
    excludeIdentityTypes: ['WORKER'],
  };
  const res = await getExpertList(params);
  userOptions.value = res.rows.map((item) => ({
    label: item.name,
    value: item.id,
  }));
};

// const formatUser = (value) => {
//   if (!value) return '';
//   const userList = JSON.parse(value);
//   return userList.map((item) => item.name).join(',');
// };

const initialValues = {
  oldUser: '',
  newUser: '',
  remark: '',
};

const { formValues, formRef, validate } = useForm({
  initialValues,
});

const rules = {
  oldUser: { required: true, message: '交接前人员必选' },
  newUser: { required: true, message: '交接后人员必选' },
};

function handleSubmit(fn) {
  const result = cloneDeep(formValues.value);
  fn(result);
}
onMounted(() => {
  handleDepartment();
});

defineExpose({
  validate,
  handleSubmit,
});

const newUser = ref('');
watchEffect(() => {
  formValues.value.newUser = newUser.value
    ? JSON.parse(newUser.value)
        .map((item) => item.id)
        .at(0)
    : '';
});
</script>

<template>
  <div>
    <el-form v-loading="loading" ref="formRef" :model="formValues" :rules="rules">
      <div class="grid grid-cols-1">
        <el-form-item label="交接前人员" label-position="top" prop="oldUser">
          <el-select v-model="formValues.oldUser" placeholder="请选择">
            <el-option v-for="item in userOptions" :label="item.label" :value="item.value" :key="item.value"> </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="交接后人员" label-position="top" prop="newUser">
          <el-select v-model="formValues.newUser" placeholder="请选择">
            <el-option v-for="item in userOptions" :label="item.label" :value="item.value" :key="item.value"> </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="备注" label-position="top">
          <el-input v-model="formValues.remark" placeholder="请输入" />
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>
