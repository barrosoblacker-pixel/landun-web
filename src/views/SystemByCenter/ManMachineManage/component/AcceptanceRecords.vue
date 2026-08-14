<template>
  <!-- 劳保用品验收记录 -->
  <div class="w-full h-full overflow-hidden flex flex-col">
    <div class="flex h-full pt-4">
      <div class="flex flex-col">
        <el-aside
          width="240px"
          style="background-color: rgba(247, 247, 247, 1); padding: 0 13px"
          class="flex items-center justify-center flex-col rounded-md h-full w-full">
          <el-button v-permission="'systemCenter:mmmgmt:addAcceptance'" class="w-full mt-4" type="primary" @click="handleRename(null, 'add')"
            >新增验收记录</el-button
          >
          <el-scrollbar class="w-full pt-3" v-loading="loading">
            <template v-if="acceptanceRecordList?.length > 0">
              <div
                class="text-sm mb-2 bg-[#fafbfb] rounded-md p-2 cursor-pointer"
                v-for="row in acceptanceRecordList"
                :key="row.id"
                @click="handleItemClick(row)"
                :class="{ 'active-card': selectedId === row.id }">
                <div class="'flex flex-col justify-between gap-y-1'">
                  <div class="flex justify-between items-center mb-1">
                    <el-tooltip effect="dark" :content="`${row.checkName}`" placement="top-start">
                      <el-text class="name-truncate"> {{ row.checkName }}</el-text>
                    </el-tooltip>
                    <el-tooltip trigger="click" placement="bottom" effect="light">
                      <template #content>
                        <div class="flex flex-col item+s-start gap-1">
                          <div>
                            <WithPermission :menu-code="'systemCenter:mmmgmt:acceptanceRename'">
                              <el-button type="primary" link @click.stop="handleRename(row, 'edit')">重命名</el-button>
                            </WithPermission>
                          </div>
                          <div>
                            <!-- :disabled="!row.hcId" -->
                            <WithPermission :menu-code="'systemCenter:mmmgmt:acceptanceExport'">
                              <el-button type="primary" link @click.stop="customExport(row)">自定义导出</el-button>
                            </WithPermission>
                          </div>
                          <div>
                            <WithPermission :menu-code="'systemCenter:mmmgmt:acceptanceDelete'">
                              <el-button type="danger" link @click.stop="handleDelete(row)">删除</el-button>
                            </WithPermission>
                          </div>
                        </div>
                      </template>
                      <el-icon :size="14" @click.stop class="w-[30px] h-[20px]">
                        <MoreFilled class="cursor-pointer" />
                      </el-icon>
                    </el-tooltip>
                  </div>
                </div>
              </div>
            </template>
            <template v-else>
              <el-empty description="暂无数据" :image-size="120" />
            </template>
          </el-scrollbar>
        </el-aside>
      </div>

      <el-container>
        <el-main v-loading="addLoading" class="drawerForm_main">
          <el-scrollbar>
            <el-form ref="drawerRef" :model="drawerForm" label-position="top" :rules="rules" class="overflow-x-hidden px-8">
              <el-row :gutter="40">
                <el-col :span="12">
                  <el-form-item label="劳保用品名称" prop="ppeName">
                    <el-select clearable :disabled="!isEditing" v-model="drawerForm.ppeName" placeholder="请选择" @change="handleSelected">
                      <el-option v-for="item in statisticsList" :key="item.id" :label="item.ppeName" :value="item.id"> </el-option>
                    </el-select>
                    <!-- <el-input maxlength="50" :disabled="!isEditing" v-model="drawerForm.ppeName" placeholder="请输入"></el-input> -->
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item clearable label="采购批次" prop="procurementBatch">
                    <el-input maxlength="50" :disabled="!isEditing" v-model="drawerForm.procurementBatch" placeholder="请输入"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="40">
                <el-col :span="12">
                  <el-form-item label="采购数量" prop="ppeNumber">
                    <el-space>
                      <el-input
                        @input="handlePpeNumberInput"
                        type="number"
                        maxlength="10"
                        :disabled="!isEditing"
                        v-model.number="drawerForm.ppeNumber"
                        placeholder="请输入"></el-input>
                    </el-space>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item clearable label="生产厂家" prop="manufacturer">
                    <el-autocomplete
                      :disabled="!isEditing"
                      v-model="drawerForm.manufacturer"
                      :fetch-suggestions="remoteCompany"
                      clearable
                      placeholder="请输入" />
                    <!-- <el-input maxlength="50" :disabled="!isEditing" v-model="drawerForm.manufacturer" placeholder="请输入"></el-input> -->
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="40">
                <el-col :span="12">
                  <el-form-item label="生产日期" prop="productionDate">
                    <el-date-picker
                      clearable
                      :disabled-date="disabledDatePicker"
                      :disabled="!isEditing"
                      v-model="drawerForm.productionDate"
                      style="width: 100%"
                      type="date"
                      value-format="YYYY-MM-DD"
                      placeholder="年/月/日"></el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="有效期至" prop="validityDate">
                    <el-date-picker
                      clearable
                      :disabled="!isEditing"
                      v-model="drawerForm.validityDate"
                      style="width: 100%"
                      type="date"
                      value-format="YYYY-MM-DD"
                      placeholder="年/月/日"></el-date-picker>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="40">
                <el-col :span="12">
                  <el-form-item label="规格/型号" prop="specification">
                    <el-input clearable maxlength="50" :disabled="!isEditing" v-model="drawerForm.specification" placeholder="请输入"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="验收人" prop="checkPeople">
                    <el-select clearable :disabled="!isEditing" multiple v-model="drawerForm.checkPeople" placeholder="请选择">
                      <el-option v-for="item in userList" :key="item.userId" :label="item.name" :value="item.userId"> </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="40">
                <el-col :span="12">
                  <el-form-item label="采购日期" prop="checkDate">
                    <el-date-picker
                      clearable
                      :disabled-date="disabledDatePicker"
                      :disabled="!isEditing"
                      v-model="drawerForm.checkDate"
                      style="width: 100%"
                      type="date"
                      value-format="YYYY-MM-DD"
                      placeholder="年/月/日"></el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="验收结果" prop="checkResult">
                    <el-select clearable :disabled="!isEditing" v-model="drawerForm.checkResult" placeholder="请选择">
                      <el-option label="合格" value="1" />
                      <el-option label="不合格" value="0" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="验收内容" prop="checkContent">
                <el-input
                  clearable
                  maxlength="10000"
                  show-word-limit
                  :disabled="!isEditing"
                  v-model="drawerForm.checkContent"
                  type="textarea"></el-input>
              </el-form-item>
              <el-form-item label="不合格处理意见" prop="belowStandardIdea" v-if="drawerForm.checkResult === '0'">
                <el-input
                  clearable
                  maxlength="10000"
                  show-word-limit
                  :disabled="!isEditing"
                  v-model="drawerForm.belowStandardIdea"
                  type="textarea"></el-input>
              </el-form-item>
              <el-form-item prop="attachments" class="attachments" label-position="right">
                <template #label>
                  <span> 附件 </span>
                  <el-button type="primary" disabled v-if="!isEditing" class="mx-[8px]">上传</el-button>
                  <FileUpload
                    v-else
                    :showFile="false"
                    :showTips="false"
                    class="fileUpload"
                    :disabled="!isEditing"
                    @on-success="handleUploadSuccess"
                    v-model="drawerForm.otherFiles"
                    :customModule="'MMMGMT_UPLOAD'"
                    :size="'small'"
                    :fileType="['jpg', 'jpeg', 'png', 'pdf', 'tif', 'gif', 'cdr', 'psd']"
                    :limit="99"
                    :org-id="''"
                    :project-id="''" />
                  <span class="text-[13px] text-[#c3c3c3]">支持上传jpg/jpeg/pdf/png/gif/tif/psd/cdr格式</span>
                </template>
              </el-form-item>
              <el-table :data="fileTable">
                <el-table-column align="center" label="序号" width="55" type="index" />
                <el-table-column label="文件名称" align="center" prop="materialFileName" min-width="150" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text class="pr-2" v-if="scope.$index == 1" style="color: #f57676">*</el-text>
                    <el-text>{{ scope.row.materialFileName }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="上传文件名称" prop="moduleFileName" min-width="200" show-overflow-tooltip>
                  <template #default="scope">
                    <FileUpload
                      class="fileUpload"
                      :disabled="!isEditing"
                      :customModule="'MMMGMT_UPLOAD'"
                      :uploadType="'link'"
                      :link="true"
                      :org-id="''"
                      :project-id="''"
                      v-if="!scope.row.moduleFileUrl && isEditing"
                      @on-success="(res) => handleFileUploadSuccess(res, scope.row)"
                      @click="handleUploadFile(scope.row.orderNum)"
                      :limit="1"
                      :showFile="false"
                      :uploadParams="{ fileTypeDescription: scope.row.fileTypeDescription }"
                      :file-type="['jpg', 'jpeg', 'png', 'pdf', 'gif', 'tif', 'cdr', 'psd']">
                    </FileUpload>
                    <AppViewer :file-url="scope.row.moduleFileUrl ?? ''" :viewer-type="'custom'" v-else-if="scope.row.moduleFileName">
                      <template #custom>
                        <el-text type="primary" v-if="scope.row.moduleFileName">{{ scope.row.moduleFileName }}</el-text>
                      </template>
                    </AppViewer>
                    <el-text v-else>{{ '-' }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="createBy" label="提交人" min-width="120" show-overflow-tooltip>
                  <template #default="scope">
                    {{ scope?.row?.createBy ? scope?.row?.createBy : '-' }}
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="createTime" label="提交时间" min-width="150" show-overflow-tooltip>
                  <template #default="scope">
                    {{ scope?.row?.createTime ? scope?.row?.createTime : '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center" min-width="150">
                  <template #default="scope">
                    <el-button
                      :disabled="!scope.row.moduleFileUrl || !isEditing"
                      link
                      @click="handleDownload(scope.row.moduleFileUrl, scope.row.moduleFileName)"
                      type="primary"
                      >下载</el-button
                    >
                    <el-button :disabled="!scope.row.moduleFileUrl || !isEditing" link type="danger" @click="delFileItem(scope.$index, scope.row)"
                      >删除</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>
            </el-form>
          </el-scrollbar>
        </el-main>
      </el-container>
      <WithPermission :menu-code="'systemCenter:mmmgmt:acceptanceSave'">
        <el-button type="primary" :plain="isEditing ? false : true" @click="toggleEditMode">{{ isEditing ? '保存' : '编辑' }}</el-button>
      </WithPermission>
    </div>

    <DefaultDialog :show-close="true" :title="'重命名'" v-model="visible" @close="closeDialog" width="26%" destroy-on-close>
      <el-form ref="formRef" :model="form" label-position="top" class="font-norma">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="checkName">
              <el-input maxlength="50" clearable v-model="form.checkName" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer flex justify-center">
          <el-button @click="resetForm">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'PPE_CHECK_LOG'" />
  </div>
</template>
<script setup>
import { queryKeyWordsList } from '@/data/OperationManage/dataManage';
import AppViewer from '@/components/biz/AppViewer.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { downloadFileByName, formatPersonList } from '@/utils/utils';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import dayjs from 'dayjs';
// import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
// import Fa6SolidReply from '~icons/fa6-solid/reply';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
// import BlockItemGroup from './AcceptanceRecordList.vue';
import MoreFilled from '~icons/ep/more-filled';
import { ElMessageBox, ElMessage } from 'element-plus';
// const emit = defineEmits(['closeDrawer']);
import {
  getAcceptanceRecord,
  editAcceptanceRecord,
  queryAcceptanceRecordDetail,
  addAcceptanceRecord,
  deleteAcceptanceRecord,
  getLabourProtectionApplianceList,
} from '@/data/labourProtectionAppliance/labourProtectionAppliance';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgList, projectId: userProjectId } = storeToRefs(useSectionStore());
const { orgId, projectId, type, accountId } = userIdentity.value;
const visible = ref(false);
const formRef = ref();
const statisticsList = ref([]);
const selectedId = ref(null);

const initFileData = [
  {
    orderNum: 0,
    typeId: '',
    materialFileName: '检测报告',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    moduleFileUrl: null,
    moduleFileId: '',
    fileTypeDescription: 'testReports',
  },
  {
    orderNum: 1,
    typeId: '',
    materialFileName: '合格证',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    moduleFileUrl: null,
    moduleFileId: '',
    fileTypeDescription: 'qualification',
  },
];
// 附件id
const fileIndex = ref(0);
let fileTable = ref(JSON.parse(JSON.stringify(initFileData)));

// const handleClose = () => {
//   emit('closeDrawer');
// };

const initCheckPeople = [accountId];

const acceptanceRecordList = ref([]);

// 初始化表单
const initAddForm = () => {
  drawerForm.checkResult = '1';
  drawerForm.id = '';
  drawerForm.ppeId = '';
  drawerForm.ppeName = '';
  drawerForm.checkDate = dayjs().format('YYYY-MM-DD');
  drawerForm.manufacturer = '';
  drawerForm.productionDate = '';
  fileTable.value = [
    {
      orderNum: 0,
      typeId: '',
      materialFileName: '检测报告',
      moduleFileName: '',
      createBy: '',
      createTime: '',
      moduleFileUrl: null,
      moduleFileId: '',
      fileTypeDescription: 'testReports',
    },
    {
      orderNum: 1,
      typeId: '',
      materialFileName: '合格证',
      moduleFileName: '',
      createBy: '',
      createTime: '',
      moduleFileUrl: null,
      moduleFileId: '',
      fileTypeDescription: 'qualification',
    },
  ];
  drawerForm.validityDate = '';
  drawerForm.checkPeople = initCheckPeople;
  drawerForm.checkContent = '';
  drawerForm.belowStandardIdea = '';
  drawerForm.specification = '';
  drawerForm.ppeNumber = '';
  drawerForm.procurementBatch = '';
  isEditing.value = false;
};

const drawerForm = reactive({
  ppeId: '',
  orgId: '',
  id: '',
  ppeName: '',
  manufacturer: '',
  productionDate: '',
  validityDate: '',
  specification: '',
  checkPeople: initCheckPeople,
  checkDate: '',
  checkResult: '1',
  checkContent: '',
  belowStandardIdea: '',
  reportFiles: [], //检测报告档案文件id
  qcFiles: [], //合格证档案文件id
  otherFiles: [], // 其他附件
});
const drawerRef = ref();
const validateValidityDate = (rule, value, callback) => {
  const prodDate = drawerForm.productionDate;
  if (!value || !prodDate) {
    callback('请选择有效期');
    return;
  }
  const validDate = new Date(value);
  const pDate = new Date(prodDate);
  if (validDate <= pDate) {
    callback(new Error('有效期必须大于生产日期'));
  } else {
    callback();
  }
};

const module = ref('');

const validateProductionDate = (rule, value, callback) => {
  const validDate = drawerForm.validityDate;
  if (!value) {
    callback('请选择生产日期');
    return;
  }
  const validDateObj = new Date(validDate);
  const prodDateObj = new Date(value);
  if (validDateObj <= prodDateObj) {
    callback(new Error('生产日期必须早于有效期'));
  } else {
    callback();
  }
};

// 只验证合格证是否上传
const validateFiles = (rule, value, callback) => {
  let isAllUploaded = true;
  fileTable.value.forEach((item) => {
    if (item.orderNum == 1 && !item.moduleFileUrl) {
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
  ppeName: [{ required: true, message: '请选择劳保用品名称', trigger: 'blur' }],
  manufacturer: [{ required: true, message: '请输入生产厂家', trigger: 'blur' }],
  attachments: [{ required: true, validator: validateFiles, trigger: 'blur' }],
  validityDate: [{ required: true, validator: validateValidityDate, trigger: ['change', 'blur'], dependencies: ['productionDate'] }],
  productionDate: [{ required: true, validator: validateProductionDate, trigger: 'change', dependencies: ['validityDate'] }],
  checkPeople: [{ required: true, message: '请选择验收人', trigger: 'blur' }],
  checkDate: [{ required: true, message: '请选择采购日期', trigger: 'blur' }],
  checkResult: [{ required: true, message: '验收结果不能为空', trigger: 'blur' }],
  belowStandardIdea: [{ required: true, message: '请输入不合格处理意见', trigger: 'blur' }],
  ppeNumber: [{ required: true, message: '请输入采购数量', trigger: 'blur' }],
  procurementBatch: [{ required: true, message: '请输入采购批次', trigger: 'blur' }],
  textArea: [
    { required: true, message: '请输入内容', trigger: 'blur' },
    { max: 800, message: '最多只能输入800个字符', trigger: 'blur' },
  ],
});

const initForm = {
  checkName: '',
};
const form = ref({ ...initForm });
const isEditing = ref(false);
const userList = ref([]);

async function toggleEditMode() {
  if (isEditing.value) {
    saveForm();
  } else {
    isEditing.value = true;
  }
}

const disabledDatePicker = (time) => {
  const today = new Date();
  return time.getTime() > today.getTime();
};

function handleItemClick(item) {
  selectedId.value = item.id;
  resetDrawerForm();
  getAcceptanceRecordDetail(item.id);
}

const resetDrawerForm = () => {
  if (!drawerRef.value) return;
  isEditing.value = false;
  drawerRef.value.resetFields();
};

// 自定义导出
const customExportDialogRef = ref(null);
const customExport = (row) => {
  customExportDialogRef.value.showDialog([row]);
};

const handlePpeNumberInput = (value) => {
  if (value < 0) {
    drawerForm.ppeNumber = 0;
  }
};

//获取当前标段下的管理人员
const getUsagePerson = async () => {
  const { rows } = await getIdentityList({
    // orgId: sectionId.value ?? orgId,
    projectId: userProjectId.value ?? projectId,
    approvestatus: 'APPROVAL',
    status: 'ACTIVE',
    includeIdentityTypes: [type],
    excludeIdentityTypes: ['WORKER'],
    orgIds: orgList.value.map((item) => item.id),
  });
  if (rows) {
    userList.value = rows.map((item) => {
      return {
        userId: item.accountId,
        name: item.name,
        identityId: item.id,
      };
    });
  }
};
const closeDialog = () => {
  form.value = { ...initForm };
  resetForm();
};

const mergeFileData = (fileType, apiData) => {
  const baseFiles = [...initFileData];
  if (!Array.isArray(apiData) || apiData.length === 0) {
    clearFileByType(fileType);
    return;
  }
  if (fileType !== 'other') {
    if (['testReports', 'qualification'].includes(fileType)) {
      const baseFile = baseFiles.find((item) => item.fileTypeDescription === fileType);
      if (baseFile) {
        if (Array.isArray(apiData) && apiData.length > 0) {
          const matchedFile = apiData[0];
          Object.assign(baseFile, {
            moduleFileName: matchedFile.fileName,
            moduleFileUrl: matchedFile.filePath,
            createBy: matchedFile.createBy?.name || '',
            createTime: matchedFile.createTime || '',
            moduleFileId: matchedFile.id,
          });
        }
      }
    }
  }
  const newOthers = [];
  if (fileType === 'other' && Array.isArray(apiData) && apiData.length > 0) {
    newOthers.push(
      ...apiData.map((file, index) => ({
        orderNum: baseFiles.length + index,
        materialFileName: `其他`,
        moduleFileName: file.fileName,
        createBy: file.createBy?.name || '',
        createTime: file.createTime || '',
        moduleFileUrl: file.filePath,
        moduleFileId: file.id,
        fileTypeDescription: 'other',
      }))
    );
  }

  fileTable.value = [
    ...baseFiles, // 固定的两个附件
    ...newOthers, // 其他附件
  ];
};

const handleRename = (row, type) => {
  module.value = type;
  if (row) {
    visible.value = true;
    const { ppeId, id, checkName } = row;
    form.value.checkName = checkName;
    form.value.ppeId = ppeId;
    form.value.id = id;
  } else {
    initAddForm();
    selectedId.value = '';
    // form.value.checkDate = dayjs().format('YYYY-MM-DD');
    form.value.checkName = `${dayjs(new Date()).format('YYYY-MM-DD')}验收记录`;
    isEditing.value = true;
  }
};

// 选择上传附件
const handleUploadFile = (index) => {
  fileIndex.value = index;
};

const handleUploadSuccess = async (file) => {
  const obj = {
    orderNum: fileTable.value.length + 1,
    materialFileName: '其他',
    moduleFileName: file.fileName,
    createBy: userIdentity.value.name,
    createTime: file.createTime,
    moduleFileUrl: file.filePath,
    moduleFileId: file.id,
  };
  fileTable.value.push(obj);
};

const getStatisticsList = () => {
  const orgIds = orgList.value.map((item) => item.id);
  let obj = {
    // pageNumber: paginationParams.value.pageNumber,
    // pageSize: paginationParams.value.pageSize,
    orgIds: orgIds,
    orgId: orgId,
    projectId: projectId,
  };
  wrapLoading(async () => {
    const {
      data: { rows },
    } = await getLabourProtectionApplianceList(obj);
    statisticsList.value = rows || [];
  });
};

// 文件上传成功
const handleFileUploadSuccess = (file, row) => {
  const index = fileTable.value.findIndex((item) => item.orderNum == fileIndex.value);
  fileTable.value.splice(index, 1, {
    orderNum: fileIndex.value,
    typeId: '',
    materialFileName: fileTable.value[index].materialFileName,
    moduleFileName: file.fileName,
    createBy: userIdentity.value.name,
    createTime: file.createTime,
    moduleFileUrl: file.filePath,
    moduleFileId: file.id,
    fileTypeDescription: row.fileTypeDescription,
  });
};

const resetForm = () => {
  visible.value = false;
  isEditing.value = false;
  if (!formRef.value) return;
  formRef.value.resetFields();
};

// 删除验收记录
async function handleDelete(row) {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const res = await deleteAcceptanceRecord([row.id]);
    if (res?.code !== 200) return;
    ElMessage.success('删除成功');
    getAcceptanceRecordList();
  });
}

//删除附件
const delFileItem = (index, row) => {
  const fixedFileTypes = ['testReports', 'qualification'];
  if (fixedFileTypes.includes(row.fileTypeDescription)) {
    fileTable.value[index] = {
      ...row,
      moduleFileName: '',
      moduleFileUrl: null,
      moduleFileId: '',
      createBy: '',
      createTime: '',
    };

    if (row.fileTypeDescription === 'testReports') {
      drawerForm.reportFiles = [];
    } else if (row.fileTypeDescription === 'qualification') {
      drawerForm.qcFiles = [];
    }
  } else {
    fileTable.value.splice(index, 1);
    // 同步从其他附件数组中移除（如果有单独存储）
    if (drawerForm.otherFiles && drawerForm.otherFiles.length) {
      drawerForm.otherFiles = drawerForm.otherFiles.filter((id) => id !== row.moduleFileId);
    }
  }
};

const clearFileByType = (fileType) => {
  if (!fileType) return;

  const tableData = fileTable.value;

  if (fileType === 'other') {
    // 清除所有 other 类型文件
    fileTable.value = tableData.filter((row) => row.fileTypeDescription !== 'other');
  } else if (['testReports', 'qualification'].includes(fileType)) {
    // 找到对应类型，只清空其上传字段（保留行，因为是固定行）
    const row = tableData.find((item) => item.fileTypeDescription === fileType);
    if (row) {
      row.moduleFileName = '';
      row.moduleFileUrl = '';
      row.createBy = '';
      row.createTime = '';
      row.moduleFileId = '';
    }
  }
};

// 列表刷新
const getAcceptanceRecordList = () => {
  wrapLoading(async () => {
    const { data } = await getAcceptanceRecord({
      orgIds: orgList.value.map((item) => item.id),
      orgId: orgId || '',
      projectId: projectId || '',
    });
    acceptanceRecordList.value = data;

    if ((data && data.length > 0) || module.value === 'add') {
      const firstItem = data[0];
      selectedId.value = firstItem.id;
      getAcceptanceRecordDetail(firstItem.id);
    } else {
      resetDrawerForm();
      selectedId.value = null;
      initAddForm();
    }
  });
};

function handleDownload(filePath, fileName) {
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}
const handleSelected = (selectedId) => {
  const selectedItem = statisticsList.value.find((item) => item.id === selectedId);
  if (selectedItem) {
    drawerForm.ppeName = selectedItem.ppeName;
    drawerForm.ppeId = selectedItem.id;
  }
};

// 提交列表文件
const classifyFileIds = () => {
  const qcFiles = [];
  const reportFiles = [];
  const otherFiles = [];

  fileTable.value?.forEach((item) => {
    if (!item?.moduleFileUrl) return;

    switch (item.fileTypeDescription) {
      case 'qualification':
        qcFiles.push(item.moduleFileId);
        break;
      case 'testReports':
        reportFiles.push(item.moduleFileId);
        break;
      default:
        otherFiles.push(item.moduleFileId);
        break;
    }
  });

  return { qcFiles, reportFiles, otherFiles };
};

// 表单提交参数
const buildSubmitFormData = (checkName) => {
  const { qcFiles, reportFiles, otherFiles } = classifyFileIds();
  return {
    ...drawerForm,
    checkName,
    qcFiles,
    reportFiles,
    otherFiles,
    checkPeople: checkPeopleObjects.value,
  };
};

const executeEditSubmit = async (formData, successCallback) => {
  try {
    const { code } = await editAcceptanceRecord(formData);
    if (!code || code === 200) {
      ElMessage.success('编辑成功');
      successCallback?.();
    }
  } catch (error) {
    console.error('编辑提交失败:', error);
    ElMessage.error('编辑失败，请重试');
  }
};

// 表单提交
const saveForm = () => {
  try {
    drawerRef.value?.validate((valid) => {
      if (valid) {
        updateTrrLoading(async () => {
          if (drawerForm.id) {
            const formData = buildSubmitFormData(null);
            await executeEditSubmit(formData, () => {
              isEditing.value = false;
            });
          } else {
            const formData = buildSubmitFormData(form.value.checkName);
            console.log(formData);
            // return;
            await addAcceptanceRecord(formData).then(() => {
              ElMessage.success('新增成功');
              isEditing.value = false;
            });
            getAcceptanceRecordList();
          }
        });
      }
    });
  } catch (error) {
    if (error.name !== 'ValidationError') {
      console.error('保存表单出错:', error);
    }
  }
};

// 重命名提交
const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        if (form.value.id) {
          if (!form.value.checkName) {
            ElMessage.warning('名称不能为空');
            return;
          }
          const formData = buildSubmitFormData(form.value.checkName);
          await executeEditSubmit(formData, () => {
            getAcceptanceRecordList();
            resetForm();
          });
        }
      });
    }
  });
};

// 选择验收人
const checkPeopleObjects = computed(() => {
  return drawerForm.checkPeople.map((id) => {
    const user = userList.value.find((u) => u.userId === id);
    if (user) {
      return {
        userId: user.userId,
        name: user.name,
        identityId: user.identityId,
      };
    }
  });
});

// 验收记录详情
const getAcceptanceRecordDetail = (acceptanceRecordId) => {
  updateTrrLoading(async () => {
    const { data } = await queryAcceptanceRecordDetail(acceptanceRecordId);
    if (data?.ppeId) {
      Object.assign(drawerForm, data);
      if (data.checkPeople && data.checkPeople.length > 0) {
        drawerForm.checkPeople = formatPersonList(data.checkPeople, userList.value, 'userId', 'name', ',').split(',') || [];
      }
      mergeFileData('testReports', data.reportFiles);
      mergeFileData('qualification', data.qcFiles);
      mergeFileData('other', data.otherFiles);
    } else {
      resetDrawerForm();
      initAddForm();
    }
  });
};

const remoteCompany = (queryString, cd) => {
  if (!queryString) {
    cd([]);
    return;
  }
  queryKeyWordsList({
    keyWords: queryString,
    type: 'PPE_CONTENT_CHECK_MANUFACTURER',
  })
    .then((res) => {
      cd(res.data || []);
    })
    .catch(() => {
      cd([]);
    });
};

watch(
  // () => sectionId.value,
  () => orgList.value,
  () => {
    getAcceptanceRecordList();
    getUsagePerson();
  },
  { deep: true }
);

onMounted(() => {
  getAcceptanceRecordList();
  getUsagePerson();
  getStatisticsList();
});
</script>
<style scoped lang="scss">
.container {
  display: flex;
}

:deep(.el-space) {
  width: 100% !important;
}
:deep(.el-space__item) {
  width: 100% !important;
}

.active-card {
  background-color: rgba(24, 144, 255, 0.0980392156862745);
}
.name-truncate {
  display: inline-block;
  max-width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
:deep(.el-aside) {
  width: 240px !important;
}

.el-tooltip__popper {
  word-break: break-all;
}
:deep(.drawerForm_main) {
  padding: 0;
}
:deep(.attachments) {
  .el-form-item__label {
    display: flex;
    align-items: center;
    .upload-file {
      padding: 0 8px;
    }
  }
}

:deep(.upload-file) {
  div {
    margin-bottom: 0 !important;
  }
}
</style>
