<template>
  <!-- 详情 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :show-close="false" :lock-scroll="false">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-scrollbar v-loading="addLoading">
        <el-form ref="formRef" :model="form" label-position="right" class="px-40">
          <div class="bg p-5">
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="标段号：" prop="code">
                  <el-text truncated>{{ `${form.code} - ${form.name}` }} </el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="资质等级：" prop="certification">
                  <el-text class="wrap-text"> {{ form.certification ? form.certification : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item :label="!isConstruction ? '总监理工程师：' : '项目经理：'" prop="securityEngineer">
                  <el-text class="wrap-text"> {{ (!isConstruction ? form.securityEngineer : form.projectManager) || '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系电话：" prop="securityEngineerPhone">
                  <el-text class="wrap-text"> {{ (isConstruction ? form.projectManagerPhone : form.securityEngineerPhone) || '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item :label="!isConstruction ? '安全专业监理工程师：' : '安全总监：'" prop="securitySupervisor">
                  <el-text class="wrap-text"> {{ (!isConstruction ? form.securitySupervisor : form.securityDirector) || '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系电话：" prop="securitySupervisorPhone">
                  <el-text class="wrap-text"> {{ (!isConstruction ? form.securitySupervisorPhone : form.securityDirectorPhone) || '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="合同价（万元）：" prop="price">
                  <el-text truncated> {{ form.price ?? '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="安全生产费用（万元）：" prop="cost" v-if="isConstruction">
                  <el-text truncated> {{ form.cost ?? '-' }}</el-text>
                </el-form-item>
                <el-form-item label="合同签订日期" prop="signDate" v-else>
                  <el-text truncated> {{ form.signDate ? dayjs(form.signDate).format('YYYY-MM-DD') : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40" v-if="isConstruction">
              <el-col :span="12">
                <el-form-item label="里程段:" prop="mileageSegment">
                  <el-text class="wrap-text"> {{ form.mileageSegment ? form.mileageSegment : '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="isConstruction">
                <el-form-item label="里程:" prop="mileage">
                  <el-text class="wrap-text"> {{ form.mileage ? form.mileage : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12" v-if="isConstruction">
                <el-form-item label="开工日期:" prop="startDate">
                  <el-text truncated> {{ form.startDate ? dayjs(form.startDate).format('YYYY-MM-DD') : '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="isConstruction">
                <el-form-item label="交工日期:" prop="endDate">
                  <el-text truncated>{{ form.endDate ? dayjs(form.endDate).format('YYYY-MM-DD') : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40" v-if="isConstruction">
              <el-col :span="24">
                <el-form-item label="合同签订日期" prop="signDate">
                  <el-text truncated> {{ form.signDate ? dayjs(form.signDate).format('YYYY-MM-DD') : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="40" v-if="isConstruction">
              <el-col :span="24">
                <el-form-item label="工程概括：" prop="projectGeneralize" :class="{ 'auto-wrap-text': form.projectGeneralize }">
                  <el-text class="line-break-text">{{ form.projectGeneralize ? form.projectGeneralize : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40" v-if="isConstruction">
              <el-col :span="24">
                <el-form-item label="气候条件：" prop="climate" :class="{ 'auto-wrap-text': form.climate }">
                  <el-text class="line-break-text">{{ form.climate ? form.climate : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40" v-if="isConstruction">
              <el-col :span="24">
                <el-form-item label="水文条件：" prop="hydrological" :class="{ 'auto-wrap-text': form.hydrological }">
                  <el-text class="line-break-text">{{ form.hydrological ? form.hydrological : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40" v-if="isConstruction">
              <el-col :span="24">
                <el-form-item label="地形地貌：" prop="topography" :class="{ 'auto-wrap-text': form.topography }">
                  <el-text class="line-break-text"> {{ form.topography ? form.topography : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40" v-if="!isConstruction">
              <el-col :span="24">
                <el-form-item label="监理范围（按合同约定填写）：" prop="jlScope" :class="{ 'auto-wrap-text': form.jlScope }">
                  <el-text class="line-break-text">{{ form.jlScope ? form.jlScope : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="备注：" prop="remark" :class="{ 'auto-wrap-text': form.remark }">
                  <el-text class="line-break-text">{{ form.remark ? form.remark : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-row :gutter="40" class="py-3">
            <el-col :span="24">
              <el-form-item label="位置信息" style="display: block">
                <MapLocationPicker :isShowSearchInput="false" v-model="locationData" :isDisabled="true" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40" v-if="isConstruction">
            <el-col :span="24">
              <el-form-item label="效果图" class="w-full block">
                <FileUpload
                  :showDel="false"
                  :showUpload="false"
                  :customModule="'SECTIONINFO'"
                  v-if="rendering?.length > 0"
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
                <template v-else>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <div class="el-upload__text">
                      <el-text type="info">暂无数据</el-text>
                    </div>
                  </div>
                </template>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row v-if="isConstruction">
            <el-col :span="24">
              <el-form-item label="保险附件" class="flex file"> </el-form-item>
              <el-table :data="insuranceFileList">
                <el-table-column label="保险名称" align="center" prop="documentName" width="250">
                  <template #default="scope">
                    <el-text :type="getInsuranceColor(scope.row)">{{ scope.row.documentName }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="上传文件名称" prop="moduleFileName" min-width="200" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text truncated v-if="!scope.row.fileUrl"> {{ '-' }}</el-text>
                    <AppViewer :viewer-type="'custom'" :file-url="scope.row.fileUrl ?? ''" v-else>
                      <template #custom>
                        <el-text type="primary" truncated>{{ scope.row.moduleFileName }}</el-text>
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
                            <!-- <WithPermission :menu-code="'systemCenter:sectionInfo:download'"> -->
                            <el-button
                              link
                              :disabled="!scope.row?.filePath"
                              @click="handleDownload(scope.row.filePath, scope.row.fileName)"
                              type="primary"
                              >下载</el-button
                            >
                            <!-- </WithPermission> -->
                          </template>
                        </el-table-column>
                      </el-table>
                    </el-popover>
                    <span v-else>{{ '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
                  <template #default="scope">
                    <!-- <WithPermission :menu-code="'systemCenter:sectionInfo:download'"> -->
                    <el-button
                      link
                      :disabled="!scope.row?.fileUrl"
                      @click="handleDownload(scope.row.fileUrl, scope.row.moduleFileName)"
                      type="primary"
                      >下载</el-button
                    >
                    <!-- </WithPermission> -->
                  </template>
                </el-table-column>
              </el-table>
            </el-col>
          </el-row>
          <el-row class="pt-2">
            <el-col :span="24">
              <el-form-item label="安全生产条件核查资料清单" class="flex h-[22px]" prop="attachments"> </el-form-item>
              <el-table :data="fileTable">
                <el-table-column label="资料名称" align="center" prop="documentName" width="250">
                  <template #default="scope">
                    <el-text>{{ scope.row.documentName }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="上传文件名称" prop="moduleFileName" min-width="200" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text truncated v-if="!scope.row.fileUrl"> {{ '-' }}</el-text>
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
                    <!-- <WithPermission :menu-code="'systemCenter:sectionInfo:download'"> -->
                    <el-button
                      link
                      :disabled="!scope.row?.fileUrl"
                      @click="handleDownload(scope.row.fileUrl, scope.row.moduleFileName)"
                      type="primary"
                      >下载</el-button
                    >
                    <!-- </WithPermission> -->
                  </template>
                </el-table-column>
              </el-table>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue';
import MapLocationPicker from './components/MapLocationPicker.vue';
// import WithPermission from '@/components/base/WithPermission.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
// import AMapLoader from '@amap/amap-jsapi-loader';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { name } = userIdentity.value;
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { getSectionDetail, queryInsuranceFile } from '@/data/SectionInfo/SectionInfo';
import { FileOptions } from './components/SectionInfoForm/Enumeration';
import AppViewer from '@/components/biz/AppViewer.vue';
import dayjs from 'dayjs';
import { downloadFileByName } from '@/utils/utils';
const rendering = ref([]);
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

const initLocationData = {
  lng: 118.779745,
  lat: 32.039603,
  location: '江苏交通大厦',
};
const locationData = ref({});

const fileForm = ref({
  projectId: '',
  orgId: '',
  type: 'OTHER',
  effectDate: '',
  expiryDate: '',
  fileIds: [],
});

const insuranceFileList = ref([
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
]); //保险附件

const pageType = ref('');
const fileIndex = ref(0);
const initFormData = {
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
  securityDirector: '',
  projectManager: '',
  securityCenterPrincipal: '',
  securityDepartmentPrincipal: '',
  unitPrincipal: '',
  projectManagerPhone: '',
};
// 施工附件
const initConstructionFile = [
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
// 监理附件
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
const fileTable = ref([]);
const formRef = ref();
const form = ref({ ...initFormData });
const drawerVisible = ref(false);
const resetForm = () => {
  form.value = { ...initFormData }; // 恢复默认值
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

//施工附件
const initFileTable = (backendData) => {
  const table = [];
  const typeOrderMap = {};
  initConstructionFile.forEach((item, index) => {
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
    fileTable.value = initConstructionFile;
  }
};

// 监理附件
const initSupervisionFile = (backendData) => {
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
      });
    });
  });

  // 根据 initFileTableList 的顺序排序
  table.sort((a, b) => {
    return typeOrderMap[a.type] - typeOrderMap[b.type];
  });

  if (table && table?.length > 0) {
    fileTable.value = table;
  } else {
    fileTable.value = initFileTableList;
  }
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
      createTime: file.createTime,
      fileUrl: file.filePath,
      moduleFileId: file.id,
      type: row.type,
    });
  }
  form.value.attachments.push({
    type: row.type,
    fileIds: [file.id],
  });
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
        documentName: item.documentName || '其他',
        moduleFileName: item.files[0].fileName,
        createBy: item.files[0].createBy?.name,
        fileUrl: item.files?.[0]?.filePath,
        expiryDate: dayjs(item.effectDate).format('YYYY-MM-DD hh:mm') || '-',
        effectDate: dayjs(item.expiryDate).format('YYYY-MM-DD hh:mm') || '-',
        type: item.type,
        id: item.id,
        oldFiles: item.oldFiles,
      };
      insuranceFileList.value.push(newItem);
    }
  });
};

// const closeDrawer = () => {
//   drawerVisible.value = false;
// };

// 标段详情
const getSectionInfo = (id) => {
  updateTrrLoading(async () => {
    const { data } = await getSectionDetail(id);
    const originalOrgId = form.value.orgId;
    const originalProjectId = form.value.projectId;

    Object.assign(form.value, data);
    if (data.members && data.members?.length > 0) {
      updateFormFromMembers(data.members);
    }

    if (data.location) {
      locationData.value.lat = data?.lat;
      locationData.value.lng = data?.lng;
      locationData.value.location = data?.location;
    } else {
      locationData.value = initLocationData;
    }

    if (data.files) {
      if (isConstruction.value) {
        initFileTable(data.files);
      } else {
        initSupervisionFile(data.files);
      }
    }
    form.value.orgId = originalOrgId;
    form.value.projectId = originalProjectId;
    fileForm.value.orgId = originalOrgId;
    fileForm.value.projectId = originalProjectId;
  });
};

const openDrawer = (obj, type) => {
  console.log('type: ', type);

  resetForm();
  drawerVisible.value = true;
  // loadMap();
  pageType.value = type;
  form.value.orgId = obj.orgId;
  form.value.projectId = obj.projectId;
  if (type === 'construction') {
    fileTable.value = initConstructionFile;
  } else {
    fileTable.value = initFileTableList;
  }
  getSectionInfo(obj?.id);
  queryInsurance(obj.id);
};

// 是否为施工标段
const isConstruction = computed(() => {
  return pageType.value === 'construction' ? true : false;
});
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
.bg {
  background-color: rgba(249, 249, 249, 1);
  border-radius: 10px;
}
.name-truncate {
  display: inline-block;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

// 文本换行
.line-break-text {
  white-space: pre-line;
  line-height: 1.6;
}
</style>
