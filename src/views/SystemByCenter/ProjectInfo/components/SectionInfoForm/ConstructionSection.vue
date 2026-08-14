<template>
  <!-- 施工标段 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :show-close="false" :append-to-body="true" :lock-scroll="false">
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
              </el-form-item>
            </el-col>
            <el-col :span="6" class="section-code-col-l">
              <el-form-item label="现场管理机构" prop="name">
                <el-input clearable maxlength="50" v-model="form.name" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="资质等级" prop="certification">
                <el-input clearable maxlength="50" v-model="form.certification" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="项目经理" prop="projectManager">
                <el-input disabled maxlength="50" v-model="form.projectManager" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="projectManagerPhone">
                <el-input disabled maxlength="50" v-model="form.projectManagerPhone" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="安全总监" prop="securityDirector">
                <el-input disabled maxlength="50" v-model="form.securityDirector" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="securitySupervisorPhone">
                <el-input disabled maxlength="50" v-model="form.securityDirectorPhone" placeholder="请输入" />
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
              <el-form-item label="安全生产费用（万元）" prop="cost">
                <el-input @input="handleCost" maxlength="50" v-model="form.cost" placeholder="请输入">
                  <template #append>
                    <el-text>万元</el-text>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40" class="pb-3">
            <el-col :span="24">
              <el-form-item
                label="位置信息"
                prop="lng"
                :rules="[{ required: true, validator: validateLocation, trigger: ['change', 'blur'] }]"
                style="display: block">
                <MapLocationPicker
                  @update:modelValue="handleMapChange"
                  v-model="locationData"
                  ref="mapPicker"
                  :isShowSearchInput="true"
                  :isDisabled="false" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="里程段" prop="mileageSegment">
                <el-input maxlength="50" v-model="form.mileageSegment" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="里程" prop="mileage">
                <el-input type="number" @input="handleMileage" v-model="form.mileage" placeholder="请输入">
                  <template #append>
                    <el-text>公里</el-text>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="开工日期" prop="startDate">
                <el-date-picker
                  format="YYYY-MM-DD"
                  value-format="x"
                  style="width: 100%"
                  maxlength="50"
                  :disabled-date="disabledConferDate"
                  v-model="form.startDate"
                  placeholder="请选择" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="交工日期" prop="endDate">
                <el-date-picker
                  :disabled-date="disabledStarDate"
                  format="YYYY-MM-DD"
                  value-format="x"
                  s
                  placeholder="请选择"
                  style="width: 100%"
                  v-model="form.endDate" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="合同签订日期" prop="signDate">
                <el-date-picker
                  format="YYYY-MM-DD"
                  value-format="x"
                  style="width: 100%"
                  maxlength="50"
                  v-model="form.signDate"
                  placeholder="请选择" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="效果图" class="w-full">
                <span class="absolute left-13" style="top: -34px; color: #999999; font-size: 12px">
                  仅支持上传jpg/jpeg/pdf/png/gif/tif/psd/cdr格式</span
                >
                <FileUpload
                  :customModule="'SECTIONINFO_FILEUPLOAD'"
                  class="w-full"
                  @on-success="(res) => handleFileUploadSuccess(res, { type: 'EFFECT_PIC' }, 'renderedImage')"
                  :limit="1"
                  :file-type="['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr']"
                  v-model="rendering">
                  <template #default>
                    <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="35" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="工程概况" prop="projectGeneralize">
                <el-input :rows="5" maxlength="10000" show-word-limit type="textarea" v-model="form.projectGeneralize" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="气候条件" prop="climate">
                <el-input :rows="5" maxlength="10000" show-word-limit type="textarea" v-model="form.climate" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="水文条件" prop="hydrological">
                <el-input :rows="5" maxlength="10000" show-word-limit type="textarea" v-model="form.hydrological" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="地形地貌" prop="topography">
                <el-input :rows="5" maxlength="10000" show-word-limit type="textarea" v-model="form.topography" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row class="pt-3">
            <el-col :span="24">
              <el-form-item label="保险附件" class="flex file">
                <el-button type="primary" @click="insured_annex('OTHER')">上传</el-button>
                <span style="left: 72px" class="text-xs text-[#999999] absolute top-2">仅支持上传pdf格式</span>
              </el-form-item>
              <el-table :data="insuranceFileList">
                <el-table-column label="保险名称" align="center" prop="documentName" width="250">
                  <template #default="scope">
                    <el-text :type="getInsuranceColor(scope.row)">{{ scope.row.documentName }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="上传文件名称" prop="moduleFileName" min-width="200" show-overflow-tooltip>
                  <template #default="scope">
                    <el-button link class="cursor-pointer" type="primary" v-if="!scope.row.fileUrl" @click="insured_annex(scope.row?.type)">{{
                      '上传'
                    }}</el-button>
                    <AppViewer :viewer-type="'custom'" :file-url="scope.row.fileUrl ?? ''" v-else>
                      <template #custom>
                        <el-text type="primary">{{ scope.row.moduleFileName }}</el-text>
                      </template>
                    </AppViewer>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="effectDate" label="生效日期" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row?.effectDate ? row?.effectDate : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="expiryDate" label="失效日期" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row?.expiryDate ? row?.expiryDate : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="oldFiles" label="历史上传" width="130">
                  <template #default="{ row }">
                    <el-popover placement="right" :width="400" v-if="Array.isArray(row.oldFiles) && row.oldFiles.length > 0">
                      <template #reference>
                        <el-text class="cursor-pointer" type="primary">
                          {{ row.oldFiles?.length }}
                        </el-text>
                      </template>
                      <el-table :data="row.oldFiles" height="250">
                        <el-table-column align="center" property="fileName" label="文件名称" min-width="100" show-overflow-tooltip>
                          <template #default="{ row }">
                            <AppViewer :viewer-type="'custom'" :file-url="row.filePath ?? ''">
                              <template #custom>
                                <el-text type="primary">{{ row.fileName }}</el-text>
                              </template>
                            </AppViewer>
                          </template>
                        </el-table-column>
                        <el-table-column label="操作" align="center">
                          <template #default="scope">
                            <WithPermission :menu-code="'systemCenter:sectionInfo:download'">
                              <el-button
                                link
                                :disabled="!scope.row?.filePath"
                                @click="handleDownload(scope.row.filePath, scope.row.fileName)"
                                type="primary"
                                >下载</el-button
                              >
                            </WithPermission>
                            <!-- <el-button link :disabled="!scope.row?.fileUrl" type="danger" @click="delOldFiles(scope.row)">删除</el-button> -->
                          </template>
                        </el-table-column>
                      </el-table>
                    </el-popover>
                    <span v-else>{{ '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
                  <template #default="scope">
                    <WithPermission :menu-code="'systemCenter:sectionInfo:download'">
                      <el-button
                        link
                        :disabled="!scope.row?.fileUrl"
                        @click="handleDownload(scope.row.fileUrl, scope.row.moduleFileName)"
                        type="primary"
                        >下载</el-button
                      >
                    </WithPermission>

                    <el-button link :disabled="!scope.row?.fileUrl" type="danger" @click="delFileItem(scope.row, 'insurance')">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-col>
          </el-row>
          <el-row class="pt-4">
            <el-col :span="24">
              <el-form-item label="安全生产条件核查资料清单" class="flex h-[22px]" prop="attachments">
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
                      @on-success="(res) => handleFileUploadSuccess(res, scope.row, 'productionCondition')"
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
                    <WithPermission :menu-code="'systemCenter:sectionInfo:download'">
                      <el-button
                        link
                        :disabled="!scope.row?.fileUrl"
                        @click="handleDownload(scope.row.fileUrl, scope.row.moduleFileName)"
                        type="primary"
                        >下载</el-button
                      >
                    </WithPermission>

                    <el-button link :disabled="!scope.row?.fileUrl" type="danger" @click="delFileItem(scope.row, 'productionCondition')"
                      >删除</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>
            </el-col>
          </el-row>
          <el-row :gutter="40" class="pt-4">
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input maxlength="800" show-word-limit type="textarea" v-model="form.remark" placeholder="请输入" />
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
    <!-- 新增保险附件 -->
    <DefaultDialog :show-close="true" :title="'文件上传'" v-model="visible" @close="closeDialog" width="40%" destroy-on-close class="min-h-120">
      <el-form ref="fileFormRef" :model="fileForm" label-position="top" class="font-sans text-base" :rules="fileRules">
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item prop="type" label="保险险种">
              <el-select v-model="fileForm.type">
                <el-option v-for="dict in InsuranceOptions.options" :key="dict.value" :label="dict.label" :value="dict.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item prop="effectDate" label="保险生效时间">
              <el-date-picker
                style="width: 100%"
                type="date"
                format="YYYY-MM-DD"
                value-format="x"
                v-model="fileForm.effectDate"
                placeholder="请选择" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item prop="expiryDate" label="保险失效时间">
              <el-date-picker
                style="width: 100%"
                v-model="fileForm.expiryDate"
                placeholder="请选择"
                type="date"
                format="YYYY-MM-DD"
                value-format="x" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item prop="fileIds" label="附件">
              <FileUpload
                :customModule="'SECTIONINFO_FILEUPLOAD'"
                class="w-full"
                :showUploadBtn="fileForm.fileIds?.length < 1"
                :limit="1"
                :showDownload="false"
                :file-type="['pdf']"
                v-model="fileForm.fileIds">
                <template #default>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer flex justify-center">
          <el-button @click="closeDialog">取 消</el-button>
          <el-button :disabled="addLoading" type="primary" @click="saveForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import MapLocationPicker from '../../components/MapLocationPicker.vue';
import { ref, reactive } from 'vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { name } = userIdentity.value;
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateLoading } = useLoading();
// const { loading: insuranceLoading, wrapLoading: updateInsuranceLoading } = useLoading();
import { getSectionDetail, updateSection, addInsuranceFile, queryInsuranceFile, delInsuranceFile } from '@/data/SectionInfo/SectionInfo';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { FileOptions, InsuranceOptions } from './Enumeration';
import AppViewer from '@/components/biz/AppViewer.vue';
import dayjs from 'dayjs';
import { downloadFileByName } from '@/utils/utils';
const rendering = ref([]);
const fileFormRef = ref();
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
  'SG-01': { label: '安全总监', prop: 'securityDirector' },
  'SG-02': { label: '项目经理', prop: 'projectManager' },
};
const validateHandoverTime = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请选择保险失效时间'));
  } else if (fileForm.value.effectDate && value < fileForm.value.effectDate) {
    callback(new Error('保险失效时间不能早于保险生效时间'));
  } else {
    callback();
  }
};

const locationData = ref({
  lng: 118.779745,
  lat: 32.039603,
  location: '江苏交通大厦',
});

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
const fileRules = reactive({
  expiryDate: [
    { required: true, message: '请选择保险失效时间', trigger: 'change' },
    { validator: validateHandoverTime, trigger: 'change' },
  ],
  effectDate: [{ required: true, message: '请选择保险生效时间', trigger: 'change' }],
  type: [{ required: true, message: '请选择保险险种', trigger: 'change' }],
  fileIds: [
    {
      required: true,
      trigger: 'blur',
      validator(rule, value, callback) {
        if (fileForm.value?.fileIds?.length <= 0) {
          callback(new Error('请上传附件'));
        } else {
          callback();
        }
      },
    },
  ],
});
const fileForm = ref({
  projectId: '',
  orgId: '',
  type: 'OTHER',
  effectDate: '',
  expiryDate: '',
  fileIds: [],
});
const visible = ref(false);
const initInsuranceFileList = [
  {
    orderNum: 0,
    documentName: '工伤保险扫描件',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    expiryDate: '',
    effectDate: '',
    type: 'INSURANCE_PRINCIPLE',
  },
  {
    orderNum: 1,
    documentName: '安全生产责任险扫描件',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    expiryDate: '',
    effectDate: '',
    type: 'INSURANCE_RESPONSIBILITY',
  },
  {
    orderNum: 2,
    documentName: '意外伤害保险扫描件',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    expiryDate: '',
    effectDate: '',
    type: 'INSURANCE_CREDIT',
  },
]; //保险附件
const insuranceFileList = ref([...initInsuranceFileList]);

const validateLocation = (rule, value, callback) => {
  if (!form.value?.location?.trim() || !form.value?.lng || !form.value?.lat) {
    callback(new Error('请选择有效的位置'));
  } else {
    callback();
  }
};
const fileId = ref(''); // 查询保险列表的id
const fileIndex = ref(0);
const initFormData = {
  code: '',
  mileageSegment: '',
  mileage: '',
  startDate: '',
  endDate: '',
  cost: '',
  orgId: '',
  projectId: '',
  name: '',
  certification: '',
  price: '',
  signDate: '',
  location: '江苏交通大厦',
  lng: 118.779745,
  lat: 32.039603,
  members: [],
  securityEngineer: '',
  securitySupervisor: '',
  securityEngineerPhone: '',
  securitySupervisorPhone: '',
  attachments: [],
};
const initFileTableList = [
  {
    orderNum: 0,
    documentName: '安全生产许可证',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    type: 'PROJECT_CONTRACT',
  },
  {
    orderNum: 1,
    documentName: '项目经理任命文件',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    type: 'PROJECT_MANAGER_APPOINTMENT',
  },
  {
    orderNum: 2,
    typeId: '',
    documentName: '建设单位与施工单位安全生产合同',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    type: 'INSURANCE_CERTIFICATE',
  },
  {
    orderNum: 3,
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
const mapPicker = ref();
const fileTable = ref([...initFileTableList]);
const formRef = ref();
const form = ref({ ...initFormData });
const drawerVisible = ref(false);
const rules = reactive({
  name: [{ required: true, message: '请输入现场管理机构', trigger: 'blur' }],
  // location: [{ required: true, message: '请输入或选择位置', trigger: 'blur' }],
  // lat: [{ required: true, message: '纬度不能为空', trigger: 'change' }],
  // lng: [{ required: true, message: '经度不能为空', trigger: 'change' }],
  code: [{ required: true, message: '请输入标段号', trigger: 'blur' }],
  price: [
    { required: true, message: '请输入合同价', trigger: 'blur' },
    { pattern: /^\d+(\.\d{1,6})?$/, message: '小数点超出限制，请保持在6位以内', trigger: 'blur' },
  ],
  cost: [
    { required: true, message: '请输入安全生产费用', trigger: 'blur' },
    { pattern: /^\d+(\.\d{1,6})?$/, message: '小数点超出限制，请保持在6位以内', trigger: 'blur' },
  ],
  signDate: [{ required: true, message: '请选择合同签订日期', trigger: 'blur' }],
  projectGeneralize: [{ required: true, message: '请输入工程概括', trigger: 'blur' }],
  climate: [{ required: true, message: '请输入气候条件', trigger: 'blur' }],
  hydrological: [{ required: true, message: '请输入水文条件', trigger: 'blur' }],
  topography: [{ required: true, message: '请输入地形地貌', trigger: 'blur' }],
  attachments: [{ required: true, validator: validateFiles, trigger: 'blur' }],
  certification: [{ required: true, message: '请输入资质等级', trigger: 'blur' }],
});
const handleUploadFile = (index) => {
  fileIndex.value = index;
};

const handleMapChange = (val) => {
  form.value.location = val.location || '';
  form.value.lng = val.lng || null;
  form.value.lat = val.lat || null;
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

function handleDownload(filePath, fileName) {
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}

const initFileTable = (backendData) => {
  const table = [];
  const typeOrderMap = {};
  initFileTableList.forEach((item, index) => {
    typeOrderMap[item.type] = index;
  });
  Object.keys(backendData).forEach((enumKey) => {
    const fileList = backendData[enumKey];
    if (enumKey !== 'EFFECT_PIC') {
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
    } else {
      rendering.value = fileList;
    }
  });
  table.sort((a, b) => {
    return typeOrderMap[a.type] - typeOrderMap[b.type];
  });
  if (table && table?.length > 0) {
    fileTable.value = table;
  } else {
    fileTable.value = initFileTableList;
  }
};

const delFileItem = async (row, type) => {
  const fixedTypes = FileOptions.options.map((item) => item.value).filter((value) => value !== 'OTHER');
  if (fixedTypes.includes(row.type)) {
    const insuranceIndex = insuranceFileList.value.findIndex((item) => item.orderNum === row.orderNum);
    const fileTableIndex = fileTable.value.findIndex((item) => item.orderNum === row.orderNum);
    if (insuranceIndex !== -1 && type === 'insurance') {
      if (type === 'insurance') {
        insuranceFileList.value[insuranceIndex] = {
          ...insuranceFileList.value[insuranceIndex],
          fileUrl: null,
          expiryDate: '',
          effectDate: '',
          createBy: '',
          moduleFileId: '',
        };
        await delInsuranceFile(row.id).then(({ msg }) => {
          ElMessage.success(`${msg}`);
        });
      }
    } else {
      fileTable.value[fileTableIndex] = {
        ...fileTable.value[fileTableIndex],
        fileUrl: null,
        createBy: '',
        createTime: '',
        moduleFileName: '',
        moduleFileId: '',
      };
    }
  } else {
    const index = insuranceFileList.value.findIndex((item) => item.orderNum === row.orderNum);
    if (index !== -1) {
      insuranceFileList.value.splice(index, 1);
      await delInsuranceFile(row.id);
    }
  }
  queryInsurance(fileId.value);
};

const getInsuranceColor = (row) => {
  const d1 = new Date(row.effectDate);
  const d2 = new Date(row.expiryDate);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 30) {
    return 'danger';
  } else {
    return '';
  }
};

const handlePrice = (value) => {
  if (value < 0) {
    form.value.price = 0;
  }
};

const handleCost = (value) => {
  if (value < 0) {
    form.value.cost = 0;
  }
};

const handleMileage = (value) => {
  if (value < 0) {
    form.value.mileage = 0;
  }
};

const insured_annex = (type) => {
  if (type) {
    fileForm.value.type = type;
  }
  visible.value = true;
};
const closeDialog = () => {
  visible.value = false;
  if (!fileFormRef.value) return;
  fileFormRef.value.resetFields();
  insuranceFileList.value = initInsuranceFileList;
};

function disabledConferDate(time) {
  // 开工日期
  if (form.value.endDate) {
    return time > new Date(form.value.endDate).setHours(0, 0, 0, 0);
  }
}

const disabledStarDate = (time) => {
  //  交工日期
  if (form.value.startDate) {
    return time < new Date(form.value.startDate).setHours(0, 0, 0, 0);
  }
};

// 文件上传成功
const handleFileUploadSuccess = (file, row, uploadType) => {
  if (uploadType === 'productionCondition') {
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
  }
};

// 查询单位保险附件信
const queryInsurance = async (id) => {
  const { data } = await queryInsuranceFile(id);
  data.forEach((item) => {
    const targetItem = insuranceFileList.value.find((fileItem) => fileItem.type === item.type);
    if (targetItem) {
      targetItem.effectDate = dayjs(item.effectDate).format('YYYY-MM-DD hh:mm');
      targetItem.expiryDate = dayjs(item.expiryDate).format('YYYY-MM-DD hh:mm');
      targetItem.id = item.id;
      targetItem.type = item.type;
      targetItem.oldFiles = item.oldFiles;
      if (item.files && item.files.length > 0) {
        targetItem.fileUrl = item.files[0].filePath;
        targetItem.createBy = item.files[0].createBy?.name;
        targetItem.moduleFileName = item.files[0].fileName;
      }
    } else {
      const newItem = {
        orderNum: insuranceFileList.value.length,
        documentName: '其他',
        moduleFileName: item.files[0].fileName,
        createBy: item.files[0].createBy?.name,
        fileUrl: item.files?.[0]?.filePath,
        expiryDate: dayjs(item.expiryDate).format('YYYY-MM-DD hh:mm') || '-',
        effectDate: dayjs(item.effectDate).format('YYYY-MM-DD hh:mm') || '-',
        type: item.type,
        id: item.id,
        oldFiles: item.oldFiles,
      };
      insuranceFileList.value.push(newItem);
    }
  });
};

// 保存保险附件
const saveForm = () => {
  fileFormRef.value?.validate((valid) => {
    updateLoading(async () => {
      if (fileForm.value.fileIds?.length > 0) {
        fileForm.value.fileIds = fileForm.value.fileIds?.map((item) => item.id);
      }
      if (valid) {
        visible.value = false;
        await addInsuranceFile({ ...fileForm.value }).then(({ msg }) => {
          ElMessage.success(`${msg}`);
          // visible.value = false;
        });
        queryInsurance(fileId.value);
      }
    });
  });
};
const reset = () => {
  form.value = { ...initFormData };
  if (!formRef.value) return;
  formRef.value.resetFields();
  fileTable.value = [];
  fileId.value = '';
};

const closeDrawer = () => {
  drawerVisible.value = false;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  drawerVisible.value = false;
};

// 标段详情
const getSectionInfo = (id) => {
  updateLoading(async () => {
    const { data } = await getSectionDetail(id);
    const originalOrgId = form.value.orgId;
    const originalProjectId = form.value.projectId;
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
    form.value.orgId = originalOrgId;
    form.value.projectId = originalProjectId;
    fileForm.value.orgId = originalOrgId;
    fileForm.value.projectId = originalProjectId;
    if (form.value.startDate) {
      form.value.startDate = new Date(form.value.startDate);
    }
    if (form.value.endDate) {
      form.value.endDate = new Date(form.value.endDate);
    }
  });
};

const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      updateLoading(async () => {
        form.value.attachments = [];
        fileTable.value.forEach((item) => {
          const attachmentItem = {
            type: item.type,
            fileIds: item.moduleFileId ? [item.moduleFileId] : [],
            recordNo: item.recordNo,
          };
          form.value.attachments.push(attachmentItem);
        });

        if (rendering.value && rendering.value.length > 0) {
          const effectPicAttachment = {
            type: 'EFFECT_PIC',
            fileIds: rendering.value.map((item) => item.id),
          };
          form.value.attachments.push(effectPicAttachment);
        }
        form.value.startDate = dayjs(form.value.startDate).valueOf();
        form.value.endDate = dayjs(form.value.endDate).valueOf();
        delete form.value.files;
        const obj = {
          isManage: false,
          ...form.value,
          ...locationData.value,
        };
        await updateSection(obj).then(() => {
          ElMessage.success('编辑成功');
          closeDrawer();
          emit('update');
        });
      });
    }
  });
};

const openDrawer = (obj) => {
  drawerVisible.value = true;
  form.value.orgId = obj.orgId;
  form.value.projectId = obj.projectId;
  fileId.value = obj.id;
  getSectionInfo(obj?.id);
  queryInsurance(obj.id);
  // loadMap();
};
defineExpose({
  openDrawer,
});
</script>
<style scoped lang="scss">
:deep(.el-upload) {
  width: 100% !important;
}
.file {
  height: 22px;
  :deep(.el-form-item__content) {
    top: -5px !important;
  }
}

// 仅缩小“标段号”与“现场管理机构”之间的间距，不影响后续字段布局。
.section-code-col :deep(.el-form-item) {
  margin-right: -16px;
}
.section-code-col-l :deep(.el-form-item) {
  margin-left: -10px;
}
</style>
