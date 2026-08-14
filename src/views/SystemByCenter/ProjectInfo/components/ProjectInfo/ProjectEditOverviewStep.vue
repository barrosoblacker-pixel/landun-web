<template>
  <section class="project-edit-step">
    <StepHeading title="工程概况" description="补充项目投资、工期及计划时间" />
    <el-row :gutter="24">
      <el-col v-for="field in amountFields" :key="field.key" :xs="24" :sm="12">
        <el-form-item :label="field.label" :prop="field.key">
          <el-input v-model="form[field.key]" maxlength="50" placeholder="请输入" />
        </el-form-item>
      </el-col>
      <el-col v-for="field in scheduleFields" :key="field.key" :xs="24" :sm="12">
        <el-form-item :label="field.label" :prop="field.key">
          <el-input v-model="form[field.key]" maxlength="50" placeholder="请输入" />
        </el-form-item>
      </el-col>
      <el-col :xs="24" :sm="12">
        <el-form-item label="（拟）开工时间" prop="startWorkTime">
          <el-date-picker v-model="form.startWorkTime" type="date" format="YYYY-MM-DD" value-format="x" placeholder="请选择" style="width: 100%" />
        </el-form-item>
      </el-col>
      <el-col :xs="24" :sm="12">
        <el-form-item label="（拟）交工时间" prop="handoverTime">
          <el-date-picker v-model="form.handoverTime" type="date" format="YYYY-MM-DD" value-format="x" placeholder="请选择" style="width: 100%" />
        </el-form-item>
      </el-col>
    </el-row>
  </section>
</template>

<script setup>
import StepHeading from './ProjectEditStepHeading.vue';

const form = defineModel('form', { type: Object, required: true });
const amountFields = [
  { key: 'projectEstimate', label: '工程概算（万元）' },
  { key: 'constructionCost', label: '建安费（万元）' },
  { key: 'contractPrice', label: '合同价（万元）' },
  { key: 'securityCosts', label: '安全生产费用（万元）' },
];
const scheduleFields = [
  { key: 'approveSchedule', label: '批准工期（月）' },
  { key: 'contractSchedule', label: '合同工期（月）' },
];
</script>

<style scoped>
.project-edit-step {
  min-height: 420px;
}
</style>
