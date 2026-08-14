<template>
  <div class="overflow-auto w-full h-full">
    <div class="questionTypeConfig">
      <div class="title-box">系统会根据当前考试设置规则结合当前测试题库自动生成课程测试试卷！</div>
      <el-form class="w-full" label-position="top" ref="configInfoRef" :model="formInfo">
        <el-form-item class="w-full" label="试卷分值设置" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>试卷总分</div>
              <el-form-item prop="questionScore">
                <el-select
                  :disabled="dataStatus == 'PUBLISHED'"
                  @change="changeFormData"
                  v-model="formInfo.totalScore"
                  placeholder="请选择"
                  style="width: 200px">
                  <el-option v-for="dict in totalOpts" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="试卷题型分值设置" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>单选题分值</div>
              <el-form-item prop="singleScore">
                <el-select
                  :disabled="dataStatus == 'PUBLISHED'"
                  @change="changeFormData"
                  v-model="formInfo.singleScore"
                  placeholder="请选择"
                  style="width: 200px">
                  <el-option v-for="dict in objectToEnum(SCORE_MAP)" :key="dict.value" :label="dict.label" :value="Number(dict.value)" />
                </el-select>
              </el-form-item>
            </div>
            <div class="rowBox_rowContent">
              <div>多选题分值</div>
              <el-form-item prop="multipleScore">
                <el-select
                  :disabled="dataStatus == 'PUBLISHED'"
                  @change="changeFormData"
                  v-model="formInfo.multipleScore"
                  placeholder="请选择"
                  style="width: 200px">
                  <el-option v-for="dict in objectToEnum(SCORE_MAP)" :key="dict.value" :label="dict.label" :value="Number(dict.value)" />
                </el-select>
              </el-form-item>
            </div>
            <div class="rowBox_rowContent">
              <div>判断题分值</div>
              <el-form-item prop="judgmentScore">
                <el-select
                  :disabled="dataStatus == 'PUBLISHED'"
                  @change="changeFormData"
                  v-model="formInfo.judgmentScore"
                  placeholder="请选择"
                  style="width: 200px">
                  <el-option v-for="dict in objectToEnum(SCORE_MAP)" :key="dict.value" :label="dict.label" :value="Number(dict.value)" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="题量设置" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>单选题题型数量</div>
              <el-form-item prop="singleNum">
                <el-select
                  :disabled="dataStatus == 'PUBLISHED'"
                  @change="changeFormData"
                  v-model="formInfo.singleNum"
                  placeholder="请选择"
                  style="width: 200px">
                  <el-option v-for="dict in objectToEnum(NUM_QUE_MAP)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div>
            <div class="rowBox_rowContent">
              <div>多选题题型数量</div>
              <el-form-item prop="multipleNum">
                <el-select
                  :disabled="dataStatus == 'PUBLISHED'"
                  @change="changeFormData"
                  v-model="formInfo.multipleNum"
                  placeholder="请选择"
                  style="width: 200px">
                  <el-option v-for="dict in objectToEnum(NUM_QUE_MAP)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div>
            <div class="rowBox_rowContent">
              <div>判断题题型数量</div>
              <el-form-item prop="judgmentNum">
                <el-select
                  :disabled="dataStatus == 'PUBLISHED'"
                  @change="changeFormData"
                  v-model="formInfo.judgmentNum"
                  placeholder="请选择"
                  style="width: 200px">
                  <el-option v-for="dict in objectToEnum(NUM_QUE_MAP)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>
<script setup>
import { ref, watch } from 'vue';
import { SCORE_MAP, NUM_QUE_MAP } from '@/views/OnlineLearning/perAss/constants';
import { objectToEnum } from '@/utils/utils';
const props = defineProps({
  detailInfo: {
    type: Object,
    default: () => {},
  },
  dataStatus: {
    type: String,
    default: '',
  },
});
const formInfo = ref({});
const emit = defineEmits(['updateDataMap']);
const totalOpts = ref([
  {
    label: '100分',
    value: 100,
  },
  {
    label: '120分',
    value: 120,
  },
]);
//表单数据更新
function changeFormData() {
  emit('updateDataMap', 'questionType', formInfo.value);
}
watch(
  () => props.detailInfo,
  (newVal) => {
    if (newVal) {
      formInfo.value = { ...(newVal?.questionType || {}) };
    }
  }
);
</script>
<style scoped lang="scss">
.questionTypeConfig {
  .title-box {
    color: #409eff;
  }

  width: 60%;
  display: flex;
  flex-direction: column;
  gap: 15px;
  .rowBox {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
    &_title {
      font-size: 16px;
    }
    &_total {
      position: absolute;
      top: -34px;
      right: 0;
      color: #606266;
    }
    &_rowContent {
      display: flex;
      justify-content: space-between;
      border: 1px solid #e8e8e8;
      padding: 12px;
      border-radius: 6px;
      align-items: center;
    }
  }
}
</style>
