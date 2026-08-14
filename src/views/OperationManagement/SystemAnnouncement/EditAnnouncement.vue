<script setup lang="ts">
import Fa6SolidReply from '~icons/fa6-solid/reply';
import { useAnnouncementList } from './composable';
import {
  byIdentityRangeOptions,
  byProjectRangeOptions,
  type PushType,
  pushTypeOptions,
  RangeType,
  rangeTypeOptions,
  useAddAnnouncement,
  useGetAnnouncementDetail,
  useUpdateAnnouncement,
  AnnouncementStatus,
  type PushRange,
} from '@/data/system/announcement';
import { useForm } from '@/composables/useForm';
import { onMounted, ref, watch } from 'vue';
import JDEditor from '@/components/biz/JDEditor.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import type { UploadItem } from '@/components/biz/FileUpload/composable';
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';
// import { UploadFilled } from '@element-plus/icons-vue';

const emit = defineEmits<{
  refresh: [];
}>();

const { isEditing, editMode, editingId, navIndex } = useAnnouncementList();

const { getAnnouncementDetailResult, getAnnouncementDetail } = useGetAnnouncementDetail();

const { addAnnouncement } = useAddAnnouncement({
  onSuccess() {
    ElMessage.success('提交成功');
    emit('refresh');
  },
});
const { updateAnnouncement } = useUpdateAnnouncement({
  onSuccess() {
    ElMessage.success('修改成功');
    emit('refresh');
  },
});

const saveMode = ref<'draft' | 'submit'>();
const contentMode = ref<'text' | 'image' | 'textAndImage'>('textAndImage');

const fileList = ref<UploadItem[]>([]);

const { formRef, formValues, submit, createRules } = useForm({
  initialValues() {
    if (editMode.value === 'edit') {
      return {
        id: getAnnouncementDetailResult.value?.data?.id,
        title: getAnnouncementDetailResult.value?.data?.title,
        rangeType: getAnnouncementDetailResult.value?.data?.rangeType as RangeType,
        pushRange: getAnnouncementDetailResult.value?.data?.pushRange as PushRange | undefined,
        fileId: getAnnouncementDetailResult.value?.data?.fileNo,
        content: getAnnouncementDetailResult.value?.data?.content,
        push: getAnnouncementDetailResult.value?.data?.push as PushType,
        pushDate: dayjs(getAnnouncementDetailResult.value?.data?.pushDate).format('YYYY-MM-DD HH:mm:ss'),
        remark: getAnnouncementDetailResult.value?.data?.remark,
        status: AnnouncementStatus.Waiting,
        // projectId: getAnnouncementDetailResult.value?.data?.projectId,
        // orgId: getAnnouncementDetailResult.value?.data?.orgId,
        // status: getAnnouncementDetailResult.value?.data?.status as AnnouncementStatus,
      };
    }
    return {
      title: '',
      rangeType: '' as RangeType,
      pushRange: '' as PushRange | undefined,
      fileId: [] as string[],
      content: '',
      push: '' as PushType,
      pushDate: '',
      remark: '',
      // projectId: userIdentity.value?.id!,
      // orgId: userIdentity.value?.id!,
      status: '' as AnnouncementStatus,
    };
  },
  async onSubmit(values) {
    if (editMode.value === 'edit') {
      // TODO omit
      if (saveMode.value === 'draft') {
        await updateAnnouncement({ ...values, status: AnnouncementStatus.Draft });
      } else {
        await updateAnnouncement(values);
      }
    } else {
      if (saveMode.value === 'draft') {
        await addAnnouncement({ ...values, status: AnnouncementStatus.Draft });
      } else {
        await addAnnouncement(values);
      }
    }
    goBack();
  },
});

const rules = createRules({
  title: [{ required: true, message: '请输入标题' }],
  rangeType: [{ required: true, message: '请选择推送范围' }],
  pushRange: [{ required: true, message: '请选择推送范围' }],
  pushDate: [{ required: true, message: '请选择推送时间' }],
  content: [{ required: true, message: '请输入内容' }],
  fileId: [{ required: true, message: '请上传图片' }],
  push: [{ required: true, message: '请选择推送方式' }],
});

watch(
  fileList,
  () => {
    if (Array.isArray(fileList.value)) {
      formValues.value.fileId = fileList.value.map((item) => item.id ?? '')?.filter(Boolean);
    }
  },
  {
    deep: true,
    immediate: true,
  }
);

function handleSubmit() {
  saveMode.value = 'submit';
  submit();
}

async function handleSaveDraft() {
  saveMode.value = 'draft';
  await submit();
}

function goBack() {
  navIndex.value--;
  isEditing.value = false;
}
// 禁用日期：只能选择今天及以后
const disabledDate = (date: Date): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date.getTime() < today.getTime();
};
onMounted(async () => {
  if (editMode.value === 'edit') {
    await getAnnouncementDetail({ id: editingId.value! });
    if (getAnnouncementDetailResult.value?.data.file?.length) {
      if (getAnnouncementDetailResult.value.data.content) {
        contentMode.value = 'textAndImage';
      } else {
        contentMode.value = 'image';
      }
    } else {
      contentMode.value = 'text';
    }
    fileList.value = getAnnouncementDetailResult.value?.data.file!;
  }
});
</script>

<template>
  <div class="flex flex-col w-full h-full p-24px overflow-hidden">
    <div class="flex flex-row justify-between pb-2 border-b">
      <div>
        <el-button type="primary" link :icon="Fa6SolidReply" @click="goBack"> 返回</el-button>
      </div>
      <div>
        <el-button type="primary" plain @click="goBack">取消</el-button>
        <el-button type="primary" @click="handleSaveDraft">保存草稿</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </div>
    </div>
    <div class="w-full h-full flex-1 flex flex-col py-2 overflow-hidden">
      <el-scrollbar class="pr-10px">
        <el-form class="grid grid-cols-2 gap-4" ref="formRef" :model="formValues" :rules="rules" label-position="top">
          <el-form-item class="col-span-2" label="标题" prop="title">
            <el-input v-model="formValues.title" maxlength="50" />
          </el-form-item>
          <el-form-item label="推送范围" prop="rangeType">
            <el-select v-model="formValues.rangeType">
              <el-option v-for="item in rangeTypeOptions.options" :key="item.value" :label="item.label" :value="item.value"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item class="pt-7.5" prop="pushRange" v-if="formValues.rangeType && formValues.rangeType !== RangeType.Global">
            <el-select v-model="formValues.pushRange">
              <template v-if="formValues.rangeType === RangeType.PushIdentity">
                <el-option v-for="item in byIdentityRangeOptions.options" :key="item.value" :label="item.label" :value="item.value"></el-option>
              </template>
              <template v-else-if="formValues.rangeType === RangeType.PushProject">
                <el-option v-for="item in byProjectRangeOptions.options" :key="item.value" :label="item.label" :value="item.value"></el-option>
              </template>
            </el-select>
          </el-form-item>
          <el-form-item class="col-span-2" prop="contentMode">
            <el-radio-group v-model="contentMode">
              <el-radio-button value="text">文字</el-radio-button>
              <el-radio-button value="image">图片</el-radio-button>
              <el-radio-button value="textAndImage">文字+图片</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="contentMode === 'image' || contentMode === 'textAndImage'" class="col-span-2 w-full" prop="fileId">
            <template #label> 图片 <el-text type="info" size="small">仅支持上传.png .jpeg .jpg 文件格式，建议上传尺寸1692*86像素</el-text> </template>
            <FileUpload upload-type="picture" :file-type="['png', 'jpeg', 'jpg']" :limit="9" v-model="fileList" />
          </el-form-item>
          <el-form-item v-if="contentMode === 'text' || contentMode === 'textAndImage'" class="col-span-2" label="推送内容" prop="content">
            <div class="w-full h-full">
              <JDEditor v-model="formValues.content" :editor-style="{ height: '300px' }" />
            </div>
          </el-form-item>
          <el-form-item label="推送方式" prop="push">
            <el-select v-model="formValues.push">
              <el-option v-for="item in pushTypeOptions.options" :key="item.value" :label="item.label" :value="item.value"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="推送时间" prop="pushDate" v-if="formValues.push !== '0'">
            <el-date-picker
              type="datetime"
              format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
              value-format="YYYY-MM-DD HH:mm:ss"
              :disabled-date="disabledDate"
              v-model="formValues.pushDate"
              placeholder="选择日期时间"></el-date-picker>
          </el-form-item>
          <el-form-item class="col-span-2" label="备注" prop="remark">
            <el-input type="textarea" v-model="formValues.remark" maxlength="800" />
          </el-form-item>
        </el-form>
      </el-scrollbar>
    </div>
  </div>
</template>
