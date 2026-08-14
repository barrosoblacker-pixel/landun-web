<script setup name="ApprovalManagement">
import {
  listApprovalManagement,
  // updateApproverStatus,
  putUserAReplace,
  getApplicationListByRole,
  processDel,
  processPut,
  getProcessJsonLogs,
} from '@/data/ProcessManagement/ProcessManagementApi';
import { querySelectionList } from '@/data/IdentityInterface';
import { getProjectList } from '@/data/projectAccess';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { onMounted, reactive, ref, watch, computed } from 'vue';
import addDrawer from './loadProgramme/addDrawer.vue';
import { useApprovalStore } from '@/store/approval';
import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';
import { useLoading } from '@/composables/useLoading';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import DictTag from '@/components/base/DictTag.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { MoreFilled } from '@element-plus/icons-vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import ProcessAction from './ProcessAction.vue';
import { globalAuditStatusTagsOptions } from '@/enums/global';
import { objectToTagsEnum } from '@/utils/utils';
import { getUnitUserList } from '@/data/globalData.js';
const { loading, wrapLoading } = useLoading();
const { loading: personnelLoading, wrapLoading: personnelSubmitLoading } = useLoading();
const { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
const approverStore = useApprovalStore();
const { readonly } = storeToRefs(approverStore);
const appLicationList = ref([]);
const approvalManagementList = ref([]);
const processActionRef = ref(null);
const addDrawerRef = ref();
const personalRef = ref(null);
const approvalTransferModel = ref(false);
const defaultModel = ref(appLicationList.value?.[0]?.value);
// 无限滚动是否查询开关
const scrollFlag = ref(false);
// 无限滚动是否查询开关
const scrollCount = ref(1);
// 无限滚动是否继续请求开关
const noMore = ref(false);
const updateRecord = ref(false);
const recordList = ref([]);
const approvalForm = reactive({
  replacePersonnel: '',
  beReplacePersonnel: '',
});
const projectList = ref([]);
const orgLists = ref([]);
const publicReplacePersonnelList = ref([]);
// 是否只读---详情
const copyCreateData = ref();
const queryInit = { pageNumber: 1, pageSize: 10 };
const queryParams = ref({ ...queryInit });
const formConfig = ref([]);

const load = (model) => {
  if (!defaultModel.value) return;
  wrapLoading(async () => {
    scrollFlag.value = true;
    // queryParams.value.orgIds = orgList.value?.map((item) => item.id ?? '')?.filter(Boolean);
    await listApprovalManagement({ ...queryParams.value, processModeId: model ?? defaultModel.value, pageNumber: scrollCount.value++ })
      .then((res) => {
        approvalManagementList.value = [...approvalManagementList.value, ...(res?.rows ?? [])];
        if (!res?.data?.length || res?.data?.length < queryParams.value.pageSize) noMore.value = true;
      })
      .catch(() => (noMore.value = true))
      .finally(() => (scrollFlag.value = false));
  });
};
const formSearchRef = ref();
let lastProjectIds = null;
const valueChange = async (val) => {
  if (val.projectId === lastProjectIds) {
    return;
  }
  if (val.projectId) {
    lastProjectIds = val.projectId;
    orgLists.value = [];
    let params = { ...val };
    delete params?.orgId;
    formSearchRef.value?.updateForm(params);
    const data = await querySelectionList({ projectId: val.projectId });
    if (Array.isArray(data) && data?.length !== 0) {
      orgLists.value = data.map((item) => {
        return {
          value: item.id,
          label: item.code,
        };
      });
    }
  } else {
    lastProjectIds = null;
  }
};

const handleInitQuery = () => {
  scrollCount.value = 1;
  approvalManagementList.value = [];
  load();
};

const handleAction = (type, row) => {
  processActionRef.value?.showDialog(type, row);
};

/** 流程配置操作 */
const handleConfig = (type, row) => {
  copyCreateData.value = undefined;
  addDrawerRef.value.showDrawer(type, row);
};

// 获取应用范围列表数据
const getApplicationApi = () => {
  wrapLoading(async () => {
    await getApplicationListByRole().then((res) => {
      appLicationList.value =
        res?.data?.map((item) => ({
          label: item.modeName,
          value: item.id,
        })) ?? [];
      defaultModel.value = appLicationList.value?.[0]?.value;
      load();
    });
  });
};

// 状态修改事件
const handleUpdateType = async (row) => {
  await ElMessageBox.confirm(`确定要${row.type === 'ENABLE' ? '停用' : '启用'}这条流程吗？`, '提示', { type: 'warning' }).then(async () => {
    await processPut({
      ...row,
      processModeId: defaultModel.value,
      orgId: userIdentity.value?.orgId,
      type: row.type === 'ENABLE' ? 'DEACTIVATE' : 'ENABLE',
    }).then(() => {
      handleInitQuery();
    });
  });
};

const handleSearch = (params) => {
  console.log('params', params);
  if (!params || Object.keys(params).length === 0) {
    queryParams.value.projectId = undefined;
    queryParams.value.orgIds = undefined;
  } else {
    // 过滤并处理参数
    const filteredParams = {};
    for (const key in params) {
      let value = params[key];
      if (key === 'orgIds') {
        value = Array.isArray(value) ? value : value ? [value] : [];
        console.log('value', value);
      } else {
        delete queryParams.value.orgIds;
      }
      // 保留有效非空值
      if (value || (Array.isArray(value) && value.length) || value === 0 || value === false) {
        filteredParams[key] = value;
      }
    }
    queryParams.value = { ...queryParams.value, ...filteredParams };
  }
  handleInitQuery();
};

/** model点击事件 */
const handleMenuClick = async (model) => {
  defaultModel.value = model;
  scrollCount.value = 1;
  approvalManagementList.value = [];
  load(model);
};

/** 删除按钮操作 */
const handleDelete = async (row) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    wrapLoading(async () => {
      await processDel(row?.id);
      ElMessage.success('删除成功');
      handleInitQuery();
    });
  });
};

const getRecordList = async (row) => {
  updateRecord.value = true;
  await getProcessJsonLogs(row?.id ?? '').then((res) => {
    recordList.value = res?.data;
    return res;
  });
};

const cancelRecord = () => {
  recordList.value = [];
  updateRecord.value = false;
};

// 审批移交
const approvalTransfer = () => {
  getPeopleList();
  approvalTransferModel.value = true;
};
const personnelSelect = (userId) => {
  publicReplacePersonnelList.value.forEach((item) => {
    if (item.id === userId || approvalForm.replacePersonnel === item.id || approvalForm.beReplacePersonnel === item.id) {
      item.disabled = true;
    } else {
      delete item.disabled;
    }
  });
};
// 获取标段的人员信息
const getPeopleList = async () => {
  await getUnitUserList({
    orgId: userIdentity.value?.orgId ?? '',
    status: 'ACTIVE',
    excludeIdentityTypes: ['WORKER'],
  }).then((res) => {
    publicReplacePersonnelList.value = res.rows;
  });
};
const submitPersonnel = async () => {
  // 将 validate 方法转换为 Promise 形式
  await personalRef.value?.validate();
  const res = await personnelSubmitLoading(() => putUserAReplace(approvalForm.replacePersonnel, approvalForm.beReplacePersonnel));
  if (res.code === 200) {
    ElMessage.success('提交成功');
    cancelRvalTransfer();
    load();
  }
  return res; // 返回接口数据
};
const cancelRvalTransfer = () => {
  if (!personalRef.value) return;
  personalRef.value?.resetFields();
  approvalForm.beReplacePersonnel = '';
  approvalForm.replacePersonnel = '';
  approvalTransferModel.value = false;
};

const queryProjectList = async () => {
  await getProjectList().then((res) => {
    if (res.data) {
      projectList.value = res.data.map((item) => {
        return {
          value: item.id,
          label: item.name,
        };
      });
    }
  });
};

watch(
  () => queryParams.value,
  (newVal) => {
    if (newVal.projectId !== undefined && newVal.projectId !== null) {
      queryParams.value.orgIds = undefined;
    } else {
      if (newVal.orgIds === undefined || newVal.orgIds === null || newVal.orgIds.length === 0) {
        queryParams.value.orgIds = orgList.value?.map((item) => item.id ?? '').filter(Boolean);
      }
    }
  },
  { immediate: true }
);

watch(
  () => userIdentity.value.type,
  (newType) => {
    if (newType === 'ADMIN') {
      formConfig.value = [
        { label: '项目名称', key: 'projectId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => projectList.value) },
        { label: '标段号', key: 'orgIds', type: 'select', props: { placeholder: '请选择' }, options: computed(() => orgLists.value) },
      ];
    } else {
      formConfig.value = [];
    }
  },
  { immediate: true }
);

onMounted(() => {
  getApplicationApi();
  queryProjectList();
});
</script>
<template>
  <div class="flex-1 h-full overflow-hidden flex gap-x-24px" v-loading="loading">
    <div class="w-260px h-full bg-[#F9F9F9] rounded-10px py-24px overflow-hidden flex flex-col items-center">
      <div class="mb-10px">{{ '菜单名称' }}</div>
      <div class="flex-1 overflow-hidden">
        <el-scrollbar class="w-200px h-full">
          <el-menu class="w-full h-full overflow-x-hidden" :default-active="defaultModel">
            <el-menu-item :index="item.value" v-for="item in appLicationList" :key="item.value" @click="() => handleMenuClick(item.value)">
              <div class="truncate">{{ item?.label ?? '-' }}</div>
            </el-menu-item>
          </el-menu>
        </el-scrollbar>
      </div>
    </div>
    <div class="flex-1 flex flex-col overflow-hidden gap-y-10px">
      <div class="flex justify-between">
        <SearchForm
          ref="formSearchRef"
          :showQueryIcon="userIdentity.type === 'ADMIN'"
          :showSearchInput="false"
          @valueChange="valueChange"
          :formConfig="formConfig"
          @search="handleSearch">
          <template #buttonGroup>
            <div class="flex items-center gap-1">
              <WithPermission :menu-code="'system:approvalManagement:add'">
                <el-button type="primary" plain @click="() => handleAction('add')">新增审批流程</el-button>
              </WithPermission>
              <WithPermission :menu-code="'system:processAuditFlow:replace'">
                <el-button type="primary" plain @click="approvalTransfer">审批移交</el-button>
              </WithPermission>
            </div>
          </template>
        </SearchForm>
      </div>
      <div class="flex-1 overflow-x-hidden flex flex-col gap-x-10px" v-if="approvalManagementList?.length">
        <ul v-infinite-scroll="load" :infinite-scroll-disabled="scrollFlag || noMore" class="flex flex-col gap-y-5px">
          <div v-for="item in approvalManagementList" :key="item.id" class="bg-[#F9F9F9] w-full px-20px py-5px rounded-10px flex items-center">
            <div class="flex justify-start items-center flex-1">
              <el-row :gutter="20" class="flex-1 px-10px color-[#606266] gap-y-10px py-10px">
                <el-col :span="8">
                  <div class="w-full h-full flex items-center">
                    <span>{{ '流程名称：' }}</span>
                    <el-tooltip effect="dark" :content="item?.approveName" placement="top-start">
                      <div class="flex-1 truncate">{{ item?.approveName ?? '-' }}</div>
                    </el-tooltip>
                  </div>
                </el-col>
                <el-col :span="8">
                  <div class="w-full h-full flex items-center">
                    <span>{{ '创建人：' }}</span>
                    <el-tooltip effect="dark" :content="item?.createBy?.name" placement="top-start">
                      <div class="flex-1 truncate">{{ item?.createBy?.name ?? '-' }}</div>
                    </el-tooltip>
                  </div>
                </el-col>
                <el-col :span="8">
                  <div class="w-full h-full flex items-center">
                    <span>{{ '创建时间：' }}</span>
                    <el-tooltip effect="dark" :content="item?.createTime" placement="top-start">
                      <div class="flex-1 truncate">{{ item?.createTime ?? '-' }}</div>
                    </el-tooltip>
                  </div>
                </el-col>
                <el-col :span="8">
                  <div class="w-full h-full flex items-center">
                    <span>{{ '修改时间：' }}</span>
                    <el-tooltip effect="dark" :content="item?.updateTime" placement="top-start">
                      <div class="flex-1 truncate">{{ item?.updateTime ?? '-' }}</div>
                    </el-tooltip>
                  </div>
                </el-col>

                <el-col :span="8">
                  <div class="w-full h-full flex items-center">
                    <span>{{ '状态：' }}</span>
                    <DictTag :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="item?.type" />
                  </div>
                </el-col>
                <el-col :span="8">
                  <div class="w-full h-full flex items-center">
                    <span>{{ '备注：' }}</span>
                    <el-tooltip effect="dark" :content="item?.remark" placement="top-start">
                      <div class="flex-1 truncate">{{ item?.remark ?? '-' }}</div>
                    </el-tooltip>
                  </div>
                </el-col>
              </el-row>
            </div>
            <el-dropdown trigger="click">
              <el-icon><MoreFilled /></el-icon>
              <template #dropdown>
                <el-dropdown-menu class="max-h-180px">
                  <!-- 发布后(启用)的审批流程不再支持编辑 -->
                  <el-dropdown-item>
                    <el-button
                      link
                      v-permission="'system:approvalManagement:config'"
                      :disabled="item.type === 'ENABLE'"
                      type="primary"
                      @click="() => handleConfig('config', item)">
                      流程配置
                    </el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button link v-permission="'system:approvalManagement:history'" type="primary" @click="() => getRecordList(item)"
                      >更新记录</el-button
                    >
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button link v-permission="'system:approvalManagement:edit'" type="primary" @click="() => handleAction('edit', item)"
                      >编辑</el-button
                    >
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button
                      link
                      v-permission="'system:approvalManagement:able'"
                      :disabled="item.type === 'DRAFT'"
                      type="primary"
                      @click="() => handleUpdateType(item)"
                      >{{ item.type === 'ENABLE' ? '停用' : '启用' }}</el-button
                    >
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button link v-permission="'system:approvalManagement:detail'" type="primary" @click="() => handleConfig('view', item)"
                      >详情</el-button
                    >
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button
                      v-permission="'system:approvalManagement:remove'"
                      :disabled="item?.type === '0'"
                      link
                      type="danger"
                      @click="handleDelete(item)"
                      >删除</el-button
                    >
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </ul>
        <p v-if="scrollFlag" class="text-center text-[16px] font-400 text-[#979494d9]">Loading...</p>
      </div>
      <el-empty class="flex-1" v-else />
    </div>
    <!-- 新增审批流 -->
    <addDrawer ref="addDrawerRef" :data="copyCreateData" :readonly="readonly" @init="handleInitQuery" />
    <ProcessAction ref="processActionRef" :modelType="defaultModel" @updateList="handleInitQuery" />
    <DefaultDialog v-model="approvalTransferModel" title="审批移交" width="500" destroy-on-close>
      <el-form :model="approvalForm" ref="personalRef">
        <el-form-item label="移交前人员" prop="beReplacePersonnel" :rules="[{ required: true, message: '请选择', trigger: 'change' }]">
          <el-select clearable v-model="approvalForm.beReplacePersonnel" @change="personnelSelect" placeholder="请选择">
            <el-option
              v-for="(item, index) in publicReplacePersonnelList"
              :key="index"
              :label="item.name"
              :value="item.id"
              :disabled="item.disabled" />
          </el-select>
        </el-form-item>
        <el-form-item label="移交后人员" prop="replacePersonnel" :rules="[{ required: true, message: '请选择', trigger: 'change' }]">
          <el-select clearable v-model="approvalForm.replacePersonnel" @change="personnelSelect" placeholder="请选择">
            <el-option
              v-for="(item, index) in publicReplacePersonnelList"
              :key="index"
              :label="item.name"
              :value="item.id"
              :disabled="item.disabled" />
          </el-select>
        </el-form-item>
      </el-form>
      <div>
        <el-text class="mx-1" type="danger">注意：本次操作一旦执行，将无法撤销或恢复。</el-text>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelRvalTransfer">取消</el-button>
          <el-button :loading="personnelLoading" type="primary" @click="submitPersonnel"> 确定 </el-button>
        </div>
      </template>
    </DefaultDialog>
    <DefaultDialog v-model="updateRecord" title="更新记录" width="500" destroy-on-close :before-close="cancelRecord">
      <el-timeline class="w-full">
        <el-scrollbar height="300px">
          <el-timeline-item v-for="activity in recordList" :key="activity.id" type="primary" :size="'normal'" :hollow="true">
            <div class="flex gap-x-10px">
              <span>{{ activity?.createTime ?? '' }}</span>
              <span>{{ activity?.createBy?.name ?? '' }},</span>
              <span>{{ activity?.remark ?? '' }}</span>
            </div>
          </el-timeline-item>
        </el-scrollbar>
      </el-timeline>
    </DefaultDialog>
  </div>
</template>
<style lang="scss" scoped>
:deep(.el-menu) {
  background: none;
  border: 0;
  overflow: hidden auto;
  display: flex;
  flex-direction: column;
  min-width: 180px;
  row-gap: 1px;
  .el-menu-item {
    padding: 8px 0;
    height: auto !important;
    border-radius: 8px;
    line-height: normal !important;
  }

  .el-menu-item.is-active {
    background-color: #e3effa;
    color: #337fff;
  }
}
:deep(.el-timeline) {
  .el-timeline-item {
    padding: 0 0 10px 0;
    margin: 0 5px;
  }
  .el-timeline-item__tail {
    border-color: #b2cbf5;
  }
}
</style>
