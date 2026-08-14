<template>
  <!-- 危化品登记--左侧列表 -->
  <div class="font-sans h-full">
    <div class="flex h-full">
      <div class="flex flex-col">
        <el-aside
          style="background-color: rgba(247, 247, 247, 1); padding: 0 13px"
          class="flex items-center justify-center flex-col rounded-md h-full w-full max-w-[260px]">
          <searchName
            v-model="registrationName"
            class="rounded-se-xl py-3"
            hintText="名称"
            style="width: 200px"
            @search-change="searchChange"
            @search-click="searchChange"></searchName>
          <el-button class="w-full" v-permission="'systemCenter:hazardousRegister:add'" type="primary" @click="handleRename(null, 'add')"
            >新增危化品登记</el-button
          >
          <el-scrollbar max-height="100%" class="w-full pt-3" v-loading="addLoading">
            <template v-if="checkRecordList?.length > 0">
              <div
                class="text-sm mb-2 bg-[#fafbfb] rounded-md p-2 cursor-pointer"
                v-for="row in checkRecordList"
                :key="row.id"
                @click="handleItemClick(row)"
                :class="{ 'active-card': selectedId === row.id }">
                <div class="'flex flex-col justify-between gap-y-1'">
                  <div class="flex justify-between items-center mb-1">
                    <el-tooltip effect="dark" :content="`${row.registrationName}`" placement="top-start">
                      <el-text class="name-truncate">
                        {{ row.registrationName }}
                      </el-text>
                    </el-tooltip>
                    <el-tooltip trigger="click" placement="bottom" effect="light">
                      <template #content>
                        <div class="flex flex-col items-start gap-1">
                          <div>
                            <WithPermission :menu-code="'systemCenter:hazardousRegister:reName'">
                              <el-button type="primary" link @click.stop="handleRename(row, 'edit')">重命名</el-button>
                            </WithPermission>
                          </div>
                          <div>
                            <WithPermission :menu-code="'systemCenter:hazardousRegister:export'">
                              <el-button :disabled="!row.hcId" type="primary" link @click.stop="openDetail(row)">自定义导出</el-button>
                            </WithPermission>
                          </div>
                          <div>
                            <WithPermission :menu-code="'systemCenter:hazardousRegister:del'">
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
      <el-container class="px-10">
        <HazardousChemicalsRegister @refreshList="getList" ref="hazardousChemicalsRegisterRef" :selectedId="selectedId" />
      </el-container>
    </div>

    <DefaultDialog destroy-on-close :show-close="true" :title="'重命名'" v-model="visible" @close="closeDialog" width="26%" lock-scroll>
      <el-form ref="formRef" :model="form" label-position="top" class="font-norma" v-loading="loading">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="registrationName">
              <el-input clearable maxlength="50" v-model="editingRow.registrationName" placeholder="请输入" />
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
    <customExportDialog ref="customExportDialogRef" :configCode="curExportCode" />
  </div>
</template>
<script setup>
import WithPermission from '@/components/base/WithPermission.vue';
import { ref, onMounted, watch } from 'vue';
import MoreFilled from '~icons/ep/more-filled';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import searchName from '@/components/biz/inputSearch.vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getRegistrationList, deleteRegistration, renameRegistration } from '@/data/hazardous/hazardous';
import HazardousChemicalsRegister from './component/Registration/HazardousChemicalsRegister.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { loading: loading, wrapLoading: wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
const selectedId = ref(null);
const visible = ref(false);
const formRef = ref();
const initForm = {
  registrationName: '', //记录名称
  hcId: '',
};

const module = ref('');

const editingRow = ref(null);
const hazardousChemicalsRegisterRef = ref();
const form = ref({ ...initForm });
const registrationName = ref('');

const checkRecordList = ref([]);
const getOrgIds = () => (orgList.value?.length ? orgList.value.map((item) => item.id).filter(Boolean) : undefined);

const closeDialog = () => {
  form.value.registrationName = '';
  resetForm();
};
let curExportCode = ref(null);
let exportMap = {
  0: 'GCR',
  1: 'HCR',
  3: 'LGR',
};
// 自定义导出
const customExportDialogRef = ref(null);
const openDetail = (row) => {
  curExportCode.value = exportMap[row.chemicalsType];
  customExportDialogRef.value.showDialog([row]);
};

// 新增检查记录
const handleRename = (row, type) => {
  module.value = type;
  if (row) {
    visible.value = true;
    editingRow.value = { ...row };
  } else {
    selectedId.value = null;
    if (!hazardousChemicalsRegisterRef.value) return;
    hazardousChemicalsRegisterRef.value.initAddForm();
  }
};

const searchChange = () => {
  getList();
};

const resetForm = () => {
  form.value.registrationName = '';
  visible.value = false;
  if (!formRef.value) return;
  formRef.value.resetFields();
};

// 删除检查记录
async function handleDelete(row) {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    updateTrrLoading(async () => {
      await deleteRegistration([row.id]).then(() => {
        getList();
        ElMessage.success('删除成功');
        selectedId.value = '';
      });
    });
  });
}

function handleItemClick(item) {
  selectedId.value = item.id;
}

// 更新危化品登记列表
const getList = () => {
  updateTrrLoading(async () => {
    const params = {
      orgId: orgId,
      projectId: projectId,
      // 标段列表由全局筛选异步写入，未初始化时不传 orgIds，避免首次进入页面报错。
      orgIds: getOrgIds(),
      registrationName: registrationName.value ? registrationName.value : undefined,
    };
    const { data } = await getRegistrationList(params);
    checkRecordList.value = data || [];
    const oldSelectedId = selectedId.value;
    const existsInNewList = checkRecordList.value.some((item) => item.id === oldSelectedId);
    if (checkRecordList.value.length > 0) {
      if (module.value === 'add') {
        selectedId.value = checkRecordList.value[0].id;
        module.value = '';
      } else if (module.value === '') {
        selectedId.value = checkRecordList.value[0].id;
      } else if (oldSelectedId && existsInNewList) {
        selectedId.value = oldSelectedId;
      } else {
        selectedId.value = checkRecordList.value[0].id;
      }
    } else {
      selectedId.value = null;
      if (hazardousChemicalsRegisterRef.value) {
        hazardousChemicalsRegisterRef.value.resetDrawer();
      }
    }
  });
};

// 重命名
const submitForm = () => {
  formRef.value?.validate(() => {
    if (editingRow.value.registrationName) {
      wrapLoading(async () => {
        if (editingRow.value.id) {
          const { code } = await renameRegistration(editingRow.value);
          if (code === 200) {
            visible.value = false;
            getList();
          }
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
    // height: 30px;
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
