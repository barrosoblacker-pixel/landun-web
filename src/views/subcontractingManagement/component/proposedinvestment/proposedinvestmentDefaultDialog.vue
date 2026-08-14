<template>
  <DefaultDialog destroy-on-close :show-close="true" :title="titleMap[dialogType]" v-model="dialogVisible" @close="closeDialog" width="900px">
    <!-- flex justify-center -->
    <el-scrollbar height="500">
      <div v-if="dialogType != 'detail'" class="w-full">
        <el-form v-loading="submitLoading" class="w-94%" label-position="top" ref="fillinFormRef" :model="formInfo">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="岗位名称" prop="jobId" :rules="[{ required: true, message: '请输入岗位名称', trigger: 'blur' }]">
                <el-cascader
                  v-model="formInfo.jobId"
                  :options="jobTypeList"
                  :props="{ label: 'managementTypeName', value: 'id', children: 'children', emitPath: false }"
                  filterable
                  clearable
                  style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="姓名" prop="name" :rules="[{ required: true, message: '请输入姓名', trigger: 'blur' }]">
                <el-input v-model="formInfo.name" placeholder="请输入姓名" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="身份证号码" prop="idCard" :rules="[{ required: true, message: '请输入身份证号码', trigger: 'blur' }]">
                <el-input v-model="formInfo.idCard" placeholder="请输入身份证号码" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="职称" prop="professionalTitle" :rules="[{ required: true, message: '请选择职称', trigger: 'blur' }]">
                <el-select clearable v-model="formInfo.professionalTitle" placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in professionalOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <!-- <el-input v-model="formInfo.title" placeholder="请输入职称" maxlength="50" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="资格" prop="qualification">
                <el-input v-model="formInfo.qualification" placeholder="请输入资格" maxlength="50" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item
                label="拟进场日期"
                class="entryDate-item"
                prop="inDate"
                :rules="[{ required: true, message: '请选择拟进场日期', trigger: 'blur' }]">
                <el-date-picker style="width: 100%" v-model="formInfo.inDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择拟进场日期" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input type="textarea" :rows="4" v-model="formInfo.remark" placeholder="请输入备注" maxlength="10000" />
              </el-form-item>
            </el-col>
            <!-- 身份证 正面 -->
            <el-col :span="12">
              <el-form-item class="sfz-CardFront" prop="frontFileIds" :rules="[{ required: true, message: '请上传身份证正面', trigger: 'blur' }]">
                <FileUpload
                  :showFile="false"
                  :label-required="true"
                  :multiple="false"
                  form-label="身份证(人像面)"
                  :disabled="dialogType == 'detail'"
                  custom-module="SUBCONTRACTING_MANAGEMENT"
                  :show-label="true"
                  :limit="1"
                  :show-tips="false"
                  :file-type="['jpg', 'png']"
                  v-model="formInfo.frontFileIds">
                  <template #default>
                    <div class="idCardBox" v-if="formInfo.frontFileIds?.length < 1">
                      <el-image :src="sfzm" fit="fill" />
                    </div>
                  </template>
                </FileUpload>
                <div v-if="formInfo.frontFileIds?.length > 0" class="relative idCardBoxbg">
                  <el-image class="idCardBox mt-12px" :src="formInfo.frontFileIds[0].url" fit="fill" />
                  <div
                    class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                    <span class="text-white font-bold text-lg">
                      <el-icon @click="previewFunc('frontidCardFrontFile')" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                      <el-icon v-if="dialogType != 'detail'" @click="deleteImgFunc('frontidCardFrontFile')" class="cursor-pointer"
                        ><Delete
                      /></el-icon>
                    </span>
                  </div>
                </div>
              </el-form-item>
            </el-col>
            <!-- 身份证 反面 -->
            <el-col :span="12">
              <el-form-item class="sfz-CardBack" prop="backFileIds" :rules="[{ required: true, message: '请上传身份证反面', trigger: 'blur' }]">
                <FileUpload
                  :showFile="false"
                  :label-required="true"
                  :multiple="false"
                  :disabled="dialogType == 'detail'"
                  custom-module="SUBCONTRACTING_MANAGEMENT"
                  :show-label="true"
                  form-label="身份证(国徽面)"
                  :limit="1"
                  :show-tips="false"
                  :file-type="['jpg', 'png']"
                  v-model="formInfo.backFileIds">
                  <template #default>
                    <div class="idCardBox" v-if="formInfo.backFileIds?.length < 1">
                      <el-image :src="sfzbj" fit="fill" />
                    </div>
                  </template>
                </FileUpload>
                <div v-if="formInfo.backFileIds?.length > 0" class="relative idCardBoxbg">
                  <el-image class="idCardBox mt-12px" :src="formInfo.backFileIds[0].url" fit="fill" />
                  <div
                    class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                    <span class="text-white font-bold text-lg">
                      <el-icon @click="previewFunc('frontidCardBackFile')" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                      <el-icon v-if="dialogType != 'detail'" @click="deleteImgFunc('frontidCardBackFile')" class="cursor-pointer"><Delete /></el-icon>
                    </span>
                  </div>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-for="(item, i) in fileTable" :key="i" class="w-full">
              <FileUpload
                :multiple="true"
                :disabled="dialogType == 'detail'"
                custom-module="SUBCONTRACTING_MANAGEMENT"
                :show-label="true"
                :form-label="item.typeName"
                :label-required="item.required"
                :showUploadBtn="item.fileListLength > item?.fileList?.length"
                :limit="9"
                :showDel="dialogType != 'detail'"
                :show-tips="true"
                :file-type="fileTypeMapFunc(item.type)"
                v-model="item.fileList">
                <template #default>
                  <div class="w-[54vw] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <!-- 详情 -->
      <div v-else class="w-full h-90% overflow-auto">
        <div class="w-98%">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="row">
                <div class="label">岗位名称：</div>
                <div class="value">{{ formInfo.jobName || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">姓名：</div>
                <div class="value">{{ formInfo.name || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">身份证号：</div>
                <div class="value">{{ formInfo.idCard || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">职称：</div>
                <div class="value">{{ formInfo.professionalTitleName || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">资格：</div>
                <div class="value">{{ formInfo.qualification || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">拟进场日期：</div>
                <div class="value">{{ formInfo.inDate || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">创建人：</div>
                <div class="value">{{ formInfo.createBy?.name || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <div class="label">创建时间：</div>
                <div class="value">{{ formInfo.createTime || '-' }}</div>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="row">
                <div class="label">备注：</div>
                <div class="value">{{ formInfo.remark || '-' }}</div>
              </div>
            </el-col>
            <!-- 身份证 正面 -->
            <el-col :span="12">
              <el-form-item class="sfz-CardFront" prop="frontFileIds" :rules="[{ required: true, message: '请上传身份证正面', trigger: 'blur' }]">
                <FileUpload
                  :showFile="false"
                  :multiple="false"
                  form-label="身份证(人像面)"
                  :disabled="dialogType == 'detail'"
                  custom-module="SUBCONTRACTING_MANAGEMENT"
                  :show-label="true"
                  :limit="1"
                  :show-tips="false"
                  :file-type="['jpg', 'png']"
                  v-model="formInfo.frontFileIds">
                  <template #default>
                    <div class="idCardBox" v-if="formInfo.frontFileIds?.length < 1">
                      <el-image :src="sfzm" fit="fill" />
                    </div>
                  </template>
                </FileUpload>
                <div v-if="formInfo.frontFileIds?.length > 0" class="relative idCardBoxbg">
                  <el-image class="idCardBox mt-12px" :src="formInfo.frontFileIds[0].url" fit="fill" />
                  <div
                    class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                    <span class="text-white font-bold text-lg">
                      <el-icon @click="previewFunc('frontidCardFrontFile')" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                    </span>
                  </div>
                </div>
              </el-form-item>
            </el-col>
            <!-- 身份证 反面 -->
            <el-col :span="12">
              <el-form-item class="sfz-CardBack" prop="backFileIds" :rules="[{ required: true, message: '请上传身份证反面', trigger: 'blur' }]">
                <FileUpload
                  :showFile="false"
                  :multiple="false"
                  :disabled="dialogType == 'detail'"
                  custom-module="SUBCONTRACTING_MANAGEMENT"
                  :show-label="true"
                  form-label="身份证(国徽面)"
                  :limit="1"
                  :show-tips="false"
                  :file-type="['jpg', 'png']"
                  v-model="formInfo.backFileIds">
                  <template #default>
                    <div class="idCardBox" v-if="formInfo.backFileIds?.length < 1">
                      <el-image :src="sfzbj" fit="fill" />
                    </div>
                  </template>
                </FileUpload>
                <div v-if="formInfo.backFileIds?.length > 0" class="relative idCardBoxbg">
                  <el-image class="idCardBox mt-12px" :src="formInfo.backFileIds[0].url" fit="fill" />
                  <div
                    class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                    <span class="text-white font-bold text-lg">
                      <el-icon @click="previewFunc('frontidCardBackFile')" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                    </span>
                  </div>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-for="(item, i) in fileTable" :key="i" class="w-full">
              <FileUpload
                :show-upload="false"
                :multiple="true"
                :disabled="dialogType == 'detail'"
                custom-module="SUBCONTRACTING_MANAGEMENT"
                :show-label="true"
                :form-label="item.typeName"
                :showUploadBtn="item?.fileList?.length < 9 ? true : false"
                :limit="9"
                :showDel="false"
                :show-tips="true"
                :file-type="fileTypeMapFunc(item.type)"
                v-model="item.fileList">
                <template #default>
                  <div class="w-[54vw] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-col>
          </el-row>
        </div>
      </div>
    </el-scrollbar>

    <div v-if="dialogType != 'detail'" class="flex justify-center items-center gap-4 px-6 py-4">
      <el-button @click="closeDialog">取 消</el-button>
      <el-button type="primary" @click="submitForm">保存</el-button>
    </div>

    <!-- 预览 -->
    <el-image-viewer v-if="showPreview" :url-list="srcList" @close="showPreview = false" />
  </DefaultDialog>
</template>

<script setup>
import { agreementPersonAdd, agreementPersonUpdate, agreementPersonDetail } from '@/data/subcontractingManagement/proposedinvestmentContent';
import { defile } from '@/utils/jsencrypt';
import sfzm from '@/assets/svg/sfzm.svg?url';
import sfzbj from '@/assets/svg/sfzbj.svg?url';
import { Delete, ZoomIn, UploadFilled } from '@element-plus/icons-vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { arrayToTree } from '@/utils/utils';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { ref } from 'vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const emit = defineEmits(['closeDialog']);
const props = defineProps({
  fatherSubcontractingId: {
    type: String,
    default: '',
  },
});
const submitLoading = ref(false);
const professionalOptions = [
  {
    label: '初级',
    value: '0',
  },
  {
    label: '中级',
    value: '1',
  },
  {
    label: '副级',
    value: '2',
  },
  {
    label: '正高',
    value: '3',
  },
  {
    label: '无',
    value: '4',
  },
];
const formInfo = ref({});
const dialogVisible = ref(false);
const dialogType = ref('add');
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
const closeDialog = () => {
  // 弹窗关闭时，重置表单数据
  // fieldsFrom.value = [];
  // 抛出弹窗关闭事件. 调用父组件方法
  formInfo.value = {};
  dialogVisible.value = false;
};
// 打开弹窗
const paramsId = ref('');
const openDialog = (paramsType, params) => {
  formInfo.value = {};
  formInfo.value = {
    frontFileIds: [], // 身份证正面文件列表
    backFileIds: [], // 身份证反面文件列表
  };
  fileTable.value = [
    {
      type: 'SIGN',
      typeName: '职称证书',
      fileList: [],
      required: true,
      fileListLength: 1,
    },
    {
      type: 'ACTION',
      typeName: '资格证书',
      fileList: [],
      required: true,
      fileListLength: 1,
    },
    {
      type: 'REVIEW',
      typeName: '劳动合同关系材料',
      fileList: [],
      required: true,
      fileListLength: 1,
    },
    {
      type: 'REVIEWSOCIETY',
      typeName: '社会关系保险等复印件',
      fileList: [],
      required: true,
      fileListLength: 9,
    },
  ];
  managementListFunc();
  if (paramsType != 'add') {
    paramsId.value = params.id; //列表的ID
    agreementPersonDetail({ id: paramsId.value }).then((res) => {
      if (res.code == 200) {
        formInfo.value = res.data;
        // formInfo.value.id = res.data.id;
        // formInfo.value.idCard = res.data.idCard;
        // formInfo.value.name = res.data.name;
        // formInfo.value.title = res.data.title;
        // formInfo.value.qualification = res.data.qualification;
        formInfo.value.frontFileIds =
          res.data.frontFileList?.map((item) => {
            return {
              ...item,
              url: defile(item.filePath),
            };
          }) || []; // 身份证正面文件列表
        formInfo.value.backFileIds =
          res.data.backFilesList?.map((item) => {
            return {
              ...item,
              url: defile(item.filePath),
            };
          }) || []; // 身份证反面文件列表
        fileTable.value[0].fileList = formInfo.value.technicalTitleFilesList || []; // 技术职称文件列表
        fileTable.value[1].fileList = formInfo.value.qualificationCertificateFilesList || []; // 资格证书文件列表
        fileTable.value[2].fileList = formInfo.value.contractRelationshipFilesList || []; // 劳动合同关系材料文件列表
        fileTable.value[3].fileList = formInfo.value.socialCopyFilesList || []; // 社会关系保险等复印件文件列表
      }
    });
  }

  dialogType.value = paramsType;
  dialogVisible.value = true;
};
const showPreview = ref(false);
const srcList = ref([]);
// 预览图片
const previewFunc = (type) => {
  if (type === 'frontidCardFrontFile') {
    showPreview.value = true;
    srcList.value = formInfo.value.frontFileIds.map((item) => {
      return defile(item.filePath);
    });
  } else if (type == 'frontidCardBackFile') {
    showPreview.value = true;
    srcList.value = formInfo.value.backFileIds.map((item) => {
      return defile(item.filePath);
    });
  }
};
// 删除图片
const deleteImgFunc = (type) => {
  if (type === 'frontidCardFrontFile') {
    formInfo.value.frontFileIds = [];
  } else if (type == 'frontidCardBackFile') {
    formInfo.value.backFileIds = [];
  }
};
// 获取 岗位类型列表也就是作业工种
const jobTypeList = ref([]);
const managementListFunc = () => {
  managementList({ managementDifferentiation: 'TYPEOF_HOMEWORK_OCCUPATION', status: true }).then((res) => {
    let jobTypeListNew = [];
    jobTypeListNew = arrayToTree(res.data || []);
    jobTypeList.value = jobTypeListNew.filter((item) => {
      if (item.children.length > 0) {
        return item;
      }
    });
  });
};
// 附件
const fileTable = ref([]); // 附件表格数据
const fileTypeMapFunc = (type) => {
  if (type === 'SIGN') {
    return ['jpg', 'png', 'jpeg', 'pdf'];
  } else if (type == 'ACTION') {
    return ['jpg', 'png', 'jpeg', 'pdf'];
  } else if (type == 'REVIEW') {
    return ['pdf'];
  } else if (type == 'REVIEWSOCIETY') {
    return ['pdf'];
  }
};
// 文件校验
function validateFile() {
  let nameArr = fileTable.value.filter((item) => item.required && item.fileList.length == 0).map((item) => item.typeName);
  if (nameArr.length) {
    let nameStr = nameArr.toString();
    ElMessage.warning(`${nameStr}不能为空!`);
    return false;
  }
  return true;
}
const fillinFormRef = ref(null);
// 提交表单
const submitForm = () => {
  // 校验表单
  fillinFormRef.value.validate((valid) => {
    if (valid) {
      if (!validateFile()) {
        return;
      }
      submitLoading.value = true;
      formInfo.value.frontFileIds = formInfo.value.frontFileIds.map((item) => {
        return item.id;
      });
      formInfo.value.backFileIds = formInfo.value.backFileIds.map((item) => {
        return item.id;
      });
      // 过滤出职称证书的id
      formInfo.value.technicalTitleFileIds = fileTable.value
        .filter((i) => i.type === 'SIGN')
        .flatMap((i) => i.fileList)
        .map((f) => f.id);
      // 过滤出资格证书的id
      formInfo.value.qualificationCertificateFileIds = fileTable.value
        .filter((i) => i.type === 'ACTION')
        .flatMap((i) => i.fileList)
        .map((f) => f.id);

      // 过滤出劳动合同关系材料的id
      formInfo.value.contractRelationshipFileIds = fileTable.value
        .filter((i) => i.type === 'REVIEW')
        .flatMap((i) => i.fileList)
        .map((f) => f.id);
      // 过滤出社会关系保险等复印件的id
      formInfo.value.socialCopyFileIds = fileTable.value
        .filter((i) => i.type === 'REVIEWSOCIETY')
        .flatMap((i) => i.fileList)
        .map((f) => f.id);
      formInfo.value.agId = props.fatherSubcontractingId || ''; // 关联分包协议id
      formInfo.value.orgId = orgId || '';
      formInfo.value.projectId = projectId || '';

      if (dialogType.value == 'add') {
        agreementPersonAdd(formInfo.value).then((res) => {
          if (res.code === 200) {
            ElMessage.success('添加成功');
            closeDialog();
            emit('closeDialog');
          } else {
            ElMessage.error(res.msg || '添加失败');
          }
        });
      } else {
        agreementPersonUpdate(formInfo.value).then((res) => {
          if (res.code === 200) {
            ElMessage.success('更新成功');
            closeDialog();
            emit('closeDialog');
          } else {
            ElMessage.error(res.msg || '更新失败');
          }
        });
      }
      // 校验通过，提交表单数据
      console.log('表单数据:', formInfo.value);
    } else {
      // 校验不通过，提示用户填写完整信息
      console.log('请填写完整信息');
    }
    submitLoading.value = false;
  });
};
// 抛出给父组件的方法
defineExpose({
  openDialog,
  closeDialog,
});
</script>

<style lang="scss" scoped>
.entryDate-item :deep(.el-form-item__content) {
  width: 100% !important;
}
.idCardBox {
  height: 234px;
  width: 392px;
}
.idCardBoxbg :hover {
  background-color: #000000;
}
.el-col {
  padding-bottom: 10px;
  box-sizing: border-box;
}
.row {
  display: flex;
  .label {
    width: auto;
  }
  .value {
    flex: 1;
  }
}
</style>
