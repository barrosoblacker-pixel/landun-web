<template>
  <div class="container w-full" v-if="activeConfig?.activityVo.length && sectionId" v-loading="loading">
    <div class="flex gap-2">
      <div
        :class="['navItem', 'px-2.5', 'font-600', item.id === activeId ? 'active' : '']"
        v-for="item in activeConfig?.activityVo"
        :key="item.id"
        @click="navClick(item)">
        {{ item.activityName }}
      </div>
    </div>
    <div class="flex h-full gap-2.5 mt-2.5" v-loading="navLoading">
      <!-- 左侧 -->
      <div class="h-full w-1/4 warap_left blcok">
        <div class="flex items-center gap-2 justify-between">
          <TitleCom
            :showDropdown="sectionInfo.isOwnSection && isMaintenance"
            title="方案列表"
            :menuList="[
              { name: '在线编制', fn: () => addPlanShowDialog('1') },
              {
                name: '文件上传',
                fn: () => {
                  schemeFileDialogRef.showDialog(null, 'add', '1');
                },
              },
            ]" />
          <div v-if="showAudit && sectionInfo?.isOwnSection && isMaintenance" class="flex">
            <InitiateApprovalButton
              type="primary"
              size="small"
              :disabled="!selectedList.length || selectedList.some((item) => ['PASSED', 'IN_REVIEW'].includes(item?.approvalStatus ?? ''))"
              :modelName="ApprovalFlowModuleEnum.SPECIAL_WORK"
              :callback="callback"
              class="mr-10px"
              @submit-success="initPageData" />
            <RevokeApprovalButton
              type="primary"
              size="small"
              :disabled="!selectedList.length || selectedList.some((item) => item?.approvalStatus !== 'IN_REVIEW')"
              :modelName="ApprovalFlowModuleEnum.SPECIAL_WORK"
              :callback="callback"
              @submit-success="initPageData" />
          </div>
        </div>
        <div class="overflow-auto h-5/6 mt-3">
          <el-checkbox-group v-model="selectedPlan" @change="handleChangeSelected">
            <div
              class="rounded-lg bg-white pa-2.5 h-20 cursor-pointer mb-3 flex justify-between items-center"
              v-for="(item, index) in planList"
              :key="index"
              :class="[index === currentPlan ? 'shadow' : '']"
              @click="selectPlan(index)">
              <div>
                <div>
                  <el-checkbox :label="item.planName" :value="item.id">
                    <template #default>
                      <span>{{ item.planName }}</span>
                    </template>
                  </el-checkbox>
                </div>
                <div v-if="showAudit">
                  <DictTag :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="item?.approvalStatus" />
                </div>
              </div>
              <el-dropdown v-if="sectionInfo?.isOwnSection && isMaintenance">
                <el-icon size="18">
                  <MoreFilled />
                </el-icon>
                <template #dropdown>
                  <el-dropdown-menu>
                    <!-- @click.stop="item?.wordNo?establishmentFn(item, '1','view'):viewFile(item?.attachmentFile[0]?.filePath)" -->
                    <el-dropdown-item :disabled="item.approvalStatus == 'PASSED'" v-if="item?.wordNo" @click="establishmentFn(item, '1')"
                      >编制</el-dropdown-item
                    >
                    <el-dropdown-item :disabled="item.approvalStatus == 'PASSED'" @click="editActivity({ ...item, name: item.planName }, '1')"
                      >编辑</el-dropdown-item
                    >
                    <el-dropdown-item
                      :disabled="item?.wordNo ? !item?.wordFile?.length : !item?.attachmentFile?.length"
                      @click="downloadFile(item?.wordNo ? item?.wordFile : item?.attachmentFile, item?.planName)"
                      >下载</el-dropdown-item
                    >
                    <el-dropdown-item
                      :disabled="item?.wordNo ? !item?.wordFile?.length : !item?.attachmentFile?.length"
                      @click="item?.wordNo ? establishmentFn(item, '1', 'view') : viewFile(item?.attachmentFile[0]?.filePath)"
                      >预览</el-dropdown-item
                    >
                    <el-dropdown-item :disabled="item.approvalStatus == 'IN_REVIEW'" @click="delPlanFn(item.id)" class="color-[#F56C6C]"
                      >删除</el-dropdown-item
                    >
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </el-checkbox-group>
        </div>
      </div>
      <!-- 右侧 -->
      <div v-if="!planList?.length && orgList[0]?.type == 'CONSTRUCTION'" class="h-full w-3/4 warap_right gap-2.5 flex flex-col overflow-auto">
        <el-empty description="请选择一个方案" />
      </div>
      <div class="h-full w-3/4 warap_right gap-2.5 flex flex-col overflow-auto" v-else>
        <!-- 通知印发 -->
        <NoticeCom ref="noticeComRef" :planList="planList" :activePlan="planList[currentPlan]" :activeTab="activeTab" />
        <div v-if="planList.length">
          <!-- 阶段配置 -->
          <div class="blcok w-full flex h-60">
            <div class="pa-2.5 w-1/2" v-if="showConfig">
              <div class="font-600 mb-3">阶段配置</div>
              <div class="max-h-30 overflow-auto">
                <div class="flex mb-3 items-center gap-2" v-for="(item, index) in STAGE_CONFIG_List" :key="index">
                  <el-icon>
                    <Delete color="#F56C6C" size="18" @click="delActivity(item.id)" />
                  </el-icon>
                  <el-input @change="handleChange(item, '1', $event)" v-model="item.contentName" placeholder="阶段名称" class="w-50"></el-input>
                  <el-date-picker
                    v-model="item.dateRange"
                    type="daterange"
                    @change="handleChange(item, '2', $event)"
                    value-format="YYYY-MM-DD"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期" />

                  <div class="w-25 cursor-pointer" @click="selectSummary(index, item)" :class="[index === currentSummary ? 'color-[#377cf2]' : '']">
                    阶段小结
                  </div>
                </div>
              </div>
              <el-button
                v-if="sectionInfo?.isOwnSection && isMaintenance"
                class="border-dashed color-blue w-4.1/5 border-blue m-l-5.1 mt-2.5"
                :icon="Plus"
                plain
                size="small"
                @click="addStage(ActivityTypeEnum.STAGE_CONFIG)"
                >新增</el-button
              >
            </div>
            <div class="flex w-1/2" v-if="showSummary">
              <div class="border-r border-gray-300 m-r-2.5"></div>
              <div class="blcok flex-1">
                <div>
                  <el-button
                    v-if="sectionInfo?.isOwnSection && isMaintenance && STAGE_CONFIG_List[currentSummary]"
                    type="primary"
                    plain
                    size="small"
                    @click="() => addPlanShowDialog('3')"
                    >新增小结</el-button
                  >
                  <el-button
                    v-if="sectionInfo?.isOwnSection && isMaintenance && STAGE_CONFIG_List[currentSummary]"
                    @click="schemeFileDialogRef.showDialog(null, 'add', '3')"
                    type="primary"
                    plain
                    size="small"
                    >文件上传</el-button
                  >
                </div>
                <div class="overflow-auto h-50 mt-3">
                  <div
                    class="rounded-lg bg-white pa-2.5 h-20 mb-3 flex justify-between items-center"
                    v-for="(item, index) in STAGE_SUMMARY_List"
                    :key="index">
                    <div>
                      <!-- <el-checkbox :label="item.contentName" :value="Boolean(Number(item))" /> -->
                      <div>{{ item.contentName }}</div>
                      <div class="color-gray-500 text-sm">{{ item.createBy.name + ',' + item.createTime }}</div>
                    </div>
                    <el-dropdown v-if="sectionInfo?.isOwnSection && isMaintenance">
                      <el-icon size="18">
                        <MoreFilled />
                      </el-icon>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item v-if="item?.wordNo" @click="establishmentFn(item, '3')">编制</el-dropdown-item>
                          <el-dropdown-item @click="editActivity({ ...item, name: item.contentName }, '3')">编辑</el-dropdown-item>
                          <el-dropdown-item
                            :disabled="item?.wordNo ? !item?.wordFile?.length : !item?.attachmentFile?.length"
                            @click="downloadFile(item?.wordNo ? item?.wordFile : item?.attachmentFile, item?.contentName)"
                            >下载</el-dropdown-item
                          >
                          <el-dropdown-item
                            :disabled="item?.wordNo ? !item?.wordFile?.length : !item?.attachmentFile?.length"
                            @click.stop="item?.wordNo ? establishmentFn(item, '3', 'view') : viewFile(item?.attachmentFile[0]?.filePath)"
                            >预览</el-dropdown-item
                          >
                          <el-dropdown-item @click="delActivity(item.id)" class="color-[#F56C6C]">删除</el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="flex gap-2.5 mt-2.5">
            <div class="blcok flex-1" v-if="showActivity">
              <div class="flex justify-between">
                <TitleCom
                  title="活动总结"
                  :showDropdown="sectionInfo.isOwnSection && isMaintenance"
                  :menuList="[
                    { name: '新增总结', fn: () => addPlanShowDialog('2') },
                    {
                      name: '文件上传',
                      fn: () => {
                        schemeFileDialogRef.showDialog(item, 'add', '2');
                      },
                    },
                  ]" />
              </div>
              <div class="overflow-auto h-50 mt-3">
                <div
                  class="rounded-lg bg-white pa-2.5 h-20 mb-3 flex justify-between items-center"
                  v-for="(item, index) in ACTIVITY_SUMMARY_List"
                  :key="index">
                  <div>
                    <!-- <el-checkbox :label="item.contentName" :value="Boolean(Number(item))" /> -->
                    <div>{{ item.contentName }}</div>
                    <div class="color-gray-500 text-sm">{{ item.createBy.name + ',' + item.createTime }}</div>
                  </div>
                  <el-dropdown v-if="sectionInfo?.isOwnSection && isMaintenance">
                    <el-icon size="18">
                      <MoreFilled />
                    </el-icon>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item v-if="item?.wordNo" @click="establishmentFn(item, '2')">编制</el-dropdown-item>
                        <el-dropdown-item @click="editActivity({ ...item, name: item.contentName }, '2')">编辑</el-dropdown-item>
                        <el-dropdown-item
                          :disabled="item?.wordNo ? !item?.wordFile?.length : !item?.attachmentFile?.length"
                          @click="downloadFile(item?.wordNo ? item?.wordFile : item?.attachmentFile, item?.contentName)"
                          >下载</el-dropdown-item
                        >
                        <el-dropdown-item
                          :disabled="item?.wordNo ? !item?.wordFile?.length : !item?.attachmentFile?.length"
                          @click.stop="item?.wordNo ? establishmentFn(item, '2', 'view') : viewFile(item?.attachmentFile[0]?.filePath)"
                          >预览</el-dropdown-item
                        >
                        <el-dropdown-item @click="delActivity(item.id)" class="color-[#F56C6C]">删除</el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </div>
            </div>
            <div class="blcok flex-1">
              <TitleCom
                :showDropdown="sectionInfo.isOwnSection && isMaintenance"
                title="自动化统计"
                :menuList="[
                  {
                    name: '新增',
                    fn: () => {
                      model.autoStatDialog = true;
                      model.modeId = '';
                      model.fieldTitle = '新增';
                      formDefaultValue = [];
                    },
                  },
                ]">
              </TitleCom>
              <div class="overflow-auto h-50 mt-3">
                <div
                  class="rounded-lg bg-white pa-2.5 h-20 mb-3 flex justify-between items-center"
                  v-for="(item, index) in currentPlanDetail?.specPlanStatContentVos"
                  :key="index">
                  <div>
                    {{ item.createBy.name + ',' + item.createTime }}
                  </div>
                  <el-dropdown v-if="sectionInfo.isOwnSection && isMaintenance">
                    <el-icon size="18">
                      <MoreFilled />
                    </el-icon>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item v-if="sectionInfo?.isOwnSection" @click="fieldEdit(item)">编辑</el-dropdown-item>
                        <el-dropdown-item @click="fieldDetail(item)">详情</el-dropdown-item>
                        <el-dropdown-item v-if="sectionInfo?.isOwnSection" @click="fieldDel(item.id)" class="color-[#F56C6C]">删除</el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 方案 新增/编辑 -->
    <DialogCom style="width: 500px" :loading="model.loading" :title="model.modeId ? '编辑' : '新增'" v-model="model.planDialog" @confirm="planSubmit">
      <el-form-item>
        <el-input :maxlength="50" v-model="model.planForm.planName" placeholder="请输入名称" />
      </el-form-item>
    </DialogCom>

    <!-- 自动化统计 新增/编辑 -->
    <DialogCom
      style="width: 500px"
      :loading="model.loading"
      :title="model.fieldTitle"
      v-model="model.autoStatDialog"
      @confirm="fieldSubmit"
      :showFooter="model.fieldTitle != '详情' && currentFormList?.length > 0">
      <DynamicForm :fields="currentFormList" ref="dynamicForm" :defaultValue="formDefaultValue" />
    </DialogCom>
    <!-- 文件上传 -->
    <schemeFileDialog
      :stageParentId="STAGE_CONFIG_List[currentSummary]?.id"
      :planId="planList[currentPlan]?.id"
      :activeId="activeId"
      ref="schemeFileDialogRef"
      @refreshData="refreshData" />
  </div>
  <div v-else>
    <el-empty description="暂无数据"></el-empty>
  </div>
</template>
<script setup>
import { ref, onMounted, reactive, computed, watch, inject } from 'vue';
import { handlePreview } from '@/utils/file';
import { downloadFileByName, objectToTagsEnum } from '@/utils/utils';
import TitleCom from './titleCom.vue';
import { MoreFilled, Delete, Plus } from '@element-plus/icons-vue';
import DictTag from '@/components/base/DictTag.vue';

import {
  addActivityContent,
  addPlan,
  addStatContent,
  delActivityContent,
  delPlan,
  delStatContent,
  getActiveConfig,
  getPlan,
  getPlanDetail,
  updateActivityContent,
  updatePlan,
  updateStatContent,
  getMaintenanceConfigService,
} from '@/data/productionCenter/specialWork/specialWorkApi';
import { ActivityTypeEnum } from '@/data/productionCenter/specialWork/specialWorkType';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { ElMessage } from 'element-plus';
import DialogCom from './dialogCom.vue';
import DynamicForm from './DynamicForm.vue';
import NoticeCom from './noticeCom.vue';
import schemeFileDialog from './schemeFileDialog.vue';
import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions } from '@/enums/global';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';

const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value || {};
const { orgList, sectionId } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const schemeFileDialogRef = ref(null);
const dynamicForm = ref();
const activeId = ref('');
const loading = ref(true);
// 选中方案
const selectedPlan = ref([]);
const currentPlan = ref(0);

const planList = ref([]);
const activeConfig = ref();
const currentPlanDetail = ref();
const currentSummary = ref(0);
const formDefaultValue = ref([]);
const selectedList = ref([]);
const navLoading = ref(false);
// const rightContentLoading = ref(false);
// 日期禁用
// const disabledDate = (time, type, data) => {
//   if (type == 'start' && data.endDate) {
//     console.log(data.endDate, 'data.endDate');

//     return time.setHours(0, 0, 0, 0) > new Date(data.endDate ?? '').setHours(0, 0, 0, 0);
//   }
//   if (type == 'end' && data.startDate) {
//     console.log(data.startDate, 'data.startDate');
//     return time.setHours(0, 0, 0, 0) < new Date(data.startDate ?? '').setHours(0, 0, 0, 0);
//   }
//   return false;
// };
// 在线审核是否开启
const showAudit = computed(() => {
  if (activeConfig.value) {
    let obj = activeConfig.value.activityVo?.find((item) => item.id == activeId.value);
    if (obj) {
      if (obj?.children && Array.isArray(obj?.children)) {
        let res = obj.children.find((item) => item.activityCode == 'SCHEME_REVIEW');
        return res?.status == 1;
      }
    }
  }
  return false;
});
// 阶段小结是否开启
const showSummary = computed(() => {
  if (activeConfig.value) {
    let obj = activeConfig.value.activityVo?.find((item) => item.id == activeId.value);
    if (obj) {
      let res = obj.children.find((item) => item.activityCode == 'STAGE_SUMMARY');
      return res?.status == 1;
    }
  }
  return false;
});
// 阶段配置是否开启
const showConfig = computed(() => {
  if (activeConfig.value) {
    let obj = activeConfig.value.activityVo?.find((item) => item.id == activeId.value);
    if (obj) {
      let res = obj.children.find((item) => item.activityCode == 'STAGE_CONFIG');
      return res?.status == 1;
    }
  }
  return false;
});
// 预览非word文件
function viewFile(url) {
  if (url) {
    handlePreview(url);
  }
}

const callback = () => {
  return selectedList.value?.map((item) => item?.id ?? '')?.filter(Boolean) ?? [];
};
// 维护人员
const isMaintenance = ref(false); //是否可以维护
function getMaintenanceUser() {
  getMaintenanceConfigService({ orgIds: orgList.value?.map((item) => item.id) }).then((res) => {
    let obj = cateMaintenanceData(res.data || []);
    isMaintenance.value = isMaintenanceFn(userIdentity.value, obj);
  });
}
// 处理维护人员/部门/岗位数据
function cateMaintenanceData(data) {
  // 初始化结果对象
  const result = {
    depart: [],
    post: [],
    user: [],
  };

  // 遍历数组中的每个对象
  data.forEach((item) => {
    // 筛选出已开启的配置
    if (item.status == 1) {
      // 根据 maintType 区分配置类型
      switch (String(item?.maintType)) {
        case '0':
          result.depart.push(...JSON.parse(item.maintPeople));
          break;
        case '1':
          result.post.push(...JSON.parse(item.maintPeople));
          break;
        case '2':
          result.user.push(...JSON.parse(item.maintPeople));
          break;
        // 如果 maintType 有其他值，可以选择忽略或处理
        default:
          // 可以选择忽略，或者放入一个默认数组，或者抛出错误
          console.error(`Unknown maintType: ${item?.maintType}, item:`, item);
          break;
      }
    }
  });
  return result;
}

const handleChangeSelected = (value) => {
  const list = planList.value?.filter((item) => value.includes(item.id)) ?? [];
  selectedList.value = list;
};
/**
 * 检查给定对象是否满足匹配规则
 * @param {Object} checkObj - 要检查的对象，包含 id, departmentId, postId
 * @param {Object} result - 包含 depart, post, user 三个数组的对象
 * @returns {boolean} - 如果任一条件满足则返回 true，否则返回 false
 */
function isMaintenanceFn(checkObj, result) {
  const { id, departmentId, postId } = checkObj;
  const { depart, post, user } = result;

  // 匹配按人员配置
  const idInUser = user.some((userObj) => userObj.id === id);

  // 匹配按部门配置
  const deptIdInDepart = depart.some((departObj) => departObj.id === departmentId);

  // 匹配按岗位配置
  const postIdInPost = post.some((postObj) => postObj.id === postId);

  // 只要有一个条件为 true，就返回 true
  return idInUser || deptIdInDepart || postIdInPost;
}
// const showSummary = computed(() => {
//   if (activeConfig.value && activeId.value) {
//     const index = activeConfig.value.activityVo?.findIndex((item) => item.id == activeId.value);
//     if (index > -1) {
//       return Boolean(Number(activeConfig.value?.activityVo[index].children.find((item) => item.activityCode === ActivityTypeEnum.ACTIVITY_SUMMARY)?.status))
//     }
//   }
//   return false;
// });

const showActivity = computed(() => {
  if (activeConfig.value && activeId.value) {
    const index = activeConfig.value.activityVo?.findIndex((item) => item.id == activeId.value);
    if (index > -1) {
      return Boolean(
        Number(activeConfig.value?.activityVo[index].children.find((item) => item.activityCode === ActivityTypeEnum.ACTIVITY_SUMMARY)?.status)
      );
    }
  }
  return false;
});

// 阶段配置
const STAGE_CONFIG_List = computed(() => {
  let arr = currentPlanDetail.value?.planConfigContentVos?.filter((item) => item.activityCode == ActivityTypeEnum.STAGE_CONFIG) ?? [];
  // .map((item) => {
  //   return { ...item, dateRange: item.startDate && item.endDate ? [item.startDate, item.endDate] : [] };
  // });
  return arr;
});

// 活动总结
const ACTIVITY_SUMMARY_List = computed(() => {
  return currentPlanDetail.value?.planConfigContentVos?.filter((item) => item.activityCode == ActivityTypeEnum.ACTIVITY_SUMMARY) ?? [];
});
// 阶段小结
const STAGE_SUMMARY_List = computed(() => {
  return (
    currentPlanDetail.value?.planConfigContentVos?.filter(
      (item) => item.activityCode == ActivityTypeEnum.STAGE_SUMMARY && item.parentId == STAGE_CONFIG_List.value[currentSummary.value]?.id
    ) ?? []
  );
});
//获取动态表格的字段配置
const currentFormList = computed(() => {
  if (planList.value && currentPlan.value !== -1) {
    return planList.value[currentPlan.value]?.statConfigVo?.children ?? [];
  }
  return [];
});

const model = reactive({
  loading: false,
  planDialog: false, //方案
  // 通知
  noticeDialog: false,
  // 自动化统计
  autoStatDialog: false,
  // 阶段配置
  stageConfigDialog: false,
  modeId: '',
  fieldTitle: '',
  planForm: { planName: '', orgId, projectId, type: '1' },
});
// 阶段小结选中
const selectSummary = (index) => {
  currentSummary.value = index;
};
/**
 *
 * @param item
 * @param type 1:contentName 2:startDate 3:endDate
 * @param value
 */
const handleChange = (item, type, value) => {
  // console.log(item, value);
  if (item?.dateRange?.length) {
    item.startDate = item?.dateRange[0] || null;
    item.endDate = item?.dateRange[1] || null;
  } else {
    item.dateRange = [];
  }
  let data = {
    ...item,
  };
  if (type === '1') {
    data.contentName = value;
  }

  updateActivityContent(data).then((res) => {
    // console.log(res);
    if (res.code === 200) {
      ElMessage.success('保存成功');
      getPlanDetailFn(planList.value[currentPlan.value].id);
      return;
    }
    ElMessage.error('保存失败');
  });
};

/**
 * 方案提交
 */
const planSubmit = () => {
  if (!model.planForm.planName) {
    ElMessage.error('方案名称不能为空');
    return;
  }
  model.loading = true;
  if (model.planForm.type === '1') {
    // 方案列表 活动新增
    if (model.modeId) {
      updatePlan({ id: model.modeId, ...model.planForm, activityId: activeId.value, sourceId: activeTab.value?.sourceId || null }).then((res) => {
        if (res.code === 200) {
          ElMessage.success('保存成功');
          getPlanFn(activeId.value);
        }
      });
    } else {
      addPlan({ ...model.planForm, activityId: activeId.value, approvalStatus: 'TO_BE_SUBMITTED', sourceId: activeTab.value?.sourceId || null }).then(
        (res) => {
          model.loading = false;
          if (res.code === 200) {
            ElMessage.success('新增成功');
            getPlanFn(activeId.value);
          }
        }
      );
    }
  } else if (model.planForm.type === '2') {
    // 活动总结 方案新增
    if (model.modeId) {
      updateActivityContent({
        id: model.modeId,
        ...model.planForm,
        planId: planList.value[currentPlan.value].id,
        contentName: model.planForm.planName,
        activityCode: ActivityTypeEnum.ACTIVITY_SUMMARY,
      }).then((res) => {
        if (res.code === 200) {
          ElMessage.success('保存成功');
          getPlanDetailFn(planList.value[currentPlan.value].id);
        }
      });
    } else {
      addActivityContent({
        projectId,
        orgId,
        activityCode: ActivityTypeEnum.ACTIVITY_SUMMARY,
        planId: planList.value[currentPlan.value].id,
        contentName: model.planForm.planName,
      }).then((res) => {
        if (res.code === 200) {
          ElMessage.success('新增成功');
          getPlanDetailFn(planList.value[currentPlan.value].id);
        }
      });
    }
  } else {
    if (model.modeId) {
      //阶段小结
      updateActivityContent({
        id: model.modeId,
        ...model.planForm,
        planId: planList.value[currentPlan.value].id,
        parentId: STAGE_CONFIG_List.value[currentSummary.value]?.id,
        contentName: model.planForm.planName,
        activityCode: ActivityTypeEnum.STAGE_SUMMARY,
      }).then((res) => {
        if (res.code === 200) {
          ElMessage.success('保存成功');
          getPlanDetailFn(planList.value[currentPlan.value].id);
        }
      });
    } else {
      addActivityContent({
        projectId,
        orgId,
        activityCode: ActivityTypeEnum.STAGE_SUMMARY,
        planId: planList.value[currentPlan.value].id,
        contentName: model.planForm.planName,
        parentId: STAGE_CONFIG_List.value[currentSummary.value]?.id,
      }).then((res) => {
        if (res.code === 200) {
          ElMessage.success('新增成功');
          getPlanDetailFn(planList.value[currentPlan.value].id);
        }
      });
    }
  }
  model.planDialog = false;
  model.planForm.planName = '';
  model.loading = false;
};

/**
 *
 * @param type 方案类型 1:方案列表新增 2:活动总结新增 3:小结
 */
const addPlanShowDialog = (type) => {
  model.planDialog = true;
  model.modeId = '';
  model.planForm.planName = '';
  model.planForm.type = type;
};
function refreshData(type) {
  if (type == 1) {
    // 方案列表
    getPlanFn(activeId.value);
  } else if (type == 2) {
    // 活动总结
    getPlanDetailFn(planList.value[currentPlan.value].id);
  }
}
const delPlanFn = (id) => {
  delPlan([id]).then((res) => {
    if (res.code === 200) {
      ElMessage.success('删除成功');
      getPlanFn(activeId.value);
      return;
    }
    ElMessage.error('删除失败');
  });
};

const editActivity = (item, type) => {
  if (item.attachmentNo) {
    // 文件上传
    schemeFileDialogRef.value.showDialog(item, 'edit', type);
  } else if (item.wordNo) {
    // 新增方案
    model.modeId = item.id;
    model.planDialog = true;
    model.planForm.type = type;
    model.planForm.planName = item.name;
  }
};

const addStage = (activityCode) => {
  addActivityContent({
    projectId,
    orgId,
    activityCode,
    planId: planList.value[currentPlan.value].id,
  }).then((res) => {
    if (res.code === 200) {
      ElMessage.success('新增成功');
      getPlanDetailFn(planList.value[currentPlan.value].id);
      return;
    }
    ElMessage.error('新增失败');
  });
};

const delActivity = (id) => {
  delActivityContent([id]).then((res) => {
    if (res.code === 200) {
      ElMessage.success('删除成功');
      getPlanDetailFn(planList.value[currentPlan.value].id);
      return;
    }
    ElMessage.error('删除失败');
  });
};

const fieldEdit = (item) => {
  model.fieldTitle = '编辑';
  formDefaultValue.value = item.children;
  model.modeId = item.id;
  model.autoStatDialog = true;
};

const fieldDetail = (item) => {
  formDefaultValue.value = item.children.map((item) => ({ ...item, disabled: true }));
  model.modeId = item.id;
  model.fieldTitle = '详情';
  model.autoStatDialog = true;
};

const fieldDel = (id) => {
  delStatContent([id]).then((res) => {
    if (res.code === 200) {
      ElMessage.success('删除成功');
      getPlanDetailFn(planList.value[currentPlan.value].id);
      return;
    }
    ElMessage.error('删除失败');
  });
};
const noticeComRef = ref(null);
const selectPlan = (index) => {
  currentPlan.value = index;
  getPlanDetailFn(planList.value[index].id);
};
let activeTab = ref({});
// tab点击
const navClick = (item) => {
  activeTab.value = item;
  activeId.value = item?.id;
  getPlanFn(item?.id);
};

/**
 * 字段提交
 */
const fieldSubmit = () => {
  model.loading = true;
  dynamicForm.value.handleSubmit().then((res) => {
    if (res && res.length) {
      if (model.modeId) {
        const list = res.map((item) => {
          return {
            ...item,
            planId: planList.value[currentPlan.value].id,
            orgId,
            projectId,
          };
        });
        updateStatContent(list).then((res) => {
          model.loading = false;
          if (res.code === 200) {
            ElMessage.success('保存成功');
            model.autoStatDialog = false;
            getPlanDetailFn(planList.value[currentPlan.value].id);
            return;
          }
          ElMessage.error('保存失败');
        });
      } else {
        const list = res.map((item) => {
          return {
            content: item.content,
            contentName: item.contentName,
            planId: planList.value[currentPlan.value].id,
            orgId,
            projectId,
          };
        });
        addStatContent(list).then((res) => {
          if (res.code === 200) {
            model.autoStatDialog = false;
            model.loading = false;
            ElMessage.success('保存成功');
            getPlanDetailFn(planList.value[currentPlan.value].id);
          }
        });
      }
    }
  });
};
// 下载
function downloadFile(files, name) {
  let { filePath } = files[0] || {};
  if (filePath && name) {
    downloadFileByName(filePath, name);
  }
}
// 编制
function establishmentFn(row, type, model = 'edit') {
  if (model == 'view' && !row.wordFile[0]?.filePath) {
    ElMessage.warning('暂无文件!');
    return;
  }
  let path = '/planPreparation';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  url.searchParams.append('fromPath', '/production/safetyActives/specialWork');
  url.searchParams.append('configType', 'specialWork');
  url.searchParams.append('dataId', row.id);
  url.searchParams.append('model', model);
  if (type == 2 || type == 3) {
    // 活动总结编制
    url.searchParams.append('moduleType', 'activity');
    url.searchParams.append('rowData', JSON.stringify(row));
  }
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'PLAN_PREPARATION');
}
// 获取方案列表
const getPlanFn = (activityId) => {
  navLoading.value = true;
  getPlan({ orgIds: orgList.value?.map((item) => item.id), projectId: projectId, activityId }).then((res) => {
    navLoading.value = false;
    if (res.code === 200) {
      planList.value = res.data;
      if (res.data?.length) {
        getPlanDetailFn(res.data[0].id);
      } else {
        noticeComRef.value?.getData();
      }
    }
  });
};
//获取方案详情
const getPlanDetailFn = (id) => {
  getPlanDetail(id).then((res) => {
    if (res.code === 200) {
      currentPlanDetail.value = res.data || {};
      currentPlanDetail.value.planConfigContentVos = (currentPlanDetail.value?.planConfigContentVos || []).map((item) => {
        if (item.activityCode == ActivityTypeEnum.STAGE_CONFIG) {
          return { ...item, dateRange: item.startDate && item.endDate ? [item.startDate, item.endDate] : [] };
        } else {
          return item;
        }
      });
      noticeComRef.value?.getData();
    }
  });
};
function initPageData() {
  getActiveConfig({ status: '1', orgIds: orgList.value?.map((item) => item.id), projectId, init: false }).then((res) => {
    if (res.code === 200) {
      activeConfig.value = res.data ?? {};
      activeTab.value = res.data?.activityVo[0];
      activeId.value = res.data?.activityVo[0]?.id ?? '';
      if (activeId.value) {
        getPlanFn(activeId.value);
      }
      selectedList.value = [];
      loading.value = false;
    }
  });
  getMaintenanceUser();
}
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    initPageData();
  },
  { deep: true }
);
onMounted(() => {
  sectionInfo.value = getCurOrgAndProjectId(2);
  initPageData();
});
</script>
<style lang="scss" scoped>
.container {
  width: 100%;
  height: calc(100vh - 180px);

  .blcok {
    border-radius: 10px;
    background-color: #f9f9f9;
    overflow: hidden;
    padding: 10px;
  }

  .navItem {
    cursor: pointer;
    text-align: center;
  }

  .active {
    color: #377cf2;
  }
}

.gridMangerContainer_right {
  border-radius: 20px;
  width: 75%;
  background-color: white;
  overflow: hidden;
}
</style>
