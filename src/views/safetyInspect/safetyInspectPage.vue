<template>
  <div v-loading="loading" class="safetyInspect mx-auto w-full h-full overflow-hidden flex bg-[#ffffff]">
    <div class="safetyInspect_left">
      <div class="safetyInspect_left_title">
        <div class="flex gap-[10px]">
          <div class="text-[14px]">安全检测/验收</div>
        </div>
        <div class="flex items-center" v-show="sectionInfo?.isOwnSection" v-permission="'system:safetyInspect:action'">
          <!-- 新增 -->
          <el-tooltip placement="bottom" effect="light">
            <template #content>
              <div class="flex flex-col items-start gap-1" v-for="item in INSPECT_TYPE" :key="item.value">
                <el-button type="primary" link @click.stop="showActionDialog(null, item.value, 'add')">{{ item.label }}</el-button>
              </div>
            </template>
            <el-icon :size="14" @click.stop>
              <SvgIcon :icon="'acceptanceRecordAdd'" style="width: 18px; height: 18px" />
            </el-icon>
          </el-tooltip>
        </div>
      </div>
      <inputSearch
        class="search-input"
        v-model="searchParams.name"
        input-width="100%"
        hintText="请输入安全检测用表名称"
        @search-change="handleSearch()"
        @search-click="handleSearch()"></inputSearch>
      <!-- 模板区域 -->
      <el-scrollbar height="82vh">
        <div>
          <div class="dataList" v-if="dataList.length">
            <div
              :class="{ dataList_card: true, activeCard: activeRow?.id == item?.id }"
              v-for="(item, index) in dataList"
              :key="index"
              @click="clickRow(item)">
              <div class="row">
                <div>{{ item.name || '-' }}</div>
                <!-- 操作按钮 -->
                <div
                  v-show="
                    sectionInfo?.isOwnSection && hasElementInTarget(['system:safetyInspect:action', 'system:safetyInspect:del'], permissions || [])
                  ">
                  <el-tooltip placement="bottom" effect="light">
                    <template #content>
                      <div class="flex flex-col items-start gap-1">
                        <WithPermission :menu-code="'system:safetyInspect:action'">
                          <el-button
                            :disabled="item?.auditStatus == 'PASSED'"
                            type="primary"
                            link
                            @click.stop="showActionDialog(item, item.type, 'edit')"
                            >编辑</el-button
                          >
                        </WithPermission>
                      </div>
                      <div class="flex flex-col items-start gap-1">
                        <WithPermission :menu-code="'system:safetyInspect:del'">
                          <el-button :disabled="item?.auditStatus == 'PASSED'" type="danger" link @click.stop="deleteDangerFunc(item)"
                            >删除</el-button
                          >
                        </WithPermission>
                      </div>
                      <!-- <el-dropdown-item :disabled="item?.reviewStatus == 'PASSED'" v-permission="'system:examination:add'" @click="onlineLetter(item)" class="color-[#409eff]">发起在线论证</el-dropdown-item> -->
                      <!-- 审核权限：system:safetyInspect:audit -->
                      <!-- <el-dropdown-item>
                         提交审核
                        </el-dropdown-item>
                        <el-dropdown-item>
                         撤销审核
                        </el-dropdown-item> -->
                    </template>
                    <el-icon size="18" color="#8d8d8d" @click.stop>
                      <MoreFilled />
                    </el-icon>
                  </el-tooltip>
                </div>
              </div>
              <!-- <div class="row">
                论证状态：
                <DictTag
                  class="text-tag"
                  effect="light"
                  round
                  :options="objectToTagsEnum(ExpertResultTagsOptions)"
                  :value="item?.reviewStatus ?? '-'" />
              </div> -->
              <div class="row">
                <div class="status">
                  <!-- <dict-tag effect="light" round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="item.auditStatus ?? '-'" /> -->
                  <dict-tag effect="light" round :options="INSPECT_TYPE" :value="item.type ?? '-'" />
                </div>
              </div>
            </div>
          </div>
          <div v-else>
            <el-empty description="暂无数据" />
          </div>
        </div>
      </el-scrollbar>
    </div>
    <el-divider direction="vertical" class="divider-full-width" />
    <div class="safetyInspect_right">
      <rightContent ref="rightContentRef" />
    </div>
    <inspectDialog @refreshData="getDataList" ref="inspectDialogRef" />
  </div>
</template>
<script setup>
import { onMounted, ref, inject, watch } from 'vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SvgIcon from '@/components/base/SvgIcon.vue';
import DictTag from '@/components/base/DictTag.vue';
import { MoreFilled } from '@element-plus/icons-vue';
import inputSearch from '@/components/biz/inputSearch.vue';
// import { globalAuditStatusTagsOptions } from '@/enums/global.js';
import { useSectionStore } from '@/store/sectionStore';
// import { objectToTagsEnum, windowOpenOnlineLetter } from '@/utils/utils';
import { storeToRefs } from 'pinia';
import rightContent from './rightContent.vue';
import { INSPECT_TYPE, hasElementInTarget } from './constants.js';
import { ElMessageBox, ElMessage } from 'element-plus';
import inspectDialog from './components/inspectDialog.vue';
// import { ExpertResultTagsOptions } from '@/enums/examination.js';
import { usePermissionStore } from '@/store/permissionStore';
import { listInspectionService, delInspectionService } from '@/data/safetyInspect/index.js';
const { orgList } = storeToRefs(useSectionStore());
const { permissions } = storeToRefs(usePermissionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const dataList = ref([]);
const activeRow = ref({});
const loading = ref(false);
const searchParams = ref({});
const rightContentRef = ref(null);
// 搜索
function handleSearch() {
  dataList.value = [];
  getDataList();
}
function getDataList() {
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  listInspectionService({ ...searchParams.value })
    .then((res) => {
      dataList.value = res?.data?.data || [];
      if (dataList.value.length) {
        let index = dataList.value.findIndex((item) => activeRow.value?.id == item?.id);
        let initIndex = index == -1 ? 0 : index;
        let obj = dataList.value[initIndex];
        activeRow.value = obj;
      } else {
        activeRow.value = {};
      }
      // 刷新右侧数据
      rightContentRef.value.initComponentData(activeRow.value);
    })
    .finally(() => {
      loading.value = false;
    });
}
function clickRow(row) {
  // 点击数据与当前选中相同-直接返回
  if (activeRow.value.id == row.id) {
    return;
  }
  activeRow.value = row;
  rightContentRef.value.initComponentData(activeRow.value);
}
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delInspectionService({ id: row.id }).then(() => {
      loading.value = true;
      ElMessage.success('删除成功!');
      getDataList();
    });
  });
};
const inspectDialogRef = ref(null);
// 显示新增/编辑
function showActionDialog(data, busType, type) {
  if (busType == 'DANGER_BIG') {
    inspectDialogRef.value.showDialog(data, busType, type);
  }
}
// 在线论证
// const onlineLetter = () => {
//   ElMessage.warning('开发中!');
//   // windowOpenOnlineLetter();
// };
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    dataList.value = [];
    getDataList();
  },
  { deep: true }
);
onMounted(() => {
  handleSearch();
});
</script>
<style lang="scss" scoped>
.divider-full-width {
  height: 100%;
}
.safetyInspect {
  height: 100%;
  display: flex;
  &_left {
    flex-shrink: 0;
    width: 20%;
    flex-shrink: 0;
    padding: 15px 0;
    :deep(.search-input .el-input__wrapper) {
      border-radius: 50px;
      opacity: 0.8;
      margin: 10px;
    }
    &_title {
      padding: 4px 12px;
      display: flex;
      justify-content: space-between;
    }
    .dataList {
      display: flex;
      flex-direction: column;
      padding: 0 16px;
      gap: 10px;
      &_card {
        display: flex;
        flex-direction: column;
        gap: 8px;
        cursor: pointer;
        padding: 12px;
        box-sizing: border-box;
        border-radius: 6px;
        background-color: #f9f9f9;
        .row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 15px;
          .author {
            color: #999b9c;
            font-size: 14px;
          }
        }
      }
      .activeCard {
        background-color: #e7f5ff;
        // border: 1px solid #c9e5ff;
      }
    }
  }
  &_right {
    // width: 60vw;
    // flex-shrink: 0;
    flex: 1;
    padding: 16px;
  }
}
</style>
