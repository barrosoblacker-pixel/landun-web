<template>
  <div class="">
    <DefaultDialog :title="dialogTitle" destroy-on-close append-to-body width="50vw" v-model="dialogVisible" @close="dialogClosed">
      <div v-if="dialogType != 'detail'" class="dialog-content pad-b-30">
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="智能体名称" prop="name">
                <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <!-- TODO 暂无此字段 -->
              <el-form-item label="联网搜索" prop="isBeOnline">
                <el-select :fit-input-width="true" filter v-model="formInfo.isBeOnline" placeholder="请选择" clearable>
                  <el-option v-for="item in BE_ONLINE_OPTS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="引用知识库" prop="baseIds">
                <el-select :fit-input-width="true" filter v-model="formInfo.baseIds" placeholder="请选择" clearable multiple>
                  <el-option v-for="item in knowledgeOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="描述" prop="description">
                <el-input
                  maxlength="10000"
                  :rows="5"
                  :placeholder="descriptionPlaceholder"
                  show-word-limit
                  type="textarea"
                  v-model="formInfo.description" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="智能体介绍" prop="introduce">
                <el-input maxlength="50" :rows="2" placeholder="请使用一句话简要介绍" show-word-limit type="textarea" v-model="formInfo.introduce" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item tip="支持上传jpg、jpeg、png、文件格式，建议上传 100*100" prop="files">
                <FileUpload
                  :showTips="true"
                  :show-label="true"
                  :form-label="'封面图'"
                  :labelRequired="true"
                  :uploadType="'picture'"
                  :customModule="'static/knowledgeBase'"
                  :org-id="orgId || ''"
                  :project-id="projectId || ''"
                  v-model="formInfo.files"
                  :limit="1"
                  @change="handleFileChange"
                  class="w-full"
                  :fileType="['jpg', 'png', 'jpeg']">
                </FileUpload>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="排序" prop="sort">
                <el-input type="number" show-word-limit v-model="formInfo.sort" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="启用状态" prop="used">
                <el-select :fit-input-width="true" filter v-model="formInfo.used" placeholder="请选择" clearable>
                  <el-option v-for="item in USED_OPTS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <div v-if="dialogType == 'detail'" class="dialog-content">
        <el-row class="pb-6">
          <el-col :span="12">智能体名称：{{ formInfo.name || '-' }}</el-col>
          <el-col :span="12">启用状态：{{ formInfo.used ? '已启用' : '未启用' }}</el-col>
        </el-row>
        <!-- TODO 联网搜索 -->
        <el-row class="pb-6">
          <el-col :span="24">引用知识库：{{ formInfo.baseName }}</el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="24"
            >描述：
            <div class="preserve-newlines" v-html="formInfo.description"></div
          ></el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="24"
            >智能体介绍：
            <div class="preserve-newlines" v-html="formInfo.introduce || '-'"></div
          ></el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="12">
            封面图：
            <FileUpload :limit="1" :disabled="true" :showTips="false" :upload-type="'picture'" v-model="formInfo.files" />
          </el-col>
          <el-col :span="12">排序：{{ !formInfo.sort && formInfo.sort !== 0 ? '-' : formInfo.sort }}</el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="12">创建人：{{ formInfo.createBy ? formInfo.createBy.name : '-' }}</el-col>
          <el-col :span="12">创建时间：{{ formInfo.createTime }}</el-col>
        </el-row>
      </div>
      <template #footer v-if="dialogType != 'detail'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { agentAdd, agentUpdate, agentGetDetail } from '@/data/KnowledgeBase/agent';
import { knowledgeQueryList } from '@/data/KnowledgeBase/knowledgeBase';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { BE_ONLINE_OPTS, USED_OPTS } from '../constants';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const formInfo = ref({
  sort: 0,
});
const rules = {
  name: [{ required: true, message: '请输入智能体名称', trigger: 'blur' }],
  baseIds: [{ required: true, message: '请选择引用知识库', trigger: 'change' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }],
  introduce: [{ required: true, message: '请输入智能体介绍', trigger: 'blur' }],
  files: [{ required: true, message: '请上传封面图', trigger: 'change' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
  used: [{ required: true, message: '请选择启用状态', trigger: 'change' }],
};
const dialogTitle = ref('');
const dialogType = ref('');
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};

const descriptionPlaceholder =
  ref(`你是一个智能助手，请总结知识库的内容来回答问题，请列举知识库中的数据详细回答。当所有知识库内容都与问题无关时，你的回答必须包括“知识库中未找到您要的答案！”这句话。回答需要考虑聊天历史。
  以下是知识库：
  {knowledge}
  以上是知识库。`);

const emit = defineEmits(['refreshData']);

// 弹窗显示
function showDialog(row, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  queryKnowledgeOpts();
  if (row?.id) {
    getDataDetail(row.id);
  }
  dialogVisible.value = true;
}
// 获取详情
function getDataDetail(id) {
  agentGetDetail(id).then((res) => {
    console.log('agentGetDetail res ===>', res);
    let baseIds = [];
    let baseName = '';
    if (res?.data?.baseBoList && res?.data?.baseBoList.length) {
      res?.data.baseBoList.map((item, index) => {
        baseIds.push(item.id);
        baseName += `${index != 0 ? ',' : ''}${item.name}`;
      });
    }
    formInfo.value = {
      ...res?.data,
      baseIds: baseIds,
      baseName: baseName,
    };
  });
}
// 文件上传
const handleFileChange = (fileList) => {
  formInfo.value.files = fileList.map((item) => ({ ...item }));
};
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {
    sort: 0,
  };
}

// 获取知识库
const knowledgeOpts = ref([]);
const queryKnowledgeOpts = async () => {
  try {
    const res = await knowledgeQueryList({ name: '' });
    // console.log('knowledgeQueryList res ===>', res);
    if (res.code === 200 && res.data) {
      knowledgeOpts.value = res.data || [];
    } else {
      knowledgeOpts.value = [];
    }
  } catch (error) {
    console.error('获取知识库分类失败:', error);
    knowledgeOpts.value = [];
  }
};

// 提交
function submitForm() {
  formRef.value?.validate((valid) => {
    if (valid) {
      const params = {
        ...formInfo.value,
        fileIds: formInfo.value.files.map((item) => item.id),
        orgId: formInfo.value.orgId ? formInfo.value.orgId : orgId || '000000',
        projectId: formInfo.value.projectId ? formInfo.value.projectId : projectId || '000000',
      };

      console.log('submitForm params ===>', params);

      submitLoading.value = true;
      if (dialogType.value == 'edit') {
        agentUpdate(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        agentAdd(params)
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

defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.pad-t-30 {
  padding-top: 30px;
}
.pad-b-30 {
  padding-bottom: 30px;
}
.dialog-content {
  max-height: 60vh;
  overflow-y: auto;
  overflow-x: hidden;
}
.preserve-newlines {
  white-space: pre-wrap; /* 保留换行符并允许自动换行 */
}
</style>
