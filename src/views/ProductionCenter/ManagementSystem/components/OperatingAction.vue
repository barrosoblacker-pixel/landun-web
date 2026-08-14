<script setup lang="ts">
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useLoading } from '@/composables/useLoading';
import {
  addOperatingInstructionApi,
  getOperatingInstructionDetailApi,
  updateOperatingInstructionApi,
} from '@/data/ManagementSystem/operating_instructionApi';
import type { equipmentFormVo, OperatingInstructionListVo } from '@/data/ManagementSystem/operating_instructionType';
import { OperatingInstructionRuleEnum } from '@/enums/management';
import { useUserStore } from '@/store/userStore';
import { arrayToTree, objectToEnum } from '@/utils/utils';
import { ElMessage, type FormRules } from 'element-plus';
import { getProjectTypeList, ProjectTypeItem } from '@/data/management';
import { storeToRefs } from 'pinia';
import { computed, reactive, ref } from 'vue';
const emits = defineEmits<{ (e: 'init'): void }>();
const { userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();
const modelOpen = ref<boolean>(false);
const actionType = ref<string>('');
const form = ref<equipmentFormVo>({});
const workTypeOption = ref<ProjectTypeItem[]>([]);
const deviceTypeOptions = ref<ProjectTypeItem[]>([]);
const formRef = ref<ElFormInstance | null>(null);
const formRules: FormRules = reactive({
  ruleType: [{ required: true, message: '请选择操作规程类型', trigger: 'change' }],
  workType: [{ required: true, message: '请选择工种', trigger: 'change' }],
  deviceType: [{ required: true, message: '请选择设备', trigger: 'change' }],
  content: [{ required: true, message: '请输入内容', trigger: 'blur' }],
});
const title = computed(() => {
  return actionType.value === 'add' ? '新增' : '修改';
});

const getDetailInfo = (id: string) => {
  wrapLoading(async () => {
    await getOperatingInstructionDetailApi({ id: id }).then((res) => {
      formRef.value?.resetFields();
      form.value = res?.data ?? {};
    });
  });
};

const getTypeOption = async () => {
  const [workData, equipmentData] = await Promise.all([
    getProjectTypeList({ managementDifferentiation: 'TYPEOF_HOMEWORK_OCCUPATION' }),
    getProjectTypeList({ managementDifferentiation: 'DEVICE_TYPE' }),
  ]);
  workTypeOption.value = workData?.data ?? [];
  deviceTypeOptions.value = equipmentData?.data ?? [];
};

const handleRuleTypeChange = (ruleType: string) => {
  // 工种与设备互斥，切换类型时删除隐藏字段，避免旧值随表单一起提交。
  if (ruleType === '0') {
    delete form.value.deviceType;
    formRef.value?.clearValidate('deviceType');
  } else if (ruleType === '1') {
    delete form.value.workType;
    formRef.value?.clearValidate('workType');
  }
};

const handleCancel = (type?: string) => {
  if (!type || type === 'save') modelOpen.value = false;
  actionType.value = type === 'continue' ? 'add' : '';
  formRef.value?.resetFields();
  form.value = {};
};

const handleSave = async (type: string) => {
  await formRef.value?.validate();
  await wrapLoading(async () => {
    if (actionType.value === 'add') {
      const params = {
        ...form.value,
        orgId: userIdentity.value?.orgId ?? '',
        projectId: userIdentity.value?.projectId ?? '',
        auditStatus: 'TO_BE_SUBMITTED',
      };
      await addOperatingInstructionApi(params).then(() => {
        ElMessage.success('保存成功');
        handleCancel(type);
        emits('init');
      });
    } else {
      const params = {
        ...form.value,
        orgId: form.value?.orgId ?? userIdentity.value?.orgId ?? '',
        projectId: form.value?.projectId ?? userIdentity.value?.projectId ?? '',
        auditStatus: 'TO_BE_SUBMITTED',
      };
      await updateOperatingInstructionApi(params).then(() => {
        ElMessage.success('保存成功');
        handleCancel(type);
        emits('init');
      });
    }
  });
};

defineExpose<{
  open: (type: string, row?: OperatingInstructionListVo) => void;
}>({
  open: (type: string, row?: OperatingInstructionListVo) => {
    modelOpen.value = true;
    actionType.value = type;
    getTypeOption();
    if (row) getDetailInfo(row.id ?? '');
  },
});
</script>
<template>
  <DrawerDialog :title="`${title}操作规程`" size="30%" v-model="modelOpen" header-color :before-close="() => handleCancel()">
    <div class="w-full h-full overflow-hidden" v-loading="loading">
      <el-form :model="form" ref="formRef" label-position="top" :rules="formRules" class="flex flex-col w-full h-full">
        <el-form-item label="操作规程类型" :label-width="100" prop="ruleType">
          <el-select v-model="form.ruleType" @change="handleRuleTypeChange">
            <el-option v-for="item in objectToEnum(OperatingInstructionRuleEnum)" :key="item.value" :value="item.value" :label="item.label" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="form.ruleType === '0'" label="选择工种" :label-width="100" prop="workType">
          <el-tree-select
            v-model="form.workType"
            :data="arrayToTree(workTypeOption)"
            :props="{ value: 'id', label: 'managementTypeName', children: 'children' }"
            value-key="id"
            placeholder="请选择"
            check-strictly
            filterable />
        </el-form-item>
        <el-form-item v-if="form.ruleType === '1'" label="选择设备" :label-width="100" prop="deviceType">
          <el-tree-select
            v-model="form.deviceType"
            :data="arrayToTree(deviceTypeOptions)"
            :props="{ value: 'id', label: 'managementTypeName', children: 'children' }"
            value-key="id"
            placeholder="请选择"
            check-strictly
            filterable />
        </el-form-item>
        <el-form-item label="内容" :label-width="100" prop="content" class="flex-1 customItem">
          <el-input type="textarea" show-word-limit v-model="form.content" style="height: 100%; width: 100%" maxlength="10000" />
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <div class="w-full flex justify-center">
        <el-button :disabled="loading" @click="() => handleCancel()">取消</el-button>
        <el-button :disabled="loading" type="primary" @click="() => handleSave('save')">保存</el-button>
        <el-button :disabled="loading" type="primary" @click="() => handleSave('continue')">保存并继续</el-button>
      </div>
    </template>
  </DrawerDialog>
</template>
<style scoped lang="scss">
:deep(.customItem) {
  display: flex;
  flex-direction: column;
  .el-form-item__content {
    flex: 1;

    .el-textarea {
      .el-textarea__inner {
        height: 100% !important;
      }
    }
  }
}
</style>
