<template>
  <DrawerDialog :size="'100%'" v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <div class="flex justify-between items-center">
        <div class="title cursor-pointer flex items-center" @click="handleClose">
          <el-icon size="20" color="#3F97F8">
            <workInfoBack />
          </el-icon>
          <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
        </div>
        <div class="flex">
          <div class="flex items-center mr-6">
            <!-- 调用保存接口时候 改变状态 -->
            <p class="flex items-center" v-if="saveStatus == '1'">
              <el-icon color="#67c23a"><SuccessFilled /></el-icon> <span class="pl-1">保存成功</span>
            </p>
            <p v-if="saveStatus == '0'">保存中...</p>
          </div>
          <el-button :disabled="loading" type="primary" v-if="saveStatus == ''" @click="handleSave">保存</el-button>
          <el-button :disabled="loading || saveStatus == '0'" @click="auditLoadingFunc" type="primary">保存并审核</el-button>
        </div>
      </div>
    </template>
    <div class="w-100% h-[100%]" v-loading="loading">
      <el-form ref="deptFormRef" :model="formInfo" :rules="rules" label-position="top" class="flex justify-between">
        <div class="w-40% mr-30">
          <el-form-item label="计划名称" prop="name">
            <el-input v-model="formInfo.name" placeholder="请输入" maxlength="50" />
          </el-form-item>
        </div>

        <div class="w-40% flex justify-between">
          <el-form-item label="计划类型" prop="type" class="w-44%">
            <el-select clearable v-model="formInfo.type" placeholder="请选择" @change="handleTypeChange">
              <el-option label="总体计划" value="TOTAL" />
              <el-option label="年度计划" value="YEAR" />
              <el-option label="月度计划" value="MONTH" />
            </el-select>
          </el-form-item>

          <el-form-item :hideRequiredAsterisk="true" clearable label="&nbsp;" prop="planDate" class="w-44%">
            <el-date-picker
              :disabled="formInfo.type === 'TOTAL'"
              class="!w-100%"
              v-model="formInfo.planDate"
              :type="formInfo.type === 'MONTH' ? 'month' : 'year'"
              placeholder="请选择"
              :value-format="formInfo.type === 'MONTH' ? 'YYYY-MM' : 'YYYY'" />
          </el-form-item>
        </div>
      </el-form>
      <div class="flex">
        <div>计量清单</div>
        <div class="text-[14px] flex items-center">
          （安全生产辅助费比例：{{ unitPriceCost.ratio }}% ，单价设定：{{ unitPriceSettingEnum[unitPriceCost.setting]?.label }}）
        </div>
      </div>
      <div class="flex h-[86%] w-full">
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
            <div class="flex items-center justify-between pb-2" v-if="dialogType != 'add'">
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
          <template #way="{ row }">
            {{ row.way == 'REALTY_AMOUNT' ? '按实计量' : row.way == 'TOTAL_AMOUNT' ? '按总额计量' : '' }}
          </template>
          <template #files="{ row }">
            <div @click="dialogVoucherVisibleImgFunc(row)" class="cursor-pointer w-[100%] h-[100%] text-[#3F97F8] cursor-pointer">
              {{ row.files.length }}
            </div>
          </template>
          <!--  单价设定 LIMIT_PRICE 限价（不可超出当前价格）   STANDARD_PRICE标准价（等于当前统一定价） -->
          <!-- 总额计量不判断 单价设定 -->
          <template #amount="{ row }">
            <el-input
              type="number"
              :disabled="row.way == 'TOTAL_AMOUNT' || !row.name2"
              @input="calculateTotal(row)"
              v-model="row.amount"
              placeholder="请输入" />
          </template>
          <template #unitPrice="{ row }">
            <!--STANDARD_PRICE。标准价（等于当前统一定价）不可以输入价格  -->
            <el-input
              type="number"
              :disabled="(row.way != 'TOTAL_AMOUNT' && unitPriceCost.setting == 'STANDARD_PRICE' && row.way != '') || !row.name2"
              @input="calculateTotal(row)"
              v-model="row.unitPrice"
              placeholder="请输入" />
          </template>
          <template #totalPrice="{ row }">
            <el-input disabled type="number" v-model="row.totalPrice" />
          </template>
        </Table>
      </div>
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
  <imgDialog ref="imgDialogRef" :imgType="'detail'"></imgDialog>
</template>

<script setup>
import { ref, computed } from 'vue';
import imgDialog from '../../component/imgDialog.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import Table from '../../component/vxeTable/vTable.vue';
import menItem from '../../component/menItem.vue';
import { formatTwoDecimals, unitPriceSettingEnum } from '../../component/vxeTable/data.js';
import { SuccessFilled } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { ratioDetail, safetyExpenditureList } from '@/data/safetyFunds/measurementList';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { queryFundingConfig } from '@/data/systemRuleConfig/fundingConfig';
import { getUsagePlanDetail, getUsePlanDetail, getHeaderPrice, usePlanAddOrUpdate } from '@/data/safetyFunds/usagePlan';
import { useLoading } from '@/composables/useLoading';
import XEUtils from 'xe-utils';
const { loading, wrapLoading } = useLoading();
const emit = defineEmits(['obtainList']);
const { userIdentity } = storeToRefs(useUserStore());
const menuitemList = ref([]);
const menuitemId = ref('');
const saveStatus = ref('');
const tableRef = ref(null);
const dialogVisible = ref(false);

const unitPriceCost = ref({
  setting: '', //单价设置
  ratio: '', //安全生产辅助费比例
});
// 查询安全生产辅助费比例接口
const auxiliaryDataFunc = async () => {
  ratioDetail({
    projectId: userIdentity.value.projectId || projectId.value || '',
    categoryId: menuitemId.value,
  }).then((res) => {
    unitPriceCost.value.setting = res.data.setting;
    unitPriceCost.value.ratio = res.data.ratio;
  });
};
const approvalOptions = ref([]);
const approvalOptionsFunc = async () => {
  const res = await queryFundingConfig({
    projectId: userIdentity.value.projectId,
    orgIds: [userIdentity.value.orgId],
    type: 'PLAN', //使用计划
  });
  if (res.code === 200) {
    approvalOptions.value = res.data || [];
  }
};
const configId = ref('');
const submitLoading = ref(false);
const auditLoadingFunc = () => {
  configId.value = '';
  submitLoading.value = false;
  dialogVisible.value = true;
  approvalOptionsFunc();
};
// 取消弹框
const cancelFunc = () => {
  dialogVisible.value = false;
};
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
const deptFormRef = ref(null);
// 使用 computed 动态生成验证规则
const rules = computed(() => ({
  name: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择计划类型', trigger: 'change' }],
  planDate: [
    {
      required: ['YEAR', 'MONTH'].includes(formInfo.value.type),
      message: '请选择计划时间',
      trigger: 'change',
    },
  ],
}));
const columns = ref([
  {
    fixed: 'left',
    title: '子目类型',
    field: 'name1',
    width: '140',
    slot: true,
  },
  {
    title: '子目名称',
    field: 'name2',
    width: '220',
  },
  {
    title: '单位',
    field: 'units',
    width: '80',
  },
  {
    title: '子目特征（规格、型号等）',
    children: [
      {
        title: '特征描述',
        field: 'feature',
        width: '300',
      },
      {
        title: '图片',
        field: 'files',
        width: '100',
        slot: true,
      },
    ],
  },
  {
    title: '计量方式',
    field: 'way',
    width: '200',
    slot: true,
  },
  {
    title: '单价（元）',
    field: 'measureUnitPrice',
    width: '100',
  },
  // {
  //   title: '计量清单',
  //   children: [
  //     {
  //       title: '清单总数量',
  //       field: 'measureAmount',
  //       width: '100',
  //     },
  //     {
  //       title: '单价（元）',
  //       field: 'measureUnitPrice',
  //       width: '100',
  //     },
  //     {
  //       title: '合价（元）',
  //       field: 'measureTotalPrice',
  //       width: '100',
  //     },
  //   ],
  // },
  {
    fixed: 'right',
    title: '计划清单',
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
const imgDialogRef = ref(null);
// 图片弹窗打开后 赋值
const dialogVoucherVisibleImgFunc = (row) => {
  if (!row.name2) {
    return;
  } else {
    if (row.files.length) {
      imgDialogRef.value.dialogVoucherVisibleFunc(row.files ?? []);
    }
  }
};
// 计算总价的方法
const calculateTotal = (row) => {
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
// 记录当前子目加载/保存后的计划清单数据，用于判断切换子目前是否存在未保存变更
const originalPlanDataSnapshot = ref({});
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
          row[`files`] = obj.files ?? [];
          row[`fileIds`] = obj.fileIds ?? [];
          row[`way`] = obj.way;
          row[`amount`] = obj.amount;
          row[`unitPrice`] = obj.unitPrice;
          row[`totalPrice`] = obj.totalPrice;
          row[`directoryId`] = obj.directoryId;
          row[`categoryId`] = obj.categoryId;
          row[`projectId`] = userIdentity.value.projectId;
          row[`orgId`] = obj.orgId;
          row[`parentTotalPrice`] = obj.parentTotalPrice; //父目录的总价
          row[`measureAmount`] = obj.measureAmount;
          row[`measureUnitPrice`] = obj.measureUnitPrice;
          row[`measureTotalPrice`] = obj.measureTotalPrice;
        });
        list.push(row);
      }
    },
    options
  );
  if (unitPriceCost.value.setting == 'STANDARD_PRICE') {
    // 标准价（等于当前统一定价）不可以输入价格
    list.forEach((item) => {
      // REALTY_AMOUNT 实际计量
      if (item.way == 'REALTY_AMOUNT') {
        item.unitPrice = item.measureUnitPrice;
        calculateTotalPrice(item); //计算总价
      }
    });
  }
  tableData.value = list;
  return list;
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
    await auxiliaryDataFunc();
    await queryByDirectoryFunc();
    if (dialogType.value != 'add') {
      await getHeaderPriceFunc(); //获取表格的头部金额
    }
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
  const res = await getUsagePlanDetail({
    ...obj,
  });

  const list = toColTreeData(res.data);
  updateOriginalPlanDataSnapshot(list);
};
// 获取头部价格
const getHeaderPriceFunc = async () => {
  let obj = {
    id: dialogTypeId.value ?? '', //主键id
    categoryId: menuitemId.value,
  };

  const res = await getHeaderPrice({
    ...obj,
  });
  amountOnj.value = res.data;
};
const getCurrentTableData = () => {
  return tableRef.value?.dataList ?? tableData.value;
};
// 只快照计划清单可编辑/计算字段，避免其他展示字段变化导致误判
const getPlanDataSnapshot = (list = getCurrentTableData()) => {
  return (list ?? []).reduce((snapshot, item) => {
    snapshot[item.id] = {
      amount: item.amount ?? '',
      unitPrice: item.unitPrice ?? '',
      totalPrice: item.totalPrice ?? '',
    };
    return snapshot;
  }, {});
};
const updateOriginalPlanDataSnapshot = (list = getCurrentTableData()) => {
  originalPlanDataSnapshot.value = getPlanDataSnapshot(list);
};
// 对比当前表格和原始快照，只有计划清单字段真实变化时才提示保存
const hasUnsavedChanges = () => {
  const currentSnapshot = getPlanDataSnapshot();
  return Object.keys(currentSnapshot).some((id) => JSON.stringify(currentSnapshot[id]) !== JSON.stringify(originalPlanDataSnapshot.value[id] ?? {}));
};
// 子目分类抛出的点击事件
const handleSelect = (item) => {
  // 切换子目分类时，若当前有未保存的内容，提示保存
  if (hasUnsavedChanges()) {
    ElMessageBox.confirm('当前内容未保存，是否需要进行保存！', '提示', { type: 'warning' })
      .then(async () => {
        const saved = await handleSave('', { closeAfterAdd: false, refreshAfterEdit: false });
        if (!saved) return;
        menuitemId.value = item.id;
        await queryByDirectoryFunc(item.id);
        if (dialogType.value != 'add') {
          await getHeaderPriceFunc();
        }
      })
      .catch(() => {
        menuitemId.value = item.id;
        queryByDirectoryFunc(item.id);
        if (dialogType.value != 'add') {
          getHeaderPriceFunc();
        }
      });
  } else {
    menuitemId.value = item.id;
    queryByDirectoryFunc(item.id);
    if (dialogType.value != 'add') {
      getHeaderPriceFunc();
    }
  }
};

// 关闭弹窗
const handleClose = () => {
  reviewTable.value = []; //审核节点数据
  drawerVisible.value = false;
  formInfo.value = {};
  menuitemList.value = [];
  menuitemId.value = '';
  originalPlanDataSnapshot.value = {};
  if (!deptFormRef.value) return;
  deptFormRef.value.resetFields();
  // 刷新列表
  emit('obtainList');
};
const drawerVisible = ref(false);
const dialogType = ref(''); //add or edit or detail or audit
const dialogTypeId = ref(''); // 编辑时的id
// 打开弹窗
const handleDrawerVisible = async (typeDialog, id) => {
  dialogType.value = typeDialog;
  dialogTypeId.value = id;
  drawerVisible.value = true;
  await wrapLoading(async () => {
    if (dialogType.value == 'edit') {
      await getDetail();
    }
    if (dialogType.value == 'add') {
      formInfo.value.projectId = userIdentity.value.projectId;
      formInfo.value.orgId = userIdentity.value.orgId;
    }
    formInfo.value.auditStatus = 'TO_BE_SUBMITTED'; //TO_BE_SUBMITTED//代提交

    await safetyExpenditureListFunc();
  });
};

// 获取详情
const getDetail = async () => {
  const res = await getUsePlanDetail({
    id: dialogTypeId.value,
  });
  formInfo.value = res.data;
};
// 计划类型改变
const handleTypeChange = () => {
  formInfo.value.planDate = '';
};
//点击保存并审核的确定
const submitForm = () => {
  if (!configId.value) {
    ElMessage.warning('请选择审批流程');
    return;
  }
  formInfo.value.auditStatus = 'IN_REVIEW'; //审核中
  formInfo.value.configId = configId.value;
  submitLoading.value = true;
  dialogVisible.value = false;
  handleSave('1');
};
// 保存
const handleSave = async (saveType, options = {}) => {
  const { closeAfterAdd = true, refreshAfterEdit = true } = options;
  if (!deptFormRef.value) return false;

  const valid = await deptFormRef.value.validate().catch(() => false);
  if (!valid) return false;

  try {
    saveStatus.value = '0';
    const listTable = tableRef.value?.dataList?.map((item) => {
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
    const res = await usePlanAddOrUpdate({
      ...formInfo.value,
      records: listTable,
    });
    const savedId = res?.data?.id ?? (['string', 'number'].includes(typeof res?.data) ? res.data : '');
    if (dialogTypeId.value == '' && savedId) {
      dialogTypeId.value = savedId;
      formInfo.value.id = savedId;
    }
    updateOriginalPlanDataSnapshot();
    saveStatus.value = '1';
    // 3秒清除
    setTimeout(() => {
      saveStatus.value = '';
    }, 1000);
    // 如果是add过来的没有定时器并且只能够点击保存 和 保存并审核的保存
    if (dialogType.value == 'add' && closeAfterAdd) {
      ElMessage.success('新增成功');
      handleClose();
    }
    // 如果选择的是保存并审核就关闭弹框不管 add还是 edit
    if (dialogType.value == 'edit' && formInfo.value.auditStatus == 'IN_REVIEW') {
      submitLoading.value = false;
      ElMessage.success('新增成功');
      if (saveType == '1') {
        handleClose();
      }
    } else if (dialogType.value == 'edit' && refreshAfterEdit) {
      await safetyExpenditureListFunc();
    }
    return true;
  } catch {
    saveStatus.value = '';
    submitLoading.value = false;
    return false;
  }
};

defineExpose({
  handleDrawerVisible,
});
</script>

<style lang="scss" scoped>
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
