<template>
  <DrawerDialog :size="'100%'" v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <div class="title cursor-pointer flex items-center">
        <el-icon size="20" color="#3F97F8" @click="handleClose">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8" @click="handleClose">{{ '返回' }}</span>
        <div class="pl-[50%]">
          <span>{{ dialogHead }}</span>
        </div>
      </div>
      <div class="flex">
        <div class="flex items-center mr-6">
          <!-- 调用保存接口时候 改变状态 -->
          <p class="flex items-center" v-if="saveStatus == '1'">
            <el-icon color="#67c23a"><SuccessFilled /></el-icon> <span class="pl-1">保存成功</span>
          </p>
          <p v-if="saveStatus == '0'">保存中...</p>
        </div>
        <el-button :disabled="loading" @click="singleSave('1')" v-if="dialogType == 'audit'" type="primary">保存</el-button>
        <el-button :disabled="loading" @click="reviewResultDialogFunc" v-if="dialogType == 'audit'" type="primary">提交审核结果</el-button>
      </div>
    </template>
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
          :tableType="dialogType">
          <template #header>
            <div class="flex items-center justify-between pb-2" v-if="dialogType != 'add'">
              <div>
                <div class="flex">
                  <p class="mr-4">本期总金额（元）：{{ amountOnj.totalPrice }}</p>
                  <p class="mr-4">本子目金额（元）：{{ amountOnj.currentTotalPrice }}</p>
                  <p class="mr-4">本子目占比：{{ amountOnj.percentage }}%</p>
                </div>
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

          <!-- <template #files="{ row }">
            <div @click="dialogVoucherVisibleImgFunc(row)" class="cursor-pointer w-[100%] h-[100%] text-[#3F97F8] cursor-pointer">
              {{ row.files.length }}
            </div>
          </template> -->
          <template #way="{ row }">
            {{ row.way == 'REALTY_AMOUNT' ? '按实计量' : row.way == 'TOTAL_AMOUNT' ? '按总额计量' : '' }}
          </template>
        </Table>
      </div>
    </div>
    <!-- 审核弹窗提交审核结果 通过 or 不通过 -->
    <DefaultDialog
      ref="reviewResultDialogRef"
      title="提交审核结果"
      v-model="resultDialogVisible"
      width="400px"
      destroy-on-close
      :before-close="reviewResultDialog">
      <div v-loading="submitLoading">
        <el-form ref="formOnSiteRef" label-position="top" label-width="auto" :model="formPlan">
          <el-form-item label="审核结果" prop="pass" :rules="[{ required: true, message: '请选择审核结果', trigger: 'change' }]">
            <el-select v-model="formPlan.pass" clearable placeholder="请选择">
              <el-option label="通过" :value="1" />
              <el-option label="不通过" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item label="审核意见">
            <el-input type="textarea" :rows="4" v-model="formPlan.opinion" maxlength="800" show-word-limit> </el-input>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading">
          <el-button @click="reviewResultDialog()">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitReviewForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </DrawerDialog>
  <!-- 图片弹窗 -->
  <usagePictureDialog ref="usagePictureDialogRef" />
  <!-- 凭证票据弹窗 -->
  <InvoiceDialog ref="invoiceDialogRef" :invoiceType="'detail'" @successBack="queryByDirectoryFunc" />
</template>

<script setup>
import { ref } from 'vue';
import InvoiceDialog from './InvoiceDialog.vue';
import usagePictureDialog from '../../../component/imgDetaiDialog.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import Table from '../../../component/vxeTable/vTable.vue';
import menItem from '../../../component/menItem.vue';
import { SuccessFilled } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { safetyExpenditureList } from '@/data/safetyFunds/measurementList';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { queryAuditStepName, useRecordList, useRecordSummary, getUsePlanDetail } from '@/data/safetyFunds/usagePage';
import { seSubmitAuditResult } from '@/data/safetyFunds/usagePlan';
import { useLoading } from '@/composables/useLoading';
import XEUtils from 'xe-utils';
const { loading, wrapLoading } = useLoading();
const emit = defineEmits(['obtainList']);
const { userIdentity } = storeToRefs(useUserStore());
const menuitemList = ref([]);
const menuitemId = ref('');
const menuitemName = ref('');
const saveStatus = ref('');
const tableRef = ref(null);
const saveValue = ref('1');
// const pass = ref('');
const formPlan = ref({
  pass: '',
  opinion: '', //审核意见
});
const configId = ref('');
const tableDataTable = ref(false);
const submitLoading = ref(false);
const severalRadio = ref('1');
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
          row[`auditData`] = obj.auditData; //xxx审核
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
    // await queryByDirectoryFunc(); //根据目录查询子目的项
    // await getHeaderPriceFunc(); //获取表格的头部金额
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
const dialogHead = ref('');
// 子目分类抛出的点击事件
const handleSelect = (item) => {
  if ((saveValue.value == '' || tableRef.value.saveValue == '') && dialogType.value == 'audit') {
    ElMessageBox.confirm('当前内容未保存，是否需要进行保存！', '提示', { type: 'warning' })
      .then(async () => {
        await singleSave();
        saveValue.value = '1';
        tableRef.value.saveValue = '1';
        menuitemId.value = item.id;
        menuitemName.value = item.name;
        await queryByDirectoryFunc(item.id);
      })
      .catch(() => {
        saveValue.value = '1';
        tableRef.value.saveValue = '1';
        menuitemId.value = item.id;
        menuitemName.value = item.name;
        queryByDirectoryFunc(item.id);
      });
  } else {
    saveValue.value = '1';
    tableRef.value.saveValue = '1';
    menuitemId.value = item.id;
    menuitemName.value = item.name;
    queryByDirectoryFunc(item.id);
  }
};

// 关闭弹窗
const handleClose = () => {
  drawerVisible.value = false;
  formInfo.value = {};
  reviewTable.value = []; //审核节点数据
  menuitemList.value = [];
  menuitemId.value = '';
  // 刷新列表
  emit('obtainList');
};
const drawerVisible = ref(false);
const dialogType = ref(''); // detail or audit
const dialogTypeId = ref(''); // 编辑时的id
// 打开弹窗
const handleDrawerVisible = async (typeDialog, nameValue, id) => {
  dialogType.value = typeDialog;
  dialogHead.value = nameValue;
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

// 计划类型改变
const reviewResultDialogRef = ref(null);
const resultDialogVisible = ref(false);
const reviewResultDialogFunc = () => {
  formPlan.value.pass = '';
  formPlan.value.opinion = '';
  configId.value = '';
  resultDialogVisible.value = true;
};
// 关闭弹框
const reviewResultDialog = () => {
  resultDialogVisible.value = false;
  submitLoading.value = false;
};
const formOnSiteRef = ref(null);
// 提交的保存
const submitReviewForm = async () => {
  if (!formOnSiteRef.value) return;
  await formOnSiteRef.value.validate();
  submitLoading.value = true;
  // 1. 第一步：获取 reviewTable.value 的最后一个审核节点（关键：拿到键名）
  // 用 length-1 确保兼容性，也可写 reviewTable.value.at(-1)（现代浏览器支持）
  const lastReviewNode = reviewTable.value.length ? reviewTable.value[reviewTable.value.length - 1] : null;

  // 容错：如果没有审核节点，提示并终止（避免后续报错）
  if (!lastReviewNode) {
    ElMessage.warning('未获取到审核节点，请刷新后重试');
    return;
  }
  // 2. 第二步：提取最后一个审核节点的「键名」（如 amountName2、unitPriceName2）
  // const { amountName: amountKey, unitPriceName: unitPriceKey, totalPriceName: totalPriceKey } = lastReviewNode;
  // let obj = {
  //   details: tableRef.value?.dataList?.map((item) => {
  //     return {
  //       id: item.id,
  //       categoryId: item.categoryId,
  //       parentId: item.parentId,
  //       directoryId: item.directoryId,
  //       // 关键：按审核节点的键名，从 row.auditData 取对应值（空值合并为 '' 避免 undefined）
  //       amount: item.auditData[amountKey] ?? '', // 对应 amountName2 的值（如 100）
  //       unitPrice: item.auditData[unitPriceKey] ?? '', // 对应 unitPriceName2 的值（如 50）
  //       totalPrice: item.auditData[totalPriceKey] ?? '', // 对应 totalPriceName2 的值（如 5000）
  //       projectId: item.projectId,
  //     };
  //   }),
  // };
  await singleSave('1');
  submitLoading.value = true;
  await seSubmitAuditResult({
    businessId: dialogTypeId.value,
    type: 'RECORD',
    // details: obj.details,
    stepId: formInfo.value.stepId, //审批步骤id
    auditUserId: userIdentity.value.id, //审核人身份id
    auditUserName: userIdentity.value.name, //审核人名称
    pass: formPlan.value.pass == 0 ? false : true, //审核结果
    opinion: formPlan.value.opinion ?? '', //审核意见
  }).then((res) => {
    ElMessage.success(res.msg);
    submitLoading.value = false;
    handleClose();
    reviewResultDialog();
  });
};
// 保存
const singleSave = async (typeSaveValue) => {
  saveValue.value = typeSaveValue;
  submitLoading.value = true;
  // 1. 第一步：获取 reviewTable.value 的最后一个审核节点（关键：拿到键名）
  // 用 length-1 确保兼容性，也可写 reviewTable.value.at(-1)（现代浏览器支持）
  const lastReviewNode = reviewTable.value.length ? reviewTable.value[reviewTable.value.length - 1] : null;

  // 容错：如果没有审核节点，提示并终止（避免后续报错）
  if (!lastReviewNode) {
    ElMessage.warning('未获取到审核节点，请刷新后重试');
    return;
  }
  // 2. 第二步：提取最后一个审核节点的「键名」（如 amountName2、unitPriceName2）
  const { amountName: amountKey, unitPriceName: unitPriceKey, totalPriceName: totalPriceKey } = lastReviewNode;
  let obj = {
    // type: 'RECORD',
    // stepId: formInfo.value.stepId, //审批步骤id
    // auditUserId: userIdentity.value.id, //审核人身份id
    // auditUserName: userIdentity.value.name, //审核人名称
    // pass: pass.value == 0 ? false : true, //审核结果
    details: tableRef.value?.dataList?.map((item) => {
      return {
        id: item.id,
        categoryId: item.categoryId,
        parentId: item.parentId,
        directoryId: item.directoryId,
        // 关键：按审核节点的键名，从 row.auditData 取对应值（空值合并为 '' 避免 undefined）
        amount: item.auditData[amountKey] ?? '', // 对应 amountName2 的值（如 100）
        unitPrice: item.auditData[unitPriceKey] ?? '', // 对应 unitPriceName2 的值（如 50）
        totalPrice: item.auditData[totalPriceKey] ?? '', // 对应 totalPriceName2 的值（如 5000）
        projectId: item.projectId,
      };
    }),
  };
  saveStatus.value = '0';
  await seSubmitAuditResult({
    businessId: dialogTypeId.value,
    type: 'RECORD',
    details: obj.details,
    stepId: formInfo.value.stepId, //审批步骤id
    auditUserId: userIdentity.value.id, //审核人身份id
    auditUserName: userIdentity.value.name, //审核人名称
    // pass: pass.value == 0 ? false : true, //审核结果
  }).then((res) => {
    saveStatus.value = '1';
    setTimeout(() => {
      saveStatus.value = '';
    }, 1000);
    ElMessage.success(res.msg);
    submitLoading.value = false;
    // handleClose();
    // reviewResultDialog();
  });
};

defineExpose({
  handleDrawerVisible,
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
