<template>
  <div class="">
    <!-- 会议记录详情 -->
    <DrawerDialog :model-value="drawerVisible" direction="rtl" size="85%" close-on-click-modal append-to-body destroy-on-close @close="dialogClosed">
      <template #header>
        <!-- <div class="title">详情</div> -->
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <div class="detailContent">
        <div class="title">会议信息</div>
        <div class="meetBox">
          <el-row :gutter="20">
            <el-col :span="12" v-if="detailInfo.projectName">
              <div class="meetBox_item">
                <div class="label">项目名称：</div>
                <div class="value">{{ detailInfo.projectName || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12" v-if="detailInfo.orgCode">
              <div class="meetBox_item">
                <div class="label">标段号：</div>
                <div class="value">{{ detailInfo.orgCode || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="meetBox_item">
                <div class="label">关联会议通知：</div>
                <div class="value">{{ detailInfo.meetingName || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="meetBox_item">
                <div class="label">类型：</div>
                <div class="value">{{ globalMeetingTypeOptions.mapper[detailInfo.type] || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="meetBox_item">
                <div class="label">时间：</div>
                <div class="value">{{ detailInfo.meetingTime || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="meetBox_item">
                <div class="label">地点：</div>
                <div class="value">{{ detailInfo.place || '-' }}</div>
              </div>
            </el-col>
            <el-col
              :span="12"
              v-if="detailInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || detailInfo?.meetingType == 'SAFETY_TECHNICAL_BRIEFING'">
              <div class="meetBox_item">
                <div class="label">交底类型：</div>
                <div class="value">{{ detailInfo.infoType || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12" v-if="detailInfo?.meetingType == 'SAFETY_EDUCATION_TRAINING'">
              <div class="meetBox_item">
                <div class="label">组织部门：</div>
                <div class="value">{{ detailInfo.deptName || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="meetBox_item">
                <div class="label">主持人：</div>
                <div class="value">{{ detailInfo.hostName || '-' }}</div>
              </div>
            </el-col>
            <el-col
              :span="12"
              v-if="detailInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || detailInfo?.meetingType == 'SAFETY_TECHNICAL_BRIEFING'">
              <div class="meetBox_item">
                <div class="label">交底人：</div>
                <div class="value">{{ detailInfo.disclaimerName || '-' }}</div>
              </div>
            </el-col>
            <el-col
              :span="12"
              v-if="detailInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || detailInfo?.meetingType == 'SAFETY_TECHNICAL_BRIEFING'">
              <div class="meetBox_item">
                <div class="label">记录人：</div>
                <div class="value">{{ detailInfo.recordName || '-' }}</div>
              </div>
            </el-col>
            <!-- 仅施工身份有 -->
            <el-col :span="12" v-if="detailInfo?.invitedSupervisorName">
              <div class="meetBox_item">
                <div class="label">邀请监理单位人员：</div>
                <div class="value">{{ detailInfo.invitedSupervisorName || '-' }}</div>
              </div>
            </el-col>

            <el-col
              :span="12"
              v-if="detailInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || detailInfo?.meetingType == 'SAFETY_TECHNICAL_BRIEFING'">
              <div class="meetBox_item">
                <div class="label">参加对象及人数：</div>
                <div class="value">{{ detailInfo.personNum || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12" v-else>
              <div class="meetBox_item">
                <div class="label">参会人数：</div>
                <div class="value">{{ detailInfo.personNum || '-' }}</div>
              </div>
            </el-col>
            <el-col
              :span="24"
              v-if="detailInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || detailInfo?.meetingType == 'SAFETY_TECHNICAL_BRIEFING'">
              <div class="meetBox_item">
                <div class="label">主要交底内容：</div>
              </div>
              <div class="meetBox_item">
                <div class="value" v-html="detailInfo.content || '-'"></div>
              </div>
            </el-col>
            <el-col :span="24" v-else>
              <div class="meetBox_item">
                <div class="label">会议内容：</div>
              </div>
              <div class="meetBox_item" v-html="detailInfo.content || '-'"></div>
            </el-col>
          </el-row>
        </div>
        <div class="title">附件</div>
        <div class="fileBox">
          <el-table style="flex: 1" :data="detailInfo?.fileList || []" row-key="id" body-class="tableBox">
            <el-table-column show-overflow-tooltip label="文件名称" prop="name" align="center">
              <template #default="{ row }">
                <el-link type="primary" @click="handlePreview(row?.file?.filePath)">{{ row?.fileName ?? '-' }}</el-link>
              </template>
            </el-table-column>
            <el-table-column label="提交人" prop="userName" align="center" width="200">
              <template #default="{ row }">
                {{ row?.file?.createBy?.name || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="提交时间" prop="createTime" align="center" width="300">
              <template #default="{ row }">
                {{ row?.file?.createTime || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" width="200" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="downloadFn(row?.file || {})">下载</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { handlePreview } from '@/utils/file';
import { downloadFileByName } from '@/utils/utils';
import { detailMeetingRecordsService } from '@/data/safetyEducation';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { globalMeetingTypeOptions } from '@/enums/meeting';

const detailInfo = ref({});
//drawer-开关
const drawerVisible = ref(false);
function showDrawer(id) {
  if (id) {
    getDataDetail(id);
  }
  drawerVisible.value = true;
}
// 获取数据详情
function getDataDetail(id) {
  detailMeetingRecordsService({ id }).then((res) => {
    detailInfo.value = res.data || {};
    // 邀请监理单位人员
    detailInfo.value.invitedSupervisorName = (detailInfo.value.invitedSupervisor || [])?.map((item) => item?.fullName)?.join(',');
    // 主持人
    detailInfo.value.hostName = detailInfo.value?.hosts ? detailInfo.value?.hosts[0]?.fullName || null : null;
    // 交底人
    detailInfo.value.disclaimerName = detailInfo.value?.briefingPersons ? detailInfo.value?.briefingPersons[0]?.fullName || null : null;
    // 记录人
    detailInfo.value.recordName = detailInfo.value?.recordPersons ? detailInfo.value?.recordPersons[0]?.fullName || null : null;
    detailInfo.value.content = detailInfo.value.content.replace(/\n/g, '<br>');
  });
}
// 下载文件
function downloadFn(file) {
  let { filePath, fileName } = file;
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}
// drawer-关闭
function dialogClosed() {
  detailInfo.value = {};
  drawerVisible.value = false;
}
defineExpose({
  showDrawer,
});
</script>
<style>
.el-drawer__header {
  margin-bottom: 0 !important;
}
</style>
<style scoped lang="scss">
.detailContent {
  display: flex;
  flex-direction: column;
  padding: 0 15%;
  gap: 10px;
  .meetBox {
    background-color: #f2f2f2;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 15px;
    border-radius: 10px;
    .el-col {
      margin-bottom: 8px;
    }
    &_item {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      .label {
        width: auto;
      }
      .value {
        flex: 1;
      }
    }
    &_row {
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
    }
    &_row2 {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .meetingContent {
      display: flex;
      flex-direction: column;
    }
  }
}
</style>
