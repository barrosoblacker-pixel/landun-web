<script setup lang="ts">
/**
 * @name 规则设置
 * @description 规则设置
 * @author renYangLong
 */

import { watch, ref } from 'vue';
// SCORE_SETTING
import { TIMEOUT_DURATION, TIMEOUT_OPTS, ANSWERING_TIME, ANSWER_LIMIT, ANSWER_MULTIPLE } from '../constants';
import type { ActivityRuleConfigVo } from '@/data/onlineLearningApi/eventManagementApi';
import { objectToEnum } from '@/utils/utils';
const configInfoRef = ref();
const props = defineProps<{
  modalValue: ActivityRuleConfigVo;
  isEnd: boolean;
  readOnly: boolean;
  maxSort: number;
}>();
// 初始化 configInfo，用 props.modalValue 的副本
const configInfo = ref<ActivityRuleConfigVo>({ ...props.modalValue });

// multipleChoiceQuestionsMissed 校验
const rulesTheWhole = {
  trigger: 'change',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  validator(_rule: any, _value: string, callback: (arg0: Error | undefined) => void) {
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
    // if (Number(_value) > Number(props.maxSort)) {
    //   callback(new Error(`输入数值不能大于 ${props.maxSort}`));
    //   return;
    // }
    callback(undefined);
  },
};

// 当父组件更新 modalValue 时，也更新本地 configInfo
watch(
  () => props.modalValue,
  (newVal) => {
    configInfo.value = { ...newVal };
    configInfo.value = {
      answeringTime: newVal.answeringTime || '90', // 答题时间
      multipleChoiceQuestionsMissed: newVal.multipleChoiceQuestionsMissed || 0.5, // 多选题漏选
      multipleChoiceQuestionIncorrect: newVal.multipleChoiceQuestionIncorrect || '0', // 多选题错选
      setDuration: newVal.setDuration || '0', // 超出设置时长
      maxOutTime: newVal.maxOutTime || '10', // 最大答题时间
      numberAnswers: newVal.numberAnswers || '0', // 答题数量
      scoreValue: newVal.scoreValue || '1', // 分值
      moneyNum: newVal.moneyNum || 0,
      moneyType: newVal.moneyType || false,
    };
    configInfoRef.value.clearValidate();
  }
);

defineExpose<{
  getConfigInfo: () => ActivityRuleConfigVo;
  validate: () => boolean;
}>({
  getConfigInfo() {
    if (configInfo.value.numberAnswers === '1') {
      // numberAnswers 次数为1时 不显示 scoreValue 且其值默认为1
      configInfo.value.scoreValue = '1';
    }
    return configInfo.value;
  },
  validate: () => {
    return configInfoRef.value.validate();
  },
});
</script>
<template>
  <div class="overflow-auto w-full h-full">
    <div class="questionConfig">
      <el-form class="w-full" label-position="top" ref="configInfoRef" :model="configInfo">
        <el-form-item class="w-full" label="时长设定" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>答题时长设定</div>
              <el-form-item prop="answeringTime" required :rules="{ required: true, message: '此项为必填项', trigger: 'change' }">
                <el-select :disabled="readOnly" v-model="configInfo.answeringTime" placeholder="请选择" style="width: 200px">
                  <el-option v-for="dict in objectToEnum(ANSWERING_TIME)" :key="dict.value" :label="dict.label" :value="dict.value" />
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
                <!-- <div class="rowBox_tip">输入数值不能大于，题型配置多选题分值/5；(最多支持输入两位小数)</div> -->
              </div>
              <el-form-item
                prop="multipleChoiceQuestionsMissed"
                :rules="[{ required: true, message: '此项为必填项', trigger: 'change' }, rulesTheWhole]">
                <el-input
                  :disabled="true"
                  v-model="configInfo.multipleChoiceQuestionsMissed"
                  placeholder="请输入分值"
                  maxlength="50"
                  style="width: 200px" />
              </el-form-item>
            </div>
            <!-- <div class="rowBox_rowContent">
              <div>多选题错选（即选择了错误的选项，选对一项可得分）</div>
              <el-form-item prop="multipleChoiceQuestionIncorrect" required :rules="{ required: true, message: '此项为必填项', trigger: 'change' }">
                <el-select :disabled="readOnly" v-model="configInfo.multipleChoiceQuestionIncorrect" placeholder="请选择" style="width: 200px">
                  <el-option v-for="dict in objectToEnum(SCORE_SETTING)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div> -->
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="答题次数" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>每人可答题次数</div>
              <el-form-item prop="numberAnswers" required :rules="{ required: true, message: '此项为必填项', trigger: 'change' }">
                <el-select :disabled="isEnd" v-model="configInfo.numberAnswers" placeholder="请选择" style="width: 200px">
                  <el-option v-for="dict in objectToEnum(ANSWER_LIMIT)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="多次答题分数取值" required v-show="configInfo.numberAnswers !== '1'">
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>如连续多次答题，最终分数取值</div>
              <el-form-item prop="scoreValue" required :rules="{ required: true, message: '此项为必填项', trigger: 'change' }">
                <el-select :disabled="readOnly" v-model="configInfo.scoreValue" placeholder="请选择" style="width: 200px">
                  <el-option v-for="dict in objectToEnum(ANSWER_MULTIPLE)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="超时处理" required>
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>超出答题设定时长</div>
              <el-form-item prop="setDuration" required :rules="{ required: true, message: '此项为必填项', trigger: 'change' }">
                <el-select :disabled="readOnly" v-model="configInfo.setDuration" placeholder="请选择" style="width: 200px">
                  <el-option v-for="dict in objectToEnum(TIMEOUT_OPTS)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div>
            <div class="rowBox_rowContent" v-if="configInfo.setDuration === '1'">
              <div>最长可超出答题时间</div>
              <el-form-item prop="maxOutTime" required :rules="{ required: true, message: '此项为必填项', trigger: 'change' }">
                <el-select :disabled="readOnly" v-model="configInfo.maxOutTime" placeholder="请选择" style="width: 200px">
                  <el-option v-for="dict in objectToEnum(TIMEOUT_DURATION)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="蓝盾币奖励" required>
          <div style="display: flex; position: absolute; top: -35px; right: 0">
            <el-switch :disabled="readOnly" v-model="configInfo.moneyType" />
          </div>
          <div class="rowBox">
            <div class="rowBox_rowContent" v-if="configInfo.moneyType">
              <div>
                <div>考核答对一题奖励蓝盾币数量</div>
                <div class="rowBox_tip">如多选题发生漏选，错选均无奖励，必须完全答对。</div>
              </div>
              <el-form-item prop="moneyNum" :rules="[{ required: true, message: '此项为必填项', trigger: 'change' }]">
                <el-input-number :controls="false" :precision="2" :disabled="readOnly" v-model="configInfo.moneyNum" :min="0" style="width: 200px" />
              </el-form-item>
            </div>
          </div>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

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
