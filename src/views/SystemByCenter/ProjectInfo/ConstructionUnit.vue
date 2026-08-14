<template>
  <div class="h-full">
    <DrawerDialog v-model="drawerVisible" :show-close="false" :append-to-body="true" :lock-scroll="false" :before-close="closeDialog">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-scrollbar v-loading="loading">
        <el-form class="flex flex-col w-[85%] justify-center projectInfo" ref="constructorFormRef" :model="form" :rules="rules" label-position="top">
          <el-row>
            <el-col :span="6">
              <el-form-item label="建设单位" prop="code">
                <el-input clearable class="mr-3" maxlength="50" style="width: 94%" v-model="form.code" placeholder="请输入" />
                <!-- <el-input maxlength="50" clearable v-model="form.name" placeholder="请输入" style="width: 59%" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="现场管理机构" prop="name">
                <el-input clearable maxlength="50" style="width: 88%" v-model="form.name" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="80">
            <el-col :span="12">
              <el-form-item label="单位负责人" prop="unitPrincipal">
                <el-input disabled v-model="form.unitPrincipal" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="unitPrincipalPhone">
                <el-input disabled v-model="form.unitPrincipalPhone" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="80">
            <el-col :span="12">
              <el-form-item label="安全部门负责人" prop="securityDepartmentPrincipal">
                <el-input disabled v-model="form.securityDepartmentPrincipal" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="securityDepartmentPrincipalPhone">
                <el-input disabled v-model="form.securityDepartmentPrincipalPhone" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="80">
            <el-col :span="12">
              <el-form-item label="安全中心（质安）负责人" prop="securityCenterPrincipal">
                <el-input disabled v-model="form.securityCenterPrincipal" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="securityCenterPrincipalPhone">
                <el-input disabled v-model="form.securityCenterPrincipalPhone" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="80">
            <el-col :span="24">
              <el-form-item label="项目简介" prop="intro">
                <el-input :rows="5" maxlength="10000" show-word-limit type="textarea" v-model="form.intro" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="80">
            <el-col :span="24">
              <el-form-item label="项目安全管理目标" prop="safetyManage">
                <el-input :rows="5" maxlength="10000" show-word-limit type="textarea" v-model="form.safetyManage" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-col :span="24">
            <el-form-item
              label="位置信息"
              prop="lng"
              style="display: block"
              :rules="[{ required: true, validator: validateLocation, trigger: ['change', 'blur'] }]">
              <MapLocationPicker
                @update:modelValue="handleMapChange"
                :isShowSearchInput="true"
                ref="mapPicker"
                v-model="locationData"
                :isDisabled="false" />
            </el-form-item>
          </el-col>
          <el-row class="pt-3">
            <el-col :span="24">
              <el-form-item label="附件资料" class="flex h-[22px]" prop="attachments">
                <span class="text-xs text-[#999999] absolute top-1">仅支持上传jpg/jpeg/pdf/png/gif/tif/psd/cdr格式</span>
              </el-form-item>
              <el-table :data="fileTable">
                <el-table-column label="资料名称" align="center" prop="documentName" width="150">
                  <template #default="scope">
                    <el-text v-if="scope.$index <= 2" class="color-[#f57676] mr-2">*</el-text>
                    <el-text>{{ scope.row.documentName }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="文件名称" prop="moduleFileName" min-width="200" show-overflow-tooltip>
                  <template #default="scope">
                    <FileUpload
                      :customModule="'SECTIONINFO_FILEUPLOAD'"
                      :uploadType="'link'"
                      :link="true"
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
                    <!-- <el-text v-else type="primary">{{ scope.row.moduleFileName ? scope.row.moduleFileName : '-' }}</el-text> -->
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
                    <el-button :disabled="!scope.row.fileUrl" link @click="handleDownload(scope.row.fileUrl, scope.row.moduleFileName)" type="primary"
                      >下载</el-button
                    >
                    <el-button :disabled="!scope.row.fileUrl" link type="danger" @click="delFileItem(scope.row)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24" class="pt-3">
              <el-form-item label="备注" prop="remark">
                <el-input maxlength="800" show-word-limit type="textarea" v-model="form.remark" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>
      <!-- <div>
        <WithPermission :menu-code="'systemCenter:constructionUnit:edit'">
          <el-button type="primary" :plain="isEditing ? false : true" @click="toggleEditMode">{{ isEditing ? '保存' : '编辑' }}</el-button>
        </WithPermission>
      </div> -->

      <template #footer>
        <div class="dialog-footer flex justify-center">
          <el-button @click="closeDialog">取 消</el-button>
          <el-button type="primary" @click="saveForm">保 存</el-button>
        </div>
      </template>
    </DrawerDialog>
    <el-empty class="scroll-height" description="暂无数据" v-show="!sectionProjectId" />
  </div>
</template>

<script setup>
import MapLocationPicker from './components/MapLocationPicker.vue';
import dayjs from 'dayjs';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import AppViewer from '@/components/biz/AppViewer.vue';
import { ref, reactive, onMounted, watch } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const sectionStore = useSectionStore();
const userStore = useUserStore();
const { projectId: sectionProjectId } = storeToRefs(sectionStore);
const { userIdentity } = storeToRefs(userStore);
const { orgId, name, projectId: userProjectId } = userIdentity.value;
import { getSectionDetail, updateSection } from '@/data/SectionInfo/SectionInfo';
import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { ElMessage } from 'element-plus';
import { downloadFileByName } from '@/utils/utils';
const emit = defineEmits(['update']);
const constructorFormRef = ref();

const drawerVisible = ref(false);

const locationData = ref({
  lng: 118.779745,
  lat: 32.039603,
  location: '江苏交通大厦',
});

// 类型映射（type）
const typeMap = {
  ORGANIZATION_ESTABLISH: '机构成立文件',
  ORGANIZATION_PIC: '组织机构图',
};

// const queryId = ref('');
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
const form = reactive({
  orgId: '',
  projectId: '',
  coordinate: '',
  location: '',
  members: [],
  unitPrincipal: '',
  unitPrincipalPhone: '',
  securityDepartmentPrincipalPhone: '',
  securityDepartmentPrincipal: '',
  securityCenterPrincipalPhone: '',
  securityCenterPrincipal: '',
  securityEngineer: '',
  securitySupervisor: '',
  projectManager: '',
  securityDirector: '',
  attachments: [],
  lng: 118.779745,
  lat: 32.039603,
});
const validateLocation = (rule, value, callback) => {
  if (!form?.location?.trim() || !form?.lng || !form?.lat) {
    callback(new Error('请选择有效的位置'));
  } else {
    callback();
  }
};
const rules = reactive({
  code: [{ required: true, message: '请输入建设单位', trigger: 'blur' }],
  workApproval: [{ required: true, message: '请上传工可批文附件', trigger: 'blur' }],
  name: [{ required: true, message: '请输入现场管理机构', trigger: 'blur' }],
  location: [
    {
      required: true,
      trigger: ['blur', 'change'],
      validator(rule, value, callback) {
        if (locationData.value.lng && locationData.value.lat && locationData.value.location) {
          callback(); // 校验成功，不传错误信息
        } else {
          callback(new Error('请输入位置信息'));
        }
      },
    },
  ],
  intro: [{ required: true, message: '请输入项目简介', trigger: 'blur' }],
  safetyManage: [{ required: true, message: '请输入项目安全管理目标', trigger: 'blur' }],
  attachments: [
    {
      required: true,
      trigger: 'blur',
      validator(rule, value, callback) {
        if (fileTable.value[0].fileUrl && fileTable.value[1].fileUrl) {
          callback(); // 校验成功，不传错误信息
        } else {
          callback(new Error('以下附件必传！'));
        }
      },
    },
  ],
});
const fileIndex = ref(0);
const initFileTableList = [
  {
    orderNum: 0,
    typeId: '',
    documentName: '机构成立文件',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    type: 'ORGANIZATION_ESTABLISH',
  },
  {
    orderNum: 1,
    typeId: '',
    documentName: '组织机构图',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    type: 'ORGANIZATION_PIC',
  },
];
const fileTable = ref([...initFileTableList]);

//删除附件
const delFileItem = (row) => {
  const index = fileTable.value.findIndex((file) => file.id === row.id);
  if (index !== -1) {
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

// 选择上传附件
const handleUploadFile = (index) => {
  fileIndex.value = index;
};
// 文件上传成功
const handleFileUploadSuccess = (file, row) => {
  const index = fileTable.value.findIndex((item) => item.orderNum == fileIndex.value);
  fileTable.value.splice(index, 1, {
    orderNum: fileIndex.value,
    id: form.id,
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

const saveForm = async () => {
  constructorFormRef.value?.validate((valid) => {
    if (valid) {
      wrapLoading(async () => {
        form.orgId = orgId;
        form.projectId = userProjectId;
        form.attachments = [];
        fileTable.value.forEach((item) => {
          const attachmentItem = {
            type: item.type,
            fileIds: item.moduleFileId ? [item.moduleFileId] : [],
            recordNo: item.recordNo,
          };
          form.attachments.push(attachmentItem);
        });
        // return;
        delete form.files;
        let obj = {
          isManage: false,
          ...form,
          ...locationData.value,
        };
        await updateSection(obj).then(() => {
          ElMessage.success('编辑成功');
          drawerVisible.value = false;
          emit('update', form.projectId);
        });
      });
    }
  });
};

function handleDownload(filePath, fileName) {
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}
const handleMapChange = (val) => {
  form.location = val.location || '';
  form.lng = val.lng || null;
  form.lat = val.lat || null;
};

const updateFormFromMembers = (members) => {
  members.forEach((member) => {
    const mapping = memberTypeMapping[member.type];
    if (mapping) {
      form[mapping.prop] = member.fullName;
      form[mapping.prop + 'Phone'] = member.cellphone;
    }
  });
};

const initFileTable = (backendData) => {
  const table = [];
  Object.keys(backendData).forEach((categoryKey) => {
    backendData[categoryKey].forEach((file) => {
      const type = typeMap[categoryKey];
      table.push({
        orderNum: table.length + 1,
        id: form.id,
        documentName: type,
        moduleFileName: file.fileName,
        createBy: file.createBy.name,
        createTime: file.createTime,
        fileUrl: file.filePath,
        moduleFileId: file.id,
        type: categoryKey,
      });
    });
  });
  fileTable.value = table;
};

const resetForm = () => {
  if (!constructorFormRef.value) return;
  constructorFormRef.value.resetFields();
};

const getProjectInfo = (id) => {
  wrapLoading(async () => {
    const targetId = id;
    if (!targetId) return;
    const { data } = await getProjectDetail(targetId);
    if (data && data?.zhbId) {
      getInfo(data?.zhbId);
    }
  });
};

const getInfo = (id) => {
  if (!constructorFormRef.value) return;
  constructorFormRef.value.resetFields();
  wrapLoading(async () => {
    const targetId = id;
    if (!targetId) return;
    const { data } = await getSectionDetail(targetId);
    Object.assign(form, data);
    if (data.members) {
      updateFormFromMembers(data.members);
    }
    if (data.location) {
      locationData.value.lat = data.lat;
      locationData.value.lng = data.lng;
      locationData.value.location = data.location;
    }
    if (data.files) {
      initFileTable(data.files);
    }
  });
};

const closeDialog = () => {
  resetForm();
  drawerVisible.value = false;
  fileTable.value = [...initFileTableList];
};

watch(
  () => sectionProjectId,
  (val) => {
    resetForm();
    if (val?.value) {
      getProjectInfo(val?.value);
    }
  },
  { immediate: true, deep: true }
);

const openDrawer = (row) => {
  drawerVisible.value = true;
  getProjectInfo(row);
};

defineExpose({
  openDrawer,
});

onMounted(() => {});
</script>

<style scoped lang="scss">
.scroll-height {
  height: calc(100vh - 180px);
}
.projectInfo {
  margin: 0 auto;
}
</style>
