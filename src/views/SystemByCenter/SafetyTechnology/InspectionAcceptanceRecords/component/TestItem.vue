<template>
  <div class="rightContent" v-loading="loading">
    <div class="infoBox">
      <!-- <div class="title">
        <div class="left">
          <div class="text-[15px]">安全检测/验收项目</div>
        </div>
      </div> -->
      <el-scrollbar height="80vh">
        <!-- 检测项目列表 -->
        <div class="infoBox_projectList" v-if="inspectProjectList?.length">
          <div class="infoBox_projectList_card" v-for="(project, index) in inspectProjectList || []" :key="index">
            <div class="title">
              <div class="left">
                {{ project.name || '-' }}
              </div>
            </div>
            <!-- 检测内容列表 -->
            <div class="contentList">
              <div class="contentList_card" v-for="(content, index2) in project?.contentList || []" :key="index2">
                <!-- 指标列表 -->
                <indicatorList :indicatorList="content" />
              </div>
              <div class="flex justify-between items-center py-[5px] px-[12px]">
                <div @click="viewRecord(project)" class="cursor-pointer" v-permission="'system:acceptanceRecords:viewAcceptanceRecord'">
                  检测/验收记录：<el-text type="primary">{{ project.checkNum || 0 }}</el-text>
                </div>
                <el-text @click="viewResults(project)" type="primary" class="cursor-pointer" v-permission="'system:acceptanceRecords:addResult'"
                  >添加检测/验收结果</el-text
                >
              </div>
            </div>
          </div>
          <!-- 检测/验收结果 -->
          <TestResults ref="testResultsRef" :inspectRecord="curActiveRecord" @update="initComponentData(curActiveRecord)" />
          <!-- 检测/验收记录 -->
          <TestRecord ref="testRecord" @update="initComponentData(curActiveRecord)" :inspectRecord="curActiveRecord" />
        </div>
        <div v-else>
          <el-empty description="暂无数据" />
        </div>
      </el-scrollbar>
    </div>
  </div>
</template>
<script setup>
import TestResults from './TestResults.vue';
import TestRecord from './TestRecord.vue';
import { ref, inject } from 'vue';
import indicatorList from './IndicatorList.vue';
import { queryCheckResult } from '@/data/safetyInspect';
// import { listInspectionProjectService } from '@/data/safetyInspect/module/inspectionProject';
import { useLoading } from '@/composables/useLoading';

const { loading } = useLoading();
// import { downloadFileByName } from '@/utils/utils';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const curActiveRecord = ref({});
const testResultsRef = ref();
const testRecord = ref();
// 检测/验收项目列表
const inspectProjectList = ref([]);
// 初始化页面数据
function initComponentData(active) {
  curActiveRecord.value = active || {};
  sectionInfo.value = getCurOrgAndProjectId(2);
  if (!active?.id) {
    inspectProjectList.value = [];
    return;
  }
  loading.value = true;
  queryCheckResult({ inspectId: active.inspectId, recordId: active.id })
    .then((res) => {
      // 项目下无内容不显示
      inspectProjectList.value = (res?.data?.data || []).filter((item) => {
        return item.contentList && item.contentList.length > 0;
      });
    })
    .finally(() => {
      loading.value = false;
    });
}
// 下载示例文件

// 检测验收项目/新增/编辑
// function inspectProjectAction(data, type) {
//   console.log(data, type);
// }
const viewResults = (info) => {
  if (testResultsRef.value) {
    testResultsRef.value.openDrawer(info, null, 'add');
  }
};
const viewRecord = (info) => {
  if (testRecord.value) {
    testRecord.value.openDrawer(info);
  }
};
defineExpose({
  initComponentData,
});
</script>
<style scoped lang="scss">
.el-alert--info {
  color: var(--el-color-primary);
  --el-alert-bg-color: var(--el-color-primary-light-9);
}
.rightContent {
  .infoBox {
    .title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      .left {
        display: flex;
        align-items: center;
        gap: 10px;
      }
    }
    &_projectList {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 10px;
      &_card {
        background-color: #f2f5f7;
        border-radius: 10px;
        padding: 12px;
      }
      .contentList {
        margin-top: 10px;

        display: flex;
        flex-direction: column;
        gap: 6px;
        &_card {
          padding: 10px 0;
          background-color: #ffffff;
          //   padding: 12px;
          border-radius: 6px;
          position: relative;
          .actionBox {
            position: absolute;
            right: 10px;
            top: 15px;
          }
          .indicatorList {
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
            &_card {
              display: flex;
              flex-direction: column;
              // padding: 12px;
              border-bottom: 1px dashed #c8c8c8;
              &:last-child {
                border-bottom: none;
              }
              &_content {
                display: flex;
                gap: 10px;
                padding: 5px 12px;
                box-sizing: border-box;
              }
              &_item {
                flex: 1;
                flex-shrink: 0;
              }
            }
          }
        }
      }
    }
  }
}
</style>
