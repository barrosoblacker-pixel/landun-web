<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 进/退场记录 -->
    <el-scrollbar v-loading="loading">
      <el-form class="px-40" ref="entryOrExitRef" :model="listData" label-position="right">
        <div class="bg p-5" v-for="(item, index) in listData" :key="index">
          <el-row :gutter="80">
            <el-col :span="12">
              <el-form-item label="项目名称：" prop="projectName">
                <el-text class="wrap-text">{{ item.in?.projectName || '-' }} </el-text>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="标段号：" prop="orgCode">
                <el-text class="wrap-text">{{ item.in?.orgCode || '-' }} </el-text>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="80">
            <el-col :span="12">
              <el-form-item label="施工队伍：" prop="constructionName">
                <el-text class="wrap-text">{{ item.in?.constructionName || '-' }} </el-text>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="施工班组：" prop="teamName">
                <el-text class="wrap-text">{{ item.in?.teamName || '-' }}</el-text>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="80">
            <el-col :span="12">
              <el-form-item label="作业工种：" prop="occupationName">
                <el-text class="wrap-text">{{ item.in?.occupationName || '-' }} </el-text>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="进/退场日期：" prop="recordTime">
                <el-text class="wrap-text">{{
                  `${item.in?.recordTime ? dayjs(item.in?.recordTime).format('YYYY-MM-DD ') : '-'} 至 ${item.out?.recordTime ? dayjs(item.out?.recordTime).format('YYYY-MM-DD ') : '-'}`
                }}</el-text>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </el-form>
      <el-empty v-if="!loading && listData.length == 0"></el-empty>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import dayjs from 'dayjs';
import { orgPersonEntryOrExitLog } from '@/data/ManMachineManage/PersonnelManagementPage';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;

const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const personnelId = computed(() => props.fatherPersonnelId);

const loading = ref(false);
const listData = ref([]);
// 获取记录
const getListData = async () => {
  try {
    loading.value = true;
    const resp = await orgPersonEntryOrExitLog({
      id: personnelId.value,
      orgId: orgId || '000000',
      projectId: projectId || '000000',
    });
    if (resp?.code === 200) {
      listData.value = resp?.data?.entryOrExitLogList || [];
    }
    // console.log('orgPersonEntryOrExitLog resp ===>', resp);
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  // 注 其他入口判断 关键词：textType
  if (personnelId.value) {
    getListData();
  }
});
</script>

<style lang="scss" scoped>
.bg {
  background-color: rgba(249, 249, 249, 1);
  border-radius: 10px;
  margin-bottom: 20px;
}
</style>
