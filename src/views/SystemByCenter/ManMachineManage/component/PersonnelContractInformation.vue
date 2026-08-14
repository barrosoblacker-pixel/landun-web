<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 合同信息 -->
    <div class="pb-4" v-if="textType != 'details' && textType != 'archives'">
      <el-button type="primary" plain @click="contractDrawerVisible('add')">新增合同</el-button>
    </div>
    <el-table v-loading="contractTableLoading" :data="contractTable" style="flex: 1" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" v-if="textType != 'archives'" />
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
      <el-table-column align="center" label="提交人" prop="createBy">
        <template #default="{ row }">
          {{ row.createBy?.name }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="提交时间" prop="createTime" width="200" />
      <el-table-column align="center" label="生效日期" prop="effectiveDate">
        <template #default="{ row }">
          {{ dayjs(row.effectiveDate).format('YYYY-MM-DD') }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="失效日期" prop="expirationDate">
        <template #default="{ row }">
          {{ dayjs(row.expirationDate).format('YYYY-MM-DD') }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="合同状态" prop="orgCode">
        <template #default="{ row }">
          <DictTag round :options="optionsStatus" :value="contractStatusFunc(row.expirationDate)" />
        </template>
      </el-table-column>

      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" v-if="textType != 'archives'" :disabled="textType == 'details'" @click="contractDrawerVisible('edit', row)"
            >编辑</el-button
          >
          <el-button link type="primary" v-if="textType == 'archives'" @click="downloadFn(row.files?.[0]?.filePath)">下载</el-button>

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
          <el-col :span="12" class="mb-4"> 生效日期：{{ dayjs(detailInfo.effectiveDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12"> 失效日期：{{ dayjs(detailInfo.expirationDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12"> 签订日期：{{ dayjs(detailInfo.signDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12" class="mb-4"> 提交人：{{ detailInfo.createBy?.name }} </el-col>
          <el-col :span="12" class="mb-4"> 提交时间：{{ detailInfo.createTime }} </el-col>

          <el-col :span="24">
            <p class="mb-2">合同</p>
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
              <el-form-item label="生效日期" prop="effectiveDate">
                <el-date-picker
                  v-model="formInfo.effectiveDate"
                  type="date"
                  value-format="x"
                  placeholder="请选择"
                  class="!w-full"
                  @change="validateDate()" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="失效日期" prop="expirationDate">
                <el-date-picker
                  :disabled-date="disabledDate"
                  v-model="formInfo.expirationDate"
                  @change="validateDate()"
                  type="date"
                  value-format="x"
                  placeholder="请选择"
                  class="!w-full" />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="签订日期" prop="signDate">
                <el-date-picker v-model="formInfo.signDate" type="date" value-format="x" placeholder="请选择" class="!w-full" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="合同上传" prop="fileList">
                <div style="line-height: 1.2">
                  <FileUpload
                    :customModule="'CONTRACT_SHOW'"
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
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { queryContractList } from '@/data/ManMachineManage/personnelFile';
import { handlePreview } from '@/utils/file';
import DictTag from '@/components/base/DictTag.vue';
import { downloadFileByName } from '@/utils/utils';
import {
  getContractUpdate,
  getContractAdd,
  getContractList,
  getContractDelete,
  getContractDetail,
} from '@/data/ManMachineManage/PersonnelManagementPage';
import { ref, inject, computed, onMounted } from 'vue';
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
const textType = inject('textType');
const personnelId = computed(() => props.fatherPersonnelId);

const contractInfoRef = ref(null);
const disabledDate = (time) => {
  if (formInfo.value.effectiveDate) {
    return dayjs(time).isBefore(dayjs(formInfo.value.effectiveDate).startOf('day'));
  }
};
const validateDate = () => {
  if (formInfo.value.expirationDate) {
    if (formInfo.value.effectiveDate > formInfo.value.expirationDate) {
      formInfo.value.expirationDate = '';
    }
  }
};
const contractStatusFunc = (invalid) => {
  // effectiv生效 invalid失效。 当前日期大于失效 返回 2
  if (Date.now() >= new Date(invalid).getTime()) {
    return 2;
  } else {
    return 1;
  }
};
//  签订日期应该在生效日期之前也不能等于生效日期
// const validateSignDate = (time) => {
//   if (formInfo.value.effectiveDate) {
//     return dayjs(time).isSameOrAfter(dayjs(formInfo.value.effectiveDate).startOf('day'), 'day');
//   } else {
//     formInfo.value.signDate = '';
//   }
// };
const optionsStatus = [
  { label: '有效', value: '1', elTagType: 'success' },
  { label: '失效', value: '2', elTagType: 'danger' },
];
// 下载文件
function downloadFn(file) {
  downloadFileByName(file);
}
const contractTableLoading = ref(false);
const dialogVisible = ref(false);
const submitLoading = ref(false);
const titleValue = ref('');
const titleMap = {
  edit: '编辑合同',
  detail: '详情',
  add: '新增合同',
};
const detailInfo = ref({});
const dialogClosed = () => {
  dialogVisible.value = false;
  formInfo.value = {
    effectiveDate: '',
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
  effectiveDate: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  expirationDate: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  signDate: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  fileList: [{ required: true, message: '请上传文件', trigger: 'blur' }],
};
const total = ref(0);
const exportParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const contractTable = ref([]);

const contractDrawerVisible = (type, row) => {
  // submitLoading.value = true;
  titleValue.value = type;
  if (titleValue.value == 'add') {
    formInfo.value.personId = personnelId.value;
    formInfo.value.projectId = projectId || '';
    formInfo.value.orgId = orgId;
  }
  if (row) {
    formInfo.value.id = row.id;
    getOccupationInfoDetailFunc();
  }

  dialogVisible.value = true;
};
const getOccupationInfoDetailFunc = () => {
  getContractDetail(formInfo.value.id).then((res) => {
    if (titleValue.value == 'edit') {
      formInfo.value.fileList = res.data.files;
      formInfo.value.signDate = dayjs(res.data.signDate).valueOf(); //签订日期
      formInfo.value.effectiveDate = dayjs(res.data.effectiveDate).valueOf(); //生效日期
      formInfo.value.expirationDate = dayjs(res.data.expirationDate).valueOf(); //失效日期
      formInfo.value.projectId = res.data.projectId;
      formInfo.value.orgId = res.data.orgId;
      formInfo.value.name = res.data.name; //合同名称
      formInfo.value.personId = res.data.personId;
    } else {
      detailInfo.value = res.data;
    }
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
  getContractAdd(params).then((res) => {
    ElMessage.success(res.msg);
    submitLoading.value = false;
    dialogClosed();
    getOccupationInfoListFunc();
  });
};
//编辑
const editContractFunc = (params) => {
  getContractUpdate(params).then((res) => {
    ElMessage.success(res.msg);
    submitLoading.value = false;
    dialogClosed();
    getOccupationInfoListFunc();
  });
};
const constructionDeleteFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    contractTableLoading.value = true;
    await getContractDelete(row.id).then((res) => {
      ElMessage.success(res.msg);
      if (textType.value == 'archives') {
        // 此时personnelId就是身份证号码 来源是 人员档案
        queryContractListFunc();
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
  getContractList({
    ...exportParams.value,
    historical: 0,
    personId: personnelId.value,
  }).then((res) => {
    contractTableLoading.value = false;
    contractTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
const queryContractListFunc = () => {
  contractTableLoading.value = true;
  queryContractList({ idNo: personnelId.value }).then((res) => {
    contractTableLoading.value = false;
    contractTable.value = res.data;
    total.value = 0;
  });
};
onMounted(() => {
  if (textType.value == 'archives') {
    // 此时personnelId就是身份证号码 来源是 人员档案
    queryContractListFunc();
  } else {
    if (personnelId.value) {
      getOccupationInfoListFunc();
    }
  }
});
</script>

<style lang="scss" scoped></style>
