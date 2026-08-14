<script setup>
import { queryAuditDetailType, workSubmitApprovalResult } from '@/data/ProcessManagement/ProcessManagementApi';
import { onMounted, ref } from 'vue';
import { useLoading } from '@/composables/useLoading';
import { ElMessage } from 'element-plus';
import { globalAuditStatusTagsOptions, ApprovalFlowModuleOptions } from '@/enums/global';
import { approvalResult } from '@/enums/processApproval';
import BasePagination from '@/components/base/BasePagination.vue';
// import { useSectionStore } from '@/store/sectionStore';
import MainIndex from '@/views/ProcessManagement/AuditDrawer/mainIndex.vue';
// import { storeToRefs } from 'pinia';
import inputSearch from '@/components/biz/inputSearch.vue';
// const { orgList } = storeToRefs(useSectionStore());
const { loading, wrapLoading } = useLoading();
// const { loading: buttonLoading, wrapLoading: wrapButtonLoading } = useLoading();
defineProps({
  isAudit: Boolean,
});
const { mapper } = ApprovalFlowModuleOptions;
// const { mapper } = approvalResultOptions;
// 审批组件标记
const auditRef = ref();
// 表格数据
const tableData = ref([]);
// 表格多选--选中数据
const selectedData = ref([]);
// 表格多选--选中数据id列表
const selectedKeys = ref([]);

const queryInit = { pageNumber: 1, pageSize: 10 };
// 初始化数据---{ 表单、校验规则、查询表单参数 }
const queryParams = ref({ ...queryInit });
// 无限滚动是否查询开关
// const scrollFlag = ref(false);
// 无限滚动是否查询开关
// const scrollCount = ref(1);
// 无限滚动是否继续请求开关
const noMore = ref(false);

const searchData = (val) => {
  if (!val) delete queryParams.value.keywords;
  initData();
};

// 初始化数据
const initData = () => {
  // scrollCount.value = 1;
  tableData.value = [];
  load();
};

// 表格多选事件
const handleSelectionChange = (selection) => {
  const list = (tableData.value || []).filter((item) => (selection || []).includes(String(item.id))) || [];
  selectedData.value = list;
};

// 批量审核
const handleAuditMultiple = () => {
  wrapLoading(async () => {
    const ids = selectedData.value?.map((item) => String(item?.id)) || [];
    const params = {
      type: approvalResult.BY_STATUS,
      ids,
    };
    console.log(ids);
    await workSubmitApprovalResult(params).then(async () => {
      ElMessage.success('审核成功');
      initData();
    });
  });
};

// 查询详情数据
const handleDetail = (row) => {
  auditRef.value?.open('detail', row.modelName, row.id);
};

const load = () => {
  wrapLoading(async () => {
    // scrollFlag.value = true;
    await queryAuditDetailType({ ...queryParams.value, approvalType: 'WAITING_FO_RMY_REVIEW' })
      .then((res) => {
        tableData.value = [...tableData.value, ...(res?.data?.processAuditFlowVos || [])];
        // if (!res?.data?.processAuditFlowVos?.length || res?.data?.processAuditFlowVos?.length < queryParams.value.pageSize) {
        //   noMore.value = true;
        // }
      })
      .catch(() => (noMore.value = true))
      .finally(() => {
        // scrollFlag.value = false;
      });
  });
};

// 审核确认事件
const handleOk = (type, item) => {
  wrapLoading(async () => {
    const params = {
      type,
      ids: item.id.split(','),
    };
    await workSubmitApprovalResult(params).then(() => {
      ElMessage.success('操作成功');
      initData();
    });
  });
};

onMounted(() => {
  initData();
});
</script>
<template>
  <div v-loading="loading" class="h-full w-full flex flex-col px-10px py-20px overflow-hidden">
    <template v-if="tableData.length">
      <div class="flex justify-between pb-3">
        <el-button type="primary" @click="handleAuditMultiple" plain>{{ '批量审核' }} </el-button>
        <inputSearch
          style="width: 30%"
          class="search-input"
          v-model="queryParams.keywords"
          hintText="名称/审核类型"
          @search-change="searchData"
          @search-click="searchData"></inputSearch>
      </div>
      <div class="audit_list">
        <el-checkbox-group v-model:model-value="selectedKeys" @change="handleSelectionChange">
          <ul class="audit_list_ul">
            <li v-for="item in tableData" :key="item.id" class="auditItem">
              <div class="w-full flex justify-start items-center">
                <div class="auditCheckbox">
                  <el-checkbox :value="item.id" size="large" />
                </div>
                <div class="audit_content cursor-pointer" @click="() => handleDetail(item)">
                  <el-form :inline="true" style="width: 90%">
                    <el-row :gutter="10" class="audit_content_grid">
                      <el-col :span="8">
                        <el-form-item label="标段号：">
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
                      <el-col :span="8">
                        <el-form-item label="提交人：">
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
                          <span class="type"> {{ item?.type ? globalAuditStatusTagsOptions[item.type]?.label : '-' }}</span>
                        </el-form-item>
                      </el-col>
                    </el-row>
                  </el-form>
                </div>
              </div>
              <!-- 每个列表项的按钮 -->
              <div class="flex justify-between">
                <el-button class="w-full btn" style="border-right: none" @click="handleOk('NOT_PASS', item)">不通过</el-button>
                <el-button class="w-full btn" @click="handleOk('BY_STATUS', item)">通过</el-button>
              </div>
            </li>
          </ul>
        </el-checkbox-group>
      </div>
      <!-- <el-pagination
        v-show="tableData?.length > 0"
        class="pt-6 flex justify-end"
        v-model:current-page="queryParams.pageNumber"
        layout="total, prev, pager, next"
        :total="tableData?.length"
        @size-change="initData"
        @current-change="initData">
      </el-pagination> -->
      <BasePagination
        class="pt-6 flex justify-end"
        v-model:page="queryParams.pageNumber"
        v-model:limit="queryParams.pageSize"
        :total="tableData?.length"
        @change="initData" />
    </template>
    <el-empty class="flex-1" v-else />
    <MainIndex ref="auditRef" @initList="initData" />
  </div>
</template>
<style scoped lang="scss">
.audit_list {
  padding: 0 0 5px;
  flex: 1;
  overflow-y: auto;
  height: 100%;

  .audit_list_ul {
    display: flex;
    flex-direction: column;
    gap: 16px; // 调整列表项间距
  }

  .auditItem {
    width: 100%;
    background-color: #f7f7f7;
    border-radius: 8px;
    box-sizing: border-box;
    // overflow: hidden;
    display: flex;
    flex-direction: column;

    .auditCheckbox {
      padding: 0 12px 0 8px;
      display: flex;
      align-items: center;
    }

    .audit_content {
      flex: 1;
      display: flex;
      flex-wrap: wrap;
      padding: 15px 20px;
    }
  }
}
:deep(.audit_content) {
  .el-form-item {
    margin-bottom: 0;
  }
}

.text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-right: 20px;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
}
:deep(.el-form-item__label) {
  color: #000;
}
:deep(.btn) {
  color: rgb(61, 129, 229);
  margin-left: 0;
  border-top: none;
  font-size: 12px;
}
.type {
  color: #ff8726;
}
</style>
