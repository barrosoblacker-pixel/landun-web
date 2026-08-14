<template>
  <div class="w-full h-full flex flex-col bg-[#f3f6fb]" v-loading="loading">
    <div class="flex-1 w-full bg-white rounded-[12px] overflow-hidden flex flex-col p-4">
      <div class="text-[16px] font-bold text-[#303133] mb-4">计量清单</div>
      <div class="flex flex-1 overflow-hidden relative">
        <el-empty class="w-100%" description="暂无数据" v-if="dataList.length === 0 && menuitemList.length == 0" />
        <!-- 子目分类 -->
        <menItem v-if="menuitemList.length > 0" class="w-14%" :menuitemList="menuitemList" @handleSelect="handleSelect" />
        <div v-if="menuitemId && menuitemList.length > 0" class="w-86% h-full px-4 pb-4 flex flex-col">
          <Table
            :rowspanFields="['name1']"
            :columns="columns"
            :timing="false"
            class="w-100% h-94%"
            :dataList="dataList"
            @update:dataList="updateDataList">
            <template #header>
              <div class="flex items-center justify-between pb-2">
                <div class="flex">
                  <el-button plain type="primary" @click="importDialogVisibleFunc" v-permission="'system:ImportList'">导入</el-button>
                  <el-button plain type="primary" @click="showDeviceImport" v-permission="'system:ExportList'">导出</el-button>
                  <!-- <div class="flex items-center cursor-pointer ml-4" @click="showDeviceImport">
                <el-text type="primary" text>更新日志</el-text>
                <el-icon color="#409eff"><Download /></el-icon>
              </div> -->
                  <div class="flex items-center ml-4">
                    <p class="flex items-center" v-if="saveStatus == '1'">
                      <el-icon color="#67c23a"><SuccessFilled /></el-icon> <span class="pl-1">保存成功</span>
                    </p>
                    <p v-if="saveStatus == '0'">保存中...</p>
                  </div>
                </div>

                <el-button
                  type="primary"
                  :loading="saveStatus == '0'"
                  @click="updateDataList(null, '1')"
                  v-permission="'system:UpdateMeasurementList'">
                  保存
                </el-button>
              </div>
              <div class="flex items-center justify-between pb-2">
                <div class="flex gap-8" v-permission="'system:UpdateMeasurementList'">
                  <div>
                    安全生产辅助费比例：
                    <el-input
                      @change="auxiliaryFunc"
                      :disabled="menuitemName === '安全生产辅助费'"
                      v-model="costObj.ratio"
                      style="width: 60px"
                      placeholder="请输入" />
                    %
                  </div>
                  <div>
                    单价设定：
                    <el-select
                      @change="auxiliaryFunc"
                      :disabled="menuitemName === '安全生产辅助费'"
                      v-model="costObj.setting"
                      placeholder="请选择"
                      style="width: 240px">
                      <el-option v-for="item in unitPriceSettingEnum" :key="item.value" :label="item.label" :value="item.value" />
                    </el-select>
                  </div>
                </div>
                <div>
                  <el-radio-group v-model="severalRadio" @change="handleChangeToCo">
                    <el-radio value="1">隐藏单价为0的子目</el-radio>
                    <el-radio value="2">显示全部子目</el-radio>
                  </el-radio-group>
                  <!-- <div class="flex">
                <p class="mr-4">本期总金额（元）：{{ amountOnj.totalPrice }}</p>
                <p class="mr-4">本子目金额（元）：{{ amountOnj.currentTotalPrice }}</p>
                <p class="mr-4">本子目占比：{{ amountOnj.percentage }}%</p>
              </div> -->
                </div>
              </div>
            </template>
            <template #name1="{ row }">
              <div>{{ `${row.name1}（${row.parentTotalPrice}）` }}</div>
              <el-tooltip class="box-item" effect="dark" content="开启后默认当前子目类型自动选择按实计量" placement="top-start">
                <el-switch @change="handleChange(row)" v-model="row.switchOpen" :disabled="row.name1 === '安全生产辅助费'" />
              </el-tooltip>
            </template>
            <template #feature="{ row }">
              <el-input
                v-model="row.feature"
                placeholder="请输入"
                :disabled="!row.name2 || menuitemName === '安全生产辅助费'"
                @change="saveValue = ''" />
            </template>
            <template #way="{ row }">
              <el-select
                :disabled="(row.way === 'REALTY_AMOUNT' && row.switchOpen) || !row.name2 || menuitemName === '安全生产辅助费'"
                @change="handleSelectChange(row)"
                v-model="row.way"
                placeholder="请选择">
                <el-option label="按实计量" value="REALTY_AMOUNT" />
                <el-option label="按总额计量" value="TOTAL_AMOUNT" />
              </el-select>
            </template>
            <template #files="{ row }">
              <div @click="dialogVoucherVisibleImgFunc(row)" class="cursor-pointer w-[100%] h-[100%] text-[#3F97F8] cursor-pointer">
                {{ row.files.length }}
              </div>
            </template>
            <template #amount="{ row }">
              <el-input
                v-model="row.amount"
                :disabled="row.way === 'TOTAL_AMOUNT' || !row.name2 || menuitemName === '安全生产辅助费'"
                placeholder="请输入"
                type="number"
                @input="calculateTotal(row)" />
            </template>
            <template #unitPrice="{ row }">
              <el-input
                v-model="row.unitPrice"
                placeholder="请输入"
                :disabled="!row.name2 || menuitemName === '安全生产辅助费'"
                type="number"
                @input="calculateTotal(row)" />
            </template>
            <template #totalPrice="{ row }">
              <el-input v-model="row.totalPrice" placeholder="" disabled />
            </template>
          </Table>
        </div>
        <Import ref="importDialogRef" title="导入" :templateObj="templateObj" @submit="submitImpot"></Import>
        <!-- 图片弹窗 -->
        <imgDialog ref="imgDialogRef" :imgType="'add'">
          <template #footer>
            <el-button @click="imgDialogRef.dialogClosedFunc">取 消</el-button>
            <el-button type="primary" @click="dialogClosed" v-permission="'system:UpdateMeasurementList'"> 确定 </el-button>
          </template>
        </imgDialog>
      </div>
    </div>
  </div>
</template>

<script setup>
import imgDialog from '../component/imgDialog.vue';
import { SuccessFilled } from '@element-plus/icons-vue';
import Import from '@/components/biz/ImportDialog.vue';
import Table from '../component/vxeTable/vTable.vue';
import { formatTwoDecimals, unitPriceSettingEnum } from '../component/vxeTable/data.js';
import menItem from '../component/menItem.vue';
import XEUtils from 'xe-utils';
import { watch, ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { getCurTabs } from '@/utils/permissionsCurTabs.js';
const { sectionId, projectId } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
import {
  safetyExpenditureList,
  queryByDirectory,
  saveMeasureListAdd,
  measureListImportData,
  ratioDetail,
  ratioAddOrUpdate,
} from '@/data/safetyFunds/measurementList';
const menuitemList = ref([]);
const loading = ref(false);
const menuitemId = ref('');
const menuitemName = ref('');
const saveValue = ref('1');
const saveStatus = ref('');
const severalRadio = ref('2');
// const amountOnj = ref({
//   totalPrice: 0,
//   currentTotalPrice: 0,
//   percentage: 0,
// });
const columns = ref([
  {
    // fixed: 'left',
    title: '子目类型',
    field: 'name1',
    width: '220',
    slot: true,
  },
  {
    title: '子目名称',
    field: 'name2',
    width: '320',
  },
  {
    title: '单位',
    field: 'units',
    width: '60',
  },
  {
    title: '子目特征（规格、型号等）',
    children: [
      {
        title: '特征描述',
        field: 'feature',
        width: '360',
        slot: true,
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
    width: '220',
    slot: true,
  },
  // {
  //   title: '计划数量',
  //   field: 'planCount',
  //   width: '80',
  // },
  // {
  //   title: '已使用数量',
  //   field: 'usedCount',
  //   width: '100',
  // },
  // {
  //   title: '清单总数量',
  //   field: 'amount',
  //   width: '100',
  //   slot: true,
  // },
  // {
  //   title: '单价（元）',
  //   field: 'unitPrice',
  //   width: '90',
  //   slot: true,
  // },
  // {
  //   // fixed: 'right',
  //   title: '总价（元）',
  //   field: 'totalPrice',
  //   width: '140',
  //   slot: true,
  // },
  {
    title: '单价（元）',
    field: 'unitPrice',
    width: '100',
    slot: true,
  },
]);
const costObj = ref({
  ratio: '', // 安全生产辅助费比例
  setting: '', // 单价设定
});
// 存储原始数据
const theOriginalData = ref([]);
const handleChangeToCo = () => {
  toColTreeData(theOriginalData.value);
};
// 处理表格所需要的数据
const dataList = ref([]);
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
          row[`planCount`] = obj.planCount;
          row[`usedCount`] = obj.usedCount;
          row[`files`] = obj.files ?? [];
          row[`fileIds`] = obj.fileIds ?? [];
          row[`way`] = obj.way;
          row[`amount`] = obj.amount;
          row[`unitPrice`] = obj.unitPrice;
          row[`totalPrice`] = obj.totalPrice;
          row[`parentTotalPrice`] = obj.parentTotalPrice; //父目录的总价
          row[`directoryId`] = obj.directoryId;
          row[`categoryId`] = obj.categoryId;
          row[`projectId`] = userIdentity.value.projectId;
          row[`orgId`] = obj.orgId;
        });
        list.push(row);
      }
    },
    options
  );
  theOriginalData.value = JSON.parse(JSON.stringify(treeData));
  // 过滤掉数量为0的
  if (severalRadio.value == '1') {
    dataList.value = list.filter((item) => item.amount != 0 && item.amount != null);
  } else {
    dataList.value = list;
  }
  // dataList.value = list;
};
const dataListId = ref(''); // 当前编辑的行的ID
// 图片弹窗关闭后 赋值
const dialogClosed = async () => {
  dataList.value.forEach((item) => {
    if (item.id === dataListId.value) {
      item.files = imgDialogRef.value.voucherFileList;
      item.fileIds = imgDialogRef.value.voucherFileList.map((file) => file.id);
    }
  });
  imgDialogRef.value.dialogClosedFunc();
  await updateDataList(dataList.value);
};
const imgDialogRef = ref(null);
// 图片弹窗打开后 赋值
const dialogVoucherVisibleImgFunc = (row) => {
  if (!row.name2) {
    return;
  } else {
    imgDialogRef.value.dialogVoucherVisibleFunc(row.files ?? []);

    dataListId.value = row.id;
  }
};

// 计量方式为总额计算时候 设置数量为1并且禁用数量
const handleSelectChange = (row) => {
  saveValue.value = '';
  if (row.way === 'TOTAL_AMOUNT') {
    row.amount = '';
    if (row.unitPrice) {
      row.totalPrice = row.unitPrice;
    }
  } else {
    row.amount = '';
    row.totalPrice = '';
    calculateTotal(row);
  }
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
// 当row.switchOpen为true时候计量方式设置为。按总额计量
const handleChange = (row) => {
  if (row.switchOpen) {
    dataList.value.forEach((item) => {
      if (row.parentId === item.parentId) {
        item.way = 'REALTY_AMOUNT';
        item.switchOpen = true;
      }
    });
  } else {
    dataList.value.forEach((item) => {
      if (row.parentId === item.parentId) {
        item.switchOpen = false;
      }
    });
  }
};
// 获取总金额
// const queryTotalPriceFunc = async () => {
//   const res = await queryTotalPrice({
//     projectId: userIdentity.value.projectId || projectId.value || '',
//     categoryId: menuitemId.value,
//   });
//   amountOnj.value = res.data;
// };

// 子目分类抛出的点击事件
const handleSelect = async (item) => {
  // 权限判断有误保存按钮
  if (
    getCurTabs([
      {
        permission: 'system:UpdateMeasurementList',
      },
    ]) &&
    saveValue.value != '1'
  ) {
    ElMessageBox.confirm('当前内容未保存，是否需要进行保存！', '提示', { type: 'warning' })
      .then(async () => {
        await updateDataList();
        saveValue.value = '1';
        loading.value = true;
        menuitemId.value = item.id;
        menuitemName.value = item.name;
        await queryByDirectoryFunc(item.id);
        loading.value = false;
      })
      .catch(() => {
        saveValue.value = '1';
        loading.value = true;
        menuitemId.value = item.id;
        menuitemName.value = item.name;
        queryByDirectoryFunc(item.id);
        loading.value = false;
      });
  } else {
    saveValue.value = '1';
    loading.value = true;
    menuitemId.value = item.id;
    menuitemName.value = item.name;
    await queryByDirectoryFunc(item.id);
    // await queryTotalPriceFunc();
    loading.value = false;
  }
};
function showDeviceImport() {
  ElMessage.warning('功能开发中!');
  // importDialogRef.value.showDialog();
}
// 获取子目下的项数
const queryByDirectoryFunc = async () => {
  const res = await queryByDirectory({
    projectId: userIdentity.value.projectId ?? '',
    categoryId: menuitemId.value,
    type: true, // true就表示查询开启的
  });
  loading.value = false;
  let data = res.data.map((item) => {
    return {
      ...item,
      childList: item.childList || [],
    };
  });

  toColTreeData(data);
};
// 获取子目
const safetyExpenditureListFunc = async () => {
  loading.value = true;
  const res = await safetyExpenditureList({
    parentId: '-1',
    type: true, // true就表示查询开启的
    // provincial: userIdentity.value.provincial,
    projectId: userIdentity.value.projectId || projectId.value || '',
  });
  menuitemList.value = res.data.map((item) => {
    return {
      ...item,
      label: item.name,
    };
  });
  if (menuitemList.value.length > 0) {
    menuitemId.value = menuitemList.value[0].id;
    await queryByDirectoryFunc();
    // await queryTotalPriceFunc();
    loading.value = false;
  } else {
    loading.value = false;
    ElMessage.warning('当前暂无计量清单，请至系统中心-安全经费清单获取');
    dataList.value = [];
  }
  loading.value = false;
};
// 辅助费用 调用add接口
const auxiliaryFunc = async () => {
  ratioAddOrUpdate({
    categoryId: menuitemId.value,
    setting: costObj.value.setting,
    ratio: costObj.value.ratio,
    id: costObj.value.id,
    projectId: userIdentity.value.projectId || projectId.value || '',
    orgId: userIdentity.value.orgId,
  }).then((res) => {
    ElMessage.success(res.msg);
    auxiliaryDataFunc();
  });
};
// 详情接口
const auxiliaryDataFunc = async () => {
  ratioDetail({
    projectId: userIdentity.value.projectId || projectId.value || '',
    categoryId: menuitemId.value,
  }).then((res) => {
    costObj.value.setting = res.data.setting;
    costObj.value.ratio = res.data.ratio;
    costObj.value.id = res.data.id;
  });
};
// 调用保存接口
const updateDataList = async (data, saveType) => {
  if (saveType) {
    saveValue.value = saveType;
  }
  saveStatus.value = 0;
  let list = [];
  let dataOnce = [];
  if (data?.length > 0) {
    dataOnce = data;
  } else {
    dataOnce = dataList.value;
  }
  list = dataOnce.map((item) => {
    return {
      id: item.id,
      amount: item.amount,
      categoryId: item.categoryId,
      projectId: item.projectId,
      feature: item.feature,
      way: item.way,
      directoryId: item.directoryId,
      parentId: item.parentId,
      totalPrice: item.totalPrice,
      unitPrice: item.unitPrice,
      units: item.units,
      switchOpen: item.switchOpen,
      fileIds: item.fileIds,
      files: item.files,
    };
  });
  // return;
  await saveMeasureListAdd(list);
  saveStatus.value = 1;
  // 3秒清除
  setTimeout(() => {
    saveStatus.value = '';
  }, 1000);
  await queryByDirectoryFunc();
  // await queryTotalPriceFunc();
};
// 导入
const templateObj = ref({
  title: '计量清单导入模版.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8x2g2TOYelyGxax8hSlUNp98gQ63ZvfgCFCqCyTiiHcYjtuwuS0UiYL4eK3YOyAxtFqLY2U+vJeUednOn6jdivF+qreGr2r1Clayo1e9TpoDMdn53TDETm0s2sNSa+VsIF8nO2nEB/mb4DBARooiT4JuT4gEbd5+TraKKeATfRX1FlMMWpp30fzc6bzl6ABLXw==',
});
const importDialogRef = ref(null);
const importDialogVisibleFunc = () => {
  importDialogRef.value.showDialog();
};
// 导入的方法
const submitImpot = async (formData) => {
  formData.append('categoryId', menuitemId.value);
  measureListImportData(formData).then(async (res) => {
    if (res.data.length > 0) {
      res.data.forEach((item) => {
        ElMessage.error(item);
      });
    } else {
      ElMessage.success(res.msg);
    }
    await queryByDirectoryFunc();
    // await queryTotalPriceFunc();
  });
};
watch(
  () => sectionId.value,
  () => {
    safetyExpenditureListFunc();
    // sectionInfo.value = getCurOrgAndProjectId(2);
    // getPersonnelList();
  },
  { deep: true }
);
onMounted(async () => {
  await safetyExpenditureListFunc();
  await auxiliaryDataFunc();
});
</script>

<style lang="scss" scoped>
/* 正确写法 */
:deep(input[type='number']::-webkit-inner-spin-button),
:deep(input[type='number']::-webkit-outer-spin-button) {
  -webkit-appearance: none !important;
  margin: 0 !important;
}
</style>
