<template>
  <div class="section-info-page h-full w-full" v-loading="loading">
    <!-- 标段信息 -->
    <template v-if="bidSectionGroupList?.length > 0">
      <el-scrollbar class="section-info-scroll overflow-auto">
        <div class="section-info-card">
          <div class="section-block">
            <el-text class="section-title">建设单位/现场管理机构信息</el-text>
            <div class="bg section-panel flex justify-between items-center">
              <div class="section-row-main text-[15px] font-semibold">
                <div class="flex">
                  <div class="pr-3">{{ form.code ?? '-' }}</div>
                  <div>建设单位：{{ form.name ? form.name : '-' }}</div>
                </div>
              </div>
              <el-space :spacer="spacer" :size="1" class="section-actions">
                <WithPermission :menu-code="'systemCenter:sectionInfo:edit'">
                  <el-button :disabled="!isConstructionUnitIdentity || form?.id !== orgId" link type="primary" @click="handleEdit">编辑</el-button>
                </WithPermission>
                <WithPermission :menu-code="'systemCenter:sectionInfo:details'">
                  <el-button link type="primary" @click="handleDetails">详情</el-button>
                </WithPermission>
                <WithPermission :menu-code="'systemCenter:sectionInfo:customExport'">
                  <el-button
                    :disabled="!isConstructionUnitIdentity || form?.id !== orgId"
                    link
                    type="primary"
                    @click="customExport('ORG_INFO_JS', form)"
                    >自定义导出</el-button
                  >
                </WithPermission>
              </el-space>
            </div>
          </div>
          <div v-for="(item, index) in bidSectionGroupList" :key="item?.id" class="section-block">
            <div class="section-title-wrap">
              <el-text class="section-title">监理/施工标信息{{ index + 1 }}</el-text>
            </div>
            <div class="section-group flex justify-between bg text-[14px]">
              <div class="section-column flex-1 parent">
                <!-- 监理标段 -->
                <template v-if="item?.parentList?.length > 0">
                  <div v-for="parent of item.parentList" :key="parent.id" class="section-item">
                    <div class="section-item-card bg-white flex items-center justify-center">
                      <div class="min-w-20 pl-5">{{ parent.code ?? '-' }}</div>
                      <div class="flex-1">
                        <el-tooltip :content="parent.name" placement="top-start">
                          <div>
                            <el-text class="single-line-ellipsis px-2"> 监理单位：{{ parent.name ?? '-' }}</el-text>
                          </div>
                        </el-tooltip>
                      </div>
                      <div class="pr-5">
                        <el-space :spacer="spacer" :size="0" class="flex content-between">
                          <WithPermission :menu-code="'systemCenter:sectionInfo:edit'">
                            <el-button
                              link
                              :disabled="isConstructionIdentity || parent?.id !== orgId"
                              type="primary"
                              @click="handleUpdate(parent, 'supervision')"
                              >编辑
                            </el-button>
                          </WithPermission>
                          <WithPermission :menu-code="'systemCenter:sectionInfo:details'">
                            <el-button link type="primary" @click="detailsAdd(parent, 'supervision')">详情 </el-button>
                          </WithPermission>
                          <WithPermission :menu-code="'systemCenter:sectionInfo:customExport'">
                            <el-button
                              :disabled="isConstructionIdentity || parent?.id !== orgId"
                              link
                              type="primary"
                              @click="customExport('ORG_INFO_JL', parent)"
                              >自定义导出
                            </el-button>
                          </WithPermission>
                        </el-space>
                      </div>
                    </div>
                  </div>
                </template>
                <template v-else>
                  <el-empty :image-size="80" description="暂无数据" />
                </template>
              </div>
              <div class="section-column flex-1">
                <!-- 施工标段 -->
                <template v-if="item?.childList?.length > 0">
                  <div v-for="child of item.childList" :key="child.id" class="section-item">
                    <div class="section-item-card bg-white flex items-center justify-center">
                      <div class="min-w-20 pl-5">{{ child.code ?? '-' }}</div>
                      <div class="flex-1">
                        <el-tooltip :content="child.name" placement="top-start">
                          <div>
                            <el-text class="single-line-ellipsis px-2"> 施工单位：{{ child.name ?? '-' }}</el-text>
                          </div>
                        </el-tooltip>
                      </div>
                      <div class="pr-5">
                        <el-space :spacer="spacer" :size="1">
                          <WithPermission :menu-code="'systemCenter:sectionInfo:edit'">
                            <el-button
                              link
                              :disabled="isSupervisionIdentity || child?.id !== orgId"
                              type="primary"
                              @click="handleUpdate(child, 'construction')"
                              >编辑
                            </el-button>
                          </WithPermission>
                          <!-- <WithPermission :menu-code="'systemCenter:sectionInfo:edit'">
                            <el-button
                              link
                              :disabled="isSupervisionIdentity || child?.id !== orgId"
                              type="primary"
                              @click="viewLocationInfo(child, 'construction')"
                              >位置信息
                            </el-button>
                          </WithPermission> -->
                          <WithPermission :menu-code="'systemCenter:sectionInfo:details'">
                            <el-button link type="primary" @click="detailsAdd(child, 'construction')">详情 </el-button>
                          </WithPermission>
                          <WithPermission :menu-code="'systemCenter:sectionInfo:customExport'">
                            <el-button
                              :disabled="isSupervisionIdentity || child?.id !== orgId"
                              link
                              type="primary"
                              @click="customExport('ORG_INFO_SG', child)"
                              >自定义导出</el-button
                            >
                          </WithPermission>
                        </el-space>
                      </div>
                    </div>
                  </div>
                </template>
                <template v-else>
                  <el-empty :image-size="80" description="暂无数据" />
                </template>
              </div>
            </div>
          </div>
        </div>
      </el-scrollbar>
    </template>
    <template v-else>
      <el-empty class="h-full" :image-size="140" description="暂无数据" />
    </template>
    <!-- 位置信息 -->
    <!-- <LocationInfo ref="locationInfoRef"></LocationInfo> -->

    <!-- 建设单位/现场管理机构详情 -->
    <ConstructionUnitDetails ref="constructionUnitDetailsRef" />
    <!-- 建设单位/现场管理机构编辑 -->
    <ConstructionUnit ref="constructionUnitRef" @update="handleUpdateRefresh" />
    <!-- 监理标段 -->
    <SupervisionSection ref="supervisionSectionRef" @update="handleUpdateRefresh" />
    <!-- 施工标段 -->
    <ConstructionSection ref="constructionSectionRef" @update="handleUpdateRefresh" />
    <!-- 详情页 -->
    <DetailPage ref="detailPageRef" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="curExportCode" />
  </div>
</template>

<script setup>
// import LocationInfo from './components/LocationInfo.vue';
import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';
import { ref, watch, h, computed } from 'vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const sectionStore = useSectionStore();
const userStore = useUserStore();
const { projectId: sectionProjectId } = storeToRefs(sectionStore);
const { userIdentity } = storeToRefs(userStore);
const { projectId: userProjectId, type: userType, orgId } = userIdentity.value;
import { queryGroupList, getSectionDetail } from '@/data/SectionInfo/SectionInfo';
import { ElDivider } from 'element-plus';
const spacer = h(ElDivider, { direction: 'vertical' });
import SupervisionSection from './components/SectionInfoForm/SupervisionSection.vue';
import ConstructionSection from './components/SectionInfoForm/ConstructionSection.vue';
import ConstructionUnit from './ConstructionUnit.vue';
import ConstructionUnitDetails from './components/SectionInfoForm/ConstructionUnitDetails.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import DetailPage from './DetailPage.vue';
const supervisionSectionRef = ref();
const constructionSectionRef = ref();
const detailPageRef = ref();
const bidSectionGroupList = ref([]);
const constructionUnitRef = ref();
const constructionUnitDetailsRef = ref();
const loading = ref(false);
const form = ref({ name: '', code: '' });
let curExportCode = ref(null);
const customExportDialogRef = ref(null);

const handleUpdate = (row, type) => {
  if (!row?.id) {
    ElMessage.warning('标段不存在！');
    return;
  }
  const mergedObj = {
    ...row,
    orgId: orgId,
    projectId: userProjectId,
  };
  if (type === 'supervision') {
    if (!supervisionSectionRef.value) return;
    supervisionSectionRef.value.openDrawer(mergedObj);
  } else {
    if (!constructionSectionRef.value) return;
    constructionSectionRef.value.openDrawer(mergedObj);
  }
};

const detailsAdd = (row, type) => {
  if (!row?.id) {
    ElMessage.warning('标段不存在！');
    return;
  }
  const mergedObj = {
    ...row,
    orgId: orgId,
    projectId: userProjectId,
  };
  if (!detailPageRef.value) return;
  detailPageRef.value.openDrawer(mergedObj, type);
};

const getSectionList = async (id) => {
  const targetId = id;
  if (!targetId) return;
  const obj = {
    projectId: targetId,
    type: userType,
  };
  const { data } = await queryGroupList(obj);
  bidSectionGroupList.value = data;
};

const handleEdit = () => {
  if (constructionUnitRef.value) {
    constructionUnitRef.value.openDrawer(sectionProjectId.value);
  }
};

const handleDetails = () => {
  if (constructionUnitRef.value) {
    constructionUnitDetailsRef.value.openDrawer(sectionProjectId.value);
  }
};

const customExport = (code, row) => {
  curExportCode.value = code;
  customExportDialogRef.value.showDialog([row]);
};

// 建设
const isConstructionUnitIdentity = computed(() => {
  const supervisionTypes = ['CONSTRUCTION'];
  return supervisionTypes.includes(userType) || !['CONSTRUCTION_COMPANY', 'WORKER', 'SUPERVISOR_UNIT'].includes(userType);
});

// 监理
const isSupervisionIdentity = computed(() => {
  const supervisionTypes = ['SUPERVISOR_UNIT'];
  return supervisionTypes.includes(userType) || !['CONSTRUCTION_COMPANY', 'WORKER'].includes(userType);
});

// 施工
const isConstructionIdentity = computed(() => {
  const constructionTypes = ['CONSTRUCTION_COMPANY', 'WORKER'];
  return constructionTypes.includes(userType) || !['SUPERVISOR_UNIT'].includes(userType);
});

const getProjectInfo = async (id) => {
  const targetId = id;
  if (!targetId) return;
  const { data } = await getProjectDetail(targetId);
  if (data && data?.zhbId) {
    await getInfo(data?.zhbId);
  }
};

const getInfo = async (id) => {
  const targetId = id;
  if (!targetId) return;
  const { data, code } = await getSectionDetail(targetId);
  if (code === 200) {
    Object.assign(form.value, data);
  }
};

const refreshAllData = async (id) => {
  if (!id) return;
  loading.value = true;
  try {
    await Promise.all([getProjectInfo(id), getSectionList(id)]);
  } catch (error) {
    console.error('数据刷新失败:', error);
  } finally {
    loading.value = false;
  }
};

const handleUpdateRefresh = async (id) => {
  await refreshAllData(id || sectionProjectId.value);
};

watch(
  () => sectionProjectId.value,
  async (projectId) => {
    if (projectId) {
      loading.value = true;
      try {
        await Promise.all([getProjectInfo(projectId), getSectionList(projectId)]);
      } catch (error) {
        console.error('数据加载失败:', error);
      } finally {
        loading.value = false;
      }
    } else {
      bidSectionGroupList.value = [];
      loading.value = false;
    }
  },
  { immediate: true }
);
</script>

<style scoped lang="scss">
.section-info-page {
  background: transparent;
  background: #fff;
  overflow: hidden;
  border-radius: 10px;
}

.section-info-scroll {
  height: 100%;
}

.section-info-card {
  min-height: 100%;
  padding: 20px 24px 28px;
  background: #fff;
  border-radius: 10px;
}

.section-block + .section-block {
  margin-top: 18px;
}

// .section-title {
//   font-size: 16px;
//   font-weight: 400;
//   color: #1f2937;
// }

.section-title-wrap {
  margin-bottom: 12px;
}

.section-panel {
  min-height: 60px;
  margin-top: 12px;
  padding: 0 18px;
}

.section-group {
  gap: 16px;
  padding: 12px 16px;
}

.section-column {
  min-width: 0;
}

.section-column + .section-column {
  border-left: 1px solid #eef0f3;
  padding-left: 16px;
}

.section-item + .section-item {
  margin-top: 10px;
}

.section-item-card {
  min-height: 50px;
  border-radius: 8px;
}

.bg {
  background-color: rgba(249, 249, 249, 1);
  border-radius: 10px;
}
</style>
