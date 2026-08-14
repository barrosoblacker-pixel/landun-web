<template>
  <DrawerDialog v-model="permissionDrawerVisible" :show-close="false" @close="handleClose">
    <template #header>
      <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleClose">
        <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
        <div style="color: #027efa">{{ '返回' }}</div>
      </div>
      <!-- <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon>
          <Back />
        </el-icon>
        <span style="margin-left: 15px">{{ titleValue }}</span>
      </div> -->
    </template>
    <!-- 内容插槽 -->
    <div class="h-[100%] pl-50 pr-50" v-loading="reviewLoadingContent">
      <div class="h-full">
        <el-form ref="expertFrom" label-width="80px" class="h-full" label-position="top" :rules="rules" :model="ruleForm">
          <el-row justify="space-between">
            <el-col :span="8">
              <el-form-item label="参加单位类型" prop="orgType">
                <el-select v-model="ruleForm.orgType" multiple filterable placeholder="请选择">
                  <el-option v-for="item in orgTypeList" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="专家组长" prop="leader">
                <el-autocomplete
                  v-model="ruleForm.leader"
                  :fetch-suggestions="querySearch"
                  clearable
                  class="w-50"
                  placeholder="请输入"
                  @select="handleSelect"
                  style="width: 100%" />
                <!-- <el-select filterable allow-create v-model="ruleForm.leader" clearable placeholder="请选择" :loading="selectLoading">
                  <el-option v-for="item in orgTypeOptions" :key="item.value" :label="item.label" :value="item.label" />
                </el-select> -->
              </el-form-item>
            </el-col>
          </el-row>
          <el-row justify="space-between">
            <el-col :span="8">
              <el-form-item label="专家组员" prop="members">
                <el-autocomplete
                  v-model="ruleForm.members"
                  :fetch-suggestions="querySearchMembers"
                  clearable
                  class="w-50"
                  placeholder="请输入"
                  @select="handleSelectMembers"
                  style="width: 100%" />
                <!-- <el-select allow-create v-model="ruleForm.members" multiple filterable placeholder="请选择" :loading="selectLoading">
                  <el-option v-for="item in orgTypeOptions" :key="item.value" :label="item.label" :value="item.label" />
                </el-select> -->
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="论证结论" prop="result">
                <el-select v-model="ruleForm.result" placeholder="请选择">
                  <el-option v-for="item in riskLevel" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row justify="space-between">
            <el-col :span="24">
              <el-form-item label="专家意见" prop="opinion">
                <el-input v-model="ruleForm.opinion" :rows="8" type="textarea" placeholder="请输入" maxlength="10000" show-word-limit />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="附件" class="flex items-baseline">
                <FileUpload
                  :showFile="false"
                  :file-type="['jpg', 'jpeg', 'png', 'pdf']"
                  :org-id="orgId"
                  :project-id="projectId || ''"
                  :show-tips="false"
                  @on-success="handleUploadSuccess">
                </FileUpload>
                <span class="relative top-1" style="color: #999999; font-size: 13px; font-weight: 400; margin-left: 10px"
                  >支持上传.jpg/jpeg/png/pdf文件格式</span
                >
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
                <el-table-column label="上传文件名称" align="center" prop="fileIds" min-width="200" show-overflow-tooltip>
                  <template #default="scope">
                    <FileUpload
                      v-if="scope.row.fileName === null || scope.row.fileName === ''"
                      :showFile="false"
                      :file-type="['jpg', 'jpeg', 'png', 'pdf']"
                      :org-id="orgId"
                      :project-id="projectId || ''"
                      :link="true"
                      @on-success="tableUploadSuccess"
                      @click="handleUploadFile(scope.$index)"
                      :show-tips="false">
                    </FileUpload>
                    <AppViewer v-else :viewerType="'custom'" :file-url="scope.row.fileUrl">
                      <template #custom>
                        <el-text class="text-[#3F97F8]"> {{ scope.row.fileName }} </el-text>
                      </template>
                    </AppViewer>
                  </template>
                </el-table-column>
                <el-table-column label="提交人" align="center" prop="createBy" min-width="120" show-overflow-tooltip>
                  <template #default="scope">
                    {{ scope?.row?.createBy ? scope?.row?.createBy : '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="提交时间" align="center" prop="createTime" min-width="150" show-overflow-tooltip>
                  <template #default="scope">
                    {{ scope?.row?.createTime ? scope?.row?.createTime : '-' }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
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
      <div class="flex justify-center items-center pt-20" v-if="!reviewLoadingContent">
        <el-button @click="permissionDrawerVisible = false">取消</el-button>
        <el-button type="primary" @click="saveReview" :loading="reviewLoading">保存</el-button>
      </div>
    </template>
  </DrawerDialog>
</template>
<script setup>
import { downloadFileByName } from '@/utils/utils';
import { dictList } from '@/data/commonApi/index';
import { getExpertList, riskReviewAdd, riskReviewDetail, riskReviewUpdate } from '@/data/productionCenter/riskManagementAndControl';
import AppViewer from '@/components/biz/AppViewer.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
// import { Back } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { riskLevel } from '@/enums/riskManagementAndContents';
import { ref, reactive } from 'vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, name } = userIdentity.value;
const permissionDrawerVisible = ref(false);
const reviewLoading = ref(false);
const reviewLoadingContent = ref(false); // 用于控制加载状态
const emit = defineEmits(['refreshData']);
const expertFrom = ref(null);
const rules = reactive({
  orgType: [
    {
      required: true,
      message: '请选择',
      trigger: 'change',
    },
  ],
  leader: [
    {
      required: true,
      message: '请输入',
      trigger: 'change',
    },
  ],
  members: [
    {
      required: true,
      message: '请输入',
      trigger: 'change',
    },
  ],
  result: [
    {
      required: true,
      message: '请选择',
      trigger: 'change',
    },
  ],
  opinion: [
    {
      required: true,
      message: '请输入',
      trigger: 'blur',
    },
  ],
});
const orgTypeList = ref([]);
const ruleForm = reactive({
  riskId: '', // 风险ID
  id: '', // 评审ID
  orgType: [], //参加单位类型
  leader: '', //专家组长
  members: '', //专家组员
  result: '', //评审结论
  opinion: '', //专家意见
});
// const selectLoading = ref(false); // 下拉框加载状态
// const orgTypeOptions = ref([]);
const fileTable = ref([
  {
    type: 'SIGN',
    typeName: '专家评审会签到表',
    fileName: '',
    fileIds: null,
    createBy: '',
    createTime: '',
    fileUrl: '',
  },
  {
    type: 'MEETING_PHOTO',
    typeName: '专家评审会议照片',
    fileName: '',
    fileIds: null,
    createBy: '',
    createTime: '',
    fileUrl: '',
  },
  {
    type: 'OPINION',
    typeName: '专家评审意见',
    fileName: '',
    fileIds: null,
    createBy: '',
    createTime: '',
    fileUrl: '',
  },
  {
    type: 'REPLY',
    typeName: '专家评审修改意见回复',
    fileName: '',
    fileIds: null,
    createBy: '',
    createTime: '',
    fileUrl: '',
  },
]);
const titleValue = ref('-');
const dialogClosed = (row, textValue) => {
  // ruleForm.riskId = '';
  ruleForm.id = '';
  ruleForm.orgType = [];
  ruleForm.leader = '';
  ruleForm.members = '';
  ruleForm.result = '';
  ruleForm.opinion = '';
  fileTable.value = [
    {
      type: 'SIGN',
      typeName: '专家评审会签到表',
      fileName: '',
      fileIds: null,
      createBy: '',
      createTime: '',
      fileUrl: '',
    },
    {
      type: 'MEETING_PHOTO',
      typeName: '专家评审会议照片',
      fileName: '',
      fileIds: null,
      createBy: '',
      createTime: '',
      fileUrl: '',
    },
    {
      type: 'OPINION',
      typeName: '专家评审意见',
      fileName: '',
      fileIds: null,
      createBy: '',
      createTime: '',
      fileUrl: '',
    },
    {
      type: 'REPLY',
      typeName: '专家评审修改意见回复',
      fileName: '',
      fileIds: null,
      createBy: '',
      createTime: '',
      fileUrl: '',
    },
  ];
  // getExpertListFUnc();
  ruleForm.riskId = row.id;
  titleValue.value = textValue;
  // 调用详情接口
  if (row.reviewId && row.evaluateType == '0') {
    reviewLoadingContent.value = true; // 开始加载
    riskReviewDetail(row.reviewId).then((res) => {
      reviewLoadingContent.value = false; // 结束加载
      ruleForm.id = res.data.id;
      ruleForm.orgType = res.data.orgType ? res.data.orgType.split(',') : [];
      ruleForm.leader = res.data.leader;
      ruleForm.members = res.data.members;
      // ruleForm.members = res.data.members ? res.data.members.split(',') : [];
      ruleForm.result = res.data.result;
      ruleForm.opinion = res.data.opinion;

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
  if (row.reviewId && row.evaluateType == '1') {
    ruleForm.id = row.reviewId;
  }

  dictList({ dictCode: 'sys_unit_type', delFlag: false }).then((res) => {
    orgTypeList.value = res.data;
  });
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
    let { fileUrl, fileName } = item;
    if (fileUrl && fileName) {
      downloadFileByName(fileUrl, fileName);
    }
  }
};
//删除
const handleDeleteFile = (item, index) => {
  if (item.fileUrl == null) {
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

// 专家组长
const querySearch = async (queryString, cb) => {
  const res = await getExpertList({
    name: queryString,
    approveStatus: 'APPROVAL',
    type: 'INDUSTRY_EXPERT',
    status: 'ACTIVE',
  });
  // console.log(res);
  // return;
  const list = res.rows || [];
  const suggestions = list.map((item) => ({
    value: item.name,
    ...item,
  }));
  cb(suggestions);
};

// 专家组员
const querySearchMembers = async (queryString, cb) => {
  const res = await getExpertList({
    name: queryString,
    approveStatus: 'APPROVAL',
    type: 'INDUSTRY_EXPERT',
    status: 'ACTIVE',
  });
  const list = res.rows || [];
  const suggestions = list.map((item) => ({
    value: item.name,
    ...item,
  }));
  cb(suggestions);
};

const handleSelect = (item) => {
  ruleForm.leader = item.name;
};

const handleSelectMembers = (item) => {
  ruleForm.members = item.name;
};

const saveReview = () => {
  // 保存逻辑
  expertFrom.value?.validate(async (valid) => {
    if (
      fileTable.value[0].fileUrl === '' ||
      fileTable.value[1].fileUrl === '' ||
      fileTable.value[2].fileUrl === '' ||
      fileTable.value[3].fileUrl === ''
    ) {
      // 可以根据需要添加更多的校验逻辑
      // callback(new Error('以下四个附件必传！'));
      ElMessage.error('以下四个附件必传！');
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
      //   objFrom.members = objFrom.members.join(','); // 将专家组员转换为逗号分隔的字符串
      objFrom.orgType = objFrom.orgType.join(','); // 将参加单位类型转换为逗号分隔的字符串
      if (objFrom.id) {
        // 编辑
        riskReviewUpdate(objFrom).then(() => {
          ElMessage.success('编辑成功');
          reviewLoading.value = false; // 保存完成后取消加载状态
          emit('refreshData');
          permissionDrawerVisible.value = false;
        });
      } else {
        riskReviewAdd(objFrom).then(() => {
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
  // permissionDrawerVisible.value = false;
};
// 专家人员
// const getExpertListFUnc = () => {
//   selectLoading.value = true;
//   getExpertList({ type: 'INDUSTRY_EXPERT', approvestatus: 'APPROVAL', status: 'ACTIVE' })
//     .then((res) => {
//       orgTypeOptions.value = res.rows.map((item) => ({
//         value: item.id,
//         label: item.name,
//       }));
//       selectLoading.value = false; // 结束加载状态
//     })
//     .catch((error) => {
//       console.error(error);
//     });
// };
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
// .upload-file {
//   // width: 100%;
//   display: flex;
//   flex-direction: row-reverse;
//   justify-self: flex-end;
// }
</style>
