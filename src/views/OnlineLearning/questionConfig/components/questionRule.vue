<template>
  <div class="questionConfig" style="width: 60%">
    <div class="rowBox">
      <div class="rowBox_title"><span style="color: #ff4b4b; margin-right: 5px">*</span>时长设定</div>
      <div class="rowBox_rowContent">
        <div>答题时长设定</div>
        <div>
          <el-select
            :disabled="userIdentity && !isUpdateConfig"
            @change="updateConfig"
            v-model="configInfo.answeringTime"
            placeholder="请选择"
            style="width: 200px">
            <el-option v-for="dict in ANSWERING_TIME" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </div>
      </div>
    </div>
    <div class="rowBox">
      <div class="rowBox_title"><span style="color: #ff4b4b; margin-right: 5px">*</span>多选题评分规则</div>
      <div class="rowBox_tip">单选题、判断题回答正确得全部分值，回答错误不得分</div>
      <div class="rowBox_rowContent">
        <div>
          <div>多选题漏选（即没有选全所有正确答案，选对一项可得分）</div>
          <div class="rowBox_tip">输入数值不能大于多选题型(2)分值/5；(最多支持输入两位小数)</div>
        </div>
        <div>
          <!-- <el-select
            :disabled="userIdentity && !isUpdateConfig"
            @change="updateConfig"
            v-model="configInfo.multipleChoiceQuestionsMissed"
            placeholder="请选择"
            style="width: 200px">
            <el-option v-for="dict in SCORE_SETTING" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select> -->
          <el-input
            :disabled="userIdentity && !isUpdateConfig"
            @change="multipleChoiceQuestionsMissedChange"
            v-model="configInfo.multipleChoiceQuestionsMissed"
            placeholder="输入值≤0.4"
            maxlength="50"
            style="width: 200px" />
        </div>
      </div>
      <!-- <div class="rowBox_rowContent">
        <div>多选题错选（即选择了错误的选项，选对一项可得分）</div>
        <div>
          <el-select
            :disabled="userIdentity && !isUpdateConfig"
            @change="updateConfig"
            v-model="configInfo.multipleChoiceQuestionIncorrect"
            placeholder="请选择"
            style="width: 200px">
            <el-option v-for="dict in SCORE_SETTING" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </div>
      </div> -->
      <div class="rowBox_rowContent">
        <div>不定项选择题（即没有选全所有正确答案，选对一项可得分）</div>
        <el-form-item>
          <el-select
            @change="updateConfig"
            :disabled="userIdentity && !isUpdateConfig"
            v-model="configInfo.indeterminate"
            placeholder="请选择"
            style="width: 200px">
            <el-option v-for="dict in objectToEnum(INDETERMINATE_QUESTION_SCORE_SETTING)" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>
      </div>
    </div>
    <div class="rowBox">
      <div class="rowBox_title"><span style="color: #ff4b4b; margin-right: 5px">*</span>超时处理</div>
      <!-- <div class="rowBox_tip">单选题、判断题回答正确得全部分值，回答错误不得分</div> -->
      <div class="rowBox_rowContent">
        <div>超出答题设定时长</div>
        <div>
          <el-select
            :disabled="userIdentity && !isUpdateConfig"
            @change="updateConfig"
            v-model="configInfo.setDuration"
            placeholder="请选择"
            style="width: 200px">
            <el-option v-for="dict in TIMEOUT_OPTS" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </div>
      </div>
      <div class="rowBox_rowContent" v-if="configInfo.setDuration == 1">
        <div>最长可超出答题时间。</div>
        <div>
          <el-select
            :disabled="userIdentity && !isUpdateConfig"
            @change="updateConfig"
            v-model="configInfo.maxOutTime"
            placeholder="请选择"
            style="width: 200px">
            <el-option v-for="dict in TIMEOUT_DURATION" :key="dict.value" :label="dict.label" :value="dict.value" />
          </el-select>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { watch, inject, ref } from 'vue';
import { objectToEnum } from '@/utils/utils';
import { ElMessage } from 'element-plus';
// SCORE_SETTING
import { TIMEOUT_DURATION, TIMEOUT_OPTS, INDETERMINATE_QUESTION_SCORE_SETTING, ANSWERING_TIME } from '../constants.js';
import { updateQuestionConfigService, getQuestionConfigService } from '@/data/onlineLearningApi/questionApi.js';
import { useUserStore } from '@/store/userStore.js';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { getCurOrgIdByIdentity } from '@/utils/section';
const { permissions } = storeToRefs(usePermissionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
// update_question_config
// 是否有权限更新答题配置
let isUpdateConfig = ref(permissions.value?.includes('questionConfigUpdate'));
const configInfo = ref({});
// 获取当前配置
function initPageData() {
  let { orgId, supervisionId } = getCurOrgIdByIdentity();
  let params = { orgId, supervisionId };
  if (!params?.orgId && !params?.supervisionId) {
    params = { accountId: userIdentity.value.id };
  }
  getQuestionConfigService(params).then((res) => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    let newVal = res?.data?.data || {};
    configInfo.value = {
      ...newVal,
      answeringTime: newVal?.answeringTime || '90', // 答题时间
      multipleChoiceQuestionsMissed: newVal?.multipleChoiceQuestionsMissed || 0.25, // 多选题漏选
      multipleChoiceQuestionIncorrect: newVal?.multipleChoiceQuestionIncorrect || '0', // 多选题错选
      setDuration: newVal?.setDuration || '0', // 超出设置时长
      maxOutTime: newVal?.maxOutTime || '10', // 最大答题时间
      indeterminate: newVal?.indeterminate || '0', // 不定项选择题（即没有选全所有正确
      // numberAnswers: newVal?.numberAnswers || '2', // 答题数量
      // scoreValue: newVal?.scoreValue || '1', // 分值
    };
  });
}
// 多选题漏选 校验
function multipleChoiceQuestionsMissedChange() {
  const maxSort = 0.4; // 规则配置写死
  const reg = /^(0|([1-9]\d*)(\.\d{1,2})?|0\.\d{1,2})$/;
  if (!reg.test(configInfo.value.multipleChoiceQuestionsMissed)) {
    ElMessage.error('请输入正整数或保留两位小数!');
    return;
  } else if (Number(configInfo.value.multipleChoiceQuestionsMissed) > maxSort) {
    ElMessage.error(`输入数值不能大于 ${maxSort}`);
    return;
  }
  updateConfig();
}
// 配置更新
function updateConfig() {
  updateQuestionConfigService(configInfo.value)
    .then(() => {
      ElMessage.success('操作成功!');
    })
    .finally(() => {
      initPageData();
    });
}
watch(
  () => orgList.value,
  () => {
    initPageData();
  },
  { deep: true, immediate: true }
);
defineExpose({
  initPageData,
});
</script>
<style scoped lang="scss">
.questionConfig {
  width: 60%;
  display: flex;
  flex-direction: column;
  gap: 15px;
  .rowBox {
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
