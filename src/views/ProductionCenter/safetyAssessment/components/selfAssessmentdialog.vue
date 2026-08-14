<template>
  <!--  自评考核弹窗 -->
  <DefaultDialog width="23%" :title="title" v-model="drawerOpen" destroy-on-close style="padding: 0 10px" @close="cancel">
    <el-form v-loading="loading" v-if="title != '详情'" ref="checkFormRef" :model="form" :rules="rules" label-width="80px" label-position="top">
      <el-row :gutter="40">
        <el-col :span="24">
          <el-form-item label="考核名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入" clearable />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="40">
        <el-col :span="24">
          <el-form-item label="考核月份" prop="assessmentMonth">
            <el-date-picker class="!w-100%" v-model="form.assessmentMonth" type="month" value-format="YYYY-MM" placeholder="请选择" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer" style="text-align: center" v-if="title != '详情'">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submitCheckForm()" :disabled="loading">确定</el-button>
      </div>
    </template>
    <div v-if="title == '详情'">
      <el-row :gutter="40" v-loading="loading">
        <el-col :span="24">
          <div class="mb-4">
            <span class="font-bold">考核名称：</span>
            <span>{{ form.name }}</span>
          </div>
          <div class="mb-4">
            <span class="font-bold">考核月份：</span>
            <span>{{ form.assessmentMonth }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="mb-4">
            <span class="font-bold">创建人：</span>
            <span>{{ form.createBy?.name }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="mb-4">
            <span class="font-bold">创建时间：</span>
            <span>{{ form.createTime }}</span>
          </div>
        </el-col>
      </el-row>
    </div>
  </DefaultDialog>
</template>

<script setup>
import { assessmentNnameAdd, assessmentNnameUpdate, assessmentNnameDetail } from '@/data/safetyAssessment/index.js';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());

import { ref } from 'vue';
// const props = defineProps({
//   // 考核类型 建设 监理 施工
//   typeAssessment: {
//     type: String,
//     default: '',
//   },
// });
// 抛出事件给父组件刷新数据
const emit = defineEmits(['refreshList']);
const loading = ref(false);
const form = ref({
  name: '',
  assessmentMonth: '',
});
const rules = ref({
  name: [{ required: true, message: '请输入考核名称', trigger: 'change' }],
  assessmentMonth: [{ required: true, message: '请输入考核月份', trigger: 'change' }],
});
const drawerOpen = ref(false);

/** 取消按钮 */
const cancel = () => {
  loading.value = false;
  // reset();
  drawerOpen.value = false;
};
// 获取当前年份和月份
const year = ref(new Date().getFullYear());
const month = ref(new Date().getMonth() + 1);
// 打开抽屉
const title = ref('');
const openDrawer = (valTitle, row) => {
  form.value = {};
  title.value = valTitle;
  drawerOpen.value = true;
  if (row?.id) {
    loading.value = true;
    assessmentNnameDetail({ id: row.id }).then((res) => {
      form.value.name = res.data.name;
      form.value.assessmentMonth = res.data.assessmentMonth;
      form.value.id = res.data.id;
      form.value.orgId = res.data.orgId;
      form.value.projectId = res.data.projectId;
      form.value.assessmentType = res.data.assessmentType;
      if (valTitle == '详情') {
        form.value.createBy = res.data.createBy;
        form.value.createTime = res.data.createTime;
      }
      loading.value = false;
    });
  } else {
    form.value.name = year.value + '年度' + month.value + '月平安工地考核评价';
    // form.value.name = year.value + '年度' + month.value + '月平安工地考核评价';
  }
};
const checkFormRef = ref(null);
const submitCheckForm = () => {
  // 提交表单
  checkFormRef.value.validate((valid) => {
    if (valid) {
      loading.value = true;
      if (form.value.id) {
        assessmentNnameUpdate({ ...form.value }).then((res) => {
          ElMessage.success(res.msg);
          loading.value = false;
          // 刷新父组件数据
          emit('refreshList');
        });
      } else {
        //SELF_ASSESSMENT = "自评考核"; SUBORDINATE_EVALUATION = "下级考核";
        // 提交表单
        assessmentNnameAdd({
          ...form.value,
          assessmentType: 'SELF_ASSESSMENT',
          orgId: userIdentity.value?.orgId,
          projectId: userIdentity.value?.projectId,
        }).then((res) => {
          loading.value = false;
          ElMessage.success(res.msg);
          // 刷新父组件数据
          emit('refreshList');
        });
      }

      cancel();
    } else {
      console.log('校验失败');
    }
  });
};

defineExpose({
  openDrawer,
});
</script>

<style lang="scss" scoped></style>
