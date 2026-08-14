<template>
  <div class="w-full flex flex-col h-full">
    <div class="h-60px w-full flex items-center justify-between">
      <div class="h-30px w-[40%] carousel-box">
        <div class="scrolling-text">
          <span>{{ workPlanContent }}</span>
        </div>
      </div>
      <div class="flex items-center justify-center gap-x-2">
        <div class="mr-2">
          <el-checkbox-group v-model="status" @change="goStatusChange">
            <el-checkbox label="开工" value="1" />
            <el-checkbox label="未开工" value="0" />
            <el-checkbox label="施工" value="2" />
            <el-checkbox label="停工" value="3" />
            <el-checkbox label="完工" value="4" />
          </el-checkbox-group>
        </div>
        <div class="flex items-center justify-center gap-x-2">
          <el-button type="primary" plain @click="weeksFunc(-1)">上一周</el-button>
          <div>第{{ weekNumber }}周</div>
          <el-button type="primary" plain @click="weeksFunc(1)">下一周</el-button>
        </div>
      </div>
    </div>
    <div class="w-full h-full flex overflow-hidden flex-1">
      <div class="h-full">
        <div class="flex flex-col w-[260px] h-full">
          <el-aside
            style="background-color: rgba(247, 247, 247, 1); padding: 0 13px"
            class="flex items-center justify-center flex-col rounded-[12px] h-full w-full w-[260px]">
            <div class="mt-2">单位工程</div>
            <el-scrollbar max-height="100%" class="w-full pt-2" v-loading="addLoading">
              <template v-if="engineeringRecordList?.length > 0">
                <div
                  class="text-sm mb-2 bg-[#fafbfb] rounded-md p-2 cursor-pointer"
                  v-for="row in engineeringRecordList"
                  :key="row.id"
                  @click="handleItemClick(row)"
                  :class="{ 'active-card': selectedId === row.id }">
                  <div class="'flex flex-col justify-between gap-y-1'">
                    <div class="flex justify-between items-center mb-1">
                      <el-tooltip effect="dark" :content="`${row.name}`" placement="top-start">
                        <el-text class="name-truncate">
                          {{ row.name }}
                        </el-text>
                      </el-tooltip>
                    </div>
                  </div>
                </div>
              </template>
              <template v-else>
                <div class="w-[212px]">
                  <el-empty class="w-full" :image-size="120" description="暂无数据" />
                </div>
              </template>
            </el-scrollbar>
          </el-aside>
        </div>
      </div>
      <div class="w-full h-full ml-4 flex-1" v-loading="tableLoading">
        <!-- height="calc(95.4%)"  -->
        <el-table
          style="min-height: 96%; height: 100%"
          :data="tableData"
          border
          :span-method="handleSpanMethod"
          class="w-full"
          v-if="tableData?.length > 0">
          <!-- 固定列：单位工程、分部工程、分项工程 -->
          <el-table-column prop="branchProject" label="分部工程" width="140" align="center">
            <template #default="scope">
              <div>
                {{ scope.row.branchProject }}
              </div>
              <!-- v-permission="'constructionPlan:switch'" -->
              <!-- constructionPlanSwith -->
              <div>
                <!-- 判断是否有权限 -->
                <el-switch
                  :disabled="!constructionPlanSwith"
                  @change="changeUnitWorkStatusFunc(scope.row, 'branch')"
                  active-value="1"
                  inactive-value="0"
                  v-model="scope.row.branchWorkStatus"
                  inline-prompt
                  inactive-text="开工" />
              </div>
              <div v-if="scope.row.branchWorkStatus == '1'" class="text-[12px] text-[#909090]">{{ scope.row.branchOpenDate }}开工</div>
            </template>
          </el-table-column>
          <el-table-column prop="itemProject" label="分项工程" width="140" align="center">
            <template #default="scope">
              <div>
                {{ scope.row.itemProject }}
              </div>
              <div>
                <el-switch
                  :disabled="!constructionPlanSwith"
                  @change="changeUnitWorkStatusFunc(scope.row, 'item')"
                  active-value="1"
                  inactive-value="0"
                  v-model="scope.row.itemWorkStatus"
                  inline-prompt
                  inactive-text="开工" />
              </div>
              <div v-if="scope.row.itemWorkStatus == '1'" class="text-[12px] text-[#909090]">{{ scope.row.itemOpenDate }}开工</div>
            </template>
          </el-table-column>

          <!-- 动态日期列 -->
          <el-table-column align="center" v-for="col in dynamicColumns" :key="col" :label="col">
            <template #header>
              <div class="flex flex-col items-center text-sm gap-1">
                <span>{{ col }}</span>
                <span v-if="getWeatherCondition(col)" class="text-[12px] text-gray-500">
                  {{ getWeatherCondition(col) }}
                </span>
              </div>
            </template>
            <template #default="scope">
              <div>
                <!-- v-if="scope.row[`date_${scope.row._dateKeyMap[col]}`].id" -->
                <div v-if="scope.row[`date_${scope.row._dateKeyMap[col]}`].content" class="cursor-pointer text-multi-ellipsis-4 h-[80px] w-full">
                  <!-- :visible="true" -->
                  <el-tooltip :show-arrow="false" popper-class="target-content" append-to-bod class="box-item" effect="dark" placement="right">
                    <template #content>
                      <div class="w-[320px] min-h-[200px] target-content !text-[14px]">
                        <div class="flex justify-between items-center w-full h-full">
                          <span class="mb-2 w-full h-full"> {{ scope.row[`date_${scope.row._dateKeyMap[col]}`].gridName }}</span>
                          <!-- 删除 -->
                          <span v-permission="'constructionPlan:delete'"
                            ><el-icon color="red" size="16" @click="handleDelete(scope.row[`date_${scope.row._dateKeyMap[col]}`])"><Delete /></el-icon
                          ></span>
                        </div>
                        <el-scrollbar height="300px">
                          <div>
                            {{ scope.row[`date_${scope.row._dateKeyMap[col]}`].content }}
                          </div>
                        </el-scrollbar>
                      </div>
                    </template>
                    <div @click="handleAddClick(scope.row, scope.row[`date_${scope.row._dateKeyMap[col]}`], `${scope.row._dateKeyMap[col]}`, 'edit')">
                      {{ scope.row[`date_${scope.row._dateKeyMap[col]}`].content }}
                    </div>
                  </el-tooltip>
                </div>

                <div v-else class="w-full h-[105px] flex flex-col justify-center">
                  <div>
                    <span>
                      <el-radio
                        v-if="!switchAddEditorDisabled"
                        :disabled="!switchAddEditorDisabled"
                        class="stop-radio"
                        key="radio-stop-3"
                        v-model="scope.row[`date_${scope.row._dateKeyMap[col]}`].planStatus"
                        :value="'1'"
                        >停工</el-radio
                      >
                      <el-radio
                        v-else
                        class="stop-radio"
                        key="radio-stop-31"
                        v-model="scope.row[`date_${scope.row._dateKeyMap[col]}`].planStatus"
                        :value="'1'"
                        @click.stop="
                          handleRadioToggle(scope.row, scope.row[`date_${scope.row._dateKeyMap[col]}`], `${scope.row._dateKeyMap[col]}`, 1)
                        "
                        >停工</el-radio
                      >
                      <el-radio
                        v-if="!switchAddEditorDisabled"
                        :disabled="!switchAddEditorDisabled"
                        class="done-radio1"
                        v-model="scope.row[`date_${scope.row._dateKeyMap[col]}`].planStatus"
                        :value="'2'"
                        >完工</el-radio
                      >
                      <span
                        v-else
                        @click.stop.prevent="
                          handleRadioToggle(scope.row, scope.row[`date_${scope.row._dateKeyMap[col]}`], `${scope.row._dateKeyMap[col]}`, 2)
                        ">
                        <el-radio class="done-radio" v-model="scope.row[`date_${scope.row._dateKeyMap[col]}`].planStatus" :value="'2'">完工</el-radio>
                      </span>
                    </span>
                  </div>
                  <div>
                    <!-- v-permission="'constructionPlan:switchAddEditor'" -->
                    <!-- && scope.row.itemWorkStatus == '1' 是开 判断分项是否开工 -->
                    <!--  `${scope.row._dateKeyMap[col]}` 和当前时间做比较如果是当天以及以后的时间都可以新增 -->
                    <el-button
                      :disabled="!switchAddEditorDisabled"
                      v-if="
                        scope.row[`date_${scope.row._dateKeyMap[col]}`].planStatus == '0' &&
                        `${scope.row._dateKeyMap[col]}` >= dayjs().format('YYYY-MM-DD') &&
                        scope.row.itemWorkStatus == '1'
                      "
                      type="primary"
                      link
                      @click="handleAddClick(scope.row, scope.row[`date_${scope.row._dateKeyMap[col]}`], `${scope.row._dateKeyMap[col]}`, 'add')"
                      >新增</el-button
                    >
                    <!-- 新增和完工显示这个按钮 -->
                    <el-button v-else type="primary" link disabled>新增</el-button>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <div v-else>
          <el-empty description="暂无数据" />
        </div>
      </div>
    </div>
    <!-- 新增or编辑计划弹窗 -->
    <DefaultDialog :title="titleMap[dialogType]" destroy-on-close :show-close="true" v-model="dialogVisible" @close="closeDialog" width="600px">
      <div class="h-300px w-full flex justify-center">
        <el-form class="w-94%" label-position="top" ref="fillinFormRef" :model="formInfo">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="施工网格">
                <template #label>
                  <div>施工网格 <span class="text-[12px] text-[#909090]">自动获取所关联的网格区域</span></div>
                </template>
                <el-input v-model="formInfo.gridName" disabled placeholder="自动获取" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="施工内容" prop="content" :rules="[{ required: true, message: '请输入施工内容', trigger: 'blur' }]">
                <el-input
                  class="no-resize-textarea"
                  type="textarea"
                  :autosize="{ minRows: 8, maxRows: 8 }"
                  v-model="formInfo.content"
                  placeholder="请输入计划施工内容"
                  maxlength="10000" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <div class="flex justify-center items-center gap-4 px-6 py-4">
        <el-button @click="closeDialog">取 消</el-button>
        <el-button type="primary" @click="submitForm">保存</el-button>
      </div>
    </DefaultDialog>
  </div>
</template>
<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import {
  getParentUnitList,
  getQueryUnitWork,
  editriskUnitWorkPlan,
  addriskUnitWorkPlan,
  delriskUnitWorkPlan,
  getAssociatedGrid,
  changeUnitWorkStatus,
  queryInInfo,
  queryOrgWeather,
} from '@/data/constructionPlan/constructionPlanPage';
import { Delete } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { ref, computed, onMounted, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { usePermissionStore } from '@/store/permissionStore';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const { sectionId } = storeToRefs(useSectionStore());
const permissionStore = usePermissionStore();
const { permissions } = storeToRefs(permissionStore);
const addLoading = ref(false);
const tableLoading = ref(false);
const selectedId = ref(null);
const status = ref([]);
const weekOffset = ref(0);
const dialogVisible = ref(false);
const dialogType = ref('add');
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
const DEFAULT_WORK_PLAN_CONTENT = '今日在场设备 0，在场人员 0，在场施工队伍 0';
const workPlanContent = ref(DEFAULT_WORK_PLAN_CONTENT);
const weatherMap = ref({}); // 存储日期 -> 天气

// 响应式存储当前时间（每秒更新）
const weekNumber = computed(() => dayjs().week());
function handleItemClick(item) {
  selectedId.value = item.id;
  getQueryUnitWorkFunc();
}
// 分部，分项的开工和完成
const changeUnitWorkStatusFunc = (row, workStatusType) => {
  let workParameter = {};
  //未开工
  if (row.branchWorkStatus == '0') {
    workParameter = {
      unitId: workStatusType === 'branch' ? row.branchId : row.itemId,
      workStatus: workStatusType === 'branch' ? row.branchWorkStatus : row.itemWorkStatus,
      closeDate: dayjs().format('YYYY-MM-DD'),
    };
  } else {
    // 开工
    workParameter = {
      unitId: workStatusType === 'branch' ? row.branchId : row.itemId,
      workStatus: workStatusType === 'branch' ? row.branchWorkStatus : row.itemWorkStatus,
      openDate: dayjs().format('YYYY-MM-DD'),
    };
  }

  // return;
  changeUnitWorkStatus({
    ...workParameter,
  })
    .then((res) => {
      if (res.code === 200) {
        ElMessage.success('操作成功');
      }
    })
    .finally(() => {
      // 操作完成后，重置单选框状态
      getQueryUnitWorkFunc();
    });
};
const handleRadioToggleFunc = (itemRow, row, dateKey, value) => {
  let formInfoPlanStatus = {};
  tableLoading.value = true;
  if (row.id) {
    // 编辑
    formInfoPlanStatus.id = row.id;
    formInfoPlanStatus.planStatus = row.planStatus == value ? '0' : value;
    formInfoPlanStatus.planDate = dateKey;
    formInfoPlanStatus.unitItemId = itemRow.itemId;
    formInfoPlanStatus.unitBranchId = itemRow.branchId;
    editriskUnitWorkPlan(formInfoPlanStatus)
      .then((res) => {
        ElMessage.success(res.msg);
        // getQueryUnitWorkFunc();
        closeDialog();
      })
      .finally(() => {
        // 操作完成后，重置单选框状态
        getQueryUnitWorkFunc();
        tableLoading.value = false;
      });
  } else {
    // 新增
    formInfoPlanStatus.id = row.id;
    formInfoPlanStatus.planStatus = row.planStatus == value ? '0' : value;
    formInfoPlanStatus.planDate = dateKey;
    formInfoPlanStatus.unitItemId = itemRow.itemId;
    formInfoPlanStatus.unitBranchId = itemRow.branchId;
    addriskUnitWorkPlan(formInfoPlanStatus)
      .then((res) => {
        ElMessage.success(res.msg);
        // getQueryUnitWorkFunc();
        closeDialog();
      })
      .finally(() => {
        // 操作完成后，重置单选框状态
        getQueryUnitWorkFunc();
        tableLoading.value = false;
      });
  }
};
// 核心：单选框切换逻辑（支持选中/取消）
const handleRadioToggle = (itemRow, row, dateKey, value) => {
  if (value == 2) {
    ElMessageBox.confirm('是否确认当前分项工程已完工，确认后将无法后续将无法新增施工计划？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        // 确认后执行的操作
        handleRadioToggleFunc(itemRow, row, dateKey, value);
      })
      .catch(() => {
        // 重置单选框状态
        // getQueryUnitWorkFunc();
        // 用户取消时，不做任何操作
      });
  } else {
    handleRadioToggleFunc(itemRow, row, dateKey, value);
  }
};
// 删除计划
const handleDelete = (item) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    delriskUnitWorkPlan({ id: item.id }).then((res) => {
      getQueryUnitWorkFunc();
      ElMessage.success(res.msg);
    });
  });
};
// 新增or编辑计划弹窗点击新增按钮时触发
const handleAddClick = (row, dateKey, dateKeyStr, dialogTypeParameter) => {
  dialogType.value = dialogTypeParameter;
  // add时候需要分部id和分项id和日期
  formInfo.value.unitBranchId = row.branchId; //分部id
  formInfo.value.unitItemId = row.itemId; //分项id
  formInfo.value.planDate = dateKeyStr; //日期
  if (dialogTypeParameter === 'add') {
    formInfo.value.id = null;
  } else {
    // 判断有无权限 'constructionPlan:switchAddEditor'
    // 无权限时，弹窗提示
    if (permissions.value.indexOf('constructionPlan:switchAddEditor') === -1) {
      // ElMessage.warning('您无权限操作');
      return;
    }
    formInfo.value.id = dateKey.id; //计划id
    formInfo.value.content = dateKey.content; //施工内容
  }

  // 调用接口获取关联的网格
  getAssociatedGrid({ unitId: formInfo.value.unitItemId }).then((res) => {
    if (res.code === 200) {
      formInfo.value.gridName = res.data;
    }
  });

  dialogVisible.value = true;
};
const fillinFormRef = ref(null);
const formInfo = ref({});
const closeDialog = () => {
  formInfo.value = {};
  dialogVisible.value = false;
};

const constructionPlanSwith = computed(() => permissions.value.includes('constructionPlan:switch'));
const switchAddEditorDisabled = computed(() => permissions.value.includes('constructionPlan:switchAddEditor'));
// 新增or编辑计划弹窗点击保存按钮时触发
const submitForm = async () => {
  if (!fillinFormRef.value) return;
  await fillinFormRef.value.validate();
  if (formInfo.value.id?.trim()) {
    // 编辑
    editriskUnitWorkPlan(formInfo.value).then(() => {
      ElMessage.success('编辑成功');
      getQueryUnitWorkFunc();
      closeDialog();
    });
  } else {
    // 新增
    addriskUnitWorkPlan(formInfo.value).then(() => {
      ElMessage.success('新增成功');
      getQueryUnitWorkFunc();
      closeDialog();
    });
    // addLoading.value = true;
  }
};
const engineeringRecordList = ref([]);
// 选择框变化时触发
const goStatusChange = () => {
  getQueryUnitWorkFunc();
};
// 周数变化时触发
const weeksFunc = (offset) => {
  weekOffset.value += offset;
  getQueryUnitWorkFunc();
  getOrgWeather();
};

// 处理后的表格行数据（扁平化）
const tableData = ref([]);
// 动态日期列（表头：dateStr）
const dynamicColumns = ref([]);
// 合并配置：存储分部/分项的rowspan
const spanConfig = ref({
  branch: [], // 分部合并配置 [rowspan, colspan]
  item: [], // 分项合并配置 [rowspan, colspan]
});
// 计算分部/分项的合并行数
const calculateSpanConfig = () => {
  const branchSpan = [];
  const itemSpan = [];

  if (tableData.value.length === 0) {
    spanConfig.value = { branch: branchSpan, item: itemSpan };
    return;
  }

  // 1. 按branchId分组，统计每个分部的总行数（该分部下有多少个分项）
  const branchRowCountMap = {};
  tableData.value.forEach((row) => {
    const branchId = row.branchId;
    branchRowCountMap[branchId] = (branchRowCountMap[branchId] || 0) + 1;
  });

  // 2. 按itemId分组，统计每个分项的行数（每个分项1行，默认不合并）
  const itemRowCountMap = {};
  tableData.value.forEach((row) => {
    const itemId = row.itemId;
    itemRowCountMap[itemId] = (itemRowCountMap[itemId] || 0) + 1;
  });

  // 3. 遍历表格行，生成分部和分项的合并配置
  let currentBranchId = null;
  let currentBranchRowIndex = 0;
  let currentItemId = null;
  let currentItemRowIndex = 0;

  tableData.value.forEach((row) => {
    // 处理分部合并配置
    if (row.branchId !== currentBranchId) {
      // 新的分部，重置索引
      currentBranchId = row.branchId;
      currentBranchRowIndex = 0;
    }
    if (currentBranchRowIndex === 0) {
      // 该分部的第一行，设置合并行数
      branchSpan.push([branchRowCountMap[currentBranchId], 1]);
    } else {
      // 该分部的后续行，隐藏（rowspan=0, colspan=0）
      branchSpan.push([0, 0]);
    }
    currentBranchRowIndex++;

    // 处理分项合并配置（每个分项独立一行，逻辑不变）
    if (row.itemId !== currentItemId) {
      currentItemId = row.itemId;
      currentItemRowIndex = 0;
    }
    if (currentItemRowIndex === 0) {
      itemSpan.push([itemRowCountMap[currentItemId], 1]);
    } else {
      itemSpan.push([0, 0]);
    }
    currentItemRowIndex++;
  });

  // 赋值给合并配置
  spanConfig.value = { branch: branchSpan, item: itemSpan };
};

// 处理单元格合并的核心方法
const handleSpanMethod = ({ rowIndex, columnIndex }) => {
  // columnIndex：0=分部工程，1=分项工程，2+=日期列
  if (columnIndex === 0) {
    return {
      rowspan: spanConfig.value.branch[rowIndex][0],
      colspan: spanConfig.value.branch[rowIndex][1],
    };
  }
  if (columnIndex === 1) {
    return {
      rowspan: spanConfig.value.item[rowIndex][0],
      colspan: spanConfig.value.item[rowIndex][1],
    };
  }
  // 日期列不合并
  return { rowspan: 1, colspan: 1 };
};
// 查询父级单位列表
const getParentUnitListFunc = async () => {
  let orgIds = sectionId.value;
  const res = await getParentUnitList({ orgIds: [orgIds] });
  engineeringRecordList.value = res.data || [];
  selectedId.value = engineeringRecordList.value[0]?.id || '';
};
// 查询分部和分项
const getQueryUnitWorkFunc = async () => {
  tableData.value = [];
  if (!selectedId.value) return;
  tableLoading.value = true;
  const res = await getQueryUnitWork({ unitId: selectedId.value, status: status.value, weekOffset: weekOffset.value });
  planTableDatafunc(res.data || []);
  tableLoading.value = false;
};

// 处理分部和分项数据
const planTableDatafunc = (rowTabData) => {
  // 步骤1：先按分部ID（branch.id）分组，聚合同一分部的所有分项记录
  const branchGroupMap = {};
  rowTabData.forEach((item) => {
    const branchId = item.branch.id;
    // 若该分部尚未分组，初始化一个空数组存储该分部的分项记录
    if (!branchGroupMap[branchId]) {
      branchGroupMap[branchId] = [];
    }
    // 将当前分项记录推入对应分部的数组中
    branchGroupMap[branchId].push(item);
  });

  // 步骤2：提取所有唯一的dateStr作为动态列（去重，逻辑不变但基于原始数据）
  const dateStrSet = new Set();
  rowTabData.forEach((item) => {
    item.dataList.forEach((d) => dateStrSet.add(d.dateStr));
  });
  dynamicColumns.value = Array.from(dateStrSet);

  // 步骤3：扁平化分组后的数据，确保同一分部的分项行连续
  const flatRows = [];
  // 遍历分组后的分部（按分部ID排序，保证显示顺序稳定）
  Object.keys(branchGroupMap).forEach((branchId) => {
    // 取出该分部下的所有分项记录，此时已全部聚合，无分散
    const branchItemList = branchGroupMap[branchId];
    // 遍历该分部的所有分项，生成扁平化行
    branchItemList.forEach((item) => {
      // 构建日期映射：dateStr → date（用于生成行的属性名）
      const dateKeyMap = {};
      item.dataList.forEach((d) => {
        dateKeyMap[d.dateStr] = d.date;
      });

      const row = {
        partProject: item.branch.name, // 分部名称
        branchId: item.branch.id, // 分部ID（合并核心）
        branchWorkStatus: item.branch.workStatus, // 分部1开工 0关工
        branchOpenDate: item.branch.openDate, // 分部开工日期
        branchProject: item.branch.name, // 分部名称

        itemId: item.item.id, // 分项ID（合并核心）
        itemProject: item.item.name, // 分项名称
        itemWorkStatus: item.item.workStatus, // 分项1开工 0关工
        itemOpenDate: item.item.openDate, // 分项开工日期
        itemcloseDate: item.item.closeDate, // 分项目关工日期
        _dateKeyMap: dateKeyMap, // 存储dateStr和date的映射（模板用）
      };

      // 初始化每个日期列的数据
      dynamicColumns.value.forEach((dateStr) => {
        const date = dateKeyMap[dateStr];
        const dateData = item.dataList.find((d) => d.date === date) || {};
        // 每个日期列存储：单选状态、内容
        row[`date_${date}`] = {
          planStatus: dateData.planStatus, // 单选框默认值（0=施工 1=停工 2=完工）
          content: dateData.content,
          id: dateData.id || '',
          gridName: dateData.gridName,
        };
      });

      flatRows.push(row);
    });
  });

  // 步骤4：赋值给tableData（此时同一分部的行已连续）
  tableData.value = flatRows;

  // 步骤5：计算分部/分项的合并配置（核心）
  calculateSpanConfig();
};

const getRiskUnitWorkPlan = () => {
  workPlanContent.value = DEFAULT_WORK_PLAN_CONTENT;

  queryInInfo({
    projectId: userIdentity.value.projectId,
    orgIds: [sectionId.value],
  })
    .then(({ data }) => {
      formatScrollText(data);
    })
    .catch(() => {
      workPlanContent.value = DEFAULT_WORK_PLAN_CONTENT;
    });
};

function formatScrollText(data) {
  if (!data) {
    workPlanContent.value = DEFAULT_WORK_PLAN_CONTENT;
    return;
  }
  const { deviceNum = 0, personNum = 0, teamList = [] } = data;
  const safeTeamList = Array.isArray(teamList) ? teamList : [];
  const teamDetails = safeTeamList
    .filter((team) => team?.teamName && Array.isArray(team.workList))
    .map((team) => {
      const totalPersonNum = team.workList.reduce((sum, work) => {
        return sum + (work?.personNum > 0 ? work.personNum : 0);
      }, 0);
      if (totalPersonNum > 0) {
        return `${team.teamName}（${totalPersonNum}人）`;
      }
      return null;
    })
    .filter(Boolean);
  const detailStr = teamDetails.length > 0 ? `，在场施工队伍 ${teamDetails.join('、')}` : '';
  workPlanContent.value = `今日在场设备 ${deviceNum}，在场人员 ${personNum}${detailStr}`;
}

// 设置一周的开始为周一
const getOrgWeather = () => {
  const { startDate, endDate } = getWeekRangeByOffset(weekOffset.value);

  queryOrgWeather({
    orgId: sectionId.value,
    startDate,
    endDate,
  })
    .then((res) => {
      if (res.code === 200 && Array.isArray(res.data)) {
        weatherMap.value = {};
        res.data.forEach((item) => {
          if (item.recordDate && item.condition) {
            weatherMap.value[item.recordDate] = item.condition;
          }
        });
      }
    })
    .catch((err) => {
      console.error('获取天气失败:', err);
      weatherMap.value = {};
    });
};
function getWeekRangeByOffset(offset = 0) {
  const today = dayjs();
  const dayOfWeek = today.day();
  const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const thisMonday = today.add(daysToMonday, 'day');
  const targetMonday = thisMonday.add(offset, 'week');

  return {
    startDate: targetMonday.format('YYYY-MM-DD'),
    endDate: targetMonday.add(6, 'day').format('YYYY-MM-DD'),
  };
}

const getWeatherCondition = (dateStr) => {
  const match = dateStr.match(/(\d{4}[-\/]\d{2}[-\/]\d{2})/);
  if (!match) return null;
  const ymd = match[1].replace(/[/]/g, '-');
  return weatherMap.value?.[ymd] || null;
};

// 初始化数据 + 计算合并配置
onMounted(async () => {
  if (sectionId.value) {
    await getParentUnitListFunc();
    await getQueryUnitWorkFunc();
    getRiskUnitWorkPlan();
    getOrgWeather();
  }
});
watch(
  () => sectionId.value,
  async () => {
    await getParentUnitListFunc();
    await getQueryUnitWorkFunc();
    getRiskUnitWorkPlan();
    getOrgWeather();
  },
  { deep: true }
);
</script>
<style scoped lang="scss">
.carousel-box {
  color: #0085ff;
  background: inherit;
  background-color: rgba(0, 133, 255, 0.0980392156862745);
  border-radius: 23px;
  border: none;
  border-width: 0px;
  padding: 0 15px;
  display: flex;
  align-items: center;
  .scrolling-text {
    overflow: hidden;
    white-space: nowrap;
    width: 100%;
  }

  .scrolling-text span {
    display: inline-block;
    padding-left: 100%;
    animation: marquee 20s linear infinite; /* 调整动画时长和效果 */
  }

  @keyframes marquee {
    0% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(-100%);
    }
  }
}
// :global(.el-popper .is-dark el-tooltip target-content
// .el-popper.is-dark,
// .el-popper.is-dark > .el-popper__arrow:before {
//   background: #ff4b4b;
// }
// :global(.target-content) {
//   .el-popper.is-dark,
//   .el-popper.is-dark > .el-popper__arrow:before {
//     // 透明度
//     // opacity: 0.9;
//   }
// }

// 去除 el-input textarea 的拖拽角标
.no-resize-textarea {
  :deep(textarea) {
    resize: none !important; // 禁用拖拽调整大小，去除角标
  }
}
:global(.el-popper.is-dark.el-tooltip .target-content) {
  .el-popper {
    padding: 4px 8px !important;
  }
}
// 新增多行省略样式
.text-multi-ellipsis-4 {
  display: flex;
  justify-content: center;
  align-items: center;
}
.text-multi-ellipsis-4 {
  :deep(.el-tooltip__trigger) {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 4;
    -webkit-box-orient: vertical;
    line-height: 20px;
    max-width: 100%;
  }
}
.active-card {
  // background-color: rgba(24, 144, 255, 0.0980392156862745);
  background-color: #e3f1fe;
  .name-truncate {
    color: #117ff7;
  }
}

.name-truncate {
  display: inline-block;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.el-tooltip__popper {
  max-width: 300px;
  word-break: break-all;
}
.stop-radio {
  :deep(.el-radio__input.is-checked + .el-radio__label) {
    color: #ff4b4b !important;
  }
  :deep(.el-radio__input.is-checked .el-radio__inner) {
    background: #ff4b4b !important;
    border-color: #ff4b4b !important;
  }
}
.done-radio {
  :deep(.el-radio__input.is-checked + .el-radio__label) {
    color: #c4c4c4 !important;
  }
  :deep(.el-radio__input.is-checked .el-radio__inner) {
    background: #c4c4c4 !important;
    border-color: #c4c4c4 !important;
  }
}
</style>
