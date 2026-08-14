<template>
  <DrawerDialog :model-value="drawerVisible" direction="rtl" close-on-click-modal append-to-body destroy-on-close @close="closePage">
    <template #header>
      <div class="flex justify-between">
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </div>
    </template>
    <el-form ref="formRef" :model="formInfo" :rules="rules" label-width="80px" label-position="top" style="margin: 0 50px">
      <el-row :gutter="40">
        <el-col :span="12">
          <el-form-item prop="month" label="月份">
            <el-date-picker
              :disabled="drawerType == 'detail'"
              style="width: 100%"
              value-format="YYYY-MM"
              :clearable="false"
              @change="updateRiskDate"
              format="YYYY-MM"
              v-model="formInfo.month"
              type="month"
              placeholder="请选择月份" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item prop="name" label="名称">
            <el-input :disabled="drawerType == 'detail'" v-model="formInfo.name" maxlength="50" show-word-limit placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item prop="list" label="风险辨识清单">
            <div style="width: 100%">
              <div class="flex gap-2 mb-[15px]" v-if="drawerType != 'detail'">
                <el-button type="primary" plain @click="showImportDialog()">风险辨识库导入</el-button>
              </div>
              <el-table :data="formInfo.list" :row-key="getRowKey" class="w-full">
                <el-table-column fixed align="center" label="风险代码" prop="code" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row.code ? row.code : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="风险名称" prop="auditStatus" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row.name ? row.name : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="风险点" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row?.point ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column align="center" label="所处位置" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row?.pathName ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column align="center" label="风险等级" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span :style="{ color: getLevelInfo(row?.level)?.bgColor || '' }">{{ getLevelInfo(row?.level)?.label || '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="可能导致的事故类型" width="200" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row?.accidentTypeName ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column align="center" label="管控措施" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row?.measure ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column align="center" label="责任部门" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row?.departmentName ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column align="center" label="责任人(管理人员)" show-overflow-tooltip width="150">
                  <template #default="{ row }">
                    {{ row?.managePersonNames || '-' }}
                  </template>
                </el-table-column>
                <el-table-column align="center" label="责任人(作业人员)" show-overflow-tooltip width="150">
                  <template #default="{ row }">
                    {{ row?.responsiblePersonNames || '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" fixed="right" align="center" min-width="150" v-if="drawerType != 'detail'">
                  <template #default="{ row, $index }">
                    <div class="flex items-center justify-center">
                      <el-button type="primary" link @click="showActionDialog(row, 'edit', $index)"> 编辑 </el-button>
                      <el-button type="danger" link @click="delRows(row, $index)"> 删除 </el-button>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer v-if="drawerType != 'detail'">
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="closePage()">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitData()">确认</el-button>
      </div>
    </template>
  </DrawerDialog>
  <!-- 风险辨识库导入 -->
  <importRiskDialog ref="importRiskDialogRef" @refreshData="addRiskList" />
  <!-- 新增/编辑条目 -->
  <riskDialog ref="riskDialogRef" @refreshData="addRiskList" />
</template>
<script setup>
import { ref, inject } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import riskDialog from './riskDialog.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import importRiskDialog from './importRiskDialog.vue';
import { getLevelInfo } from '../../constants';
import { updateDynamicIdentificationService, addDynamicIdentificationService, infoDynamicIdentificationService } from '@/data/riskSource/index';
const emit = defineEmits(['refreshData']);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const drawerVisible = ref(false);
const formInfo = ref({
  list: [],
});
const rules = {
  list: [{ required: true, message: '风险辨识清单不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  month: [{ required: true, message: '请选择月份', trigger: 'change' }],
};

//条目新增/编辑
const riskDialogRef = ref(null);
function showActionDialog(data, type, index) {
  riskDialogRef.value?.showDialog({ dataIndex: index, ...data }, type, 'dynamic');
}
//导入
const importRiskDialogRef = ref(null);
function showImportDialog() {
  let arr = [...formInfo.value.list];
  importRiskDialogRef.value.showDialog(arr, 'dynamic');
}
function getRowKey(row) {
  return row._index;
}
// 删除
function delRows(row, index) {
  ElMessageBox.confirm('是否确认删除?', '提示', { type: 'warning' }).then(() => {
    formInfo.value.list.splice(index, 1);
    ElMessage.success('删除成功!');
  });
}
// 风险月份更新
function updateRiskDate() {
  let dateArr = formInfo.value.month.split('-');
  let year = dateArr[0];
  let month = dateArr[1];
  formInfo.value.name = year + '年' + month + '月' + '风险辨识清单';
}
// 初始化日期
function initRiskDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份从0开始，需+1
  formInfo.value.month = `${year}-${month}`;
  formInfo.value.name = year + '年' + month + '月' + '风险辨识清单';
}
// 初始化页面数据
const drawerType = ref(null);
const submitLoading = ref(false);
// 获取风险清单列表
function addRiskList(dataList, type) {
  if (type == 'edit') {
    let data = dataList[0];
    formInfo.value.list[data.dataIndex] = { ...data };
  } else {
    formInfo.value.list = [...dataList, ...formInfo.value.list];
  }
}

//打开弹窗
function showDrawer(data, type) {
  drawerType.value = type;
  sectionInfo.value = getCurOrgAndProjectId(2);
  if (type == 'add') {
    initRiskDate();
  } else {
    getDetail(data.id);
  }
  drawerVisible.value = true;
}
function getDetail(id) {
  infoDynamicIdentificationService({ id }).then((res) => {
    formInfo.value = res.data?.data || {};
  });
}
// 关闭当前页
function closePage() {
  formInfo.value = {
    list: [],
  };
  drawerVisible.value = false;
}
const formRef = ref(null);
// 提交
function submitData() {
  formRef.value.validate((v) => {
    if (v) {
      let params = createParams();
      submitLoading.value = true;
      // 构建参数
      if (drawerType.value == 'add') {
        addDynamicIdentificationService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            drawerVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        updateDynamicIdentificationService(params)
          .then(() => {
            ElMessage.success('提交成功!');
            drawerVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      }
    }
  });
}
function createParams() {
  let { orgId, projectId } = sectionInfo.value;
  let params = { ...formInfo.value, orgId: formInfo.value?.orgId || orgId, projectId: formInfo.value.projectId || projectId };
  return params;
}
defineExpose({
  showDrawer,
});
</script>
<style lang="scss" scoped>
.riskPage {
  background-color: white;
  &_top {
    display: flex;
    justify-content: space-between;
    margin-bottom: 15px;
  }
  &_content {
    margin: 10px 0;
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    .riskRow {
      background-color: #f9f9f9;
      display: flex;
      padding: 10px;
      border-radius: 6px;
      align-items: center;
      justify-content: space-between;
      //   .left{
      //     width: 20%;
      //   }
      //   .action{
      //     width: 20%;
      //   }
      .content {
        flex: 1;
        display: flex;
        font-size: 14px;
        .riskItem {
          flex: 1;
        }
      }
    }
  }
  &_footer {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 10px;
  }
}
</style>
