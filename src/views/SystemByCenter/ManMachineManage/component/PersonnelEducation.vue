<template>
  <div class="w-full overflow-hidden flex flex-col" :class="isBatch ? 'batch-mode' : 'h-personnel-education'">
    <!-- 岗前教育 -->
    <div class="pb-4" v-if="textType != 'details' && !isBatch">
      <el-button type="primary" v-show="isEdit" plain @click="handleSave" :loading="loading">保存</el-button>
      <el-button type="primary" v-show="!isEdit" plain @click="isEdit = true" :loading="loading">编辑</el-button>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="3" animated />
      <el-skeleton :rows="3" animated />
    </div>

    <!-- 三级教育分块 -->
    <div v-else class="flex flex-col gap-3 overflow-auto mb-3 hide-scrollbar">
      <div v-for="level in eduLevelList" :key="level.type" class="bg-[#fff] rounded px-3">
        <!-- 题标与表头：标题可编辑，其它展示使用 label，避免影响 title 字段 -->
        <div class="mb-2 flex items-center gap-2">
          <el-input class="w-[300px]" v-model="level.model.title" :disabled="isReadonly" placeholder="请输入标题" />
        </div>
        <div class="w-full text-13px c-[#5d6063] grid-table" :style="gridStyle">
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">{{ `${level.model.title}内容` }}</div>
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">被教育人</div>
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">{{ `${level.model.title}学时` }}</div>
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">{{ `${level.model.title}成绩` }}</div>
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">{{ `${level.model.title}人` }}</div>
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">{{ `${level.model.title}日期` }}</div>

          <!-- 数据行 -->
          <div class="cell py-3 px-3">
            <el-input
              v-model="level.model.content"
              :disabled="isReadonly"
              type="textarea"
              :autosize="{ minRows: 3 }"
              resize="none"
              placeholder="请输入" />
          </div>
          <div class="cell py-3 px-3 flex flex-col items-center justify-center">
            <div v-for="(name, idx) in traineeNameDisplay" :key="idx">{{ name }}</div>
          </div>
          <div class="cell py-3 px-3 flex items-center justify-center">
            <el-input class="input-reset" v-model.number="level.model.period" :disabled="isReadonly" placeholder="请输入" />
          </div>
          <div class="cell py-3 px-3 flex items-center justify-center">
            <el-input class="input-reset" v-model.number="level.model.score" :disabled="isReadonly" placeholder="请输入" />
          </div>
          <div class="cell py-3 px-3 flex items-center justify-center">
            <el-input class="input-reset" v-model="level.model.fullName" :disabled="isReadonly" placeholder="请输入" />
          </div>
          <div class="cell py-3 px-3 flex items-center justify-center">
            <el-date-picker
              v-model="level.model.educateDate"
              :disabled="isReadonly"
              :disabled-date="disabledDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="年/月/日"
              style="width: 140px"
              @change="handleDateChange" />
          </div>
        </div>
      </div>

      <!-- 安全教育考核结果 -->
      <div class="bg-[#fff] rounded px-3">
        <div class="text-14px font-600 mb-2">岗前考核</div>
        <div class="w-full text-13px c-[#5d6063] grid-table" :style="gridStyleBottom">
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">建卡日期</div>
          <!-- <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">成绩</div> -->
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">考核意见</div>
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">总学时</div>
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">考核人</div>
          <!-- <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">考核日期</div> -->
          <div class="cell py-2 px-3 bg-[#f6f7f9] text-center">试卷上传</div>

          <!-- 数据行 -->
          <div class="cell py-3 px-3 flex items-center justify-center">
            <el-date-picker
              v-model="form.checkBO.filingDate"
              :disabled="isReadonly"
              :disabled-date="disabledFilingDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="年/月/日"
              style="width: 140px" />
            <!-- @change="handleDateChange" /> -->
          </div>
          <!-- <div class="cell py-3 px-3 flex items-center justify-center">
            <el-input class="input-reset" v-model.number="form.checkBO.score" :disabled="isReadonly" placeholder="请输入" />
          </div> -->
          <div class="cell py-3 px-3 flex items-center justify-center">
            <el-radio-group v-model="form.checkBO.opinion" :disabled="isReadonly">
              <el-radio :value="true">同意上岗</el-radio>
              <el-radio :value="false">不同意上岗</el-radio>
            </el-radio-group>
          </div>
          <div class="cell py-3 px-3 flex items-center justify-center">{{ totalPeriod }}</div>
          <div class="cell py-3 px-3 flex items-center justify-center">
            <el-select :fit-input-width="true" filter v-model="form.checkBO.fullName" :disabled="isReadonly" placeholder="请选择" clearable>
              <el-option v-for="item in sectionUserOpts" :key="item.id" :label="item.name" :value="item.name" />
            </el-select>
          </div>
          <!-- <div class="cell py-3 px-3 flex items-center justify-center">
            <el-date-picker
              v-model="form.checkBO.checkDate"
              :disabled="isReadonly"
              :disabled-date="disabledDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="年/月/日"
              style="width: 140px"
              @change="handleDateChange" />
          </div> -->
          <div class="cell py-3 px-3 flex items-center justify-center">
            <FileUpload
              v-model="form.checkBO.files"
              @on-success="haneleFileUploadSuccess"
              :disabled="isReadonly"
              :showLabel="false"
              :showFile="form.checkBO.files && form.checkBO.files.length > 0"
              :showDownload="form.checkBO.files && form.checkBO.files.length > 0"
              :showUploadBtn="false"
              :showDel="!isReadonly && form.checkBO.files && form.checkBO.files.length > 0"
              :limit="1"
              :file-type="['pdf']" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed, inject, reactive, type Ref } from 'vue';
import { dayjs, ElMessage } from 'element-plus';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';

import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import {
  prejobEducationAddOrUpdate,
  getPrejobEducationDetail,
  orgPersonDetail,
  prejobEducationBatchAdd,
} from '@/data/ManMachineManage/PersonnelManagementPage';

import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);

const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
  fatherPersonnelInTime: {
    type: Number,
    default: 0,
  },
  isBatch: {
    type: Boolean,
    default: false,
  },
  batchList: {
    type: Array,
    default: () => [],
  },
});
const personnelId = computed(() => props.fatherPersonnelId);

const emit = defineEmits(['save-success']);

// 被教育人名称
const traineeName = ref('');
const traineeNameDisplay = computed(() => {
  if (props.isBatch && props.batchList.length > 0) {
    const names = (props.batchList as Array<{ fullName?: string; name?: string }>).map((item) => item.fullName || item.name);
    if (names.length > 3) {
      return [names[0], names[1], '...'];
    }
    return names;
  }
  return [traineeName.value];
});

// 栅格样式
const gridStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 140px 160px 160px 160px 220px',
};
const gridStyleBottom = {
  display: 'grid',
  // gridTemplateColumns: '180px 90px 230px 80px 140px 180px 1fr',
  gridTemplateColumns: '180px  230px 80px 240px 1fr',
};

// 禁用今天以后的日期 及 进场时间之前的日期
const disabledDate = (time: Date) => {
  if (props.isBatch) return time.getTime() > Date.now();
  return time.getTime() > Date.now() || time.getTime() < dayjs(dayjs(props.fatherPersonnelInTime).format('YYYY-MM-DD')).valueOf();
};

// 建卡日期 默认当天 可修改 但必须在进场日期之后
const disabledFilingDate = (time: Date) => {
  if (props.isBatch) return false;
  return time.getTime() < dayjs(dayjs(props.fatherPersonnelInTime).format('YYYY-MM-DD')).valueOf();
};

// 日期校验
const validateDates = () => {
  const errors: string[] = [];

  // 获取各个日期并转换为时间戳
  const dates = {
    levelOne: form.eduList.find((edu) => edu.type === 'LEVEL_ONE')?.educateDate,
    levelTwo: form.eduList.find((edu) => edu.type === 'LEVEL_TWO')?.educateDate,
    levelThree: form.eduList.find((edu) => edu.type === 'LEVEL_THREE')?.educateDate,
    check: form.checkBO.checkDate,
    // filing: form.checkBO.filingDate,
  };

  // 转换为时间戳，过滤掉空值
  const timestamps = Object.entries(dates).reduce(
    (acc, [key, date]) => {
      if (date) {
        acc[key] = new Date(date).getTime();
      }
      return acc;
    },
    {} as Record<string, number>
  );

  // 定义日期顺序规则：建卡 > 考核 > 三级 > 二级 > 一级
  // const dateOrder = ['filing', 'check', 'levelThree', 'levelTwo', 'levelOne'] as const;
  const dateOrder = ['check', 'levelThree', 'levelTwo', 'levelOne'] as const;
  const dateNames: Record<string, string> = {
    // filing: '建卡日期',
    check: '考核日期',
    levelThree: '三级教育日期',
    levelTwo: '二级教育日期',
    levelOne: '一级教育日期',
  };

  // 检查每个日期是否符合顺序规则
  for (let i = 0; i < dateOrder.length; i++) {
    const currentDate = dateOrder[i];
    if (!timestamps[currentDate]) continue;

    // 检查当前日期是否晚于它后面的所有日期
    for (let j = i + 1; j < dateOrder.length; j++) {
      const laterDate = dateOrder[j];
      if (!timestamps[laterDate]) continue;

      // if (currentDate === 'filing' && laterDate === 'check') {
      if (laterDate === 'check') {
        if (timestamps[currentDate] < timestamps[laterDate]) {
          errors.push(`${dateNames[currentDate]}不能早于${dateNames[laterDate]}`);
        }
      } else {
        if (timestamps[currentDate] <= timestamps[laterDate]) {
          errors.push(`${dateNames[currentDate]}不能早于或等于${dateNames[laterDate]}`);
        }
      }
    }
  }

  return errors;
};

// 日期选择器change
const handleDateChange = () => {
  const errors = validateDates();
  if (errors.length > 0) {
    ElMessage.error(errors.join('；'));
  }
};

// 数据模版
const templateData = {
  checkBO: {
    fileIds: [] as string[], //文件ids
    personId: personnelId.value, //人员id
    filingDate: '', //建卡日期
    score: 0, //分数
    opinion: true, //同意上岗
    identityId: null, //考核人id
    fullName: '', //考核人姓名
    checkDate: '', //考核日期
    recordNo: '', //附件档案编号
    id: null, //主键id
    projectId: userIdentity.value?.projectId, //项目id
    orgId: userIdentity.value?.orgId, //机构/标段id

    projectName: '', //项目名称
    orgCode: '', //单位Code
    files: [
      // {
      //   fileName: "", //文件名称
      //   fileHash: [], //文件哈希值（SHA-256）
      //   fileSize: 1, //文件大小,单位：byte
      //   ext: "", //文件后缀名
      //   fileUrl: "", //文件物理存储路径
      //   filePath: "", //文件的网络访问地址
      //   storageType: "", //存储类型 1：文件存储 2：对象存储
      //   id: "", //主键id
      //   projectId: "", //项目id
      //   orgId: "", //机构/标段id
      // }
    ], //试卷上传
  }, //安全教育考核
  eduList: [
    {
      score: null, //成绩
      personId: personnelId.value, //人员id
      title: '一级教育', //标题
      content: '', //教育内容
      type: 'LEVEL_ONE', //类型 一级教育，二级教育，三级教育LEVEL_ONE LEVEL_TWO LEVEL_THREE
      period: 1, //课时
      identityId: null, //教育人id
      fullName: '', //教育人姓名
      educateDate: '', //教育日期 - 注：所有的日期应该提交时间戳
      id: null, //主键id
      projectId: userIdentity.value?.projectId, //项目id
      orgId: userIdentity.value?.orgId, //机构/标段id
    },
    {
      score: null, //成绩
      personId: personnelId.value,
      title: '二级教育',
      content: '',
      type: 'LEVEL_TWO',
      period: 1,
      identityId: null,
      fullName: '',
      educateDate: '',
      id: null,
      projectId: userIdentity.value?.projectId,
      orgId: userIdentity.value?.orgId,
    },
    {
      score: null, //成绩
      personId: personnelId.value,
      title: '三级教育',
      content: '',
      type: 'LEVEL_THREE',
      period: 1,
      identityId: null,
      fullName: '',
      educateDate: '',
      id: null,
      projectId: userIdentity.value?.projectId,
      orgId: userIdentity.value?.orgId,
    },
  ], //三级安全教育
};
// 表单绑定到 templateData 结构
const form = reactive(structuredClone(templateData));

// 定义教育项类型
interface EducationItem {
  personId: string;
  title: string;
  content: string;
  type: string;
  period: number;
  identityId: string | number | null;
  fullName: string;
  educateDate: string;
  id: string | number | null;
  projectId: string | number | null | undefined;
  orgId: string | number | null | undefined;
  score: number | null; //成绩
}

// 定义表单数据结构类型
interface FormData {
  checkBO: {
    fileIds: string[];
    personId: string;
    filingDate: string;
    score: number;
    opinion: boolean;
    identityId: string | number | null;
    fullName: string;
    checkDate: string;
    recordNo: string;
    id: string | number | null;
    projectId: string | number | null | undefined;
    orgId: string | number | null | undefined;
    projectName: string;
    orgCode: string;
    files: FileInfo[];
  };
  eduList: EducationItem[];
}

// 定义响应数据类型
interface ApiResponse {
  code?: number;
  data?: {
    eduList?: EducationItem[];
    checkBO?: {
      id?: string | number | null;
    };
  };
}

// 映射各级教育
const getEduModelByType = (row: FormData, type: string): EducationItem => {
  return row.eduList.find((i: EducationItem) => i.type === type) || row.eduList[0];
};
const eduLevelList = computed(() => [
  { title: '一级教育', type: 'LEVEL_ONE', model: getEduModelByType(form, 'LEVEL_ONE') },
  { title: '二级教育', type: 'LEVEL_TWO', model: getEduModelByType(form, 'LEVEL_TWO') },
  { title: '三级教育', type: 'LEVEL_THREE', model: getEduModelByType(form, 'LEVEL_THREE') },
]);
// 总学时
const totalPeriod = computed(() => {
  return form.eduList.reduce((sum, edu) => sum + (edu.period || 0), 0);
});

const loading = ref(false);

// 保存 新增/编辑
const handleSave = async () => {
  // 必填校验
  const errors: string[] = [];

  // 校验三级教育内容
  form.eduList.forEach((edu, index) => {
    const levelNames = ['一级教育', '二级教育', '三级教育'];
    if (!edu.title?.trim()) {
      errors.push(`${levelNames[index]}标题不能为空`);
    }
    if (!edu.content?.trim()) {
      errors.push(`${levelNames[index]}内容不能为空`);
    }
    if (!edu.fullName?.trim()) {
      errors.push(`${levelNames[index]}教育人不能为空`);
    }
    if (!edu.educateDate) {
      errors.push(`${levelNames[index]}教育日期不能为空`);
    }
    if (typeof edu.period !== 'number' || isNaN(edu.period) || edu.period <= 0) {
      errors.push(`${levelNames[index]}学时必须为大于0的数字`);
    }
  });

  // 校验考核结果
  if (!form.checkBO.fullName?.trim()) {
    errors.push('考核人不能为空');
  }
  if (!form.checkBO.filingDate) {
    errors.push('建卡日期不能为空');
  }
  if (typeof form.checkBO.score !== 'number' || isNaN(form.checkBO.score) || form.checkBO.score < 0) {
    errors.push('成绩必须为大于等于0的数字');
  }
  if (!form.checkBO.files || form.checkBO.files.length === 0) {
    errors.push('请上传附件');
  }

  // 日期逻辑校验
  const dateErrors = validateDates();
  if (dateErrors.length > 0) {
    errors.push(...dateErrors);
  }

  if (errors.length > 0) {
    ElMessage.error(errors.join('；'));
    return Promise.reject(new Error(errors.join('；')));
  }

  // 新增/编辑人员岗前教育
  try {
    loading.value = true;
    const { files: _, ...checkBOWithoutFiles } = form.checkBO;

    // 日期字段转换为时间戳
    const baseParams = {
      eduList: form.eduList.map((edu) => ({
        ...edu,
        educateDate: edu.educateDate ? new Date(edu.educateDate).getTime() : null,
      })),
      checkVO: {
        // checkBO 改为 checkVO
        ...checkBOWithoutFiles,
        filingDate: checkBOWithoutFiles.filingDate ? new Date(checkBOWithoutFiles.filingDate).getTime() : null,
        checkDate: checkBOWithoutFiles.checkDate ? new Date(checkBOWithoutFiles.checkDate).getTime() : null,
      },
    };

    if (props.isBatch) {
      const batchParams = {
        ...baseParams,
        personIds: (props.batchList as Array<{ id?: string | number }>).map((item) => item.id),
      };
      const resp = (await prejobEducationBatchAdd(batchParams)) as { code?: number; data?: unknown };
      if (resp?.code === 200) {
        ElMessage.success('批量保存成功');
        emit('save-success');
        return Promise.resolve();
      }
    } else {
      const resp = (await prejobEducationAddOrUpdate(baseParams)) as { code?: number; data?: unknown };
      if (resp?.code === 200) {
        ElMessage.success('保存成功');
        getDetail();
        emit('save-success');
        return Promise.resolve();
      }
    }
  } catch (error) {
    console.log(error);
    ElMessage.error('保存失败');
    return Promise.reject(error);
  } finally {
    loading.value = false;
  }
};
// 附件上传 成功回调
const haneleFileUploadSuccess = (fileData: FileInfo) => {
  // 只会有一个附件
  form.checkBO.fileIds = [fileData.id];
};

// 获取人员岗位教育详情
const getDetail = async () => {
  try {
    loading.value = true;
    const resp = (await getPrejobEducationDetail(personnelId.value as string)) as ApiResponse;
    if (resp?.code === 200) {
      const respData = resp?.data as {
        eduList?: EducationItem[];
        checkBO?: {
          id?: string | number | null;
          files?: Array<{ id?: string | number }>;
          fileIds?: Array<string | number>;
        };
      };
      if (respData?.eduList && respData.eduList.length > 0) {
        // 未配置过 respData.checkBO.id 会返回null
        if (!respData.checkBO?.id) {
          // 未配置过 仅设置接口返回的默认标题和内容
          form.eduList = form.eduList.map((item) => {
            const eduModel = getEduModelByType(respData as FormData, item.type);
            return {
              ...item,
              title: eduModel.title,
              content: eduModel.content,
            };
          });
        } else {
          // 配置过 直接赋值
          if (respData && respData.checkBO) {
            const filesList = Array.isArray(respData.checkBO.files) ? respData.checkBO.files : [];
            // 将 files 中的 id 提取为 fileIds 数组，确保为 string[] 类型
            respData.checkBO.fileIds = filesList.map((f) => (f as { id?: string | number } | undefined)?.id).filter(Boolean) as string[];
          }
          Object.assign(form, respData || {});
        }
      }
      isEdit.value = false;
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};

const sectionUserOpts = ref<{ id: string; name: string }[]>([]);
// 获取当前标段下的人员
const querySectionUserFunc = async () => {
  try {
    const params = {
      orgId: userIdentity.value?.orgId,
      approveStatus: 'APPROVAL',
      status: 'ACTIVE',
      excludeIdentityTypes: ['WORKER'],
    };
    const resp = (await getIdentityList(params)) as { code?: number; rows?: { id: string; name: string }[] };
    if (resp?.code === 200) {
      sectionUserOpts.value = resp.rows || [];
    }
  } catch (error) {
    console.log(error);
  }
};

// 获取人员信息
const orgPersonDetailFunc = async () => {
  try {
    const resp = (await orgPersonDetail(personnelId.value as string)) as { code?: number; data?: unknown };
    if (resp?.code === 200) {
      traineeName.value = (resp?.data as { fullName?: string })?.fullName || '';
    }
  } catch (error) {
    console.log(error);
  }
};

const isEdit = ref(false);
const textType = inject('textType') as Ref<string>;
// 只读状态
const isReadonly = computed(() => textType?.value === 'details' || !isEdit.value);
onMounted(() => {
  if (textType?.value === 'archives') {
    // 此时personnelId就是身份证号码 来源是 人员档案
    // 实际上不会进入此判断 因为在人员档案中需要展示的是列表
  } else {
    if (props.isBatch) {
      isEdit.value = true;
      querySectionUserFunc();
    } else if (personnelId.value) {
      orgPersonDetailFunc();
      querySectionUserFunc();
      getDetail();
    }
  }
});

defineExpose({
  handleSave,
  loading,
});
</script>

<style lang="scss" scoped>
.h-personnel-education {
  height: calc(100vh - 72px);
}
.batch-mode {
  height: 65vh;
}
.hide-scrollbar {
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
}
// 单元格绘制右/下边线 避免双重边框
.grid-table {
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}
.grid-table > .cell {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
}
// 去除输入控件边框
:v-deep(.input-reset .el-input__inner) {
  text-align: center;
}
// 文本域同样无边框
:deep(textarea.el-textarea__inner) {
  box-shadow: none !important;
  border: none !important;
}
</style>
