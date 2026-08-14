<template>
  <div class="w-screen h-screen">
    <el-scrollbar>
      <div class="flex flex-row justify-center bg-[#f4f6fa] p-6">
        <div class="flex flex-col gap-4 w-full h-full">
          <!-- 基本信息 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="position-relative flex flex-col">
                <div class="flex flex-col items-center gap-4">
                  <el-image class="w-24" :src="avatarUrl" :preview-src-list="[avatarUrl]"></el-image>
                </div>
                <div v-if="equipmentInfo.lease" class="position-absolute top-24 left-25">
                  <el-image class="w-12" :src="zuImg"></el-image>
                </div>
              </div>

              <!-- lease:true 是租赁 -->
              <div class="mt-4">
                <el-text class="text-[18px] font-bold">{{ equipmentInfo.name }}</el-text>
              </div>
              <el-divider direction="horizontal" border-style="dashed"></el-divider>
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>基本信息</el-text>
                  </div>
                </div>

                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">设备类型：</el-text>
                  <el-text>{{ equipmentInfo.typeName }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">生产厂家：</el-text>
                  <el-text>{{ equipmentInfo.manufacturer ?? '-' }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">出厂日期：</el-text>
                  <el-text>{{ dayjs(equipmentInfo.manufacturingDate).format('YYYY-MM-DD') }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">使用年限：</el-text>
                  <el-text>{{ equipmentInfo.serviceLife ?? '-' }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">设备编号：</el-text>
                  <el-text>{{ equipmentInfo.num ?? '-' }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">设备代码：</el-text>
                  <el-text>{{ equipmentInfo.code ?? '-' }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">规格型号：</el-text>
                  <el-text>{{ equipmentInfo.model ?? '-' }}</el-text>
                </div>

                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">设备负责人：</el-text>
                  <el-text>{{ equipmentInfo.dutyPersonName }}</el-text>
                </div>
                <template v-for="field in displayFields" :key="field.key">
                  <div class="flex flex-row justify-between" v-if="field.key === 'operator' && equipmentInfo[field.key]?.length">
                    <el-text class="min-w-32"> {{ field.label }}</el-text>
                    <el-text>{{ equipmentInfo[field.key].map((item) => item.fullName).join(', ') }}</el-text>
                  </div>
                  <div class="flex flex-row justify-between" v-else-if="equipmentInfo[field.key]">
                    <el-text class="min-w-32"> {{ field.label }}</el-text>
                    <el-text>{{ equipmentInfo[field.key] }}</el-text>
                  </div>
                </template>
                <!-- <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">操作人员：</el-text>
                  <el-text>{{ equipmentInfo.userOperator ?? '-' }}</el-text>
                </div> -->
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">安拆方案：</el-text>
                  <el-text
                    v-if="equipmentInfo.dismantlingPlanName"
                    class="!text-[#3F97F8]"
                    @click="showPdfOrPng(equipmentInfo.dismantlingPlanFiles[0]?.filePath ?? '-')"
                    >{{ equipmentInfo.dismantlingPlanName }}</el-text
                  >
                  <el-text v-else>-</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">出租单位名称：</el-text>
                  <el-text>{{ equipmentInfo.rentalUnitName ?? '-' }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">承租单位名称：</el-text>
                  <el-text>{{ equipmentInfo.lesseeName ?? '-' }}</el-text>
                </div>
                <div class="flex flex-row justify-between">
                  <el-text class="min-w-32">进场日期：</el-text>
                  <el-text>{{ dayjs(equipmentInfo.inTime).format('YYYY-MM-DD') }}</el-text>
                </div>
                <!-- <template v-for="field in displayFields" :key="field.key">
                  <div class="flex flex-row justify-between" v-if="field.key === 'operator' && equipmentInfo[field.key]?.length">
                    <el-text class="min-w-32"> {{ field.label }}</el-text>
                    <el-text>{{ equipmentInfo[field.key].map((item) => item.fullName).join(', ') }}</el-text>
                  </div>
                  <div class="flex flex-row justify-between" v-else-if="equipmentInfo[field.key]">
                    <el-text class="min-w-32"> {{ field.label }}</el-text>
                    <el-text>{{ equipmentInfo[field.key] }}</el-text>
                  </div>
                </template> -->
              </div>
            </div>
          </el-card>
          <!-- 设备资料 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>设备资料</el-text>
                  </div>
                </div>
                <div>
                  <div class="mb-2" v-for="(item, index) in equipmentInfo.deviceFiles" :key="index">
                    <p class="!text-[#3F97F8]" @click="showPdfOrPng(item.filePath)">{{ item.fileName }}</p>
                    <p>{{ item.createBy?.name }},于{{ item.createTime }}上传</p>
                  </div>
                </div>
              </div>
            </div>
          </el-card>
          <!-- 设备验收 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>设备验收</el-text>
                  </div>
                </div>
                <el-table :data="equipmentInfo?.deviceAcceptances">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="验收日期" prop="checkTime" min-width="100">
                    <template #default="{ row }">
                      {{ dayjs(row.checkTime).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>
                  <el-table-column label="验收结论">
                    <template #default="{ row }">
                      {{ row.results == true ? '通过' : '不通过' }}
                    </template>
                  </el-table-column>
                  <el-table-column label="验收人" prop="checkUserName"></el-table-column>
                  <el-table-column label="项目名称" min-width="150" prop="projectName"></el-table-column>
                  <el-table-column label="标段号" min-width="150" prop="orgCode"></el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 设备维保信息 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-4">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>设备维保信息</el-text>
                  </div>
                </div>
                <el-table :data="equipmentInfo.deviceMaintains">
                  <el-table-column label="序号">
                    <template #default="{ $index }">
                      {{ $index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column label="保养日期" prop="maintainTime" min-width="100">
                    <template #default="{ row }">
                      {{ dayjs(row.maintainTime).format('YYYY-MM-DD') }}
                    </template>
                  </el-table-column>
                  <el-table-column label="维保类型">
                    <template #default="{ row }">
                      {{ maintenanceMap[row?.type] || '-' }}
                    </template>
                  </el-table-column>
                  <el-table-column label="维保人" prop="maintainUserName"></el-table-column>
                  <el-table-column label="项目名称" min-width="150" prop="projectName"></el-table-column>
                  <el-table-column label="标段号" min-width="150" prop="orgCode"></el-table-column>
                </el-table>
              </div>
            </div>
          </el-card>
          <!-- 工作经历 -->
          <!-- <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-2">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>工作经历</el-text>
                  </div>
                </div>
                <div v-for="(item, index) in equipmentInfo?.deviceWorkExperiences" :key="index">
                  <p class="!mb-2 text-[#606266]" v-if="index == 0">当前进场</p>
                  <p class="!mb-2 text-[#606266]" v-if="index == 1">历史工作经历</p>
                  <p>项目名称：{{ item.projectName }}</p>
                  <p>标段号：{{ item.orgCode }}</p>
                  <p>单位名称：{{ item.orgName }}</p>

                  <p>进场时间：{{ dayjs(item.inTime).format('YYYY-MM-DD') }}</p>
                  <el-divider direction="horizontal" border-style="dashed"></el-divider>
                </div>
              </div>
            </div>
          </el-card> -->
          <!-- 工作经历 -->
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-2">
                <div class="flex flex-row h-6">
                  <div class="flex gap-2">
                    <el-text class="label-cursor"></el-text>
                    <el-text>进/退场记录</el-text>
                  </div>
                </div>
                <div v-for="(item, index) in equipmentInfo?.entryOrExitLogList" :key="index">
                  <p>项目名称：{{ item.in.projectName }}</p>
                  <p>标段号：{{ item.in.orgCode }}</p>
                  <p>
                    进/退场时间：{{ item.in?.recordTime ? dayjs(item.in?.recordTime).format('YYYY-MM-DD ') : '-' }}至{{
                      item.out?.recordTime ? dayjs(item.out?.recordTime).format('YYYY-MM-DD ') : '-'
                    }}
                  </p>
                  <el-divider direction="horizontal" border-style="dashed"></el-divider>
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
import zuImg from '@/assets/images/zu.svg?url';
import defaultAvatar from '@/assets/images/default-avtor.png';
import { goOrgDeviceQRDetail } from '@/data/ManMachineManage/deviceManage';
import { ref, onMounted, computed } from 'vue';
import { defile } from '@/utils/jsencrypt';
import { useRoute } from 'vue-router';
import { maintenanceMap } from '../constants';
import { pdfViewByType } from '@/utils/utils';
import { useAppStore } from '@/store/app';
const { updateIsShowViewer, updateUrlList } = useAppStore();
import dayjs from 'dayjs';
const route = useRoute();
const deviceId = ref(route.query.deviceId);

const avatarUrl = computed(() => {
  const photos = equipmentInfo.value.photos;
  const fileObj = Array.isArray(photos) && photos.length > 0 ? photos[0] : null;
  return fileObj?.filePath ? defile(fileObj.filePath) : defaultAvatar;
});
const equipmentInfo = ref({
  photos: [], //设备基本信息
  deviceFiles: [], //设备资料
  deviceAcceptances: [], //设备验收
  deviceMaintains: [], //设备维保信息
  // deviceWorkExperiences: [], //工作经历
  entryOrExitLogList: [], //进场退场记录
});

const displayFields = [
  { key: 'operator', label: '操作人员：' },
  // { key: 'dismantlingPlanName', label: '安拆方案：' },
  // { key: 'rentalUnitName', label: '出租单位名称：' },
  // { key: 'lesseeName', label: '承租单位名称：' },
];
const showPdfOrPng = (url) => {
  if ((defile(url).match(/\.([^.]*)$/)?.[1] || '') === 'pdf') {
    pdfViewByType({ file: defile(url), page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(defile(url).match(/\.([^.]*)$/)?.[1] || '')) {
    updateUrlList([defile(url)]);
    updateIsShowViewer(true);
  } else ElMessage.warning('暂不支持预览');
};
onMounted(() => {
  goOrgDeviceQRDetail({ id: deviceId.value }).then((res) => {
    equipmentInfo.value = res.data;
  });
});
</script>

<style lang="scss" scoped>
.label-cursor {
  background: var(--el-color-primary);
  border-radius: 3px;
  box-shadow: 0 0 1px var(--el-color-primary);
  width: 4.5px;
  height: 1.5rem;
}
</style>
