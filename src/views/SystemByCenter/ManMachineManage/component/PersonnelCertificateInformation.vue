<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!--持证信息 -->
    <div class="pb-4" v-if="textType != 'details' && textType != 'archives'">
      <el-button type="primary" plain @click="holdCertificateDrawerVisible('add')">新增</el-button>
    </div>
    <el-table v-loading="holdCertificateTableLoading" :data="holdCertificateTable" style="flex: 1" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" v-if="textType != 'archives'" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="项目名称" prop="projectName" v-if="textType == 'archives'" />
      <el-table-column align="center" label="标段号" prop="orgCode" v-if="textType == 'archives'" />
      <el-table-column align="center" label="证件类型" prop="typeName" min-width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="truncate">{{ row.typeName ?? '-' }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column align="center" label="批准/发证/初领日期" prop="issueDate">
        <template #default="{ row }">
          {{ row.issueDate ? dayjs(row.issueDate).format('YYYY-MM-DD') : '-' }}
        </template>
      </el-table-column> -->
      <el-table-column align="center" label="证书编号" prop="code" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="truncate">{{ row.code ?? '-' }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column align="center" label="证件照片" prop="photos">
        <template #default="{ row }">
          <p class="text-[#1A76D8] cursor-pointer" @click="previewFunc('detailList', row)">查看</p>
        </template>
      </el-table-column> -->
      <el-table-column align="center" label="发证机关" prop="issuingAuthority" min-width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="truncate">{{ row.issuingAuthority ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="证件有效期至" prop="validPeriodDate">
        <template #default="{ row }">
          {{ row.issueDate ? dayjs(row.validPeriodDate).format('YYYY-MM-DD') : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="下次复审日期" prop="nextAuditDate">
        <template #default="{ row }">
          {{ row.issueDate ? dayjs(row.nextAuditDate).format('YYYY-MM-DD') : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="holdCertificateDrawerVisible('edit', row)"
            :disabled="textType == 'details'"
            v-if="textType != 'archives'"
            >编辑</el-button
          >
          <el-button link type="primary" @click="holdCertificateDrawerVisible('detail', row)">详情</el-button>

          <el-button
            link
            el-button
            type="danger"
            @click="constructionDeleteFunc(row)"
            v-if="textType == 'archives'"
            v-permission="'system:peopleFile_delete'"
            >删除</el-button
          >
          <el-button v-else link el-button type="danger" @click="constructionDeleteFunc(row)" :disabled="textType == 'details'">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      v-model:page="exportParams.pageNumber"
      v-model:limit="exportParams.pageSize"
      :total="total"
      @change="getCertificationInfoListFunc">
    </BasePagination>
    <!-- 新增 编辑 详情  -->
    <DefaultDialog
      v-model="dialogVisible"
      :lock-scroll="false"
      :title="titleMap[titleValue]"
      destroy-on-close
      width="800px"
      :class="{ 'min-h-5/6': titleValue != 'detail' }"
      @close="dialogClosed">
      <div v-if="titleValue == 'detail'" v-loading="submitLoading" class="mx-[20px]">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4"> 证件类型：{{ detailInfo.typeName || '-' }} </el-col>
          <el-col :span="12"> 批准/发证/初领日期： {{ detailInfo.issueDate ? dayjs(detailInfo.issueDate).format('YYYY-MM-DD') : '-' }} </el-col>
          <el-col :span="12" class="mb-4">
            证件有效期至：{{ detailInfo.validPeriodDate ? dayjs(detailInfo.validPeriodDate).format('YYYY-MM-DD') : '-' }}
          </el-col>
          <el-col :span="12"> 证件编号：{{ detailInfo.code || '-' }} </el-col>
          <el-col :span="12" class="mb-4">
            下次复审日期：{{ detailInfo.nextAuditDate ? dayjs(detailInfo.nextAuditDate).format('YYYY-MM-DD') : '-' }}
          </el-col>
          <el-col :span="12" class="mb-4"> 发证机关：{{ detailInfo.issuingAuthority || '-' }} </el-col>
          <el-col :span="12"> 创建人：{{ detailInfo.createBy?.name || '-' }} </el-col>
          <el-col :span="12" class="mb-4">创建时间：{{ detailInfo.createTime }} </el-col>

          <!-- 区分证件照正反面显示 -->
          <el-col :span="12">
            <p class="mb-4">证件照片（正本）</p>
            <div
              v-if="detailInfo.frontPhoto?.length > 0"
              class="frontPictureImg w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden">
              <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(detailInfo.frontPhoto[0]?.filePath)"></el-image>
              <div
                class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                <span class="text-white font-bold text-lg">
                  <el-icon @click="previewFunc('detail', detailInfo.frontPhoto[0]?.filePath)" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                </span>
              </div>
            </div>
          </el-col>
          <el-col :span="12">
            <p class="mb-4">证件照片（副本）</p>
            <div
              v-if="detailInfo.backPhoto?.length > 0"
              class="frontPictureImg w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden">
              <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(detailInfo.backPhoto[0]?.filePath)"></el-image>
              <div
                class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                <span class="text-white font-bold text-lg">
                  <el-icon @click="previewFunc('detail', detailInfo.backPhoto[0]?.filePath)" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                </span>
              </div>
            </div>
            <div v-else class="frontPictureImg w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] flex items-center justify-center">
              <span class="text-gray-400">暂无数据</span>
            </div>
          </el-col>

          <el-col :span="12">
            <p class="mb-4">核查记录文件</p>
            <div v-if="detailInfo.files?.length > 0 && detailInfo.files[0]?.ext == 'pdf'">
              <FileUpload
                :customModule="'HCJL:SHOW'"
                :showUpload="false"
                :showUploadBtn="true"
                :showDel="false"
                v-model="detailInfo.files"
                :org-id="orgId"
                :showDownload="false"
                :project-id="projectId || ''"
                :show-tips="false"
                :limit="1"
                :file-type="['jpg', 'jpeg', 'png']">
              </FileUpload>
            </div>
            <div
              v-if="detailInfo.files?.length > 0 && detailInfo.files[0]?.ext != 'pdf'"
              class="frontPictureImg w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden">
              <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(detailInfo.files[0]?.filePath)"></el-image>
              <div
                class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                <span class="text-white font-bold text-lg">
                  <el-icon @click="previewFuncImg(detailInfo.files)" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                </span>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
      <div v-else v-loading="submitLoading" class="h-full">
        <el-scrollbar>
          <el-form ref="certificateRef" :model="formInfo" :rules="rules" label-position="top" class="mx-[20px]">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="证件照片" style="width: 100%">
                  <template #label
                    >证件照片<span style="color: #999999; font-size: 13px; font-weight: 400"> 支持上传.jpg.jpeg.png文件格式</span>
                  </template>
                  <!-- 证件照正面上传区域 -->
                  <div class="flex w-full gap-x-[6px]">
                    <el-form-item prop="frontPhoto" class="mb-4 flex-1">
                      <div class="flex document_upload">
                        <FileUpload
                          v-if="!formInfo.frontPhoto"
                          v-model="formInfo.frontPhoto"
                          @on-success="handleFrontUploadSuccess"
                          :org-id="orgId"
                          :project-id="projectId || ''"
                          :nameWidth="430"
                          :limit="1"
                          :file-type="['jpg', 'jpeg', 'png']">
                          <template #default>
                            <div class="w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] flex flex-col justify-center">
                              <div class="flex flex-col items-center">
                                <SvgIcon :icon="'DocumentUpload'" :size="30" />
                                <p class="color-[#027EFA]">证件照片（正本）<span class="text-red-500">*</span></p>
                              </div>
                            </div>
                          </template>
                        </FileUpload>

                        <div
                          v-if="formInfo.frontPhoto"
                          class="frontPictureImg w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden"
                          style="margin-top: 12px">
                          <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(formInfo.frontPhoto.filePath)"></el-image>
                          <div
                            class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                            <span class="text-white font-bold text-lg">
                              <el-icon @click="previewFrontPhoto" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                              <el-icon @click="deleteFrontImgFunc" class="cursor-pointer"><Delete /></el-icon>
                            </span>
                          </div>
                        </div>
                      </div>
                    </el-form-item>
                    <!-- 证件照反面上传区域 -->
                    <el-form-item prop="backPhoto" class="mb-4 flex-1">
                      <div class="flex document_upload">
                        <FileUpload
                          v-if="!formInfo.backPhoto"
                          v-model="formInfo.backPhoto"
                          @on-success="handleBackUploadSuccess"
                          :org-id="orgId"
                          :project-id="projectId || ''"
                          :nameWidth="430"
                          :limit="1"
                          :file-type="['jpg', 'jpeg', 'png']">
                          <template #default>
                            <div class="w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] flex flex-col justify-center">
                              <div class="flex flex-col items-center">
                                <SvgIcon :icon="'DocumentUpload'" :size="30" />
                                <p class="color-[#027EFA]">证件照片（副本）</p>
                              </div>
                            </div>
                          </template>
                        </FileUpload>

                        <div
                          v-if="formInfo.backPhoto"
                          class="frontPictureImg w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden"
                          style="margin-top: 12px">
                          <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(formInfo.backPhoto.filePath)"></el-image>
                          <div
                            class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                            <span class="text-white font-bold text-lg">
                              <el-icon @click="previewBackPhoto" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                              <el-icon @click="deleteBackImgFunc" class="cursor-pointer"><Delete /></el-icon>
                            </span>
                          </div>
                        </div>
                      </div>
                    </el-form-item>
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="识别结果">
                  <div class="w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] mt-3" style="overflow-y: auto">
                    <!-- 正面识别结果 -->
                    <div v-if="formInfo.discernResult.front">
                      <p class="font-medium mb-2">证件正本识别：</p>
                      <p v-for="(item, index) in formInfo.discernResult.front" :key="`front-${index}`">{{ index + 1 }}、{{ item.words }}</p>
                    </div>
                    <!-- 反面识别结果 -->
                    <div v-if="formInfo.discernResult.reverseSide">
                      <p class="font-medium mb-2 mt-3">证件副本识别：</p>
                      <p v-for="(item, index) in formInfo.discernResult.reverseSide" :key="`reverseSide-${index}`">
                        {{ index + 1 }}、{{ item.words }}
                      </p>
                    </div>
                    <!-- 无识别结果时显示 -->
                    <div
                      v-if="!formInfo.discernResult.front && !formInfo.discernResult.reverseSide"
                      class="text-gray-40 h-full w-full flex items-center justify-center">
                      暂无识别结果
                    </div>
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="证件类型" prop="typeId">
                  <el-select v-model="formInfo.typeId" clearable placeholder="请选择">
                    <el-option v-for="item in documentType" :key="item.id" :label="item.name" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="批准/发证/初领日期" prop="issueDate">
                  <el-date-picker
                    v-model="formInfo.issueDate"
                    type="date"
                    value-format="x"
                    placeholder="请选择"
                    class="!w-full"
                    @change="validateDate()" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="证件有效期至" prop="validPeriodDate">
                  <el-date-picker
                    v-model="formInfo.validPeriodDate"
                    :disabled-date="disabledDate"
                    type="date"
                    value-format="x"
                    placeholder="请选择"
                    class="!w-full" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="证书编号" prop="code">
                  <el-input v-model="formInfo.code" placeholder="请输入" maxlength="50"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="下次复审日期" prop="nextAuditDate">
                  <el-date-picker
                    v-model="formInfo.nextAuditDate"
                    :disabled-date="disabledDate"
                    type="date"
                    value-format="x"
                    placeholder="请选择"
                    class="!w-full" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="发证机关" prop="issuingAuthority">
                  <el-autocomplete v-model="formInfo.issuingAuthority" :fetch-suggestions="remoteCompany" clearable placeholder="请输入" />
                  <!-- <el-input v-model="formInfo.issuingAuthority" placeholder="请输入" maxlength="50"></el-input> -->
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="核查记录文件" prop="fileIds">
                  <template #label
                    >核查记录文件<span style="color: #999999; font-size: 13px; font-weight: 400">
                      请上传证件核查记录截图支持jpg/jpeg/png格式文件</span
                    >
                  </template>
                  <FileUpload
                    @on-success="handleFileUpload"
                    :showUploadBtn="formInfo.fileIds.length == 0"
                    v-model="formInfo.fileIds"
                    :org-id="orgId"
                    :showDownload="false"
                    :project-id="projectId || ''"
                    :nameWidth="708"
                    :show-tips="false"
                    :limit="1"
                    :file-type="['jpg', 'jpeg', 'png']">
                    <template #default>
                      <div class="w-[740px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                        <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                        <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                      </div>
                    </template>
                  </FileUpload>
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
    <!-- 预览 -->
    <el-image-viewer v-if="showPreview" :url-list="srcList" @close="showPreview = false" />
  </div>
</template>

<script setup>
import { queryKeyWordsList } from '@/data/OperationManage/dataManage';
import SvgIcon from '@/components/base/SvgIcon.vue';
import { queryCertificateList } from '@/data/ManMachineManage/personnelFile';
import { ref, onMounted, computed, inject } from 'vue';
import { Delete, ZoomIn, UploadFilled } from '@element-plus/icons-vue';
import { defile } from '@/utils/jsencrypt';
import dayjs from 'dayjs';
import { dictList } from '@/data/commonApi/index';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import {
  getOCRrRecognition,
  certificateAdd,
  getCertificationInfoList,
  getCertificationInfoDetail,
  certificateEdit,
  getCertificateDelete,
} from '@/data/ManMachineManage/PersonnelManagementPage';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const textType = inject('textType');
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const personnelId = computed(() => props.fatherPersonnelId);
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
  edit: '编辑证件信息',
  detail: '详情',
  add: '新增证件信息',
};

const dialogClosed = () => {
  dialogVisible.value = false;
  formInfo.value = {
    fileIds: [],
    frontPhoto: null,
    backPhoto: null,
    discernResult: {
      front: null,
      reverseSide: null,
    },
  };
};
//详情数据
const detailInfo = ref({});
const formInfo = ref({
  fileIds: [],
  frontPhoto: null, // 证件照正面 - 必传
  backPhoto: null, // 证件照反面 - 非必传
  discernResult: [],
});
const documentType = ref([]);
const rules = {
  typeId: [{ required: true, message: '请选择证件类型', trigger: 'blur' }],
  issueDate: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  validPeriodDate: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  code: [{ required: true, message: '请输入证书编号', trigger: 'change' }],
  nextAuditDate: [{ required: true, message: '请选择日期', trigger: 'blur' }],
  issuingAuthority: [{ required: true, message: '请输入发证机关', trigger: 'change' }],
  frontPhoto: [
    {
      required: true,
      trigger: ['change', 'blur'],
      validator(rule, value, callback) {
        if (value) {
          callback(undefined); // 校验成功，不传错误信息
        } else {
          callback(new Error('请上传证件照片（正本）'));
        }
      },
    },
  ], // 正面必传
  fileIds: [{ required: true, message: '请上传核查记录文件', trigger: 'blur' }],
};
const certificateRef = ref(null);
function submitForm() {
  // 提交
  certificateRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      const photos = [];
      if (formInfo.value.frontPhoto) {
        photos.push({
          type: 'front',
          fileId: formInfo.value.frontPhoto.id,
        });
      }
      if (formInfo.value.backPhoto) {
        photos.push({
          type: 'reverseSide',
          fileId: formInfo.value.backPhoto.id,
        });
      }

      let params = {
        ...formInfo.value,
        personId: personnelId.value,
        photos: JSON.stringify(photos),
      };

      params.fileIds = formInfo.value.fileIds.map((item) => {
        return item.id;
      });

      delete params.frontPhoto;
      delete params.backPhoto;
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
  certificateAdd(params).then((res) => {
    submitLoading.value = false;
    dialogVisible.value = false;
    ElMessage.success(res.msg);
    getCertificationInfoListFunc();
  });
};
const editCertificateFunc = (params) => {
  //编辑
  certificateEdit(params).then((res) => {
    submitLoading.value = false;
    dialogVisible.value = false;
    ElMessage.success(res.msg);
    getCertificationInfoListFunc();
  });
};
const disabledDate = (time) => {
  // 选择时间不能小于formInfo.issueDate 也不能等于formInfo.issueDate
  return time.getTime() < new Date(formInfo.value.issueDate).valueOf() || time.getTime() == new Date(formInfo.value.issueDate).valueOf();
};
// 判断时间不能小于formInfo.issueDate
const validateDate = () => {
  if (formInfo.value.validPeriodDate < formInfo.value.issueDate) {
    formInfo.value.validPeriodDate = '';
  } else if (formInfo.value.nextAuditDate < formInfo.value.issueDate) {
    formInfo.value.nextAuditDate = '';
  }
};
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
    getCertificationInfoDetail(row.id).then((res) => {
      const certificatePhotoList = Array.isArray(res.data.certificatePhotoList) ? res.data.certificatePhotoList : [];
      if (type == 'edit') {
        formInfo.value.discernResult = {
          front: null,
          reverseSide: null,
        };
        formInfo.value.id = res.data.id;
        formInfo.value.typeId = res.data.typeId;
        formInfo.value.code = res.data.code;
        formInfo.value.issuingAuthority = res.data.issuingAuthority;
        formInfo.value.projectId = res.data.projectId;
        formInfo.value.orgId = res.data.orgId;
        const frontPhotoObj = certificatePhotoList.find((item) => item.type === 'front') || null;
        formInfo.value.frontPhoto = frontPhotoObj?.sysFileBOList?.[0] || null;
        const backPhoto = certificatePhotoList.find((item) => item.type === 'reverseSide') || null;
        formInfo.value.backPhoto = backPhoto?.sysFileBOList?.[0] || null;
        formInfo.value.issueDate = dayjs(res.data.issueDate).valueOf();
        formInfo.value.validPeriodDate = dayjs(res.data.validPeriodDate).valueOf();
        formInfo.value.nextAuditDate = dayjs(res.data.nextAuditDate).valueOf();
        // 正面照片识别结果
        if (frontPhotoObj) {
          getOCRrRecognitionFun(frontPhotoObj.fileId, 'front');
        }
        // 反面照片识别结果
        if (backPhoto) {
          getOCRrRecognitionFun(backPhoto.fileId, 'reverseSide');
        }
        formInfo.value.fileIds = res.data.files;
      } else {
        detailInfo.value = res.data;
        detailInfo.value.frontPhoto = certificatePhotoList.find((item) => item.type === 'front')?.sysFileBOList || null;
        detailInfo.value.backPhoto = certificatePhotoList.find((item) => item.type === 'reverseSide')?.sysFileBOList || null;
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
    await getCertificateDelete(row.id).then((res) => {
      holdCertificateTableLoading.value = true;
      ElMessage.success(res.msg);
      if (textType.value == 'archives') {
        queryCertificateListFunc();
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

const handleFileUpload = () => {
  certificateRef.value.validateField('fileIds');
};

// 正面照片上传成功处理
const handleFrontUploadSuccess = (res) => {
  formInfo.value.frontPhoto = res;
  getOCRrRecognitionFun(res.id, 'front');
  certificateRef.value.validateField('frontPhoto');
};
// 反面照片上传成功处理
const handleBackUploadSuccess = (res) => {
  formInfo.value.backPhoto = res;
  getOCRrRecognitionFun(res.id, 'reverseSide');
};

const getOCRrRecognitionFun = (id, type) => {
  getOCRrRecognition(id).then((res) => {
    if (type === 'front') {
      formInfo.value.discernResult.front = res.data?.words_result;
    } else if (type === 'reverseSide') {
      formInfo.value.discernResult.reverseSide = res.data?.words_result;
    }
  });
};
const srcList = ref([]);
const showPreview = ref(false);

// 预览正面照片
const previewFrontPhoto = () => {
  showPreview.value = true;
  srcList.value = [defile(formInfo.value.frontPhoto.filePath)];
};

// 预览反面照片
const previewBackPhoto = () => {
  showPreview.value = true;
  srcList.value = [defile(formInfo.value.backPhoto.filePath)];
};

// 预览功能修改
const previewFunc = (type, row) => {
  showPreview.value = true;
  srcList.value = [];
  if (type === 'add' || type === 'edit') {
    if (formInfo.value.frontPhoto) {
      srcList.value.push(defile(formInfo.value.frontPhoto.filePath));
    }
    if (formInfo.value.backPhoto) {
      srcList.value.push(defile(formInfo.value.backPhoto.filePath));
    }
  } else if (type === 'detail') {
    srcList.value = [defile(row)];
  } else {
    const frontPhotoObj = row.certificatePhotoList?.find((item) => item.type === 'front')?.sysFileBOList || null;
    srcList.value = [defile(frontPhotoObj[0].filePath)];
  }
};
const previewFuncImg = (row) => {
  showPreview.value = true;
  srcList.value = row.map((item) => defile(item.filePath));
};

// 删除正面照片
const deleteFrontImgFunc = () => {
  formInfo.value.frontPhoto = null;
  formInfo.value.discernResult.front = null;
};

// 删除反面照片
const deleteBackImgFunc = () => {
  formInfo.value.backPhoto = null;
  formInfo.value.discernResult.reverseSide = null;
};

// 列表数据
const holdCertificateTableLoading = ref(false);
const getCertificationInfoListFunc = () => {
  holdCertificateTableLoading.value = true;
  getCertificationInfoList({
    ...exportParams.value,
  }).then((res) => {
    holdCertificateTableLoading.value = false;
    holdCertificateTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
const queryCertificateListFunc = () => {
  holdCertificateTableLoading.value = true;
  queryCertificateList({ idNo: personnelId.value }).then((res) => {
    holdCertificateTableLoading.value = false;
    holdCertificateTable.value = res.data;
    total.value = 0;
  });
};
//发证机关
const remoteCompany = (queryString, cd) => {
  if (!queryString) {
    cd([]);
    return;
  }
  queryKeyWordsList({ keyWords: queryString, type: 'PERSON_CERTIFICATE_ISSUING_AUTHORITY' })
    .then((res) => {
      cd(res.data);
    })
    .catch(() => {
      cd([]);
    });
};
onMounted(() => {
  if (textType.value == 'archives') {
    queryCertificateListFunc();
  } else {
    if (personnelId.value) {
      dictList({ dictCode: 'document_type' }).then((res) => {
        documentType.value = res.data;
      });
      getCertificationInfoListFunc();
    }
  }
});
</script>

<style lang="scss" scoped>
.frontPictureImg :hover {
  background-color: #000000;
}

:deep(.document_upload) {
  width: 100%;
  .upload-file {
    flex: 1;
  }
  .el-upload {
    width: 100% !important;
  }
}
</style>
