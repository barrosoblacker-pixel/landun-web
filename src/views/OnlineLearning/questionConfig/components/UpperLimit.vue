<template>
  <div v-if="sectionId" class="upperLimit" style="width: 60%">
    <div class="rowBox">
      <div class="rowBox_title">
        <div>
          <span style="color: #ff4b4b; margin-right: 5px">*</span>单日奖励上限
          <!-- <span class="rowBox_tip text-sm">相同问题重复答对不支持重复获得奖励，仅可获得一次奖励</span> -->
        </div>
        <div>
          <el-switch
            :disabled="!isUpdateConfig || !sectionInfo.isOwnSection || !isOpenReward"
            @change="updateConfig"
            v-model="configInfo.dayMaxFlag" />
        </div>
      </div>
      <div class="rowBox_rowContent">
        <div>
          <div>每人单日可获得奖励蓝盾币上限，达到上限后答题不再获得奖励</div>
          <span class="rowBox_tip text-sm">重大隐患奖励不受此限制，在线学习刷题、其他隐患问题上报均正常受限</span>
        </div>

        <div>
          <el-input-number
            @change="updateConfig"
            :disabled="!isUpdateConfig || !configInfo.dayMaxFlag || !sectionInfo.isOwnSection || !isOpenReward"
            :min="0"
            align="left"
            :controls="false"
            v-model="configInfo.dayMaxNum"
            placeholder="请输入"
            :precision="2"
            style="width: 200px" />
        </div>
      </div>
    </div>
    <div class="rowBox">
      <div class="rowBox_title">
        <div><span style="color: #ff4b4b; margin-right: 5px">*</span>每月账户支出上限</div>
      </div>
      <div class="rowBox_rowContent">
        <div>每月账户支出上限值，达到上限后涉及到的奖励不在发放</div>
        <div>
          <el-input-number
            @change="updateConfig"
            disabled
            :min="0"
            align="left"
            :controls="false"
            v-model="configInfo.monthExpenditureNum"
            placeholder="请输入"
            :precision="2"
            style="width: 200px" />
        </div>
      </div>
    </div>
  </div>
  <div v-else class="upperLimit" style="width: 60%">
    <el-empty :image-size="140" description="暂无数据" />
  </div>
</template>

<script setup>
import { inject, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
import { useSectionStore } from '@/store/sectionStore';
import { getRewardConfigService, getRewardPerByIdentityService, updateRewardConfigService } from '@/data/onlineLearningApi/studyDataConfigApi';

const { permissions } = storeToRefs(usePermissionStore());
const { orgList, sectionId } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const isUpdateConfig = ref(permissions.value?.includes('system:rewardConfigUpdate'));
const configInfo = ref({});
const isOpenReward = ref(false);

function initPageData() {
  if (sectionId.value) {
    sectionInfo.value = getCurOrgAndProjectId(2);
    const { projectId } = sectionInfo.value;
    getRewardConfigService({ orgId: sectionId.value, projectId }).then((res) => {
      configInfo.value = {
        ...(res?.data || {}),
      };
    });
    getPermission();
  }
}

function getPermission() {
  getRewardPerByIdentityService({ orgId: sectionId.value }).then((res) => {
    isOpenReward.value = res.data || false;
  });
}

function updateConfig() {
  updateRewardConfigService(configInfo.value)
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

<style lang="scss" scoped>
.upperLimit {
  width: 60%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 15px;
  .rowBox {
    display: flex;
    flex-direction: column;
    gap: 10px;
    &_title {
      font-size: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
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
