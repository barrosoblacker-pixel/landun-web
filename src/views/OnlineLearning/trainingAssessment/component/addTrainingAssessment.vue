<template>
  <!-- 新增/编辑培训考核 -->
  <DefaultDialog :title="dialogTitle" destroy-on-close append-to-body width="35vw" v-model="dialogVisible" @close="dialogClosed">
    <div style="padding-bottom: 30px" v-loading="loading">
      <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <!-- 培训名称 -->
          <el-col :span="24">
            <el-form-item label="培训名称" prop="trainingName">
              <el-input maxlength="50" v-model="formInfo.trainingName" placeholder="请输入培训名称" />
            </el-form-item>
          </el-col>

          <!-- 考核时间 -->
          <el-col :span="24">
            <el-form-item label="考核时间" prop="assessmentTime">
              <el-date-picker
                type="datetimerange"
                v-model="formInfo.assessmentTime"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm" />
            </el-form-item>
          </el-col>

          <!-- 奖励蓝盾币 -->
          <el-col :span="24">
            <el-form-item prop="rewardCoin" class="rewardCoin">
              <template #label>
                <div class="flex justify-between items-center w-full">
                  <div class="flex-1 flex">
                    <span>开启蓝盾币奖励</span>
                    <span class="text-[#999999] block pl-2">答对一题奖励蓝盾币数量</span>
                  </div>
                  <el-switch class="shrink-0" v-model="formInfo.rewardEnabled" />
                </div>
              </template>
              <div class="w-full">
                <el-input
                  v-model="formInfo.rewardCoin"
                  placeholder="请输入"
                  type="text"
                  :disabled="!formInfo.rewardEnabled"
                  @blur="handleBlurRewardCoin"
                  @input="handleInputRewardCoin">
                </el-input>
                <div class="text-gray-500 text-sm mt-1">如多选题发生漏选、错选均无奖励，必须完全答对才发放蓝盾币</div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();

import { addTraining, editTraining, getTrainingInfo } from '@/data/onlineLearningApi/trainingAssessment.js';

const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();

const dialogTitle = ref('新增');
const actionType = ref('add');

const emit = defineEmits(['refreshData', 'openQuestionConfig']);

// 表单数据
const formInfo = ref({
  id: '',
  projectId: '',
  orgId: '',
  trainingName: '',
  assessmentTime: [],
  rewardEnabled: true,
  rewardCoin: 0,
});

const rules = reactive({
  trainingName: [{ required: true, message: '请输入培训名称', trigger: 'blur' }],
  assessmentTime: [
    { required: true, message: '请选择考核时间', trigger: 'change' },
    {
      validator: (rule, value, callback) => {
        if (value && value.length === 2) {
          const start = new Date(value[0]).getTime();
          const end = new Date(value[1]).getTime();
          if (start >= end) {
            callback(new Error('开始时间必须早于结束时间'));
          } else {
            callback();
          }
        } else {
          callback();
        }
      },
      trigger: 'change',
    },
  ],
  rewardCoin: [
    {
      required: true,
      message: '请输入奖励币数',
      trigger: 'blur',
      validator: (rule, value, callback) => {
        if (formInfo.value.rewardEnabled) {
          if (!value && value !== 0) {
            callback(new Error('请输入奖励币数'));
          } else if (value < 0) {
            callback(new Error('奖励币数不能为负数'));
          } else {
            callback();
          }
        } else {
          callback();
        }
      },
    },
  ],
});

// 关闭弹窗重置
function dialogClosed() {
  dialogVisible.value = false;
  formRef.value?.resetFields();
  formInfo.value = {
    id: '',
    projectId: '',
    orgId: '',
    trainingName: '',
    assessmentTime: [],
    rewardEnabled: true,
    rewardCoin: 0,
  };
}

function createParams() {
  const [start, end] = formInfo.value.assessmentTime || [];
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return dateStr.length === 16 ? `${dateStr}:00` : dateStr;
  };

  return {
    id: actionType.value === 'edit' ? formInfo.value.id : '',
    projectId: formInfo.value.projectId || '',
    orgId: formInfo.value.orgId || '',
    name: formInfo.value.trainingName,
    status: 'DRAFT',
    dateStart: start ? formatDate(start) : '',
    dateEnd: end ? formatDate(end) : '',
    blueCoinFlag: formInfo.value.rewardEnabled ? '1' : '0',
    blueCoinScore: formInfo.value.rewardEnabled ? formInfo.value.rewardCoin || 0 : 0,
  };
}

const handleInputRewardCoin = (value) => {
  if (!value) return;
  const reg = /^[0-9]*([.][0-9]{0,2})?$/;
  if (!reg.test(value)) {
    formInfo.value.rewardCoin = value
      .replace(/[^\d.]/g, '')
      .replace(/(\..*)\./g, '$1')
      .replace(/^(\-)*(\d+)\.(\d\d).*$/, '$1$2.$3');
  }
};

// 失焦时：强制格式化为两位小数
const handleBlurRewardCoin = () => {
  if (formInfo.value.rewardCoin !== '' && formInfo.value.rewardCoin !== null && formInfo.value.rewardCoin !== undefined) {
    const num = parseFloat(formInfo.value.rewardCoin);
    if (!isNaN(num)) {
      formInfo.value.rewardCoin = num.toFixed(2);
    } else {
      formInfo.value.rewardCoin = '0.00';
    }
  } else {
    formInfo.value.rewardCoin = '0.00';
  }
};

// 提交表单
async function submitForm() {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (valid) {
      wrapLoading(async () => {
        submitLoading.value = true;
        try {
          const params = createParams();

          let res;
          if (actionType.value === 'add') {
            res = await addTraining(params);
          } else {
            res = await editTraining(params);
          }

          if (res?.code === 200) {
            ElMessage.success(actionType.value === 'add' ? '新增成功' : '修改成功');
            dialogVisible.value = false;

            if (actionType.value === 'add') {
              const newRow = {
                ...params,
                id: res.data,
                // activeState: 'DRAFT',
              };
              emit('openQuestionConfig', newRow);
            }

            emit('refreshData');
          } else {
            ElMessage.error(res?.data?.msg || res?.msg || '操作失败');
          }
        } catch (error) {
          console.error(error);
          ElMessage.error('操作失败，请重试');
        } finally {
          submitLoading.value = false;
        }
      });
    }
  });
}

// 暴露方法给父组件调用
defineExpose({
  showDialog: async (type, row = {}) => {
    actionType.value = type;
    dialogTitle.value = type === 'add' ? '新增培训考核' : '编辑培训考核';
    dialogVisible.value = true;

    formRef.value?.resetFields();

    const baseInfo = {
      id: '',
      projectId: row.projectId || '',
      orgId: row.orgId || '',
      trainingName: '',
      assessmentTime: [],
      rewardEnabled: true,
      rewardCoin: Number(formInfo.value.rewardCoin).toFixed(2),
    };

    if (type === 'edit' && row.id) {
      wrapLoading(async () => {
        try {
          const res = await getTrainingInfo(row.id);
          const detailData = res?.data || res;
          if (detailData) {
            formInfo.value = {
              id: detailData.id || row.id,
              projectId: detailData.projectId || row.projectId,
              orgId: detailData.orgId || row.orgId,
              trainingName: detailData.name || detailData.trainingName || '',
              assessmentTime: detailData.dateStart && detailData.dateEnd ? [detailData.dateStart, detailData.dateEnd] : [],
              rewardEnabled: detailData.blueCoinFlag === '1' || detailData.blueCoinFlag === 1 || detailData.rewardEnabled,
              rewardCoin: detailData.blueCoinScore.toFixed(2) || Number(formInfo.value.rewardCoin).toFixed(2),
            };
          } else {
            ElMessage.error('获取详情失败');
            dialogVisible.value = false;
          }
        } catch (error) {
          ElMessage.error(error);
        }
      });
    } else {
      formInfo.value = baseInfo;
    }
  },
});
</script>

<style scoped lang="scss">
.flex {
  display: flex;
}
.items-center {
  align-items: center;
}
.justify-between {
  justify-content: space-between;
}
.w-full {
  width: 100%;
}
.text-gray-500 {
  color: #6b7280;
}
.text-sm {
  font-size: 12px;
}
.mt-1 {
  margin-top: 4px;
}
.rewardCoin {
  width: 100% !important;
  :deep(.el-form-item__label) {
    width: 100% !important;
    display: flex;
    align-items: center;
  }
}
</style>
