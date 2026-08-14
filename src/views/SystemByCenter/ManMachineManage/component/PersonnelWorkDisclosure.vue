<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!--工种交底-->
    <div class="pb-4">
      <el-button v-if="textType != 'details' && textType != 'archives'" type="primary" plain @click="briefingDrawerVisible('add')">新增</el-button>
      <el-button v-if="textType == 'archives'" type="primary" plain @click="exportExcel">导出</el-button>
      <el-button
        v-permission="'systemCenter:jobTypeBriefing:custom'"
        v-show="textType == 'details'"
        :disabled="selectionList?.length != 1"
        type="primary"
        plain
        @click="customExport"
        >自定义导出</el-button
      >
      <el-button
        v-permission="'systemCenter:jobTypeBriefing:customArchives'"
        v-show="textType == 'archives'"
        :disabled="selectionList?.length != 1"
        type="primary"
        plain
        @click="customExport"
        >自定义导出</el-button
      >
    </div>
    <el-table
      v-loading="briefingTableLoading"
      :data="briefingTable"
      style="flex: 1"
      row-key="id"
      class="w-full"
      @selection-change="planningSelectionChange">
      <el-table-column type="selection" width="55" v-if="textType != 'archives'" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="项目名称" prop="projectName" v-if="textType == 'archives'" />
      <el-table-column align="center" label="标段号" prop="orgCode" v-if="textType == 'archives'" />
      <el-table-column align="center" label="作业工种" prop="occupationName" width="360" show-overflow-tooltip />
      <el-table-column align="center" label="交底人" prop="userName" width="360" />
      <el-table-column align="center" label="交底日期" prop="provideDate">
        <template #default="{ row }">
          {{ dayjs(row.provideDate).format('YYYY-MM-DD') }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="接受交底人" prop="fullName" />

      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" :disabled="textType == 'details'" v-if="textType != 'archives'" @click="briefingDrawerVisible('edit', row)"
            >编辑</el-button
          >
          <el-button link type="primary" @click="briefingDrawerVisible('detail', row)">详情</el-button>
          <el-button
            link
            el-button
            type="danger"
            v-if="textType == 'archives'"
            v-permission="'system:peopleFile_delete'"
            @click="constructionDeleteFunc(row)"
            >删除</el-button
          >
          <el-button v-else link el-button type="danger" :disabled="textType == 'details'" @click="constructionDeleteFunc(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      v-model:page="exportParams.pageNumber"
      v-model:limit="exportParams.pageSize"
      :total="total"
      @change="getOccupationInfoListFunc">
    </BasePagination>
    <!-- 新增 编辑 详情  -->
    <DefaultDialog
      v-model="dialogVisible"
      :lock-scroll="false"
      :title="titleMap[titleValue]"
      destroy-on-close
      width="800px"
      :class="{ 'h-[700px]': titleValue != 'detail' }"
      @close="dialogClosed">
      <div v-if="titleValue == 'detail'" v-loading="submitLoading">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4"> 作业工种：{{ detailInfo.occupationName }} </el-col>
          <el-col :span="12"> 交底日期：{{ dayjs(detailInfo.provideDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12" class="mb-4"> 接受交底人：{{ detailInfo.fullName }} </el-col>
          <el-col :span="12"> 交底人：{{ detailInfo.userName }} </el-col>
          <el-col :span="24">
            <p class="mb-2">交底内容</p>
            <el-input
              class="w-100%"
              disabled
              maxlength="800"
              show-word-limit
              v-model="detailInfo.content"
              placeholder="请输入"
              :autosize="{ minRows: 18, maxRows: 20 }"
              type="textarea"></el-input>
          </el-col>
        </el-row>
      </div>
      <div v-else v-loading="submitLoading">
        <el-scrollbar height="560px">
          <el-form ref="occupationInfoRef" :model="formInfo" :rules="rules" label-position="top" class="mx-3">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="作业工种" prop="occupationName">
                  <el-input v-model="formInfo.occupationName" placeholder="请输入" disabled></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <!-- :disabled-date="disabledDate" -->
                <el-form-item label="交底日期" prop="provideDate">
                  <el-date-picker v-model="formInfo.provideDate" type="date" value-format="x" placeholder="请选择" class="!w-full" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="接受交底人" prop="fullName">
                  <el-input v-model="formInfo.fullName" placeholder="请输入" disabled></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="交底人" prop="identityId">
                  <el-select v-model="formInfo.identityId" placeholder="请选择">
                    <el-option v-for="item in personnelOptions" :key="item.id" :label="item.name" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="交底内容" prop="content">
                  <el-input
                    maxlength="10000"
                    show-word-limit
                    v-model="formInfo.content"
                    placeholder="请输入"
                    :autosize="{ minRows: 16, maxRows: 20 }"
                    type="textarea"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-scrollbar>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="titleValue != 'detail'">
          <el-button :disabled="submitLoading" @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 自定义导出 菜单的id跟自定义导出有关，因为自定义导出挂到了人员管理上面，所以只能写死参数 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'PERSONNELMANAGEMENTPAGE'" :customMenuId="'0a66ac0711a1f5af4f8d5ba52074c121'" />
  </div>
</template>

<script setup>
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { queryOccupationInfoList } from '@/data/ManMachineManage/personnelFile';
import {
  orgPersonDetail,
  getOccupationInfoAdd,
  getOccupationInfoList,
  occupationInfoUpdate,
  getOccupationInfoDetail,
  getOccupationInfoDelete,
  getOccupationOperationProcedure,
} from '@/data/ManMachineManage/PersonnelManagementPage';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { ref, onMounted, computed, inject } from 'vue';
import dayjs from 'dayjs';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
// import { useSectionStore } from '@/store/sectionStore';
const textType = inject('textType');
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const occupationInfoRef = ref(null);
const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const selectionList = ref([]);
const planningSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
};
const personnelId = computed(() => props.fatherPersonnelId);
const briefingTableLoading = ref(false);
const dialogVisible = ref(false);
const submitLoading = ref(false);
const titleValue = ref('');
const titleMap = {
  edit: '编辑工种交底',
  detail: '详情',
  add: '新增工种交底',
};
// const disabledDate = (time) => {
//   return dayjs(time).isBefore(dayjs().startOf('day'));
// };
const dialogClosed = () => {
  dialogVisible.value = false;
  formInfo.value = {};
};
const personnelOptions = ref([]);
const formInfo = ref({
  provideDate: dayjs().valueOf(),
});
const rules = {
  occupationName: [{ required: true, message: '请输入工种', trigger: 'blur' }],
  provideDate: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  identityId: [{ required: true, message: '请选择交底人', trigger: 'blur' }],
  content: [{ required: true, message: '请输入交底内容', trigger: 'blur' }],
};
const total = ref(0);
const exportParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const briefingTable = ref([]);
// 保存
const submitForm = () => {
  if (!occupationInfoRef.value) return;
  occupationInfoRef.value.validate(async (valid) => {
    if (valid) {
      let params = {
        // projectId: projectId || '',
        // orgId: orgId,
        ...formInfo.value,
      };
      submitLoading.value = true;
      // params.provideDate = dayjs(formInfo.value.provideDate).valueOf();
      if (!params.id) {
        addOccupationInfoFunc(params);
      } else {
        // 编辑
        editOccupationInfoFunc(params);
      }
    } else {
      // 表单验证失败，显示错误信息
      console.log('表单验证失败，显示错误信息');
    }
  });
};
// 新增
const addOccupationInfoFunc = (params) => {
  getOccupationInfoAdd(params).then((res) => {
    ElMessage.success(res.msg);
    submitLoading.value = false;
    dialogClosed();
    getOccupationInfoListFunc();
  });
};
//编辑
const editOccupationInfoFunc = (params) => {
  occupationInfoUpdate(params).then((res) => {
    ElMessage.success(res.msg);
    submitLoading.value = false;
    dialogClosed();
    getOccupationInfoListFunc();
  });
};
const briefingDrawerVisible = (type, row) => {
  submitLoading.value = true;
  titleValue.value = type;
  if (titleValue.value != 'detail') {
    orgPersonDetailFunc();
  }
  if (row) {
    formInfo.value.id = row.id;
    getOccupationInfoDetailFunc();
  }
  if (type == 'add') {
    formInfo.value.projectId = projectId || '';
    formInfo.value.orgId = orgId;
  }
  dialogVisible.value = true;
};
const constructionDeleteFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await getOccupationInfoDelete(row.id).then((res) => {
      briefingTableLoading.value = true;
      ElMessage.success(res.msg);
      if (textType.value == 'archives') {
        // 此时personnelId就是身份证号码 来源是 人员档案
        queryOccupationInfoListFunc();
        // getTeamFun();
      } else {
        if (personnelId.value) {
          submitLoading.value = true;
          // orgPersonDetailFunc();
          querySearchAsyncFunc();
          getOccupationInfoListFunc();
        }
      }
    });
  });
};
// 获取人员信息
const detailInfo = ref({});

const orgPersonDetailFunc = () => {
  orgPersonDetail(personnelId.value).then((res) => {
    formInfo.value.occupationName = res.data.occupationName;
    formInfo.value.occupationId = res.data.occupationId;
    formInfo.value.fullName = res.data.fullName;
    formInfo.value.personId = personnelId.value;
    if (titleValue.value == 'add') {
      getOccupationOperationProcedureFunc(res.data.orgId, res.data.projectId);
    }
    submitLoading.value = false;
  });
};
// 获取工种的操作规程
const getOccupationOperationProcedureFunc = (workOrgid, workProjectId) => {
  if (formInfo.value.occupationId) {
    let occupationIds = formInfo.value.occupationId.split(',');
    getOccupationOperationProcedure({ orgId: workOrgid, projectId: workProjectId, workTypeList: occupationIds }).then((res) => {
      formInfo.value.content = res.data.map((item) => item).join('\n');
    });
  }
};
// 获取工种交底详情
const getOccupationInfoDetailFunc = () => {
  getOccupationInfoDetail(formInfo.value.id).then((res) => {
    if (titleValue.value == 'edit') {
      formInfo.value.projectId = res.data.projectId || '';
      formInfo.value.orgId = res.data.orgId;
      formInfo.value.provideDate = dayjs(res.data.provideDate).valueOf();
      formInfo.value.identityId = res.data.identityId;
      formInfo.value.content = res.data.content;
    } else {
      detailInfo.value = res.data;
    }

    submitLoading.value = false;
  });
};

// 获取当前身份下的人员
const querySearchAsyncFunc = () => {
  getIdentityList({
    approveStatus: 'APPROVAL',
    orgId: orgId,
    status: 'ACTIVE',
    includeIdentityTypes: ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'],
  }).then((res) => {
    personnelOptions.value = res.rows;
    submitLoading.value = false;
  });
};
// 获取工种交底列表
const getOccupationInfoListFunc = () => {
  briefingTableLoading.value = true;

  getOccupationInfoList({
    historical: 0,
    personId: personnelId.value,
    ...exportParams.value,
  }).then((res) => {
    briefingTableLoading.value = false;
    briefingTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
// 档案的工种交底
const queryOccupationInfoListFunc = () => {
  briefingTableLoading.value = true;
  queryOccupationInfoList({ idNo: personnelId.value }).then((res) => {
    briefingTableLoading.value = false;
    briefingTable.value = res.data;
    total.value = 0;
  });
};
const exportExcel = () => {
  ElMessage.warning('功能开发中');
};
onMounted(() => {
  if (textType.value == 'archives') {
    // 此时personnelId就是身份证号码 来源是 人员档案
    queryOccupationInfoListFunc();
    // getTeamFun();
  } else {
    if (personnelId.value) {
      submitLoading.value = true;
      // orgPersonDetailFunc();
      querySearchAsyncFunc();
      getOccupationInfoListFunc();
    }
  }
});
</script>

<style lang="scss" scoped></style>
