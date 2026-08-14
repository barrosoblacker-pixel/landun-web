<template>
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :show-close="false">
      <template #header>
        <div style="display: flex; flex: 0 1 auto; align-items: center; gap: 5px; cursor: pointer" @click="drawerClosed">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
        <div class="m-auto">{{ curItemsInfo.name || '-' }}检测/验收结果</div>
      </template>
      <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item>
              <el-table :data="formInfo.checks" style="width: 100%" border>
                <el-table-column prop="name" label="指标类别" min-width="150" align="center" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row.category ? row.category : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="name" label="指标类型" min-width="150" show-overflow-tooltip align="center">
                  <template #default="{ row }">
                    <span>{{ row.type ? row.type : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="address" label="检测内容" align="center" min-width="180" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row.content ? row.content : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="address" label="标准" align="center" min-width="180" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row.standard ? row.standard : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="address" label="频率" align="center" min-width="180" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row.frequency ? row.frequency : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="address" label="方法" align="center" min-width="180" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row.method ? row.method : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="result" label="结果" align="center" class-name="result-height" min-width="180">
                  <template #default="{ row, $index }">
                    <el-form-item :prop="'checks.' + $index + '.results'" :rules="rules.results" label-width="0">
                      <el-input type="textarea" maxlength="800" v-model="row.results" placeholder="请输入" />
                    </el-form-item>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="验收位置/对象" prop="location">
              <el-input show-word-limit maxlength="50" v-model="formInfo.location" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检测/验收人员" prop="peopleName">
              <el-input
                @click="openSelectMeetingUser"
                v-model="formInfo.peopleName"
                placeholder="请选择"
                readonly
                style="width: 100%; cursor: pointer">
                <template #suffix>
                  <el-icon @click="openSelectMeetingUser" color="#3c9cfc" size="20"><CirclePlus /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input :rows="5" maxlength="800" show-word-limit type="textarea" v-model="formInfo.remark" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="drawerVisible = false">取 消</el-button>
          <el-button :loading="submitLoading" type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </DrawerDialog>
    <!-- 选人组件 -->
    <PersonnelSelection
      :model="'main'"
      :showSearchGroup="false"
      ref="selectUserByIdentityRef"
      :projectId="sectionInfo.projectId || orgList[0]?.projectId || ''"
      @confirm="handleResponsibleConfirm" />
    <!-- <selectUserByIdentity
      ref="selectUserByIdentityRef"
      :projectId="sectionInfo.projectId || orgList[0]?.projectId || ''"
      @confirm="handleResponsibleConfirm" /> -->
  </div>
</template>
<script setup>
import { ref, reactive, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { CirclePlus } from '@element-plus/icons-vue';
// import selectUserByIdentity from '@/components/biz/selectUserComponent/selectUserByIdentity.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import PersonnelSelection from '@/components/biz/PersonnelSelection/PersonnelSelection.vue';
const { orgList } = storeToRefs(useSectionStore());
import { addInspectionResultService, editInspectionResultService } from '@/data/safetyInspect/module/inspectResult';
const emit = defineEmits(['update']);
const props = defineProps({
  // 当前检测用表记录信息（左侧）
  inspectRecord: {
    type: Object,
    default: () => {},
  },
});
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const { userIdentity } = storeToRefs(useUserStore());
const formInfo = ref({
  checks: [],
});
const drawerVisible = ref(false);
const submitLoading = ref(false);
const rules = reactive({
  peopleName: [{ required: true, message: '请选择检测/验收人', trigger: 'blur' }],
  location: [{ required: true, message: '请输入验收位置/对象', trigger: 'change' }],
  results: [{ required: true, message: '请输入检测/验收结果', trigger: 'blur' }],
});
// 当前标段信息
let sectionInfo = ref(getCurOrgAndProjectId(2));
const selectedUserData = ref([]);
// 选择参会人员
const selectUserByIdentityRef = ref(null);
function openSelectMeetingUser() {
  selectUserByIdentityRef.value?.open(selectedUserData.value || []);
}
// 处理选人组件的确认事件
const handleResponsibleConfirm = (data) => {
  selectedUserData.value = JSON.parse(JSON.stringify(data.rawData));
  // 提交用 数组字符串
  formInfo.value.peopleName = data.displayText;
  let arr = data.rawData || [];
  // 提交人员参数构建
  formInfo.value.users = createUsers(arr);
};
//构建验收人员数据
function createUsers(arr) {
  return arr.map((item) => {
    // 标段信息-工人取当前身份的
    let orgInfo = item.isUser
      ? { orgId: item.orgId, projectId: item.projectId, supervisionId: item.supervisionId }
      : { orgId: userIdentity.value.orgId, projectId: userIdentity.value.projectId };
    return { id: item.id, fullName: item.name, isUser: item.isUser, identityId: item.id, ...orgInfo };
  });
}
const curItemsInfo = ref({}); //当前验收项目信息
const drawerType = ref(null);
// 抽屉-show
function openDrawer(obj, row, type) {
  drawerVisible.value = true;
  drawerType.value = type;
  curItemsInfo.value = obj;
  sectionInfo.value = getCurOrgAndProjectId(2);
  if (row?.id) {
    createDetailInfo(row);
  } else {
    formInfo.value.checks = obj?.contentList?.flat()?.map(({ id, results, ...rest }) => ({
      ...rest,
      contentId: id,
      results: '',
    }));
    // 新增时某人选中当前人
    selectedUserData.value = userIdentity.value ? [userIdentity.value] : [];
    formInfo.value.peopleName = userIdentity.value?.name || null;
    formInfo.value.users = createUsers(userIdentity.value ? [userIdentity.value] : []);
    formInfo.value.location = '';
    formInfo.value.remark = '';
  }
}
// 构建详情信息
function createDetailInfo(row) {
  // 深拷贝防止与子组件响应
  let obj = JSON.parse(JSON.stringify(row));
  formInfo.value = obj;
  // 验收人员回显
  formInfo.value.peopleName = formInfo.value?.itemAcceptanceUserList?.map((item) => item.fullName)?.join(',');
  let arr = formInfo.value.itemAcceptanceUserList?.map((item) => {
    return { ...item };
  });
  selectedUserData.value = arr.map((item) => {
    return { ...item, name: item.fullName, id: item.identityId };
  });
  formInfo.value.users = formInfo.value.itemAcceptanceUserList || [];
  // 验收内容列表
  formInfo.value.checks = obj?.checksList || [];
}
//抽屉关闭后
function drawerClosed() {
  formInfo.value = { checks: [] };
  selectedUserData.value = [];
  drawerVisible.value = false;
}
const formRef = ref(null);
/** 提交按钮 */
const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      submitLoading.value = true;
      if (drawerType.value == 'edit') {
        editInspectionResultService(params)
          .then(() => {
            drawerVisible.value = false;
            emit('update');
            ElMessage.success('操作成功!');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        addInspectionResultService(params)
          .then(() => {
            drawerVisible.value = false;
            emit('update');
            ElMessage.success('操作成功!');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      }
    }
  });
};
// 构建提交参数
function createParams() {
  let { orgId, projectId, supervisionId } = sectionInfo.value;
  let params = {
    ...formInfo.value,
    recordId: props.inspectRecord.id,
    itemId: curItemsInfo.value?.id,
    inspectId: curItemsInfo.value?.inspectId,
    orgId: formInfo.value.orgId || orgId,
    projectId: formInfo.value.projectId || projectId,
    supervisionId: formInfo.value.supervisionId || supervisionId,
  };
  delete params.checksList;
  return params;
}
defineExpose({
  openDrawer,
});
</script>
<style scoped lang="scss">
:deep(.el-input-number .el-input__inner) {
  text-align: left !important;
}
.result-height {
  height: 300px !important;
}
:deep(.el-table .el-form-item__error) {
  padding-top: 1px !important;
}
:deep(.el-table .el-form-item__content) {
  margin-bottom: 13px !important;
  margin-top: 13px !important;
}
</style>
