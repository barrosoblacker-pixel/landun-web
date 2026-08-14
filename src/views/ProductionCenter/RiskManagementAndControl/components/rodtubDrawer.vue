<template>
  <DrawerDialog v-model="permissionDrawerVisible" @close="handleClose">
    <template #header>
      <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon>
          <Back />
        </el-icon>
        <span style="margin-left: 15px">{{ titleType[titleValue] }}</span>
      </div>
    </template>
    <!-- 内容插槽 -->
    <div class="h-[100%] pl-50 pr-50" v-loading="reviewLoadingContent">
      <div class="h-full" v-if="titleValue == 'detail'">
        <div class="h-[100%] rounded-10 bg-[#F8F8F8]">
          <div class="h-full p-8">
            <el-row :gutter="20">
              <el-col :span="12" class="mb-6"> 交底名称：{{ detailData.name || '-' }} </el-col>
              <el-col :span="12" class="mb-6"> 交底日期：{{ detailData.infoDate || '-' }} </el-col>
              <el-col :span="12" class="mb-6"> 交底地点：{{ detailData.place || '-' }} </el-col>
              <el-col :span="12" class="mb-6"> 主持人：{{ detailData.chairperson || '-' }} </el-col>
              <el-col :span="12" class="mb-6"> 参会人数：{{ detailData.name || '-' }} </el-col>
              <el-col :span="12" class="mb-6"> 创建人：{{ detailData.createBy.name || '-' }} </el-col>
              <el-col :span="24" class="mb-6"> 创建时间：{{ detailData.createTime || '-' }} </el-col>
              <el-col :span="24" class="mb-6"> 交底内容：{{ detailData.content || '-' }} </el-col>
              <el-col :span="24" class="mb-6"> 附件： </el-col>
            </el-row>
            <el-table :data="fileTable">
              <el-table-column label="文件名称" align="center" prop="typeName" width="260" show-overflow-tooltip>
                <template #default="scope">
                  <el-text>{{ scope.row.typeName }}</el-text>
                </template>
              </el-table-column>
              <el-table-column label="上传文件名称" align="center" prop="fileIds" width="240" show-overflow-tooltip>
                <template #default="scope">
                  <AppViewer :viewerType="'custom'" :file-url="scope.row.fileUrl">
                    <template #custom>
                      <el-text class="text-[#3F97F8]"> {{ scope.row.fileName }} </el-text>
                    </template>
                  </AppViewer>
                </template>
              </el-table-column>
              <el-table-column label="提交人" align="center" prop="createBy" />
              <el-table-column label="提交时间" align="center" prop="createTime" />
              <el-table-column label="操作" fixed="right" align="center" width="200" class-name="small-padding fixed-width">
                <template #default="scope">
                  <el-button link type="primary" @click="downloadFn(scope.row)">下载</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
      <div class="h-full" v-if="titleValue != 'detail'">
        <el-form ref="expertFrom" label-width="80px" class="h-full" label-position="top" :rules="rules" :model="ruleForm">
          <el-row justify="space-between">
            <el-col :span="8">
              <el-form-item label="交底名称">
                <el-input disabled v-model="ruleForm.name" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="交底日期" prop="infoDate">
                <el-date-picker
                  value-format="YYYY-MM-DD hh:mm:ss"
                  class="!w-full"
                  v-model="ruleForm.infoDate"
                  type="datetime"
                  :disabled-date="disabledDate"
                  :disabled-hours="disabledHours"
                  :disabled-minutes="disabledMinutes"
                  :disabled-seconds="disabledSeconds"
                  placeholder="请选择时间" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row justify="space-between">
            <el-col :span="8">
              <el-form-item label="交底地点" prop="place">
                <el-input v-model="ruleForm.place" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="主持人" prop="chairperson">
                <el-input v-model="ruleForm.chairperson" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="8">
              <el-form-item label="参会人数" prop="num">
                <el-input v-model="ruleForm.num" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row justify="space-between">
            <el-col :span="24">
              <el-form-item label="交底内容" prop="content">
                <el-input v-model="ruleForm.content" :rows="8" type="textarea" placeholder="请输入" maxlength="800" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="附件" class="flex items-center label-bottom">
                <FileUpload
                  :showFile="false"
                  :file-type="['jpg', 'jpeg', 'png', 'pdf']"
                  :org-id="orgId"
                  :project-id="projectId || ''"
                  :show-tips="true"
                  @on-success="handleUploadSuccess">
                </FileUpload>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-table :data="fileTable">
                <el-table-column label="文件名称" align="center" prop="typeName" width="260" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text style="color: red">* </el-text>
                    <el-text>{{ scope.row.typeName }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="上传文件名称" align="center" prop="fileIds" width="240" show-overflow-tooltip>
                  <template #default="scope">
                    <div class="flex items-center" v-if="scope.row.fileName === null || scope.row.fileName === ''">
                      <FileUpload
                        :showFile="false"
                        :file-type="['jpg', 'jpeg', 'png', 'pdf']"
                        :org-id="orgId"
                        :project-id="projectId || ''"
                        @on-success="tableUploadSuccess"
                        @click="handleUploadFile(scope.$index)"
                        :show-tips="false">
                      </FileUpload>
                    </div>
                    <AppViewer v-else :viewerType="'custom'" :file-url="scope.row.fileUrl">
                      <template #custom>
                        <el-text class="text-[#3F97F8]"> {{ scope.row.fileName }} </el-text>
                      </template>
                    </AppViewer>
                  </template>
                </el-table-column>
                <el-table-column label="提交人" align="center" prop="createBy" />
                <el-table-column label="提交时间" align="center" prop="createTime" />
                <el-table-column label="操作" fixed="right" align="center" width="200" class-name="small-padding fixed-width">
                  <template #default="scope">
                    <el-button link type="primary" :disabled="!scope.row.fileIds" @click="handleDownloadFile(scope.row)">下载</el-button>
                    <el-button link type="danger" :disabled="!scope.row.fileIds" @click="handleDeleteFile(scope.row, scope.$index)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>

    <!-- 自定义底部插槽 -->
    <template #footer>
      <div class="flex justify-center items-center" v-if="!reviewLoadingContent && titleValue != 'detail'">
        <el-button type="primary" @click="saveReview" :loading="reviewLoading">保存</el-button>
        <el-button @click="permissionDrawerVisible = false">关闭</el-button>
      </div>
    </template>
  </DrawerDialog>
</template>
<script setup>
import { downloadFileByName } from '@/utils/utils';
import { pipeLineRecordDetail, pipeLineRecordUpdate, pipeLineRecordAdd } from '@/data/productionCenter/riskManagementAndControl';
import AppViewer from '@/components/biz/AppViewer.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { Back } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { ref, reactive } from 'vue';
import dayjs from 'dayjs';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, name } = userIdentity.value;
const permissionDrawerVisible = ref(false);
const reviewLoading = ref(false);
const reviewLoadingContent = ref(false); // 用于控制加载状态
const emit = defineEmits(['refreshData']);
const titleType = {
  add: '添加交底记录',
  edit: '编辑交底记录',
  detail: '查看交底记录',
};
const expertFrom = ref(null);
const rules = reactive({
  infoDate: [
    {
      required: true,
      message: '请选择',
      trigger: 'change',
    },
  ],
  place: [
    {
      required: true,
      message: '请输入',
      trigger: 'change',
    },
  ],
  chairperson: [
    {
      required: true,
      message: '请输入',
      trigger: 'change',
    },
  ],
  num: [
    {
      required: true,
      message: '请输入',
      trigger: 'blur',
    },
    {
      pattern: /^[1-9]\d*$/,
      message: '请输入正整数',
      trigger: 'blur',
    },
  ],
  content: [
    {
      required: true,
      message: '请输入',
      trigger: 'change',
    },
  ],
});
const disabledDate = (date) => {
  return dayjs(date).isBefore(dayjs(), 'day'); // 判断是否在今天之前
};
// 禁用过去的小时（仅对今天有效）
const disabledHours = () => {
  const now = dayjs();
  const selectedDate = dayjs(ruleForm.infoDate); // 当前选中的日期

  // 非今天日期：不禁用任何小时
  if (!selectedDate.isSame(now, 'day')) return [];

  const currentHour = now.hour();
  // 禁用 0~currentHour-1 的小时（保留当前小时及之后）
  return Array.from({ length: currentHour }, (_, i) => i);
};
// 禁用过去的分钟（仅对今天且当前小时有效）
const disabledMinutes = (hour) => {
  const now = dayjs();
  const selectedDate = dayjs(ruleForm.infoDate);

  // 非今天或非当前小时：不禁用任何分钟
  if (!selectedDate.isSame(now, 'day') || hour !== now.hour()) return [];

  const currentMinute = now.minute();
  // 禁用 0~currentMinute-1 的分钟（保留当前分钟及之后）
  return Array.from({ length: currentMinute }, (_, i) => i);
};
// 禁用过去的秒（仅对今天、当前小时、当前分钟有效）
const disabledSeconds = (hour, minute) => {
  const now = dayjs();
  const selectedDate = dayjs(ruleForm.infoDate);

  // 非今天、非当前小时、非当前分钟：不禁用任何秒
  if (!selectedDate.isSame(now, 'day') || hour !== now.hour() || minute !== now.minute()) return [];

  const currentSecond = now.second();
  // 禁用 0~currentSecond-1 的秒（保留当前秒及之后）
  return Array.from({ length: currentSecond }, (_, i) => i);
};

const ruleForm = reactive({
  name: '', // 交底名称
  infoDate: '', // 交底日期
  place: '', // 交底地点
  chairperson: '', // 主持人
  num: '', // 参会人数
  content: '', // 交底内容
});

const fileTable = ref([
  {
    type: 'SIGN',
    typeName: '会议人员签到表',
    fileName: '',
    fileIds: null,
    createBy: '',
    createTime: '',
    fileUrl: '',
  },
  {
    type: 'MEETING_PHOTO',
    typeName: '交底会议照片',
    fileName: '',
    fileIds: null,
    createBy: '',
    createTime: '',
    fileUrl: '',
  },
]);
const titleValue = ref('-');
// 详情数据
const detailData = ref({});
const dialogClosed = (row, textValue) => {
  // ruleForm.riskId = '';
  ruleForm.id = '';
  ruleForm.chairperson = ''; // 主持人
  ruleForm.num = ''; // 参会人数
  ruleForm.content = ''; // 交底内容
  fileTable.value = [
    {
      type: 'SIGN',
      typeName: '会议人员签到表',
      fileName: '',
      fileIds: null,
      createBy: '',
      createTime: '',
      fileUrl: '',
    },
    {
      type: 'MEETING_PHOTO',
      typeName: '交底会议照片',
      fileName: '',
      fileIds: null,
      createBy: '',
      createTime: '',
      fileUrl: '',
    },
  ];
  ruleForm.name = row.name;
  ruleForm.poleInfoId = row.id; //交底id
  ruleForm.infoDate = row.infoDate; //交底日期
  ruleForm.place = row.place; //交底地点

  titleValue.value = textValue;
  // 调用详情接口
  if (row.recordId) {
    reviewLoadingContent.value = true; // 开始加载
    pipeLineRecordDetail(row.recordId).then((res) => {
      reviewLoadingContent.value = false; // 结束加载
      ruleForm.id = res.data.id;
      ruleForm.infoDate = res.data.infoDate; //交底日期
      ruleForm.place = res.data.place; //交底地点
      ruleForm.chairperson = res.data.chairperson; // 主持人
      ruleForm.num = res.data.num; // 参会人数
      ruleForm.content = res.data.content; // 交底内容
      if (titleValue.value == 'detail') {
        detailData.value = res.data;
      }
      fileTable.value = res.data.attachments.map((item) => {
        // 新增逻辑：处理 type 为 OTHER 的情况
        const typeName =
          item.type === 'OTHER'
            ? item.files[0].fileName // 默认名称，可自定义
            : fileTable.value.find((file) => file.type === item.type)?.typeName || '未知类型'; // 保留原有逻辑，添加 null 保护

        return {
          type: item.type,
          typeName: typeName,
          fileName: item.files[0].fileName,
          fileIds: item.files[0].id, // 确保是单个文件ID
          createBy: item.createBy.name,
          createTime: item.files[0].createTime,
          fileUrl: item.files[0].filePath,
        };
      });
    });
  }

  permissionDrawerVisible.value = true;
};
const handleClose = () => {
  permissionDrawerVisible.value = false;
};
// 上传
const handleUploadSuccess = (res) => {
  let attachmentObj = {
    type: 'OTHER',
    typeName: res.fileName,
    fileName: res.fileName,
    fileIds: res.id,
    fileUrl: res.filePath,
    createBy: name,
    createTime: res.createTime,
  };
  fileTable.value.push(attachmentObj);
};
// 表格上传选择事件
const fileIndex = ref(0); // 用于存储当前上传的文件索引
const handleUploadFile = (index) => {
  fileIndex.value = index;
};
// 表格的上传 根据fileIndex上传文件
const tableUploadSuccess = (res) => {
  fileTable.value[fileIndex.value].fileName = res.fileName;
  fileTable.value[fileIndex.value].createBy = name;
  fileTable.value[fileIndex.value].createTime = res.createTime;
  fileTable.value[fileIndex.value].fileUrl = res.filePath;
  fileTable.value[fileIndex.value].fileIds = res.id;
};
// 下载
const handleDownloadFile = (item) => {
  if (item.fileUrl == null) {
    ElMessage.error('请先上传文件');
  } else {
    let { fileUrl, fileName } = row;
    if (fileUrl && fileName) {
      downloadFileByName(fileUrl, fileName);
    }
  }
};
//删除
const handleDeleteFile = (item, index) => {
  if (item.fileUrl) {
    ElMessage.error('请先上传文件');
  } else {
    if (index > 3) {
      // 删除数组项
      fileTable.value.splice(index, 1);
    } else {
      // 清除内容
      clearFileTable(index);
    }
  }
};
const clearFileTable = (index) => {
  fileTable.value[index].fileName = '';
  fileTable.value[index].fileIds = null;
  fileTable.value[index].fileUrl = '';
};
const saveReview = () => {
  // 保存逻辑
  expertFrom.value?.validate(async (valid) => {
    if (fileTable.value[0].fileUrl === '' || fileTable.value[1].fileUrl === '') {
      // 可以根据需要添加更多的校验逻辑
      // callback(new Error('以下四个附件必传！'));
      ElMessage.error('以下二个附件必传！');
      return;
    }
    let objFrom = {
      projectId: projectId,
      orgId: orgId,
      ...ruleForm,
      attachments: fileTable.value.map((item) => {
        return {
          type: item.type,
          fileIds: [item.fileIds],
        };
      }), // 附件表格数据
    };
    if (valid) {
      reviewLoading.value = true; // 开始保存时设置加载状态
      if (objFrom.id) {
        // 编辑
        pipeLineRecordUpdate(objFrom).then(() => {
          ElMessage.success('编辑成功');
          reviewLoading.value = false; // 保存完成后取消加载状态
          emit('refreshData');
          permissionDrawerVisible.value = false;
        });
      } else {
        pipeLineRecordAdd(objFrom).then(() => {
          ElMessage.success('新增成功');
          reviewLoading.value = false; // 保存完成后取消加载状态
          emit('refreshData');
          permissionDrawerVisible.value = false;
        });
      }
    } else {
      ElMessage.error('请填写完整信息');
      return false;
    }
  });
};

defineExpose({
  dialogClosed,
});
</script>
<style lang="scss" scoped>
:global(.permission-drawer-header.el-drawer__header) {
  margin-bottom: 0 !important;
  padding: var(--el-drawer-padding-primary) !important;
  padding-bottom: var(--el-drawer-padding-primary) !important;
}
:global(.permission-drawer-body.el-drawer__body) {
  padding-top: 0;
}
:deep(.label-bottom .el-form-item__label) {
  margin-bottom: 4px !important;
}
.upload-file {
  // width: 100%;
  display: flex;
  flex-direction: row-reverse;
  justify-self: flex-end;
}
</style>
