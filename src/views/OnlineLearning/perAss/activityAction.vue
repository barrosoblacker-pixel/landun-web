<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import {
  type ActivityCardFormVo,
  type ActivityListVo,
  addActivityApi,
  getActivityDetailApi,
  updateActivityApi,
} from '@/data/onlineLearningApi/eventManagementApi';
import { COMPETITION_TYPE_MAP } from './constants';
import { objectToEnum } from '@/utils/utils';
import { computed, reactive, ref } from 'vue';
import { ElMessage, type FormRules } from 'element-plus';
const { loading, wrapLoading } = useLoading();
// 表单开关
const activityVisitable = ref<boolean>(false);
// 操作类型
const actionType = ref<string>('');
// 表单数据
const form = ref<ActivityCardFormVo>({});
// 表单引用
const formRef = ref();
// 竞赛类型 下拉
const competitionTypeOpts = objectToEnum(COMPETITION_TYPE_MAP);

const emits = defineEmits(['init']);

// 标题内容
const titleContent = computed(() => {
  switch (actionType.value) {
    case 'add':
      return '创建考核';
    case 'edit':
      return '编辑考核';
    case 'detail':
      return '详情';
    default:
      return '';
  }
});

const formRules: FormRules = reactive({
  activityName: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  competitionType: [{ required: true, message: '请选择适用范围', trigger: 'change' }],
});

// 修改/变更获取form数据
const getFormData = (data?: ActivityListVo) => {
  if (data?.id) {
    wrapLoading(async () => {
      await getActivityDetailApi(data?.id ?? '').then((res) => {
        const data = {
          ...res.data,
        };
        form.value = data;
      });
    });
  }
};

// 取消按钮
const handleCancel = () => {
  form.value = {};
  actionType.value = '';
  activityVisitable.value = false;
};

// 确定按钮
const handleConfirm = async () => {
  await formRef.value?.validate();
  wrapLoading(async () => {
    const params = {
      type: 'COMPETITION', // 知识竞赛-KNOWLEDGE 定期考核-COMPETITION
      ...form.value,
    };
    switch (actionType.value) {
      case 'add':
        await addActivityApi(params).then(() => {
          ElMessage.success('新增成功');
        });
        break;
      case 'edit':
        await updateActivityApi(params).then(() => {
          ElMessage.success('修改成功');
        });
        break;
    }
    handleCancel();
    emits('init');
  });
};

defineExpose<{
  showWindow: (type?: string, data?: ActivityListVo) => void;
}>({
  showWindow: (type?: string, data?: ActivityListVo) => {
    actionType.value = type ?? '';
    activityVisitable.value = true;

    getFormData(data);
  },
});
</script>
<template>
  <DefaultDialog :title="`${titleContent}`" width="40vw" v-model="activityVisitable" destroy-on-close :before-close="handleCancel">
    <el-form :model="form" ref="formRef" label-position="top" :rules="formRules" v-loading="loading">
      <el-row :gutter="20">
        <template v-if="actionType === 'detail'">
          <div class="detail-box">
            <el-row class="pb-6">
              <el-col :span="12">名称：{{ form.activityName || '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">适用范围：{{ form.competitionType ? COMPETITION_TYPE_MAP[form.competitionType] : '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">创建人：{{ form.createBy?.name || '-' }}</el-col>
              <el-col :span="12">创建时间：{{ form.createTime || '-' }}</el-col>
            </el-row>
          </div>
        </template>
        <template v-else>
          <el-col :span="24">
            <el-form-item label="名称" prop="activityName">
              <el-input v-model="form.activityName" placeholder="请输入" clearable show-word-limit maxlength="50" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="适用范围" prop="competitionType">
              <el-select :disabled="actionType === 'edit'" v-model="form.competitionType" placeholder="请选择" clearable>
                <el-option v-for="item in competitionTypeOpts" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </template>
      </el-row>
    </el-form>
    <template #footer v-if="actionType !== 'detail'">
      <div class="flex justify-center pb-20px gap-10px">
        <el-button :disabled="loading" @click="handleCancel">取消</el-button>
        <el-button :disabled="loading" type="primary" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<style lang="css" scoped>
.detail-box {
  width: 100%;
  padding: 20px 20px 0;
}
</style>
