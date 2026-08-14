<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <!-- 监理细则 -->
    <SearchForm
      title="监理细则"
      :formConfig="filterConfig"
      :custom-key="'fileName'"
      @reset="handleReset"
      @search="handleSearch"
      placeholder="细则名称">
      <template #buttonGroup>
        <div class="flex gap-x-5px">
          <el-button
            v-show="sectionInfo.isOwnSection"
            type="primary"
            @click="godetailedRulesFun('add', 'detailedRules', '')"
            v-permission="'system:DetailedRules:add'">
            新增细则
          </el-button>
          <WithPermission :menu-code="'system:DetailedRules:publish'">
            <InitiateApprovalButton
              v-show="sectionInfo.isOwnSection"
              type="primary"
              :disabled="!selectionList.length || selectionList.some((item) => ['PASSED', 'IN_REVIEW'].includes(item?.auditStatus ?? ''))"
              :modelName="ApprovalFlowModuleEnum.SUPERVISION_REGULATIONS"
              :callback="callback"
              @submit-success="getPersonnelList" />
          </WithPermission>
          <WithPermission :menu-code="'system:DetailedRules:publish'">
            <RevokeApprovalButton
              v-show="sectionInfo.isOwnSection"
              type="primary"
              :disabled="!selectionList.length || selectionList.some((item) => item?.auditStatus !== 'IN_REVIEW')"
              :modelName="ApprovalFlowModuleEnum.SUPERVISION_REGULATIONS"
              :callback="callback"
              @submit-success="getPersonnelList" />
          </WithPermission>
          <el-button type="primary" class="batch-btn" plain @click="detailedRulesBatchDownload()" v-permission="'system:DetailedRules:download'"
            >批量下载</el-button
          >
        </div>
      </template>
    </SearchForm>

    <el-table
      v-if="tableConfigReady"
      :data="personnelTable"
      v-loading="loading"
      @sort-change="sortChange"
      @selection-change="detailedRulesSelectionChange"
      @header-dragend="handleHeaderDragend"
      row-key="id"
      border
      class="w-full flex-1 no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        label="项目名称"
        prop="projectName"
        min-width="100"
        :width="colWidths.projectName"
        show-overflow-tooltip
        v-if="getTitleType('projectName')" />
      <el-table-column
        align="left"
        label="标段号"
        prop="sectionNo"
        min-width="100"
        :width="colWidths.sectionNo"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')" />
      <el-table-column align="left" label="细则名称" prop="fileName" min-width="160" :width="colWidths.fileName" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="text-[#3F97F8] cursor-pointer truncate w-[100%]" @click="handlePreview(row.fileList?.[0]?.filePath)">
            {{ row.fileName }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="审核状态" key="status" prop="status" align="left" min-width="100" :width="colWidths.status" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.auditStatus ?? '-')" round />
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" column-key="createByName" min-width="100" :width="colWidths.createByName" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.createBy?.name || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建时间" sortable="custom" prop="createTime" min-width="160" :width="colWidths.createTime" />
      <el-table-column label="操作" fixed="right" align="left" min-width="100" :resizable="false">
        <template #default="{ row }">
          <el-button
            v-show="sectionInfo.isOwnSection"
            link
            type="primary"
            :disabled="['PASSED', 'IN_REVIEW'].includes(row?.auditStatus ?? '')"
            @click="godetailedRulesFun('edit', 'detailedRules', row)"
            v-permission="'system:DetailedRules:add'"
            >编辑</el-button
          >
          <el-button v-show="sectionInfo.isOwnSection" link type="primary" @click="handleDetails(row)" v-permission="'system:DetailedRules:details'"
            >详情</el-button
          >
          <el-button
            link
            type="primary"
            @click="handleDownload(row.fileList?.[0]?.filePath, row.fileName)"
            v-permission="'system:DetailedRules:download'"
            >下载</el-button
          >
          <el-button
            v-show="sectionInfo.isOwnSection"
            link
            el-button
            type="danger"
            @click="detailedRulesDelete(row)"
            v-permission="'system:DetailedRules:delete'"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getPersonnelList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <!-- 新增/编辑-上传文件-->
    <detailedRlanningRulesUploading :customModule="'JLXZ_SHOW'" ref="detailedRlanningRulesUploadingRef" @refresh-data="getPersonnelList" />

    <!-- 详情 -->
    <DefaultDialog :lock-scroll="false" :title="'详情'" v-model="visible" destroy-on-close append-to-body width="600px">
      <el-scrollbar height="450px" v-loading="detailLoading">
        <div>
          <div class="pb-3">监理细则</div>
          <div class="details_info">
            <div>细则名称：{{ detailObj.fileName }}</div>
            <FileUpload
              :customModule="'JLXZ_SHOW'"
              :nameWidth="430"
              :showUploadBtn="detailObj?.fileList?.length < 1"
              :org-id="orgId"
              :project-id="projectId || ''"
              :limit="1"
              :show-del="false"
              :show-tips="false"
              :file-type="['pdf']"
              v-model="detailObj.fileList">
              <template #default>
                <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                  <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                  <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                </div>
              </template>
            </FileUpload>
          </div>
        </div>
        <div v-if="detailObj.bscSpecialSchemeList?.length > 0">
          <div class="py-3">关联专项施工方案</div>
          <div v-for="item in detailObj.bscSpecialSchemeList" :key="item.id">
            <div class="details_info mb-3">
              <div>方案名称：{{ item.name }}</div>
              <FileUpload
                :customModule="'JLXZ_SHOW'"
                :nameWidth="430"
                :showUploadBtn="detailObj?.fileList?.length < 1"
                :org-id="orgId"
                :project-id="projectId || ''"
                :limit="1"
                :show-del="false"
                :show-tips="false"
                :file-type="['pdf']"
                v-model="item.schemeFile">
                <template #default>
                  <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </div>
          </div>
        </div>
      </el-scrollbar>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { UploadFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum, downloadFileByName, download, pdfViewByType } from '@/utils/utils';
import { ApprovalFlowModuleEnum, globalAuditStatusTagsOptions, globalAuditStatusOptions } from '@/enums/global';
import { getTitleType } from '@/utils/titleTypeShow';
import { defile } from '@/utils/jsencrypt';
import { useAppStore } from '@/store/app';
import { supervisionPlanList, supervisionPlanDelete, supervisionPlanDetail } from '@/data/ManagementSystem/supervisionPlanning';
import detailedRlanningRulesUploading from './detailedRlanningRulesUploading.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ref, onMounted, watch, inject, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { useTableColStore } from '@/store/tableColStore';
const { updateIsShowViewer, updateUrlList } = useAppStore();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const loading = ref(false);
const detailedRlanningRulesUploadingRef = ref(null);
const TABLE_CONFIG_CODE = 'SUP_RULE_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const { options } = globalAuditStatusOptions;
import { useLoading } from '@/composables/useLoading';
const { loading: detailLoading, wrapLoading } = useLoading();
const visible = ref(false);
const detailObj = ref({});
const filterConfig = [
  {
    label: '细则名称',
    key: 'fileName',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '提交人',
    key: 'submitter',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '审核状态',
    key: 'auditStatusList',
    type: 'checkbox',
    options: options.filter((item) => !['ENABLE', 'DEACTIVATE', 'DRAFT'].includes(item?.value ?? '')),
  },
];
const exportParams = ref({
  orgIds: [], // 组织机构ID数组
  orgId: orgId, // 组织机构ID
  projectId: projectId, // 项目ID
  type: 'SUPERVISION_RULES', // 监理规划
});
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};

const total = ref(0);
const paginationParams = ref({ pageNumber: 1 });
const personnelTable = ref([]);
const handleSearch = (params) => {
  let { orgId, projectId, orderByColumn } = exportParams.value;
  exportParams.value = { orderByColumn, orgId, projectId, type: 'SUPERVISION_RULES', ...params };

  getPersonnelList();
};
const handleReset = () => {
  paginationParams.value.pageNumber = 1;
  exportParams.value = {
    orgIds: orgList.value.map((item) => item.id),
    orgId: orgId,
    projectId: projectId,
    type: 'SUPERVISION_RULES',
  };
  getPersonnelList();
};
// 人员列表
const getPersonnelList = () => {
  loading.value = true;
  exportParams.value.orgIds = orgList.value.map((item) => item.id);
  supervisionPlanList({ ...paginationParams.value, ...exportParams.value }).then((res) => {
    loading.value = false;
    personnelTable.value = res.rows;
    total.value = res.total;
  });
};
// 删除操作
const detailedRulesDelete = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await supervisionPlanDelete(row.id).then(() => {
      loading.value = true;
      ElMessage.success('删除成功');
      getPersonnelList();
    });
  });
};

const callback = () => {
  return selectionList.value?.map((item) => item?.id ?? '').filter(Boolean);
};
// 预览文件
const handlePreview = (url) => {
  if ((defile(url).match(/\.([^.]*)$/)?.[1] || '') === 'pdf') {
    pdfViewByType({ file: defile(url), page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(defile(url).match(/\.([^.]*)$/)?.[1] || '')) {
    updateUrlList([defile(url)]);
    updateIsShowViewer(true);
  } else ElMessage.warning('暂不支持预览');
};
const handleDownload = (filePath, fileName) => {
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
};
const godetailedRulesFun = (type, jlType, row) => {
  detailedRlanningRulesUploadingRef.value.showDialog(type, jlType, row);
};

const selectionList = ref([]);
const detailedRulesSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 批量下载
const detailedRulesBatchDownload = async () => {
  if (selectionList.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行下载');
    return;
  }
  const ids = selectionList.value.map((item) => item.id);
  await download('system/supervisionPlan/download/zip', ids);
};

const handleDetails = (row) => {
  visible.value = true;
  detailObj.value = {};
  getDataDetail(row.id);
};

function getDataDetail(id) {
  wrapLoading(async () => {
    await supervisionPlanDetail(id).then(({ data }) => {
      detailObj.value = data;
      if (detailObj.value.bscSpecialSchemeList?.length) {
        detailObj.value.bscSpecialSchemeList.forEach((item) => {
          if (!Array.isArray(item.schemeFile)) {
            item.schemeFile = item.schemeFile ? [item.schemeFile] : [];
          }
        });
      }
    });
  });
}
function sortChange(data) {
  if (!data.order) {
    return;
  }
  exportParams.value.orderByColumn = SORT_MAP[data.order];
  getPersonnelList();
}
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getPersonnelList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getPersonnelList();
});
</script>

<style lang="scss" scoped>
.details_info {
  background-color: rgba(251, 251, 251, 1);
  padding: 16px;
  border-radius: 8px;
}
:deep(.el-upload-list__item) {
  background-color: #fff !important;
}
:deep(.fileName) {
  margin: 0 !important;
}
</style>
