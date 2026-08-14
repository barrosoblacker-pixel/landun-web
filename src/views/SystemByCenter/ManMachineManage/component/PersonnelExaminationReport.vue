<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 体检报告-->
    <div class="pb-4" v-if="textType != 'details' && textType != 'archives'">
      <el-button type="primary" plain @click="contractDrawerVisible('add')">新增体检报告</el-button>
    </div>
    <el-table v-loading="contractTableLoading" :data="contractTable" style="flex: 1" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="项目名称" prop="projectName" v-if="textType == 'archives'" />
      <el-table-column align="center" label="标段号" prop="orgCode" v-if="textType == 'archives'" />
      <el-table-column align="center" label="文件名称" prop="name">
        <template #default="{ row }">
          <div class="text-[#3F97F8] cursor-pointer" @click="handlePreview(row.files?.[0]?.filePath)">
            {{ row.name }}
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" label="体检机构" prop="examinationOrg">
        <template #default="{ row }">
          {{ row.examinationOrg || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="体检日期" prop="examinationDate">
        <template #default="{ row }">
          {{ dayjs(row.examinationDate).format('YYYY-MM-DD') }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="提交人" prop="createBy">
        <template #default="{ row }">
          {{ row.createBy?.name }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="提交时间" prop="createTime" width="200" />

      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" v-if="textType != 'archives'" :disabled="textType == 'details'" @click="contractDrawerVisible('edit', row)"
            >编辑</el-button
          >
          <el-button link type="primary" @click="contractDrawerVisible('detail', row)">详情</el-button>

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
      :class="{ 'h-[700px]': titleValue != 'detail' }"
      @close="dialogClosed">
      <div v-if="titleValue == 'detail'" v-loading="submitLoading">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4"> 文件名称：{{ detailInfo.name }} </el-col>
          <el-col :span="12" class="mb-4"> 体检机构：{{ detailInfo.examinationOrg || '-' }} </el-col>
          <el-col :span="12" class="mb-4"> 体检人：{{ detailInfo.fullName || '-' }} </el-col>
          <el-col :span="12"> 体检日期：{{ dayjs(detailInfo.examinationDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12" class="mb-4"> 提交人：{{ detailInfo.createBy?.name }} </el-col>
          <el-col :span="12"> 提交时间：{{ detailInfo.createTime }} </el-col>

          <el-col :span="24">
            <p class="mb-2">体检报告</p>
            <FileUpload
              :nameWidth="660"
              :showUpload="false"
              :org-id="orgId"
              :project-id="projectId || ''"
              :limit="1"
              :showDel="false"
              :show-tips="false"
              :file-type="['pdf']"
              v-model="detailInfo.files">
            </FileUpload>
          </el-col>
        </el-row>
      </div>
      <div v-else v-loading="submitLoading">
        <el-form ref="contractInfoRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="文件名称" prop="name">
                <el-input v-model="formInfo.name" placeholder="请输入" maxlength="50"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="体检机构" prop="examinationOrg">
                <el-autocomplete v-model="formInfo.examinationOrg" :fetch-suggestions="remoteCompany" clearable placeholder="请输入" />
                <!-- <el-input v-model="formInfo.examinationOrg" placeholder="请输入" maxlength="50"></el-input> -->
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="体检人" prop="fullName">
                <el-input v-model="formInfo.fullName" placeholder="请输入" disabled></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="体检日期" prop="examinationDate">
                <el-date-picker
                  v-model="formInfo.examinationDate"
                  type="date"
                  value-format="x"
                  placeholder="请选择"
                  class="!w-full"
                  @change="validateDate()" />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="体检报告上传" prop="fileList">
                <div style="line-height: 1.2">
                  <FileUpload
                    :customModule="'PHYSICAL_EXAMINATION'"
                    :nameWidth="660"
                    :showUploadBtn="formInfo?.fileList?.length < 1"
                    :org-id="orgId"
                    :project-id="projectId || ''"
                    :limit="1"
                    :show-tips="true"
                    :file-type="['pdf']"
                    v-model="formInfo.fileList">
                    <template #default>
                      <div class="w-[770px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                        <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                        <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                      </div>
                    </template>
                  </FileUpload>
                </div>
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
import { queryKeyWordsList } from '@/data/OperationManage/dataManage';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { queryHealthReportList } from '@/data/ManMachineManage/personnelFile';
import { handlePreview } from '@/utils/file';
import {
  getHealthExaminationUpdate,
  getHealthExaminationAdd,
  getHealthExaminationList,
  getHealthExaminationDelete,
  getHealthExaminationDetail,
  orgPersonDetail,
} from '@/data/ManMachineManage/PersonnelManagementPage';
import { ref, computed, inject, onMounted } from 'vue';
import dayjs from 'dayjs';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const personnelId = computed(() => props.fatherPersonnelId);
const textType = inject('textType');
const contractInfoRef = ref(null);
const validateDate = () => {
  if (formInfo.value.expirationDate) {
    if (formInfo.value.examinationDate > formInfo.value.expirationDate) {
      formInfo.value.expirationDate = '';
    }
  }
};
const contractTableLoading = ref(false);
const dialogVisible = ref(false);
const submitLoading = ref(false);
const titleValue = ref('');
const titleMap = {
  edit: '编辑体检报告',
  detail: '详情',
  add: '新增体检报告',
};
const detailInfo = ref({});
const dialogClosed = () => {
  dialogVisible.value = false;
  formInfo.value = {
    examinationDate: '',
    expirationDate: '',
    signDate: '',
    fileList: [],
  };
};
const formInfo = ref({
  fileList: [],
});
const rules = {
  name: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
  examinationDate: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  fileList: [{ required: true, message: '请上传文件', trigger: 'blur' }],
};
const total = ref(0);
const exportParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const contractTable = ref([]);

const contractDrawerVisible = (type, row) => {
  submitLoading.value = true;
  titleValue.value = type;
  if (titleValue.value == 'add') {
    formInfo.value.personId = personnelId.value;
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
const getOccupationInfoDetailFunc = () => {
  getHealthExaminationDetail(formInfo.value.id).then((res) => {
    if (titleValue.value == 'edit') {
      formInfo.value.fileList = res.data.files;

      formInfo.value.examinationDate = dayjs(res.data.examinationDate).valueOf(); //失效日期
      formInfo.value.projectId = res.data.projectId;
      formInfo.value.orgId = res.data.orgId;
      formInfo.value.name = res.data.name; //文件名称
      formInfo.value.fullName = res.data.fullName;
      formInfo.value.personId = res.data.personId;
      formInfo.value.examinationOrg = res.data.examinationOrg;
    } else {
      detailInfo.value = res.data;
    }
    submitLoading.value = false;
  });
};
// 获取人员信息
const orgPersonDetailFunc = () => {
  orgPersonDetail(personnelId.value).then((res) => {
    formInfo.value.fullName = res.data.fullName;
    formInfo.value.personId = personnelId.value;
    // formInfo.value.occupationId = res.data.occupationId; //工种ID
    // inTime.value = res.data.inTime; //进场时间
    submitLoading.value = false;
  });
};
// 保存
const submitForm = () => {
  if (!contractInfoRef.value) return;
  contractInfoRef.value.validate(async (valid) => {
    if (valid) {
      let params = {
        ...formInfo.value,
        fileIds: formInfo.value.fileList?.map((item) => item.id) || [],
      };
      delete params.fileList;

      submitLoading.value = true;
      if (!params.id) {
        addContractFunc(params);
      } else {
        // 编辑
        editContractFunc(params);
      }
    } else {
      // 表单验证失败，显示错误信息
      console.log('表单验证失败，显示错误信息');
    }
  });
};
// 新增
const addContractFunc = (params) => {
  getHealthExaminationAdd(params).then((res) => {
    ElMessage.success(res.msg);
    submitLoading.value = false;
    dialogClosed();
    getOccupationInfoListFunc();
  });
};
//编辑
const editContractFunc = (params) => {
  getHealthExaminationUpdate(params).then((res) => {
    ElMessage.success(res.msg);
    submitLoading.value = false;
    dialogClosed();
    getOccupationInfoListFunc();
  });
};
const constructionDeleteFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    contractTableLoading.value = true;
    await getHealthExaminationDelete(row.id).then((res) => {
      ElMessage.success(res.msg);
      if (textType.value == 'archives') {
        // 此时personnelId就是身份证号码 来源是 人员档案
        queryHealthReportListFunc();
      } else {
        if (personnelId.value) {
          getOccupationInfoListFunc();
        }
      }
    });
  });
};
// 列表
const getOccupationInfoListFunc = () => {
  contractTableLoading.value = true;
  getHealthExaminationList({
    ...exportParams.value,
    historical: 0,
    personId: personnelId.value,
  }).then((res) => {
    contractTableLoading.value = false;
    contractTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
const queryHealthReportListFunc = () => {
  contractTableLoading.value = true;
  queryHealthReportList({ idNo: personnelId.value }).then((res) => {
    contractTableLoading.value = false;
    contractTable.value = res.data;
    total.value = 0;
  });
};

// 体检机构
const remoteCompany = (queryString, cd) => {
  if (!queryString) {
    cd([]);
    return;
  }
  queryKeyWordsList({ keyWords: queryString, type: 'PERSON_HEALTH_EXAMINATION_ORG' })
    .then((res) => {
      cd(res.data);
    })
    .catch(() => {
      cd([]);
    });
};

onMounted(() => {
  if (textType.value == 'archives') {
    // 此时personnelId就是身份证号码 来源是 人员档案
    queryHealthReportListFunc();
  } else {
    if (personnelId.value) {
      getOccupationInfoListFunc();
    }
  }
});
</script>

<style lang="scss" scoped></style>
