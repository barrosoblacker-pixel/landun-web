<template>
  <DefaultDialog :title="'详情'" v-model="visible" width="600px" @close="handleClose">
    <el-scrollbar height="500" v-loading="loading">
      <div v-for="(item, index) in detailList" :key="index" class="mb-20px last:mb-0">
        <!-- 时间戳 -->
        <div class="text-#606266 text-14px mb-10px">{{ item.createTime || '-' }}</div>

        <!-- 信息卡片 -->
        <div class="bg-#F8F9FA rounded-8px p-20px">
          <el-row :gutter="20" class="mb-15px">
            <el-col :span="12">
              <div class="flex">
                <span class="text-#909399 flex-shrink-0">兑现蓝盾币：</span>
                <span class="text-#303133 font-medium">{{ item.deductionAmount || 0 }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="flex">
                <span class="text-#909399 flex-shrink-0">兑现人：</span>
                <span class="text-#303133 font-medium">{{ item.name || '-' }}</span>
              </div>
            </el-col>
          </el-row>

          <el-row :gutter="20" class="mb-15px">
            <el-col :span="12">
              <div class="flex">
                <span class="text-#909399 flex-shrink-0">奖励发放人：</span>
                <span class="text-#303133 font-medium">{{ item.createBy?.name || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="flex">
                <span class="text-#909399 flex-shrink-0">兑现日期：</span>
                <span class="text-#303133 font-medium">{{ item.settlementDate || '-' }}</span>
              </div>
            </el-col>
          </el-row>

          <div class="flex" :class="{ 'flex-col': item.sysFileBOList?.length > 0 }">
            <span class="text-#909399 mb-10px">兑现证明：</span>
            <FileUpload
              :limit="item?.sysFileBOList?.length"
              v-if="item.sysFileBOList?.length > 0"
              v-model="item.sysFileBOList"
              upload-type="picture"
              :disabled="true"
              :show-upload-btn="false"
              :show-file="true" />
            <div v-else>{{ '-' }}</div>
          </div>
        </div>
      </div>

      <!-- 无数据 -->
      <el-empty v-if="detailList.length === 0" :image-size="120" />
    </el-scrollbar>
  </DefaultDialog>
</template>

<script setup>
import { ref } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';

import { getDeductDetails } from '@/data/hazardReport/rewardDetailsApi';

import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();

const visible = ref(false);
const detailList = ref([]);

// 打开弹窗
const open = (row) => {
  visible.value = true;
  getDetails(row.identityId);
};

// 获取详情列表
const getDetails = (identityId) => {
  try {
    wrapLoading(async () => {
      const res = await getDeductDetails(identityId);
      detailList.value = res.data || [];
    });
  } catch (error) {
    console.error('获取详情失败:', error);
  }
};

const handleClose = () => {
  detailList.value = [];
};

defineExpose({
  open,
});
</script>

<style scoped lang="scss">
.max-h-600px {
  max-height: 600px;
}
</style>
