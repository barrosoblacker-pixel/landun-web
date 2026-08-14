<template>
  <div class="w-full h-full flex flex-col overflow-hidden">
    <div class="flex-1 overflow-hidden">
      <el-tabs v-model="activeName">
        <el-tab-pane :label="'测试题库'" name="testBank">
          <testBank :dataStatus="dataStatus" :id="dataId" />
        </el-tab-pane>
        <el-tab-pane :label="'题型设置'" name="scoreConfig">
          <questionTypeConfig :dataStatus="dataStatus" :detail-info="detailInfo" @updateDataMap="updateDataMap" />
        </el-tab-pane>
        <el-tab-pane :label="'考试设置'" name="rulesConfig">
          <testRuleConfig :dataStatus="dataStatus" :detail-info="submitDataMap" @updateDataMap="updateDataMap" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import testBank from './testBank.vue';
import questionTypeConfig from './questionTypeConfig.vue';
import testRuleConfig from './testRuleConfig.vue';
import { detailTestAndTypeApi, editTestAndTypeApi } from '@/data/onlineLearningApi/studyDataConfigApi';
const props = defineProps({
  dataId: {
    type: String,
    default: '',
  },
  dataStatus: {
    type: String,
    default: '',
  },
});
const detailInfo = ref({});
const activeName = ref('testBank');
const emit = defineEmits(['updateActiveStep']);
//初始化配置信息
function initConfigData() {
  getDetailInfo();
}
//测试配置数据模型
const submitDataMap = ref({});
function updateDataMap(type, data) {
  submitDataMap.value[type] = { ...data };
}
//提交数据
function submitData() {
  editTestAndTypeApi({ ...submitDataMap.value, courseId: props.dataId }).then(() => {
    getDetailInfo();
    ElMessage.success('操作成功!');
    emit('updateActiveStep');
  });
}
// 获取当前步骤配置详情
function getDetailInfo() {
  detailTestAndTypeApi({ courseId: props.dataId }).then((res) => {
    detailInfo.value = res.data || {};
    submitDataMap.value = { ...(res.data || {}) };
  });
}
defineExpose({
  submitData,
});
onMounted(() => {
  initConfigData();
});
</script>
<style scoped lang="scss"></style>
