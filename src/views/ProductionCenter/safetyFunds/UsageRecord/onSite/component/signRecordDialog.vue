<template>
  <DrawerDialog :before-close="handleClose" v-model="drawerVisible" header-class="personnelheader" :show-close="false">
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

      <div class="flex">
        <div class="flex items-center mr-6">
          <!-- 调用保存接口时候 改变状态 -->
          <p class="flex items-center" v-if="saveStatus == '1'">
            <el-icon color="#67c23a"><SuccessFilled /></el-icon> <span class="pl-1">保存成功</span>
          </p>
          <p v-if="saveStatus == '0'">保存中...</p>
        </div>
        <el-button
          :disabled="loading || tableData.length == 0"
          type="primary"
          @click="handleSave"
          v-if="saveStatus == '' && dialogType == 'addOrUpdate'"
          >保存</el-button
        >
        <el-button :disabled="loading || tableData.length == 0" type="primary" @click="handleAuditResult" plain v-if="dialogType == 'review'"
          >提交审核结果</el-button
        >
      </div>
    </template>
    <div class="h-[100%] w-full" v-loading="loading">
      <div class="flex items-center justify-between pb-2" v-if="dialogType == 'addOrUpdate'">
        <div class="flex">
          <el-button class="mr-4" :disabled="loading" type="primary" plain @click="handleAddRow">新增一行</el-button>
          <el-button class="mr-4" :disabled="loading" type="danger" plain @click="handleDeleteRow">批量删除</el-button>
        </div>
      </div>

      <el-table :data="tableData">
        <el-table-column width="80" align="center">
          <template #header>
            <div class="flex items-center justify-center">
              <el-checkbox v-model="selectAll" @change="handleSelectAll" v-if="!formDisabled" />
              <span class="ml-2">序号</span>
            </div>
          </template>
          <template #default="{ $index, row }">
            <div class="flex items-center justify-center">
              <el-checkbox v-model="row.isChecked" @change="handleRowSelect" v-if="!formDisabled" />
              <span class="ml-2">{{ $index + 1 }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="子目分类" width="200" align="center" prop="categoryId">
          <template #default="{ row }">
            <el-select
              v-if="!formDisabled"
              @change="(categoryId) => handleCategoryIdChange(categoryId, row)"
              v-model="row.categoryId"
              placeholder="请选择"
              @focus="loadCategoryOptions(row)">
              <el-option
                v-for="value in row.categoryOptions.length > 0 ? row.categoryOptions : menuitemList"
                :key="value.id"
                :label="value.name"
                :value="value.id" />
            </el-select>
            <span v-else class="ml-2">{{ row.categoryName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="子目类型" width="200" align="center" prop="parentId">
          <template #default="{ row }">
            <el-select
              v-if="!formDisabled"
              @change="(parentId) => handleParentIdChange(parentId, row)"
              v-model="row.parentId"
              placeholder="请选择"
              @focus="loadParentOptions(row)">
              <el-option
                v-for="value in row.typeOptions.length > 0 ? row.typeOptions : !row.categoryId ? [] : sourceList"
                :key="value.id"
                :label="value.name"
                :value="value.id" />
            </el-select>
            <span v-else class="ml-2">{{ row.typeName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="子目名称" width="200" align="center" prop="directoryId">
          <template #default="{ row }">
            <el-select
              v-if="!formDisabled"
              @change="(directoryId) => handleDirectoryIdChange(directoryId, row)"
              v-model="row.directoryId"
              placeholder="请选择"
              @focus="loadDirectoryOptions(row)">
              <el-option
                v-for="value in row.directoryOptions.length > 0 ? row.directoryOptions : !row.parentId ? [] : directoryList"
                :key="value.id"
                :label="value.name"
                :value="value.id" />
            </el-select>
            <span v-else class="ml-2">{{ row.directoryName }}</span>
          </template>
        </el-table-column>
        <!-- 自动带入 -->
        <el-table-column label="单位" width="80" align="center" prop="units" />
        <el-table-column label="投入日期" width="200" align="center" prop="inputTime">
          <template #default="{ row }">
            <!-- 默认当日可修改 -->
            <el-date-picker v-if="!formDisabled" v-model="row.inputTime" type="date" placeholder="请选择" style="width: 160px" />
            <span v-else class="ml-2">{{ row.inputTime }}</span>
          </template>
        </el-table-column>
        <el-table-column label="位置/用途" align="center" prop="location">
          <template #default="{ row }">
            <el-input v-if="!formDisabled" type="textarea" v-model="row.location" :rows="1" placeholder="请输入" maxlength="50" />
            <span v-else class="ml-2">{{ row.location }}</span>
          </template>
        </el-table-column>
        <el-table-column label="图片" width="80" align="center" prop="files">
          <template #default="{ row, $index }">
            <!--  仅支持上传jpg/jpeg/png，多张 -->
            <div @click="dialogVoucherVisibleFunc(row, $index)" class="w-[100%] h-[100%] text-[#3F97F8] cursor-pointer">
              {{ row.files.length || 0 }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="投入数量" width="110" align="center" prop="amount">
          <template #default="{ row }">
            <!-- 输入 仅数字 -->
            <el-input v-if="!formDisabled" type="number" v-model="row.amount" placeholder="请输入" />
            <span v-else class="ml-2">{{ row.amount }}</span>
          </template>
        </el-table-column>
      </el-table>
      <!-- 图片弹窗 -->
      <ImgDialog ref="imgDialogRef" :imgType="imgType" @dialogClosed="imgDialogClosed" />
      <!-- 提交审核 弹窗 -->
      <!-- <submitReviewDialog ref="submitReviewResultDialogRef" @parentCallBackFun="handleClose" :resultReqData="resultReqData" /> -->
      <SubmitReviewResultDialog ref="submitReviewResultDialogRef" @parentCallBackFun="handleClose" :resultReqData="resultReqData" />
    </div>
  </DrawerDialog>
</template>

<script setup>
import ImgDialog from '../../../component/imgDialog.vue';
// import submitReviewDialog from './submitReviewDialog.vue';
import SubmitReviewResultDialog from './submitReviewResultDialog.vue';
import { SuccessFilled } from '@element-plus/icons-vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { useLoading } from '@/composables/useLoading';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { siteEndorseGetDetail, siteEndorseAddOrUpdate } from '@/data/safetyFunds/onSitePage';
import { safetyExpenditureList } from '@/data/safetyFunds/measurementList';
import { ref } from 'vue';

import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { ElMessage, ElMessageBox } from 'element-plus';
const { userIdentity } = storeToRefs(useUserStore());

const { loading, wrapLoading } = useLoading();

// 当前操作行数据的下标
const currentRowIndex = ref(0);
// 图片
const imgType = ref('add');
const imgDialogRef = ref(null);
const dialogVoucherVisibleFunc = (row, index) => {
  currentRowIndex.value = index;
  imgDialogRef.value.dialogVoucherVisibleFunc(row.files || []);
};
// 图片弹窗关闭后 赋值
const imgDialogClosed = async (voucherFileList) => {
  tableData.value[currentRowIndex.value].files = voucherFileList;
};

const dialogType = ref('addOrUpdate');
const saveStatus = ref('');
const drawerVisible = ref(false);
const emit = defineEmits(['parentCallBackFun']);
const dialogHead = ref('');

// 获取子目
const menuitemList = ref([]);
const menuitemId = ref('');
const safetyExpenditureListFunc = async () => {
  const res = await safetyExpenditureList({
    parentId: '-1',
    projectId: userIdentity.value.projectId,
    type: true, // true就表示查询开启的
  });
  menuitemList.value = res.data;
  if (res.data && res.data.length > 0) {
    menuitemId.value = menuitemList.value[0].id;
    await queryByDirectoryFunc();
  }
};
// 根据子目分类查子目的项 TODO 后续考虑换成一个接口返回所有数据
const sourceList = ref([]);
const queryByDirectoryFunc = async () => {
  // 实际和 safetyExpenditureListFunc 调用同一接口
  const res = await safetyExpenditureList({
    parentId: menuitemId.value,
    projectId: userIdentity.value.projectId,
    type: true, // true就表示查询开启的
  });
  sourceList.value = res.data;
  // toColTreeData(res.data);
};

const directoryList = ref([]);

// 懒加载子目分类选项
const loadCategoryOptions = async () => {
  if (menuitemList.value.length === 0) {
    await safetyExpenditureListFunc();
  }
};

// 懒加载子目类型选项
const loadParentOptions = async (row) => {
  if (sourceList.value.length === 0 && row.categoryId) {
    menuitemId.value = row.categoryId;
    await queryByDirectoryFunc();
  }
};

// 懒加载子目名称选项
const loadDirectoryOptions = async (row) => {
  if (directoryList.value.length === 0 && row.parentId) {
    const parentItem = sourceList.value.find((item) => item.id === row.parentId);
    if (parentItem && parentItem.children) {
      directoryList.value = parentItem.children;
    }
  }
};

// 为每行数据加载对应的下拉选项
const loadRowOptions = async () => {
  // 如果是禁用状态（详情查看模式），不需要加载选项
  if (formDisabled.value) {
    return;
  }

  for (const row of tableData.value) {
    // 加载子目分类选项（所有行都使用相同的分类选项）
    if (menuitemList.value.length > 0) {
      row.categoryOptions = [...menuitemList.value];
    }

    // 如果有categoryId，加载对应的子目类型选项
    if (row.categoryId) {
      menuitemId.value = row.categoryId;
      await queryByDirectoryFunc();
      row.typeOptions = [...sourceList.value];
    }

    // 如果有parentId，加载对应的子目名称选项
    if (row.parentId) {
      const parentItem = sourceList.value.find((item) => item.id === row.parentId);
      if (parentItem && parentItem.children) {
        row.directoryOptions = [...parentItem.children];
      }
    }
  }
};

// 子目分类 选择
const handleCategoryIdChange = async (categoryId, row) => {
  // 同步数据
  menuitemId.value = categoryId;

  // 只有在非禁用状态下才需要查询数据和重置选项
  if (!formDisabled.value) {
    await queryByDirectoryFunc();

    // 重置该行的相关数据
    row.parentId = '';
    row.directoryId = '';
    row.units = '';
    row.typeName = '';
    row.directoryName = '';

    // 重置该行的选项列表
    row.typeOptions = [...sourceList.value];
    row.directoryOptions = [];

    // 重置全局数据
    directoryList.value = [];
  }
};
// 子目类型 选择
const handleParentIdChange = (parentId, row) => {
  // 同步数据
  const parentItem = sourceList.value.find((item) => item.id === parentId);
  if (parentItem) {
    row.typeName = parentItem.name;

    // 只有在非禁用状态下才需要更新选项列表
    if (!formDisabled.value) {
      directoryList.value = parentItem.children || [];
      // 更新该行的子目名称选项
      row.directoryOptions = [...(parentItem.children || [])];
    }
  }

  // 只有在非禁用状态下才需要重置相关数据
  if (!formDisabled.value) {
    row.directoryId = '';
    row.units = '';
    row.directoryName = '';
  }
};
// 子目名称 选择
const handleDirectoryIdChange = (directoryId, row) => {
  // 同步数据
  const directoryItem = directoryList.value.find((item) => item.id === directoryId);
  if (directoryItem) {
    row.directoryName = directoryItem.name;

    // 只有在非禁用状态下才需要更新单位
    if (!formDisabled.value) {
      row.units = directoryItem.units;
    }
  }
};

// 全选处理
const handleSelectAll = (checked) => {
  tableData.value.forEach((row) => {
    row.isChecked = checked;
  });
};
// 单行选择处理
const handleRowSelect = () => {
  // 检查是否所有行都被选中
  const allChecked = tableData.value.every((row) => row.isChecked);
  const noneChecked = tableData.value.every((row) => !row.isChecked);

  if (allChecked) {
    selectAll.value = true;
  } else if (noneChecked) {
    selectAll.value = false;
  } else {
    selectAll.value = false; // 部分选中时，全选框为未选中状态
  }
};

// 新增一行
const handleAddRow = () => {
  tableData.value.push({ ...rowTemplateData.value, isChecked: false });
};
// 批量删除
const handleDeleteRow = () => {
  tableData.value = tableData.value.filter((row) => !row.isChecked);
};

const resultReqData = ref({});
const submitReviewResultDialogRef = ref(null);
// 提交审核结果
const handleAuditResult = () => {
  resultReqData.value = {
    businessId: dialogTypeId.value, // 签认记录id
    stepId: tableData.value[0].stepId, // 审批步骤Id 接口在条数据中返回
    type: 'ENDORSE', // 类型 - 签认记录
    details: tableData.value.map((item) => {
      return {
        parentId: item.parentId,
        directoryId: item.directoryId,
        amount: item.amount,
      };
    }), // 审核详情 - 仅传以上三个字段
    auditUserId: userIdentity.value.id, // 当前用户的id
    auditUserName: userIdentity.value.name, // 当前用户的name
    pass: null, // 审核结构 通过-true 不通过-false
  };
  submitReviewResultDialogRef.value.dialogOpen();
};

// 保存
const handleSave = async (done) => {
  const params = tableData.value.map((item) => {
    return {
      fileIds: item.files.map((file) => file.id), // 文件ids
      endorseId: dialogTypeId.value, // 签认id
      categoryId: item.categoryId, // 分类id
      parentId: item.parentId, // 父id
      directoryId: item.directoryId, // 子目id
      inputTime: new Date(item.inputTime).getTime(), // 投入日期
      location: item.location, // 位置
      purpose: null, // 用途
      recordNo: null, // 关联图片
      amount: item.amount, // 投入数量
      id: item.id, // 主键id
      projectId: userIdentity.value.projectId, // 项目id
      orgId: userIdentity.value.orgId, // 机构/标段id
    };
  });
  const res = await siteEndorseAddOrUpdate(params);

  if (res.code === 200) {
    saveStatus.value = '1';
    // 3秒清除
    setTimeout(() => {
      saveStatus.value = '';
    }, 1000);
    ElMessage.success(res.msg);
    executeClose(done);
  } else {
    ElMessage.error(res.msg);
  }
};

// 行数据模版
const rowTemplateData = ref({
  categoryId: '', // 子目分类
  parentId: '', // 子目类型
  directoryId: '', // 子目名称
  units: '', // 单位
  inputTime: new Date().getTime(), // 投入日期
  location: '', // 位置/用途
  files: [], // 图片
  amount: '', // 投入数量

  id: null,
  categoryName: '', // 子目分类名称
  typeName: '', // 子目类型名称
  directoryName: '', // 子目名称
  isChecked: false, // 是否选中
  // 为每行添加独立的选项列表
  categoryOptions: [],
  typeOptions: [],
  directoryOptions: [],
});
// 表格数据
const tableData = ref([]);
// 全选状态
const selectAll = ref(false);
// 查询现场签认详情
const siteEndorseGetDetailFunc = async () => {
  const res = await siteEndorseGetDetail({
    id: dialogTypeId.value,
    identityId: userIdentity.value.id,
  });

  // 处理详情数据，确保有对应的名称字段
  tableData.value = res.data.map((item) => {
    return {
      ...rowTemplateData.value,
      ...item,
      isChecked: false, // 添加选中状态
      // 确保有名称字段用于显示
      categoryName: item.categoryName || '',
      typeName: item.typeName || '',
      directoryName: item.directoryName || '',
      // 确保files字段始终是数组
      files: item.files || [],
      // 为每行添加独立的选项列表
      categoryOptions: [],
      typeOptions: [],
      directoryOptions: [],
    };
  });

  // 只有在非禁用状态下才需要为每行数据加载对应的下拉选项
  if (!formDisabled.value) {
    for (let i = 0; i < tableData.value.length; i++) {
      const row = tableData.value[i];

      // 为所有行设置分类选项（所有行都使用相同的分类选项）
      if (menuitemList.value.length > 0) {
        row.categoryOptions = [...menuitemList.value];
      }

      // 加载子目类型选项
      if (row.categoryId) {
        // 临时保存当前的menuitemId
        const originalMenuitemId = menuitemId.value;
        menuitemId.value = row.categoryId;
        await queryByDirectoryFunc();
        row.typeOptions = [...sourceList.value];
        // 恢复原来的menuitemId
        menuitemId.value = originalMenuitemId;
      }

      // 加载子目名称选项
      if (row.parentId) {
        const parentItem = sourceList.value.find((item) => item.id === row.parentId);
        if (parentItem && parentItem.children) {
          row.directoryOptions = [...parentItem.children];
        }
      }
    }
  }

  if (res.data && res.data.length == 0) {
    tableData.value = [];
    if (dialogType.value === 'review') {
      dialogHead.value = '签认记录审核';
    } else if (dialogType.value === 'details') {
      dialogHead.value = '签认记录详情';
    } else {
      dialogHead.value = '新增签认记录';
      tableData.value = [
        {
          ...rowTemplateData.value,
          isChecked: false, // 添加选中状态
        },
      ];
    }
  } else {
    // 如果是编辑模式，需要为每行数据加载对应的下拉选项
    if (dialogType.value !== 'details' && tableData.value.length > 0) {
      dialogHead.value = dialogType.value === 'review' ? '签认记录审核' : '编辑签认记录';
      await loadRowOptions();
    }
  }
};

// 打开弹窗
const dialogTypeId = ref('');
const formDisabled = ref(false);
const handleDrawerVisible = async (type, id) => {
  console.log('handleDrawerVisible selectAll ===>', selectAll.value);

  dialogType.value = type;
  dialogHead.value = type == 'details' ? '签认记录详情' : '签认记录';
  formDisabled.value = type !== 'addOrUpdate';
  imgType.value = type !== 'addOrUpdate' ? 'detail' : 'add';
  dialogTypeId.value = id;
  drawerVisible.value = true;
  await wrapLoading(async () => {
    // 查询子目
    await safetyExpenditureListFunc();
    // 查询现场签认详情
    await siteEndorseGetDetailFunc();
  });
};

// 真正执行关闭操作
const executeClose = (done) => {
  selectAll.value = false;
  tableData.value = [];
  drawerVisible.value = false;
  menuitemList.value = [];
  menuitemId.value = '';
  // if (!deptFormRef.value) return;
  // deptFormRef.value.resetFields();
  // 刷新列表
  emit('parentCallBackFun');
  if (typeof done === 'function') {
    done();
  }
};

// 关闭弹窗
const handleClose = (done) => {
  if (dialogType.value === 'addOrUpdate') {
    ElMessageBox.confirm('当前内容未保存，是否保存后退出', '提示', {
      confirmButtonText: '是',
      cancelButtonText: '否',
      type: 'warning',
      distinguishCancelAndClose: true,
    })
      .then(async () => {
        if (tableData.value.length === 0) {
          ElMessage.warning('没有可保存的数据');
          return;
        }
        await handleSave(done);
      })
      .catch((action) => {
        if (action === 'cancel') {
          executeClose(done);
        }
      });
  } else {
    executeClose(done);
  }
};

defineExpose({
  handleDrawerVisible,
});
</script>

<style lang="scss" scoped></style>
