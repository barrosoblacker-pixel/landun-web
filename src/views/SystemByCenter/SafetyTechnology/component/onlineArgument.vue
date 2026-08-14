<template>
  <!-- 在线论证 -->
  <div>
    <DefaultDialog destroy-on-close :lock-scroll="false" :title="'在线论证'" v-model="visible" width="40%" class="min-h-2/4" @close="dialogClose">
      <div class="px-4">
        <el-form ref="formRef" :model="form" label-position="top" :rules="rules">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="名称" prop="reviewName">
                <el-input maxlength="50" clearable v-model="form.reviewName" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="开始日期" prop="startTime">
                <el-date-picker placeholder="年/月/日" style="width: 100%" value-format="YYYY-MM-DD" v-model="form.startTime" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="结束日期" prop="endTime">
                <el-date-picker
                  placeholder="年/月/日"
                  style="width: 100%"
                  :disabled-date="disabledDate"
                  value-format="YYYY-MM-DD"
                  v-model="form.endTime" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="论证内容" prop="reviewPlans">
                <el-input maxlength="50" disabled clearable v-model="form.reviewPlans[0].name" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item label="专家组长" prop="experts">
                <PeopleChangeType v-model="form.experts" type="INDUSTRY_EXPERT" :limit="1" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item label="专家组员" prop="expertMembers">
                <PeopleChangeType v-model="form.expertMembers" type="INDUSTRY_EXPERT" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" v-if="!addLoading">
          <el-button class="mr-5 w-20 h-9" @click="dialogClose">取 消</el-button>
          <el-button class="w-20 h-9" type="primary" @click="submitForm">立即创建</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, reactive } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import PeopleChangeType from '@/views/OnlineLetterReview/components/PeopleChangeType.vue';
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { createExamination } from '@/data/examination/examinationApi';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId } = userIdentity.value;
const emits = defineEmits(['updateList']);
const visible = ref(false);
const formRef = ref();
const form = reactive({
  endTime: '',
  startTime: '',
  reviewName: '',
  reviewPlans: [],
  experts: [],
  expertMembers: [],
});
const disabledDate = (time) => {
  return time.getTime() < new Date(form.startTime ?? '').getTime();
};
const rules = reactive({
  reviewName: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
  reviewPlans: [{ required: true, message: '请输入评审内容', trigger: 'change' }],
  experts: [{ required: true, message: '请选择专家组长', trigger: 'change' }],
  expertMembers: [{ required: true, message: '请选择专家组员', trigger: 'change' }],
});

const dialogClose = () => {
  visible.value = false;
  resetForm();
};
const resetForm = () => {
  if (!formRef.value) return;
  formRef.value.resetFields();
};
const submitForm = () => {
  const peopleData = [form.experts, ...(form.expertMembers ?? [])];
  if (peopleData.length % 2 === 0) return ElMessage.error('专家人数应为奇数');
  formRef.value?.validate((valid) => {
    if (valid) {
      form.orgId = orgId;
      updateTrrLoading(async () => {
        await createExamination({ ...form }).then((data) => {
          if (data) {
            ElMessage.success('新增成功');
          }
        });
        dialogClose();
        emits('updateList');
      });
    }
  });
};
function openDrawer(val, type) {
  const [arr] = val || [];
  if (!arr) return;
  const isSpecificConstruction = type === 'SPECIFIC_CONSTRUCTION';
  const file = isSpecificConstruction ? arr.schemeFile : arr.files?.[0];
  const obj = {
    id: arr.id,
    name: isSpecificConstruction ? arr.name : arr.fileName,
    type,
    url: file?.filePath,
  };
  form.reviewPlans.push(obj);
  visible.value = true;
}
defineExpose({
  openDrawer,
});
</script>
