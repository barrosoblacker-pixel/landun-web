<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { getProcessDetailApi, processAdd, processPut, getNoPageList } from '@/data/ProcessManagement/ProcessManagementApi';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { ref } from 'vue';
const { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
const { loading, wrapLoading } = useLoading();
const title = ref('');
const approvalForm = ref({});
const formRef = ref(null);
const modelOpen = ref(false);
const actionType = ref('');
const personalRef = ref(null);
const props = defineProps({
  modelType: {
    type: String,
    default: () => '',
  },
});

const processJsonId = ref('');
const processOptions = ref([]);
// 获取 审批管理列表(不分页) 下拉选择模板
const getProcessOptions = async () => {
  try {
    const res = await getNoPageList({
      processModeId: props.modelType,
      orgIds: orgList.value?.map((item) => item.id ?? '')?.filter(Boolean),
    });
    if (res.code === 200) {
      processOptions.value = res.data.map((item) => ({
        label: item.approveName,
        value: item.id,
      }));

      console.log(`getProcessOptions ===>`, processOptions.value);
    }
  } catch (error) {
    ElMessage.error('获取审批管理列表失败');
    console.error(error);
  }
};

const emits = defineEmits(['updateList']);
const cancelRvalTransfer = () => {
  modelOpen.value = false;
  formRef.value?.resetFields();
  processJsonId.value = '';
  approvalForm.value = {};
};

const submitPersonnel = () => {
  wrapLoading(async () => {
    await personalRef.value?.validate();
    if (actionType.value === 'add') {
      await processAdd({
        ...approvalForm.value,
        processModeId: props.modelType,
        orgId: userIdentity.value?.orgId,
        processJsonId: processJsonId.value,
      }).then(() => {
        cancelRvalTransfer();
        emits('updateList');
        ElMessage.success('添加成功');
      });
    } else {
      await processPut({
        ...approvalForm.value,
        processModeId: props.modelType,
        orgId: userIdentity.value?.orgId,
      }).then(() => {
        cancelRvalTransfer();
        emits('updateList');
        ElMessage.success('修改成功');
      });
    }
  });
};

const getProcessDetail = async (id) => {
  wrapLoading(async () => {
    await getProcessDetailApi(id).then((res) => {
      approvalForm.value = res?.data;
    });
  });
};

defineExpose({
  showDialog: (action, row) => {
    modelOpen.value = true;
    title.value = action === 'add' ? '新增工作审批流程' : '修改工作审批流程';
    actionType.value = action;
    if (row?.id) getProcessDetail(row?.id);

    getProcessOptions();
  },
});
</script>
<template>
  <DefaultDialog v-model="modelOpen" :title="title" width="500" destroy-on-close :before-close="cancelRvalTransfer">
    <el-form :model="approvalForm" ref="personalRef" v-loading="loading" label-position="top">
      <el-form-item label="流程名称" prop="approveName" :rules="[{ required: true, message: '请输入', trigger: 'blur' }]">
        <el-input v-model="approvalForm.approveName" placeholder="请输入" :maxlength="50" />
      </el-form-item>
      <el-form-item label="复制审批流程" v-if="actionType === 'add'">
        <el-select clearable v-model="processJsonId" placeholder="请选择工作审批流程" style="width: 100%">
          <el-option v-for="item in processOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="approvalForm.remark" placeholder="请输入" :maxlength="50" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button :disabled="loading" @click="cancelRvalTransfer">取消</el-button>
        <el-button :disabled="loading" type="primary" @click="submitPersonnel">确定</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
