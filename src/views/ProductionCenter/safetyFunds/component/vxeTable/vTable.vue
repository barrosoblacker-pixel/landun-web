<template>
  <div class="w-100% h-100%">
    <slot name="header"></slot>
    <vxe-table border height="97%" :virtual-y-config="{ enabled: true, gt: 0 }" :merge-cells="mergeCells" :data="dataList">
      <template v-for="(item, index) in allColumns" :key="index">
        <!-- 普通列 -->
        <vxe-column
          v-if="!item.children && !item.isReviewColumn"
          align="center"
          :field="item.field"
          :title="item.title"
          :width="item.width"
          :fixed="item.fixed">
          <!-- 插槽 -->
          <template #default="{ row, $index }" v-if="item.slot">
            <slot :name="item.field" :row="row" :index="$index"></slot>
          </template>
        </vxe-column>

        <!-- 普通列组 -->
        <vxe-colgroup
          header-align="center"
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
            <template #default="{ row, $index }" v-if="col.slot">
              <slot :name="col.field" :row="row" :index="$index"></slot>
            </template>
          </vxe-column>
        </vxe-colgroup>

        <!-- 审核节点列组 -->
        <vxe-colgroup
          header-align="center"
          v-if="item.isReviewColumn"
          :key="`review-${item.reviewIndex}`"
          width="200"
          :title="item.stepName"
          :fixed="item.fixed">
          <vxe-column width="100" :field="`${item.amountName}`" title="数量" align="center">
            <template #default="{ row }">
              <el-input
                :disabled="!row.name2 || menuitemName == '安全生产辅助费'"
                :class="reviewClassFunc(row, item, 'amount')"
                v-if="tableType === 'audit' && item.reviewIndex === reviewTable.length - 1"
                placeholder="请输入"
                @input="calculateTotal(row, item.amountName, item.unitPriceName, item.totalPriceName)"
                v-model="row.auditData[`${item.amountName}`]"
                type="number" />
              <div v-else :style="{ color: checkUnitPrice(row, item, 'amount') }">{{ row.auditData[`${item.amountName}`] }}</div>
            </template>
          </vxe-column>
          <vxe-column width="100" :field="`${item.unitPriceName}`" title="单价（元）" align="center">
            <template #default="{ row }">
              <el-input
                :disabled="!row.name2 || menuitemName == '安全生产辅助费'"
                :class="reviewClassFunc(row, item, 'unitPrice')"
                v-if="tableType === 'audit' && item.reviewIndex === reviewTable.length - 1"
                placeholder="请输入"
                @input="calculateTotal(row, item.amountName, item.unitPriceName, item.totalPriceName)"
                v-model="row.auditData[`${item.unitPriceName}`]"
                type="number" />
              <div v-else :style="{ color: checkUnitPrice(row, item, 'unitPrice') }">{{ row.auditData[`${item.unitPriceName}`] }}</div>
            </template>
          </vxe-column>
          <vxe-column width="140" :field="`${item.totalPriceName}`" title="合价（元）" align="center">
            <template #default="{ row }">
              <el-input
                v-if="tableType === 'audit' && item.reviewIndex === reviewTable.length - 1"
                v-model="row.auditData[`${item.totalPriceName}`]"
                disabled
                type="number" />
              <div v-else>{{ row.auditData[`${item.totalPriceName}`] }}</div>
            </template>
          </vxe-column>
        </vxe-colgroup>
      </template>
    </vxe-table>
  </div>
</template>

<script setup>
import { formatTwoDecimals } from './data';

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
  menuitemName: {
    type: String,
    default: '',
  },
});
const menuitemName = computed(() => props.menuitemName);
const rowspanFields = computed(() => props.rowspanFields);
const columns = computed(() => props.columns);
const mergeCells = ref([]); // 合并规则数组（核心）
const timing = computed(() => props.timing);
// const reviewTable = ref([
//   {
//     stepName: '审核结点1',
//     reviewTime: 'reviewTime1',
//     reviewStatus: 'reviewStatus1',
//   },
// ]);
const reviewTable = computed(() => props.reviewTable); //审核节点

// 判断审核的单价和清单的单价是否一致
const checkUnitPrice = (row, item, type) => {
  if (type === 'amount') {
    if (row.auditData[`${item.amountName}`] !== row.amount) {
      return '#e6a23c';
    } else {
      return '';
    }
  } else if (type === 'unitPrice') {
    if (row.auditData[`${item.unitPriceName}`] !== row.unitPrice) {
      return '#e6a23c';
    } else {
      return '';
    }
  } else {
    return true;
  }
};
// 审核的输入框颜色
const reviewClassFunc = (row, item, type) => {
  if (type === 'amount') {
    if (row.auditData[`${item.amountName}`] !== row.amount) {
      return 'reviewClass';
    } else {
      return '';
    }
  } else if (type === 'unitPrice') {
    if (row.auditData[`${item.unitPriceName}`] !== row.unitPrice) {
      return 'reviewClass';
    } else {
      return '';
    }
  } else {
    return true;
  }
};

// 合并所有列配置
const allColumns = computed(() => {
  const columnList = [];
  let currentColIndex = 0; // 全局列索引计数器

  // 处理普通列（含列组）
  columns.value.forEach((col) => {
    if (col.children && col.children.length) {
      // 列组：子列占用连续索引
      const groupCol = { ...col, isReviewColumn: false, colIndex: currentColIndex };
      groupCol.children = col.children.map((subCol, subIdx) => ({
        ...subCol,
        colIndex: currentColIndex + subIdx, // 子列索引 = 组起始索引 + 子列顺序
        children: col.children.map((subCol, subIdx) => ({
          ...subCol,
          colIndex: currentColIndex + subIdx, // 子列索引 = 组起始索引 + 子列顺序
        })),
      }));
      columnList.push(groupCol);
      currentColIndex += col.children.length; // 索引递增子列数量
    } else {
      // 普通单列：直接占用一个索引
      columnList.push({ ...col, isReviewColumn: false, colIndex: currentColIndex });
      currentColIndex++; // 索引+1
    }
  });

  // 处理审核列组（每个组3个子列）
  reviewTable.value.forEach((item, idx) => {
    columnList.push({
      ...item,
      isReviewColumn: true,
      reviewIndex: idx,
      fixed: idx === reviewTable.value.length - 1 ? 'right' : '',
      colIndex: currentColIndex, // 审核组起始索引
    });
    currentColIndex += 3; // 每个审核组占3个索引（数量/单价/总价）
  });

  return columnList;
});

const dataList = computed(() => props.dataList);

// const rowspanMethod = ({ row, _rowIndex, column, visibleData }) => {
//   const fields = rowspanFields.value;
//   const cellValue = row[column.field];
//   if (cellValue && fields.includes(column.field)) {
//     const prevRow = visibleData[_rowIndex - 1];
//     let nextRow = visibleData[_rowIndex + 1];
//     if (prevRow && prevRow[column.field] === cellValue) {
//       return { rowspan: 0, colspan: 0 };
//     } else {
//       let countRowspan = 1;
//       while (nextRow && nextRow[column.field] === cellValue) {
//         nextRow = visibleData[++countRowspan + _rowIndex];
//       }
//       if (countRowspan > 1) {
//         return { rowspan: countRowspan, colspan: 1 };
//       }
//     }
//   }
// };
// 3. 核心：计算 merge-cells 合并规则（基于完整数据）
const calculateMergeCells = () => {
  const mergeRules = [];
  const fullData = props.dataList;
  const mergeFields = rowspanFields.value;
  if (!fullData.length || !mergeFields.length) {
    mergeCells.value = [];
    return;
  }

  // -------------------------- 关键步骤1：先计算name1的合并块信息（供ticketCount复用） --------------------------
  const name1Field = 'name1';
  let name1MergeInfo = []; // 存储name1的合并块：[{ startRow, endRow, rowspan }, ...]

  // 1.1 找到name1对应的列（兼容普通列/列组子列）
  let name1Col = allColumns.value.find((col) => !col.children && col.field === name1Field);
  if (!name1Col) {
    allColumns.value.forEach((groupCol) => {
      if (groupCol.children) {
        const subCol = groupCol.children.find((sc) => sc.field === name1Field);
        if (subCol) name1Col = subCol;
      }
    });
  }

  // 1.2 计算name1的合并块（核心：按name1的值分组）
  if (name1Col && fullData.length) {
    let startRow = 0; // 合并块起始行
    for (let i = 1; i < fullData.length; i++) {
      const currentRow = fullData[i];
      const startRowData = fullData[startRow];

      // 当当前行name1与起始行不同，或到最后一行时，生成一个合并块
      if (startRowData[name1Field] !== currentRow[name1Field] || i === fullData.length - 1) {
        const endRow = i === fullData.length - 1 && startRowData[name1Field] === currentRow[name1Field] ? i : i - 1; // 处理最后一行与起始行相同的情况
        const rowspan = endRow - startRow + 1;

        if (rowspan > 1) {
          // 只记录需要合并的块（ rowspan > 1 ）
          name1MergeInfo.push({ startRow, endRow, rowspan });
        }
        startRow = i; // 更新下一个合并块的起始行
      }
    }
  }

  // -------------------------- 关键步骤2：按字段类型生成合并规则 --------------------------
  mergeFields.forEach((field) => {
    // 2.1 找到当前字段对应的列（兼容普通列/列组子列）
    let targetCol = null;
    targetCol = allColumns.value.find((col) => !col.children && col.field === field);
    if (!targetCol) {
      allColumns.value.forEach((groupCol) => {
        if (groupCol.children) {
          const subCol = groupCol.children.find((sc) => sc.field === field);
          if (subCol) targetCol = subCol;
        }
      });
    }
    if (!targetCol) return; // 字段未找到对应列，跳过
    const colIndex = targetCol.colIndex; // 列的唯一索引

    // 2.2 按字段类型处理合并规则
    if (field === 'ticketCount' && name1MergeInfo.length) {
      // 👉 ticketCount：直接复用name1的合并块信息
      name1MergeInfo.forEach((info) => {
        mergeRules.push({
          row: info.startRow, // 复用name1的起始行
          col: colIndex, // ticketCount的列索引
          rowspan: info.rowspan, // 复用name1的合并行数
          colspan: 1, // 行合并固定列数为1
        });
      });
    } else if (field === name1Field) {
      // 👉 name1：使用已计算好的合并块信息
      name1MergeInfo.forEach((info) => {
        mergeRules.push({
          row: info.startRow,
          col: colIndex,
          rowspan: info.rowspan,
          colspan: 1,
        });
      });
    } else {
      // 👉 其他字段：保持原有独立计算逻辑（兼容扩展）
      let startRow = 0;
      for (let i = 1; i < fullData.length; i++) {
        const currentRow = fullData[i];
        const startRowData = fullData[startRow];

        if (startRowData[field] !== currentRow[field] || i === fullData.length - 1) {
          const endRow = i === fullData.length - 1 && startRowData[field] === currentRow[field] ? i : i - 1;
          const rowspan = endRow - startRow + 1;

          if (rowspan > 1) {
            mergeRules.push({
              row: startRow,
              col: colIndex,
              rowspan: rowspan,
              colspan: 1,
            });
          }
          startRow = i;
        }
      }
    }
  });

  mergeCells.value = mergeRules;
  return;
  // const mergeRules = [];
  // const fullData = props.dataList;
  // const mergeFields = rowspanFields.value;
  // if (!fullData.length || !mergeFields.length) {
  //   mergeCells.value = [];
  //   return;
  // }

  // // 遍历需要合并的字段
  // mergeFields.forEach((field) => {
  //   // 找到字段对应的列（普通列或列组子列）
  //   let targetCol = null;
  //   // 查找普通单列
  //   targetCol = allColumns.value.find((col) => !col.children && col.field === field);
  //   // 查找列组子列
  //   if (!targetCol) {
  //     allColumns.value.forEach((groupCol) => {
  //       if (groupCol.children) {
  //         const subCol = groupCol.children.find((sc) => sc.field === field);
  //         if (subCol) targetCol = subCol;
  //       }
  //     });
  //   }
  //   if (!targetCol) return; // 字段未找到对应列，跳过

  //   const colIndex = targetCol.colIndex; // 列索引（唯一）
  //   let startRow = 0; // 合并起始行

  //   // 遍历完整数据，计算合并行
  //   for (let i = 1; i < fullData.length; i++) {
  //     const currentRow = fullData[i];
  //     const startRowData = fullData[startRow];

  //     // 当值不同或到最后一行时，计算合并范围
  //     if (startRowData[field] !== currentRow[field] || i === fullData.length - 1) {
  //       const endRow = i === fullData.length - 1 && startRowData[field] === currentRow[field] ? i : i - 1;
  //       const rowspan = endRow - startRow + 1;

  //       if (rowspan > 1) {
  //         mergeRules.push({
  //           row: startRow, // 起始行（完整数据中的索引）
  //           col: colIndex, // 列索引（唯一）
  //           rowspan: rowspan, // 合并行数
  //           colspan: 1, // 行合并固定列数为1
  //         });
  //       }
  //       startRow = i; // 更新下一段合并的起始行
  //     }
  //   }
  // });

  // mergeCells.value = mergeRules;
};
const saveValue = ref('1'); // 保存类型
// 计算总价的方法  //数量 //单价 //总价
const calculateTotal = (row, amountName, unitPriceName, totalPriceName) => {
  saveValue.value = '';
  if (row.auditData[amountName] < 0) {
    row.auditData[amountName] = 0;
    return;
  }
  if (row.auditData[unitPriceName] < 0) {
    row.auditData[unitPriceName] = 0;
    return;
  }

  // 2. 提取 auditData 中的原始值（兼容 undefined/null/空字符串）
  const rawAmount = formatTwoDecimals(row.auditData[amountName]);
  row.auditData[amountName] = rawAmount;
  const rawUnitPrice = formatTwoDecimals(row.auditData[unitPriceName]);
  row.auditData[unitPriceName] = rawUnitPrice;
  calculateTotalPrice(row, amountName, unitPriceName, totalPriceName);
};
// 计算总价
const calculateTotalPrice = (row, amountName, unitPriceName, totalPriceName) => {
  const isAmountEmpty = row.auditData[amountName] === '' || row.auditData[amountName] === null || row.auditData[amountName] === undefined;
  const isPriceEmpty = row.auditData[unitPriceName] === '' || row.auditData[unitPriceName] === null || row.auditData[unitPriceName] === undefined;

  if (isAmountEmpty && isPriceEmpty) {
    // 两者都为空时，总价设为空
    row.auditData[totalPriceName] = '';
  } else {
    // 至少有一个有值时，正常计算（空值按0处理） //如果是按总额计量，数量默认1去✖️单价
    const amount = Number(row.auditData[amountName]);
    const unitPrice = Number(row.auditData[unitPriceName]) || 0;
    row.auditData[totalPriceName] = (amount * unitPrice).toFixed(2);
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
// 4. 监听数据变化，重新计算合并规则
watch(
  () => props.dataList,
  () => {
    calculateMergeCells(); // 数据更新时重新计算
  },
  { immediate: true, deep: true } // 初始加载+深度监听
);
// 销毁定时器
onBeforeUnmount(() => {
  if (timer.value) {
    clearInterval(timer.value);
  }
});
defineExpose({
  dataList,
  saveValue,
});
</script>

<style lang="scss" scoped>
// 审核的数据列颜色
:deep(.reviewClass .el-input__wrapper input) {
  color: #e6a23c !important;
}
// :deep(.vxe-cell) {
//   text-align: center !important;
// }
</style>
