<template>
  <!-- 危化品使用--左侧列表 -->
  <div class="font-sans h-full">
    <div class="flex h-full">
      <div class="flex flex-col">
        <el-aside
          width="260px"
          style="background-color: rgba(247, 247, 247, 1); padding: 5px 13px"
          class="flex items-center justify-center flex-col rounded-md h-full w-full">
          <searchName
            v-model="usageLogName"
            class="rounded-se-xl py-3"
            :inputWidth="'100%'"
            hintText="请输入名称"
            style="width: 200px"
            @search-change="searchChange"
            @search-click="searchChange"></searchName>
          <el-button v-permission="'systemCenter:hazardousUse:add'" class="w-full" type="primary" @click="handleRename(null, 'add')"
            >新增使用记录</el-button
          >
          <el-scrollbar v-loading="addLoading" class="w-full pt-3">
            <template v-if="checkRecordList?.length > 0">
              <div
                class="text-sm mb-2 bg-[#fafbfb] rounded-md p-2 cursor-pointer"
                v-for="row in checkRecordList"
                :key="row.id"
                @click="handleItemClick(row)"
                :class="{ 'active-card': selectedId === row.id }">
                <div class="'flex flex-col justify-between gap-y-1'">
                  <div class="flex justify-between items-center mb-1">
                    <el-tooltip effect="dark" :content="`${row.usageLogName}`" placement="top-start">
                      <el-text class="name-truncate">
                        {{ row.usageLogName }}
                      </el-text>
                    </el-tooltip>
                    <el-tooltip trigger="click" placement="bottom" effect="light">
                      <template #content>
                        <div class="flex flex-col items-start gap-1">
                          <div>
                            <WithPermission :menu-code="'systemCenter:hazardousUse:reName'">
                              <el-button type="primary" link @click.stop="handleRename(row, 'edit')">重命名</el-button>
                            </WithPermission>
                          </div>
                          <div>
                            <!-- :disabled="!row.hcId" -->
                            <WithPermission :menu-code="'systemCenter:hazardousUse:export'">
                              <el-button type="primary" link @click.stop="customExport(row)">自定义导出</el-button>
                            </WithPermission>
                          </div>
                          <div>
                            <WithPermission :menu-code="'systemCenter:hazardousUse:del'">
                              <el-button type="danger" link @click.stop="handleDelete(row)">删除</el-button>
                            </WithPermission>
                          </div>
                        </div>
                      </template>
                      <el-icon :size="14" @click.stop>
                        <MoreFilled class="cursor-pointer" />
                      </el-icon>
                    </el-tooltip>
                  </div>
                </div>
              </div>
            </template>
            <template v-else>
              <el-empty :image-size="120" description="暂无数据" />
            </template>
          </el-scrollbar>
        </el-aside>
      </div>

      <el-container class="pl-10">
        <AirBottleUse @refreshList="getList" ref="airBottleUseRef" :selectedId="selectedId" :selectedHcId="selectedHcId"></AirBottleUse>
      </el-container>
    </div>

    <DefaultDialog destroy-on-close :show-close="true" :title="'重命名'" v-model="visible" @close="closeDialog" width="26%">
      <el-form ref="formRef" :model="form" label-position="top">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="usageLogName">
              <el-input maxlength="50" clearable v-model="editingRow.usageLogName" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer flex justify-center">
          <el-button @click="resetForm">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 自定义导出 -->
    <customExportDialog :custom-params="true" ref="customExportDialogRef" :configCode="curExportCode" />
  </div>
</template>
<script setup>
import WithPermission from '@/components/base/WithPermission.vue';
import { ref, onMounted, watch } from 'vue';
import searchName from '@/components/biz/inputSearch.vue';
import MoreFilled from '~icons/ep/more-filled';
// import dayjs from 'dayjs';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { getChemicalLogList, deleteChemicalLog, renameChemicalLog } from '@/data/hazardous/hazardous';
import AirBottleUse from './component/UseRecord/AirBottleUse.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const selectedHcId = ref(null);
const visible = ref(false);
const formRef = ref();
const selectedId = ref(null);
const airBottleUseRef = ref();

const initForm = {
  usageLogName: '', //记录名称
};
const form = ref({ ...initForm });
const editingRow = ref(null);
const usageLogName = ref('');

const checkRecordList = ref([]);

const searchChange = () => {
  getList();
};

// 新增检查记录
const handleRename = (row, type) => {
  module.value = type;
  if (row) {
    visible.value = true;
    editingRow.value = { ...row };
  } else {
    selectedId.value = null;
    if (!airBottleUseRef.value) return;
    airBottleUseRef.value.initAddForm();
    airBottleUseRef.value.queryChemicalsList();
  }
};
const module = ref('');
// 自定义导出
const customExportDialogRef = ref(null);
let curExportCode = ref(null);
let exportMap = {
  0: 'GCR_USE',
  1: 'HCR_USE',
  3: 'LGR_USE',
};
const customExport = (row) => {
  curExportCode.value = exportMap[row.chemicalsType];
  customExportDialogRef.value.showDialog([row], { id: row.id, hcId: row.hcId });
};

function handleItemClick(item) {
  selectedId.value = item.id;
  selectedHcId.value = item.hcId;
}

// 重命名表单
const resetForm = () => {
  visible.value = false;
  form.value = { ...initForm };
  if (!formRef.value) return;
  formRef.value.resetFields();
};

// 删除检查记录
async function handleDelete(row) {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    updateTrrLoading(async () => {
      await deleteChemicalLog([row.id]).then(() => {
        getList();
        ElMessage.success('删除成功');
        // selectedId.value = null;
      });
    });
  });
}

const closeDialog = () => {
  form.value.registrationName = '';
  resetForm();
};

// 使用记录列表查询
const getList = async () => {
  updateTrrLoading(async () => {
    const params = {
      orgId: orgId,
      projectId: projectId,
      orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
      usageLogName: usageLogName.value ? usageLogName.value : undefined,
    };
    const { data } = await getChemicalLogList(params);
    checkRecordList.value = (data || []).sort((a, b) => {
      return new Date(b.createTime) - new Date(a.createTime);
    });
    const oldSelectedId = selectedId.value;
    const existsInNewList = checkRecordList.value.some((item) => item.id === oldSelectedId);

    if (checkRecordList.value.length > 0) {
      let targetId;
      let targetHcId;
      if (module.value === 'add') {
        const latestItem = checkRecordList.value[0];
        targetId = latestItem.id;
        targetHcId = latestItem.hcId;
        module.value = '';
      } else if (oldSelectedId && existsInNewList) {
        const currentItem = checkRecordList.value.find((item) => item.id === oldSelectedId);
        targetId = currentItem.id;
        targetHcId = currentItem.hcId;
      } else {
        const firstItem = checkRecordList.value[0];
        targetId = firstItem.id;
        targetHcId = firstItem.hcId;
      }

      selectedId.value = targetId;
      selectedHcId.value = targetHcId;
    } else {
      selectedId.value = null;
      selectedHcId.value = null;
    }
  });
};

// 重命名检查记录
const submitForm = () => {
  formRef.value?.validate(() => {
    if (editingRow.value.usageLogName) {
      updateTrrLoading(async () => {
        if (editingRow.value.id) {
          await renameChemicalLog(editingRow.value).then(({ data }) => {
            if (data) {
              ElMessage.success('重命名成功');
              resetForm();
              getList();
            } else {
              ElMessage.error('操作失败！');
            }
          });
        }
      });
    } else {
      ElMessage.warning('请输入名称！');
    }
  });
};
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
.container {
  display: flex;
}
:deep(.el-space) {
  width: 100% !important;
}
:deep(.el-space__item) {
  width: 100% !important;
}
:deep(.el-input-number .el-input__inner) {
  text-align: left !important;
}
:deep(.search-input) {
  .el-input__wrapper {
    border-radius: 20px !important;
  }
}
.active-card {
  background-color: rgba(24, 144, 255, 0.0980392156862745);
}
.name-truncate {
  display: inline-block;
  max-width: 150px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.el-tooltip__popper {
  max-width: 300px;
  word-break: break-all;
}
</style>
