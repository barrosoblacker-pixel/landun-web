<template>
  <div class="w-full h-full" v-loading="loading">
    <!-- 人员信息 -->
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
            <el-row :gutter="30" :class="{ 'textType--details': textType === 'details' }">
              <el-col :span="10">
                <el-form-item label="姓名" prop="fullName" class="party-member-item">
                  <el-input v-model="formInfo.fullName" placeholder="请输入" :disabled="editorDisable || textType == 'editor'" maxlength="50" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="性别" prop="sex" class="party-member-item">
                  <el-select v-model="formInfo.sex" placeholder="请选择" clearable :disabled="editorDisable || textType == 'editor'">
                    <el-option label="男" value="MAN" />
                    <el-option label="女" value="FEMALE" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="身份证号" prop="idNo" class="party-member-item">
                  <el-input v-model="formInfo.idNo" placeholder="请输入" :disabled="editorDisable || textType == 'editor'" maxlength="50" />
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
                <el-form-item label="健康状况" prop="healthStatus">
                  <el-input v-model="formInfo.healthStatus" placeholder="请输入" :disabled="editorDisable" maxlength="50" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="学历" prop="degree">
                  <el-select v-model="formInfo.degree" placeholder="请选择" clearable :disabled="editorDisable">
                    <el-option v-for="(item, index) in educationEnum" :label="item.label" :value="item.value" :key="index" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="紧急联系人" prop="contactPerson">
                  <el-input v-model="formInfo.contactPerson" placeholder="请输入" :disabled="editorDisable" maxlength="50" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="紧急联系人电话" prop="contactPersonPhone">
                  <el-input v-model="formInfo.contactPersonPhone" placeholder="请输入" :disabled="editorDisable" maxlength="50" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="进场日期" prop="inTime">
                  <el-date-picker
                    clearable
                    :disabled="editorDisable"
                    :disabled-date="inTimeDis"
                    v-model="formInfo.inTime"
                    style="width: 100%"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="年/月/日"></el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="20">
                <el-form-item label="家庭住址" prop="address">
                  <el-input v-model="formInfo.address" placeholder="请输入" :disabled="editorDisable" maxlength="50" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="身份证（人像面）">
                  <FileUpload
                    ref="uploadFront"
                    :customModule="'SDFZZP_SHOW'"
                    :disabled="editorDisable"
                    v-if="frontPictureList?.length == 0"
                    :org-id="orgId"
                    v-model="frontPictureList"
                    :project-id="projectId || ''"
                    :nameWidth="430"
                    :limit="1"
                    :file-type="['jpg', 'jpeg', 'png']">
                    <template #default>
                      <div class="idCardBox" :class="{ 'pos-relative': textType === 'details' }">
                        <div class="idCard" :class="{ 'pos-absolute': textType === 'details' }">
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
                  <div
                    v-if="frontPictureList?.length > 0"
                    class="frontPictureImg relative overflow-hidden w-[378px] h-[200px]"
                    :class="{ idCard: textType === 'details' }">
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
                    ref="uploadBack"
                    :customModule="'SDFZZP_SHOW'"
                    :disabled="editorDisable"
                    v-if="backPictureList?.length == 0"
                    v-model="backPictureList"
                    :org-id="orgId"
                    :project-id="projectId || ''"
                    :nameWidth="430"
                    :limit="1"
                    :file-type="['jpg', 'jpeg', 'png']">
                    <template #default>
                      <div class="idCardBox" :class="{ 'pos-relative': textType === 'details' }">
                        <div class="idCard" :class="{ 'pos-absolute': textType === 'details' }">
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
                  <div
                    v-if="backPictureList?.length > 0"
                    class="frontPictureImg relative overflow-hidden w-[378px] h-[200px]"
                    :class="{ idCard: textType === 'details' }">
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
        <el-col :span="2" v-if="textType != 'details'">
          <el-button v-if="editorDisable == false" type="primary" @click="submitForm">保存</el-button>
          <el-button v-else type="primary" @click="editorDisable = false">编辑</el-button>
        </el-col>
      </el-row>
      <!-- 预览 -->
      <el-image-viewer v-if="showPreview" :url-list="srcList" @close="showPreview = false" />
    </div>
  </div>
</template>

<script setup>
import { Delete, ZoomIn } from '@element-plus/icons-vue';
import { defile } from '@/utils/jsencrypt';
import dayjs from 'dayjs';
import normalAccording from '@/assets/svg/normal_u156.svg?component';
import normal from '@/assets/svg/normal_u153.svg?component';
import countries from '@/assets/svg/normal_u145.svg?component';
import { ref, watch, onMounted, inject } from 'vue';
import { educationEnum } from './PersonnelEnum';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import {
  orgPersonAdd,
  orgPersonDetail,
  orgPersonEdit,
  orgPersonIdCardDetail,
  orgPersonAddSynchronization,
} from '@/data/ManMachineManage/PersonnelManagementPage.js';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});

const uploadFront = ref(null);
const uploadBack = ref(null);

const textType = inject('textType'); //editor
const emit = defineEmits(['personnel-id']);
const loading = ref(false);
// const personnelId = computed(() => props.fatherPersonnelId);
const personnelId = ref('');
const editorDisable = ref(false);
const formInfo = ref({
  // fullName: '朱建宇', //姓名
  // sex: 'MAN', //性别(男女)MAN FEMALE
  // idNo: '412725199810267853', //身份证号码
  // nation: '汉', //民族
  // address: '撒大大的', //家庭住址
  // cellphone: '18538519935', //联系方式
  partyMember: false, //党员 是-true 否-fasle 默认否
  // contactPerson: '谢谢啊实打实', //紧急联系人
  // contactPersonPhone: '18538519935', //紧急联系人电话
});
const fileList = ref([]);
const frontPictureList = ref([]); //身份证人像面
const backPictureList = ref([]); //身份证国徽面
const deptFormRef = ref(null);
const rules = {
  fullName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  sex: [{ required: true, message: '请选择性别', trigger: 'blur' }],
  idNo: [
    {
      required: true,
      pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[Xx0-9]$/,
      // pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[Xx0-9]?$/,
      message: '请输入正确的身份证号',
      trigger: ['blur', 'change'],
    },
  ],
  nation: [{ required: true, message: '请输入民族', trigger: 'blur' }],
  // age: [{ required: true, message: '请输入年龄', trigger: 'blur' }],
  cellphone: [
    {
      required: true,
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      message: '请输入正确的手机号码',
      trigger: 'blur',
    },
  ],
  partyMember: [{ required: true, message: '请选择是否党员', trigger: 'blur' }],
  address: [{ required: true, message: '请输入家庭住址', trigger: 'blur' }],
  contactPerson: [{ required: true, message: '请输入紧急联系人', trigger: 'blur' }],
  contactPersonPhone: [
    {
      required: true,
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      message: '请输入正确的手机号码',
      trigger: 'blur',
    },
    {
      validator: (rule, value, callback) => {
        // 获取联系电话的值（formInfo是ref，需通过.value访问）
        const contactPhone = formInfo.value.cellphone;
        // 只有当两个字段都有值时，才校验是否一致
        if (contactPhone && value && contactPhone === value) {
          callback(new Error('紧急联系人电话不能与联系电话一致'));
        } else {
          callback(); // 校验通过
        }
      },
      trigger: 'blur', // 失去焦点时触发校验
    },
  ],
  inTime: [{ required: true, message: '请选择进场日期', trigger: 'blur' }],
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
// 检查身份证号并计算年龄
const checkIdNo = () => {
  const idNo = formInfo.value.idNo;
  if (idNo && idNo.length === 18) {
    const birthday = idNo.substr(6, 4) + '-' + idNo.substr(10, 2) + '-' + idNo.substr(12, 2);
    const age = calculateAge(birthday);
    formInfo.value.age = age;
    // 新增时 通过身份证号一键带入进场人员信息功能（基础、持证）
    if (!personnelId.value) {
      getPersonDetailByIdNo(idNo);
    }
  }
};
// 计算年龄
const calculateAge = (birthday) => {
  const birthDate = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};
// 人员登记 仅新增 输入身份证 查记录后 若有 自动带入
const getPersonDetailByIdNo = (idNo) => {
  orgPersonIdCardDetail(idNo).then((res) => {
    // console.log('idCardDetail idNo ===>', res);

    if (res.code == 200 && res?.data?.id) {
      ElMessageBox.confirm('检测到当前人员基础信息已被录入是否一键带入信息内容？', {
        confirmButtonText: '是',
        cancelButtonText: '否',
        type: 'warning',
      }).then(() => {
        // 点击 是 则进行同步
        formInfo.value = res.data;
        formInfo.value.inTime = dayjs(formInfo.value.inTime).format('YYYY-MM-DD');
        frontPictureList.value = res.data.frontPictures || [];
        backPictureList.value = res.data.backPictures || [];
        fileList.value = res.data.photoFiles || [];

        // 同步提交
        asyncSubmit();
      });
    }
  });
};
// 一键带入进场人员信息功能（基础、持证）
const asyncSubmit = () => {
  let params = {
    ...formInfo.value,
    projectId: projectId || '',
    orgId: orgId,
    createBy: null,
  };
  params.photoId = fileList.value.length > 0 ? fileList.value[0].id : '';
  params.frontPicture = frontPictureList.value.length > 0 ? frontPictureList.value[0].id : '';
  params.backPicture = backPictureList.value.length > 0 ? backPictureList.value[0].id : '';
  params.inTime = dayjs(formInfo.value.inTime).valueOf();

  loading.value = true;

  orgPersonAddSynchronization(params)
    .then((res) => {
      ElMessage.success(res.msg);
      personnelId.value = res.data;
      emit('personnel-id', personnelId.value);
      orgPersonDetailFunc();
    })
    .finally(() => {
      loading.value = false;
    });
};
// 保存
const submitForm = () => {
  if (!deptFormRef.value) return;
  deptFormRef.value.validate(async (valid) => {
    if (valid) {
      let params = {
        // projectId: projectId || '',
        // orgId: orgId,
        ...formInfo.value,
      };
      delete params.backPictures;
      delete params.frontPictures;
      delete params.photoFiles;
      params.photoId = fileList.value.length > 0 ? fileList.value[0].id : '';
      // params.partyMember = formInfo.value.partyMember == 1 ? true : false;
      params.frontPicture = frontPictureList.value.length > 0 ? frontPictureList.value[0].id : '';
      params.backPicture = backPictureList.value.length > 0 ? backPictureList.value[0].id : '';
      params.inTime = dayjs(formInfo.value.inTime).valueOf();
      loading.value = true;
      if (!personnelId.value) {
        orgPersonAdd(params)
          .then((res) => {
            ElMessage.success(res.msg);
            personnelId.value = res.data;
            emit('personnel-id', personnelId.value);
            orgPersonDetailFunc();
            // orgPersonDetail(personnelId.value).then((res) => {
            //   editorDisable.value = true;
            //   formInfo.value = {};
            //   formInfo.value = res.data;
            //   loading.value = false;
            // });
          })
          .finally(() => {
            loading.value = false;
          });
        // 表单验证通过，执行提交操作
      } else {
        // 编辑
        params.id = personnelId.value;
        orgPersonEdit(params).then((res) => {
          ElMessage.success(res.msg);
          loading.value = false;
          editorDisable.value = true;
          emit('personnel-id', personnelId.value);
          orgPersonDetailFunc();
        });
      }
    }
  });
};
// 使用watch监听formInfo.idNo的变化
watch(
  () => formInfo.value.idNo,
  (idNo) => {
    // 当身份证号变化时，检查并计算年龄
    if (idNo) {
      checkIdNo();
    } else {
      formInfo.value.age = '';
    }
    if (!formInfo.value.idNo) {
      formInfo.value.age = '';
    }
  }
);
//详情接口
const orgPersonDetailFunc = () => {
  orgPersonDetail(personnelId.value).then((res) => {
    // editorDisable.value = true;
    // formInfo.value = {};
    // formInfo.value = res.data;
    // loading.value = false;
    // formInfo.value.projectId = res.data.projectId || '';
    // formInfo.value.orgId = res.data.orgId;
    editorDisable.value = true;
    formInfo.value = res.data;
    formInfo.value.inTime = dayjs(formInfo.value.inTime).format('YYYY-MM-DD');
    frontPictureList.value = res.data.frontPictures || [];
    backPictureList.value = res.data.backPictures || [];
    fileList.value = res.data.photoFiles || [];
    loading.value = false;
  });
};
// 进场日期限制 默认当天之前 若为编辑状态 根据原数据的进场日期限制
const inTimeDis = (time) => {
  return new Date(formInfo.value.inTime || '').getTime() < time.getTime();
};
onMounted(() => {
  formInfo.value.inTime = dayjs(new Date()).format('YYYY-MM-DD');
  personnelId.value = props.fatherPersonnelId; //编辑传过来的人员id
  // const textType = inject('textType');
  // console.log(textType);
  // debugger;
  // nextTick(() => {

  // });
  // 有id就是走编辑
  if (personnelId.value) {
    loading.value = true;
    orgPersonDetailFunc();
  } else {
    formInfo.value.projectId = projectId || '';
    formInfo.value.orgId = orgId;
  }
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
}
.pos-relative {
  position: relative;
}
.idCardBox {
  margin-bottom: 16px;
  width: 100%;
  .idCard {
    /* 统一固定宽高，和上传后图片容器1:1完全匹配 */
    width: 378px;
    height: 200px;
    padding: 24px 20px;
    border-radius: 17px;
    background-image: linear-gradient(90deg, #f2f9ff 0%, #faf8ff 52.858172087278696%, #f2f9ff 99.73240016467679%);
    box-sizing: border-box;
    position: relative;

    /* 相机图标居中优化，位置对齐设计图 */
    .camera {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 66px;
      height: 66px;
      padding: 2px;
      border: 1px solid #3c8aff;
      background-color: rgba(60, 138, 255, 0.3);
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
        align-items: flex-start;
        justify-content: flex-end;
        image {
          width: 79px;
          height: 90px;
        }
      }
    }

    &_bottom {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 8px;
    }
  }

  /* 【核心修复】删除原来破坏性的left:-70px绝对偏移！详情态也不偏移 */
  .pos-absolute {
    position: static !important;
    left: auto !important;
  }
}

/* details 状态 */
.idCardBox--details {
  position: relative;
}

/* 上传图片后预览容器 尺寸和空白卡片完全统一，对齐样式 */
.frontPictureImg {
  position: relative;
  overflow: hidden;
  width: 378px !important;
  height: 200px !important;
  border-radius: 17px;
  /* hover遮罩优化，和设计图半透明悬浮效果统一 */
  &:hover {
    .el-image {
      filter: brightness(0.8);
    }
    div {
      opacity: 1;
    }
  }
}

/* 顶部个人证件照片上传框尺寸优化 */
:deep(.uploadFileUploader) {
  width: 110px !important;
  height: 146px !important;
}

// 详情页模式下的 FileUpload 样式
.textType--details :deep(.uploadFileUploader) {
  width: 378px !important;
  height: 200px !important;
  background: none !important;
  border: none !important;
}
:deep(.el-upload-list.el-upload-list--picture-card) {
  width: 110px !important;
  height: 146px !important;
}

/* 表单栅格底部身份证区域 左右卡片间距统一 */
:deep(.el-row) {
  & > .el-col:nth-child(n + 11) {
    margin-top: 24px;
  }
}
</style>
