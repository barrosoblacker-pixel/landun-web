<template>
  <section class="project-edit-step">
    <StepHeading title="工程规模" description="填写路线指标，并按工程类型补充规模数据" />

    <el-row :gutter="24">
      <el-col v-for="field in metricFields" :key="field.key" :xs="24" :sm="12">
        <el-form-item :label="field.label" :prop="field.key">
          <el-input v-model="form[field.key]" maxlength="50" placeholder="请输入" />
        </el-form-item>
      </el-col>
    </el-row>

    <EngineeringGroup v-model:form="form" :items="firstGroup" />
    <EngineeringGroup v-model:form="form" :items="secondGroup" />
  </section>
</template>

<script setup>
import EngineeringGroup from './ProjectEditScaleGroup.vue';
import StepHeading from './ProjectEditStepHeading.vue';
import projectConfig from './projectConfig';

const form = defineModel('form', { type: Object, required: true });
const { typeLabelMap, config, bridgeTypeList, channelTypeList, tunnelTypeList, portTypeList } = projectConfig;

const metricFields = [
  { key: 'constructionMileage', label: '建设里程（km）' },
  { key: 'designSpeed', label: '设计时速（km/h）' },
  { key: 'roadWidth', label: '路基宽度（m）' },
  { key: 'bridgeRatio', label: '桥隧比例（%）' },
];

function createGroupItem(key, label, types) {
  return {
    key,
    label,
    types,
    labels: typeLabelMap,
    fields: config[key].fields,
  };
}

const firstGroup = [createGroupItem('bridge', '桥梁工程', bridgeTypeList), createGroupItem('channel', '航道工程', channelTypeList)];
const secondGroup = [createGroupItem('tunnel', '隧道工程', tunnelTypeList), createGroupItem('port', '港口工程', portTypeList)];
</script>

<style scoped>
.project-edit-step {
  min-height: 420px;
}
</style>
