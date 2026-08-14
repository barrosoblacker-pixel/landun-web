<script setup lang="ts">
import { HazardListVo, HiddenDangersEnum } from '@/data/hazardReport/hazard_reportType';
import { addDangerList, getDangerListDetail, updateDangerList } from '@/data/hazardReport/hazard_reportApi';
import { useLoading } from '@/composables/useLoading';
import { BUTTON_TEXT_ENUM } from './index.config';
import { ElMessage, FormInstance, FormRules } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import { assign } from 'lodash';
import { nextTick, reactive, ref } from 'vue';
import { storeToRefs } from 'pinia';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const { userIdentity } = storeToRefs(useUserStore());
const { projectId, orgId } = userIdentity.value || {};
const { loading, wrapLoading } = useLoading();
const modalOpen = ref<boolean>(false);
const form = ref<HazardListVo>({
  pdTypeId: '',
  pdCategoryId: '',
  description: '',
  basis: '',
});
const formRef = ref<FormInstance | null>(null);
const sid = ref<string>('');
const HiddenDangersTypeList = ref<HiddenDangersEnum[]>([]);
const rules: FormRules = reactive({
  pdCategoryId: [{ required: true, message: '隐患类别不能为空', trigger: 'change' }],
  pdTypeId: [{ required: true, message: '隐患类型不能为空', trigger: 'change' }],
  description: [{ required: true, message: '隐患描述不能为空', trigger: 'blur' }],
});
const props = defineProps({
  hiddenDangersList: {
    type: Array as () => Array<HiddenDangersEnum>,
    default: () => [],
  },
});

const emits = defineEmits<{
  (event: 'init'): void;
}>();
// 开启后事件
function handleOpened() {
  nextTick(() => {});
  wrapLoading(async () => {
    if (sid.value) {
      await getDangerListDetail(sid.value).then((res) => {
        assign(form.value, { ...res?.data });
        handleHiddenDangerChange(res?.data?.pdCategoryId || '');
      });
    }
  });
}

// form隐患类别选择事件
function handleHiddenDangerChange(val: string) {
  let list = props.hiddenDangersList || [];
  const typeInfo = list.find((item) => item?.id === val);
  HiddenDangersTypeList.value = typeInfo?.pdTypeList ?? [];
}

// 表单提交事件
async function handleSubmit() {
  await formRef.value?.validate();
  const params = {
    ...form.value,
    orgId: String(orgId ?? ''),
    projectId: String(projectId ?? ''),
  };
  if (sid.value) {
    await updateDangerList({ ...params, id: sid.value }).then(() => {
      ElMessage.success('修改成功');
      handleClose();
    });
  } else {
    await addDangerList(params).then(() => {
      ElMessage.success('保存成功');
      handleClose();
    });
  }
}

// dialog关闭事件
function handleClose() {
  form.value = {
    pdTypeId: '',
    pdCategoryId: '',
    description: '',
    basis: '',
  };
  modalOpen.value = false;
  sid.value = '';
  emits('init');
}

defineExpose<{
  open: (id?: string) => void;
}>({
  open: (id?: string) => {
    sid.value = id ?? '';
    modalOpen.value = true;
  },
});
</script>
<template>
  <DefaultDialog
    :model-value="modalOpen"
    :title="`${sid ? '修改' : '新增'}隐患清单`"
    @opened="handleOpened"
    :before-close="handleClose"
    destroy-on-close>
    <div v-loading="loading">
      <el-form :model="form" label-position="top" :rules="rules" ref="formRef">
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="隐患类别" prop="pdCategoryId">
              <el-select v-model="form.pdCategoryId" placeholder="请选择" clearable style="width: 100%" @change="handleHiddenDangerChange">
                <el-option v-for="dict in props.hiddenDangersList" :key="dict.id" :label="dict.name" :value="dict.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="隐患类型" prop="pdTypeId">
              <el-select v-model="form.pdTypeId" placeholder="请选择" clearable>
                <el-option v-for="dict in HiddenDangersTypeList" :key="dict.id" :label="dict.name" :value="String(dict.id)" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="隐患描述" prop="description">
              <el-input type="textarea" :rows="5" maxlength="10000" show-word-limit v-model="form.description" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="依据" prop="basis">
              <el-input type="textarea" :rows="5" maxlength="10000" show-word-limit v-model="form.basis" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <template #footer v-if="!loading">
      <div style="display: flex; justify-content: center">
        <el-button :type="'default'" @click="handleClose">{{ BUTTON_TEXT_ENUM['CANCEL'] }}</el-button>
        <el-button :type="'primary'" @click="handleSubmit">{{ BUTTON_TEXT_ENUM['CONFIRM'] }}</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
