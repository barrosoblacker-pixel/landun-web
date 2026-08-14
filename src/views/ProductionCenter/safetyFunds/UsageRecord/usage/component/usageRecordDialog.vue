<template>
  <DrawerDialog :size="'100%'" :before-close="handleBeforeClose" v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <div class="title cursor-pointer flex items-center w-[100px]" @click="handleClose">
        <el-icon size="20" color="#3F97F8" class="">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
        <div class="pl-[50%]">
          <span>{{ dialogHead }}</span>
        </div>
      </div>

      <div class="flex min-w-[10%]">
        <div class="flex items-center mr-6">
          <!-- 调用保存接口时候 改变状态 -->
          <p class="flex items-center" v-if="saveStatus == '1'">
            <el-icon color="#67c23a"><SuccessFilled /></el-icon> <span class="pl-1">保存成功</span>
          </p>
          <p v-if="saveStatus == '0'">保存中...</p>
        </div>
        <el-button :disabled="loading" type="primary" v-if="saveStatus == ''" @click="handleSave('TO_BE_SUBMITTED', '')">保存</el-button>
        <el-button :disabled="loading || saveStatus == '0'" @click="auditLoadingFunc" type="primary">保存并审核</el-button>
      </div>
    </template>
    <div class="flex h-[100%] w-full" v-loading="loading">
      <menItem v-if="menuitemList.length > 0" class="w-18% h-100%" :menuitemList="menuitemList" @handleSelect="handleSelect" />
      <Table
        ref="tableRef"
        :timing="false"
        :rowspanFields="['name1', 'ticketCount']"
        class="pl-4 w-83% h-98% pr-4"
        :columns="columns"
        :dataList="tableData"
        :reviewTable="reviewTable"
        :tableType="dialogType">
        <template #header>
          <div class="flex items-center justify-between pb-2">
            <div>
              <div class="flex">
                <p class="mr-4">本期总金额（元）：{{ amountOnj.totalPrice }}</p>
                <p class="mr-4">本子目金额（元）：{{ amountOnj.currentTotalPrice }}</p>
                <p class="mr-4">本子目占比：{{ amountOnj.percentage }}%</p>
              </div>
              <!-- <div class="text-[14px] flex items-center">
                （安全生产辅助费比例：{{ unitPriceCost.ratio }}% ，单价设定：{{ unitPriceSettingEnum[unitPriceCost.setting]?.label }}）
              </div> -->
            </div>
            <div class="flex items-center">
              新增子目而非通过现场签认带入的数量标注颜色：<span class="block !w-[10px] !h-[10px] bg-[#3EB389]"></span>
            </div>
            <div>
              <el-radio-group v-model="severalRadio" @change="handleChange">
                <el-radio value="1">隐藏数量为0的子目</el-radio>
                <el-radio value="2">显示全部子目</el-radio>
              </el-radio-group>
            </div>
          </div>
        </template>
        <template #name1="{ row }">
          <div>{{ `${row.name1}（${row.parentTotalPrice}）` }}</div>
        </template>
        <template #ticketCount="{ row }">
          <div @click="dialogInvoiceVisibleFunc(row)" class="w-[100%] h-[100%] text-[#3F97F8] cursor-pointer">{{ row.ticketCount }}</div>
        </template>
        <template #fileCount="{ row }">
          <div @click="dialogVoucherVisibleFunc(row)" class="w-[100%] h-[100%] text-[#3F97F8] cursor-pointer">{{ row.fileCount }}</div>
        </template>
        <template #way="{ row }">
          {{ row.way == 'REALTY_AMOUNT' ? '按实计量' : row.way == 'TOTAL_AMOUNT' ? '按总额计量' : '' }}
        </template>
        <!--  单价设定 LIMIT_PRICE 限价（不可超出当前价格）   STANDARD_PRICE标准价（等于当前统一定价） -->
        <!-- 总额计量不判断 单价设定 -->
        <template #amount="{ row }">
          <el-input
            type="number"
            class="amountClass"
            v-if="row.allowModify"
            :disabled="row.way == 'TOTAL_AMOUNT' || menuitemName == '安全生产辅助费'"
            @input="calculateTotal(row)"
            v-model="row.amount"
            placeholder="请输入" />
          <!-- 不支持进行修改； -->
          <el-popover v-else placement="left" :width="200">
            <template #reference>
              <div class="cursor-pointer">{{ row.amount }}</div>
            </template>
            <div>
              <div v-for="item in row.amountList ?? []" :key="item.name">
                <p>{{ item.name }}</p>
                <p>{{ row.name2 }}数量：{{ item.amount }}</p>
              </div>
            </div>
          </el-popover>
        </template>
        <template #unitPrice="{ row }">
          <!--STANDARD_PRICE。标准价（等于当前统一定价）不可以输入价格  -->
          <el-input
            type="number"
            :disabled="(row.way != 'TOTAL_AMOUNT' && unitPriceCost.setting == 'STANDARD_PRICE' && row.way != '') || menuitemName == '安全生产辅助费'"
            @input="calculateTotal(row)"
            v-model="row.unitPrice"
            placeholder="请输入" />
        </template>
        <template #totalPrice="{ row }">
          <el-input disabled type="number" v-model="row.totalPrice" />
        </template>
      </Table>
    </div>
    <!-- 提交审核弹窗 -->
    <DefaultDialog destroy-on-close ref="submitAuditDialogRef" title="选择审批流程" v-model="dialogVisible" width="400px" :before-close="cancelFunc">
      <div v-loading="submitLoading">
        <el-select v-model="configId" clearable placeholder="请选择审批流程">
          <el-option v-for="item in approvalOptions" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading">
          <el-button @click="cancelFunc">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </DrawerDialog>
  <!-- 图片弹窗 -->
  <usagePictureDialog ref="usagePictureDialogRef" />
  <!-- 凭证票据弹窗 -->
  <InvoiceDialog ref="invoiceDialogRef" :invoiceType="'add'" @successBack="queryByDirectoryFunc" />
</template>

<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { queryFundingConfig } from '@/data/systemRuleConfig/fundingConfig';
import InvoiceDialog from './InvoiceDialog.vue';
import usagePictureDialog from './usagePictureDialog.vue';
import { SuccessFilled } from '@element-plus/icons-vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { useLoading } from '@/composables/useLoading';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import menItem from '../../../component/menItem.vue';
import Table from '../../../component/vxeTable/vTable.vue';
import { useRecordList, useRecordSummary, addRecordList } from '@/data/safetyFunds/usagePage';
import { formatTwoDecimals } from '../../../component/vxeTable/data.js';
import { safetyExpenditureList, ratioDetail } from '@/data/safetyFunds/measurementList';
import { ref } from 'vue';
import XEUtils from 'xe-utils';

import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());

const { loading, wrapLoading } = useLoading();
const severalRadio = ref('1');
const amountOnj = ref({
  totalPrice: 0,
  currentTotalPrice: 0,
  percentage: 0,
});
// 图片》〉目前模拟数据
// const fileMap = ref({});
const usagePictureDialogRef = ref(null);
const dialogVoucherVisibleFunc = (row) => {
  if (row.fileMap != null) {
    usagePictureDialogRef.value.dialogOpen(row.fileMap);
  }
};

const dialogType = ref('edit');
const menuitemList = ref([]);
const menuitemId = ref('');
const menuitemName = ref('');
const saveStatus = ref('');
const tableRef = ref(null);
const drawerVisible = ref(false);
const emit = defineEmits(['obtainList']);
const dialogHead = ref('');
const saveValue = ref('1');
// 子目分类抛出的点击事件
const handleSelect = async (item) => {
  if (saveValue.value == '') {
    ElMessageBox.confirm('当前内容未保存，是否需要进行保存！', '提示', { type: 'warning' })
      .then(async () => {
        saveValue.value = '1';
        await handleSave('TO_BE_SUBMITTED', '');
        menuitemId.value = item.id;
        menuitemName.value = item.name;
        await queryByDirectoryFunc(item.id);
      })
      .catch(() => {
        saveValue.value = '1';
        menuitemId.value = item.id;
        menuitemName.value = item.name;
        queryByDirectoryFunc(item.id);
      });
  } else {
    saveValue.value = '1';
    menuitemId.value = item.id;
    menuitemName.value = item.name;
    queryByDirectoryFunc(item.id);
  }
};
// 获取头部价格
const getHeaderPriceFunc = async () => {
  let obj = {
    id: dialogTypeId.value ?? '', //主键id
    categoryId: menuitemId.value,
  };

  const res = await useRecordSummary({
    ...obj,
  });
  amountOnj.value = res.data;
};
// 获取子目
const safetyExpenditureListFunc = async () => {
  const res = await safetyExpenditureList({
    parentId: '-1',
    projectId: userIdentity.value.projectId,
    type: true, // true就表示查询开启的
  });
  menuitemList.value = res.data.map((item) => {
    return {
      ...item,
      label: item.name,
    };
  });
  if (res.data) {
    menuitemId.value = menuitemList.value[0].id;
    await Promise.all([queryByDirectoryFunc(), getHeaderPriceFunc(), auxiliaryDataFunc()]);
  }
};
// 根据子目分类查子目的项
const queryByDirectoryFunc = async () => {
  let obj = {
    id: dialogTypeId.value ?? '',
    categoryId: menuitemId.value,
    identityId: userIdentity.value.id,
    projectId: userIdentity.value.projectId,
    type: true, // true就表示查询开启的
  };
  const res = await useRecordList({
    ...obj,
  });

  toColTreeData(res.data);
};
const columns = ref([
  {
    title: '子目类型',
    field: 'name1',
    width: '200',
    fixed: 'left',
    slot: true,
  },
  {
    title: '凭证票据',
    field: 'ticketCount',
    width: '80',
    slot: true,
  },
  {
    title: '子目名称',
    field: 'name2',
    width: '520',
  },
  {
    title: '单位',
    field: 'units',
    width: '80',
  },
  // {
  //   title: '子目特征（规格、型号等）',
  //   field: 'feature',
  //   width: '400',
  // },
  {
    title: '图片',
    field: 'fileCount',
    width: '80',
    slot: true,
  },
  {
    title: '计量方式',
    field: 'way',
    width: '200',
    slot: true,
  },
  {
    title: '实际投入',
    fixed: 'right',
    children: [
      {
        title: '数量',
        field: 'amount',
        width: '100',
        slot: true,
      },
      {
        title: '单价（元）',
        field: 'unitPrice',
        width: '100',
        slot: true,
      },
      {
        title: '合价（元）',
        field: 'totalPrice',
        width: '140',
        slot: true,
      },
    ],
  },
]);
const unitPriceCost = ref({
  setting: '', //单价设置
  ratio: '', //安全生产辅助费比例
});
// 查询安全生产辅助费比例接口
const auxiliaryDataFunc = async () => {
  const res = await ratioDetail({
    projectId: userIdentity.value.projectId || projectId.value || '',
    categoryId: menuitemId.value,
  });
  unitPriceCost.value.setting = res.data.setting;
  unitPriceCost.value.ratio = res.data.ratio;
};
// 计算总价的方法
const calculateTotal = (row) => {
  saveValue.value = '';
  if (row.amount < 0) {
    row.amount = 0;
    return;
  }
  if (row.unitPrice < 0) {
    row.unitPrice = 0;
    return;
  }
  // 'LIMIT_PRICE 限价（不可超出当前价格）'
  if (unitPriceCost.value.setting == 'LIMIT_PRICE') {
    // 限价（不可超出当前价格）计划清单的单价不能大于计量清单的单价
    if (row.unitPrice > row.measureUnitPrice) {
      row.unitPrice = row.measureUnitPrice;
    }
    return;
  }
  let valueAmount = formatTwoDecimals(row.amount); // 保留两位小数
  row.amount = valueAmount;
  let valuePrice = formatTwoDecimals(row.unitPrice); // 保留两位小数
  row.unitPrice = valuePrice;
  // 处理数量（允许正整数或小数，保留两位小数）
  calculateTotalPrice(row);
};
// 计算总价
const calculateTotalPrice = (row) => {
  const isAmountEmpty = row.amount === '' || row.amount === null || row.amount === undefined;
  const isPriceEmpty = row.unitPrice === '' || row.unitPrice === null || row.unitPrice === undefined;

  if (isAmountEmpty && isPriceEmpty) {
    // 两者都为空时，总价设为空
    row.totalPrice = '';
  } else {
    // 至少有一个有值时，正常计算（空值按0处理） //如果是按总额计量，数量默认1去✖️单价
    const amount = row.way == 'TOTAL_AMOUNT' ? 1 : Number(row.amount) || 0;
    const unitPrice = Number(row.unitPrice) || 0;
    row.totalPrice = (amount * unitPrice).toFixed(2);
  }
};
const tableData = ref([]);
// 处理表格所需要的数据
// 存储原始数据
const theOriginalData = ref([]);
const handleChange = () => {
  toColTreeData(theOriginalData.value);
};
const toColTreeData = (treeData) => {
  const options = { children: 'childList' };
  const list = [];
  const keyMap = {};
  XEUtils.eachTree(
    treeData,
    (item, index, result, paths, parent) => {
      keyMap[item.id] = item;
      item.keys = parent ? parent.keys.concat([item.id]) : [item.id];
      if (!item.childList || !item.childList.length) {
        const row = {};
        item.keys.forEach((key, index) => {
          const level = index + 1;
          const obj = keyMap[key];
          row[`id`] = obj.id;
          row[`parentId`] = obj.parentId;
          row[`name${level}`] = obj.name;
          row[`units`] = obj.units;
          row[`switchOpen`] = obj.switchOpen;
          row[`feature`] = obj.feature;
          row[`way`] = obj.way;
          row[`amount`] = obj.amount;
          row[`unitPrice`] = obj.unitPrice;
          row[`totalPrice`] = obj.totalPrice;
          row[`directoryId`] = obj.directoryId;
          row[`categoryId`] = obj.categoryId;
          row[`projectId`] = userIdentity.value.projectId;
          row[`orgId`] = obj.orgId;
          row[`parentTotalPrice`] = obj.parentTotalPrice; //父级的总价
          row[`amountList`] = obj.amountList;
          row[`fileMap`] = obj.fileMap; //图片
          row[`fileCount`] = obj.fileCount; //图片数量
          row[`allowModify`] = obj.allowModify; //通过现场签认汇总生成的数量 不支持进行修改；（true允许，false不允许）
          // row[`ticketCount`] = obj.ticketCount; //子目对应的票据数量 parent
          row[`ticketCount`] = parent.ticketCount; //子目对应的票据数量 parent
          row[`filesList`] = [];
          row[`measureAmount`] = obj.measureAmount;
          row[`measureUnitPrice`] = obj.measureUnitPrice;
          row[`measureTotalPrice`] = obj.measureTotalPrice;
        });
        list.push(row);
      }
    },
    options
  );
  theOriginalData.value = JSON.parse(JSON.stringify(treeData));
  // 过滤掉数量为0的
  if (severalRadio.value == '1') {
    tableData.value = list.filter((item) => item.amount != 0 && item.amount != null);
  } else {
    tableData.value = list;
  }
  // tableData.value = list;
};

// 打开弹窗
const dialogTypeId = ref('');
const handleDrawerVisible = async (typeDialog, id) => {
  dialogHead.value = typeDialog;
  dialogTypeId.value = id;
  drawerVisible.value = true;
  await wrapLoading(async () => {
    // 查询子目
    await safetyExpenditureListFunc();
  });
};
// 关闭弹窗
const reviewTable = ref([]);
const handleBeforeClose = () => {
  severalRadio.value = '1';
  reviewTable.value = []; //审核节点数据
  drawerVisible.value = false;
  emit('obtainList');
};

const handleClose = () => {
  drawerVisible.value = false;
  menuitemList.value = [];
  menuitemId.value = '';
  // if (!deptFormRef.value) return;
  // deptFormRef.value.resetFields();
  // 刷新列表
  emit('obtainList');
};
// 发票凭证
const invoiceDialogRef = ref(null);
const dialogInvoiceVisibleFunc = (row) => {
  if (menuitemName.value != '安全生产辅助费') {
    // dialogTypeId 是使用记录的id 主键id
    invoiceDialogRef.value.openVoucher(row, dialogTypeId.value);
  }
};
const dialogVisible = ref(false);
// 取消弹框
const cancelFunc = () => {
  dialogVisible.value = false;
};
// 提交审核
const configId = ref('');
const submitLoading = ref(false);
const auditLoadingFunc = () => {
  configId.value = '';
  submitLoading.value = false;
  dialogVisible.value = true;
  approvalOptionsFunc();
};
const approvalOptions = ref([]);
const approvalOptionsFunc = async () => {
  const res = await queryFundingConfig({
    projectId: userIdentity.value.projectId,
    orgIds: [userIdentity.value.orgId],
    type: 'RECORD', //使用记录
  });
  if (res.code === 200) {
    approvalOptions.value = res.data || [];
  }
};
//点击保存并审核的确定
const submitForm = () => {
  if (!configId.value) {
    ElMessage.warning('请选择审批流程');
    return;
  }
  submitLoading.value = true;
  handleSave('IN_REVIEW');
};
// 保存
const handleSave = async (auditStatus, saveValueType) => {
  if (saveValueType == '') {
    saveValue.value = saveValueType;
  }
  let listTable = [];
  saveStatus.value = '0';
  listTable = tableRef.value?.dataList?.map((item) => {
    return {
      id: item.id,
      categoryId: item.categoryId,
      parentId: item.parentId,
      directoryId: item.directoryId,
      amount: item.amount,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
      projectId: item.projectId,
    };
  });
  await addRecordList({
    auditStatus,
    configId: configId.value,
    records: listTable,
    projectId: userIdentity.value.projectId,
    orgId: userIdentity.value.orgId,
    id: dialogTypeId.value,
  });
  saveStatus.value = '1';
  // 3秒清除
  setTimeout(() => {
    saveStatus.value = '';
  }, 1000);
  await Promise.all([queryByDirectoryFunc(), getHeaderPriceFunc(), auxiliaryDataFunc()]);
  // 如果选择的是保存并审核就关闭弹框不管 add还是 edit
  if (auditStatus == 'IN_REVIEW') {
    submitLoading.value = false;
    ElMessage.success('新增成功');
    handleClose();
    cancelFunc();
  }
};
defineExpose({
  handleDrawerVisible,
});
</script>

<style lang="scss" scoped>
:deep(.amountClass .el-input__wrapper input) {
  color: #3eb389 !important;
}
/* 正确写法 */
:deep(input[type='number']::-webkit-inner-spin-button),
:deep(input[type='number']::-webkit-outer-spin-button) {
  -webkit-appearance: none !important;
  margin: 0 !important;
}
</style>
