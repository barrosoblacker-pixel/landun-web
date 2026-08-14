<template>
  <div class="w-100% h-[100%]" v-loading="loading">
    <div class="flex h-[100%] w-full">
      <menItem v-if="menuitemList.length > 0" class="w-18% h-100%" :menuitemList="menuitemList" @handleSelect="handleSelect" />
      <Table
        :menuitemName="menuitemName"
        v-if="tableDataTable"
        ref="tableRef"
        :timing="false"
        :rowspanFields="['name1', 'ticketCount']"
        class="pl-4 w-83% h-98% pr-4"
        :columns="columns"
        :dataList="tableData"
        :reviewTable="reviewTable"
        :tableType="'detail'">
        <template #header>
          <div class="flex items-center justify-between pb-2">
            <div>
              <div class="flex">
                <p class="mr-4">本期总金额（元）：{{ amountOnj.totalPrice }}</p>
                <p class="mr-4">本子目金额（元）：{{ amountOnj.currentTotalPrice }}</p>
                <p class="mr-4">本子目占比：{{ amountOnj.percentage }}%</p>
              </div>
            </div>
          </div>
        </template>
        <template #name1="{ row }">
          <div>{{ `${row.name1}（${row.parentTotalPrice}）` }}</div>
        </template>
        <template #amount="{ row }">
          <div v-if="row.allowModify" class="amountClass">{{ row.amount }}</div>
          <div v-else>{{ row.amount }}</div>
        </template>
        <template #ticketCount="{ row }">
          <div @click="dialogInvoiceVisibleFunc(row)" class="w-[100%] h-[100%] text-[#3F97F8] cursor-pointer">{{ row.ticketCount }}</div>
        </template>
        <template #fileCount="{ row }">
          <div @click="dialogVoucherVisibleImgFunc(row)" class="w-[100%] h-[100%] text-[#3F97F8] cursor-pointer">{{ row.fileCount }}</div>
        </template>

        <template #way="{ row }">
          {{ row.way == 'REALTY_AMOUNT' ? '按实计量' : row.way == 'TOTAL_AMOUNT' ? '按总额计量' : '' }}
        </template>
      </Table>
    </div>
  </div>

  <!-- 图片弹窗 -->
  <usagePictureDialog ref="usagePictureDialogRef" />
  <!-- 凭证票据弹窗 -->
  <InvoiceDialog ref="invoiceDialogRef" :invoiceType="'detail'" @successBack="queryByDirectoryFunc" />
</template>

<script setup>
import { ref, onMounted } from 'vue';
import InvoiceDialog from './InvoiceDialog.vue';
import usagePictureDialog from '../../../component/imgDetaiDialog.vue';
import Table from '../../../component/vxeTable/vTable.vue';
import menItem from '../../../component/menItem.vue';
import { safetyExpenditureList } from '@/data/safetyFunds/measurementList';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { queryAuditStepName, useRecordList, useRecordSummary, getUsePlanDetail } from '@/data/safetyFunds/usagePage';
import { useLoading } from '@/composables/useLoading';
import XEUtils from 'xe-utils';
const props = defineProps({
  inspectRecordId: {
    type: String,
    default: '',
  },
});
const { loading, wrapLoading } = useLoading();
const { userIdentity } = storeToRefs(useUserStore());
const menuitemList = ref([]);
const menuitemId = ref('');
const menuitemName = ref('');
const tableRef = ref(null);
const saveValue = ref('1');
const tableDataTable = ref(false);

const amountOnj = ref({
  totalPrice: 0,
  currentTotalPrice: 0,
  percentage: 0,
});
const formInfo = ref({
  name: '',
  type: '',
  planDate: '',
});
// 使用 computed 动态生成验证规则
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
    width: '200',
  },
  {
    title: '单位',
    field: 'units',
    width: '80',
  },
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
      },
      {
        title: '合价（元）',
        field: 'totalPrice',
        width: '100',
      },
    ],
  },
]);
// 发票凭证
const invoiceDialogRef = ref(null);
const dialogInvoiceVisibleFunc = (row) => {
  // dialogTypeId 是使用记录的id 主键id
  invoiceDialogRef.value.openVoucher(row, dialogTypeId.value);
};
const tableData = ref([]);
// 处理表格所需要的数据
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
          row[`auditData`] = obj.auditData; //xxx审核
        });
        list.push(row);
      }
    },
    options
  );
  tableData.value = list;
};
// 图片》〉目前模拟数据
// const fileMap = ref({});
const usagePictureDialogRef = ref(null);
// 图片弹窗打开后 赋值
const dialogVoucherVisibleImgFunc = (row) => {
  if (row.fileMap != null) {
    usagePictureDialogRef.value.dialogOpen(row.fileMap);
  }
};

// 审核节点
const reviewTable = ref([]);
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
    await Promise.all([getDetail(), queryByDirectoryFunc(), getHeaderPriceFunc(), getAuditNodeStepsFunc()]).then(() => {
      tableDataTable.value = true;
    });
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
// 子目分类抛出的点击事件
const handleSelect = (item) => {
  saveValue.value = '1';
  tableRef.value.saveValue = '1';
  menuitemId.value = item.id;
  menuitemName.value = item.name;
  queryByDirectoryFunc(item.id);
};

const drawerVisible = ref(false);
const dialogTypeId = ref(''); // 编辑时的id
// 打开弹窗
const handleDrawerVisible = async (id) => {
  dialogTypeId.value = id;
  drawerVisible.value = true;
  await wrapLoading(async () => {
    await safetyExpenditureListFunc();
  });
};
// 获取审核节点
const getAuditNodeStepsFunc = async () => {
  const res = await queryAuditStepName({
    id: dialogTypeId.value,
    // categoryId: menuitemId.value,
  });
  reviewTable.value = res.data ?? [];
};
// 获取详情
const getDetail = async () => {
  const res = await getUsePlanDetail({
    id: dialogTypeId.value,
  });
  formInfo.value.stepId = res.data.stepId;
};

onMounted(() => {
  handleDrawerVisible(props.inspectRecordId);
});
</script>

<style lang="scss" scoped>
:deep(.amountClass) {
  color: #3eb389 !important;
}
:global(.personnelheader.el-drawer__header) {
  margin-bottom: 0 !important;
}
/* 正确写法 */
:deep(input[type='number']::-webkit-inner-spin-button),
:deep(input[type='number']::-webkit-outer-spin-button) {
  -webkit-appearance: none !important;
  margin: 0 !important;
}
</style>
