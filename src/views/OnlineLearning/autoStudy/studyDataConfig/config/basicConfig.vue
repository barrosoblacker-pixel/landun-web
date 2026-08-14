<template>
  <div>
    <el-form ref="formRef" :model="formInfo" label-position="top" :rules="rules" label-width="100px" style="margin: 0 50px">
      <el-row :gutter="40">
        <el-col :span="12">
          <el-form-item label="本课程是否公开发布（公开发布至资料中心，仅公开学习资料和题库）" prop="publicFlag">
            <el-select :disabled="dataStatus == 'PUBLISHED'" v-model="formInfo.publicFlag" placeholder="请选择" clearable>
              <el-option v-for="item in COURSE_STATUS" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="学时设置" prop="classHour">
            <el-input-number
              :disabled="dataStatus == 'PUBLISHED'"
              align="left"
              style="width: 100%"
              :controls="false"
              :precision="2"
              placeholder="请输入"
              v-model="formInfo.classHour"
              :min="1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <!-- 不开启测试则无第三步 -->
          <el-form-item label="测试设置" prop="testFlag">
            <el-select :disabled="dataStatus == 'PUBLISHED'" v-model="formInfo.testFlag" placeholder="请选择" clearable>
              <el-option v-for="item in COURSE__TEST" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="formInfo.testFlag == 1">
          <el-form-item label="测试合格标准" prop="qualificationStandard">
            <el-input-number
              :disabled="dataStatus == 'PUBLISHED'"
              align="left"
              style="width: 100%"
              :controls="false"
              :precision="2"
              placeholder="测试达到指定分值后方可得到学时"
              v-model="formInfo.qualificationStandard"
              :min="1" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="封面" style="width: 100%" prop="coverImgList">
            <template #label
              >封面<span style="color: #999999; font-size: 13px; font-weight: 400"> 支持上传.jpg.jpeg.png文件格式,建议上传400*300</span>
            </template>
            <!-- 封面 -->
            <div class="flex w-full gap-x-[6px]">
              <el-form-item prop="coverImgList" class="mb-4">
                <div class="flex document_upload">
                  <FileUpload
                    :disabled="dataStatus == 'PUBLISHED'"
                    :showDel="dataStatus != 'PUBLISHED'"
                    v-model="formInfo.coverImgList"
                    :nameWidth="430"
                    :limit="1"
                    :file-type="['jpg', 'jpeg', 'png']">
                    <template #default>
                      <div class="w-[280px] bg-[#F4F4F4] h-[210px] p-4 rounded-[10px] flex flex-col justify-center">
                        <div class="flex flex-col items-center">
                          <SvgIcon :icon="'DocumentUpload'" :size="30" />
                        </div>
                      </div>
                    </template>
                  </FileUpload>
                </div>
              </el-form-item>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="课程描述" prop="description">
            <el-input
              :disabled="dataStatus == 'PUBLISHED'"
              :autosize="{ minRows: 10, maxRows: 20 }"
              maxlength="10000"
              type="textarea"
              show-word-limit
              v-model="formInfo.description"
              placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>
<script setup>
import SvgIcon from '@/components/base/SvgIcon.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { ref, onMounted } from 'vue';
import { COURSE_STATUS, COURSE__TEST } from '../../constants';
import { getBasicConfigApi, updateBasicConfigApi } from '@/data/onlineLearningApi/studyDataConfigApi';
const props = defineProps({
  dataId: {
    type: String,
    default: '',
  },
  dataStatus: {
    type: String,
    default: '',
  },
});
const formRef = ref(null);
const emit = defineEmits(['updateActiveStep', 'updateBasicInfo']);
const formInfo = ref({
  coverImgList: [],
});
const rules = {
  publicFlag: [{ required: true, message: '请选择课程是否公开', trigger: 'blur' }],
  testFlag: [{ required: true, message: '请选择课程是否公开', trigger: 'blur' }],
  coverImgList: [{ required: true, message: '封面不能为空', trigger: 'change' }],
  classHour: [{ required: true, message: '请输入学时', trigger: 'blur' }],
  qualificationStandard: [{ required: true, message: '测试合格标准', trigger: 'blur' }],
};
//初始化配置信息
function initConfigData() {
  getBasicConfigInfo();
}
//获取基础设置信息
function getBasicConfigInfo(isSave) {
  getBasicConfigApi({ courseId: props.dataId }).then((res) => {
    formInfo.value = res?.data || {};
    if (formInfo.value.classHour !== undefined && formInfo.value.classHour !== null && formInfo.value.classHour !== '') {
      formInfo.value.classHour = Number(formInfo.value.classHour);
    } else {
      formInfo.value.classHour = null;
    }
    if (
      formInfo.value.qualificationStandard !== undefined &&
      formInfo.value.qualificationStandard !== null &&
      formInfo.value.qualificationStandard !== ''
    ) {
      formInfo.value.qualificationStandard = Number(formInfo.value.qualificationStandard);
    } else {
      formInfo.value.qualificationStandard = null;
    }
    formInfo.value.coverImgList = formInfo.value?.coverImgFile ? [formInfo.value.coverImgFile] : [];
    //向父组件更新基础配置信息
    emit('updateBasicInfo', formInfo.value);
    if (isSave) {
      emit('updateActiveStep');
    }
  });
}
//提交数据
function submitData() {
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      updateBasicConfigApi(params).then(() => {
        ElMessage.success('操作成功');
        getBasicConfigInfo(true);
      });
    }
  });
}
function createParams() {
  let params = { ...formInfo.value };
  params.coverImg = params.coverImgList[0]?.id;
  //0为目录，1为章节
  params.type = params.level == 1 ? 0 : 1;
  return params;
}
defineExpose({
  submitData,
});
onMounted(() => {
  initConfigData();
});
</script>
<style scoped lang="scss"></style>
