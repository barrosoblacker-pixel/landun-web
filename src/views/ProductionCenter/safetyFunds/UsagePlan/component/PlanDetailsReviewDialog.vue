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
          <el-button :disabled="loading" type="primary" v-if="saveStatus == '' && dialogType == 'audit'" @click="handleSave">保存</el-button>
          <el-button :disabled="loading || saveStatus == '0'" @click="reviewResultDialogFunc" v-if="dialogType == 'audit'" type="primary"
            >提交审核结果</el-button
          >
        </div>
      </div>
    </template>
    <div class="w-100% h-[100%]" v-loading="loading">
      <div class="h-[100px] bg-[#F0F0F0] p-4 rounded-b-[8px] mb-2">
        <el-row :gutter="20">
          <el-col :span="6">
            <p>项目名称：{{ formInfo.projectName }}</p>
          </el-col>
          <el-col :span="6">
            <p>标段号：{{ formInfo.orgCode }}</p>
          </el-col>
          <el-col :span="6">
            <p>计划名称：{{ formInfo.name }}</p>
          </el-col>
          <el-col :span="6">
            <span>计划类型：{{ typeText[formInfo.type] }}</span>
            <span v-if="formInfo.type != 'TOTAL'"> ({{ formInfo.planDate }})</span>
          </el-col>

          <el-col :span="6" class="mt-4">
            <p>审核状态：{{ globalAuditStatusTagsOptions[formInfo.auditStatus]?.label }}</p>
          </el-col>
          <el-col :span="6" class="mt-4">
            <p>创建人：{{ formInfo.createBy?.name }}</p>
          </el-col>
          <el-col :span="6" class="mt-4">
            <p>创建时间：{{ formInfo.createTime }}</p>
          </el-col>
        </el-row>
      </div>
      <p class="mb-4">计量清单</p>
      <div class="flex h-[82%] w-full">
        <menItem v-if="menuitemList.length > 0" class="w-18% h-100%" :menuitemList="menuitemList" @handleSelect="handleSelect" />
        <Table
          v-if="tableDataTable"
          ref="tableRef"
          :timing="false"
          :rowspanFields="['name1']"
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
          <template #files="{ row }">
            <div @click="dialogVoucherVisibleImgFunc(row)" class="cursor-pointer w-[100%] h-[100%] text-[#3F97F8] cursor-pointer">
              {{ row.files.length }}
            </div>
          </template>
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
  <imgDialog ref="imgDialogRef" :imgType="'detail'"></imgDialog>
</template>

<script setup>
import { ref } from 'vue';
import imgDialog from '../../component/imgDialog.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
// import Table from '../component/vxeTable/vTable.vue';
import Table from '../../component/vxeTable/vTable.vue';
import menItem from '../../component/menItem.vue';
import { SuccessFilled } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { safetyExpenditureList } from '@/data/safetyFunds/measurementList';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { globalAuditStatusTagsOptions } from '@/enums/global';
import { getUsagePlanDetail, getUsePlanDetail, getHeaderPrice, getAuditNodeSteps, seSubmitAuditResult } from '@/data/safetyFunds/usagePlan';
import { useLoading } from '@/composables/useLoading';
import XEUtils from 'xe-utils';
const { loading, wrapLoading } = useLoading();
const emit = defineEmits(['obtainList']);
const { userIdentity } = storeToRefs(useUserStore());
const menuitemList = ref([]);
const menuitemId = ref('');
const saveStatus = ref('');
const tableRef = ref(null);

const typeText = {
  TOTAL: '总体计划',
  YEAR: '年度计划',
  MONTH: '月度计划',
};

const formPlan = ref({
  pass: '',
  opinion: '', //审核意见
});
const configId = ref('');
const tableDataTable = ref(false);
const submitLoading = ref(false);
const saveValue = ref('');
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
    width: '120',
    fixed: 'left',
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
    width: '120',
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
    width: '120',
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
  //       title: '数量',
  //       field: 'measureAmount',
  //       width: '100',
  //     },
  //     {
  //       title: '单价（元）',
  //       field: 'measureUnitPrice',
  //       width: '100',
  //     },
  //     {
  //       title: '总价（元）',
  //       field: 'measureTotalPrice',
  //       width: '100',
  //     },
  //   ],
  // },
  {
    title: '计划清单',
    children: [
      {
        title: '数量',
        field: 'amount',
        width: '100',
      },
      {
        title: '单价（元）',
        field: 'unitPrice',
        width: '100',
      },
      {
        title: '总价（元）',
        field: 'totalPrice',
        width: '140',
      },
    ],
  },
  // {
  //   title: '审核结点1',
  //   children: [
  //     {
  //       title: '审核时间',
  //       field: 'reviewTime1',
  //       width: '100',
  //     },
  //     {
  //       title: '审核状态',
  //       field: 'reviewStatus1',
  //       width: '100',
  //     },
  //   ],
  // },
]);
const tableData = ref([]);
// 保存完整表格数据，避免“隐藏数量为0”筛选后丢失未展示行的原始快照
const allTableData = ref([]);
// 存储原始数据
const theOriginalData = ref([]);
// 记录当前子目加载/保存后的审核数据，用于判断切换子目前是否存在未保存变更
const originalAuditDataSnapshot = ref({});
const handleChange = () => {
  toColTreeData(theOriginalData.value);
};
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
          row[`auditData`] = obj.auditData; //xxx审核
        });
        list.push(row);
      }
    },
    options
  );
  theOriginalData.value = JSON.parse(JSON.stringify(treeData));
  allTableData.value = list;
  // 过滤掉数量为0的
  if (severalRadio.value == '1') {
    tableData.value = list.filter((item) => item.amount != 0 && item.amount != null);
  } else {
    tableData.value = list;
  }
  return list;
};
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
    await Promise.all([queryByDirectoryFunc(), getHeaderPriceFunc(), getAuditNodeStepsFunc()]).then(() => {
      updateOriginalAuditDataSnapshot();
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
  const res = await getUsagePlanDetail({
    ...obj,
  });
  const list = toColTreeData(res.data);
  updateOriginalAuditDataSnapshot(list);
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
// 只快照当前审核节点可编辑的字段，避免表格其他展示字段变化导致误判
const getAuditDataSnapshot = (list = getCurrentTableData()) => {
  const lastReviewNode = reviewTable.value.length ? reviewTable.value[reviewTable.value.length - 1] : null;
  if (!lastReviewNode) return {};

  const { amountName: amountKey, unitPriceName: unitPriceKey, totalPriceName: totalPriceKey } = lastReviewNode;
  return (list ?? []).reduce((snapshot, item) => {
    snapshot[item.id] = {
      amount: item.auditData?.[amountKey] ?? '',
      unitPrice: item.auditData?.[unitPriceKey] ?? '',
      totalPrice: item.auditData?.[totalPriceKey] ?? '',
    };
    return snapshot;
  }, {});
};
const updateOriginalAuditDataSnapshot = (list = allTableData.value) => {
  originalAuditDataSnapshot.value = getAuditDataSnapshot(list);
  saveValue.value = '1';
};
// 对比当前可见表格和原始快照，只有审核字段真实变化时才提示保存
const hasUnsavedChanges = () => {
  if (dialogType.value != 'audit') return false;

  const currentSnapshot = getAuditDataSnapshot();
  return Object.keys(currentSnapshot).some((id) => JSON.stringify(currentSnapshot[id]) !== JSON.stringify(originalAuditDataSnapshot.value[id] ?? {}));
};
// 子目分类抛出的点击事件
const handleSelect = (item) => {
  // 切换子目分类时，若当前有未保存的内容，提示保存
  if (hasUnsavedChanges()) {
    ElMessageBox.confirm('当前内容未保存，是否需要进行保存！', '提示', { type: 'warning' })
      .then(async () => {
        await handleSave();
        menuitemId.value = item.id;
        await queryByDirectoryFunc(item.id);
      })
      .catch(() => {
        menuitemId.value = item.id;
        queryByDirectoryFunc(item.id);
      });
  } else {
    menuitemId.value = item.id;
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
  allTableData.value = [];
  originalAuditDataSnapshot.value = {};
  // 刷新列表
  emit('obtainList');
};
const drawerVisible = ref(false);
const dialogType = ref(''); // detail or audit
const dialogTypeId = ref(''); // 编辑时的id
// 打开弹窗
const handleDrawerVisible = async (typeDialog, id) => {
  dialogType.value = typeDialog;
  dialogTypeId.value = id;
  drawerVisible.value = true;

  await wrapLoading(async () => {
    await getDetail();
    await safetyExpenditureListFunc();
  });
};
// 获取审核节点
const getAuditNodeStepsFunc = async () => {
  const res = await getAuditNodeSteps({
    id: dialogTypeId.value,
  });
  reviewTable.value = res.data ?? [];
};
// 获取详情
const getDetail = async () => {
  const res = await getUsePlanDetail({
    id: dialogTypeId.value,
  });
  formInfo.value = res.data;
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
    submitLoading.value = false;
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
  await handleSave();
  await seSubmitAuditResult({
    businessId: dialogTypeId.value,
    type: 'PLAN',
    // details: obj.details,
    stepId: formInfo.value.stepId, //审批步骤id
    auditUserId: userIdentity.value.id, //审核人身份id
    auditUserName: userIdentity.value.name, //审核人名称
    pass: formPlan.value.pass == 0 ? false : true, //审核结果
    opinion: formPlan.value.opinion ?? '', //审核意见
  }).then((res) => {
    ElMessage.success(res.msg);
    submitLoading.value = false;
    reviewResultDialog();
    handleClose();
  });
};
// 保存
const handleSave = async () => {
  saveValue.value = '1';
  loading.value = true;
  // 1. 第一步：获取 reviewTable.value 的最后一个审核节点（关键：拿到键名）
  // 用 length-1 确保兼容性，也可写 reviewTable.value.at(-1)（现代浏览器支持）
  const lastReviewNode = reviewTable.value.length ? reviewTable.value[reviewTable.value.length - 1] : null;

  // 容错：如果没有审核节点，提示并终止（避免后续报错）
  if (!lastReviewNode) {
    ElMessage.warning('未获取到审核节点，请刷新后重试');
    loading.value = false;
    return;
  }
  // 2. 第二步：提取最后一个审核节点的「键名」（如 amountName2、unitPriceName2）
  const { amountName: amountKey, unitPriceName: unitPriceKey, totalPriceName: totalPriceKey } = lastReviewNode;
  let obj = {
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
    type: 'PLAN',
    details: obj.details,
    stepId: formInfo.value.stepId, //审批步骤id
    auditUserId: userIdentity.value.id, //审核人身份id
    auditUserName: userIdentity.value.name, //审核人名称
  }).then((res) => {
    saveStatus.value = '1';
    setTimeout(() => {
      saveStatus.value = '';
    }, 1000);
    ElMessage.success(res.msg);
    loading.value = false;
    updateOriginalAuditDataSnapshot();
    // handleClose();
    // reviewResultDialog();
  });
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
