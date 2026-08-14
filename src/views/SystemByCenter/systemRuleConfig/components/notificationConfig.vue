<template>
  <div class="flex flex-col h-full w-full pl-4">
    <div class="flex items-center justify-between">
      <div>
        <el-button v-show="sectionInfo.isOwnSection" type="primary" plain @click="addNotification()">新增</el-button>
        <el-button v-show="sectionInfo.isOwnSection" type="primary" plain @click="replacePersonnel()" :disabled="notificationList.length == 0"
          >批量更换人员</el-button
        >
      </div>
      <inputSearch
        v-model="keyWord"
        input-width="200px"
        hintText="模块/通知事项/姓名"
        @search-change="getList()"
        @search-click="getList()"></inputSearch>
    </div>

    <el-scrollbar class="flex-1 overflow-auto" v-loading="loading">
      <div
        class="cursor-pointer w-full flex bg-[#F8F8F8] rounded-[12px] p-4 justify-between items-center mt-4"
        v-for="row in notificationList"
        :key="row.id">
        <div class="w-[94%]" @click.stop="addNotification('详情', row)">
          <div class="grid grid-cols-2 md:grid-cols-3 w-full mb-[6px]">
            <div class="w-[100%] overflow-hidden whitespace-nowrap text-ellipsis pr-10px">模块：{{ row.moduleName }}</div>
            <!-- 超出显示点点点 -->
            <div class="w-[100%] overflow-hidden whitespace-nowrap text-ellipsis pr-10px">通知事项：{{ row.content }}</div>
            <div class="w-[100%] overflow-hidden whitespace-nowrap text-ellipsis pr-10px" v-if="row.remark">时间配置：{{ row.remark }}</div>
          </div>
          <div>
            <div>
              通知人员：
              <span v-if="!row.users?.length">-</span>
              <span v-for="item in row.users" :key="item.id">{{ item.orgCode }}-{{ item.fullName }}（{{ item.deptName }}/{{ item.postName }}） </span>
            </div>
          </div>
        </div>
        <div>
          <el-button link type="primary" @click="addNotification('编辑', row)" v-show="sectionInfo.isOwnSection">编辑</el-button>
          <el-button link type="danger" @click="deleteNotification(row.id)" v-show="sectionInfo.isOwnSection">删除</el-button>
        </div>
      </div>
      <div v-if="notificationList.length === 0">
        <el-empty description="暂无数据" />
      </div>
    </el-scrollbar>

    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :page-sizes="defaultPageSizes"
      :total="total"
      @change="getList" />
    <notificationDialog ref="notificationDialogRef" @refresh="getList"></notificationDialog>

    <!-- 更换人员弹窗 -->
    <DefaultDialog title="更换人员" v-model="replacePersonnelDialogVisible" width="600px" append-to-body @close="cancel" destroy-on-close>
      <el-form ref="personnelFormRef" :model="personnelForm" label-position="top">
        <el-form-item label="更换前人员" prop="oldUserId" :rules="[{ required: true, message: '请选择', trigger: 'blur' }]">
          <el-select v-model="personnelForm.oldUserId" placeholder="请选择">
            <el-option v-for="item in userList" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="更换后人员" prop="replaceIds" :rules="[{ required: true, message: '请选择', trigger: 'blur' }]">
          <template #label>
            <span>更换后人员</span>
            <span class="text-[#939393] text-[12px]"> 仅配置人员可收到消息提醒</span>
          </template>
          <el-select v-model="personnelForm.replaceIds" placeholder="请选择" multiple>
            <el-option v-for="item in userList" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitOperateForm">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { defaultPageSizes } from '@/constants/app';
import notificationDialog from './notificationDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import inputSearch from '@/components/biz/inputSearch.vue';
import { notificationQueryList, notificationDelete, notificationReplacePersonnel } from '@/data/systemRuleConfig/notificationConfig';
import { ref, onMounted, inject, watch } from 'vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { userIdentity } = storeToRefs(useUserStore());
const { orgList, projectId: sectionProjectId, sectionId } = storeToRefs(useSectionStore());
const { orgId, projectId: userProjectId } = userIdentity.value;
const paginationParams = ref({
  pageNumber: 1,
});
const total = ref(0);
const keyWord = ref('');
const notificationDialogRef = ref(null);
// 新增通知
const addNotification = (rowTeyp, row) => {
  if (row) {
    notificationDialogRef.value.openDialog(rowTeyp, row);
  } else {
    notificationDialogRef.value.openDialog('新增');
  }
};
const loading = ref(false);
// 查询通知列表
const notificationList = ref([]);
const getList = async () => {
  loading.value = true;
  const res = await notificationQueryList({
    ...paginationParams.value,
    // orgId: sectionId.value,
    orgIds: orgList.value.map((item) => item.id),
    projectId: userProjectId,
    likeName: keyWord.value,
  });
  if (res.code === 200) {
    notificationList.value = res.data.rows || [];
    total.value = res.data.total || 0;
  }
  loading.value = false;
};
const personnelFormRef = ref(null);
const personnelForm = ref({});
// 批量更换人员
const replacePersonnel = () => {
  // notificationDialogRef.value.openDialog('批量更换人员');
  replacePersonnelDialogVisible.value = true;
  querySearchAsync();
};
const replacePersonnelDialogVisible = ref(false);
// 取消更换人员
const cancel = () => {
  replacePersonnelDialogVisible.value = false;
  personnelForm.value = {};
};
// 提交更换人员
const submitOperateForm = async () => {
  await personnelFormRef.value.validate();

  personnelForm.value.replaceUsers = personnelForm.value.replaceIds.map((item) => ({
    identityId: item,
    fullName: userList.value.find((user) => user.id === item)?.name || '',
  }));
  const { replaceIds, ...rest } = personnelForm.value;
  notificationReplacePersonnel(rest).then((res) => {
    ElMessage.success(res.msg);
    getList();
    replacePersonnelDialogVisible.value = false;
    personnelForm.value = {};
  });
};
// 查询当前参见三方单位下的人员
const userList = ref([]);
const querySearchAsync = async () => {
  const res = await getIdentityList({
    approveStatus: 'APPROVAL',
    orgId: orgId,
    status: 'ACTIVE',
    includeIdentityTypes: ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'],
  });
  userList.value = res.rows || [];
};
// 删除
const deleteNotification = async (id) => {
  ElMessageBox.confirm('确定删除吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const res = await notificationDelete({
      id: id,
    });
    if (res.code === 200) {
      ElMessage.success(res.msg);
      getList();
    }
  });
};
onMounted(() => {
  getList();
});
// 监听组织列表变化（下拉选择的标段变化） sectionProjectId
watch(
  [() => sectionProjectId.value, () => sectionId.value],
  () => {
    // 同步按钮状态 - 非自己所在的标段或监管单位 不显示
    sectionInfo.value = getCurOrgAndProjectId(2);
    // 刷新配置列表
    getList();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
</style>
