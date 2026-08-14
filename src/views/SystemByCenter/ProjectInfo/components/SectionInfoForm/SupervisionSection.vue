<template>
  <!-- 监理标段 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :show-close="false" :lock-scroll="false">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-scrollbar v-loading="addLoading">
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="px-40">
          <el-row :gutter="40">
            <el-col :span="6" class="section-code-col">
              <el-form-item label="标段号" prop="code">
                <el-input clearable maxlength="50" v-model="form.code" placeholder="请输入" />
                <!-- <el-input clearable maxlength="50" style="width: 58%" v-model="form.name" placeholder="请输入" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="6" class="section-code-col-l">
              <el-form-item label="现场管理机构" prop="name">
                <el-input clearable maxlength="50" v-model="form.name" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="资质等级" prop="certification">
                <el-input maxlength="50" v-model="form.certification" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="总监理工程师" prop="securityEngineer">
                <el-input disabled maxlength="50" v-model="form.securityEngineer" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="securityEngineerPhone">
                <el-input disabled maxlength="50" v-model="form.securityEngineerPhone" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="安全专业监理工程师" prop="securitySupervisor">
                <el-input disabled maxlength="50" v-model="form.securitySupervisor" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="securitySupervisorPhone">
                <el-input disabled maxlength="50" v-model="form.securitySupervisorPhone" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="合同价（万元）" prop="price">
                <el-input @input="handlePrice" maxlength="50" v-model="form.price" placeholder="请输入">
                  <template #append>
                    <el-text>万元</el-text>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="合同签订日期" prop="signDate">
                <el-date-picker placeholder="年/月/日" style="width: 100%" format="YYYY-MM-DD" value-format="x" v-model="form.signDate" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item
                label="位置信息"
                prop="lng"
                style="display: block"
                :rules="[{ required: true, validator: validateLocation, trigger: 'change' }]">
                <MapLocationPicker
                  @update:modelValue="handleMapChange"
                  v-model="locationData"
                  ref="mapPicker"
                  :isShowSearchInput="true"
                  :isDisabled="false" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40" class="pt-4">
            <el-col :span="24">
              <el-form-item label="监理范围（按合同约定填写）" prop="jlScope">
                <el-input
                  :autosize="{ minRows: 3, maxRows: 5 }"
                  maxlength="10000"
                  show-word-limit
                  type="textarea"
                  v-model="form.jlScope"
                  placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row class="pt-4">
            <el-col :span="24">
              <el-form-item label="安全生产条件核查资料清单" class="flex" prop="attachments">
                <span class="text-xs text-[#999999] absolute top-1">仅支持上传jpg/jpeg/pdf/png/gif/tif/psd/cdr格式</span>
              </el-form-item>
              <el-table :data="fileTable">
                <el-table-column label="资料名称" align="center" prop="documentName" width="250">
                  <template #default="scope">
                    <el-text v-if="scope.$index <= 4" class="color-[#f57676] mr-2">*</el-text>
                    <el-text>{{ scope.row.documentName }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="上传文件名称" prop="moduleFileName" min-width="200" show-overflow-tooltip>
                  <template #default="scope">
                    <FileUpload
                      :customModule="'SECTIONINFO_FILEUPLOAD'"
                      :uploadType="'link'"
                      :link="true"
                      :org-id="''"
                      :project-id="''"
                      v-if="!scope.row.fileUrl"
                      @on-success="(res) => handleFileUploadSuccess(res, scope.row)"
                      @click="handleUploadFile(scope.row.orderNum)"
                      :limit="1"
                      :showFile="false"
                      :uploadParams="{ fileTypeDescription: scope.row.fileTypeDescription }"
                      :file-type="['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr']">
                    </FileUpload>
                    <AppViewer :viewer-type="'custom'" :file-url="scope.row.fileUrl ?? ''" v-else>
                      <template #custom>
                        <el-text type="primary">{{ scope.row.moduleFileName }}</el-text>
                      </template>
                    </AppViewer>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="createBy" label="提交人" width="130">
                  <template #default="{ row }">
                    <span>{{ row?.createBy ? row?.createBy : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="createTime" label="提交日期" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row?.createTime ? row?.createTime : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
                  <template #default="scope">
                    <el-button
                      link
                      :disabled="!scope.row?.fileUrl"
                      @click="handleDownload(scope.row.fileUrl, scope.row.moduleFileName)"
                      type="primary"
                      >下载</el-button
                    >

                    <el-button link :disabled="!scope.row?.fileUrl" type="danger" @click="delFileItem(scope.row)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-col>
          </el-row>
          <el-row :gutter="40" class="pt-4">
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input
                  :autosize="{ minRows: 3, maxRows: 5 }"
                  maxlength="10000"
                  show-word-limit
                  type="textarea"
                  v-model="form.remark"
                  placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </DrawerDialog>
  </div>
</template>
<script setup>
import MapLocationPicker from '../../components/MapLocationPicker.vue';
import { ref, reactive } from 'vue';
import dayjs from 'dayjs';
import { FileOptions } from './Enumeration';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import AppViewer from '@/components/biz/AppViewer.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, name, projectId } = userIdentity.value;
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { getSectionDetail, updateSection } from '@/data/SectionInfo/SectionInfo';
import { downloadFileByName } from '@/utils/utils';
const emit = defineEmits(['update']);
const memberTypeMapping = {
  // 建设单位
  'JS-01': { label: '单位负责人', prop: 'unitPrincipal' },
  'JS-02': { label: '安全部门负责人', prop: 'securityDepartmentPrincipal' },
  'JS-03': { label: '安全中心（质安）负责人', prop: 'securityCenterPrincipal' },
  // 监理单位
  'JL-01': { label: '总监理工程师', prop: 'securityEngineer' },
  'JL-02': { label: '安全专业监理工程师', prop: 'securitySupervisor' },
  // 施工单位
  'SG-01': { label: '安全总监', prop: 'projectManager' },
  'SG-02': { label: '项目经理', prop: 'securityDirector' },
};
const mapPicker = ref();
const locationData = ref({
  lng: 118.779745,
  lat: 32.039603,
  location: '江苏交通大厦',
});
const fileIndex = ref(0);
const initFormData = {
  orgId: '',
  name: '',
  certification: '',
  price: '',
  signDate: '',
  location: '',
  lng: '',
  lat: '',
  members: [],
  securityEngineer: '',
  securitySupervisor: '',
  securityEngineerPhone: '',
  securitySupervisorPhone: '',
  attachments: [],
};
const validateLocation = (rule, value, callback) => {
  if (!form.value?.location?.trim() || !form.value?.lng || !form.value?.lat) {
    callback(new Error('请选择有效的位置'));
  } else {
    callback();
  }
};
const initFileTableList = [
  {
    orderNum: 0,
    typeId: '',
    documentName: '单位资质证书',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    category: 4,
    type: 'QUALIFICATION_CERTIFICATE',
  },
  {
    orderNum: 1,
    typeId: '',
    documentName: '总监理工程师任命文件',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    category: 5,
    type: 'DIRECTOR_APPOINTMENT',
  },
  {
    orderNum: 2,
    typeId: '',
    documentName: '合同中对安全监理人员的要求',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    category: 6,
    type: 'CONTRACT_REQUIREMENT',
  },
  {
    orderNum: 3,
    typeId: '',
    documentName: '建设单位与监理单位安全生产合同',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    category: 7,
    type: 'CONSTRUCTION_CONTRACT',
  },
  {
    orderNum: 4,
    typeId: '',
    documentName: '组织机构图',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    category: 2,
    type: 'ORGANIZATION_PIC',
  },
];
const fileTable = ref([...initFileTableList]);
const formRef = ref();
const form = ref({ ...initFormData });
const drawerVisible = ref(false);
const validateFiles = (rule, value, callback) => {
  let isAllUploaded = true;
  fileTable.value.forEach((item) => {
    if (!item.fileUrl) {
      isAllUploaded = false;
    }
  });
  if (isAllUploaded) {
    callback();
  } else {
    callback(new Error('请上传所有必填的附件'));
  }
};
const rules = reactive({
  name: [{ required: true, message: '请输入现场管理机构', trigger: 'blur' }],
  code: [{ required: true, message: '请输入标段号', trigger: 'blur' }],
  certification: [{ required: true, message: '请输入资质等级', trigger: 'blur' }],
  attachments: [{ required: true, validator: validateFiles, trigger: 'blur' }],
  price: [
    { required: true, message: '请输入合同价', trigger: 'blur' },
    { pattern: /^\d+(\.\d{1,6})?$/, message: '小数点超出限制，请保持在6位以内', trigger: 'blur' },
  ],
  signDate: [{ required: true, message: '请选择合同签订日期', trigger: 'blur' }],
  location: [{ required: true, message: '请输入位置信息', trigger: 'blur' }],
});
const handleUploadFile = (index) => {
  fileIndex.value = index;
};
const updateFormFromMembers = (members) => {
  members.forEach((member) => {
    const mapping = memberTypeMapping[member.type];
    if (mapping) {
      form.value[mapping.prop] = member.fullName;
      form.value[mapping.prop + 'Phone'] = member.cellphone;
    }
  });
};

const handlePrice = (value) => {
  if (value < 0) {
    form.value.price = 0;
  }
};

const handleMapChange = (val) => {
  form.value.location = val.location || '';
  form.value.lng = val.lng || null;
  form.value.lat = val.lat || null;
};

function handleDownload(filePath, fileName) {
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}
const delFileItem = async (row) => {
  const fixedTypes = FileOptions.options.map((item) => item.value);
  if (fixedTypes.includes(row.type)) {
    const fileTableIndex = fileTable.value.findIndex((item) => item.orderNum === row.orderNum);
    fileTable.value[fileTableIndex] = {
      ...fileTable.value[fileTableIndex],
      fileUrl: null,
      createBy: '',
      createTime: '',
      moduleFileName: '',
      moduleFileId: '',
    };
  }
};

// 文件上传成功
const handleFileUploadSuccess = (file, row) => {
  const index = fileTable.value.findIndex((item) => item.orderNum == fileIndex.value);
  fileTable.value.splice(index, 1, {
    orderNum: fileIndex.value,
    id: form.value.id,
    documentName: fileTable.value[index].documentName,
    moduleFileName: file.fileName,
    createBy: name,
    createTime: dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss'),
    fileUrl: file.filePath,
    moduleFileId: file.id,
    type: row.type,
    recordNo: fileTable.value[index].recordNo ?? '',
  });
};
const reset = () => {
  form.value = { ...initFormData };
  if (!formRef.value) return;
  formRef.value.resetFields();
  fileTable.value = initFileTableList;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  drawerVisible.value = false;
  fileTable.value = initFileTableList;
};

const initFileTable = (backendData) => {
  const table = [];
  const typeOrderMap = {};
  initFileTableList.forEach((item, index) => {
    typeOrderMap[item.type] = index;
  });

  Object.keys(backendData).forEach((enumKey) => {
    const fileList = backendData[enumKey];
    const documentName = FileOptions.mapper[enumKey] || '-';
    fileList.forEach((file) => {
      table.push({
        orderNum: table.length + 1,
        id: form.value.id,
        documentName: documentName,
        moduleFileName: file.fileName,
        createBy: file.createBy?.name || '',
        createTime: file.createTime,
        fileUrl: file.filePath,
        moduleFileId: file.id,
        type: enumKey,
        recordNo: file.recordNo,
      });
    });
  });

  // 根据 initFileTableList 的顺序排序
  table.sort((a, b) => {
    return typeOrderMap[a.type] - typeOrderMap[b.type];
  });

  fileTable.value = table;
};

const getSectionInfo = (id) => {
  updateTrrLoading(async () => {
    const { data } = await getSectionDetail(id);
    Object.assign(form.value, data);
    if (data.members && data.members?.length > 0) {
      updateFormFromMembers(data.members);
    }
    if (data.location || data.lat || data.lng) {
      locationData.value.lat = data?.lat;
      locationData.value.lng = data?.lng;
      locationData.value.location = data?.location;
    }

    if (data.files) {
      initFileTable(data.files);
    }
  });
};

const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        form.value.orgId = orgId;
        form.value.projectId = projectId;
        form.value.attachments = [];
        fileTable.value.forEach((item) => {
          const attachmentItem = {
            type: item.type,
            fileIds: item.moduleFileId ? [item.moduleFileId] : [],
            recordNo: item.recordNo,
          };
          form.value.attachments.push(attachmentItem);
        });
        delete form.value.files;
        let obj = {
          isManage: false,
          ...form.value,
          ...locationData.value,
        };
        await updateSection(obj).then(() => {
          ElMessage.success('编辑成功');
          cancel();
          emit('update');
        });
      });
    }
  });
};

const openDrawer = (obj) => {
  drawerVisible.value = true;
  getSectionInfo(obj?.id);
};
defineExpose({
  openDrawer,
});
</script>
<style scoped lang="scss">
// 仅缩小“标段号”与“现场管理机构”之间的间距，不影响后续字段布局。
.section-code-col :deep(.el-form-item) {
  margin-right: -16px;
}
.section-code-col-l :deep(.el-form-item) {
  margin-left: -10px;
}
</style>
