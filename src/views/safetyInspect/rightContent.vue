<template>
  <div class="rightContent" v-loading="loading">
    <div>
      <el-alert title="文件" show-icon type="info" :closable="false">
        <template #title>
          <el-text size="small" type="primary" class="text-gray-800">公路工程安全检测用表参考文件</el-text>
          <el-button size="small" type="primary" @click="downloadExampleFile" link>点击下载</el-button>
        </template>
      </el-alert>
    </div>
    <div class="infoBox">
      <div class="title" v-if="curInspectData?.id">
        <div class="left flex items-center">
          <div>安全检测/验收项目</div>
          <div class="flex items-center" v-show="sectionInfo?.isOwnSection" v-permission="'system:safetyInspect:action'">
            <el-tooltip trigger="click" placement="bottom" effect="light">
              <template #content>
                <div class="flex flex-col items-start gap-1">
                  <el-button type="primary" link @click.stop="inspectProjectAction(null, 'add')">新增/检测验收项目</el-button>
                </div>
              </template>
              <el-icon :size="14" @click.stop>
                <SvgIcon :icon="'acceptanceRecordAdd'" style="width: 18px; height: 18px" />
              </el-icon>
            </el-tooltip>
          </div>
        </div>
      </div>
      <el-scrollbar height="82vh">
        <!-- 检测项目列表 -->
        <div class="infoBox_projectList" v-if="inspectProjectList?.length">
          <div class="infoBox_projectList_card" v-for="(project, index) in inspectProjectList || []" :key="index">
            <div class="title">
              <div class="left">
                {{ project?.name }}
                <div class="flex items-center" v-show="sectionInfo?.isOwnSection" v-permission="'system:safetyInspect:action'">
                  <el-tooltip trigger="click" placement="bottom" effect="light">
                    <template #content>
                      <div class="flex flex-col items-start gap-1">
                        <el-button type="primary" link @click.stop="inspectContentAction(null, project, 'add')">新增检测内容</el-button>
                      </div>
                    </template>
                    <el-icon :size="14" @click.stop>
                      <SvgIcon :icon="'acceptanceRecordAdd'" style="width: 18px; height: 18px" />
                    </el-icon>
                  </el-tooltip>
                </div>
              </div>
              <div>
                <el-dropdown
                  v-show="
                    sectionInfo?.isOwnSection && hasElementInTarget(['system:safetyInspect:action', 'system:safetyInspect:del'], permissions || [])
                  ">
                  <el-icon size="18">
                    <MoreFilled />
                  </el-icon>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item
                        v-if="(permissions || [])?.includes('system:safetyInspect:action')"
                        @click="inspectProjectAction(project, 'edit')"
                        class="color-[#409eff]"
                        >编辑</el-dropdown-item
                      >
                      <el-dropdown-item
                        v-if="(permissions || [])?.includes('system:safetyInspect:del')"
                        @click="deleteInspectProject(project)"
                        class="color-[#F56C6C]"
                        >删除</el-dropdown-item
                      >
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
            <!-- 检测内容列表 -->
            <div class="contentList">
              <div class="contentList_card" v-for="(content, index2) in project?.contentList || []" :key="index2">
                <!-- 内容操作按钮 -->
                <div class="actionBox">
                  <el-dropdown
                    v-show="
                      sectionInfo?.isOwnSection && hasElementInTarget(['system:safetyInspect:action', 'system:safetyInspect:del'], permissions || [])
                    ">
                    <el-icon size="18">
                      <MoreFilled />
                    </el-icon>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item
                          v-if="(permissions || [])?.includes('system:safetyInspect:action')"
                          @click="inspectContentAction(content, project, 'edit')"
                          class="color-[#409eff]"
                          >编辑</el-dropdown-item
                        >
                        <el-dropdown-item
                          v-if="(permissions || [])?.includes('system:safetyInspect:del')"
                          @click="deleteInspectContent(content[0]?.groupId)"
                          class="color-[#F56C6C]"
                          >删除</el-dropdown-item
                        >
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
                <!-- 指标列表 -->
                <indicatorList :indicatorList="content" />
              </div>
            </div>
          </div>
        </div>
        <div v-else>
          <el-empty description="暂无数据" />
        </div>
      </el-scrollbar>
    </div>
    <!-- 项目 -->
    <inspectProjectDialog @refreshData="initComponentData(curInspectData)" :inspectData="curInspectData" ref="inspectProjectDialogRef" />
    <!-- 内容 -->
    <inspectContentDrawer @refreshData="initComponentData(curInspectData)" :inspectData="curInspectData" ref="inspectContentDrawerRef" />
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
import SvgIcon from '@/components/base/SvgIcon.vue';
import { MoreFilled } from '@element-plus/icons-vue';
import { hasElementInTarget } from './constants.js';
import { listInspectionProjectService, delInspectionProjectService, delInspectionContentService } from '@/data/safetyInspect';
import { ElMessageBox, ElMessage } from 'element-plus';
import indicatorList from './components/indicatorList.vue';
import { storeToRefs } from 'pinia';
import inspectProjectDialog from './components/inspectProjectDialog.vue';
import inspectContentDrawer from './components/inspectContentDrawer.vue';
import { downloadFileByName } from '@/utils/utils';
import { usePermissionStore } from '@/store/permissionStore';
const { permissions } = storeToRefs(usePermissionStore());
const exampleUrl =
  'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8xXPoKi3GfBBWMArd8RwqH4c87jkftgz6lP/85q6EsqKYztrK/MJMnycoZ/icfJOsxhI0Y9AnYT3Yt6e9dNrKM8VDeQtd+HgzgS2wtBedhjg0hlPxliKBiwwj5K3tgUsMw==';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const curInspectData = ref({});
const loading = ref(false);
// 检测/验收项目列表
const inspectProjectList = ref([]);
// 初始化页面数据
function initComponentData(active) {
  curInspectData.value = active;
  if (!curInspectData.value?.id) {
    inspectProjectList.value = [];
    return;
  }
  loading.value = true;
  sectionInfo.value = getCurOrgAndProjectId(2);
  listInspectionProjectService({ inspectId: curInspectData.value.id })
    .then((res) => {
      inspectProjectList.value = res?.data?.data || [];
    })
    .finally(() => {
      loading.value = false;
    });
}
// 下载示例文件
function downloadExampleFile() {
  // ElMessage.warning('暂无文件!敬请期待！');
  downloadFileByName(exampleUrl, '公路工程安全检测用表参考文件');
}
const inspectProjectDialogRef = ref(null);
// 检测验收项目/新增/编辑
function inspectProjectAction(data, type) {
  let params = { ...data };
  delete params.contentList;
  inspectProjectDialogRef.value.showDialog(params, type);
}
// 检测验收项目删除
function deleteInspectProject(row) {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delInspectionProjectService({ id: row.id }).then(() => {
      ElMessage.success('操作成功!');
      initComponentData(curInspectData.value);
      // 无感刷新
      // inspectProjectList.value = inspectProjectList.value.filter((item) => item.id != row.id);
    });
  });
}

const inspectContentDrawerRef = ref(null);
// 检测验收内容/新增/编辑
function inspectContentAction(data, projectInfo, type) {
  inspectContentDrawerRef.value.showDrawer(data, projectInfo, type);
}
// 检测验收内容删除
function deleteInspectContent(id) {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delInspectionContentService({ groupId: id }).then(() => {
      ElMessage.success('操作成功!');
      initComponentData(curInspectData.value);
    });
  });
}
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
    margin-top: 10px;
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
