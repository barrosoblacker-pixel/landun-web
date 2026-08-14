<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useLoading } from '@/composables/useLoading';
import { ArgumentContentEnum, ArgumentContentOptions } from '@/enums/examination';
import { UploadFilled, Plus } from '@element-plus/icons-vue';
import type { ElInput } from 'element-plus';
import { computed, ref } from 'vue';
import ContentTable from './ContentTable.vue';
import { getArgumentContent } from '@/data/examination/examinationApi';
import type { ArgumentContentVo } from '@/data/examination/examinationType';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const userType = computed(() => userIdentity.value?.type);
const menuOptions = computed(() => {
  if (userType.value === 'CONSTRUCTION') {
    const includeOptions = ['OTHER_REVIEW_PLAN', 'OVERALL_RISK_ASSESSMENT'];
    return options.filter((item) => includeOptions.includes(item.value));
  } else {
    const excludeOptions = ['EMERGENCY_CARD', 'OVERALL_RISK_ASSESSMENT'];
    return options.filter((item) => !excludeOptions.includes(item.value));
  }
});
const props = withDefaults(
  defineProps<{
    modelValue?: ArgumentContentVo[];
    placeholder?: string;
    title?: string;
    showInput?: boolean;
    type?: string;
  }>(),
  {
    showInput: true,
    placeholder: '请选择',
    title: '选择专家',
    value: () => [],
  }
);
let emits = defineEmits(['change', 'update:modelValue']);
const { loading, wrapLoading } = useLoading();
const { mapper, options } = ArgumentContentOptions;
const modelOpen = ref(false);
// 当前选择的应用类型
const argumentType = ref<keyof typeof ArgumentContentEnum>(options[0]?.value);
// 当前的专家列表
const tableList = ref<ArgumentContentVo[]>([]);
// 默认选择数据
const checkedData = ref<ArgumentContentVo[]>([]);
// 选中范围数据
const checkedNodes = new Map<keyof typeof ArgumentContentEnum, ArgumentContentVo[]>([]);
// 选择条数
const selectedCount = ref<number>(0);
const inputRef = ref<InstanceType<typeof ElInput> | null>(null);

// 人员选择输入框value
const inputValue = computed({
  get() {
    const value: Array<ArgumentContentVo> = [...(props.modelValue ?? [])];
    return (
      value
        ?.map((item) => item?.name)
        .filter(Boolean)
        .join(',') || ''
    );
  },
  set(newValue) {
    // 模拟解析字符串到 modelValue
    emits('update:modelValue', newValue);
  },
});

const handleClick = (type: keyof typeof ArgumentContentEnum) => {
  argumentType.value = type;
  getListByArgumentType(type);
  checkedData.value = checkedNodes.get(type) ?? [];
};

const cancelDialog = () => {
  modelOpen.value = false;
  tableList.value = [];
  checkedNodes.clear();
  selectedCount.value = 0;
  argumentType.value = options[0]?.value;
};

const handleSelectArgument = (data: ArgumentContentVo[]) => {
  checkedNodes.set(argumentType.value, data);
  updateSelectedCount();
};

const getListByArgumentType = (type: keyof typeof ArgumentContentEnum) => {
  wrapLoading(async () => {
    await getArgumentContent({ type: type, orgIds: orgList.value?.map((item) => item.id ?? undefined) }).then((res) => {
      tableList.value = res?.data ?? [];
    });
  });
};

const init = () => {
  argumentType.value = menuOptions.value?.[0]?.value;
  const defaultValue = [...(props.modelValue ?? [])];
  if (!defaultValue.length) return;
  // 正常 数据回显
  const defaultValueList = defaultValue.filter((item) => item.type !== 'OTHER_REVIEW_PLAN') ?? [];
  const keys = options.map((item) => item.value);
  keys.forEach((key) => {
    checkedNodes.set(key, defaultValueList.filter((item) => item.type === key) ?? []);
  });
  checkedData.value = checkedNodes.get(argumentType.value) ?? [];
  // 其他 附件回显
  const defaultOhterFileList = defaultValue.filter((item) => item.type === 'OTHER_REVIEW_PLAN') ?? [];
  otherReviewPlanFileList.value = defaultOhterFileList.map((item) => ({
    id: item.id || '',
    fileName: item.name || '',
    filePath: item.url || '',
    createTime: item.time || '',
  }));

  updateSelectedCount();
};

const onFocus = () => {
  inputRef?.value?.blur?.();
  modelOpen.value = true;
  let type = menuOptions.value[0]?.value;
  getListByArgumentType(type);
  init();
};

// 更新选中条数，包括上传的文件
const updateSelectedCount = () => {
  const checkedCount = [...checkedNodes.values()].flat()?.length ?? 0;
  const uploadedCount = otherReviewPlanFileList.value?.length ?? 0;
  selectedCount.value = checkedCount + uploadedCount;
};

const otherReviewPlanFileList = ref<UploadList[]>([]);
// 将 UploadList 转换为 ArgumentContentVo 格式
const convertUploadListToArgumentContent = (uploadList: UploadList[]): ArgumentContentVo[] => {
  return uploadList.map((file) => ({
    id: file.id || '',
    type: 'OTHER_REVIEW_PLAN' as keyof typeof ArgumentContentEnum,
    name: file.fileName || '',
    content: '',
    time: file.createTime || '',
    url: file.filePath || '',
  }));
};

const handleConfirm = () => {
  let finalData = [...checkedNodes.values()].flat();
  // 如果有上传的文件，则添加到提交数据中
  if (otherReviewPlanFileList.value && otherReviewPlanFileList.value.length > 0) {
    const uploadedFiles = convertUploadListToArgumentContent(otherReviewPlanFileList.value);
    finalData = [...finalData, ...uploadedFiles];
  }
  emits('update:modelValue', finalData);
  cancelDialog();
};
</script>
<template>
  <el-input v-if="showInput" ref="inputRef" :placeholder="placeholder" v-model="inputValue" @click="onFocus">
    <template #suffix>
      <el-button @click="() => onFocus()" size="small" plain type="primary" circle>
        <template #icon>
          <el-icon><Plus /></el-icon>
        </template>
      </el-button>
    </template>
  </el-input>
  <DefaultDialog
    title="选择内容"
    :model-value="modelOpen"
    :width="850"
    style="height: 60vh; overflow: hidden"
    destroy-on-close
    :before-close="cancelDialog">
    <div v-loading="loading" class="w-full h-full overflow-hidden">
      <div class="w-full h-full overflow-hidden flex gap-x-10px">
        <el-menu class="w-200px h-full overflow-y-auto" :default-active="argumentType">
          <el-menu-item :index="item.value" v-for="item in menuOptions" :key="item.value" @click="() => handleClick(item.value)">
            <span>{{ mapper[item.value] }}</span>
          </el-menu-item>
        </el-menu>
        <div class="w-full" v-if="argumentType === 'OTHER_REVIEW_PLAN'">
          <!-- 其他 改为上传文件 -->
          <FileUpload
            v-model="otherReviewPlanFileList"
            :nameWidth="430"
            :showUploadBtn="otherReviewPlanFileList?.length < 1"
            :limit="1"
            :showDownload="false"
            :showDel="true"
            :showLabel="true"
            :formLabel="'附件：'"
            :show-tips="true"
            :file-type="['pdf']"
            @on-delete="updateSelectedCount"
            @on-success="updateSelectedCount">
            <template #default>
              <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
              </div>
            </template>
          </FileUpload>
        </div>
        <div v-else class="flex-1 flex flex-col">
          <ContentTable :data="tableList" :checked="checkedData" @select="handleSelectArgument" />
        </div>
      </div>
    </div>
    <template #footer>
      <div class="flex justify-between items-center w-full p-10px">
        <div>
          已选择 <span class="text-[#79BBFF]">{{ selectedCount }}</span> 条
        </div>
        <div>
          <el-button :disabled="loading" @click="cancelDialog">取消</el-button>
          <el-button :disabled="loading" :type="'primary'" @click="handleConfirm">确定</el-button>
        </div>
      </div>
    </template>
  </DefaultDialog>
</template>
<style scoped lang="scss">
:deep(.el-menu) {
  background: #f2f2f2;
  border-radius: 10px;
  overflow: hidden auto;
  min-width: 180px;
  .el-menu-item {
    padding: 10px 0;
    height: auto !important;
    line-height: normal !important;
  }
}

:deep(.el-upload) {
  width: 100% !important;
}
</style>
