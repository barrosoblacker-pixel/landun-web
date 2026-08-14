<template>
  <div class="h-full w-full">
    <el-scrollbar class="h-full w-full">
      <div class="justify-center bg-[#f4f6fa] p-6 h-full">
        <div class="flex flex-col gap-4 w-full h-full">
          <!-- 基本信息 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">姓名：</el-text>
                  <el-text>{{ peopleInfo.name }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">性别：</el-text>
                  <el-text>{{ peopleInfo.sex == 'MAN' ? '男' : peopleInfo.sex == 'FEMALE' ? '女' : '-' }}</el-text>
                </div>
                <!-- <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">民族：</el-text>
                  <el-text>{{ peopleInfo.nation }}</el-text>
                </div> -->

                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">联系方式：</el-text>
                  <el-text>{{ peopleInfo.phone || peopleInfo.phoneNumber || '-' }}</el-text>
                </div>

                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">政治面貌：</el-text>
                  <el-text>{{ POLITICAL_STATUS_MAP[peopleInfo.politicalStatus] || '-' }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">部门：</el-text>
                  <el-text>{{ peopleInfo.departmentName }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">岗位：</el-text>
                  <el-text>{{ peopleInfo.postName }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">进场日期：</el-text>
                  <el-text>{{ peopleInfo.entryDate ? dayjs(peopleInfo.entryDate).format('YYYY-MM-DD') : '-' }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">出场日期：</el-text>
                  <el-text>{{ peopleInfo.exitDate ? dayjs(peopleInfo.exitDate).format('YYYY-MM-DD') : '-' }}</el-text>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { detailManageUserH5Service } from '@/data/responsibilitySystem/index';
import { POLITICAL_STATUS_MAP } from '../constants';
import { ref, onMounted } from 'vue';
import dayjs from 'dayjs';
import { useRoute } from 'vue-router';
// import defaultAvatar from '@/assets/images/default-avtor.png';
// import { defile } from '@/utils/jsencrypt';
const route = useRoute();
const personId = ref(route.query.personId);
const peopleInfo = ref({});

// const avatarUrl = computed(() => {
//   const fileObj = peopleInfo.value.photoFiles?.[0];
//   return fileObj?.filePath ? defile(fileObj?.filePath) : defaultAvatar;
// });

onMounted(async () => {
  if (personId.value) {
    const res = await detailManageUserH5Service({ id: personId.value });
    peopleInfo.value = res.data;
  }
});
</script>

<style lang="scss" scoped>
:deep(.el-scrollbar__view) {
  // margin: 16px 0;
  height: 100%;
}
.label-cursor {
  background: var(--el-color-primary);
  border-radius: 3px;
  box-shadow: 0 0 1px var(--el-color-primary);
  width: 4.5px;
  height: 1.5rem;
}
// .grid-table {
//   display: grid;
//   grid-template-columns: 1fr; /* 单列网格，适应内容 */
//   width: max-content; /* 宽度由内容决定 */
//   max-width: 100%; /* 最大不超过容器 */
//   overflow-x: auto; /* 超出内容可滚动 */
// }
</style>
