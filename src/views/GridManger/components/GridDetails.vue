<script setup>
import { ref } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { queryDetail } from '@/data/gridManger/gridManger.js';

import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();

const visible = ref(false);

const detailData = ref({});

const flatData = ref([]);

const open = (row) => {
  visible.value = true;
  getDetail(row.id);
};

const handleClose = () => {
  visible.value = false;
};

const getDetail = (id) => {
  wrapLoading(async () => {
    const { data, code } = await queryDetail(id);
    if (code === 200) {
      Object.assign(detailData.value, data);
      const tree = data.riskUnitTree || [];
      flatData.value = [];
      flatData.value = treeToArray(tree);
    } else {
      ElMessage.error('获取失败');
    }
  });
};

function treeToArray(treeNodes) {
  const result = [];
  // 强制补全至3层（type0→type1→type2）
  const targetLevel = 3;

  // 生成指定type的占位节点
  const createPlaceholder = (parent, type) => {
    return {
      ...parent,
      id: `${parent.id}_placeholder_type${type}`,
      type: type, // 明确设置type为1或2
      name: '-',
      parentId: parent.parentId,
      childrenList: [],
    };
  };

  // 补全空节点的层级至3层（严格匹配type：0→1→2）
  const completeTo3Levels = (node, currentLevel) => {
    const level = currentLevel + 1;
    // 若当前节点无子节点且未达到3层，则补全
    if ((!node.childrenList || node.childrenList.length === 0) && level < targetLevel) {
      // 确定下一层的type（0→1，1→2）
      const nextType = node.type + 1;
      if (nextType <= 2) {
        const placeholder = createPlaceholder(node, nextType);
        node.childrenList = [placeholder];
        // 递归补全下一层
        completeTo3Levels(placeholder, level);
      }
    } else if (node.childrenList && node.childrenList.length > 0) {
      // 已有子节点则继续递归
      node.childrenList.forEach((child) => completeTo3Levels(child, level));
    }
  };

  // 处理原始数据：为所有type=0节点补全至3层
  const processedNodes = treeNodes.map((node) => {
    const copy = JSON.parse(JSON.stringify(node)); // 深拷贝
    if (copy.type === 0) {
      completeTo3Levels(copy, 0); // 从根节点（type=0）开始补全至3层
    }
    return copy;
  });

  // 遍历生成扁平数据，按type映射列
  const traverse = (node) => {
    const newNode = {
      ...node,
      unitName: node.type === 0 ? node.name : '-',
      partName: node.type === 1 ? node.name : '-',
      itemName: node.type === 2 ? node.name : '-',
    };
    delete newNode.childrenList;
    result.push(newNode);

    if (node.childrenList && node.childrenList.length > 0) {
      node.childrenList.forEach(traverse);
    }
  };

  processedNodes.forEach(traverse);

  return result;
}

// 处理单元格合并逻辑
const handleSpanMethod = ({ row, rowIndex, columnIndex }) => {
  const data = flatData.value;
  if (!data.length) return { rowspan: 1, colspan: 1 };

  const currentCode = row.code;
  const currentType = row.type;

  // 单位工程列（type=0）：合并所有子节点
  if (columnIndex === 0) {
    if (currentType === 0) {
      let rowspan = 1;
      for (let i = rowIndex + 1; i < data.length; i++) {
        // 子节点的code以当前code开头（包含多级子节点）
        if (data[i].code.startsWith(currentCode)) {
          rowspan++;
        } else {
          break;
        }
      }
      return { rowspan, colspan: 1 };
    } else {
      return { rowspan: 0, colspan: 0 };
    }
  }

  // 分部工程列（type=1）：合并其下属type=2节点
  if (columnIndex === 1) {
    if (currentType === 1) {
      let rowspan = 1;
      for (let i = rowIndex + 1; i < data.length; i++) {
        if (data[i].code.startsWith(currentCode)) {
          rowspan++;
        } else {
          break;
        }
      }
      return { rowspan, colspan: 1 };
    } else {
      return { rowspan: 0, colspan: 0 };
    }
  }

  // 分项工程列（type=2）：不合并
  if (columnIndex === 2) {
    return currentType === 2 ? { rowspan: 1, colspan: 1 } : { rowspan: 0, colspan: 0 };
  }

  return { rowspan: 1, colspan: 1 };
};

defineExpose({ open });
</script>

<template>
  <DefaultDialog destroy-on-close :lock-scroll="false" :title="'详情'" v-model="visible" :before-close="handleClose" width="50%" class="h-3/5">
    <el-scrollbar>
      <div v-loading="loading">
        <div>
          <el-row>
            <el-col :span="12">
              <el-text truncated> 网格名称：{{ detailData.gridName ? detailData.gridName : '-' }} </el-text>
            </el-col>
            <el-col :span="12">排序：{{ detailData.num }}</el-col>
          </el-row>
          <el-row>
            <el-col class="pb-3" :span="24">备注：{{ detailData.remark ? detailData.remark : '-' }}</el-col>
          </el-row>
        </div>
        <el-row>
          <el-col :span="24">
            <p class="pb-2">关联单元划分</p>
            <el-table class="gridDetails-table" :data="flatData" :span-method="handleSpanMethod" border>
              <el-table-column prop="unitName" label="单位工程" min-width="180" show-overflow-tooltip />
              <el-table-column prop="partName" label="分部工程" min-width="180" show-overflow-tooltip />
              <el-table-column prop="itemName" label="分项工程" min-width="180" show-overflow-tooltip />
            </el-table>
          </el-col>
        </el-row>
      </div>
    </el-scrollbar>
  </DefaultDialog>
</template>

<style scoped>
.detail-content {
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 10px;
}

/* 表格内容居中 */
:deep(.el-table__cell) {
  text-align: center !important;
}

::v-deep(.el-table tbody tr:hover > td) {
  background-color: transparent !important;
}

:deep(.el-table__inner-wrapper)::before {
  border: solid 1px !important;
  color: var(--el-table-border-color);
}
</style>
