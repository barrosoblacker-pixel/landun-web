<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import PeopleChangeType from '@/views/OnlineLetterReview/components/PeopleChangeType.vue';
import { useLoading } from '@/composables/useLoading';
import type { examinationFormVo } from '@/data/examination/examinationType';
import { computed, reactive, ref } from 'vue';
import ArgumentContent from './ArgumentContent.vue';
import { changeExamination, createExamination, queryExaminationDetail, updateExamination } from '@/data/examination/examinationApi';
import { ElMessage, type FormInstance } from 'element-plus';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const shouldShowDetail = ref(false);
const { loading, wrapLoading } = useLoading();
const reviewForm = ref<examinationFormVo>({});
const emits = defineEmits(['initData']);

// 操作类型
const actionType = ref('add');
const formRef = ref<FormInstance | null>(null);

// dialog---title
const title = computed(() => {
  switch (actionType.value) {
    case 'add':
      return '新增论证';
    case 'edit':
      return '修改论证';
    case 'change':
      return '论证变更';
    default:
      return '';
  }
});

const disabledDate = (time: Date) => {
  return time.getTime() < new Date(reviewForm.value.startTime ?? '').getTime();
};

const rules: ElFormRules = reactive({
  reviewName: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
  reviewPlans: [{ required: true, message: '请输入评审内容', trigger: 'change' }],
  experts: [{ required: true, message: '请选择专家组长', trigger: 'change' }],
  expertMembers: [{ required: true, message: '请选择专家组员', trigger: 'change' }],
});
const getExaminationDetail = async (id: string) => {
  wrapLoading(async () => {
    await queryExaminationDetail(id).then((res) => {
      reviewForm.value = res?.data;
    });
  });
};

const cancelDialog = () => {
  formRef.value?.resetFields();
  shouldShowDetail.value = false;
  reviewForm.value = {};
  actionType.value = '';
};

const saveDialog = () => {
  wrapLoading(async () => {
    await formRef.value?.validate();
    const peopleData = [reviewForm.value.experts, ...(reviewForm.value.expertMembers ?? [])];
    if (peopleData.length % 2 === 0) return ElMessage.error('专家人数应为奇数');
    const params = {
      ...reviewForm.value,
      projectId: reviewForm.value?.projectId ?? userIdentity.value?.projectId,
      orgId: reviewForm.value?.orgId ?? userIdentity.value?.orgId,
    };
    switch (actionType.value) {
      case 'add':
        await createExamination(params).then(() => {
          ElMessage.success('新增成功');
          cancelDialog();
          emits('initData');
        });
        break;
      case 'edit':
        await updateExamination(reviewForm.value).then(() => {
          ElMessage.success('修改成功');
          cancelDialog();
          emits('initData');
        });
        break;
      case 'change':
        await changeExamination(reviewForm.value).then(() => {
          ElMessage.success('变更成功');
          cancelDialog();
          emits('initData');
        });
        break;
      default:
        return;
    }
  });
};

defineExpose<{
  open: (type: string, id: string) => void;
}>({
  open(type: string, id: string) {
    actionType.value = type;
    shouldShowDetail.value = true;
    if (type !== 'add') getExaminationDetail(id);
  },
});
</script>

<template>
  <DefaultDialog width="686" :title="title" v-model="shouldShowDetail" destroy-on-close :before-close="cancelDialog">
    <div class="w-full h-full px-10px">
      <el-form v-loading="loading" label-position="top" ref="formRef" :model="reviewForm" :rules="rules">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="名称" prop="reviewName">
              <el-input placeholder="请输入" v-model="reviewForm.reviewName" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startTime">
              <el-date-picker
                placeholder="年/月/日"
                style="width: 100%"
                value-format="YYYY-MM-DD"
                v-model="reviewForm.startTime"
                :disabled="actionType === 'edit'" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" prop="endTime">
              <el-date-picker
                placeholder="年/月/日"
                style="width: 100%"
                :disabled-date="disabledDate"
                value-format="YYYY-MM-DD"
                v-model="reviewForm.endTime"
                :disabled="actionType === 'edit'" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="论证内容" prop="reviewPlans">
              <ArgumentContent placeholder="请选择" v-model="reviewForm.reviewPlans" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="专家组长" prop="experts">
              <PeopleChangeType v-model="reviewForm.experts" :show-input="actionType !== 'edit'" type="INDUSTRY_EXPERT" :limit="1" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="专家组员" prop="expertMembers">
              <PeopleChangeType
                v-model="reviewForm.expertMembers"
                :show-input="actionType !== 'edit'"
                type="INDUSTRY_EXPERT"
                :selected-data="reviewForm.experts" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <el-button :disabled="loading" @click="cancelDialog">取 消</el-button>
      <el-button :disabled="loading" type="primary" @click="saveDialog">{{ actionType === 'add' ? '立即创建' : '确 定' }}</el-button>
    </template>
  </DefaultDialog>
</template>
