<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm
      :batch-actions="['二维码导出']"
      title="管理人员花名册"
      ref="SearchFormRef"
      :formConfig="filterConfig"
      :custom-key="'likeName'"
      @search="handleSearch"
      placeholder="姓名/部门/岗位">
      <template #buttonGroup>
        <div class="flex gap-x-5px">
          <el-button v-permission="'leaderTeamConfig'" type="primary" @click="showConfigDialog(null, 'leader')" v-show="sectionInfo.isOwnSection"
            >领导小组配置</el-button
          >
          <el-button type="primary" plain v-permission="'manageUser:export'" @click="importQrCodeFunc">二维码导出</el-button>
          <!-- 2025-12-17 相关功能移动至【应急管理-应急资源-应急人员下】并改名为 应急岗位配置 -->
          <!-- <el-button
            v-permission="'emergencyTeamConfig'"
            type="primary"
            @click="showConfigDialog(null, 'emergency')"
            v-show="sectionInfo.isOwnSection"
            plain
            >应急小组配置</el-button
          > -->
          <el-button class="batch-btn" v-permission="'manageUser:export'" type="primary" @click="exportData" plain>台账导出</el-button>
          <el-button
            class="batch-btn"
            v-permission="'manageUser:export'"
            type="primary"
            @click="customExport"
            plain
            :disabled="selectionList?.length != 1"
            >自定义导出</el-button
          >
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      border
      row-key="id"
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="80" fixed :resizable="false">
        <template #default="{ row }">
          <el-input
            v-model="row.rosterOrder"
            type="number"
            size="small"
            :min="1"
            :max="9999"
            placeholder="序号"
            style="width: 55px"
            :data-row-id="row.id"
            @input="handleSortInput(row)" />
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        v-if="getTitleType('projectName')"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName"
        min-width="150"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        v-if="getTitleType('bidSectionName')"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode"
        min-width="120"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="姓名" prop="name" column-key="name" :width="colWidths.name" min-width="100">
        <template #default="{ row }">
          {{ row.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="政治面貌"
        prop="politicalStatus"
        column-key="politicalStatus"
        :width="colWidths.politicalStatus"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.politicalStatus ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="部门"
        prop="departmentName"
        column-key="departmentName"
        :width="colWidths.departmentName"
        min-width="120"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.departmentName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="岗位"
        prop="postName"
        column-key="postName"
        :width="colWidths.postName"
        min-width="120"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.postName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="人员编码"
        prop="codeId"
        width="200"
        show-overflow-tooltip
        v-if="userIdentity.type === 'CONSTRUCTION_COMPANY'">
        <template #default="{ row }">
          {{ row.codeId ? row.codeId : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="交安码" width="100">
        <template #default="scope">
          <div class="flex items-center cursor-pointer">
            <img src="../../../../assets/images/qrCode.svg?url" style="width: 20px; height: 20px" @click="showQrcode(scope.row)" />
          </div>
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="进场日期"
        prop="entryDate"
        column-key="entryDate"
        :width="colWidths.entryDate"
        min-width="150"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.entryDate ? dayjs(row.entryDate).format('YYYY-MM-DD ') : '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="退场日期"
        prop="exitDate"
        column-key="exitDate"
        :width="colWidths.exitDate"
        min-width="150"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.exitDate ? dayjs(row.exitDate).format('YYYY-MM-DD ') : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="联系方式" prop="phone" column-key="phone" :width="colWidths.phone" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.phone ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="签订状态"
        prop="whetherSignLetter"
        column-key="whetherSignLetter"
        :width="colWidths.whetherSignLetter"
        min-width="120">
        <template #default="{ row }">
          <DictTag
            v-if="row.whetherSignLetter"
            effect="light"
            round
            :options="objectToTagsEnum(globalSignStatusTagsOptions)"
            :value="String(row.whetherSignLetter ?? '-')" />
          <span v-else>-</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" fixed="right" align="left" width="200" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button
              v-show="userIdentity.id == row.id && sectionInfo.isOwnSection"
              :disabled="row.whetherSignLetter != 'NO_SIGN'"
              type="warning"
              link
              @click="showDetail(row, 'SIGN')">
              签订
            </el-button>
            <el-button v-show="sectionInfo.isOwnSection" v-permission="'manageUser:detail'" type="primary" link @click="showOperateDialog(row)">
              编辑
            </el-button>
            <el-button v-permission="'manageUser:detail'" type="primary" link @click="showDetail(row, 'DETAIL')"> 详情 </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getDataList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <leaderConfig @refreshData="getDataList()" ref="leaderConfigRef" />
    <!-- 详情 -->
    <manageUserDetail ref="manageUserDetailRef" @refreshData="getDataList" />
    <!-- 编辑 -->
    <manageUserDialog ref="manageUserDialogRef" @refreshData="getDataList" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'MANAGEUSER_EXPORT'" />
    <!--二维码弹框 -->
    <el-dialog v-model="qrCodeDialog" :show-close="false" width="500">
      <template #header="{ titleId, titleClass }">
        <div class="my-header" style="text-align: center">
          <h4 :id="titleId" :class="titleClass">{{ qrcodePersonnelObj.orgCode }} - {{ qrcodePersonnelObj.projectName }}</h4>
        </div>
      </template>
      <div>
        <el-row :gutter="20">
          <el-col :span="14">
            <h3 class="text-[17px] mb-[10px] color-[#1f2937]">{{ qrcodePersonnelObj.name ?? '-' }}</h3>
            <p class="mt-[4px]">部门：{{ qrcodePersonnelObj.departmentName ?? '-' }}</p>
            <p class="no-wrap-text">岗位：{{ qrcodePersonnelObj.postName ?? '-' }}</p>
            <p class="mt-[4px]">联系方式：{{ qrcodePersonnelObj.phone ?? '-' }}</p>

            <p class="mt-[4px]">
              进场日期：{{ qrcodePersonnelObj.entryDate != null ? dayjs(qrcodePersonnelObj.entryDate).format('YYYY-MM-DD ') : '-' }}
            </p>
          </el-col>
          <el-col :span="10" style="display: flex; justify-content: center; align-items: center">
            <img :src="qrcodePersonnelObj.qrcodeImge" alt="" />
          </el-col>
        </el-row>
      </div>
    </el-dialog>
  </div>
</template>
<script setup>
import { generateQRCodeFile } from '@/utils/qrcode';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import dayjs from 'dayjs';
import { download, arrayToTree, objectToTagsEnum } from '@/utils/utils';
import { useDebounceFn } from '@vueuse/core';
import DictTag from '@/components/base/DictTag.vue';
import { ref, watch, inject, computed, onMounted } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { POLITICAL_STATUS } from '../constants';
import { globalSignStatusOptions, globalSignStatusTagsOptions } from '@/enums/global';
import { useSectionStore } from '@/store/sectionStore';
import leaderConfig from './leaderConfig.vue';
import { getManageUserService, editManageUserService } from '@/data/responsibilitySystem/index';
import { useUserStore } from '@/store/userStore';
import { getDepartmentPostTree } from '@/data/departPosition';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import manageUserDetail from './manageUserDetail.vue';
import manageUserDialog from './manageUserDialog.vue';
import { useTableColStore } from '@/store/tableColStore';

const TABLE_CONFIG_CODE = 'RESP_MANAGER_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList, sectionId } = storeToRefs(useSectionStore());
const leaderConfigRef = ref(null);
const manageUserDetailRef = ref(null);
const manageUserDialogRef = ref(null);
const loading = ref(false);
const departmentOpts = ref([]);
const postOpts = ref([]);
const filterConfig = ref([
  { label: '姓名', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '部门',
    key: 'departmentId',
    type: 'select',
    props: { placeholder: '请选择' },
    options: computed(() => departmentOpts.value),
    events: {
      change: (v) => {
        updateDepart(v);
      },
    },
  },
  { label: '岗位', key: 'postId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => postOpts.value) },
  { label: '政治面貌', key: 'politicalStatus', type: 'select', props: { placeholder: '请选择' }, options: POLITICAL_STATUS },
  {
    label: '签订状态',
    key: 'whetherSignLetterList',
    type: 'checkbox',
    options: globalSignStatusOptions?.options,
  },
  {
    label: '进场日期',
    key: 'entryDate',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
  {
    label: '退场日期',
    key: 'exitDate',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
]);

//部门更新
function updateDepart(v) {
  const selectedDept = departmentOpts.value?.find((dept) => dept.id === v);
  if (selectedDept && Array.isArray(selectedDept.posts)) {
    postOpts.value = selectedDept.posts.map((post) => ({
      value: post.id,
      label: post.postName,
    }));
  }
  SearchFormRef.value?.updateFormByKeys('postId', null);
}
const SearchFormRef = ref(null);
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
const handleSearch = (params) => {
  if (!params.departmentId) {
    SearchFormRef.value?.updateFormByKeys('postId', null);
    delete params.postId;
  }
  paginationParams.value.pageNumber = 1;

  const { entryDate, exitDate, ...restParams } = params || {};
  let entryStartDate, entryEndDate;
  if (entryDate && entryDate.length === 2) {
    [entryStartDate, entryEndDate] = entryDate;
  }
  let exitStartDate, exitEndDate;
  if (exitDate && exitDate.length === 2) {
    [exitStartDate, exitEndDate] = exitDate;
  }

  searchParams.value = {
    entryStartDate,
    entryEndDate,
    exitStartDate,
    exitEndDate,
    ...restParams,
  };

  getDataList();
};

// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};

// 行数据排序 注：实际上是在 同项目同标段 下进行排序
function updateRowSort(row) {
  let params = {
    id: row.id,
    rosterOrder: row.rosterOrder,
    leadGroup: '', // 领导小组需传控字符 否则会默认置空原有数据
  };
  editManageUserService({ ...params }).then(() => {
    ElMessage.success('操作成功!');
    // 对应输入框失去焦点
    const inputElement = document.querySelector(`input[data-row-id="${row.id}"]`);
    if (inputElement) {
      inputElement.blur();
    }
    getDataList();
  });
}
// 处理序号输入
const handleSortInput = useDebounceFn((row) => {
  const value = row.rosterOrder;

  // 验证输入值
  if (!value || value < 1 || value > 9999) {
    ElMessage.warning('请输入1-9999之间的有效序号');
    return;
  }

  // 检查是否为数字
  if (isNaN(value) || !Number.isInteger(Number(value))) {
    ElMessage.warning('请输入有效的整数序号');
    return;
  }

  // 调用排序方法
  updateRowSort(row);
}, 750);

// 领导小组-dialog
function showConfigDialog(row, type) {
  leaderConfigRef.value.showDialog(row?.id || null, type);
}
// 管理人员列表
const getDataList = () => {
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  getManageUserService({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = (res.rows || []).map((i) => {
        return {
          ...i,
          emergencyResponseGroup: i.emergencyResponseGroup?.split(','),
          phone: i.phone || i.phoneNumber || '-',
        };
      });
      selectionList.value = [];
      total.value = res.total;
      getDepartment();
    })
    .finally(() => {
      loading.value = false;
    });
};
// 获取部门岗位
const getDepartment = () => {
  // 项目标段接入后orgId传当前
  getDepartmentPostTree({ orgId: sectionId.value || sectionInfo.value.orgId, isShowAll: true }).then((res) => {
    departmentOpts.value = arrayToTree(res?.data?.data || []);
    departmentOpts.value = departmentOpts.value.map((item) => {
      return { ...item, label: item.departmentName, value: item.id };
    });
  });
};
// 编辑
function showOperateDialog(row) {
  manageUserDialogRef.value.openDialog(row);
}
// 详情
function showDetail(row, type) {
  manageUserDetailRef.value.showDrawer(row, type);
}
// 导出
async function exportData() {
  // let ids = selectionList.value.map((item) => item.id);
  const params = {
    ids: selectionList.value.map((item) => item.id),
    orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
  };
  await download('/system/managerRoster/export', params);
}
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
};
// 人员二维码
const qrCodeDialog = ref(false);
const qrcodePersonnelObj = ref({});
const showQrcode = async (row) => {
  qrcodePersonnelObj.value = row;
  let address = `${import.meta.env.VITE_BACKEND_API}/managerUserH?personId=${row.id}`;
  // let address = `http://192.168.2.11:3000/managerUserH?personId=${row.id}`;
  let res = await generateQRCodeFile(address, 'qrcode.png', {
    width: '120',
  });
  qrcodePersonnelObj.value.qrcodeImge = res;
  qrCodeDialog.value = true;
  // qrcodeDialogRef.value.showDialog(row);
};
// 二维码导出
const importQrCodeFunc = async () => {
  await download('/system/managerRoster/download/zip', {
    ids: selectionList.value.map((item) => item.id),
    // ...paginationParams.value,
    // ...exportParams.value,
    // projectId: projectId || '', // 项目ID
    orgId: sectionId.value || '', // 组织ID
  });
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDepartment();
    getDataList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getDataList();
});
</script>
<style scoped lang="scss">
:deep(.el-form-item__content) {
  width: 100% !important;
}
:deep(.upload-file) {
  width: 100%;
}
:deep(.el-upload) {
  width: 100%;
}
:deep(.el-upload) {
  width: 100%;
}
</style>
