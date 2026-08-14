<template>
  <div class="w-100% h-100%">
    <slot name="header"></slot>
    <vxe-table border height="97%" :virtual-y-config="{ enabled: false }" :span-method="rowspanMethod" :data="dataList">
      <template v-for="(item, index) in allColumns" :key="item.key || index">
        <!-- 普通列 -->
        <vxe-column v-if="!item.children && !item.isReviewColumn" :field="item.field" :title="item.title" :width="item.width" :fixed="item.fixed">
          <!-- 插槽 -->
          <template #default="{ row, $index }" v-if="item.slot">
            <slot :name="item.field" :row="row" :index="$index"></slot>
          </template>
        </vxe-column>

        <!-- 普通列组 -->
        <vxe-colgroup
          v-if="item.children && item.children.length && !item.isReviewColumn"
          :title="item.title"
          :width="item.width"
          :fixed="item.fixed">
          <vxe-column
            v-for="(col, indexCol) in item.children"
            :key="indexCol"
            :field="col.field"
            :title="col.title"
            align="center"
            :width="col.width">
            <!-- 插槽 -->
            <template #default="{ row, $index }">
              <slot :name="col.field" :row="row" :index="$index"></slot>
            </template>
          </vxe-column>
        </vxe-colgroup>

        <!-- 审核节点列组 -->
        <vxe-colgroup v-if="item.isReviewColumn" :key="`review-${item.reviewIndex}`" width="200" :title="item.stepName" :fixed="item.fixed">
          <vxe-column width="100" :field="`${item.amountName}`" title="数量" align="center">
            <template #default="{ row }">
              <el-input
                v-if="tableType === 'audit' && item.reviewIndex === reviewTable.length - 1"
                placeholder="请输入"
                @input="calculateTotal(row, item.amountName, item.unitPriceName, item.totalPriceName)"
                v-model="row.auditData[`${item.amountName}`]"
                type="number" />
              <div v-else>{{ row.auditData[`${item.amountName}`] }}</div>
            </template>
          </vxe-column>
          <vxe-column width="100" :field="`${item.unitPriceName}`" title="单价（元）" align="center">
            <template #default="{ row }">
              <el-input
                placeholder="请输入"
                @input="calculateTotal(row, item.amountName, item.unitPriceName, item.totalPriceName)"
                v-model="row.auditData[`${item.unitPriceName}`]"
                type="number" />
            </template>
          </vxe-column>
          <vxe-column width="100" :field="`${item.totalPriceName}`" title="总价（元）" align="center">
            <template #default="{ row }">
              <el-input v-model="row.auditData[`${item.totalPriceName}`]" disabled type="number" />
            </template>
          </vxe-column>
        </vxe-colgroup>
      </template>
    </vxe-table>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount, computed, inject, watch } from 'vue';
// import XEUtils from 'xe-utils';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const emit = defineEmits(['update:dataList']);
/**
 * reviewTable 审核节点
 * tableType 表格类型 add edit
 * dataList 表格数据
 * columns 表格列配置数组
 * rowspanFields 合并行字段数组
 * timer 定时器 是否开启
 */
const props = defineProps({
  dataList: {
    type: Array,
    default: () => [],
  },
  tableType: {
    type: String,
    default: '',
  },
  reviewTable: {
    type: Array,
    default: () => [],
  },
  columns: {
    type: Array,
    default: () => [],
  },
  rowspanFields: {
    type: Array,
    default: () => [],
  },
  timing: {
    type: Boolean,
    default: false,
  },
});
const rowspanFields = computed(() => props.rowspanFields);
const columns = computed(() => props.columns);

const timing = computed(() => props.timing);
// const reviewTable = ref([
//   {
//     stepName: '审核结点1',
//     reviewTime: 'reviewTime1',
//     reviewStatus: 'reviewStatus1',
//   },
// ]);
const reviewTable = computed(() => props.reviewTable); //审核节点

// 合并所有列配置
const allColumns = computed(() => {
  const normalColumns = columns.value.map((col, index) => ({
    ...col,
    key: `normal-${index}`,
    isReviewColumn: false,
    fixed: col.fixed,
  }));

  const reviewColumns = reviewTable.value.map((item, index) => ({
    ...item,
    // stepName: item.stepName,
    reviewIndex: index,
    key: `review-${index}`,
    isReviewColumn: true,
    fixed: index === reviewTable.value.length - 1 ? 'right' : '',
  }));

  return [...normalColumns, ...reviewColumns];
});

const dataList = computed(() => props.dataList);

const rowspanMethod = ({ row, _rowIndex, column, visibleData }) => {
  const fields = rowspanFields.value;
  const cellValue = row[column.field];
  if (cellValue && fields.includes(column.field)) {
    const prevRow = visibleData[_rowIndex - 1];
    let nextRow = visibleData[_rowIndex + 1];
    if (prevRow && prevRow[column.field] === cellValue) {
      return { rowspan: 0, colspan: 0 };
    } else {
      let countRowspan = 1;
      while (nextRow && nextRow[column.field] === cellValue) {
        nextRow = visibleData[++countRowspan + _rowIndex];
      }
      if (countRowspan > 1) {
        return { rowspan: countRowspan, colspan: 1 };
      }
    }
  }
};

// 计算总价的方法  //数量 //单价 //总价
const calculateTotal = (row, amountName, unitPriceName, totalPriceName) => {
  // 判断measureAmount和measureUnitPrice是否都为空（包括空字符串、null、undefined）
  const isAmountEmpty =
    row.auditData[`${amountName}`] === '' || row.auditData[`${amountName}`] === null || row.auditData[`${amountName}`] === undefined;
  const isPriceEmpty =
    row.auditData[`${unitPriceName}`] === '' || row.auditData[`${unitPriceName}`] === null || row.auditData[`${unitPriceName}`] === undefined;

  if (isAmountEmpty && isPriceEmpty) {
    // 两者都为空时，总价设为空
    row.auditData[`${totalPriceName}`] = '';
  } else {
    // 至少有一个有值时，正常计算（空值按0处理）
    const measureAmount = Number(row.auditData[`${amountName}`]) || 0;
    const measureUnitPrice = Number(row.auditData[`${unitPriceName}`]) || 0;
    row.auditData[`${totalPriceName}`] = measureAmount * measureUnitPrice;
  }
};

// 需要判断当前上面下拉选择的orgid和当前身份的orgid是否一致 在去调用setInterval 否则不需要调用setInterval
// 定时器
const timer = ref(null);
// if (sectionInfo.value.isOwnSection && timing.value) {
//   timer.value = setInterval(() => {
//     console.log('定时器执行');

//     // emit('update:dataList', dataList.value);
//   }, 10000);
// }
// 监听timing变化，动态控制定时器
watch(
  timing,
  (newVal) => {
    // 清除现有定时器
    if (timer.value) {
      clearInterval(timer.value);
      timer.value = null;
    }
    // 根据新值和权限状态决定是否创建新定时器
    if (newVal && sectionInfo.value.isOwnSection) {
      timer.value = setInterval(() => {
        emit('update:dataList', dataList.value);
      }, 10000);
    }
  },
  { immediate: true }
); // 立即执行一次
// 销毁定时器
onBeforeUnmount(() => {
  if (timer.value) {
    clearInterval(timer.value);
  }
});
defineExpose({
  dataList,
});
</script>

<style lang="scss" scoped></style>
