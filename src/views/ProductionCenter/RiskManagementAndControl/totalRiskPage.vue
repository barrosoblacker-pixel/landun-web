<template>
  <div class="w-full h-full flex flex-col overflow-hidden bg-[#f3f6fb]">
    <div class="flex-1 w-full bg-white rounded-[12px] overflow-hidden flex flex-col p-4">
      <!--  @value-change="handleValueChange" -->
      <SearchForm
        title="总体风险评估"
        @reset="exportParamsFunc"
        :formConfig="filterConfig"
        :customKey="'name'"
        preserve-single-batch-order
        @search="handleSearch"
        placeholder="文件名称">
        <template #buttonGroup>
          <div class="flex">
            <el-button
              class="batch-btn"
              type="primary"
              v-permission="'system:total:onlineArgumentation'"
              v-show="sectionInfo.isOwnSection"
              plain
              @click="letterReview"
              >发起在线论证</el-button
            >
            <el-button
              class="batch-btn"
              type="primary"
              plain
              @click="goRiskAssessExportfunc()"
              :disabled="selectedUsers.length == 0"
              v-permission="'system:total:download'"
              >批量下载</el-button
            >
            <el-dropdown v-show="sectionInfo.isOwnSection" trigger="click" popper-class="toolbar-dropdown-menu" v-permission="'system:total:opinion'">
              <el-button class="batch-btn toolbar-dropdown-trigger">
                评审意见<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :disabled="selectedUsers.length != 1" @click="showReviewLoad()"> 新增意见 </el-dropdown-item>
                  <el-dropdown-item :disabled="selectedUsers.length != 1" @click="showOpinionDrawer()">意见上传</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-button type="primary" v-show="sectionInfo.isOwnSection" @click="showStandardDrawer(null, 'add')" v-permission="'system:total:upload'"
              >文件上传</el-button
            >
          </div>
        </template>
      </SearchForm>

      <el-table
        v-if="tableConfigReady"
        :default-sort="{ order: 'descending' }"
        @sort-change="sortChange"
        @header-dragend="handleHeaderDragend"
        @selection-change="handleSelectionChange"
        :data="feedbackTable"
        v-loading="loading"
        style="flex: 1"
        row-key="id"
        class="w-full no-border-table"
        border>
        <el-table-column type="selection" width="55" :resizable="false" />
        <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
        <el-table-column
          label="项目名称"
          align="left"
          prop="projectName"
          :width="colWidths.projectName"
          min-width="150"
          show-overflow-tooltip
          v-if="getTitleType('projectName')">
          <template #default="scope">
            <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="标段号"
          align="left"
          prop="orgCode"
          :width="colWidths.orgCode"
          min-width="120"
          show-overflow-tooltip
          v-if="getTitleType('bidSectionName')">
          <template #default="scope">
            <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="文件名称" align="left" column-key="name" :width="colWidths.name" min-width="180" show-overflow-tooltip>
          <template #default="scope">
            <div class="text-[#3F97F8] cursor-pointer" @click="handlePreview(scope.row.attachment?.filePath)">
              {{ scope.row.name ? scope.row.name : '-' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="专家评审意见" align="left" column-key="reviewOpinion" :width="colWidths.reviewOpinion" min-width="140">
          <template #default="scope">
            <span v-if="!scope.row.add" class="text-[#F68339]">{{ scope.row.add ? scope.row.add : '待添加' }}</span>
            <span v-else class="text-[#409eff] cursor-pointer" @click="goReviewfunc(scope.row)">{{ '查看' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="论证结论" align="left" column-key="reviewResult" :width="colWidths.reviewResult" min-width="120">
          <template #default="scope">
            <DictTag
              v-if="scope.row.reviewResult"
              class="text-tag"
              effect="light"
              round
              :options="objectToTagsEnum(statusOptions)"
              :value="scope.row.reviewResult ?? '-'" />
            <span v-else>{{ '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="提交人" align="left" column-key="createBy" :width="colWidths.createBy" min-width="120">
          <template #default="scope">
            <span>{{ scope.row.createBy?.name ? scope.row.createBy?.name : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="提交时间" sortable align="left" prop="createTime" :width="colWidths.createTime" min-width="150" show-overflow-tooltip>
          <template #default="scope">
            <span>{{ scope.row.createTime ? scope.row.createTime : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              @click="showEditorDrawer(row, 'edit')"
              v-permission="'system:total:editor'"
              v-show="sectionInfo.isOwnSection"
              >编辑</el-button
            >
            <el-button link type="primary" @click="goDetailsFun(row)" v-permission="'system:total:details'">详情</el-button>
            <el-button
              link
              el-button
              type="danger"
              @click="riskDeleteFunc(row)"
              v-permission="'system:total:delete'"
              v-show="sectionInfo.isOwnSection"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <BasePagination
        v-show="initState.total > 0"
        v-model:page="exportParams.pageNumber"
        v-model:limit="exportParams.pageSize"
        :total="initState.total"
        @change="() => getTableList()">
      </BasePagination>
      <!-- 新增/编辑-上传文件-->
      <standardFileDialog ref="standardFileDialogRef" @refresh-data="getTableList" :customModule="'TOTALRISK_SHOW'" />
      <!--评审意见  -->
      <reviewLoad ref="reviewLoadRef" @refresh-data="getTableList" />
      <!-- 详情 -->
      <totalDetailsload ref="totaDetailsloadRef" />
      <!-- 查看评审意见详情 -->
      <reviewLoadDetail ref="reviewLoadDetailRef" />
      <!-- 新增评审意见 -->
      <pinionDrawer ref="opinionDrawerRef" @refresh-data="getTableList" />
    </div>
  </div>
</template>

<script setup>
import { download, objectToTagsEnum, windowOpenOnlineLetter } from '@/utils/utils';
import pinionDrawer from './components/pinionDrawer.vue';
import DictTag from '@/components/base/DictTag.vue';
import { handlePreview } from '@/utils/file';
import { getTitleType } from '@/utils/titleTypeShow';
import { riskLevel } from '@/enums/riskManagementAndContents';
import BasePagination from '@/components/base/BasePagination.vue';
import reviewLoadDetail from './components/reviewLoadDetail.vue';
import totalDetailsload from './components/totalDetailsload.vue';
import { riskAssessQuery, riskAssessDelete } from '@/data/productionCenter/riskManagementAndControl';
import reviewLoad from './components/reviewLoad.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import standardFileDialog from './components/totalUpload.vue';
import { useLoading } from '@/composables/useLoading';
import { ref, reactive, watch, inject, computed, onMounted } from 'vue';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { ArrowDown } from '@element-plus/icons-vue';
import { useTableColStore } from '@/store/tableColStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgList, projectId: sectionProjectId } = storeToRefs(useSectionStore());
const { orgId, projectId } = userIdentity.value;
const { loading, wrapLoading } = useLoading();
import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';
const TABLE_CONFIG_CODE = 'TOTALRISK_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const standardFileDialogRef = ref(null);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const options = riskLevel;
const zhbId = ref(null); // 建设单位id
const filterConfig = [
  { label: '文件名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '论证结论', key: 'results', type: 'checkbox', options: options },
];
const statusOptions = {
  MODIFY_PASS: { type: 'warning', label: '修改后通过' },
  // AUDITING: { type: 'primary', label: '审核中' },
  PASS: { type: 'success', label: '已通过' },
  NO_PASS: { type: 'danger', label: '未通过' },
};
const feedbackTable = ref([]);
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
const sortChange = (obj) => {
  if (!obj.order) {
    return;
  }
  exportParams.sortType = SORT_MAP[obj.order];
  getTableList();
};
// 列表数据
const getTableList = () => {
  wrapLoading(async () => {
    const orgIds = [];
    if (orgList.value && orgList.value.length > 0) {
      orgIds.push(...orgList.value.map((item) => item.id).filter((id) => typeof id === 'string' && id));
    }
    const hasSupervisorSection = orgList.value?.some((item) =>
      Array.isArray(item.type)
        ? item.type.includes('SUPERVISOR_SECTION')
        : item.type === 'SUPERVISOR_SECTION' || (typeof item.type === 'string' && item.type.includes('SUPERVISOR_SECTION'))
    );

    if (zhbId.value && !hasSupervisorSection) {
      orgIds.push(zhbId.value);
    }

    const params = {
      ...exportParams,
      projectId: projectId || '',
      orgId: orgId || '',
      orgIds: orgIds.length > 0 ? orgIds : undefined,
    };

    try {
      const res = await riskAssessQuery(params);
      initState.total = res.data.total;
      feedbackTable.value = res.data.rows || [];
    } catch (error) {
      console.error(error);
    }
  });
};
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
const showStandardDrawer = (row, type) => {
  standardFileDialogRef.value.showDialog(row, type, 'OVERALL');
};

// 列表参数
const initState = reactive({
  total: 0,
});

// 搜索
const exportParams = reactive({
  pageNumber: 1,
  pageSize: 10,
  sortType: '',
  // orderByColumn: 'createTime', // 排序字段
  // isAsc: '', //排序的方向desc或者asc
  result: '', // 论证结论
  type: 'OVERALL', // 风险类型
  name: '',
});
const exportParamsFunc = () => {
  exportParams.pageNumber = 1;
};
const handleSearch = (params) => {
  exportParams.name = params.name;
  exportParams.results = params.results;
  getTableList();
};

const riskDeleteFunc = (row) => {
  ElMessageBox.confirm('是否确认删除本条数据?', '提示', { type: 'warning' }).then(async () => {
    await riskAssessDelete(row.id).then(() => {
      ElMessage.success('删除成功');
      getTableList();
    });
  });
};
const reviewLoadRef = ref(null);
const showReviewLoad = () => {
  // if (selectedUsers.value[0].reviewId) {
  // 提示 两次新增评审方式不统一是否清空之前内容重新添加？ 然后打开弹框
  if (selectedUsers.value[0].add == true && selectedUsers.value[0].evaluateType == '1') {
    ElMessageBox.confirm('两次新增评审方式不统一是否清空之前内容重新添加？', {
      confirmButtonText: '是',
      cancelButtonText: '否',
      type: 'warning',
    })
      .then(() => {
        //编辑
        reviewLoadRef.value.dialogClosed(selectedUsers.value[0], '新增专家评审意见');
      })
      .catch(() => {});
  } else {
    reviewLoadRef.value.dialogClosed(selectedUsers.value[0], '编辑专家评审意见');
  }
  // } else {
  //   reviewLoadRef.value.dialogClosed(selectedUsers.value[0], '新增专家评审意见');
  // }
};
const totaDetailsloadRef = ref(null);
const goDetailsFun = (row) => {
  totaDetailsloadRef.value.showDialog(row, '总体风险评估');
};
// 查看
const reviewLoadDetailRef = ref(null);
const goReviewfunc = (row) => {
  if (row.opinionFileId) {
    opinionDrawerRef.value.showDialog(row, 'detail');
  } else {
    reviewLoadDetailRef.value.dialogClosed(row, '专家评审意见详情', 'OVERALL_RISK_IDEA');
  }
};
// 编辑
const showEditorDrawer = (row, type) => {
  standardFileDialogRef.value.showDialog(row, type, 'OVERALL');
};
// 批量下载
const goRiskAssessExportfunc = async () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行下载');
    return;
  }
  // 数组逗号分隔字符串
  let selectedUsersIds = selectedUsers.value.map((item) => item.id);
  await download('/riskAssess/download/zip', selectedUsersIds);
};
// 发起在线论证
const letterReview = () => {
  windowOpenOnlineLetter();
  // router.push({ path: '/onlineLetter/examinationLetter' });
  // ElMessage.warning('功能开发中!');
};

const getProjectInfo = async (id) => {
  wrapLoading(async () => {
    const targetId = id;
    if (!targetId) return;
    const { data } = await getProjectDetail(targetId);
    if (data.zhbId) {
      zhbId.value = String(data.zhbId);
      getTableList();
    }
  });
};

// 新增评审意见
const opinionDrawerRef = ref(null);
const showOpinionDrawer = () => {
  if (selectedUsers.value[0].reviewId) {
    // 提示 两次新增评审方式不统一是否清空之前内容重新添加？ 然后打开弹框
    if (selectedUsers.value[0].add == true && selectedUsers.value[0].evaluateType == '0') {
      ElMessageBox.confirm('两次新增评审方式不统一是否清空之前内容重新添加？', {
        confirmButtonText: '是',
        cancelButtonText: '否',
        type: 'warning',
      })
        .then(() => {
          opinionDrawerRef.value.showDialog(selectedUsers.value[0], '');
        })
        .catch(() => {});
    } else {
      opinionDrawerRef.value.showDialog(selectedUsers.value[0], '');
    }
  } else {
    //新增
    opinionDrawerRef.value.showDialog(selectedUsers.value[0], '');
  }
};

watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getTableList();
  },
  { deep: true }
);

watch(
  () => sectionProjectId,
  (val) => {
    if (val?.value) {
      getProjectInfo(val?.value);
    } else {
      zhbId.value = null;
      getTableList();
    }
  },
  { immediate: true, deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
});
</script>

<style lang="scss" scoped></style>
