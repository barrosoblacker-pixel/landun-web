<script setup>
// delApprovalList,
import {
  revokeApprovalMultiple,
  queryAuditDetailType,
  getIdentityAuditFlowVo,
  workSubmitApprovalResult,
} from '@/data/ProcessManagement/ProcessManagementApi';
import { DETAIL_MODAL_ENUM_OPTIONS } from '@/enums/processApproval';

import MainIndex from './AuditDrawer/mainIndex.vue';
import { objectToTagsEnum } from '@/utils/utils';
import { onMounted, ref, watch } from 'vue';
import { useLoading } from '@/composables/useLoading';
import { ElMessage, ElMessageBox } from 'element-plus';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ApprovalFlowModuleOptions, globalAuditStatusTagsOptions } from '@/enums/global';
import DictTag from '@/components/base/DictTag.vue';
import BatchAuditModal from './AuditDrawer/BatchAuditModal.vue';

import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';

const { orgList } = storeToRefs(useSectionStore());
const { loading, wrapLoading } = useLoading();
const { loading: buttonLoading, wrapLoading: wrapButtonLoading } = useLoading();
defineProps({
  isAudit: Boolean,
});
const { mapper, options } = ApprovalFlowModuleOptions;
const { options: modelTypeOptions } = DETAIL_MODAL_ENUM_OPTIONS;

const batchAuditVisible = ref(false);

// drawer开关
const modalOpen = ref(false);
// 筛选类型
const activeType = ref(modelTypeOptions[0]?.value);
// 表格数据
const tableData = ref([]);
// 表格多选--选中数据
const selectedData = ref([]);
// 表格多选--选中数据id列表
const selectedKeys = ref([]);
// 审批/查询审批的数据
// const rowData = ref({});
// 审批组件标记
const auditRef = ref();
// 审批数据所属模块类型
// const modalName = ref('');
const queryInit = { pageNumber: 1, pageSize: 10 };
// 初始化数据---{ 表单、校验规则、查询表单参数 }
const queryParams = ref({ ...queryInit });
// 无限滚动是否查询开关
const scrollFlag = ref(false);
// 无限滚动是否查询开关
const scrollCount = ref(1);
// 无限滚动是否继续请求开关
const noMore = ref(false);

const formConfig = ref([
  { key: 'modelName', label: '审核类型', type: 'select', options: options },
  { key: 'keyValue', label: '关键字', type: 'input', props: { placeholder: '请输入' } },
]);

const reset = () => {
  queryParams.value = { ...queryInit };
  noMore.value = false;
  scrollFlag.value = false;
  scrollCount.value = 1;
  modalOpen.value = false;
  activeType.value = modelTypeOptions[0]?.value;
  tableData.value = [];
  selectedKeys.value = [];
  selectedData.value = [];
};

// 初始化数据
const initData = (val) => {
  scrollCount.value = 1;
  tableData.value = [];
  load(null, val);
};

// const init = async () => {
//   queryParams.value = { ...queryInit };
//   await load();
//   rowData.value = {};
//   modalName.value = '';
//   activeType.value = modelTypeOptions[0]?.value;
// };

// 表格多选事件
const handleSelectionChange = (selection) => {
  const list = (tableData.value || []).filter((item) => (selection || []).includes(String(item.id))) || [];
  selectedData.value = list;
};

// 审核打开drawer
const handleReview = (data) => {
  auditRef.value?.open('audit', data.modelName, data.id);
};

// 查询详情数据
const handleDetail = (row) => {
  auditRef.value?.open('detail', row.modelName, row.id);
};

// 删除操作事件
// const handleDelete = async (row) => {
//   ElMessageBox.confirm('确定要删除这条数据吗？', '提示', { type: 'warning' }).then(async () => {
//     await delApprovalList(row?.id || '').then(() => {
//       ElMessage.success('删除成功');
//       initData();
//     });
//   });
// };

// 批量审核
const handleAuditMultiple = () => {
  if (!selectedData.value?.length) {
    ElMessage.warning('请选择要审核的数据');
    return;
  }
  batchAuditVisible.value = true;
};

// 批量审核确认
const confirmBatchAudit = async (form) => {
  wrapButtonLoading(async () => {
    const ids = selectedData.value.map((item) => String(item.id));
    const params = {
      type: form.result,
      ids,
      remark: form.remark,
    };
    await workSubmitApprovalResult(params).then(() => {
      ElMessage.success('批量审核成功');
      initData();
      getProcessCount();
    });
  });
};

const load = (val, params) => {
  wrapLoading(async () => {
    scrollFlag.value = true;
    await queryAuditDetailType({ ...queryParams.value, approvalType: val ?? activeType.value, pageNumber: scrollCount.value++, ...params })
      .then((res) => {
        tableData.value = [...tableData.value, ...(res?.data?.processAuditFlowVos || [])];
        if (!res?.data?.processAuditFlowVos?.length || res?.data?.processAuditFlowVos?.length < queryParams.value.pageSize) {
          noMore.value = true;
        }
      })
      .catch(() => (noMore.value = true))
      .finally(() => {
        scrollFlag.value = false;
      });
  });
};

const tabChange = (val) => {
  reset();
  activeType.value = val;
  load();
};

// 撤销审批事件
const handleRevoke = async () => {
  if (!selectedKeys.value?.length) return ElMessage.warning('请选择要撤销的审批数据');
  const flag = selectedData.value.some((item) => String(item?.type) !== 'IN_REVIEW');
  if (flag) return ElMessage.warning("仅支持撤回'审核中'状态的数据!");

  const modelMap = {};
  selectedData.value.forEach((item) => {
    const key = item.modelName;
    if (!modelMap[key]) {
      modelMap[key] = [];
    }
    modelMap[key].push(item.schemeId);
  });

  const params = {
    modelNameList: modelMap,
  };
  ElMessageBox.confirm('确定要撤销这些审核吗？', '提示', { type: 'warning' }).then(async () => {
    wrapButtonLoading(async () => {
      await revokeApprovalMultiple(params)
        .then(async () => {
          ElMessage.success('撤销成功');
          initData();
          getProcessCount();
        })
        .finally(() => {
          selectedKeys.value = [];
          selectedData.value = [];
        });
    });
  });
};

// const handleExport = () => {
//   download('audit/exportAuditDetail', { ...queryParams.value, modelName: queryParams.value.modelName });
// };

const tabCount = ref({
  WAITING_FO_RMY_REVIEW: 0,
  INITIATED: 0,
  AUDITED: 0,
  MAKE: 0,
});
const getProcessCount = async () => {
  await getIdentityAuditFlowVo('APPROVAL_PROCESS').then((res) => {
    /**
     * waitingMyReview 待我审核
     * initiated 我发起的
     * audited 已审核
     * makeCopy  抄送给我
     */
    tabCount.value = {
      WAITING_FO_RMY_REVIEW: res.data.waitingMyReview,
      INITIATED: res.data.initiated,
      AUDITED: res.data.audited,
      MAKE: res.data.makeCopy,
    };
    console.log('getIdentityAuditFlowVo ===>', res);
  });
};

// 获取tab对应的数量
const getTabCount = (tabValue) => {
  return tabCount.value[tabValue] || 0;
};

watch(
  () => orgList.value,
  () => {
    load();
    getProcessCount();
  }
);

onMounted(() => {
  load();
  getProcessCount();
});
</script>
<template>
  <div v-loading="loading" class="h-full w-full flex flex-col px-10px py-20px overflow-hidden">
    <el-tabs v-model="activeType" @tab-change="tabChange">
      <el-tab-pane v-for="item in modelTypeOptions" :key="item.value" :name="item.value" :label="`${item.label} (${getTabCount(item.value)})`">
      </el-tab-pane>
    </el-tabs>
    <SearchForm :formConfig="formConfig" @search="initData" placeholder="标段号/名称">
      <template #buttonGroup>
        <el-button
          v-if="activeType === 'WAITING_FO_RMY_REVIEW'"
          :loading="buttonLoading"
          type="primary"
          @click="handleAuditMultiple"
          :disabled="!selectedData?.length"
          style="margin-right: 15px"
          plain
          >{{ '批量审核' }}
        </el-button>
        <el-button
          v-if="activeType === 'INITIATED'"
          :loading="buttonLoading"
          type="primary"
          @click="handleRevoke"
          :disabled="!selectedData?.length"
          style="margin-right: 15px"
          plain
          >{{ '撤销审核' }}
        </el-button>
        <!-- <el-button type="primary" @click="handleExport" :disabled="!selectedData?.length" plain>{{ '导出' }} </el-button> -->
      </template>
    </SearchForm>
    <div class="audit_list" v-if="tableData.length">
      <el-checkbox-group v-model:model-value="selectedKeys" @change="handleSelectionChange">
        <ul v-infinite-scroll="load" :infinite-scroll-disabled="scrollFlag || noMore" class="audit_list_ul">
          <li v-for="item in tableData" :key="item.id" class="auditItem">
            <div class="w-full flex justify-start items-center">
              <div class="auditCheckbox" v-if="['IN_REVIEW', 'INITIATED', 'WAITING_FO_RMY_REVIEW'].includes(activeType)">
                <el-checkbox :value="item.id" size="large" />
              </div>
              <div class="audit_content">
                <el-form :inline="true" style="width: 90%">
                  <el-row :gutter="10" class="audit_content_grid">
                    <el-col :span="8">
                      <el-form-item label="标段：">
                        <div class="text">{{ item?.orgCode ?? '-' }}</div>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="审核类型：">
                        <div class="text">{{ mapper[item.modelName] || '-' }}</div>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="名称：">
                        <el-tooltip :content="item.schemeName" placement="top-start">
                          <div class="text max-w-200px">{{ item?.schemeName || '-' }}</div>
                        </el-tooltip>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8"
                      ><el-form-item label="提交人：">
                        <div class="text">{{ item?.createBy?.name || '-' }}</div>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="提交时间：">
                        <div class="text">{{ item?.createTime }}</div>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="状态：">
                        <DictTag round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="item?.type" />
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </div>
            </div>
            <div class="actionButton">
              <el-button v-if="isAudit && activeType === 'WAITING_FO_RMY_REVIEW'" link type="primary" @click="() => handleReview(item)">
                审核
              </el-button>
              <el-button link type="primary" @click="() => handleDetail(item)">详情 </el-button>
              <!-- <el-button
                v-if="isAudit && activeType === 'INITIATED'"
                link
                type="danger"
                class="text-[14px]"
                :disabled="item?.type === 'PASSED' || item?.type === 'IN_REVIEW'"
                @click="() => handleDelete(item)">
                <span>{{ '删除' }}</span>
              </el-button> -->
            </div>
          </li>
        </ul>
      </el-checkbox-group>
      <p v-if="scrollFlag" class="text-center text-[16px] font-400 text-[#979494d9]">Loading...</p>
    </div>
    <el-empty class="flex-1" v-else :image-size="140" />
    <!-- 审核弹框-->
    <MainIndex ref="auditRef" @initList="initData" />

    <BatchAuditModal v-model:open="batchAuditVisible" @confirm="confirmBatchAudit" />
  </div>
</template>
<style scoped lang="scss">
:deep(.el-tabs) {
  .el-tabs__nav-wrap {
    width: fit-content;
    margin: 0 auto 8px;
  }
  // 标签内文字水平居中
  .el-tabs__item {
    text-align: center;
  }
}

.audit_list {
  padding: 0 0 5px;
  flex: 1;
  overflow-y: auto;
  height: 100%;
  padding-right: 10px;

  .audit_list_ul {
    display: flex;
    flex-direction: column;
    gap: 10px;

    .auditItem {
      width: 100%;
      background-color: rgb(249, 249, 249);
      height: 100px;
      border-radius: 10px;
      box-sizing: border-box;
      overflow: hidden;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .auditCheckbox {
        padding: 0 10px 0 15px;
        height: 100px;
        display: flex;
        justify-content: center;
        align-items: center;
      }

      .audit_content {
        flex: 1;
        padding: 15px 20px;
        box-sizing: border-box;
        overflow: hidden;
        display: flex;
        align-items: center;

        .audit_content_grid {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          width: 100%;
        }
      }
    }
  }
}

:deep(.audit_content) {
  .el-form-item {
    margin-bottom: 0;
  }
}

.actionButton {
  width: auto;
  display: flex;
  justify-content: space-around;
  flex-wrap: nowrap;
  padding-right: 20px;
}

.text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-right: 20px;
}
</style>
