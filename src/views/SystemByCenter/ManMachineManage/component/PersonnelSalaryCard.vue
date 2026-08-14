<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 工资卡信息 -->
    <div class="pb-4" v-if="textType != 'details' && textType != 'archives'">
      <el-button type="primary" plain @click="holdCertificateDrawerVisible('add')">新增</el-button>
    </div>
    <el-table v-loading="holdCertificateTableLoading" :data="holdCertificateTable" style="flex: 1" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" v-if="textType != 'archives'" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="项目名称" prop="projectName" v-if="textType == 'archives'" />
      <el-table-column align="center" label="标段号" prop="orgCode" v-if="textType == 'archives'" />
      <el-table-column align="center" label="工资卡号码" prop="cardNo" width="360" show-overflow-tooltip />
      <el-table-column align="center" label="开户行" prop="bankName" />
      <el-table-column align="center" label="照片" prop="photos">
        <template #default="{ row }">
          <p class="text-[#1A76D8] cursor-pointer" @click="previewFunc('detail', row)">查看</p>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            :disabled="textType == 'details'"
            v-if="textType != 'archives'"
            @click="holdCertificateDrawerVisible('edit', row)"
            >编辑</el-button
          >
          <el-button link type="primary" @click="holdCertificateDrawerVisible('detail', row)">详情</el-button>

          <el-button
            link
            el-button
            type="danger"
            v-if="textType == 'archives'"
            v-permission="'system:peopleFile_delete'"
            @click="constructionDeleteFunc(row)"
            >删除</el-button
          >
          <el-button link el-button type="danger" v-if="textType != 'details' && textType != 'archives'" @click="constructionDeleteFunc(row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="getCertificationInfoListFunc"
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
      :class="{ 'h-[600px]': titleValue != 'detail' }"
      @close="dialogClosed">
      <div v-if="titleValue == 'detail'" v-loading="submitLoading">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4"> 工资卡号：{{ detailInfo.cardNo || '-' }} </el-col>
          <el-col :span="12"> 开户行：{{ detailInfo.bankName || '-' }} </el-col>
          <el-col :span="12"> 创建人：{{ detailInfo?.createBy?.name || '-' }} </el-col>
          <el-col :span="12" class="mb-4">创建时间：{{ detailInfo.createTime }} </el-col>
          <el-col :span="12">
            <p class="mb-4">银行卡照片</p>
            <div
              v-if="detailInfo.photos?.length > 0"
              class="frontPictureImg w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden">
              <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(detailInfo.photos[0].filePath)"></el-image>
              <div
                class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                <span class="text-white font-bold text-lg">
                  <el-icon @click="previewFunc('detail', detailInfo)" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                </span>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
      <div v-else v-loading="submitLoading">
        <el-form ref="certificateRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="银行卡照片" prop="photos">
                <template #label
                  >银行卡照片<span style="color: #999999; font-size: 13px; font-weight: 400"> 支持上传.jpg.jpeg.png文件格式</span>
                </template>
                <FileUpload
                  v-if="formInfo.photos.length == 0"
                  v-model="formInfo.photos"
                  @on-success="handleUploadSuccess"
                  :org-id="orgId"
                  :project-id="projectId || ''"
                  :nameWidth="430"
                  :limit="1"
                  :file-type="['jpg', 'jpeg', 'png']">
                  <template #default>
                    <div class="w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] flex flex-col justify-center">
                      <div class="flex flex-col items-center">
                        <el-icon color="#0079fd" size="22px"><Plus /></el-icon>
                        <p class="text-[#0079fd]">请在此上传照片，将自动识别信息内容</p>
                      </div>
                    </div>
                  </template>
                </FileUpload>
                <div
                  v-if="formInfo.photos.length > 0"
                  class="frontPictureImg w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden">
                  <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(formInfo.photos[0].filePath)"></el-image>
                  <div
                    class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                    <span class="text-white font-bold text-lg">
                      <el-icon @click="previewFunc('add')" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                      <el-icon @click="deleteImgFunc()" class="cursor-pointer"><Delete /></el-icon>
                    </span>
                  </div>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="识别结果" prop="discernResult">
                <div class="w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px]" style="overflow-y: auto">
                  <p v-for="(item, index) in formInfo.discernResult" :key="index">{{ index + 1 }}、{{ item.words }}</p>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="开户行" prop="bankName">
                <el-autocomplete v-model="formInfo.bankName" :fetch-suggestions="remoteCompany" clearable placeholder="请输入" />
                <!-- <el-input v-model="formInfo.bankName" placeholder="请输入" maxlength="50"></el-input> -->
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="工资卡号" prop="cardNo">
                <el-input v-model="formInfo.cardNo" placeholder="请输入" maxlength="50"></el-input>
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
    <!-- 预览 -->
    <el-image-viewer v-if="showPreview" :url-list="srcList" @close="showPreview = false" />
  </div>
</template>

<script setup>
import { queryKeyWordsList } from '@/data/OperationManage/dataManage';

import { ref, onMounted, computed, inject } from 'vue';
import { Delete, ZoomIn, Plus } from '@element-plus/icons-vue';
import { defile } from '@/utils/jsencrypt';
import { dictList } from '@/data/commonApi/index';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import {
  getOCRrRecognition,
  getBankCardAdd,
  getBankCardList,
  getBankCardDetail,
  getBankCardUpdate,
  getBankCardDelete,
} from '@/data/ManMachineManage/PersonnelManagementPage';
import { queryBankCardList } from '@/data/ManMachineManage/personnelFile';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const personnelId = computed(() => props.fatherPersonnelId);
// const personnelId = ref('');
const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const submitLoading = ref(false);
const dialogVisible = ref(false);
const titleValue = ref('');
const titleMap = {
  edit: '编辑工资卡信息',
  detail: '详情',
  add: '新增工资卡信息',
};

const dialogClosed = () => {
  dialogVisible.value = false;
  formInfo.value = {
    photos: [],
    discernResult: [],
  };
};
//详情数据
const detailInfo = ref({});
const formInfo = ref({
  photos: [],
  discernResult: [],
});
const documentType = ref([]);
const rules = {
  cardNo: [{ required: true, message: '请输入工资卡号', trigger: 'blur' }],
  bankName: [{ required: true, message: '请输入开户行', trigger: 'blur' }],
};
const certificateRef = ref(null);
function submitForm() {
  //提交
  certificateRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = {
        ...formInfo.value,
        // projectId: userIdentity.value.projectId,
        // orgId: userIdentity.value.orgId,
        personId: personnelId.value,
      };
      params.cardPhoto = formInfo.value.photos
        .map((item) => {
          return item.id;
        })
        .join(',');
      delete params.photos;
      delete params.discernResult;
      if (titleValue.value == 'add') {
        addCertificateFunc(params);
      } else if (titleValue.value == 'edit') {
        editCertificateFunc(params);
      }
    }
  });
}
const addCertificateFunc = (params) => {
  //新增
  getBankCardAdd(params).then((res) => {
    submitLoading.value = false;
    dialogVisible.value = false;
    ElMessage.success(res.msg);
    getCertificationInfoListFunc();
  });
};
const editCertificateFunc = (params) => {
  //编辑
  getBankCardUpdate(params).then((res) => {
    submitLoading.value = false;
    dialogVisible.value = false;
    ElMessage.success(res.msg);
    getCertificationInfoListFunc();
  });
};
const textType = inject('textType');
const holdCertificateTable = ref([]);
const total = ref(0);
const exportParams = ref({
  pageNumber: 1,
  pageSize: 10,
  personId: personnelId.value,
  historical: 0,
});
const holdCertificateDrawerVisible = (type, row) => {
  titleValue.value = type;
  dialogVisible.value = true;
  if (type != 'add') {
    submitLoading.value = true;
    getBankCardDetail(row.id).then((res) => {
      if (type == 'edit') {
        formInfo.value.id = res.data.id;
        formInfo.value.projectId = res.data.projectId;
        formInfo.value.orgId = res.data.orgId;
        formInfo.value.cardNo = res.data.cardNo;
        formInfo.value.bankName = res.data.bankName;
        if (res.data?.photos) {
          getOCRrRecognitionFun(res.data?.photos[0].id);
          formInfo.value.photos = res.data.photos;
        }
      } else {
        detailInfo.value = res.data;
      }
      submitLoading.value = false;
    });
  }
  if (type == 'add') {
    formInfo.value.projectId = userIdentity.value.projectId;
    formInfo.value.orgId = userIdentity.value.orgId;
  }
};
const constructionDeleteFunc = (row) => {
  //删除
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await getBankCardDelete(row.id).then((res) => {
      holdCertificateTableLoading.value = true;
      ElMessage.success(res.msg);
      if (textType.value == 'archives') {
        // 此时personnelId就是身份证号码 来源是 人员档案
        queryBankCardListFunc();
      } else {
        if (personnelId.value) {
          dictList({ dictCode: 'document_type' }).then((res) => {
            documentType.value = res.data;
          });

          getCertificationInfoListFunc();
        }
      }
    });
  });
};

const handleUploadSuccess = (res) => {
  getOCRrRecognitionFun(res.id);
};
// 图文识别
const getOCRrRecognitionFun = (id) => {
  getOCRrRecognition(id).then((res) => {
    formInfo.value.discernResult = res.data?.words_result;
  });
};
const srcList = ref([]);
const showPreview = ref(false);
const previewFunc = (type, row) => {
  showPreview.value = true;
  if (type == 'add') {
    srcList.value = formInfo.value.photos.map((item) => {
      return defile(item.filePath);
    });
  } else if (type == 'detail') {
    srcList.value = row.photos.map((item) => {
      return defile(item.filePath);
    });
  }
};

const deleteImgFunc = () => {
  formInfo.value.photos = [];
  formInfo.value.discernResult = '';
};
// 列表数据
const holdCertificateTableLoading = ref(false);
const getCertificationInfoListFunc = () => {
  holdCertificateTableLoading.value = true;
  getBankCardList({
    ...exportParams.value,
  }).then((res) => {
    holdCertificateTableLoading.value = false;
    holdCertificateTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
const queryBankCardListFunc = () => {
  holdCertificateTableLoading.value = true;
  queryBankCardList({
    idNo: personnelId.value,
  }).then((res) => {
    holdCertificateTableLoading.value = false;
    holdCertificateTable.value = res.data;
    total.value = 0;
  });
};

const remoteCompany = (queryString, cd) => {
  if (!queryString) {
    cd([]);
    return;
  }
  queryKeyWordsList({
    keyWords: queryString,
    type: 'PERSON_BANK_CARD_BANKNAME',
  })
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
    queryBankCardListFunc();
  } else {
    if (personnelId.value) {
      dictList({ dictCode: 'document_type' }).then((res) => {
        documentType.value = res.data;
      });

      getCertificationInfoListFunc();
    }
  }

  // personnelId.value = props.fatherPersonnelId; //编辑传过来的人员id
});
</script>

<style lang="scss" scoped>
.frontPictureImg :hover {
  background-color: #000000;
}
</style>
