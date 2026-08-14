<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <div class="header">
      <div class="header-count">
        <div class="header-count-grid">
          <div class="header-count-item" v-for="(o, index) in staticInfoList" :key="index" :style="{ '--card-color': o.color }">
            <div class="header-count-item-num">
              <div>{{ o.num }}</div>
              <div v-if="o.increaseNum > 0" class="ml-2 text-[12px] text-[#ef4444] font-normal">较昨日+{{ o.increaseNum }}</div>
            </div>
            <div class="header-count-item-label">{{ o.label }}</div>
          </div>
        </div>
      </div>
    </div>
    <div class="ship-equipment-content-card">
      <SearchForm
        title="船机设备"
        :batch-actions="['设备退场', '二维码导出']"
        ref="SearchFormRef"
        :formConfig="filterConfig"
        :custom-key="'likeName'"
        @search="handleSearch"
        placeholder="设备名称/设备编号/设备代码">
        <template #buttonGroup>
          <div class="flex">
            <el-button
              type="primary"
              v-permission="'systemCenter_device_register'"
              @click="showDeviceDialog(null, 'add')"
              v-show="sectionInfo.isOwnSection"
              >设备登记</el-button
            >
            <el-button type="primary" v-permission="'systemCenter:device:import'" @click="showDeviceImport" plain v-show="sectionInfo.isOwnSection"
              >批量导入</el-button
            >
            <WithPermission :menu-code="'systemCenter:device:audit'">
              <InitiateApprovalButton
                type="primary"
                :disabled="!selectionList.length || selectionListOnfunc"
                :modelName="ApprovalFlowModuleEnum.SHIP_MACHINERY_EQUIPMENT"
                :callback="callback"
                @submit-success="getDataList" />
            </WithPermission>
            <WithPermission :menu-code="'systemCenter:device:audit'">
              <RevokeApprovalButton
                type="primary"
                :disabled="!selectionList.length || selectionListRevoke"
                :modelName="ApprovalFlowModuleEnum.SHIP_MACHINERY_EQUIPMENT"
                :callback="callback"
                @submit-success="getDataList" />
            </WithPermission>
            <!-- <el-button
            v-show="sectionInfo.isOwnSection"
            type="primary"
            v-permission="'systemCenter:device:out'"
            @click="showRegisterOutFn('IN')"
            plain
            :disabled="selectionList?.length != 1"
            >进场日期变更</el-button
          > -->
            <el-button
              v-show="sectionInfo.isOwnSection"
              type="primary"
              v-permission="'systemCenter_device_transfer'"
              plain
              :disabled="!selectionList?.length"
              @click="showTransferFn"
              >转移至其他项目</el-button
            >
            <el-button
              :disabled="tableList?.length <= 0"
              v-show="sectionInfo.isOwnSection"
              type="primary"
              v-permission="'systemCenter:device:qrCode'"
              @click="showExportCode"
              plain
              >二维码导出</el-button
            >
            <el-button type="primary" v-permission="'systemCenter:device:export'" @click="handleExport" plain>台账导出</el-button>
            <el-button v-permission="'systemCenter:device:export'" :disabled="selectionList?.length != 1" type="primary" plain @click="customExport"
              >自定义导出</el-button
            >
            <el-button
              v-show="sectionInfo.isOwnSection"
              type="primary"
              v-permission="'systemCenter:device:out'"
              @click="showRegisterOutFn('OUT')"
              plain
              :disabled="!selectionList?.length"
              >设备退场</el-button
            >
            <el-button type="danger" :disabled="!selectionList.length" plain @click="handleDeleteBatch" v-permission="'systemCenter_device_del'"
              >批量删除</el-button
            >
          </div>
        </template>
      </SearchForm>
      <el-table
        v-if="tableConfigReady"
        :default-sort="{ prop: 'createTime', order: 'descending' }"
        :data="tableList"
        v-loading="loading"
        @sort-change="sortChange"
        @selection-change="handleSelectionChange"
        @header-dragend="handleHeaderDragend"
        row-key="id"
        border
        class="w-full flex-1 no-border-table">
        <el-table-column type="selection" width="52" fixed :resizable="false" />
        <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
        <el-table-column
          align="left"
          v-if="getTitleType('projectName')"
          label="项目名称"
          prop="projectName"
          min-width="180"
          :width="colWidths.projectName"
          show-overflow-tooltip />
        <el-table-column
          align="left"
          v-if="getTitleType('bidSectionName')"
          label="标段号"
          prop="orgCode"
          min-width="120"
          :width="colWidths.orgCode"
          show-overflow-tooltip />
        <el-table-column align="left" label="设备类型" prop="typeName" min-width="140" :width="colWidths.typeName" show-overflow-tooltip />
        <el-table-column align="left" label="设备名称" prop="name" min-width="140" :width="colWidths.name" show-overflow-tooltip />

        <el-table-column align="left" label="设备代码" prop="code" min-width="140" :width="colWidths.code" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.code || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          align="left"
          label="设备编码"
          prop="codeId"
          min-width="150"
          show-overflow-tooltip
          column-key="codeId"
          :width="colWidths.codeId">
          <template #default="{ row }">
            {{ row.codeId ? row.codeId : '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="生产厂家" prop="manufacturer" min-width="140" :width="colWidths.manufacturer" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.manufacturer || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          align="left"
          label="出厂日期"
          sortable="custom"
          prop="manufacturing_date"
          min-width="160"
          :width="colWidths.manufacturing_date"
          show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.manufacturingDate ? dayjs(row.manufacturingDate).format('YYYY-MM-DD ') : '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="交安码" column-key="trafficCode" min-width="80" :width="colWidths.trafficCode">
          <template #default="scope">
            <div class="flex items-center cursor-pointer">
              <!-- <img src="@/assets/images/qrCode.svg" style="width: 20px; height: 20px" @click="showQrcode(scope.row)" /> -->
              <img src="../../../../assets/images/qrCode.svg?url" style="width: 20px; height: 20px" @click="showQrcode(scope.row)" />
            </div>
          </template>
        </el-table-column>
        <el-table-column align="left" label="设备编号" prop="code" min-width="200" show-overflow-tooltip column-key="code" :width="colWidths.code">
          <template #default="{ row }">
            {{ row.num ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="进场日期" sortable="custom" prop="in_time" width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.inTime ? dayjs(row.inTime).format('YYYY-MM-DD ') : '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="设备状态" prop="inOutStatus" min-width="120" :width="colWidths.inOutStatus" show-overflow-tooltip>
          <template #default="{ row }">
            <DictTag effect="light" round :options="objectToTagsEnum(statusType)" :value="String(row.inOutStatus ?? '-')" />
          </template>
        </el-table-column>
        <el-table-column align="left" label="审核状态" prop="auditStatus" min-width="120" :width="colWidths.auditStatus" show-overflow-tooltip>
          <template #default="{ row }">
            <DictTag effect="light" round :options="objectToTagsEnum(globalAuditStatusTagsOptions)" :value="String(row.auditStatus ?? '-')" />
          </template>
        </el-table-column>
        <!-- 原 出场日期 -->
        <el-table-column
          align="left"
          label="退场日期"
          sortable="custom"
          prop="out_time"
          min-width="160"
          :width="colWidths.out_time"
          show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.outTime ? dayjs(row.outTime).format('YYYY-MM-DD ') : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" align="left" width="220" :resizable="false">
          <template #default="{ row }">
            <div class="flex items-center">
              <el-button :disabled="!row.code" v-permission="'system:device:file:check'" type="primary" link @click="showDeviceArchives(row)">
                档案
              </el-button>
              <el-button
                v-show="sectionInfo.isOwnSection"
                :disabled="row.inOutStatus == 'OUT' || ['IN_REVIEW'].includes(row.auditStatus)"
                link
                v-permission="'systemCenter_device_edit'"
                type="primary"
                @click="showDeviceDialog(row, 'edit')">
                编辑</el-button
              >
              <el-button v-permission="'systemCenter_device_detail'" link @click="showDeviceDialog(row, 'detail')" type="primary"> 详情 </el-button>
              <el-button
                v-show="sectionInfo.isOwnSection"
                :disabled="row.inOutStatus == 'IN'"
                link
                el-button
                v-permission="'systemCenter_device_del'"
                type="danger"
                @click="deleteDangerFunc([row.id])">
                删除</el-button
              >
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
    </div>
    <!-- 设备-dialog -->
    <deviceDialog ref="deviceDialogRef" @refresh-data="getDataList"></deviceDialog>
    <!-- 设备导入 -->
    <Import ref="importDialogRef" title="设备导入" :templateObj="templateObj" @submit="submitImpot"></Import>
    <!-- 设备转移 -->
    <deviceTransfer ref="deviceTransferRef" @refresh-data="getDataList" />
    <!-- 设备出场 -->
    <registrationOut ref="registrationOutRef" @refresh-data="getDataList" />
    <!--二维码弹框 -->
    <el-dialog v-model="qrCodeDialog" :show-close="false" width="500">
      <template #header="{ titleId, titleClass }">
        <div class="my-header" style="text-align: center">
          <h4 class="color-[#1f2937]" :id="titleId" :class="titleClass">{{ qrcodeEquipmentObj.orgCode }} {{ qrcodeEquipmentObj.projectName }}</h4>
        </div>
      </template>
      <div>
        <el-row :gutter="20">
          <el-col :span="14">
            <h3 class="text-[17px] mb-[10px] color-[#1f2937]">{{ qrcodeEquipmentObj.name ?? '-' }}</h3>
            <p class="mt-[4px]">设备类型：{{ qrcodeEquipmentObj.typeName ?? '-' }}</p>
            <el-tooltip class="box-item" effect="dark" :content="qrcodeEquipmentObj.num" placement="top-start">
              <p class="mt-[4px] no-wrap-text">设备编号：{{ qrcodeEquipmentObj.num ?? '-' }}</p>
            </el-tooltip>
            <el-tooltip class="box-item" effect="dark" :content="qrcodeEquipmentObj.code ?? '-'" placement="top-start">
              <p class="mt-[4px] no-wrap-text">设备代码：{{ qrcodeEquipmentObj.code ?? '-' }}</p>
            </el-tooltip>
            <p class="mt-[4px] no-wrap-text">进场日期：{{ dayjs(qrcodeEquipmentObj.inTime).format('YYYY-MM-DD ') ?? '-' }}</p>
          </el-col>
          <el-col :span="10" style="display: flex; justify-content: center; align-items: center">
            <img :src="qrcodeEquipmentObj.qrcodeImge" alt="" />
          </el-col>
        </el-row>
      </div>
    </el-dialog>
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'BASIC_DEVICE_INFO'" />
  </div>
</template>

<script setup>
import { generateQRCodeFile } from '@/utils/qrcode';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import deviceDialog from './components/deviceDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import dayjs from 'dayjs';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import Import from '@/components/biz/ImportDialog.vue';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { getDeviceService, delDeviceService, importDeviceService, orgDeviceTopData } from '@/data/ManMachineManage/deviceManage';
import { objectToTagsEnum, arrayToTree, download } from '@/utils/utils';
import { globalAuditStatusTagsOptions, globalAuditStatusOptions, ApprovalFlowModuleEnum } from '@/enums/global';
import DictTag from '@/components/base/DictTag.vue';
import { ref, onMounted, watch, inject, computed } from 'vue';
// import { ArrowDown } from '@element-plus/icons-vue';
import deviceTransfer from './components/deviceTransfer.vue';
import registrationOut from './components/registrationOut.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import WithPermission from '@/components/base/WithPermission.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { statusType, SORT_MAP } from './constants';
import { useTableColStore } from '@/store/tableColStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { projectId } = userIdentity.value;
const deviceDialogRef = ref(null);
const TABLE_CONFIG_CODE = 'EQUIPMENT_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

// 设备转移
const deviceTransferRef = ref(null);
function showTransferFn() {
  ElMessage.warning('开发中!');
  // deviceTransferRef.value.showDialog(selectionList.value);
}
// 设备出场
const registrationOutRef = ref(null);
function showRegisterOutFn(type) {
  let hasOut = selectionList.value.some((item) => item.inOutStatus == 'OUT');
  if (hasOut) {
    ElMessage.warning('已退场设备不允许退场');
    return;
  }
  registrationOutRef.value.showDialog(selectionList.value, type);
}

const staticInfoList = ref([
  {
    label: '在场设备',
    key: 'onSiteEquipment',
    num: '0',
    color: '#2f80ed',
  },
  {
    label: '特种设备',
    key: 'specialEquipment',
    num: '0',
    color: '#9b51e0',
  },
  {
    label: '关键设备',
    key: 'keyEquipment',
    num: '0',
    color: '#f97316',
  },
  {
    label: '主要设备',
    key: 'mainEquipment',
    num: '0',
    color: '#ef4444',
  },
  {
    label: '待验收设备',
    key: 'equipmentAwaitingAcceptance',
    num: '0',
    color: '#ec4899',
  },
  {
    label: '使用年限≥5 年',
    key: 'serviceLife',
    num: '0',
    color: '#2f80ed',
  },
]);
// 获取头部统计信息
const getTopData = () => {
  orgDeviceTopData({
    projectId: projectId || '0000',
    orgIds: orgList.value.map((item) => item.id),
  }).then((res) => {
    // console.log('orgDeviceTopData res ===>', res)
    staticInfoList.value = staticInfoList.value.map((item) => {
      return {
        ...item,
        num: res.data?.[item.key] ? res.data[item.key] : 0,
        increaseNum: res.data?.[`${item.key}YesterdayIncrease`] ? res.data[`${item.key}YesterdayIncrease`] : 0,
      };
    });
  });
};

const loading = ref(false);
const deviceTypeOpts = ref([]);
const { options } = globalAuditStatusOptions;
const filterConfig = ref([
  // { label: '设备编号', key: 'num', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '设备类型',
    key: 'nameIds',
    type: 'cascader',
    props: {
      props: {
        label: 'managementTypeName',
        value: 'id',
        children: 'children',
        multiple: true,
        emitPath: false,
      },
      options: computed(() => deviceTypeOpts.value),
    },
  },
  { label: '设备代码/编码/编号', key: 'code', type: 'input', props: { placeholder: '请输入' } },
  { label: '生产厂家', key: 'manufacturer', type: 'input', props: { placeholder: '请输入' } },
  { label: '操作人员/设备负责人', key: 'devicePerson', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '审核状态',
    key: 'auditStatus',
    type: 'checkbox',
    options: options.filter((item) => !['ENABLE', 'DEACTIVATE', 'DRAFT'].includes(item?.value ?? '')),
  },
  {
    label: '设备状态',
    key: 'inOutStatus',
    type: 'checkbox',
    options: [
      { label: '进场', value: 'IN' },
      { label: '退场', value: 'OUT' },
    ],
  },
  {
    label: '出厂日期',
    key: 'manufacturingDate',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
  {
    label: '进场日期',
    key: 'inCreateTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
  {
    label: '退场日期',
    key: 'outCreateTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
const total = ref(0);
const exportParams = ref({});
const paginationParams = ref({ pageNumber: 1 });
const tableList = ref([]);
const handleSearch = (params) => {
  paginationParams.value.pageNumber = 1;
  let { manufacturingDate, inCreateTime, outCreateTime } = params || {};
  let { sortColumn, sortType } = exportParams.value;
  let manufacturingDateStart = manufacturingDate ? dayjs(manufacturingDate[0]).valueOf() : null;
  let manufacturingDateEnd = manufacturingDate ? dayjs(manufacturingDate[1]).valueOf() : null;
  let inTimeStart = inCreateTime ? dayjs(inCreateTime[0]).valueOf() : null;
  let inTimeEnd = inCreateTime ? dayjs(inCreateTime[1]).valueOf() : null;
  let outTimeStart = outCreateTime ? dayjs(outCreateTime[0]).valueOf() : null;
  let outTimeEnd = outCreateTime ? dayjs(outCreateTime[1]).valueOf() : null;
  exportParams.value = {
    ...params,
    sortColumn,
    sortType,
    manufacturingDateStart,
    manufacturingDateEnd,
    inTimeStart,
    inTimeEnd,
    outTimeStart,
    outTimeEnd,
  };
  getDataList();
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  exportParams.value.sortColumn = data.prop;
  exportParams.value.sortType = SORT_MAP[data.order];
  getDataList();
}
// 设备档案
function showDeviceArchives(row) {
  let path = '/deviceArchives';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  // 携带窗口参数
  url.searchParams.append('curId', row?.id || null);
  url.searchParams.append('fromPath', '/production/ManMachineManage/ShipMachineryEquipmentPage');
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'DEVICE_ARCHIVES');
}
const callback = () => {
  return selectionList.value?.map((item) => item?.id ?? '').filter(Boolean);
};
const selectionListOnfunc = computed(() => {
  return selectionList.value.some((item) => ['PASSED', 'IN_REVIEW'].includes(item?.auditStatus ?? ''));
  // return selectionList.value?.map((item) => item?.id ?? '').filter(Boolean);
});
const selectionListRevoke = computed(() => {
  return selectionList.value.some((item) => item?.auditStatus !== 'IN_REVIEW');
});
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 设备-dialog
function showDeviceDialog(row, type) {
  deviceDialogRef.value.handleDrawerVisible(row?.id || null, type);
}

// 设备二维码
const qrcodeEquipmentObj = ref({});
const showQrcode = async (row) => {
  // console.log('row', row);
  qrcodeEquipmentObj.value = row;

  let address = `${import.meta.env.VITE_BACKEND_API}/deviceH?deviceId=${row.id}`;
  // let address = `http://192.168.2.7:3000/deviceH?deviceId=${row.id}`;

  let res = await generateQRCodeFile(address, 'qrcode.png', {
    width: '120',
  });
  qrcodeEquipmentObj.value.qrcodeImge = res;
  qrCodeDialog.value = true;
  // qrcodeDialogRef.value.showDialog(row);
};
const qrCodeDialog = ref(false);
// const dialogQrCode = () => {
//   qrCodeDialog.value = false;
// };

// 设备导入提交
const submitImpot = (formData) => {
  importDeviceService(formData).then((res) => {
    if (res.code === 200) {
      ElMessage.success(res.data);
    }
    getDataList();
  });
};

// 设备列表
const getDataList = () => {
  loading.value = true;
  getTopData();
  exportParams.value.orgIds = orgList.value.map((item) => item.id);
  getDeviceService({ ...exportParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.data.rows;
      selectionList.value = [];
      total.value = res.data.total;
    })
    .finally(() => {
      loading.value = false;
    });
};
// 获取设备类型
const getDeviceTypeList = () => {
  managementList({
    managementDifferentiation: 'DEVICE_TYPE',
    orgIds: orgList.value.map((item) => item.id),
  }).then((res) => {
    deviceTypeOpts.value = arrayToTree(res.data);
    deviceTypeOpts.value = deviceTypeOpts.value.filter((item) => item.children && item.children.length > 0);
  });
};

// 批量删除
const handleDeleteBatch = () => {
  if (selectionList.value.length == 0) {
    ElMessage.warning('请选择要删除的设备');
    return;
  }
  let hasIn = selectionList.value.some((item) => item.inOutStatus == 'IN');
  if (hasIn) {
    ElMessage.warning('支持删除状态为退场的设备');
    return;
  }
  deleteDangerFunc(selectionList.value.map((item) => item.id));
};
const deleteDangerFunc = (ids) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delDeviceService({ ids }).then((res) => {
      loading.value = true;
      ElMessage.success(res.msg);
      getDataList();
    });
  });
};
// 设备导入
const importDialogRef = ref(null);
const templateObj = ref({
  title: '设备导入模版.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8z8LbULjHLzAPPGgn6TTv8Ctrbq4mVbegdfjmjZP+YIYCIjNhzhGQnMF/UcPO6WDOpgK/KM4HAqwTth79OxGBgp0rTacUAirYlXktnEU7ZIOfcX30fC9BXFbzmHGSLJ2AIpiVITWAhZL5BLYPl9Z0XrGK1PafxF02z8JKJ7KSsG7rPOPLE5wWwJ3TGS0kFLLrg==',
});

// 设备导入-show
function showDeviceImport() {
  // ElMessage.warning('功能开发中!');
  importDialogRef.value.showDialog();
}

// 二维码导出
const showExportCode = async () => {
  await download('/orgDevice/QR/download/zip', {
    deviceIds: selectionList.value.map((item) => item.id),
    ...exportParams.value,
    ...paginationParams.value,
  });
  // ElMessage.warning('功能开发中!');
};

// 台账导出
const handleExport = async () => {
  const params = {
    ...exportParams.value,
    ...paginationParams.value,
  };

  if (selectionList.value.length > 0) {
    params.deviceIds = selectionList.value.map((item) => item.id);
  }
  await download('/orgDevice/export', params);
};
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDeviceTypeList();
    getDataList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getTopData();
  getDeviceTypeList();
  getDataList();
});
</script>

<style lang="scss" scoped>
.no-wrap-text {
  white-space: nowrap; // 禁止文本换行
  overflow: hidden; // 隐藏超出部分
  text-overflow: ellipsis; // 超出部分显示省略号
  max-width: 100%; // 确保不超出容器宽度
}
:deep(.jd-custom-dialogPaddingBot) {
  .el-dialog__header {
    display: none;
  }
}
:deep(.el-overlay) {
  .jd-custom-dialogBody.el-dialog__body {
    padding: 0 !important;
  }
}

.header {
  margin-bottom: 12px;

  &-count {
    width: 100%;

    &-grid {
      display: grid;
      grid-template-columns: repeat(6, minmax(170px, 1fr));
      gap: 12px;
      overflow-x: auto;
      overflow-y: hidden;
      padding-bottom: 2px;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }
    }

    &-item {
      position: relative;
      min-width: 170px;
      height: 80px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      border-radius: 10px;
      background: #fff;
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04);
      padding: 12px 16px 12px 20px;
      color: #1f2937;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 8px;
        bottom: 8px;
        left: 0;
        width: 4px;
        border-radius: 0 4px 4px 0;
        background: var(--card-color, #2f80ed);
      }

      &-num {
        position: relative;
        z-index: 1;
        font-weight: 700;
        font-size: 24px;
        line-height: 1;
        display: flex;
        align-items: baseline;
      }

      &-label {
        position: relative;
        z-index: 1;
        min-height: 20px;
        margin-top: 10px;
        display: flex;
        align-items: center;
        color: #4b5563;
        font-size: 13px;
        line-height: 1.25;
        white-space: nowrap;
      }
    }
  }
}

.ship-equipment-content-card {
  min-height: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 18px 18px 0;
  border-radius: 12px 12px 0 0;
  background: #fff;
}
</style>
