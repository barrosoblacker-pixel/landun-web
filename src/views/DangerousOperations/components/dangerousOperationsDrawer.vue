<template>
  <DrawerDialog width="600px" :before-close="handleBeforeClose" v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8" class="">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
      </div>
    </template>

    <div class="h-[100%] pl-50 pr-50">
      <div class="h-full" v-if="textType != 'detail'" v-loading="submitLoading">
        <el-form ref="deptFormRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row justify="space-between">
            <el-col :span="10"
              ><el-form-item label="级别">
                <el-input class="no-resize-textarea" v-model="formInfo.level" style="width: 100%" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="10"
              ><el-form-item label="设备类型">
                <el-select
                  clearable
                  v-model="formInfo.typeId"
                  placeholder="请选择设备类型"
                  style="width: 100%"
                  @change="deviceIdTypeChange"
                  @clear="deviceIdTypeClear">
                  <el-option v-for="dict in typeList" :key="dict.id" :label="dict.managementTypeName" :value="dict.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <div class="w-100% flex">
                <el-col :span="12">
                  <el-form-item label="设备名称">
                    <el-select clearable v-model="formInfo.deviceId" placeholder="请选择" style="width: 90%" @change="deviceIdChange">
                      <el-option v-for="dict in deviceList" :key="dict.id" :label="dict.name" :value="dict.id" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12"
                  ><el-form-item label="&nbsp;">
                    <el-input disabled v-model="formInfo.num" placeholder="自动带入设备编号" style="width: 100%" />
                  </el-form-item>
                </el-col>
              </div>
            </el-col>
            <el-col :span="10"
              ><el-form-item label="网格区域" prop="grids">
                <GridAreaSelect v-model="formInfo.grids" :params="gridOptionParams" multiple style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="安全条件确认内容" class="acceptance-content w-100%">
                <template #label>
                  <div class="flex justify-between w-100%">
                    <div>安全条件确认内容</div>
                    <el-text class="mx-1 cursor-pointer" type="primary" @click="getPreInfo">获取最新确认内容</el-text>
                  </div>
                </template>
                <el-table :data="fileTable" height="280px">
                  <el-table-column label="序号" type="index" width="50" align="center" />
                  <el-table-column label="确认项目" align="center" prop="confirmItem" width="260" show-overflow-tooltip>
                    <template #default="scope">
                      <el-text>{{ scope.row.confirmItem }}</el-text>
                    </template>
                  </el-table-column>
                  <el-table-column label="确认内容" align="center" prop="confirmContent" width="260" show-overflow-tooltip>
                    <template #default="scope">
                      <el-text>{{ scope.row.confirmContent }}</el-text>
                    </template>
                  </el-table-column>
                  <el-table-column label="图片" align="center" prop="fileIds" min-width="200">
                    <template #default="scope">
                      <div class="pos-relative">
                        <FileUpload
                          v-if="scope.row.fileIds == null"
                          :showFile="false"
                          :file-type="['jpg', 'jpeg', 'png', 'pdf']"
                          :org-id="orgId"
                          :project-id="projectId || ''"
                          :link="true"
                          :showDel="true"
                          @on-success="tableUploadSuccess"
                          @click="handleUploadFile(scope.$index)"
                          :show-tips="false">
                          <el-button type="primary" link :disabled="scope.row.confirmResult == '3'">上传</el-button>
                        </FileUpload>
                        <AppViewer v-else :viewerType="'custom'" :file-url="scope.row.fileUrl">
                          <template #custom>
                            <div>
                              <!-- <el-text class="text-[#3F97F8]"> 查看 </el-text> -->
                              <el-image class="border pos-relative" :src="defile(scope.row.fileUrl)" fit="fill" style="width: 50px; height: 50px" />
                            </div>
                          </template>
                        </AppViewer>
                        <!-- 阻止事件冒泡 -->
                        <div
                          v-if="scope.row.fileUrl"
                          class="pos-absolute top-[-3px] right-[130px] cursor-pointer"
                          @click.stop="clearFileTable(scope.$index)">
                          <el-icon color="red"><CircleCloseFilled /></el-icon>
                        </div>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="确认结果" align="center" min-width="160">
                    <template #default="scope">
                      <el-radio-group v-model="scope.row.confirmResult" @change="handleNeedWriteChange(scope.$index)">
                        <el-radio value="1">合格</el-radio>
                        <el-radio value="2">不合格</el-radio>
                        <el-radio value="3">无此项</el-radio>
                      </el-radio-group>
                    </template>
                  </el-table-column>
                </el-table>
              </el-form-item>
            </el-col>

            <el-col :span="10" class="flex items-center justify-between">
              <el-form-item label="确认日期" prop="confirmTime" style="width: 100%">
                <el-date-picker
                  clearable
                  value-format="x"
                  v-model="formInfo.confirmTime"
                  type="date"
                  placeholder="年/月/日"
                  format="YYYY/MM/DD"
                  style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="10">
              <el-form-item label="确认人" prop="confirmUser">
                <el-select
                  :fit-input-width="true"
                  filter
                  v-model="formInfo.confirmUser"
                  placeholder="请选择"
                  clearable
                  @change="handleConfirmUserChange">
                  <el-option v-for="item in sectionUserOpts" :key="item.accountId" :label="item.name" :value="item.accountId" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注">
                <el-input
                  maxlength="10000"
                  :rows="4"
                  class="no-resize-textarea"
                  type="textarea"
                  v-model="formInfo.remark"
                  placeholder="请输入备注"
                  style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <div class="drawer-footer">
            <el-button @click="drawerVisible = false">取消</el-button>
            <el-button type="primary" @click="submitForm()">确定</el-button>
          </div>
        </el-form>
      </div>
      <div v-else class="h-full bg-[#FAFAFA] px-20 py-8" v-loading="submitLoading">
        <el-row justify="space-between">
          <el-col :span="12" class="mb-4">
            <span>级别：</span>
            <span>{{ detailInfo.level || '-' }}</span>
          </el-col>
          <el-col :span="12" class="mb-4">
            <span>设备类型：</span>
            <span>{{ detailInfo.typeName || '-' }}</span>
          </el-col>
          <el-col :span="12">
            <span>设备名称：</span>
            <span>{{ detailInfo.name || '-' }} {{ detailInfo.num || '-' }}</span>
          </el-col>
          <el-col :span="12" class="mb-4">
            <span>网格区域：</span>
            <span>{{ detailInfo.gridName || '-' }}</span>
          </el-col>
          <el-col :span="24" class="mb-4">
            <div>安全条件确认内容</div>
            <div>
              <el-table :data="fileTable" height="280px">
                <el-table-column label="序号" type="index" width="50" align="center" />
                <el-table-column label="确认项目" align="center" prop="confirmItem" width="260" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text>{{ scope.row.confirmItem }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="确认内容" align="center" prop="confirmContent" width="260" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text>{{ scope.row.confirmContent }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="图片" align="center" prop="fileIds" min-width="200">
                  <template #default="scope">
                    <div class="pos-relative">
                      <FileUpload
                        v-if="scope.row.fileIds == null"
                        :showFile="false"
                        :file-type="['jpg', 'jpeg', 'png', 'pdf']"
                        :org-id="orgId"
                        :project-id="projectId || ''"
                        :link="true"
                        :showDel="true"
                        @on-success="tableUploadSuccess"
                        @click="handleUploadFile(scope.$index)"
                        :show-tips="false">
                        <el-button type="primary" link disabled>上传</el-button>
                      </FileUpload>
                      <AppViewer v-else :viewerType="'custom'" :file-url="scope.row.fileUrl">
                        <template #custom>
                          <div>
                            <el-image class="border pos-relative" :src="defile(scope.row.fileUrl)" fit="fill" style="width: 50px; height: 50px" />
                          </div>
                        </template>
                      </AppViewer>
                      <!-- 阻止事件冒泡 -->
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="确认结果" align="center" min-width="240">
                  <template #default="scope">
                    <div>{{ scope.row.confirmResult === '1' ? '合格' : scope.row.confirmResult === '2' ? '不合格' : '无此项' }}</div>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-col>

          <el-col :span="12">
            <span>确认日期：</span>
            <span>{{ dayjs(detailInfo.confirmTime).format('YYYY-MM-DD') || '-' }}</span>
          </el-col>
          <el-col :span="12" class="mb-4">
            <span>确认人：</span>
            <span>{{ detailInfo.confirmUserName || '-' }}</span>
          </el-col>

          <el-col :span="12">
            <span>创建时间：</span>
            <span>{{ detailInfo.createTime || '-' }}</span>
          </el-col>
          <el-col :span="12" class="mb-4">
            <span>创建人：</span>
            <span>{{ detailInfo.createBy?.name || '-' }}</span>
          </el-col>
          <el-col :span="24">
            <span>备注：</span>
            <span>{{ detailInfo.remark || '-' }}</span>
          </el-col>
        </el-row>
      </div>
    </div>
  </DrawerDialog>
</template>

<script setup>
import { defile } from '@/utils/jsencrypt';
import AppViewer from '@/components/biz/AppViewer.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { ref } from 'vue';
import dayjs from 'dayjs';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { getDeviceConfigList } from '@/data/TypeManagement/TypeManagement';
import {
  confirmDeleteDetails,
  getDangerousOperationsTypeList,
  getDangerousOperationsDeviceList,
  addDangerousOperations,
  updateDangerousOperations,
  getDangerousOperationsDetail,
} from '@/data/DangerousOperations/dangerousOperations';
import { CircleCloseFilled } from '@element-plus/icons-vue';
import GridAreaSelect from '@/components/biz/GridAreaSelect.vue';
const emit = defineEmits(['equipmentList']);
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const submitLoading = ref(false);
const formInfo = ref({
  typeId: '',
  typeName: '',
  // confirmUserName: userIdentity.value.name,
  // confirmUser: userIdentity.value.accountId,
});

const gridOptionParams = ref({});

const fileTable = ref([]);
const rules = {
  confirmUser: [{ required: true, message: '请选择确认人', trigger: 'blur' }],
  grids: [{ required: true, message: '请选择网格区域', trigger: 'blur' }],
  confirmTime: [{ required: true, message: '请选择自检日期', trigger: 'blur' }],
};

const drawerVisible = ref(false);
const textType = ref(''); //新增/编辑//详情
const detailInfo = ref({}); //详情信息

const setGridOptionParams = () => {
  gridOptionParams.value = {
    orgIds: orgId ? [orgId] : [],
    projectId,
  };
};

const handleDrawerVisible = async (row, type, equipmentTypeItem) => {
  setGridOptionParams();
  drawerVisible.value = true;

  textType.value = type ? type : '';
  formInfo.value.managementId = equipmentTypeItem.id || ''; // 危险作业类型ID
  if (type === 'add') {
    formInfo.value.confirmUserName = userIdentity.value.name;
    formInfo.value.confirmUser = userIdentity.value.accountId;
    // 默认当前时间时间戳
    formInfo.value.confirmTime = dayjs().valueOf();
  } else {
    // 详情
    submitLoading.value = true;
    await getDangerousOperationsDetail({ id: row.id }).then((res) => {
      if (res.code === 200) {
        if (type === 'detail') {
          detailInfo.value = res.data;
          detailInfo.value.gridName = res.data.gridNames.join(',') || '';
          fileTable.value = res.data.details.map((item) => {
            // 抽离判断逻辑，代码更清晰
            const hasValidFile = Array.isArray(item.files) && item.files.length > 0;

            return {
              id: item.id || '',
              confirmItem: item.confirmItem || '',
              confirmContent: item.confirmContent || '',
              fileIds: hasValidFile ? [item.files[0].id] : null,
              fileUrl: hasValidFile ? item.files[0]?.filePath || '' : '',
              confirmResult: item.confirmResult || '1',
              sort: item.sort,
            };
          });
        } else {
          formInfo.value.level = res.data.level || '';
          formInfo.value.id = res.data.id || '';
          formInfo.value.confirmUserName = res.data.confirmUserName || '';
          formInfo.value.confirmUser = res.data.confirmUser || '';
          formInfo.value.deviceId = res.data.deviceId || '';
          formInfo.value.num = res.data.num || '';
          formInfo.value.name = res.data.name || '';
          formInfo.value.nameId = res.data.nameId || '';
          formInfo.value.typeId = res.data.typeId || '';
          formInfo.value.typeName = res.data.typeName || '';
          formInfo.value.grids = res.data.grids.map((item) => item.gridId) || [];
          fileTable.value = res.data.details.map((item) => {
            // 抽离判断逻辑，代码更清晰
            const hasValidFile = Array.isArray(item.files) && item.files.length > 0;
            return {
              id: item.id || '',
              confirmItem: item.confirmItem || '',
              confirmContent: item.confirmContent || '',
              fileIds: hasValidFile ? [item.files[0].id] : null,
              fileUrl: hasValidFile ? item.files[0]?.filePath || '' : '',
              confirmResult: item.confirmResult || '1',
              sort: item.sort,
            };
          });

          formInfo.value.result = res.data.result || '';
          formInfo.value.confirmTime = res.data.confirmTime;
          formInfo.value.remark = res.data.remark || '';
          formInfo.value.projectId = res.data.projectId || '';
          formInfo.value.orgId = res.data.orgId || '';
          getDangerousOperationsDeviceListFunc();
        }
      }
    });
  }
  getDangerousOperationsTypeListFunc();
  querySectionUserFunc();
  if (type === 'add') {
    await getDeviceConfigListFunc();
  }
  submitLoading.value = false;
};
const deviceIdChange = (value) => {
  formInfo.value.num = deviceList.value.find((item) => item.id === value)?.num || '';
  formInfo.value.nameId = deviceList.value.find((item) => item.id === value)?.nameId || '';
  formInfo.value.name = deviceList.value.find((item) => item.id === value)?.name || '';
};
// 设备类型改变时，查询班前自检记录的设备
const deviceIdTypeChange = (value) => {
  formInfo.value.deviceId = '';
  formInfo.value.num = '';
  formInfo.value.nameId = '';
  formInfo.value.name = '';
  formInfo.value.typeName = typeList.value.find((item) => item.id === value)?.managementTypeName || '';
  getDangerousOperationsDeviceListFunc();
};
// 设备类型清空时，清空设备列表 和 操作规程 和 设备名称
const deviceIdTypeClear = () => {
  formInfo.value.deviceId = '';
  formInfo.value.num = '';
  formInfo.value.nameId = '';
  formInfo.value.name = '';
};
// 查询设备类型
const typeList = ref([]);
const getDangerousOperationsTypeListFunc = () => {
  getDangerousOperationsTypeList({ orgIds: [orgId] }).then((res) => {
    if (res.code === 200) {
      typeList.value = res.data || [];
    }
  });
};
// 查询班前自检记录的设备
const deviceList = ref([]);
const getDangerousOperationsDeviceListFunc = () => {
  getDangerousOperationsDeviceList({ orgIds: [orgId], typeId: formInfo.value.typeId }).then((res) => {
    if (res.code === 200) {
      deviceList.value = res.data || [];
    }
  });
};
// 获取当前标段下的管理人员
let sectionUserOpts = ref([]);
const querySectionUserFunc = () => {
  getIdentityList({
    approveStatus: 'APPROVAL',
    status: 'ACTIVE',
    orgId: orgId,
    projectId: projectId,
    excludeIdentityTypes: ['WORKER'],
    includeIdentityTypes: ['CONSTRUCTION_COMPANY'],
  }).then((res) => {
    sectionUserOpts.value = res.rows;
  });
};
// 确认人改变时，确认人姓名也改变
const handleConfirmUserChange = (val) => {
  formInfo.value.confirmUserName = sectionUserOpts.value.find((item) => item.accountId === val)?.name || '';
};
const handleBeforeClose = (done) => {
  // 刷新列表等关闭后需要执行的操作
  formInfo.value = {};
  fileTable.value = [];
  detailInfo.value = {};
  // 确认关闭
  done();
};
const handleClose = () => {
  drawerVisible.value = false;
  formInfo.value = {};
  fileTable.value = [];
  detailInfo.value = {};
  // 刷新列表
  emit('equipmentList');
};

// 表格上传选择事件
const fileIndex = ref(0); // 用于存储当前上传的文件索引
const handleUploadFile = (index) => {
  fileIndex.value = index;
};
// 表格的上传 根据fileIndex上传文件
const tableUploadSuccess = (res) => {
  fileTable.value[fileIndex.value].fileUrl = res.filePath;
  fileTable.value[fileIndex.value].fileIds = [res.id];
};
//无此项
const handleNeedWriteChange = (index) => {
  if (fileTable.value[index].confirmResult == '3') {
    clearFileTable(index);
  }
};

const clearFileTable = (index) => {
  fileTable.value[index].fileIds = null;
  fileTable.value[index].fileUrl = '';
};

function getPreInfo() {
  // 编辑判断 删除 后调用接口
  if (textType.value === 'edit') {
    let arr = fileTable.value.map((item) => item.id);
    if (arr[0] !== undefined && arr[0] !== null) {
      confirmDeleteDetails({ id: formInfo.value.id }).then((res) => {
        if (res.code == '200') {
          getDeviceConfigListFunc();
        }
      });
    }
  } else {
    getDeviceConfigListFunc();
  }
}

// 查询危险作业配置
const getDeviceConfigListFunc = async () => {
  await getDeviceConfigList({ projectId: projectId, configType: '3', managementId: formInfo.value.managementId }).then((res) => {
    if (res.code === 200) {
      if (res.data && res.data.length > 0) {
        fileTable.value = res.data.map((item) => ({
          fileIds: null,
          confirmResult: '1',
          confirmItem: item.checkItem || '',
          confirmContent: item.checkContent || '',
          sort: item.sort,
          // ...item,
        }));
      }
    }
  });
};

const deptFormRef = ref(null);
const submitForm = () => {
  deptFormRef.value.validate((valid) => {
    if (valid) {
      if (fileTable.value.length == 0) {
        ElMessage.error('无自检内容');
        return;
      }
      // formInfo.value.grids = formInfo.value.grids.map((id) => ({ gridId: id }));
      let params = {
        details: fileTable.value.map((item) => ({
          confirmItem: item.confirmItem,
          confirmContent: item.confirmContent,
          fileIds: item.fileIds,
          confirmResult: item.confirmResult,
          sort: item.sort,
          id: item.id || '',
        })),
        ...formInfo.value,
        grids: formInfo.value.grids.map((id) => ({ gridId: id })),
      };
      submitLoading.value = true;
      if (textType.value === 'edit') {
        updateDangerousOperations(params).then((res) => {
          if (res.code === 200) {
            ElMessage.success(res.msg);
            submitLoading.value = false;
            handleClose();
          }
        });
      } else if (textType.value === 'add') {
        params.projectId = projectId;
        params.orgId = orgId;
        addDangerousOperations(params).then((res) => {
          if (res.code === 200) {
            ElMessage.success(res.msg);
            submitLoading.value = false;
            handleClose();
          }
        });
      }
    } else {
      console.log('校验失败');
    }
  });
};

defineExpose({
  handleDrawerVisible,
  handleClose,
});
</script>

<style lang="scss" scoped>
.no-resize-textarea {
  :deep(textarea) {
    resize: none !important; // 禁用拖拽调整大小，去除角标
  }
}
.drawer-footer {
  margin-top: 30px;
  text-align: center;
}
.acceptance-content :deep(.el-form-item__label) {
  width: 100%;
  display: flex;
}
</style>
