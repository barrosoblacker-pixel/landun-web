<template>
  <section class="project-edit-step">
    <header class="step-heading">
      <span class="step-heading__bar"></span>
      <div>
        <h3>项目基本情况</h3>
        <p>完善项目主体及参建单位信息</p>
      </div>
    </header>

    <el-row :gutter="24">
      <el-col :xs="24" :sm="12">
        <el-form-item label="项目类型" prop="typeName">
          <el-input v-model="form.typeName" maxlength="50" placeholder="请输入项目类型" />
        </el-form-item>
      </el-col>
      <el-col :xs="24" :sm="12">
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="form.name" maxlength="50" placeholder="请输入项目名称" />
        </el-form-item>
      </el-col>
      <el-col :xs="24" :sm="12">
        <el-form-item label="项目监管单位（项目法人）" prop="regulatoryUnit">
          <el-autocomplete
            v-model="form.regulatoryUnit"
            :fetch-suggestions="fetchSuggestions"
            placeholder="请输入监管单位"
            clearable
            class="w-full" />
        </el-form-item>
      </el-col>
      <el-col :xs="24" :sm="12">
        <el-form-item label="建设单位（现场管理机构）" prop="zhbName">
          <el-input v-model="form.zhbName" maxlength="50" disabled placeholder="请输入建设单位" />
        </el-form-item>
      </el-col>
      <el-col :xs="24" :sm="12">
        <el-form-item label="设计单位" prop="designOrg">
          <el-input v-model="form.designOrg" maxlength="50" placeholder="请输入设计单位" />
        </el-form-item>
      </el-col>
      <el-col :xs="24" :sm="12">
        <el-form-item label="质量安全监督单位" prop="industrySuperUnit">
          <el-input v-model="form.industrySuperUnit" maxlength="50" disabled placeholder="请输入监督单位" />
        </el-form-item>
      </el-col>
    </el-row>

    <div class="readonly-title">合同段与参建单位</div>
    <el-row :gutter="24">
      <el-col v-for="item in unitFields" :key="item" :xs="24" :sm="12">
        <el-form-item :label="item">
          <el-input v-model="form.unitNum[item]" disabled placeholder="暂无数据" />
        </el-form-item>
      </el-col>
    </el-row>
  </section>
</template>

<script setup>
defineProps({
  fetchSuggestions: {
    type: Function,
    required: true,
  },
});

const form = defineModel('form', { type: Object, required: true });
const unitFields = ['施工合同段', '施工单位', '监理合同段', '监理单位'];
</script>

<style scoped>
.project-edit-step {
  min-height: 420px;
}

.step-heading {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 22px;
  padding-bottom: 14px;
  border-bottom: 1px solid #edf1f7;
}

.step-heading__bar {
  width: 3px;
  height: 18px;
  margin-top: 2px;
  border-radius: 3px;
  background: #2f80ff;
}

.step-heading h3,
.step-heading p {
  margin: 0;
}

.step-heading h3 {
  color: #1f2937;
  font-size: 16px;
}

.step-heading p {
  margin-top: 4px;
  color: #9ca3af;
  font-size: 12px;
}

.readonly-title {
  margin: 4px 0 16px;
  color: #4b5563;
  font-size: 14px;
  font-weight: 700;
}
</style>
