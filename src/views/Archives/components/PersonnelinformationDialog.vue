<template>
  <DrawerDialog v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8" class="">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
      </div>
    </template>
    <div class="w-full h-full" v-loading="loading">
      <div class="h-[260px] bg-[#1874D5] pt-[20px] peopleInfo_box">
        <el-row>
          <el-col :span="6" class="flex items-center justify-center flex-col h-[260px]">
            <FileUpload
              :disabled="editorDisable"
              v-if="fileList?.length == 0"
              upload-type="picture"
              v-model="fileList"
              :org-id="orgId"
              :project-id="projectId || ''"
              :nameWidth="430"
              :limit="1"
              :file-type="['jpg', 'jpeg', 'png']">
            </FileUpload>
            <div v-if="fileList?.length > 0" class="uploadFileUploader frontPictureImg relative overflow-hidden w-[110px] h-[146px]">
              <el-image style="width: 100%; height: 100%" :src="defile(fileList[0]?.filePath)"></el-image>
              <div
                class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                <span class="text-white font-bold text-lg">
                  <el-icon @click="previewFunc('certificate')" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                  <el-icon v-if="!editorDisable" @click="deleteImgFunc('certificate')" class="cursor-pointer"><Delete /></el-icon>
                </span>
              </div>
            </div>
            <div class="pt-2 text-[#ffffff] flex items-center justify-center flex-col text-[14px]">
              <p>证件照片</p>
              <p>上传</p>
            </div>
          </el-col>
          <el-col :span="16" class="w-full">
            <el-form ref="deptFormRef" :model="formInfo" :rules="rules" label-position="top" class="w-full">
              <el-row :gutter="30">
                <el-col :span="10">
                  <el-form-item label="姓名" prop="fullName" class="party-member-item">
                    <el-input v-model="formInfo.fullName" placeholder="请输入" :disabled="editorDisable" />
                  </el-form-item>
                </el-col>
                <el-col :span="10">
                  <el-form-item label="性别" prop="sex" class="party-member-item">
                    <el-select v-model="formInfo.sex" placeholder="请选择" clearable :disabled="editorDisable">
                      <el-option label="男" value="MAN" />
                      <el-option label="女" value="FEMALE" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="10">
                  <el-form-item label="身份证号" prop="idNo" class="party-member-item">
                    <el-input v-model="formInfo.idNo" placeholder="请输入" :disabled="editorDisable" maxlength="50" />
                  </el-form-item>
                </el-col>
                <el-col :span="10">
                  <el-form-item label="民族" prop="nation" class="party-member-item">
                    <el-input v-model="formInfo.nation" placeholder="请输入" :disabled="editorDisable" maxlength="50" />
                  </el-form-item>
                </el-col>
                <el-col :span="10">
                  <el-form-item label="年龄" prop="age" class="party-member-item">
                    <el-input v-model="formInfo.age" placeholder="请输入" disabled maxlength="50" />
                  </el-form-item>
                </el-col>
                <el-col :span="10">
                  <el-form-item label="联系电话" prop="cellphone" class="party-member-item">
                    <el-input v-model="formInfo.cellphone" placeholder="请输入" :disabled="editorDisable" maxlength="50" />
                  </el-form-item>
                </el-col>
                <el-col :span="10" class="mt-4">
                  <el-form-item label="是否党员" prop="partyMember">
                    <el-select v-model="formInfo.partyMember" placeholder="请选择" clearable :disabled="editorDisable">
                      <el-option label="是" :value="true" />
                      <el-option label="否" :value="false" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="10" class="mt-4">
                  <el-form-item label="学历" prop="degree">
                    <el-select v-model="formInfo.degree" placeholder="请选择" clearable :disabled="editorDisable">
                      <el-option v-for="(item, index) in educationEnum" :label="item.label" :value="item.value" :key="index" />
                    </el-select>
                  </el-form-item>
                </el-col>

                <el-col :span="10">
                  <el-form-item label="身份证（人像面）">
                    <FileUpload
                      :disabled="editorDisable"
                      v-if="frontPictureList?.length == 0"
                      :org-id="orgId"
                      v-model="frontPictureList"
                      :project-id="projectId || ''"
                      :nameWidth="430"
                      :limit="1"
                      :file-type="['jpg', 'jpeg', 'png']">
                      <template #default>
                        <div class="idCardBox">
                          <div class="idCard">
                            <div class="camera">
                              <normalAccording />
                            </div>
                            <div class="idCard_top" style="height: 85%">
                              <div class="left">
                                <div class="skeleton" style="width: 100px"></div>
                                <div class="skeleton" style="width: 140px"></div>
                                <div class="skeleton" style="width: 160px"></div>
                              </div>
                              <div class="right">
                                <normal />
                              </div>
                            </div>
                            <div class="idCard_bottom">
                              <div v class="skeleton" style="width: 346px"></div>
                            </div>
                          </div>
                        </div>
                      </template>
                    </FileUpload>
                    <div v-if="frontPictureList?.length > 0" class="frontPictureImg relative overflow-hidden w-[378px] h-[200px]">
                      <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(frontPictureList[0]?.filePath)"></el-image>
                      <div
                        class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                        <span class="text-white font-bold text-lg">
                          <el-icon @click="previewFunc('frontPictureList')" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                          <el-icon v-if="!editorDisable" @click="deleteImgFunc('frontPictureList')" class="cursor-pointer"><Delete /></el-icon>
                        </span>
                      </div>
                    </div>
                  </el-form-item>
                </el-col>
                <el-col :span="10">
                  <el-form-item label="身份证（国徽面）">
                    <FileUpload
                      :disabled="editorDisable"
                      v-if="backPictureList?.length == 0"
                      v-model="backPictureList"
                      :org-id="orgId"
                      :project-id="projectId || ''"
                      :nameWidth="430"
                      :limit="1"
                      :file-type="['jpg', 'jpeg', 'png']">
                      <template #default>
                        <div class="idCardBox">
                          <div class="idCard">
                            <div class="camera">
                              <normalAccording />
                            </div>
                            <div class="idCard_top" style="height: 75%">
                              <div class="right">
                                <countries />
                              </div>
                              <div class="left" style="gap: 30px; margin-top: 20px; align-items: end">
                                <div class="skeleton" style="width: 140px"></div>
                                <div class="skeleton" style="width: 140px"></div>
                              </div>
                            </div>
                            <div class="idCard_bottom">
                              <div class="skeleton" style="width: 100%"></div>
                              <div class="skeleton" style="width: 346px"></div>
                            </div>
                          </div>
                        </div>
                      </template>
                    </FileUpload>
                    <div v-if="backPictureList?.length > 0" class="frontPictureImg relative overflow-hidden w-[378px] h-[200px]">
                      <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(backPictureList[0]?.filePath)"></el-image>
                      <div
                        class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                        <span class="text-white font-bold text-lg">
                          <el-icon @click="previewFunc('backPictureList')" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                          <el-icon v-if="!editorDisable" @click="deleteImgFunc('backPictureList')" class="cursor-pointer"><Delete /></el-icon>
                        </span>
                      </div>
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </el-col>
          <el-col :span="2">
            <el-button v-if="editorDisable == false" type="primary" @click="submitForm">保存</el-button>
            <!-- <el-button v-else type="primary" @click="editorDisable = false">编辑</el-button> -->
          </el-col>
        </el-row>
        <!-- 预览 -->
        <el-image-viewer v-if="showPreview" :url-list="srcList" @close="showPreview = false" />
      </div>
    </div>
  </DrawerDialog>
</template>

<script setup>
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import normalAccording from '@/assets/svg/normal_u156.svg?component';
import { educationEnum } from '@/views/SystemByCenter/ManMachineManage/component/PersonnelEnum';
import normal from '@/assets/svg/normal_u153.svg?component';
import countries from '@/assets/svg/normal_u145.svg?component';
import { Delete, ZoomIn } from '@element-plus/icons-vue';
import { ref } from 'vue';
import { personInventoryDetails, personInventoryUpdate } from '@/data/Archives/index';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { defile } from '@/utils/jsencrypt';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const emit = defineEmits(['obtainList']);
const editorDisable = ref(false);
const drawerVisible = ref(false);
const personnelId = ref(''); //人员ID
const headTextType = ref('');
const loading = ref(false);
const fileList = ref([]);
const deptFormRef = ref(null);
const rules = {
  fullName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  sex: [{ required: true, message: '请选择性别', trigger: 'blur' }],
  idNo: [
    {
      required: true,
      pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[Xx0-9]?$/,
      message: '请输入正确的身份证号',
      trigger: 'blur',
    },
  ],
  nation: [{ required: true, message: '请输入民族', trigger: 'blur' }],
  age: [{ required: true, message: '请输入年龄', trigger: 'blur' }],
  cellphone: [
    {
      required: true,
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      message: '请输入正确的手机号码',
      trigger: 'blur',
    },
  ],
  partyMember: [{ required: true, message: '请选择是否党员', trigger: 'blur' }],
};

const frontPictureList = ref([]); //身份证人像面
const backPictureList = ref([]); //身份证国徽面
const formInfo = ref({});
const handleDrawerVisible = (id, type) => {
  personnelId.value = id;
  headTextType.value = type;
  if (type == 'edit') {
    editorDisable.value = false;
  } else {
    editorDisable.value = true;
  }
  drawerVisible.value = true;
  loading.value = true;
  personInventoryDetailsFunc();
};
const personInventoryDetailsFunc = () => {
  personInventoryDetails({ id: personnelId.value }).then((res) => {
    loading.value = false;
    formInfo.value = res.data;
    fileList.value = res.data.photoFiles || [];
    frontPictureList.value = res.data.frontPictures || [];
    backPictureList.value = res.data.backPictures || [];
  });
};

const showPreview = ref(false);
const srcList = ref([]);
const previewFunc = (type) => {
  if (type === 'frontPictureList') {
    showPreview.value = true;
    srcList.value = frontPictureList.value.map((item) => {
      return defile(item.filePath);
    });
  } else if (type == 'certificate') {
    showPreview.value = true;
    srcList.value = fileList.value.map((item) => {
      return defile(item.filePath);
    });
  } else {
    showPreview.value = true;
    srcList.value = backPictureList.value.map((item) => {
      return defile(item.filePath);
    });
  }
};
const deleteImgFunc = (type) => {
  if (type === 'frontPictureList') {
    frontPictureList.value = [];
  } else if (type == 'certificate') {
    fileList.value = [];
  } else {
    backPictureList.value = [];
  }
};
const handleClose = () => {
  drawerVisible.value = false;
  emit('obtainList');
};
// 保存
const submitForm = () => {
  if (!deptFormRef.value) return;
  deptFormRef.value.validate(async (valid) => {
    if (valid) {
      let params = {
        ...formInfo.value,
      };
      params.photoId = fileList.value.length > 0 ? fileList.value[0].id : '';
      params.frontPicture = frontPictureList.value.length > 0 ? frontPictureList.value[0].id : '';
      params.backPicture = backPictureList.value.length > 0 ? backPictureList.value[0].id : '';
      loading.value = true;
      personInventoryUpdate(params).then((res) => {
        ElMessage.success(res.msg);
        loading.value = false;
        editorDisable.value = false;
        personInventoryDetailsFunc();
      });
    } else {
      // 表单验证失败，显示错误信息
      console.log('表单验证失败，显示错误信息');
    }
  });
};
defineExpose({
  handleDrawerVisible,
});
</script>

<style lang="scss" scoped>
.party-member-item:deep(.el-form-item__label) {
  color: #ffffff;
}
.peopleInfo_box {
  background-image: url('@/assets/images/peopleBackground.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-color: #0d7de3;
  // padding: 20px;
  // color: #fff
}
.idCardBox {
  // display: flex;
  // flex-direction: column;
  // gap: 10px;
  margin-bottom: 10px;
  .idCard {
    height: 200px;
    padding: 30px 16px;
    border-radius: 17px;
    background-image: linear-gradient(90deg, #f2f9ff 0%, #faf8ff 52.858172087278696%, #f2f9ff 99.73240016467679%);
    // background-image: url(../../static/images/peopleManage/card_front.png);
    box-sizing: border-box;
    position: relative;
    .camera {
      position: absolute;
      left: 42%;
      top: 30%;
      width: 66px;
      height: 66px;
      padding: 2px 2px 2px 2px;
      border: 1px solid #3c8aff;
      background-color: rgba(60, 138, 255, 0.3);
      box-sizing: border-box;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      image {
        width: 25px;
        height: 23px;
      }
    }
    .skeleton {
      background-color: #e8eff6;
      height: 15px;
      width: 100px;
      border-radius: 10px;
    }
    &_top {
      display: flex;
      justify-content: space-between;
      height: 85%;
      .left {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .right {
        display: flex;
        image {
          width: 79px;
          height: 90px;
        }
      }
    }
    &_bottom {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
  }
}
.frontPictureImg :hover {
  background-color: #000000;
}
:deep(.uploadFileUploader) {
  width: 120px !important;
  // height: 158px !important;
}
:deep(.el-upload-list.el-upload-list--picture-card) {
  width: 120px !important;
  // height: 158px !important;
}
</style>
