<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import Fa6SolidReply from '~icons/fa6-solid/reply';
import { useLoading } from '@/composables/useLoading';
import MessageDown from './MessageDown.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { getStartExamination, submitStartExamination } from '@/data/examination/examinationApi';
import { ArgumentContentOptions, ExpertResultOptions } from '@/enums/examination';
import type { StartExaminationForm, StartExaminationVo } from '@/data/examination/examinationType';
import { ElMessage, type FormRules } from 'element-plus';
import OpinionDialog from './OpinionDialog.vue';
import TeamMembersOpinions from './TeamMembersOpinions.vue';
import SignatureDialog from './signatureDialog.vue';
import ExpertConfirmDialog from '@/views/OnlineLetterReview/components/ExpertConfirmDialog.vue';
const { loading: drawerLoading, wrapLoading: drawerWrapLoading } = useLoading();
const emit = defineEmits(['init']);
const MessageDownRef = ref<InstanceType<typeof MessageDown> | null>(null);
const OpinionDialogRef = ref<InstanceType<typeof OpinionDialog> | null>(null);
const SignatureDialogRef = ref<InstanceType<typeof SignatureDialog> | null>(null);
const ExpertConfirmDialogRef = ref<InstanceType<typeof ExpertConfirmDialog> | null>(null);
const drawerVisible = ref(false);
const activeName = ref('mainExpert');
const formRef = ref<ElFormInstance>();
const { mapper } = ArgumentContentOptions;
const { options } = ExpertResultOptions;
const reviewExpertList = ref<StartExaminationVo[]>([]);
const actionData = ref<StartExaminationVo>({});
const form = ref<StartExaminationForm>({});
const queryId = ref<string | undefined>();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const validatePass = (_rule: unknown, value: string, callback: any) => {
  const str = String(value).trim();
  // 允许：0~9 或 10，且可带一位小数（如 0.0、3.5、10.0）
  const numberPattern = /^(?:\d(?:\.\d)?|10(?:\.0)?)$/;
  if (!numberPattern.test(str)) {
    callback('请输入0.0~10之间的数字');
    return;
  }

  const num = Number(str);
  if (Number.isNaN(num) || num < 0 || num > 10) {
    callback('请输入0.0~10之间的数字');
    return;
  }

  callback();
};
const formRules: FormRules = reactive({
  score: [
    { required: true, message: '此项为必填项', trigger: 'blur' },
    { validator: validatePass, trigger: 'blur' },
  ],
  conclusion: [{ required: true, message: '此项为必填项', trigger: 'change' }],
});
const actionType = ref('');

const closeDialog = () => {
  reviewExpertList.value = [];
  activeName.value = 'mainExpert';
  drawerVisible.value = false;
  queryId.value = undefined;
  formRef.value?.resetFields();
  form.value = {};
};

function openDrawer(type: string, id: string) {
  actionType.value = type;
  drawerVisible.value = true;
  queryId.value = id;
  getExpertList(id);
}

const handleChangeExpert = (item: StartExaminationVo) => {
  init(item);
};

const init = async (data: StartExaminationVo) => {
  actionData.value = data;
  formRef.value?.resetFields();
  form.value = {
    score: data?.score,
    conclusion: data?.conclusion ?? '',
    opinion: data?.opinion ?? '',
    annexList: data?.annexList ?? [],
    annex: (data?.annexList ?? []).map((item) => item?.id ?? '').filter(Boolean),
    generalNo: data?.generalNo,
    generalList: data?.generalList ?? [],
    generalAnnex: (data?.generalList ?? []).map((item) => item?.id ?? '').filter(Boolean),
  };
};

const getExpertList = (id: string) => {
  drawerWrapLoading(async () => {
    if (id) {
      await getStartExamination({ reviewExpertId: id }).then((res) => {
        reviewExpertList.value = res.data ?? [];
        init(res?.data?.[0]);
      });
    }
  });
};

const handleConfirmAgain = (data: StartExaminationVo) => {
  ExpertConfirmDialogRef.value?.openExpertConfirmDialog('view', data);
};

const viewOpinion = () => {
  if (!actionData.value?.confirmRemark) return;
  OpinionDialogRef.value?.openOpinionDialog('view', actionData.value);
};

// 判断当前时间是否超出论证时间
const isOutOfArgumentTime = computed(() => {
  const currentExpert = reviewExpertList.value.find((o) => o.id === actionData.value.id);
  if (!currentExpert || !currentExpert.endTime) return false;

  const endTime = new Date(currentExpert.endTime);
  const now = new Date();
  if (isNaN(endTime.getTime())) return false;

  return now > endTime;
});

const handleSubmit = async (type: boolean) => {
  await formRef.value?.validate();
  form.value.annex = form.value.annexList?.map((item) => item.id);
  const params = {
    ...form.value,
    submitFlag: type,
    id: actionData.value?.id ?? '',
    projectId: actionData.value?.projectId ?? '',
    orgId: actionData.value?.orgId ?? '',
  };
  if (type) return SignatureDialogRef.value?.openSignature(params);
  await drawerWrapLoading(async () => {
    await submitStartExamination(params).then(() => {
      ElMessage.success(`${type ? '提交' : '保存'}成功`);
    });
    emit('init');
  });
};

defineExpose<{
  openDrawer: (type: string, id: string) => void;
}>({
  openDrawer: openDrawer,
});
</script>
<template>
  <DrawerDialog v-model="drawerVisible" :with-header="false" :before-close="closeDialog">
    <div class="flex h-full flex-col w-full min-w-1000px overflow-x-auto" v-loading="drawerLoading">
      <div class="flex items-center w-full justify-between pb-10px">
        <div class="h-full">
          <el-button type="primary" link :icon="Fa6SolidReply" @click="closeDialog">返回</el-button>
        </div>
        <div>
          <el-tabs class="customTabs" v-model="activeName">
            <el-tab-pane label="我的论证" name="mainExpert" />
            <el-tab-pane v-if="actionData.leaderFlag" label="组员意见" name="ArgumentOpinion" />
          </el-tabs>
        </div>
        <div class="h-full" />
      </div>
      <div class="flex-1 overflow-hidden flex">
        <div class="h-full bg-[#F7F7F7] overflow-y-auto overflow-x-hidden p-15px rounded-10px w-300px flex flex-col gap-10px">
          <div
            class="text-13px w-full border-0 flex flex-col gap-y-8px bg-[#fff] p-15px rounded-10px card"
            :class="{ selected: actionData.id === o.id }"
            @click="() => handleChangeExpert(o)"
            v-for="o in reviewExpertList"
            :key="o.id">
            <div class="flex justify-between">
              <div class="w-full overflow-hidden">
                <el-tooltip :content="mapper[o.type ?? ''] ?? ''">
                  <span class="w-full truncate">{{ mapper[o.type ?? ''] ?? '-' }}</span>
                </el-tooltip>
              </div>
            </div>
            <div>
              <span>论证总意见：</span>
              <el-button link :type="o.confirmRemark ? 'primary' : 'warning'" @click="() => viewOpinion()">
                {{ o.confirmRemark ? '查看' : '待添加' }}
              </el-button>
            </div>
            <div v-if="o.leaderList?.length">
              <span>专家组长二次确认：</span>
              <el-button link :type="o.confirmFlag ? 'primary' : 'warning'" @click="() => handleConfirmAgain(o)">{{
                o.confirmFlag ? '查看' : '待确认'
              }}</el-button>
            </div>
            <div class="flex">
              <span>论证日期：</span>
              <el-tooltip :content="mapper[o.type ?? ''] ?? ''">
                <span class="flex-1 truncate">{{ o.startTime ?? '-' }} 至 {{ o.endTime ?? '-' }}</span>
              </el-tooltip>
            </div>
          </div>
        </div>
        <div v-if="activeName === 'mainExpert'" class="flex-1 px-40px flex flex-col overflow-y-auto justify-between">
          <div class="flex-1 overflow-y-auto overflow-x-hidden">
            <MessageDown v-if="actionType !== 'view'" ref="MessageDownRef" @init="() => getExpertList(queryId ?? '')" :actionData="actionData" />
            <el-row class="py-4">
              <el-col :span="24" class="text-sm"> 论证意见 </el-col>
            </el-row>
            <el-form label-position="top" ref="formRef" :model="form" :rules="formRules" :disabled="actionType === 'view'">
              <el-row :gutter="24">
                <el-col :span="12">
                  <el-form-item label="评分" prop="score">
                    <el-input :disabled="isOutOfArgumentTime" placeholder="分值范围0.0~10" type="number" v-model="form.score" :max="10" :min="0" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="论证结论" prop="conclusion">
                    <el-select v-model="form.conclusion" :disabled="isOutOfArgumentTime">
                      <el-option :label="item.label" :value="item.value" v-for="item in options" :key="item.value" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="意见内容" prop="opinion">
                    <el-input type="textarea" :rows="8" maxlength="800" v-model="form.opinion" :disabled="isOutOfArgumentTime" />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item style="width: 100%">
                    <template #label> <span>附件：</span><span class="text-[13px] text-[#c3c3c3]">支持上传pdf文件格式</span> </template>
                    <FileUpload
                      :disabled="isOutOfArgumentTime"
                      :nameWidth="500"
                      class="w-full"
                      :show-del="actionType !== 'view'"
                      :showDownload="false"
                      :show-upload-btn="actionType !== 'view'"
                      :file-type="['pdf']"
                      v-model="form.annexList">
                      <template #default>
                        <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                          <el-icon color="#dce3ec" size="35" class="el-icon--upload"><UploadFilled /></el-icon>
                          <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                        </div>
                      </template>
                    </FileUpload>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>
          <div v-if="actionType !== 'view'" class="w-full h-auto pb-24px flex justify-center">
            <el-button type="primary" @click="() => handleSubmit(false)">保存</el-button>
            <el-button type="primary" @click="() => handleSubmit(true)">保存并提交</el-button>
          </div>
        </div>
        <div v-if="activeName === 'ArgumentOpinion'" class="flex-1 px-50px flex flex-col overflow-y-auto justify-between">
          <TeamMembersOpinions v-if="activeName === 'ArgumentOpinion'" :actionData="actionData" />
        </div>
      </div>
    </div>
  </DrawerDialog>
  <OpinionDialog ref="OpinionDialogRef" />
  <SignatureDialog ref="SignatureDialogRef" />
  <ExpertConfirmDialog ref="ExpertConfirmDialogRef" />
</template>

<style scoped lang="scss">
.card.selected {
  box-shadow: 0px 0px 10px rgb(123, 123, 119, 0.5);
}
.card:hover {
  box-shadow: 0px 0px 10px rgb(123, 123, 119, 0.5);
}
:deep(.el-upload) {
  width: 100%;
}
</style>
