<template>
  <div>
    <DrawerDialog v-if="drawerVisible" v-model="drawerVisible" :with-header="false" size="90%" :before-close="handleClose">
      <div v-loading="loading">
        <div>
          <div class="cursor-pointer flex items-center" @click="handleClose">
            <el-icon size="20" color="#3F97F8">
              <workInfoBack />
            </el-icon>
            <span style="margin-left: 15px; color: #3f97f8">返回</span>
          </div>
        </div>
        <div class="drawer-container">
          <el-form ref="formRef" :model="formData" :rules="rules" label-position="top">
            <!-- <h2 class="section-title">问题信息登记</h2> -->
            <div class="form-section">
              <el-form-item label="检查名称" prop="notificationName">
                <el-input clearable :maxlength="50" v-model="formData.notificationName" placeholder="例：关于组织节前重大事故隐患专项检查通知" />
              </el-form-item>
              <el-form-item label="检查类型" prop="checkType">
                <!-- 下拉多选 -->
                <el-select multiple clearable v-model="formData.checkType" placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in checkSafetyTypeOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
                </el-select>
              </el-form-item>
              <!-- <el-form-item label="检查名称" prop="checkName">
                <el-input clearable :maxlength="50" v-model="formData.checkName" placeholder="例：重大事故隐患专项检查" />
              </el-form-item> -->
            </div>

            <!-- <el-form-item label="检查类型" prop="checkType">
              <el-radio-group v-model="formData.checkType">
                <el-radio v-for="item in checkSafetyTypeOptions" :key="item.value" :value="item.value">{{ item.label }}</el-radio>
              </el-radio-group>
            </el-form-item> -->

            <div class="form-section">
              <el-form-item label="检查日期" prop="checkDate">
                <el-date-picker
                  clearable
                  v-model="formData.checkDate"
                  type="daterange"
                  startPlaceholder="开始时间"
                  endPlaceholder="结束时间"
                  format="YYYY/MM/DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%" />
              </el-form-item>
              <el-form-item label="检查标段" prop="checkOrgIds">
                <el-select multiple clearable v-model="formData.checkOrgIds" placeholder="请选择" style="width: 100%">
                  <el-option v-for="item in orgOptionsList" :key="item.id" :label="item.name" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <el-form-item prop="inspectors" label="检查人员">
              <template #label>
                <span class="mr-2 check-personnel">检查人员</span>
                <el-button @click="openSelectMeetingUser()" type="primary" plain size="small" :icon="Plus" circle> </el-button>
              </template>
              <div class="bg-[#F6F6F6] p-2 w-100% rd-[10px]" v-if="checkPersonnel.length > 0">
                <div v-for="(item, index) in checkPersonnel" :key="index">
                  <div>{{ item.orgCode }}: {{ item.name.join('、') }}</div>
                </div>
              </div>
            </el-form-item>
            <el-form-item>
              <template #label>
                <span>其他检查人员</span>
                <span class="text-[11px] ml-2">外部检查人员比如邀请的行业专家等…</span>
              </template>
              <el-input maxlength="10000" show-word-limit v-model="formData.otherPersonnel" placeholder="请输入" clearable />
            </el-form-item>
            <el-form-item label="检查内容" prop="checkContent">
              <el-input
                v-model="formData.checkContent"
                type="textarea"
                maxlength="10000"
                show-word-limit
                :autosize="{ minRows: 3 }"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item label="检查依据" prop="checkBasis">
              <el-input
                v-model="formData.checkBasis"
                type="textarea"
                maxlength="10000"
                show-word-limit
                :autosize="{ minRows: 3 }"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item label="检查重点" prop="checkKeyPoints">
              <el-input
                v-model="formData.checkKeyPoints"
                type="textarea"
                maxlength="10000"
                show-word-limit
                :autosize="{ minRows: 3 }"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item label="检查要求" prop="checkRequirements">
              <el-input
                v-model="formData.checkRequirements"
                type="textarea"
                maxlength="10000"
                show-word-limit
                :autosize="{ minRows: 3 }"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item prop="files">
              <FileUpload
                class="w-full"
                :customModule="''"
                :labelRequired="false"
                :limit="10"
                :showLabel="true"
                :formLabel="'附件'"
                :show-tips="true"
                :file-type="['pdf']"
                v-model="formData.files"
                :showDownload="false"
                :org-id="orgId"
                :project-id="projectId || ''">
                <template #default>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div class="flex item-center">
                      <div style="color: #1892ff">点击上传文件</div>
                    </div>
                  </div>
                </template>
              </FileUpload>
            </el-form-item>
            <div class="drawer-footer">
              <el-button @click="handleClose">取消</el-button>
              <el-button type="primary" @click="submitForm()">保存</el-button>
            </div>
          </el-form>
        </div>
      </div>
    </DrawerDialog>
    <PersonnelSelection
      ref="PersonnelSelectionRef"
      :model="'all'"
      :showSearchGroup="false"
      :projectId="projectId || ''"
      @confirm="
        (data) => {
          personnelConfirm(data, 'manger');
        }
      " />
  </div>
</template>

<script setup>
import PersonnelSelection from '@/components/biz/PersonnelSelection/PersonnelSelection.vue';
import { ref, reactive, watch } from 'vue';
import { ElMessage } from 'element-plus';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { Plus, UploadFilled } from '@element-plus/icons-vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { getSectionByProjectService } from '@/data/personnelSelection.js';
import { getSysPostList } from '@/data/ProcessManagement/ProcessManagementApi';
import { checkNoticeAdd, checkNoticeEdit, checkNoticeDetails } from '@/data/safetyCheck/index';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { IdentityTypeEnum } from '@/enums/global';
import { checkSafetyTypeOptions } from '../../constants.js';

const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId: userProjectId, type: userType } = userIdentity.value;
const projectId = ref(userProjectId || ''); // 行业专家 projectId会为空
const drawerVisible = ref(false);
const formRef = ref(null);
const model = ref('add');
const title = ref('新增问题');
const formData = reactive({
  id: null,
  projectId: '',
  orgId: '',
  notificationName: '', // 检查名称 - 原 通知名称
  checkName: '', // 检查名称
  checkType: [], // 检查类型
  checkDate: [], // 检查日期
  checkStartDate: '', // 检查开始日期
  checkEndDate: '', // 检查结束日期
  checkOrgIds: [], // 检查标段ids
  inspectors: [], // 检查人员 {postId: '', postName: ''}
  otherPersonnel: '', // 其他人员
  checkContent: '', // 检查内容
  checkBasis: '', // 检查依据
  checkKeyPoints: '', // 检查重点
  checkRequirements: '', // 检查要求
  files: [], // 附件
  attachmentId: [], // 附件id
});

// 检查人员相关数据
// const selectedInspectors = ref([]);
// const selectedInspectorIds = ref([]);
// const showInspectorDialog = ref(false);
const inspectorType = ref('none'); // 检查人员类型：none, other

const validateInspector = (rule, value, callback) => {
  let valid = true;
  let message = '';
  if (inspectorsList.value.length === 0) {
    valid = false;
    message = '请选择检查人员';
  }
  console.log('validateInspector inspectorsList ===>', inspectorsList.value);
  // if (inspectorType.value === 'other' && otherPersonnel.value === '') {
  //   valid = false;
  //   message = '请输入其他人员';
  // }
  if (!valid) {
    callback(new Error(message));
  } else {
    callback();
  }
};
const rules = reactive({
  notificationName: [{ required: true, message: '检查名称不能为空', trigger: 'blur' }],
  // checkName: [{ required: true, message: '检查名称不能为空', trigger: 'blur' }],
  checkType: [{ required: true, message: '请选择检查类型', trigger: 'change' }],
  checkDate: [{ required: true, message: '请选择检查日期', trigger: 'change' }],
  checkOrgIds: [{ required: true, message: '请选择检查标段', trigger: 'change' }],
  inspectors: [{ validator: validateInspector, trigger: 'change' }],
  checkContent: [{ required: true, message: '检查内容不能为空', trigger: 'blur' }],
  checkBasis: [{ required: true, message: '检查依据不能为空', trigger: 'blur' }],
  checkRequirements: [{ required: true, message: '检查要求不能为空', trigger: 'blur' }],
});

// 获取 项目下标段-list
const orgOptionsList = ref([]);
const getOrgOptionsList = async () => {
  try {
    const res = await getSectionByProjectService({ projectId: projectId.value });
    // console.log('getOrgOptionsList res ===>', res)
    if (res.code === 200) {
      const isJS = userType === IdentityTypeEnum.CONSTRUCTION; // 参建三方--建设
      const isJL = userType === IdentityTypeEnum.SUPERVISOR_UNIT; // 参建三方--监理
      const isSG = userType === IdentityTypeEnum.CONSTRUCTION_COMPANY; // 参建三方--施工

      const resData = res.data || [];
      if (isJS) {
        // 建设，当前项目下所有标段；
        orgOptionsList.value = resData.map((item) => {
          return {
            id: item.orgId,
            name: item.orgCode,
          };
        });
      } else if (isJL) {
        // 监理，本标段+监管的施工标段;-relateOrg
        const orgOptionsItem = resData.filter((item) => item.orgId === orgId)[0];
        orgOptionsList.value = [orgOptionsItem, ...orgOptionsItem.relateOrg].map((item) => {
          return {
            id: item.orgId,
            name: item.orgCode,
          };
        });
      } else if (isSG) {
        // 施工，默认自己；
        orgOptionsList.value = resData
          .filter((item) => item.orgId === orgId)
          .map((item) => {
            return {
              id: item.orgId,
              name: item.orgCode,
            };
          });
        formData.checkOrgIds = [orgId];
        // console.log('getOrgOptionsList formData.checkOrgIds ===>', formData.checkOrgIds)
      }
    }
  } catch (error) {
    console.log(error, '获取项目下标段-list失败');
  }
};

// 岗位枚举
const postList = ref([]);
const getPostList = async () => {
  try {
    const res = await getSysPostList({ orgId: orgId });
    if (res.code === 200) {
      postList.value = res.data || [];
    }
  } catch (error) {
    console.log(error, '获取岗位枚举失败');
  }
};
// 回现检查人员数据
const selectedUserData = ref([]);
// const WorkerSelectionRef = ref(null);
// 选择参会人员
const PersonnelSelectionRef = ref(null);
function openSelectMeetingUser() {
  PersonnelSelectionRef.value?.open(selectedUserData.value || []);
}
// 处理选人组件的确认事件
const checkPersonnel = ref([]);
const inspectorsList = ref([]);
const personnelConfirm = (data, type) => {
  if (type == 'manger') {
    //管理人员
    selectedUserData.value = JSON.parse(JSON.stringify(data.rawData));
    // formInfo.value.peopleName = data.displayText;
  }

  // 人员合并
  let resArr = [...selectedUserData.value];
  // 检查人员参数构建
  inspectorsList.value = resArr.map((item) => {
    // 标段信息-工人取当前身份的
    let orgInfo = item.isUser
      ? { orgId: item.orgId, projectId: item.projectId }
      : { orgId: userIdentity.value.orgId, projectId: userIdentity.value.projectId };
    return { orgCode: item.orgCode, id: item.id, fullName: item.name, isUser: item.isUser, confereeId: item.id, ...orgInfo };
  });

  renderingFunc(inspectorsList.value);
};
// 渲染检查人员dom的方法
const renderingFunc = (dataPeople) => {
  let groupedObj = dataPeople.reduce((acc, item) => {
    const { orgCode, fullName: name } = item;
    if (!acc[orgCode]) {
      acc[orgCode] = [];
    }
    acc[orgCode].push(name);
    return acc;
  }, {});
  // 渲染检查人员
  checkPersonnel.value = Object.entries(groupedObj).map(([orgCode, name]) => {
    return { orgCode, name };
  });
};

// 监听选中的人员ID变化，同步到selectedInspectors
// watch(selectedInspectorIds, (newIds) => {
//   const selectedPosts = postList.value.filter((post) => newIds.includes(post.id));
//   selectedInspectors.value = selectedPosts;
//   formData.inspectors = selectedPosts.map((item) => ({ postId: item.id, postName: item.postName }));
// });

const getCheckNoticeDetail = async (id) => {
  loading.value = true;
  try {
    const res = await checkNoticeDetails(id);
    if (res.code === 200) {
      Object.assign(formData, {
        ...res.data,
      });
      formData.checkDate = [res.data.checkStartDate, res.data.checkEndDate];
      formData.checkOrgIds = res.data.checkOrgs.map((item) => item.id);

      // 检查人员显示
      inspectorsList.value = res.data.inspectors;
      renderingFunc(inspectorsList.value);

      let manger = res.data.inspectors.filter((i) => i.isUser);
      selectedUserData.value = manger.map((item) => {
        return { ...item, name: item.fullName, id: item.confereeId };
      });

      if (res.data.sysFiles) {
        formData.files = res.data.sysFiles.map((item) => {
          return {
            id: item.id,
            filePath: item.filePath,
            fileUrl: item.fileUrl,
            fileName: item.fileName,
          };
        });
      }

      delete formData.sysFiles;
      delete formData.updateBy;
      delete formData.updateTime;
    }
  } catch (error) {
    console.log(error, '获取检查通知详情失败');
  } finally {
    loading.value = false;
  }
};
const open = async (type, row) => {
  resetForm();
  model.value = type;
  title.value = type === 'add' ? '新增问题' : '编辑问题';
  drawerVisible.value = true;

  await getPostList();
  await getOrgOptionsList();
  if (type === 'edit') {
    await getCheckNoticeDetail(row.id);
  }
};
const loading = ref(false);
const emits = defineEmits(['saveSuccess']);
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        const params = { ...formData };
        params.projectId = projectId.value;
        params.orgId = orgId;
        params.checkStartDate = new Date(params.checkDate[0]).getTime();
        params.checkEndDate = new Date(params.checkDate[1]).getTime();
        params.attachmentId = params.files.map((item) => item.id);
        // 检查人员
        params.inspectors = inspectorsList.value;
        // if (inspectorType.value === 'other') {
        //   params.inspectors = [...params.inspectors, { postId: '', postName: otherPersonnel.value }];
        // }
        delete params.files;
        delete params.checkDate;
        const res = model.value === 'add' ? await checkNoticeAdd(params) : await checkNoticeEdit(params);
        if (res.code === 200) {
          ElMessage.success('保存成功');
          // 保存 直接关闭抽屉
          drawerVisible.value = false;
          selectedUserData.value = [];
          emits('saveSuccess');
        }
      } catch (error) {
        console.log(error, '保存错误');
      } finally {
        loading.value = false;
      }
    }
  });
};
const handleClose = () => {
  drawerVisible.value = false;
  selectedUserData.value = [];
  resetForm();
};
// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    id: null,
    notificationName: '',
    checkName: '',
    checkType: [],
    checkDate: [],
    checkStartDate: '',
    checkEndDate: '',
    checkOrgIds: [],
    inspectors: [],
    checkContent: '',
    checkBasis: '',
    checkKeyPoints: '',
    checkRequirements: '',
    files: [],
    attachmentId: [],
    otherPersonnel: '',
  });
  // selectedInspectors.value = [];
  inspectorType.value = 'none';

  checkPersonnel.value = [];
};
defineExpose({
  open,
});
watch(
  () => formData,
  (newValue) => {
    for (const key in newValue) {
      if (newValue[key] === null || newValue[key] === undefined) {
        formData[key] = '';
      }
    }
  },
  { deep: true, immediate: true }
);
</script>

<style scoped>
.drawer-container {
  padding: 0 200px;
  height: calc(100vh - 120px);
  overflow-y: auto;
}

.form-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  position: relative;
}

.drawer-footer {
  margin-top: 30px;
  text-align: center;
}

.el-form-item {
  margin-bottom: 20px;
}
:deep(.el-upload) {
  width: 100%;
}

/* 检查人员选择样式 */
.inspector-label-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.inspector-selection {
  width: 100%;
  background-color: #fafbfb;
  padding: 12px;
  border-radius: 6px;
}

.selected-inspectors {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.inspector-tag {
  margin: 0;
}

.inspector-options {
  margin-top: 12px;
}

.other-personnel-input {
  margin-top: 12px;
}

/* 检查人员内联弹窗样式 */
.inspector-label-container {
  position: relative;
}

.inspector-inline-popup {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 1000;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 300px;
  max-width: 400px;
  margin-top: 4px;
}

.inspector-popup-content {
  padding: 12px;
}

.inspector-list {
  max-height: 400px;
  overflow-y: auto;
}

.inspector-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.inspector-item {
  padding: 6px 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background-color: #fafafa;
  transition: all 0.2s;
}

.inspector-item:hover {
  background-color: #f0f9ff;
  border-color: #3f97f8;
}

.inspector-checkbox {
  width: 100%;
}

.inspector-checkbox :deep(.el-checkbox__label) {
  font-size: 13px;
  color: #303133;
}
/* 检查人员必填星号 */
.check-personnel::before {
  content: '*';
  color: #ff4d4f;
  margin-right: 2px;
}
</style>
