<template>
  <!-- 全局配置 -->
  <DefaultDialog title="全局配置" v-model="modelOpen" width="600px" destroy-on-close :before-close="closeConfig">
    <el-form :model="globalConfig" ref="formRef" :rules="rules" label-position="top" :disabled="readonly">
      <el-form-item label="重复审批策略" prop="duplicateApprovalStrategy">
        <el-select v-model="globalConfig.duplicateApprovalStrategy" placeholder="请选择" clearable style="width: 100%; margin: 8px 0">
          <el-option v-for="item in STRATEGY_OPTS_ENUM" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item prop="type" label="">
        <el-checkbox
          v-model="globalConfig.type"
          :true-value="'true'"
          :false-value="'false'"
          label="被退回节点再次通过时直接回到退回节点"
          style="padding: 0; margin: 5px" />
      </el-form-item>
      <el-form-item label="节点超时审批提醒" prop="remark" label-position="left">
        <el-switch v-model="globalConfig.remark" :active-value="'true'" @change="switchChange" :inactive-value="'false'" />
      </el-form-item>
      <template v-if="globalConfig.remark === 'true'">
        <el-form-item prop="timeout" label="" class="pl-30px">
          超过<el-input
            type="number"
            v-model="globalConfig.timeout"
            :min="0"
            :max="24"
            @input="(val) => handleInput(val, 'timeout')"
            class="innerInput" />
          小时未审批时提醒审批人
        </el-form-item>
        <el-form-item prop="reminderStatus" label="" class="pl-30px">
          <el-radio-group v-model="globalConfig.reminderStatus" class="flex flex-col justify-center">
            <el-radio value="REMINDER_STATUS_ONE">只提醒一次</el-radio>
            <el-radio value="REMINDER_STATUS_TWO">重复提醒</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="globalConfig?.reminderStatus == 'REMINDER_STATUS_TWO'" prop="repeatedReminderTime" label="" class="pl-30px">
          每间隔
          <el-input
            type="number"
            :min="0"
            :max="24"
            v-model="globalConfig.repeatedReminderTime"
            @input="(val) => handleInput(val, 'repeatedReminderTime')"
            style="width: 80px; margin: 0 5px" />
          小时未审批时提醒审批人
        </el-form-item>
      </template>
    </el-form>
  </DefaultDialog>
</template>
<script setup>
import { reactive, ref } from 'vue';
import { useGlobalAuditStore } from '@/store/globalAudit';
import { debounce } from 'lodash';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { storeToRefs } from 'pinia';
import { STRATEGY_OPTS_ENUM } from '@/enums/processApproval';
const approverStore = useGlobalAuditStore();
const { globalConfig } = storeToRefs(approverStore);
const formRef = ref();
// dialog开关
const modelOpen = ref(false);
defineProps({
  readonly: { type: Boolean, default: () => false },
});

// 整数验证器
const integerValidator = (rule, value, callback) => {
  console.log('integerValidator value ===>', value);
  // 检查是否为空值（包括空字符串、null、undefined）
  if (value === '' || value === null || value === undefined) {
    callback(new Error('此项为必填项'));
    return;
  }
  // 转换为数字
  const numValue = Number(value);
  // 检查是否为有效数字
  if (isNaN(numValue)) {
    callback(new Error('必须是大于等于0的整数'));
    return;
  }
  // 检查是否为整数且大于等于0
  if (!Number.isInteger(numValue) || numValue < 0 || numValue > 24) {
    callback(new Error('必须是大于等于0且小于等于24的整数'));
    return;
  }
  callback();
};

const rules = reactive({
  remark: {
    required: true,
    message: '此项为必填项',
    trigger: 'change',
  },
  timeout: {
    required: true,
    trigger: 'change',
    validator: integerValidator,
  },
  reminderStatus: {
    required: true,
    message: '此项为必填项',
    trigger: 'change',
  },
  repeatedReminderTime: {
    required: true,
    trigger: 'change',
    validator: integerValidator,
  },
  type: {
    required: true,
    message: '此项为必填项',
    trigger: 'blur',
  },
  duplicateApprovalStrategy: {
    required: true,
    message: '此项为必填项',
    trigger: 'change',
  },
});
const closeConfig = async () => {
  const value = await formRef.value.validate();
  if (!value) return;
  modelOpen.value = false;
};

// 超时审批提醒改变
const switchChange = (val) => {
  if (val === 'false') {
    approverStore.$patch((state) => {
      state.globalConfig.timeout = undefined;
      state.globalConfig.reminderStatus = undefined;
      state.globalConfig.repeatedReminderTime = undefined;
    });
  }
};

const handleInput = debounce((val, node) => {
  if (isNaN(Number(val))) {
    if (node === 'timeout') {
      approverStore.$patch((state) => {
        state.globalConfig.timeout = 0;
      });
    } else {
      approverStore.$patch((state) => {
        state.globalConfig.repeatedReminderTime = 0;
      });
    }
  }
}, 500);

defineExpose({
  open: () => (modelOpen.value = true),
});
</script>
<style scoped lang="scss">
.innerInput {
  width: 80px;
  margin: 0 5px;
}

:deep(.el-form-item) {
  margin-top: -10px;
  margin-bottom: 14px;
}

:deep(.el-radio) {
  width: 100%;
  margin: 0 0 0 0;
}
</style>
