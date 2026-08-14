<template>
  <div class="">
    <!-- 班组教育 -->
    <DefaultDialog :title="dialogTitle" destroy-on-close append-to-body width="45vw" v-model="dialogVisible" @close="dialogClosed">
      <el-scrollbar height="500px">
        <div style="overflow-x: hidden; padding-right: 10px">
          <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="名称" prop="name">
                  <el-input disabled maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="网格区域" prop="gridId">
                  <GridAreaSelect v-model="formInfo.gridId" :params="gridOptionParams" :disabled="dialogType == 'detail'" style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="施工队伍" prop="teamId">
                  <el-select
                    :fit-input-width="true"
                    @change="updateTeam"
                    :disabled="dialogType == 'detail'"
                    filter
                    v-model="formInfo.teamId"
                    placeholder="请选择"
                    clearable>
                    <el-option v-for="item in teamOpts" :key="item.id" :label="item.crewName" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="施工班组" prop="groupId">
                  <el-select
                    :fit-input-width="true"
                    :disabled="dialogType == 'detail'"
                    @change="updateGroup"
                    filter
                    v-model="formInfo.groupId"
                    placeholder="请选择"
                    clearable>
                    <el-option v-for="item in groupOpts" :key="item.id" :label="item.crewName" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="教育日期" prop="educationDate">
                  <el-date-picker
                    :disabled="dialogType == 'detail'"
                    :disabled-date="disabledDate"
                    v-model="formInfo.educationDate"
                    value-format="YYYY-MM-DD"
                    type="date"
                    placeholder="选择日期"
                    @change="updateEduDate"
                    style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="教育地点" prop="address">
                  <el-input :disabled="dialogType == 'detail'" maxlength="50" show-word-limit v-model="formInfo.address" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="教育人" prop="peopleName">
                  <el-input :disabled="dialogType == 'detail'" maxlength="50" show-word-limit v-model="formInfo.peopleName" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item :disabled="dialogType == 'detail'" label="教育人数" prop="peopleNum">
                  <div class="flex gap-1 w-full">
                    <el-select
                      @change="updateWorker"
                      :fit-input-width="true"
                      :disabled="dialogType == 'detail'"
                      style="width: 300px"
                      filter
                      multiple
                      v-model="formInfo.educatedPeopleIds"
                      placeholder="请选择"
                      clearable>
                      <el-option v-for="item in workerOpts" :key="item.id" :label="item.fullName" :value="item.id" />
                    </el-select>
                    <el-input
                      maxlength="50"
                      show-word-limit
                      disabled
                      style="flex: 1"
                      v-model.number="formInfo.peopleNum"
                      :min="1"
                      type="number"
                      placeholder="请选择人员">
                      <template #suffix> 人 </template>
                    </el-input>
                  </div>
                </el-form-item>
              </el-col>
              <!-- 照片/视频/音频  -->
              <el-col :span="24">
                <el-form-item prop="files">
                  <div class="upload-group">
                    <!-- 照片 + 视频 -->
                    <el-row :gutter="20">
                      <el-col :span="24">
                        <div class="upload-item">
                          <div class="upload-label">照片/视频 <span class="format-tip">仅支持上传/jpeg/jpg/png/mp4格式</span></div>
                          <div class="upload-content">
                            <div v-if="dialogType === 'detail' && (!formInfo?.files || formInfo.files.length === 0)">
                              <el-empty class="w-[150px]" :image-size="110" description="暂无数据"></el-empty>
                            </div>
                            <FileUpload
                              v-else
                              class="w-full"
                              multiple
                              :upload-type="'picture'"
                              :labelRequired="true"
                              :limit="dialogType === 'detail' ? formInfo?.files?.length || 0 : 999"
                              :file-type="['mp4', 'jpg', 'jpeg', 'png']"
                              v-model="formInfo.files"
                              :disabled="dialogType === 'detail'">
                              <!-- 上传按钮 -->
                              <template #default>
                                <div class="upload-btn-box" v-if="dialogType != 'detail'">
                                  <el-icon color="#dce3ec" size="30"><UploadFilled /></el-icon>
                                  <div class="upload-text">点击上传</div>
                                </div>
                              </template>

                              <template #file="{ file }">
                                <div class="ele-upload-list__item-content w-full flex gap-x-24px overflow-hidden">
                                  <img :src="getCustomPreviewUrl(file)" class="el-upload-list__item-thumbnail" alt="" />
                                  <div class="el-upload-list__item-actions">
                                    <span
                                      class="el-upload-list__item-preview"
                                      @click.stop="isVideo(file.filePath) ? playVideo(file.filePath) : handlePreview(file?.filePath)">
                                      <img style="width: 25px" v-if="isVideo(file.filePath)" :src="PlayBtn" alt="播放" />
                                      <el-icon v-else><ZoomIn /></el-icon>
                                    </span>

                                    <span v-if="dialogType != 'detail'" class="el-upload-list__item-delete" @click.stop="handleDelete(file)">
                                      <el-icon><Delete /></el-icon>
                                    </span>
                                  </div>
                                </div>
                              </template>
                            </FileUpload>
                          </div>
                        </div>
                      </el-col>
                    </el-row>

                    <!-- 音频 -->
                    <el-row :gutter="20" class="mt-15px">
                      <el-col :span="12">
                        <div class="upload-item">
                          <div class="upload-label">音频 <span class="format-tip">仅支持上传/mp3格式</span></div>
                          <div class="upload-content">
                            <div v-if="dialogType === 'detail' && (!formInfo?.audioList || formInfo.audioList.length === 0)" style="color: #999">
                              <el-empty class="w-[150px]" :image-size="110" description="暂无数据"></el-empty>
                            </div>

                            <FileUpload
                              v-else
                              :limit="dialogType === 'detail' ? formInfo?.audioList?.length || 0 : 999"
                              class="w-full"
                              :upload-type="'picture'"
                              multiple
                              :file-type="['mp3']"
                              v-model="formInfo.audioList"
                              :disabled="dialogType === 'detail'">
                              <template #default>
                                <div class="upload-btn-box" v-if="dialogType != 'detail'">
                                  <el-icon color="#dce3ec" size="30"><UploadFilled /></el-icon>
                                  <div class="upload-text">点击上传</div>
                                </div>
                              </template>

                              <template #file="{ file }">
                                <div
                                  class="ele-upload-list__item-content w-full flex gap-x-24px overflow-hidden"
                                  style="
                                    width: 100%;
                                    height: 100%;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    background: #fafbfb;
                                    cursor: pointer;
                                  "
                                  @click="playAudio(file.filePath)">
                                  <img :src="audioIcon" style="width: 40px; height: 40px; object-fit: contain" alt="音频" />
                                  <div class="el-upload-list__item-actions">
                                    <span class="el-upload-list__item-preview" @click.stop="playAudio(file.filePath)">
                                      <el-icon v-if="isAudioPlaying && currentPlayingAudio === file.filePath" size="25" color="#fff">
                                        <VideoPause />
                                      </el-icon>
                                      <img v-else style="width: 25px" :src="PlayBtn" alt="播放" />
                                    </span>

                                    <span v-if="dialogType != 'detail'" class="el-upload-list__item-delete" @click.stop="handleAudioDelete(file)">
                                      <el-icon><Delete /></el-icon>
                                    </span>
                                  </div>
                                </div>
                              </template>
                            </FileUpload>
                          </div>
                        </div>
                      </el-col>
                    </el-row>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-scrollbar>

      <template #footer v-if="dialogType != 'detail'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 视频播放 -->
    <PlayVideoComponent ref="PlayVideoComponentRef" />

    <!-- 音频播放 -->
    <audio ref="audioRef" @ended="handleAudioEnded" controls style="display: none"></audio>
  </div>
</template>
<script setup>
import audioIcon from '@/assets/icons/audioIcon.svg?url';
import PlayBtn from '@/assets/images/VideoPlay.png';
import PlayVideoComponent from '@/components/biz/playVideoComponent.vue';
import { handlePreview } from '@/utils/file';
import { defile } from '@/utils/jsencrypt';
import { computed, ref, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { detailPreClassEduService, addPreClassEduService, editPreClassEduService } from '@/data/safetyEducation/index';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import dayjs from 'dayjs';
import { queryContractionTeam } from '@/data/EmergencyResources/EmergencyCrew';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import GridAreaSelect from '@/components/biz/GridAreaSelect.vue';
import { UploadFilled, ZoomIn, Delete, VideoPause } from '@element-plus/icons-vue';
import { getWorkCrewList } from '@/data/bidSectionGroup/bidSectionGroup';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
let { userIdentity } = storeToRefs(useUserStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
let formInfo = ref({});
const gridOptionParams = computed(() => {
  const { orgId, projectId } = sectionInfo;
  const currentOrgId = formInfo.value?.orgId || orgId;

  return {
    orgId: currentOrgId,
    projectId: formInfo.value?.projectId || projectId,
    orgIds: currentOrgId ? [currentOrgId] : [],
  };
});
// 日期禁用
const disabledDate = (time) => {
  const today = new Date().setHours(0, 0, 0, 0);
  const timeValue = time.getTime();
  return timeValue > today;
};
const PlayVideoComponentRef = ref(null);

// 音频播放用 ref
const audioRef = ref(null);
const currentPlayingAudio = ref('');
const isAudioPlaying = ref(false);

// 教育人数校验
// const validatePassNum = (rule, value, callback) => {
//   const regex = /^[1-9]\d*$/;
//   if (regex.test(value)) {
//     callback();
//   } else {
//     callback(new Error('教育人数必须为大于0的正整数!'));
//   }
// };

// 校验视频和音频
const checkHasFile = (rule, value, callback) => {
  const hasImage = formInfo.value.files && formInfo.value.files.length > 0;
  const hasAudio = formInfo.value.audioList && formInfo.value.audioList.length > 0;

  if (hasImage || hasAudio) {
    callback();
  } else {
    callback(new Error('请至少上传 照片/视频 或 音频中的一项'));
  }
};
const rules = {
  name: [
    {
      required: true,
      message: '请输入名称',
      trigger: 'change',
    },
  ],
  gridId: [
    {
      required: true,
      message: '请选择网格区域',
      trigger: 'change',
    },
  ],
  teamId: [
    {
      required: true,
      message: '请选择施工队伍',
      trigger: 'change',
    },
  ],
  groupId: [
    {
      required: true,
      message: '请选择施工班组',
      trigger: 'blur',
    },
  ],
  educationDate: [
    {
      required: true,
      message: '请选择教育日期',
      trigger: 'change',
    },
  ],
  peopleName: [
    {
      required: true,
      message: '请输入',
      trigger: 'change',
    },
  ],
  peopleNum: [
    {
      type: 'number',
      required: true,
      message: '请选择教育人数',
      trigger: 'change',
    },
    // { validator: validatePassNum, trigger: 'blur' },
  ],
  files: [{ required: true, validator: checkHasFile, trigger: 'change' }],
  address: [{ required: true, message: '请输入教育地点', trigger: 'blur' }],
};

const titleMap = {
  edit: '编辑班组教育',
  detail: '详情',
  add: '新增班组教育',
};
// 当前标段信息
let sectionInfo = {};
const dialogType = ref('');
function showDialog(row, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  sectionInfo = getCurOrgAndProjectId(2);
  if (row?.id) {
    getDataDetail(row.id);
  } else {
    querySectionUserFunc();
    getTeamOpts();
    formInfo.value.peopleName = userIdentity.value?.name;
  }
  dialogVisible.value = true;
}

// 获取详情
function getDataDetail(id) {
  detailPreClassEduService({ id }).then((res) => {
    formInfo.value = res?.data || {};
    formInfo.value.audioList = res?.data?.audioFiles || [];
    getTeamOpts(1);
    querySectionUserFunc();
    getWorkerOpts(formInfo.value.teamId, formInfo.value.groupId);
  });
}
// 施工队伍更新
function updateTeam(val) {
  formInfo.value.educatedPeopleIds = [];
  workerOpts.value = [];
  formInfo.value.groupId = null;
  let res = teamOpts.value.find((item) => item.id == val);
  groupOpts.value = res?.children ? res?.children : [];
  formInfo.value.teamName = res?.crewName || null;
}
function updateGroup(val) {
  formInfo.value.educatedPeopleIds = [];
  workerOpts.value = [];
  let res = groupOpts.value.find((item) => item.id == val);
  formInfo.value.teamName = res?.crewName || null;
  if (formInfo.value.educationDate && formInfo.value.teamName) {
    let time = dayjs(formInfo.value.educationDate).format('YYYYMMDD');
    formInfo.value.name = time + '-' + formInfo.value.teamName + '-班组教育';
  }
  getWorkerOpts(formInfo.value.teamId, formInfo.value.groupId);
}
function updateEduDate() {
  if (formInfo.value.educationDate && formInfo.value.teamName) {
    let time = dayjs(formInfo.value.educationDate).format('YYYYMMDD');
    formInfo.value.name = time + '-' + formInfo.value.teamName + '-班组教育';
  }
}
const workerOpts = ref([]);
// 获取班组下人员
function getWorkerOpts(constructionId, teamId) {
  queryContractionTeam({
    constructionId,
    teamId,
  }).then((res) => {
    workerOpts.value = res.data || [];
  });
}
function updateWorker() {
  formInfo.value.peopleNum = formInfo.value.educatedPeopleIds?.length || 0;
}
let sectionUserOpts = ref([]);
// 获取当前标段下的人员
const querySectionUserFunc = () => {
  let { orgId } = sectionInfo;
  getIdentityList({ orgId: formInfo.value?.orgId || orgId, approveStatus: 'APPROVAL', status: 'ACTIVE' }).then((res) => {
    sectionUserOpts.value = res.rows;
  });
};

const teamOpts = ref([]);
const groupOpts = ref([]);
// 获取施工队伍
function getTeamOpts(type) {
  let { orgId } = sectionInfo;
  getWorkCrewList({ orgId: formInfo.value?.orgId || orgId, status: true }).then((res) => {
    teamOpts.value = res.data || [];
    if (type == 1) {
      groupOpts.value = teamOpts.value.find((item) => item.id == formInfo.value.teamId)?.children;
    }
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
  if (audioRef.value) {
    audioRef.value.pause();
    isAudioPlaying.value = false;
    currentPlayingAudio.value = '';
  }
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      submitLoading.value = true;
      if (dialogType.value == 'edit') {
        editPreClassEduService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        addPreClassEduService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      }
    }
  });
}
function createParams() {
  let { orgId, projectId } = sectionInfo;
  let params = { ...formInfo.value, orgId: formInfo.value.orgId || orgId, projectId: formInfo.value.projectId || projectId };
  params.fileIds = (formInfo.value.files ?? []).map((item) => item.id);
  params.audioList = (formInfo.value.audioList ?? []).map((item) => item.id);
  return params;
}

const getCustomPreviewUrl = (file) => {
  const filePath = file?.filePath || file?.url || '';
  if (!filePath) return '';
  try {
    const realUrl = defile(filePath);
    const ext = realUrl.split('.').pop()?.toLowerCase();
    if (['mp4', 'mov', 'm4v'].includes(ext || '')) {
      return realUrl + '?x-oss-process=video/snapshot,t_1000,m_fast';
    }

    return realUrl;
  } catch (err) {
    console.warn('解密文件路径失败，使用原路径', filePath, err);
    return filePath;
  }
};

const handleDelete = (file) => {
  const index = formInfo.value.files.findIndex((item) => item.id === file.id);
  if (index > -1) {
    formInfo.value.files.splice(index, 1);
  }
};

// 音频删除
const handleAudioDelete = (file) => {
  const index = formInfo.value.audioList.findIndex((item) => item.id === file.id);
  if (index > -1) {
    formInfo.value.audioList.splice(index, 1);
  }
};

const isVideo = (filePath) => {
  if (!filePath) return false;
  const ext = defile(filePath).split('.').pop()?.toLowerCase();
  return ['mp4', 'mov', 'm4v'].includes(ext || '');
};

// 视频播放
function playVideo(url) {
  PlayVideoComponentRef.value.showDialog(url);
}

// 播放音频
const playAudio = (filePath) => {
  if (!filePath) {
    ElMessage.warning('音频地址不存在');
    return;
  }

  const audio = audioRef.value;
  if (!audio) return;

  // 如果点击的是当前正在播放的音频，则切换播放/暂停状态
  if (currentPlayingAudio.value === filePath) {
    if (isAudioPlaying.value) {
      audio.pause();
      isAudioPlaying.value = false;
    } else {
      audio.play();
      isAudioPlaying.value = true;
    }
    return;
  }

  // 如果是新的音频
  const realUrl = defile(filePath);
  audio.src = realUrl;
  currentPlayingAudio.value = filePath;
  audio.play();
  isAudioPlaying.value = true;
};

// 音频播放结束回调
const handleAudioEnded = () => {
  isAudioPlaying.value = false;
  currentPlayingAudio.value = '';
};
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.upload-group {
  width: 100%;
}
.upload-item {
  width: 100%;
}
.upload-label {
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
  font-weight: 500;
}
.format-tip {
  font-size: 12px;
  color: #999;
  margin-left: 6px;
  font-weight: normal;
}
.upload-btn-box {
  width: 120px;
  background: #fafbfb;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.upload-text {
  font-size: 12px;
  color: #1892ff;
  margin-top: 4px;
}
</style>
