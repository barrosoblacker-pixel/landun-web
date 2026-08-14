<template>
  <div>
    <DrawerDialog :before-close="handleBeforeClose" v-model="drawerVisible" header-class="personnelheader" :show-close="false">
      <template #header>
        <div class="title cursor-pointer flex items-center" @click="handleBeforeClose">
          <el-icon size="20" color="#3F97F8" class="">
            <workInfoBack />
          </el-icon>
          <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
        </div>
      </template>
      <el-scrollbar v-loading="addLoading">
        <!-- 详情 -->
        <div v-if="textType == 'detail'" class="px-50 text-[14px]">
          <p class="mb-4">演练记录</p>
          <div class="bg-[#F8F8F8] px-20 py-10 mb-10">
            <el-row :gutter="40">
              <el-col :span="12"> 关联演练计划：{{ formRecord.planName }}</el-col>
              <el-col :span="12"> 演练方式：{{ formRecord.methodString }}</el-col>
              <el-col :span="12" class="mt-4"> 演练日期：{{ formRecord.time }}</el-col>
              <el-col :span="12" class="mt-4"> 承办单位：{{ formRecord.organizer }}</el-col>
              <el-col :span="24" class="mt-4"> 参加单位：{{ formRecord.partUnit }}</el-col>
              <el-col :span="24" class="mt-4"> 演练主要内容：{{ formRecord.content }}</el-col>
              <el-col :span="24" class="mt-4"> 存在不足：{{ formRecord.defect }}</el-col>
              <el-col :span="24" class="mt-4"> 改进措施：{{ formRecord.improve }}</el-col>
              <el-col :span="12" class="mt-4"> 创建人：{{ formRecord.createBy?.name }}</el-col>
              <el-col :span="12" class="mt-4"> 创建时间：{{ formRecord.createTime }}</el-col>
            </el-row>
          </div>
          <el-row :gutter="40">
            <el-col class="mt-4" :span="24" v-for="(item, i) in fileTable" :key="i">
              <FileUpload
                custom-module="EMERGENCY_DRILL_RECORD"
                :show-label="true"
                :form-label="item.typeName"
                :label-required="item.required"
                :nameWidth="800"
                :showUploadBtn="false"
                :limit="1"
                :showDel="false"
                :show-tips="true"
                :file-type="['pdf', 'jpeg', 'jpg', 'png']"
                v-model="item.fileList">
                <template #default>
                  <div class="w-[53vw] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-col>
            <el-col :span="24">
              <FileUpload
                custom-module="EMERGENCY_DRILL_RECORD"
                :multiple="true"
                :show-label="true"
                :form-label="'演练总结'"
                :label-required="false"
                :nameWidth="800"
                :showUploadBtn="false"
                :limit="999"
                :show-tips="true"
                :showDel="false"
                :file-type="['pdf', 'jpeg', 'jpg', 'png']"
                v-model="otherFiles">
                <template #default>
                  <div class="w-[53vw] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-col>
          </el-row>
        </div>

        <!-- 编辑和新增 -->
        <el-form v-else ref="formRecordRef" :model="formRecord" :rules="rulesRecord" label-position="top" class="px-50">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="关联演练计划" prop="planId">
                <el-select @change="getChangePlan" clearable v-model="formRecord.planId" placeholder="请选择">
                  <el-option v-for="(item, index) in planIdList" :label="item.name" :value="item.id" :key="index" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="演练方式" prop="method">
                <el-select clearable multiple v-model="formRecord.method" placeholder="请选择">
                  <el-option v-for="item in methodList" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="演练日期" prop="time">
                <el-date-picker class="!w-full" v-model="formRecord.time" value-format="YYYY-MM-DD" type="date" placeholder="请选择" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="承办单位" prop="organizer">
                <el-input v-model="formRecord.organizer" placeholder="请输入" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="参加单位" prop="partUnit">
                <el-input
                  v-model="formRecord.partUnit"
                  placeholder="请输入参加本次演练的单位名称，多个单位之间请用“｜”分开"
                  clearable
                  show-word-limit
                  maxlength="10000" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="演练主要内容" prop="content">
                <el-input
                  :autosize="{ minRows: 8, maxRows: 12 }"
                  maxlength="10000"
                  show-word-limit
                  type="textarea"
                  v-model="formRecord.content"
                  placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="存在不足" prop="defect">
                <el-input
                  :autosize="{ minRows: 8, maxRows: 12 }"
                  maxlength="10000"
                  show-word-limit
                  type="textarea"
                  v-model="formRecord.defect"
                  placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="改进措施分析" prop="improve">
                <el-input
                  :autosize="{ minRows: 8, maxRows: 12 }"
                  maxlength="10000"
                  show-word-limit
                  type="textarea"
                  v-model="formRecord.improve"
                  placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24" v-for="(item, i) in fileTable" :key="i" class="w-full">
              <FileUpload
                custom-module="EMERGENCY_DRILL_RECORD"
                :show-label="true"
                :form-label="item.typeName"
                :label-required="item.required"
                :nameWidth="800"
                :showUploadBtn="item.type != 'ACTION' ? item?.fileList?.length < 1 : true"
                :limit="item.type != 'ACTION' ? 1 : 9"
                :show-tips="true"
                :file-type="['pdf', 'jpeg', 'jpg', 'png']"
                v-model="item.fileList">
                <template #default>
                  <div class="w-[63vw] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-col>
            <el-col :span="24">
              <FileUpload
                custom-module="EMERGENCY_DRILL_RECORD"
                :multiple="true"
                :show-label="true"
                :form-label="'演练总结'"
                :label-required="false"
                :nameWidth="800"
                :showUploadBtn="true"
                :limit="999"
                :show-tips="true"
                :file-type="['pdf', 'jpeg', 'jpg', 'png']"
                v-model="otherFiles">
                <template #default>
                  <div class="w-[63vw] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>
      <template #footer>
        <div class="dialog-footer flex justify-center" v-if="textType != 'detail'">
          <el-button @click="handleClose">取 消</el-button>
          <el-button type="primary" :disabled="addLoading" @click="saveRecord">保 存</el-button>
        </div>
      </template>
    </DrawerDialog>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { dictList } from '@/data/commonApi/index';
import { bscEmergencyLogEdit, bscEmergencyLogAdd, bscEmergencyLogInfo, getBscEmergencyPlan } from '@/data/EmergencyResources/drillPlan';
// import { downloadFileByName } from '@/utils/utils';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
// import AppViewer from '@/components/biz/AppViewer.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
// const { name } = userIdentity.value;
const emit = defineEmits(['obtainList']);
const textType = ref(''); //edit//detail//add
const drawerVisible = ref(false);
const addLoading = ref(false);
const handleDrawerVisible = (type, row) => {
  otherFiles.value = [];
  formRecord.value = {};
  fileTable.value = [
    {
      type: 'SIGN',
      typeName: '会议签到表',
      fileList: [],
      fileId: '',
      required: false,
    },
    {
      type: 'ACTION',
      typeName: '演练现场照片',
      fileList: [],
      fileId: '',
      required: true,
    },
    {
      type: 'REVIEW',
      typeName: '演练评估报告',
      fileList: [],
      fileId: '',
      required: true,
    },
  ];
  // personnelId.value = '';
  if (type != 'add') {
    formRecord.value.id = row.id ? row.id : '';
    getRecordInfo();
  } else {
    formRecord.value.organizer = userIdentity.value.orgName;
  }
  dictListFunc();
  textType.value = type ? type : '';
  getBscEmergencyPlanList();
  drawerVisible.value = true;
};
// 查询演练方式
const methodList = ref([]);
const dictListFunc = async () => {
  const res = await dictList({ dictCode: 'drill_method' });
  methodList.value = res.data.map((item) => ({ label: item.name, value: item.code }));
};
// 演练记录详情
const getRecordInfo = () => {
  bscEmergencyLogInfo({
    id: formRecord.value.id,
  }).then((res) => {
    addLoading.value = false;
    formRecord.value = res.data;
    formRecord.value.method = formRecord.value.method?.split(',') || [];
    fileTable.value = res.data.files
      .filter((item) => item.type !== 'OTHER')
      .map((item) => ({
        type: item.type,
        typeName: item.typeName,
        required: item.type !== 'SIGN' && item.type !== 'OTHER' ? true : false,
        fileList: item.file ? [...item.file] : [], // 包装为数组，符合 FileUpload 组件的 v-model 预期
      }));
    let variable = [];
    variable = res.data.files.filter((item) => item.type == 'OTHER' && item.file !== null && item.file !== undefined);
    otherFiles.value = variable.map((item) => item.file).flat();
  });
};

const formRecordRef = ref(null);
const formRecord = ref({});
const rulesRecord = ref({
  planId: [{ required: true, message: '请选择关联演练计划', trigger: 'blur' }],
  partUnit: [{ required: true, message: '请选择演练单位', trigger: 'blur' }],
  method: [{ required: true, message: '请选择演练方法', trigger: 'blur' }],
  organizer: [{ required: true, message: '请选择演练组织者', trigger: 'blur' }],
  content: [{ required: true, message: '请输入演练主要内容', trigger: 'blur' }],
  defect: [{ required: true, message: '请输入存在不足', trigger: 'blur' }],
  improve: [{ required: true, message: '请输入改进措施分析', trigger: 'blur' }],
  region: [{ required: true, message: '请选择关联演练计划', trigger: 'blur' }],
  time: [{ required: true, message: '请选择演练时间', trigger: 'blur' }],
});
// 演练计划
const planIdList = ref([]);
const getBscEmergencyPlanList = () => {
  getBscEmergencyPlan({
    orgId: userIdentity.value.orgId,
  }).then((res) => {
    planIdList.value = res.rows;
  });
};
const getChangePlan = (val) => {
  if (val) {
    const selectedItem = planIdList.value.find((item) => item.id == val);
    formRecord.value.method = selectedItem.method.split(',') || [];
  } else {
    formRecord.value.method = '';
  }
};
const fileTable = ref([
  {
    type: 'SIGN',
    typeName: '会议签到表',
    fileList: [],
    fileId: '',
  },
  {
    type: 'ACTION',
    typeName: '演练现场照片',
    fileList: [],
    fileId: '',
    required: true,
  },
  {
    type: 'REVIEW',
    typeName: '演练评估报告',
    fileList: [],
    fileId: '',
    required: true,
  },
]);
const otherFiles = ref([]);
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
const saveRecord = () => {
  formRecordRef.value?.validate(async (valid) => {
    if (valid) {
      if (!validateFile()) {
        return;
      }
      let fileTables = fileTable.value.map((item) => {
        return {
          type: item.type,
          typeName: item.typeName,
          fileId: item.fileList?.map((item) => item.id) || [],
        };
      });
      let otherFile = otherFiles.value.map((item) => {
        return {
          type: 'OTHER',
          typeName: item.fileName,
          fileId: item.id ? [item.id] : [],
        };
      });
      formRecord.value.files = [...fileTables, ...otherFile];
      addLoading.value = true;
      if (textType.value == 'add') {
        formRecord.value.orgId = userIdentity.value.orgId;
        formRecord.value.projectId = userIdentity.value.projectId;
        if (formRecord.value.method.length > 0) {
          formRecord.value.method = formRecord.value.method?.join(',') || '';
        }
        bscEmergencyLogAdd(formRecord.value)
          .then(() => {
            ElMessage.success('操作成功');
            addLoading.value = false;
            handleClose();
          })
          .catch(() => {
            formRecord.value.method = formRecord.value.method.split(',') || [];
            addLoading.value = false;
          });
      } else {
        // 判断formRecord.value.method是不是数组
        if (formRecord.value.method.length > 0) {
          formRecord.value.method = formRecord.value.method?.join(',') || '';
        }
        bscEmergencyLogEdit(formRecord.value)
          .then(() => {
            ElMessage.success('操作成功');
            addLoading.value = false;
            handleClose();
          })
          .finally(() => {
            formRecord.value.method = formRecord.value.method.split(',') || [];
            addLoading.value = false;
          });
      }
    }
  });
};
const handleBeforeClose = () => {
  drawerVisible.value = false;
  addLoading.value = false;
  // 刷新列表等关闭后需要执行的操作
  emit('obtainList');
};
const handleClose = () => {
  fileTable.value = [];
  otherFiles.value = [];
  formRecord.value = {};
  drawerVisible.value = false;
  // 刷新列表
  emit('obtainList');
};
defineExpose({
  handleDrawerVisible,
});
</script>

<style lang="scss" scoped>
// .upload-file {
//   // width: 100%;
//   display: flex;
//   flex-direction: row-reverse;
//   justify-self: flex-end;
// }
</style>
