<template>
  <div class="h-full flex flex-col">
    <!-- 头部搜索与操作栏 -->
    <SearchForm
      :class="viewMode"
      :form-config="[]"
      title="危化品统计"
      placeholder="请输入危化品名称"
      customKey="keywords"
      preserve-single-batch-order
      @search="handleSearch"
      @value-change="handleValueChange">
      <template #buttonGroup>
        <!-- 切换视图图标按钮 -->
        <button
          type="button"
          class="flex items-center justify-center p-2 rounded-[50%] border-[#e5e7eb] bg-white cursor-pointer hover:border-[#3b82f6] hover:bg-[#eff6ff] transition-all mr-2"
          :class="{ '!border-[#3b82f6] !bg-[#eff6ff]': viewMode === 'table' }"
          style="outline: none !important; box-shadow: none !important"
          @click="toggleView">
          <SvgIcon icon="hazardousChemicalsGrid" :size="19" :color="viewMode === 'table' ? '#3b82f6' : '#6b7280'" />
        </button>
        <el-button class="batch-btn" v-permission="'systemCenter:hazardousTally:export'" type="primary" plain @click="handleExport"
          >台账导出</el-button
        >
        <el-button v-permission="'systemCenter:hazardousTally:add'" type="primary" @click="handleAdd">新增危化品</el-button>
      </template>
    </SearchForm>

    <!-- 危化品统计 - 卡片卡片视图 -->
    <el-scrollbar v-if="viewMode === 'grid'" max-height="100%" class="flex-1 min-h-0" v-loading="loading">
      <!-- 有数据 -->
      <el-row v-if="hazardousData.length" :gutter="20" class="w-full m-0 pt-[6px] px-[2px]">
        <el-col v-for="(o, index) in hazardousData" :key="index" :span="6" class="mb-5">
          <div class="grid-content relative flex min-h-[120px] justify-start items-center bg-white p-5 cursor-pointer" @click="handleEdit(o)">
            <!-- 左侧图标 -->
            <div class="w-[70px] flex justify-start items-center">
              <SvgIcon :icon="o.icon" style="width: 44px; height: 44px" />
            </div>

            <!-- 右侧信息 -->
            <div class="flex-1 flex flex-col justify-center text-left pr-4">
              <!-- 名称 -->
              <div class="mb-2">
                <el-tooltip effect="dark" :content="`${o.chemicalsName}(${o.unit})`" placement="top-start">
                  <span class="text-[15px] font-semibold text-[#1f2937] name-truncate">
                    {{ `${o.chemicalsName}(${o.unit})` }}
                  </span>
                </el-tooltip>
              </div>

              <!-- 数量信息 -->
              <div class="flex flex-col gap-y-1 text-[13px] text-[#4b5563]">
                <div class="flex items-center gap-x-4">
                  <span
                    >总数量：<span class="font-medium text-[#1f2937]">{{ o.registrationNumber }}</span></span
                  >
                  <span
                    >使用数量：<span class="font-medium text-[#1f2937]">{{ o.userNumber }}</span></span
                  >
                </div>
                <div>
                  <span
                    >剩余数量：<span class="font-medium text-[#1f2937]">{{ o.remainderNumber }}</span></span
                  >
                </div>
              </div>
            </div>

            <!-- 右上角删除按钮 -->
            <div class="absolute top-2 right-2" v-permission="'systemCenter:hazardousTally:del'">
              <el-tooltip class="box-item" effect="light" content="删除" placement="top-start">
                <el-button class="!p-1 !h-auto !w-auto" link @click.stop="handleDel(o)">
                  <el-icon :size="16" color="#ef4444"><Delete /></el-icon>
                </el-button>
              </el-tooltip>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 无数据 → 显示空状态 -->
      <div v-else class="flex flex-col items-center h-[400px] text-[#9ca3af]">
        <el-empty description="暂无数据" :image-size="140" />
      </div>
    </el-scrollbar>

    <!-- 危化品统计 - 台账表格视图 -->
    <el-scrollbar v-else max-height="100%" class="flex-1 min-h-0 pt-[6px] px-[2px]" v-loading="loading">
      <el-table :data="tableData" border style="width: 100%" class="custom-tally-table" :span-method="tallySpanMethod" v-loading="tabLoading">
        <!-- 序号 / 名称 -->
        <el-table-column label="危化品名称" align="center" width="180">
          <template #default="{ row }">
            <span class="font-medium text-[#1f2937]">{{ `${row.chemicalsName}(${row.unit})` }}</span>
          </template>
        </el-table-column>

        <!-- 总数量 -->
        <el-table-column prop="totalNumber" label="总数量" align="center" width="100" />

        <!-- 使用数量 -->
        <el-table-column prop="useNumber" label="使用数量" align="center" width="100" />

        <!-- 剩余数量 -->
        <el-table-column prop="remainderNumber" label="剩余数量" align="center" width="100" />

        <!-- 登记信息 -->
        <el-table-column label="登记信息" align="center">
          <el-table-column label="进场/验收日期" align="center" width="150">
            <template #default="{ row }">
              {{ row.registrationDate || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="数量" align="center" width="100">
            <template #default="{ row }">
              {{ row.registrationNumber ?? '-' }}
            </template>
          </el-table-column>
          <el-table-column label="保管人" align="center">
            <template #default="{ row }">
              {{ row.keepPersonNames || formatPersonList(row.keepPerson) }}
            </template>
          </el-table-column>
        </el-table-column>

        <!-- 使用信息 -->
        <el-table-column label="使用信息" align="center">
          <el-table-column label="领用日期" align="center" width="150">
            <template #default="{ row }">
              {{ row.usageDate || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="数量" align="center" width="100">
            <template #default="{ row }">
              {{ row.usageNumber ?? '-' }}
            </template>
          </el-table-column>
          <el-table-column label="领用人" align="center">
            <template #default="{ row }">
              {{ row.usagePersonNames || formatPersonList(row.usagePerson) }}
            </template>
          </el-table-column>
        </el-table-column>
      </el-table>
    </el-scrollbar>

    <!-- 新增危化品 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="hazardousDialog.dialogTitle"
      v-model="hazardousDialog.dialogVisible"
      width="32%"
      @close="resetForm">
      <el-form ref="formRef" :model="form" label-position="top" :rules="rules" v-loading="addLoading">
        <el-form-item label="类型" prop="chemicalsType">
          <el-select v-model="form.chemicalsType" placeholder="请选择" :disabled="!isEditing" @change="handleChange">
            <el-option label="气瓶" value="0" />
            <el-option label="危化品" value="1" />
            <el-option label="液化气" value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="危化品名称" prop="chemicalsName">
          <el-input maxlength="50" show-word-limit v-model="form.chemicalsName" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="计量单位" prop="unit">
          <el-input maxlength="10" show-word-limit v-model="form.unit" placeholder="例：ml、l、g 等" />
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <div class="w-full grid grid-cols-8 gap-x-2 gap-y-3 justify-center pl-2">
            <el-tag
              v-for="(name, index) in svgNames"
              :class="{ 'selected-tag': form.icon === name }"
              effect="plain"
              class="w-[60px] h-[60px]"
              :key="index"
              @click="form.icon = name">
              <SvgIcon :icon="name" style="width: 40px; height: 40px" />
            </el-tag>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" v-permission="'systemCenter:hazardousTally:edit'">
          <el-button @click="resetForm">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { reactive, ref, watch, onMounted, computed } from 'vue';
import { Delete } from '@element-plus/icons-vue';
// import EpCirclePlusFilled from '~icons/ep/circle-plus-filled';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import SvgIcon from '@/components/base/SvgIcon.vue';
import {
  getStatisticsList,
  getChemicalsList,
  addChemicals,
  deleteChemicals,
  editChemicals,
  // getRegistrationList,
  // getChemicalLogList,
} from '@/data/hazardous/hazardous';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
import { download } from '@/utils/utils';
const { loading: addLoading, wrapLoading: updateLoading } = useLoading();

const { loading: tabLoading, wrapLoading: updateTabLoading } = useLoading();

const defaultSearchParams = computed(() => ({
  orgId: orgId,
  projectId: projectId,
  orgIds: orgList.value?.length ? orgList.value.map((item) => item.id) : undefined,
}));
const initForm = {
  chemicalsType: '',
  chemicalsName: '',
  unit: '',
  projectId: '',
  orgId: '',
  icon: '',
};
const isEditing = ref(false);
const isTagSelected = ref(false);
const hazardousData = ref([]);
const totals = ref(0);
const form = ref({ ...initForm });
const formRef = ref();
const hazardousDialog = reactive({
  dialogVisible: false,
  dialogTitle: '',
});

const viewMode = ref('grid');
const tableData = ref([]);

const toggleView = async () => {
  viewMode.value = viewMode.value === 'grid' ? 'table' : 'grid';
  if (viewMode.value === 'table') {
    getTableDetails();
  }
};

const getTableDetails = () => {
  updateTabLoading(async () => {
    const { data } = await getStatisticsList(searchParams.value);
    tableData.value = data.rows || [];
  });
};

const mergeColumnIndexes = [0, 1, 2, 3];
const tallySpanMethod = ({ row, columnIndex }) => {
  if (!mergeColumnIndexes.includes(columnIndex)) {
    return { rowspan: 1, colspan: 1 };
  }

  if (row.firstRow) {
    return { rowspan: row.rowSpan || 1, colspan: 1 };
  }

  return { rowspan: 0, colspan: 0 };
};

const formatPersonList = (personList) => {
  if (!personList || !Array.isArray(personList) || personList.length === 0) return '-';
  return personList
    .map((p) => p.name || p.userName || '')
    .filter(Boolean)
    .join('、');
};

const searchParams = ref({ ...defaultSearchParams.value });
const exportParams = ref({});

const handleSearch = async (params) => {
  getList(params);
};

const handleValueChange = (val) => {
  exportParams.value = { ...exportParams.value, ...val };
};

const handleExport = () => {
  const params = {
    ...defaultSearchParams.value,
    ...exportParams.value,
  };
  download('/hazardous/chemicals/statistics/export', params);
};

const svgNames = ref([]);
for (let i = 1; i <= 20; i++) {
  svgNames.value.push(`customIcon_${i}`);
}
const rules = reactive({
  chemicalsName: [{ required: true, message: '请输入危化品名称', trigger: 'blur' }],
  unit: [{ required: true, message: '请输入单位', trigger: 'blur' }],
  chemicalsType: [{ required: true, message: '请选择类型', trigger: 'blur' }],
  icon: [{ required: true, message: '请选择图标', trigger: 'blur' }],
});
const handleAdd = () => {
  resetForm();
  isEditing.value = true;
  hazardousDialog.dialogTitle = '新增危化品';
  hazardousDialog.dialogVisible = true;
};

const resetForm = () => {
  isTagSelected.value = !isTagSelected.value;
  hazardousDialog.dialogVisible = false;
  form.value = { ...initForm };
  if (!formRef.value) return;
  formRef.value.resetFields();
};

const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      updateLoading(async () => {
        if (form.value.id) {
          await editChemicals({ ...form.value }).then(() => {
            ElMessage.success('编辑成功');
          });
        } else {
          form.value.orgId = orgId;
          form.value.projectId = projectId;
          await addChemicals({ ...form.value }).then(() => ElMessage.success('新增成功'));
        }

        resetForm();
        getList();
      });
    }
  });
};

const handleChange = (val) => {
  if (val === '0') {
    form.value.unit = '瓶';
  } else {
    form.value.unit = '';
  }
};

const handleEdit = (row) => {
  isEditing.value = false;
  hazardousDialog.dialogTitle = '编辑危化品';
  updateLoading(() => {
    hazardousDialog.dialogVisible = true;
    Object.assign(form.value, row);
  });
};

const handleDel = async (row) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    wrapLoading(async () => {
      await deleteChemicals([row.id]).then(() => {
        getList();
        ElMessage.success('删除成功');
      });
    });
  });
};

const getList = (params = {}) => {
  const queryParams = {
    ...defaultSearchParams.value,
    ...searchParams.value,
    ...params,
  };

  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getChemicalsList(queryParams);
    hazardousData.value = rows;
    totals.value = total;

    if (viewMode.value === 'table') {
      getTableDetails();
    }
  });
};

// const getList = (params = {}) => {
//   searchParams.value = { ...searchParams.value, ...params };
//   let obj = {
//     // pageNumber: paginationParams.value.pageNum,
//     // pageSize: paginationParams.value.pageSize,
//     orgIds: orgList.value.map((item) => item.id),
//     orgId: orgId,
//     projectId: projectId,
//     ...searchParams.value,
//   };
//   wrapLoading(async () => {
//     const {
//       data: { rows, total },
//     } = await getChemicalsList(obj);
//     hazardousData.value = rows;
//     totals.value = total;
//     if (viewMode.value === 'table') {
//       await getTableDetails();
//     }
//   });
// };

watch(
  () => orgList.value,
  () => {
    getList();
  },
  { deep: true }
);
onMounted(() => {
  getList();
});
</script>
<style scoped lang="scss">
.grid-content {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
    border-color: #3b82f6;
  }
}

.selected-tag {
  background-color: var(--el-color-primary-light-8);
}

.selected-tag .svg-icon {
  fill: #fff;
}

.tag-container {
  display: grid;
  grid-template-columns: repeat(8, 60px); /* 固定8列，每列60px宽 */
  gap: 14px; /* 图标间距 */
  justify-content: flex-start; /* 左对齐 */
}

.name-truncate {
  display: inline-block;
  max-width: 170px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.el-tooltip__popper {
  max-width: 300px;
  word-break: break-all;
}

.custom-tally-table {
  :deep(.el-table__row) {
    cursor: pointer;
  }

  :deep(.el-table__cell) {
    padding: 3px 0 !important;

    .cell {
      padding: 2px 0 !important;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: stretch;
    }
  }
}

.cell-sub-row {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  min-height: 40px;
  border-top: 1px solid #ebeef5;
  width: 100%;

  &:first-child {
    border-top: none;
  }
}

// .addType {
//   transition: background-color 0.1s ease;
//   &:active {
//     background-color: rgba(58, 152, 239, 0.05);
//   }
// }
</style>
