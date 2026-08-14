<template>
  <div v-if="sectionId" class="questionConfig" style="width: 60%">
    <div class="rowBox">
      <div class="h-40px bg-[#E2F0FE] flex items-center rounded-10px pl-10px mt-10px text-[#2988DD]">
        主要应用于在线学习快速刷题、专项练习、模拟考试内刷题奖励（注：相同问题重复刷题无奖励仅初次答对可得奖励）
      </div>
      <div class="rowBox_title">
        <div><span style="color: #ff4b4b; margin-right: 5px">*</span>快速刷题蓝盾币奖励</div>
        <div>
          <el-switch :disabled="!isUpdateConfig || !sectionInfo.isOwnSection || !isOpenReward" @change="updateConfig" v-model="configInfo.fastFlag" />
        </div>
      </div>
      <div class="rowBox_rowContent">
        <div>
          <div>答对一题奖励蓝盾币数量</div>
          <div class="rowBox_tip">如多选题发生漏选，错选均无奖励，必须完全答对。</div>
        </div>
        <div>
          <el-input-number
            @change="updateConfig"
            :disabled="!isUpdateConfig || !configInfo.fastFlag || !sectionInfo.isOwnSection || !isOpenReward"
            :min="0"
            align="left"
            :controls="false"
            v-model="configInfo.fastNum"
            placeholder="请输入"
            :precision="2"
            style="width: 200px" />
        </div>
      </div>
    </div>
    <div class="rowBox">
      <div class="rowBox_title">
        <div><span style="color: #ff4b4b; margin-right: 5px">*</span>专项练习蓝盾币奖励</div>
        <div>
          <el-switch
            :disabled="!isUpdateConfig || !sectionInfo.isOwnSection || !isOpenReward"
            @change="updateConfig"
            v-model="configInfo.specialProjectFlag" />
        </div>
      </div>

      <div class="rowBox_rowContent">
        <div>
          <div>答对一题奖励蓝盾币数量</div>
          <div class="rowBox_tip">如多选题发生漏选，错选均无奖励，必须完全答对。</div>
        </div>
        <div>
          <el-input-number
            @change="updateConfig"
            :disabled="!isUpdateConfig || !configInfo.specialProjectFlag || !sectionInfo.isOwnSection || !isOpenReward"
            :min="0"
            align="left"
            :controls="false"
            v-model="configInfo.specialProjectNum"
            placeholder="请输入"
            :precision="2"
            style="width: 200px" />
        </div>
      </div>
    </div>
    <div class="rowBox">
      <div class="rowBox_title">
        <div><span style="color: #ff4b4b; margin-right: 5px">*</span>模拟考试蓝盾币奖励</div>
        <div>
          <el-switch :disabled="!isUpdateConfig || !sectionInfo.isOwnSection || !isOpenReward" @change="updateConfig" v-model="configInfo.mockFlag" />
        </div>
      </div>

      <div class="rowBox_rowContent">
        <div>
          <div>答对一题奖励蓝盾币数量</div>
          <div class="rowBox_tip">如多选题发生漏选，错选均无奖励，必须完全答对。</div>
        </div>
        <div>
          <el-input-number
            @change="updateConfig"
            :disabled="!isUpdateConfig || !configInfo.mockFlag || !sectionInfo.isOwnSection || !isOpenReward"
            :min="0"
            align="left"
            :controls="false"
            v-model="configInfo.mockNum"
            placeholder="请输入"
            :precision="2"
            style="width: 200px" />
        </div>
      </div>
    </div>
  </div>
  <div v-else class="questionConfig" style="width: 60%">
    <el-empty :image-size="140" description="暂无数据" />
  </div>
</template>
<script setup>
import { watch, inject, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { getRewardConfigService, getRewardPerByIdentityService, updateRewardConfigService } from '@/data/onlineLearningApi/studyDataConfigApi';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { permissions } = storeToRefs(usePermissionStore());
const { orgList, sectionId } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
// 是否有权限更新配置
let isUpdateConfig = ref(permissions.value?.includes('system:rewardConfigUpdate'));
const configInfo = ref({});
// 获取当前配置
function initPageData() {
  if (sectionId.value) {
    sectionInfo.value = getCurOrgAndProjectId(2);
    let { projectId } = sectionInfo.value;
    getRewardConfigService({ orgId: sectionId.value, projectId }).then((res) => {
      let newVal = res?.data || {};
      configInfo.value = {
        ...newVal,
      };
    });
    getPermission();
  }
}
const isOpenReward = ref(false); //是否开启奖励
function getPermission() {
  getRewardPerByIdentityService({ orgId: sectionId.value }).then((res) => {
    isOpenReward.value = res.data || false;
  });
}
// 配置更新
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
<style scoped lang="scss">
.questionConfig {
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
      // font-weight: 600;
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
