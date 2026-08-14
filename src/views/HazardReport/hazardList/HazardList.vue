<script setup lang="ts">
import { getDangerList, delDangerList, handoverImportData, queryCategoryContainType } from '@/data/hazardReport/hazard_reportApi';
import { HazardListVo, HiddenDangersEnum } from '@/data/hazardReport/hazard_reportType';
import { useLoading } from '@/composables/useLoading';
import { BUTTON_TEXT_ENUM } from './index.config';
import HazardDetail from './HazardDetail.vue';
import HazardEdit from './HazardEdit.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { useSectionStore } from '@/store/sectionStore';
import { dayjs, ElMessage, ElMessageBox } from 'element-plus';
import { download } from '@/utils/utils';
import { storeToRefs } from 'pinia';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { getCurOrgAndProjectId } from '@/utils/section';
import ImportDialog from '@/components/biz/ImportDialog.vue';
import { useUserStore } from '@/store/userStore';
const templateObj = {
  title: '隐患清单导入模板.xlsx',
  url: 'Dz3Q2za1mg5lzxiiWNzEUzFirZUfVZUYGrt10yx3pFGvW8I0avmpq72w6sKrNE5NUh2Fg7CYU60VbFkknIYqfBcr6PjvbqtI65qL/5fBxggrpBcc2DkW4de9g2HJMMbcg6YtoNust70rhk/+efcRiw==',
};
const { loading: TableLoading, wrapLoading: wrapTableLoading } = useLoading();
const { loading: DeleteLoading, wrapLoading: wrapDeleteLoading } = useLoading();
const { loading: exportLoading, wrapLoading: wrapExportLoading } = useLoading();
const { projectId, sectionId, orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());

const HazardDetailRef = ref<InstanceType<typeof HazardDetail> | null>(null);
const HazardEditRef = ref<InstanceType<typeof HazardEdit> | null>(null);
const HazardImportRef = ref<InstanceType<typeof ImportDialog> | null>(null);
const HazardList = ref<HazardListVo[]>([]);
const hazardSelected = ref<HazardListVo[]>([]);
const total = ref<number>(0);
const sortRules = ref<object>({});

const HiddenDangersList = ref<HiddenDangersEnum[]>([]);
const HiddenDangersTypeList = ref<HiddenDangersEnum[]>([]);
const paginationParams = ref<{ pageNumber: number; pageSize: number }>({ pageNumber: 1, pageSize: 10 });

const filterConfig: SearchFormConfig[] = reactive([
  {
    label: '隐患类别',
    key: 'pdCategoryId',
    type: 'select',
    options: computed(() => HiddenDangersList.value.map((item) => ({ label: item.name, value: item.id }))),
  },
  {
    label: '隐患类型',
    key: 'pdTypeId',
    type: 'select',
    options: computed(() => HiddenDangersTypeList.value.map((item) => ({ label: item.name, value: item.id }))),
  },
  { label: '依据', key: 'basis', type: 'input' },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    props: {
      valueFormat: 'YYYY-MM-DD',
      rangeSeparator: '--',
      type: 'daterange',
      startPlaceholder: '开始日期',
      endPlaceholder: '结束日期',
      style: { width: '100%' },
    },
  },
]);

// 获取隐患类别枚举
async function handleGetCategoryEnum() {
  const params = {
    orgId: sectionId.value ?? '',
    projectId: projectId.value ?? '',
    type: '1',
  };
  await queryCategoryContainType(params).then((res) => {
    HiddenDangersList.value = res?.data || [];
  });
}

// 新增/编辑隐患清单
function handleWriteHazard(row?: HazardListVo) {
  HazardEditRef.value?.open(row?.id || '');
}

// 获取隐患清单列表
function handleQueryHazardList(queryData?: Record<string, FormValueType> | undefined) {
  wrapTableLoading(async () => {
    await getDangerList({
      ...paginationParams.value,
      ...queryData,
      ...sortRules.value,
      orgIds: orgList.value?.map((item) => item.id) || [],
      startTime: String(queryData?.createTime?.[0] || ''),
      endTime: String(queryData?.createTime?.[1] || ''),
    }).then((res) => {
      HazardList.value = res?.data?.rows || [];
      total.value = res.data?.total ?? 0;
    });
  });
}

// 表格选择事件
function handleSelectionChange(selection: HazardListVo[]) {
  hazardSelected.value = [...selection];
}

// 导出事件
async function handleExport() {
  await download('/system/inventory/export', {
    idList: hazardSelected.value?.map((item) => item?.id) || [],
    orgId: sectionId.value ?? '',
  });
}

// 获取隐患清单详情信息
function handleDetail(row: HazardListVo) {
  HazardDetailRef.value?.open(row);
}

// 隐患清单删除事件
function handleDelete(row?: HazardListVo) {
  wrapDeleteLoading(async () => {
    ElMessageBox.confirm('确定要删除这些数据吗？', '提示', { type: 'warning' }).then(async () => {
      const sids = row?.id ? [row.id] : hazardSelected.value.map((item) => item.id!);
      await delDangerList(sids ?? []).then(() => {
        ElMessage.success('删除成功');
        handleQueryHazardList();
      });
    });
  });
}

const submitImport = async (formData: FormData) => {
  try {
    const params = { projectId: userIdentity.value?.projectId ?? '', orgId: userIdentity.value?.orgId ?? '' };
    formData.append('bo', JSON.stringify(params));
    await handoverImportData(formData).then(() => {
      handleQueryHazardList();
    });
  } catch (error) {
    console.log(error, '题干导入错误');
  }
};

const handleSort = (data: { prop: string; order: string }) => {
  const { order } = data;
  // if (prop && order) {
  //   const pattern = order.replace(/ending$/, '');
  //   sortRules.value = { sortName: prop, direction: pattern.toLocaleUpperCase() ?? '' };
  // } else {
  //   sortRules.value = {};
  // }
  const pattern = order?.replace(/ending$/, '');
  sortRules.value = { sort: pattern?.toLocaleUpperCase() };
  handleQueryHazardList();
};

// 导入按钮点击事件
function handleImport() {
  HazardImportRef.value?.showDialog();
}

// searchForm隐患类别选择事件
function handleHiddenDangerChange(val: Record<string, unknown>) {
  const typeInfo = HiddenDangersList.value.find((item) => item?.id === val?.pdCategoryId);
  HiddenDangersTypeList.value = typeInfo?.pdTypeList ?? [];
}

onMounted(async () => {
  handleGetCategoryEnum();
  handleQueryHazardList();
});

watch([() => sectionId.value, () => projectId.value], async () => {
  handleQueryHazardList();
});
</script>
<template>
  <div class="p-2 hazardBox">
    <div class="w-full h-full overflow-hidden p-20px flex flex-col">
      <!-- 查询条件 -->
      <SearchForm :formConfig="filterConfig" placeholder="隐患描述/依据" @search="handleQueryHazardList" @valueChange="handleHiddenDangerChange">
        <template #buttonGroup>
          <div>
            <WithPermission :menuCode="'system:hazard:add'" v-if="getCurOrgAndProjectId()?.isOwnSection">
              <el-button type="primary" @click="() => handleWriteHazard()" plain>
                {{ BUTTON_TEXT_ENUM['ADD'] }}
              </el-button>
            </WithPermission>
            <WithPermission :menuCode="'system:hazard:import'" v-if="getCurOrgAndProjectId()?.isOwnSection">
              <el-button type="primary" plain @click="handleImport">
                {{ BUTTON_TEXT_ENUM['IMPORT'] }}
              </el-button>
            </WithPermission>
            <WithPermission :menuCode="'system:hazard:export'">
              <el-button :loading="exportLoading" type="primary" plain @click="() => wrapExportLoading(async () => handleExport())"
                >{{ '台账导出' }}
              </el-button>
            </WithPermission>
            <WithPermission :menuCode="'system:hazard:remove'" v-if="getCurOrgAndProjectId()?.isOwnSection">
              <el-button type="danger" plain @click="() => handleDelete()" :disabled="!hazardSelected.length" :loading="DeleteLoading"
                >{{ '批量删除' }}
              </el-button>
            </WithPermission>
          </div>
        </template>
      </SearchForm>
      <!-- 表格 -->
      <el-table
        v-loading="TableLoading"
        class="flex-1"
        :data="HazardList"
        @selection-change="handleSelectionChange"
        body-class="tableBox"
        @sort-change="handleSort">
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column label="序号" width="50" align="center" type="index" />
        <el-table-column align="center" label="项目名称" prop="projectName" v-if="getTitleType('projectName')" />
        <el-table-column align="center" label="标段号" prop="orgCode" v-if="getTitleType('bidSectionName')" />
        <el-table-column label="隐患类别" align="center" prop="pdCategoryName" min-width="120" />
        <el-table-column label="隐患类型" align="center" prop="pdTypeName" min-width="120" />
        <el-table-column label="隐患描述" align="center" prop="description" width="200">
          <template #default="{ row }">
            <el-tooltip popper-style="width: 400px" :content="row?.description" placement="top">
              <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: default">
                {{ row?.description }}
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="依据" width="120" align="center" prop="basis">
          <template #default="{ row }">
            <el-tooltip popper-style="width: 400px" :content="row?.basis" placement="top">
              <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: default">
                {{ row?.basis || '-' }}
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="创建人" align="center" width="100">
          <template #default="{ row }">
            {{ row.createBy?.name ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" prop="createTime" width="180" sortable>
          <template #default="{ row }">
            {{ dayjs(row?.createTime).format('YYYY-MM-DD HH:mm:ss') }}
          </template>
        </el-table-column>
        <!-- <el-table-column label="备注" align="center" prop="remark">
          <template #default="{ row }">
            {{ row?.remark ?? '-' }}
          </template>
        </el-table-column> -->
        <el-table-column label="操作" fixed="right" align="center" width="200" class-name="small-padding fixed-width">
          <template #default="{ row }">
            <el-button
              v-permission="'system:hazard:edit'"
              v-if="getCurOrgAndProjectId(2, row)?.isOwnSection"
              link
              type="primary"
              @click="handleWriteHazard(row)">
              {{ BUTTON_TEXT_ENUM['EDIT'] }}
            </el-button>
            <el-button v-permission="'system:hazard:detail'" link type="primary" @click="handleDetail(row)"
              >{{ BUTTON_TEXT_ENUM['DETAIL'] }}
            </el-button>
            <el-button
              link
              type="danger"
              v-if="getCurOrgAndProjectId(2, row)?.isOwnSection"
              @click="handleDelete(row)"
              v-permission="'system:hazard:remove'"
              >{{ BUTTON_TEXT_ENUM['DELETE'] }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <BasePagination
        v-show="total > 0"
        :total="total"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        @change="() => handleQueryHazardList()" />
      <HazardDetail ref="HazardDetailRef" :hiddenDangersList="HiddenDangersList" />
      <HazardEdit ref="HazardEditRef" @init="handleQueryHazardList" :hiddenDangersList="HiddenDangersList" />
      <!-- <HazardImport ref="HazardImportRef" @init="handleQueryHazardList" /> -->
      <ImportDialog ref="HazardImportRef" title="导入隐患清单" :templateObj="templateObj" @submit="submitImport" />
    </div>
  </div>
</template>
<style scoped lang="scss">
.hazardBox {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

:deep(.el-card) {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  height: auto;
  max-height: 100%;
  overflow: hidden;

  .el-card__body {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;

    .tableBox {
      flex-grow: 1;
      overflow-y: auto; // 内容超出时显示滚动条
    }
  }
}
</style>
