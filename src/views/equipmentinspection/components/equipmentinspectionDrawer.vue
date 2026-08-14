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
            <el-col :span="8">
              <div class="w-100% flex">
                <el-col :span="12">
                  <el-form-item label="设备名称">
                    <el-input disabled v-model="formInfo.typeName" placeholder="" style="width: 90%" />
                  </el-form-item>
                </el-col>
                <el-col :span="12"
                  ><el-form-item label="&nbsp;">
                    <el-select clearable v-model="formInfo.deviceId" placeholder="请选择" style="width: 100%" @change="deviceIdChange">
                      <el-option v-for="dict in deviceList" :key="dict.id" :label="dict.name + '-' + dict.num" :value="dict.id" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </div>
            </el-col>
            <el-col :span="10"
              ><el-form-item label="设备编号" prop="num">
                <el-input v-model="formInfo.num" placeholder="请输入设备编号" style="width: 100%" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="10"
              ><el-form-item label="网格区域" prop="grids">
                <GridAreaSelect v-model="formInfo.grids" :params="gridOptionParams" multiple style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="操作规程" prop="content">
                <el-input class="no-resize-textarea" v-model="formInfo.content" :rows="6" type="textarea" style="width: 100%" disabled />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="自检内容" class="acceptance-content w-100%">
                <template #label>
                  <div class="flex justify-between w-100%">
                    <div>自检内容</div>
                    <el-text class="mx-1 cursor-pointer" type="primary" @click="getPreInfo">获取最新自检内容</el-text>
                  </div>
                </template>
                <el-table :data="fileTable" height="280px">
                  <el-table-column label="序号" type="index" width="50" align="center" />
                  <el-table-column label="自检项目" align="center" prop="checkItem" width="260" show-overflow-tooltip>
                    <template #default="scope">
                      <el-text>{{ scope.row.checkItem }}</el-text>
                    </template>
                  </el-table-column>
                  <el-table-column label="自检内容" align="center" prop="checkContent" width="260" show-overflow-tooltip>
                    <template #default="scope">
                      <el-text>{{ scope.row.checkContent }}</el-text>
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
                          <el-button type="primary" link :disabled="scope.row.needWrite == '1'">上传</el-button>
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
                          class="pos-absolute top-[-2px] right-[180px] cursor-pointer"
                          @click.stop="clearFileTable(scope.$index)">
                          <el-icon color="red"><CircleCloseFilled /></el-icon>
                        </div>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" align="center">
                    <template #default="scope">
                      <el-checkbox
                        @change="handleNeedWriteChange(scope.$index)"
                        true-value="1"
                        false-value="0"
                        v-model="scope.row.needWrite"
                        label="无此项"
                        size="large" />
                    </template>
                  </el-table-column>
                </el-table>
              </el-form-item>
            </el-col>
            <el-col :span="10"
              ><el-form-item label="自检结论" prop="result">
                <!-- 单选 -->
                <el-select clearable v-model="formInfo.result" placeholder="请选择自检结论" style="width: 100%">
                  <el-option label="符合" value="1" />
                  <el-option label="不符合" value="0" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="10" class="flex items-center justify-between">
              <el-col :span="11">
                <el-form-item label="自检日期" prop="checkTime">
                  <!--  value-format 时间 -->
                  <el-date-picker
                    clearable
                    value-format="x"
                    v-model="formInfo.checkTime"
                    type="date"
                    placeholder="年/月/日"
                    format="YYYY/MM/DD"
                    style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="11">
                <el-form-item label="检查人" prop="checkUserName">
                  <el-input
                    @change="handleContentChange()"
                    @click="openSelectMeetingUser()"
                    v-model="formInfo.checkUserName"
                    placeholder="请选择"
                    readonly>
                  </el-input>
                  <!-- <el-select clearable v-model="formInfo.checkUser" placeholder="请选择检查人" style="width: 100%">
                    <el-option v-for="dict in 2" :key="dict" :label="dict" :value="dict" />
                  </el-select> -->
                </el-form-item>
              </el-col>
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
            <span>设备类型：</span>
            <span>{{ detailInfo.typeName || '-' }}</span>
          </el-col>
          <el-col :span="12">
            <span>设备名称：</span>
            <span>{{ detailInfo.name || '-' }}</span>
          </el-col>
          <el-col :span="12" class="mb-4">
            <span>设备编号：</span>
            <span>{{ detailInfo.num || '-' }}</span>
          </el-col>
          <el-col :span="12">
            <span>网格区域：</span>
            <span>{{ detailInfo.gridName || '-' }}</span>
          </el-col>
          <el-col :span="24" class="mb-4">
            <div>操作规程</div>
            <div>{{ detailInfo.content || '-' }}</div>
          </el-col>
          <el-col :span="24" class="mb-4">
            <div>检查内容</div>
            <div>
              <el-table :data="fileTable" height="280px">
                <el-table-column label="序号" type="index" width="50" align="center" />
                <el-table-column label="自检项目" align="center" prop="checkItem" width="260" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text>{{ scope.row.checkItem }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="自检内容" align="center" prop="checkContent" width="260" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text>{{ scope.row.checkContent }}</el-text>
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
                            <!-- <el-text class="text-[#3F97F8]"> 查看 </el-text> -->
                            <el-image class="border pos-relative" :src="defile(scope.row.fileUrl)" fit="fill" style="width: 50px; height: 50px" />
                          </div>
                        </template>
                      </AppViewer>
                      <!-- 阻止事件冒泡 -->
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
                  <template #default="scope">
                    <el-checkbox disabled true-value="1" false-value="0" v-model="scope.row.needWrite" label="无此项" size="large" />
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-col>
          <el-col :span="12" class="mb-4">
            <span>自检结论：</span>
            <span>{{ detailInfo.result == 1 ? '符合' : detailInfo.result == 0 ? '不符合' : '-' }}</span>
          </el-col>
          <el-col :span="12">
            <span>自检日期：</span>
            <span>{{ dayjs(detailInfo.checkTime).format('YYYY-MM-DD') || '-' }}</span>
          </el-col>
          <el-col :span="24" class="mb-4">
            <span>检查人：</span>
            <span>{{ detailInfo.checkUserName || '-' }}</span>
          </el-col>
          <el-col :span="24">
            <span>备注：</span>
            <span>{{ detailInfo.remark || '-' }}</span>
          </el-col>
        </el-row>
      </div>
    </div>
    <PersonnelSelection :longLength="1" :initPersonType="initPersonType" :isShowAll="false" @confirm="confirmSelection" ref="personnelSelectionRef" />
  </DrawerDialog>
</template>

<script setup>
import { defile } from '@/utils/jsencrypt';
import PersonnelSelection from '@/views/SystemByCenter/Hazardous/HazardousManage/component/PersonnelSelection.vue';
import AppViewer from '@/components/biz/AppViewer.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { ref } from 'vue';
import dayjs from 'dayjs';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { getDeviceAcceptConfigList } from '@/data/TypeManagement/TypeManagement';
import { getOccupationOperationProcedure } from '@/data/ManMachineManage/PersonnelManagementPage';
import {
  deviceAcceptanceAdd,
  queryDeviceListByType,
  queryDeviceDetail,
  deviceAcceptanceEdit,
  inspectDeleteDetails,
} from '@/data/equipmentinspection/equipmentinspection.js';
import { CircleCloseFilled } from '@element-plus/icons-vue';
import GridAreaSelect from '@/components/biz/GridAreaSelect.vue';
const emit = defineEmits(['equipmentList']);
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const submitLoading = ref(false);
const formInfo = ref({
  typeId: '',
  typeName: '',
  checkUserName: userIdentity.value.name,
  checkUser: userIdentity.value.accountId,
});
const personnelSelectionRef = ref(null);
const initPersonType = ref('manager');
const gridOptionParams = ref({});

const fileTable = ref([]);
const rules = {
  // deviceId: [{ required: true, message: '请选择设备', trigger: 'blur' }],
  grids: [{ required: true, message: '请选择网格区域', trigger: 'blur' }],
  result: [{ required: true, message: '请选择自检结论', trigger: 'blur' }],
  checkTime: [{ required: true, message: '请选择自检日期', trigger: 'blur' }],
  checkUserName: [{ required: true, message: '请选择检查人', trigger: 'blur' }],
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

const handleDrawerVisible = (row, type, equipmentTypeItem) => {
  setGridOptionParams();
  textType.value = type ? type : '';
  if (type === 'add') {
    formInfo.value.checkUserName = userIdentity.value.name;
    formInfo.value.checkUser = userIdentity.value.accountId;
    formInfo.value.typeId = equipmentTypeItem.id; // 设备类型ID
    formInfo.value.typeName = equipmentTypeItem.managementTypeName; // 设备类型
  } else {
    // 详情
    submitLoading.value = true;
    queryDeviceDetail({ id: row.id }).then((res) => {
      if (res.code === 200) {
        if (type === 'detail') {
          detailInfo.value = res.data;
          detailInfo.value.gridName = res.data.gridNames.join(',') || '';
          fileTable.value = !res.data.details
            ? []
            : res.data.details.map((item) => {
                // 抽离判断逻辑，代码更清晰
                const hasValidFile = Array.isArray(item.files) && item.files.length > 0;

                return {
                  id: item.id || '',
                  checkItem: item.checkItem || '',
                  checkContent: item.checkContent || '',
                  fileIds: hasValidFile ? [item.files[0].id] : null,
                  fileUrl: hasValidFile ? item.files[0]?.filePath || '' : '',
                  needWrite: item.needWrite == false ? '1' : item.needWrite == true ? '0' : '',
                  sort: item.sort,
                };
                // checkItem: item.checkItem || '',
                // checkContent: item.checkContent || '',
                // fileIds: item.files?.length > 0 ? [item.files[0].fileId] : null,
                // fileUrl: item.files?.[0]?.filePath || '',
                // needWrite: item.needWrite == false ? '1' : item.needWrite == true ? '0' : '',
                // sort: item.sort,
              });
        } else {
          formInfo.value.id = res.data.id || '';
          formInfo.value.checkUserName = res.data.checkUserName || '';
          formInfo.value.checkUser = res.data.checkUser || '';
          formInfo.value.content = res.data.content || '';
          formInfo.value.deviceId = res.data.deviceId || '';
          formInfo.value.num = res.data.num || '';
          formInfo.value.name = res.data.name || '';
          formInfo.value.nameId = res.data.nameId || '';
          formInfo.value.typeId = res.data.typeId || '';
          formInfo.value.typeName = res.data.typeName || '';
          formInfo.value.grids = res.data.grids.map((item) => item.gridId) || [];
          fileTable.value = !res.data.details
            ? []
            : res.data.details.map((item) => {
                // 抽离判断逻辑，代码更清晰
                const hasValidFile = Array.isArray(item.files) && item.files.length > 0;

                return {
                  id: item.id || '',
                  checkItem: item.checkItem || '',
                  checkContent: item.checkContent || '',
                  fileIds: hasValidFile ? [item.files[0].id] : null,
                  fileUrl: hasValidFile ? item.files[0]?.filePath || '' : '',
                  needWrite: item.needWrite == false ? '1' : item.needWrite == true ? '0' : '',
                  sort: item.sort,
                };
              });

          formInfo.value.result = res.data.result || '';
          formInfo.value.checkTime = res.data.checkTime;
          formInfo.value.checkUserName = res.data.checkUserName || '';
          formInfo.value.checkUser = res.data.checkUser || '';
          formInfo.value.remark = res.data.remark || '';
          formInfo.value.projectId = res.data.projectId || '';
          formInfo.value.orgId = res.data.orgId || '';
        }
        getOccupationOperationProcedure({ projectId: projectId, deviceTypeList: [res.data.nameId], orgId: orgId }).then((res) => {
          if (res.code === 200) {
            if (res.data.length > 0) {
              let content = res.data.map((item) => item).join('\n');
              if (type === 'detail') {
                detailInfo.value.content = content;
              } else {
                formInfo.value.content = content;
              }
            }
          }
        });

        submitLoading.value = false;
      }
    });
  }
  queryDeviceListByTypeFunc(equipmentTypeItem.id);
  drawerVisible.value = true;
};
const deviceIdChange = (value) => {
  if (value) {
    formInfo.value.num = deviceList.value.find((item) => item.id === value)?.num || '';
    formInfo.value.nameId = deviceList.value.find((item) => item.id === value)?.nameId || '';
    formInfo.value.name = deviceList.value.find((item) => item.id === value)?.name || '';
    // formInfo.value.deviceName = deviceList.value.find((item) => item.id === value)?.name || '';
    getDeviceAcceptConfigList({ configType: '2', projectId: projectId, typeId: formInfo.value.typeId, nameId: formInfo.value.nameId }).then((res) => {
      if (res.code === 200) {
        if (res.data && res.data.length > 0) {
          fileTable.value = res.data.map((item) => ({
            fileIds: null,
            needWrite: '',
            checkItem: item.checkItem || '',
            checkContent: item.checkContent || '',
            sort: item.sort,
          }));
        } else {
          fileTable.value = [];
        }
      }
    });
    getOccupationOperationProcedureFunc();
  } else {
    formInfo.value.nameId = '';
    formInfo.value.name = '';
    formInfo.value.num = '';
    fileTable.value = [];
    formInfo.value.content = '';
  }
};
// 查询操作规程
const getOccupationOperationProcedureFunc = () => {
  getOccupationOperationProcedure({ projectId: projectId, deviceTypeList: [formInfo.value.nameId], orgId: orgId }).then((res) => {
    if (res.code === 200) {
      if (res.data.length > 0) {
        formInfo.value.content = res.data.map((item) => item).join('\n');
      }
    }
  });
};
// 根据类型查设备
const deviceList = ref([]);
const queryDeviceListByTypeFunc = async (typeId) => {
  const res = await queryDeviceListByType({
    typeIds: [typeId],
    projectId: projectId,
    orgIds: [orgId],
  });
  if (res.code === 200) {
    deviceList.value = res.data || [];
  }
};
//检查人确认选择
const confirmSelection = (data) => {
  const { rawData } = data;
  formInfo.value.checkUser = rawData[0].userId;
  formInfo.value.checkUserName = rawData[0].name;
};
// 检查人选择
const openSelectMeetingUser = () => {
  personnelSelectionRef.value.open([
    {
      orgId: orgId,
      userId: formInfo.value.checkUser,
      name: formInfo.value.checkUserName,
    },
  ]);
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
  if (fileTable.value[index].needWrite == '1') {
    clearFileTable(index);
  }
};

const clearFileTable = (index) => {
  fileTable.value[index].fileIds = null;
  fileTable.value[index].fileUrl = '';
};

function getPreInfo() {
  if (!formInfo.value.nameId) {
    ElMessage.warning('请先选择设备！');
    return;
  }
  // 编辑判断 删除 后调用接口
  if (textType.value === 'edit') {
    inspectDeleteDetails({ id: formInfo.value.id }).then((res) => {
      if (res.code == '200') {
        getDeviceConfigListFunc();
      }
    });
  } else {
    getDeviceConfigListFunc();
  }
}

// 查询设备自检内容
const getDeviceConfigListFunc = () => {
  getDeviceAcceptConfigList({ configType: '2', projectId: projectId, typeId: formInfo.value.typeId, nameId: formInfo.value.nameId }).then((res) => {
    if (res.code === 200) {
      if (res.data && res.data.length > 0) {
        fileTable.value = res.data.map((item) => ({
          fileIds: null,
          needWrite: '',
          checkItem: item.checkItem || '',
          checkContent: item.checkContent || '',
          sort: item.sort,
          // ...item,
        }));
      } else {
        fileTable.value = [];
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
          checkItem: item.checkItem,
          checkContent: item.checkContent,
          fileIds: item.fileIds,
          needWrite: item.needWrite == '1' ? false : item.needWrite == '0' ? true : null,
          sort: item.sort,
          id: item.id || '',
        })),
        ...formInfo.value,
        grids: formInfo.value.grids.map((id) => ({ gridId: id })),
      };
      submitLoading.value = true;
      if (textType.value === 'edit') {
        // params.id = row.id;
        // params.projectId = projectId;
        // params.orgId = orgId;
        deviceAcceptanceEdit(params).then((res) => {
          if (res.code === 200) {
            ElMessage.success(res.msg);
            submitLoading.value = false;
            handleClose();
          }
        });
      } else if (textType.value === 'add') {
        params.projectId = projectId;
        params.orgId = orgId;
        deviceAcceptanceAdd(params).then((res) => {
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
