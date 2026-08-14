<template>
  <div class="w-full h-full flex flex-col pt-4">
    <!-- 方案编制计划 -->
    <SearchForm title="危大工程清单" :form-config="formConfig" @search="handleQuery" placeholder="名称">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'system:bscPreparationPlan:add'">
            <el-button @click="handleAdd('add', null)" type="primary">新增计划</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:bscPreparationPlan:export'">
            <el-button class="batch-btn" type="primary" plain @click="handleExport">台账导出</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      class="flex-1 w-full no-border-table"
      border
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      :data="tableData"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        :width="colWidths.projectName"
        min-width="150"
        show-overflow-tooltip
        v-if="getTitleType('projectName')">
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        :width="colWidths.orgCode"
        min-width="150"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="年度" align="left" key="year" prop="year" min-width="120" show-overflow-tooltip>
        <template #default="scope">
          <span type="primary">{{ scope.row.year ? scope.row.year : '-' }}</span>
        </template>
      </el-table-column> -->
      <el-table-column label="名称" key="name" prop="name" align="left" :width="colWidths.name" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.name ? scope.row.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="是否第三方复核"
        align="left"
        key="threePartyComposite"
        prop="threePartyComposite"
        :width="colWidths.threePartyComposite"
        min-width="120">
        <template #default="scope">
          <span type="primary">{{ scope.row.threePartyComposite === '1' ? '是' : scope.row.threePartyComposite === '0' ? '否' : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="类别" align="left" key="typeName" prop="typeName" :width="colWidths.typeName" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.typeName ? scope.row.typeName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="计划报监日期"
        align="left"
        key="planDate"
        prop="planDate"
        :width="colWidths.planDate"
        min-width="130"
        show-overflow-tooltip>
        <template #default="scope"> {{ scope.row.playDate }} </template>
      </el-table-column>
      <el-table-column
        label="是否组织专家论证"
        align="left"
        key="discuss"
        prop="discuss"
        :width="colWidths.discuss"
        min-width="130"
        show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag round :options="objectToTagsEnum(DiscussStatus)" :value="String(row.discuss ?? '')" />
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="left" key="createBy" prop="createBy" :width="colWidths.createBy" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.createBy ? row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        sortable="custom"
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime"
        :width="colWidths.createTime"
        min-width="180"
        show-overflow-tooltip />
      <el-table-column align="left" label="修改记录" column-key="record" :width="colWidths.record" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:bscPreparationPlan:edit'">
            <el-button link type="primary" @click="handleAdd('edit', row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:bscPreparationPlan:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:bscPreparationPlan:delete'">
            <el-button link @click="handleDelete(row.id)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <!-- 编辑/新增 -->
    <DefaultDialog :lock-scroll="false" :title="dialogObj.title" @close="dialogClose" v-model="dialogObj.dialogVisible" width="45%" destroy-on-close>
      <div v-loading="addLoading">
        <el-form ref="formRef" :model="form" label-position="top" :rules="rules">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="名称" prop="name">
                <el-input maxlength="50" clearable v-model="form.name" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="类别" prop="typeId">
                <el-tree-select
                  filterable
                  clearable
                  ref="treeRef"
                  :data="treeSelect"
                  @change="handleSelectChange"
                  v-model="form.typeId"
                  node-key="id"
                  :props="props"
                  :default-expanded-keys="[form.typeId]"
                  :default-checked-keys="[form.typeId]"
                  style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="关联分部分项" prop="unitIds">
                <el-tree-select
                  show-checkbox
                  multiple
                  filterable
                  clearable
                  ref="treeRef"
                  :data="unitList"
                  v-model="form.unitIds"
                  node-key="id"
                  :props="treeProps"
                  :default-expanded-keys="form.unitIds"
                  :default-checked-keys="form.unitIds"
                  style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="是否组织专家论证" prop="discuss">
                <el-select v-model="form.discuss" placeholder="请选择" :disabled="isIncluding">
                  <el-option
                    v-for="dict in [
                      { value: '1', label: '是' },
                      { value: '0', label: '否' },
                    ]"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="是否为第三方复核" prop="threePartyComposite">
                <el-select v-model="form.threePartyComposite" placeholder="请选择">
                  <el-option
                    v-for="dict in [
                      { value: '1', label: '是' },
                      { value: '0', label: '否' },
                    ]"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="计划报监日期" prop="month">
                <el-date-picker v-model="form.month" type="date" placeholder="请选择" value-format="YYYY-MM-DD" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input :rows="4" maxlength="800" type="textarea" show-word-limit v-model="form.remark" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" v-show="!addLoading">
          <el-button @click="dialogClose">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="'详情'"
      destroy-on-close
      v-model="dialogDetails.dialogVisible"
      width="40%"
      class="min-h-2/4"
      @close="dialogClose">
      <div v-loading="addLoading" class="px-4 pt-3">
        <el-row class="pb-6" v-if="getTitleType('projectName') || getTitleType('bidSectionName')">
          <el-col :span="12" v-if="getTitleType('projectName')">项目名称：{{ form.projectName ? form.projectName : '-' }}</el-col>
          <el-col :span="12" v-if="getTitleType('bidSectionName')">标段号：{{ form.orgCode ? form.orgCode : '-' }}</el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="12">名称：{{ form.name ? form.name : '-' }}</el-col>
          <el-col :span="12">计划报监日期：{{ form.month ? form.month : '-' }}</el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="24">类别：{{ form.typeName ? form.typeName : '-' }}</el-col>
        </el-row>
        <!-- <el-row class="pb-6">
          <el-col :span="24">关联分部分项：{{ unitName ? unitName : '-' }}</el-col>
        </el-row> -->
        <el-row class="pb-6">
          <el-col :span="12">是否组织专家论证：{{ displayStatus }}</el-col>
          <el-col :span="12">是否为第三方复核：{{ displayType }}</el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="12">创建人：{{ form.createBy ? form.createBy.name : '-' }}</el-col>
          <el-col :span="12">创建时间：{{ form.createTime }}</el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="24">备注：{{ form.remark ? form.remark : '-' }}</el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="24">
            <p class="pb-3">关联分部分项：</p>
            <el-table :data="flatData" :span-method="(params) => handleSpanMethod(params, flatData)" border>
              <el-table-column prop="unitName" align="left" label="单位工程" min-width="180" show-overflow-tooltip />
              <el-table-column prop="partName" align="left" label="分部工程" min-width="180" show-overflow-tooltip />
              <el-table-column prop="itemName" align="left" label="分项工程" min-width="180" show-overflow-tooltip />
            </el-table>
          </el-col>
        </el-row>
      </div>
    </DefaultDialog>

    <BasePagination v-model:page="paginationParams.pageNumber" v-model:limit="paginationParams.pageSize" :total="totals" @change="getList" />
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import dayjs from 'dayjs';
import DictTag from '@/components/base/DictTag.vue';
import { arrayToTree, download, objectToTagsEnum } from '@/utils/utils';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import BasePagination from '@/components/base/BasePagination.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import {
  getBscPreparationPlanList,
  addBscPreparationPlan,
  updateBscPreparationPlan,
  deleteBscPreparationPlan,
  getBscPreparationPlanDetail,
} from '@/data/majorHazardousProjects/planPreparationSchedule';
import { getProjectTypeList } from '@/data/management';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const TABLE_CONFIG_CODE = 'BSC_PLAN_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
import { getRiskUnitList } from '@/data/riskSource/module/unitDivision';
import { handleSpanMethod, treeToArray } from '@/utils/unitMerging.js';
// import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';
const DiscussStatus = {
  0: { type: 'danger', label: '否' },
  1: { type: 'primary', label: '是' },
};
const treeProps = {
  label: 'name',
  value: 'id',
  children: 'childrenList',
};

const flatData = ref([]);
const unitName = ref('');

// const engineeringMap = {
//   公路工程: 'HIGHWAY_ENGINEERING',
//   水运工程: 'TRANSPORTATION_ENGINEERING',
// };
const unitList = ref([]);
const treeRef = ref();
const treeSelect = ref([]);
const initialValues = {
  id: '',
  orgId: '',
  year: '',
  month: '',
  name: '',
  typeId: '',
  discuss: '',
  remark: '',
  threePartyComposite: '',
  unitIds: [],
};
const isIncluding = ref(false);

const form = reactive({ ...initialValues });
const formConfig = reactive([
  { label: '名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '是否第三方复核',
    key: 'threePartyCompositeList',
    type: 'checkbox',
    options: [
      { label: '是', value: '1' },
      { label: '否', value: '0' },
    ],
  },
  {
    label: '计划报监日期',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
  // {
  //   label: '类别',
  //   key: 'typeIdList',
  //   type: 'cascader',
  //   props: {
  //     placeholder: '请选择',
  //     props: {
  //       label: 'managementTypeName',
  //       value: 'id',
  //       children: 'children',
  //       multiple: true,
  //       emitPath: false,
  //     },
  //     options: computed(() => treeSelect.value),
  //   },
  // },
  {
    label: '是否组织专家论证',
    key: 'discussList',
    type: 'checkbox',
    options: [
      { label: '是', value: '1' },
      { label: '否', value: '0' },
    ],
  },
]);
const rules = reactive({
  threePartyComposite: [{ required: true, message: '请选择是否为第三方复核', trigger: 'blur' }],
  month: [{ required: true, message: '请选择计划上报日期', trigger: 'blur' }],
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  typeId: [
    {
      required: true,
      trigger: 'blur',
      validator(rule, value, callback) {
        if (form.typeId == '' || form.typeId == undefined) {
          callback(new Error('类别不能为空'));
        } else {
          callback(undefined);
        }
      },
    },
  ],
  unitIds: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (form.unitIds?.length <= 0) {
          callback(new Error('请选择关联分部分项'));
        } else {
          callback(undefined);
        }
      },
    },
  ],
  discuss: [
    {
      required: true,
      trigger: ['change', 'blur'],
      validator(rule, value, callback) {
        if (form.discuss == '' || form.discuss == undefined) {
          callback(new Error('请选择组织专家论证'));
        } else {
          callback(undefined);
        }
      },
    },
  ],
});
const paginationParams = ref({ pageNumber: 1 });
const formRef = ref();
const totals = ref(0);
const tableData = ref([]);

const recordDialogVisible = ref(false);
const recordDialogRef = ref(null);
// 修改记录 查看
const operateRecordsDialogOpen = (id, event) => {
  recordDialogRef.value?.handleViewRecord(id, event);
};
// 关闭修改记录弹窗
const closeRecordDialog = () => {
  recordDialogVisible.value = false;
};
const searchData = ref({
  sort: 'DESC',
});
const selectionIds = ref([]);
const dialogDetails = reactive({
  dialogVisible: false,
});
const dialogObj = reactive({
  title: '',
  dialogVisible: false,
});

function handleQuery(params) {
  if (params.keywords) {
    searchData.value = { keywords: params.keywords };
  } else if (params) {
    let { sort } = searchData.value;
    searchData.value = { sort, ...params };
    if (params.createTime && params.createTime.length === 2) {
      searchData.value.startPlanTime = params.createTime[0];
      searchData.value.endPlanTime = params.createTime[1];
      delete searchData.value.createTime;
    }
  } else {
    searchData.value = { ...searchData.value, ...params };
  }
  // paginationParams.value.pageNum = 1;
  getList();
}
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

// 过滤单位工程施工工序
function filterOutType(data, childrenField = 'childrenList') {
  if (!Array.isArray(data)) return [];
  return data
    .filter((item) => item.type !== 3) // 过滤施工工序
    .map((item) => ({
      ...item,
      [childrenField]: filterOutType(item[childrenField], childrenField),
    }));
}

// 查询单元划分
const queryListTree = () => {
  wrapLoading(async () => {
    const { data } = await getRiskUnitList({
      projectId,
      orgId,
      orgIds: orgList.value.map((item) => item.id),
    });

    const tree = data?.data || [];
    const filteredTree = filterOutType(tree, 'childrenList');
    unitList.value = filteredTree;
  });
};

const handleSelectionChange = (row) => {
  selectionIds.value = row.map((item) => item.id);
};
const handleExport = async () => {
  // if (selectionIds.value.length === 0) {
  //   ElMessage.warning('请至少选择一条数据进行导出');
  //   return;
  // }
  const params = {
    ids: selectionIds.value,
    orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
  };
  // const params = { ids: selectionIds.value };
  await download('/system/bscPreparationPlan/export', params);
};

const handleSelectChange = (value) => {
  if (value) {
    const targetNode = findNodeById(treeSelect.value, value);
    if (targetNode) {
      form.typeId = targetNode.id;
      form.typeName = targetNode.managementTypeName;
      // console.log(targetNode?.managementTypeName.startsWith('B'));
      isIncluding.value = targetNode?.managementTypeName.startsWith('B') || targetNode?.managementTypeName.startsWith('D');
      if (isIncluding.value) {
        form.discuss = '1';
      } else {
        form.discuss = '';
      }
    }
  } else {
    form.discuss = '';
    isIncluding.value = false;
  }
};
function findNodeById(data, targetId) {
  for (const item of data) {
    if (item.id === targetId) {
      return item;
    }
    if (item.children && item.children.length > 0) {
      const result = findNodeById(item.children, targetId);
      if (result) {
        return result;
      }
    }
  }
  return null;
}

// 新增、编辑
const handleAdd = (type, row) => {
  resetForm();
  const titleMap = {
    add: '新增编制计划',
    edit: '编辑编制计划',
  };
  dialogObj.dialogVisible = true;
  dialogObj.title = titleMap[type] || '';
  getCategory();
  queryListTree();
  if (row) {
    getDetail(row.id);
  }
};

const getDetail = (id) => {
  updateTrrLoading(async () => {
    const { data } = await getBscPreparationPlanDetail(id);
    Object.assign(form, data);
    form.month = data.playDate;
    // form.month = dayjs(`${data.year}-${data.month}`).format('YYYY-MM');
    // 后端可能返回 null，先转成安全字符串再判断类别前缀
    const typeName = String(data.typeName ?? '');
    if (typeName.includes('B') || typeName.includes('D')) {
      isIncluding.value = true;
    } else {
      isIncluding.value = false;
    }
    if (Array.isArray(data.planUnitList)) {
      unitName.value = data.planUnitList.map((item) => item.name).join(',');
    }

    const tree = data?.riskUnitTree || [];
    flatData.value = [];
    flatData.value = treeToArray(tree);
  });
};
const props = {
  label: 'managementTypeName',
  value: 'id',
  isLeaf: 'isLeaf',
};

// 获取类别
const getCategory = async () => {
  const { data } = await getProjectTypeList({
    // type,
    managementDifferentiation: 'TYPES_OF_HAZARDOUS_ENGINEERING',
    continuousQuery: '1',
    status: true,
  });
  const list = arrayToTree(data ?? []);
  treeSelect.value = list;
};

const handleDetails = (row) => {
  dialogDetails.dialogVisible = true;
  getDetail(row.id);
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteBscPreparationPlan(id);
    getList();
  });
};

const dialogClose = () => {
  dialogObj.dialogVisible = false;
  resetForm();
};

const resetForm = () => {
  isIncluding.value = false;
  Object.keys(initialValues).forEach((key) => {
    form[key] = initialValues[key];
  });
  unitName.value = '';
  if (!formRef.value) return;
  formRef.value.resetFields();
};

const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        const planDate = form.month;
        const date = dayjs(planDate);
        const payload = {
          ...form,
          planDate,
          year: date.year(),
          day: date.date(),
          month: date.month() + 1,
        };
        if (form.id) {
          await updateBscPreparationPlan(payload);
          ElMessage.success('编辑成功');
        } else {
          const { orgId, projectId } = userIdentity.value;
          await addBscPreparationPlan({ ...payload, id: undefined, orgId, projectId });
          ElMessage.success('新增成功');
        }
        getList();
        dialogClose();
      });
    }
  });
};

const displayStatus = computed(() => {
  return form.discuss === '1' ? '是' : '否';
});

const displayType = computed(() => {
  return form.threePartyComposite === '1' ? '是' : '否';
});

// 获取项目信息
// const getProjectInfo = async (id) => {
//   const targetId = id;
//   if (!targetId) return;
//   getCategory();
//   // const { data } = await getProjectDetail(targetId);
//   // if (data?.typeName) {
//   //   const result = engineeringMap[data?.typeName];
//   //   if (result) {
//   //     getCategory(result);
//   //   }
//   // }
// };

const getList = () => {
  const obj = {
    // orgId: orgId || '',
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    projectId: projectId || '',
    orgIds: (orgList.value?.length ? orgList.value : []).map((item) => item.id ?? ''),
    ...searchData.value,
  };
  wrapLoading(async () => {
    const { rows, total } = await getBscPreparationPlanList(obj);
    tableData.value = rows;
    totals.value = total;
  });
};

watch(
  () => orgList.value,
  () => {
    getList();
  },
  { deep: true }
);

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});
</script>
<style scoped lang="scss"></style>
