<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { getTrainingInfo } from '@/data/onlineLearningApi/trainingAssessment.js';
import { computed, ref } from 'vue';
import dayjs from 'dayjs';

const { loading, wrapLoading } = useLoading();

// 弹窗显隐
const activityVisitable = ref(false);

const form = ref({});

// 标题固定为"详情"
const titleContent = computed(() => '培训考核详情');

const handleCancel = () => {
  form.value = {};
  activityVisitable.value = false;
};

// 获取详情数据
const getFormData = (data) => {
  if (data?.id) {
    wrapLoading(async () => {
      try {
        const res = await getTrainingInfo(data.id);
        const detailData = res?.data || res;
        if (detailData) {
          form.value = detailData;
        }
      } catch (error) {
        console.error('获取详情失败', error);
      }
    });
  }
};

// 暴露给父组件的打开方法
defineExpose({
  showWindow: (data) => {
    activityVisitable.value = true;
    form.value = {};
    getFormData(data);
  },
});
</script>

<template>
  <DefaultDialog
    style="min-height: 50vh"
    :title="titleContent"
    width="40vw"
    v-model="activityVisitable"
    destroy-on-close
    :before-close="handleCancel">
    <div class="detail-box" v-loading="loading">
      <!-- 培训名称 -->
      <el-row class="detail-item">
        <el-col :span="24" class="label">培训名称：{{ form.name || form.trainingName || '-' }}</el-col>
      </el-row>

      <!-- 考核时间 -->
      <el-row class="detail-item">
        <el-col :span="24" class="label"
          >考核时间： {{ dayjs(form.dateStart).format('YYYY-MM-DD HH:mm') }} 至 {{ dayjs(form.dateEnd).format('YYYY-MM-DD HH:mm') }}</el-col
        >
      </el-row>

      <!-- 奖励蓝盾币 -->
      <el-row class="detail-item">
        <el-col :span="24" class="label"
          >蓝盾币奖励：
          <span v-if="form.blueCoinFlag === '1' || form.blueCoinFlag === 1 || form.rewardEnabled">
            答对一题奖励 {{ form.blueCoinScore || form.rewardCoin || 0 }} 蓝盾币
          </span>
          <span v-else>-</span>
        </el-col>
      </el-row>

      <el-row class="detail-item">
        <el-col :span="12" class="label">创建人：{{ form.createBy?.name || form.createByName || '-' }}</el-col>
        <el-col :span="12" class="label">创建时间：{{ form.createTime || '-' }}</el-col>
      </el-row>
    </div>
  </DefaultDialog>
</template>
<style lang="scss" scoped>
.detail-box {
  width: 100%;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
}
.detail-item {
  padding: 12px 0;
  font-size: 15px;
  color: #333;
}
.flex {
  display: flex;
}
.justify-center {
  justify-content: center;
}
.pb-20px {
  padding-bottom: 20px;
}
.gap-10px {
  gap: 10px;
}
</style>
