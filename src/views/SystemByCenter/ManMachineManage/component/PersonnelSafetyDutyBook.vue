<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!--安全生产责任书-->
    <div class="pb-4" v-if="textType != 'details' && textType != 'archives'">
      <el-button type="primary" plain @click="briefingDrawerVisible('add')">新增</el-button>
    </div>
    <el-table v-loading="briefingTableLoading" :data="briefingTable" style="flex: 1" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" v-if="textType != 'archives'" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="项目名称" prop="projectName" v-if="textType == 'archives'" />
      <el-table-column align="center" label="标段号" prop="orgCode" v-if="textType == 'archives'" />
      <!-- <el-table-column align="center" label="告知日期" prop="recordDate" width="160">
        <template #default="{ row }">
          {{ dayjs(row.recordDate).format('YYYY-MM-DD') }}
        </template>
      </el-table-column> -->
      <el-table-column align="center" label="文件名" prop="fileName" width="460">
        <template #default="{ row }">
          <div class="text-[#3F97F8] cursor-pointer" @click="handlePreview(row.files?.[0]?.filePath)">
            {{ row.fileName }}
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建人" prop="createBy">
        <template #default="{ row }">
          {{ row.createBy?.name }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建时间" prop="createTime" />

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
      @change="getOccupationInfoListFunc"
      v-show="total > 0"
      v-model:page="exportParams.pageNumber"
      v-model:limit="exportParams.pageSize"
      :total="total">
    </BasePagination>
    <!-- 新增 编辑 详情  -->
    <DefaultDialog
      v-model="dialogVisible"
      :lock-scroll="false"
      :title="titleMap[titleValue]"
      destroy-on-close
      width="800px"
      :class="{ 'mh-[700px]': titleValue != 'detail' }"
      @close="dialogClosed">
      <div v-if="titleValue == 'detail'" v-loading="submitLoading">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4"> 名称：{{ detailInfo.fileName }} </el-col>
          <el-col :span="12" class="mb-4"> 施工人员：{{ detailInfo.fullName }} </el-col>
          <el-col :span="12" class="mb-4"> 作业工种：{{ detailInfo.occupationName }} </el-col>
          <el-col :span="12" class="mb-4"> 施工队伍负责人：{{ detailInfo.chargePersonName }} </el-col>
          <el-col :span="24">
            <p class="mb-2">安全生产责任书内容</p>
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
        <el-form ref="occupationInfoRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="名称">
                <el-input v-model="formInfo.fileName" placeholder="请输入名称" maxlength="50"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="施工人员" prop="fullName">
                <el-input v-model="formInfo.fullName" placeholder="请输入" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="作业工种" prop="occupationName">
                <el-input v-model="formInfo.occupationName" placeholder="请输入" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="施工队伍负责人" prop="chargePerson">
                <el-select clearable v-model="formInfo.chargePerson" placeholder="请选择">
                  <el-option v-for="item in personnelOptions" :key="item.id" :label="item.fullName" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="安全生产责任书内容" prop="content">
                <el-input
                  maxlength="10000"
                  show-word-limit
                  v-model="formInfo.content"
                  placeholder="请输入"
                  :autosize="{ minRows: 16, maxRows: 12 }"
                  type="textarea"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="titleValue != 'detail'">
          <el-button :disabled="submitLoading" @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { queryDocumentList } from '@/data/ManMachineManage/personnelFile';
import BasePagination from '@/components/base/BasePagination.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import {
  getContractionTeamList,
  orgPersonDetail,
  getDocumentAdd,
  getDocumentList,
  getDocumentUpdate,
  getDocumentDetail,
  getDocumentDelete,
  orgPersonQueryList,
  getLiabilityList,
} from '@/data/ManMachineManage/PersonnelManagementPage';
import { ref, onMounted, inject, computed } from 'vue';
import dayjs from 'dayjs';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { handlePreview } from '@/utils/file';
// import { useSectionStore } from '@/store/sectionStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const occupationInfoRef = ref(null);
const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const textType = inject('textType');
const personnelOptions = ref([]);
//获取这个人的单位下的人
const orgPersonQueryListFunc = async (params) => {
  orgPersonQueryList({
    orgIds: params ? [params] : [],
  }).then((res) => {
    // 过滤掉res.data.inOutStatus为OUT的数据
    personnelOptions.value = res.data.filter((item) => item.inOutStatus === 'IN');
  });
};
const personnelId = computed(() => props.fatherPersonnelId);
const briefingTableLoading = ref(false);
const dialogVisible = ref(false);
const submitLoading = ref(false);
const titleValue = ref('');
const titleMap = {
  edit: '编辑安全生产责任书',
  detail: '详情',
  add: '新增安全生产责任书',
};
const inTime = ref();
// 不能在进场时间 inTime之前
// const disabledDate = (time) => {
//   return dayjs(time).isBefore(dayjs(inTime.value).startOf('day'));
// };
const dialogClosed = () => {
  dialogVisible.value = false;
  formInfo.value = {};
};
const formInfo = ref({});
const rules = {
  recordDate: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  // fileName: [{ required: true, message: '请输入', trigger: 'blur' }],
  content: [{ required: true, message: '请输入安全生产责任书内容', trigger: 'blur' }],
  chargePerson: [{ required: true, message: '请选择施工队伍负责人', trigger: 'blur' }],
  occupationName: [{ required: true, message: '请选择工种', trigger: 'blur' }],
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
        type: 'SAFETY_PRODUCTION', //安全生产责任书
        ...formInfo.value,
      };
      submitLoading.value = true;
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
  getDocumentAdd(params).then((res) => {
    ElMessage.success(res.msg);
    submitLoading.value = false;
    dialogClosed();
    getOccupationInfoListFunc();
  });
};
//编辑
const editOccupationInfoFunc = (params) => {
  getDocumentUpdate(params).then((res) => {
    ElMessage.success(res.msg);
    submitLoading.value = false;
    dialogClosed();
    getOccupationInfoListFunc();
  });
};
const briefingDrawerVisible = (type, row) => {
  submitLoading.value = true;
  titleValue.value = type;
  if (titleValue.value == 'add') {
    formInfo.value.projectId = projectId || '';
    formInfo.value.orgId = orgId;
    orgPersonDetailFunc();
  }
  if (row) {
    formInfo.value.id = row.id;
    getOccupationInfoDetailFunc();
  }

  dialogVisible.value = true;
};
const constructionDeleteFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    briefingTableLoading.value = true;
    await getDocumentDelete(row.id).then((res) => {
      ElMessage.success(res.msg);
      if (textType.value == 'archives') {
        // 此时personnelId就是身份证号码 来源是 人员档案
        queryDocumentListFunc();
      } else {
        if (personnelId.value) {
          submitLoading.value = true;
          orgPersonDetailFunc();
          getOccupationInfoListFunc();
        }
      }
    });
  });
};
// 获取施工队伍列表,如需改动同步后端商议
const constructionTableFunc = () => {
  //获取列表
  getContractionTeamList({
    historical: 0,
    pageNumber: 1,
    pageSize: 10,
    personId: personnelId.value,
  }).then((res) => {
    // 赋值施工队伍负责人选项
    formInfo.value.chargePerson = res.data.rows.length > 0 && res.data.rows[0].responsibleId ? res.data.rows[0].responsibleId : ''; //默认第一个施工队伍的负责人
  });
};
// 获取人员信息
const detailInfo = ref({});
const orgPersonDetailFunc = () => {
  orgPersonDetail(personnelId.value).then((res) => {
    formInfo.value.fullName = res.data.fullName;
    formInfo.value.personId = personnelId.value;
    formInfo.value.occupationName = res.data.occupationName;
    formInfo.value.occupationId = res.data.occupationId; //工种ID
    inTime.value = res.data.inTime; //进场时间
    submitLoading.value = false;
    let workIds = '';
    if (res.data.occupationId) {
      workIds = res.data.occupationId.split(',');
    }
    orgPersonQueryListFunc(res.data.orgId);
    if (workIds) {
      getLiabilityListFunc(workIds);
    } else {
      ElMessage.error('请先设置作业工种');
    }
  });
};
// 获取工种责任制
const getLiabilityListFunc = (params) => {
  getLiabilityList({
    orgIds: [orgId],
    personId: projectId,
    workIds: params,
  }).then((res) => {
    formInfo.value.content = res.data
      .map((item) => {
        return item.liability;
      })
      .join(',');
  });
};
// 获取风险告知书详情
const getOccupationInfoDetailFunc = () => {
  getDocumentDetail(formInfo.value.id).then((res) => {
    if (titleValue.value == 'edit') {
      formInfo.value.projectId = res.data.projectId || '';
      formInfo.value.orgId = res.data.orgId;
      formInfo.value.fileName = res.data.fileName;
      formInfo.value.fullName = res.data.fullName;
      formInfo.value.chargePerson = res.data.chargePerson; //施工负责人
      formInfo.value.personId = personnelId.value;
      formInfo.value.occupationName = res.data.occupationName; //工种
      formInfo.value.occupationId = res.data.occupationId; //工种ID
      formInfo.value.recordDate = dayjs(res.data.recordDate).valueOf();
      formInfo.value.content = res.data.content;
      orgPersonQueryListFunc(res.data.orgId);
    } else {
      detailInfo.value = res.data;
    }

    submitLoading.value = false;
  });
};

// 获取风险告知书列表
const getOccupationInfoListFunc = () => {
  briefingTableLoading.value = true;

  getDocumentList({
    ...exportParams.value,
    historical: 0,
    personId: personnelId.value,
    type: 'SAFETY_PRODUCTION', //安全生产责任书
  }).then((res) => {
    briefingTableLoading.value = false;
    briefingTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
const queryDocumentListFunc = () => {
  briefingTableLoading.value = true;
  queryDocumentList({ idNo: personnelId.value, type: 'SAFETY_PRODUCTION' }).then((res) => {
    briefingTableLoading.value = false;
    briefingTable.value = res.data;
    total.value = 0;
  });
};
onMounted(() => {
  if (textType.value == 'archives') {
    // 此时personnelId就是身份证号码 来源是 人员档案
    queryDocumentListFunc();
  } else {
    if (personnelId.value) {
      submitLoading.value = true;
      orgPersonDetailFunc();
      getOccupationInfoListFunc();
      constructionTableFunc();
    }
  }
});
</script>

<style lang="scss" scoped></style>
