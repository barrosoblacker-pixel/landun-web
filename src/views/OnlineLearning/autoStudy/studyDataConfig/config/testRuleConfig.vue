<template>
  <div class="overflow-auto w-full h-full">
    <div class="questionConfig">
      <el-form class="w-full" label-position="top" ref="configInfoRef" :model="configInfo">
        <el-form-item class="w-full" label="时长设定" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>考试时长设定</div>
              <el-form-item prop="examDuration" required :rules="{ required: true, message: '此项为必填项', trigger: 'change' }">
                <el-select
                  :disabled="dataStatus == 'PUBLISHED'"
                  @change="changeFormData"
                  v-model="configInfo.examDuration"
                  placeholder="请选择"
                  style="width: 200px">
                  <el-option v-for="dict in objectToEnum(ANSWERING_TIME)" :key="dict.value" :label="dict.label" :value="Number(dict.value)" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="多选题评分规则" required>
          <div class="rowBox">
            <div class="rowBox_tip">单选题、判断题回答正确得全部分值，回答错误不得分</div>
            <div class="rowBox_rowContent">
              <div>
                <div>多选题漏选（即没有选全所有正确答案，选对一项可得分）</div>
                <div class="rowBox_tip">输入数值不能大于题型配置多选题分值/5；(最多支持输入两位小数)</div>
              </div>
              <el-form-item
                prop="multipleLackScore"
                required
                :rules="[{ required: true, message: '此项为必填项', trigger: 'change' }, rulesTheWhole]">
                <el-input
                  :disabled="dataStatus == 'PUBLISHED'"
                  v-model="configInfo.multipleLackScore"
                  placeholder="请输入分值"
                  maxlength="50"
                  @blur="changeFormData"
                  style="width: 200px" />
              </el-form-item>
            </div>
            <!-- <div class="rowBox_rowContent">
              <div>多选题错选（即选择了错误的选项，选对一项可得分）</div>
              <el-form-item prop="multipleErrorScore" required :rules="{ required: true, message: '此项为必填项', trigger: 'change' }">
                <el-select
                  :disabled="dataStatus == 'PUBLISHED'"
                  @change="changeFormData"
                  v-model="configInfo.multipleErrorScore"
                  placeholder="请选择"
                  style="width: 200px">
                  <el-option v-for="dict in objectToEnum(SCORE_SETTING)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div> -->
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="超时处理" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>超出答题设定时长</div>
              <el-form-item prop="timeoutHandle" required :rules="{ required: true, message: '此项为必填项', trigger: 'change' }">
                <el-select @change="changeFormData" disabled v-model="configInfo.timeoutHandle" placeholder="请选择" style="width: 200px">
                  <el-option v-for="dict in objectToEnum(TIMEOUT_OPTS)" :key="dict.value" :label="dict.label" :value="dict.value" />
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
import { objectToEnum } from '@/utils/utils';
//SCORE_SETTING,
import { TIMEOUT_OPTS, ANSWERING_TIME } from '@/views/OnlineLearning/perAss/constants';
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
const emit = defineEmits(['updateDataMap']);
const configInfo = ref({});
const rulesTheWhole = {
  trigger: 'change',
  validator(_rule, _value, callback) {
    // 空值不校验 会默认处理
    if (!_value) {
      callback(undefined);
      return;
    }
    const reg = /^(0|([1-9]\d*)(\.\d{1,2})?|0\.\d{1,2})$/;
    if (!reg.test(_value)) {
      callback(new Error('请输入正整数或保留两位小数'));
      return;
    }
    if (Number(_value) > Number(props.detailInfo?.questionType.multipleScore / 5)) {
      callback(new Error(`输入数值不能大于 ${Number(props.detailInfo?.questionType.multipleScore / 5)}`));
      return;
    }
    callback(undefined);
  },
};
//表单数据更新
function changeFormData() {
  emit('updateDataMap', 'exam', configInfo.value);
}
watch(
  () => props.detailInfo,
  (newVal) => {
    if (newVal) {
      configInfo.value = {
        ...(newVal?.exam || {}),
      };
    }
  }
);
</script>
<style scoped lang="scss">
.questionConfig {
  width: 60%;
  display: flex;
  flex-direction: column;
  gap: 15px;
  .rowBox {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
    &_title {
      // font-weight: 600;
      font-size: 16px;
    }
    &_tip {
      color: #9fa19f;
      line-height: 20px;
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
