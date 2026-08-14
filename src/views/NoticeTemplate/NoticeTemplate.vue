<template>
  <div class="w-full h-full flex">
    <div class="w-12% h-full border-r" v-loading="loading">
      <div class="p-4">
        <el-menu :default-active="selectedModel" class="el-menu-vertical-demo" v-model="selectedModel">
          <el-menu-item :index="item" v-for="(item, index) in modelList" :key="index" @click="handleSelectModel(item)">
            <el-tooltip effect="dark" :content="item" placement="top">
              <div class="name-truncate">{{ item }}</div>
            </el-tooltip>
          </el-menu-item>
        </el-menu>
      </div>
    </div>
    <div class="w-12% h-full border-r p-4" v-loading="loading">
      <el-menu :default-active="selectedTitle" class="h-[90%]" v-model="selectedTitle">
        <el-menu-item :index="item" v-for="(item, index) in titleList" :key="index" class="pr-2" @click="handleSelectTitle(item)">
          <el-tooltip effect="dark" :content="item" placement="top">
            <div class="name-truncate">{{ item }}</div>
          </el-tooltip>
        </el-menu-item>
      </el-menu>
    </div>
    <div class="flex-1 pt-6" v-loading="infoLoading">
      <el-scrollbar>
        <div v-for="item in list" :key="item.id" class="px-[100px] mb-5">
          <div class="flex justify-between items-center mb-2">
            <div>{{ `${item.name}` }}</div>
            <div>
              <el-button class="mr-5" link type="primary" @click="handleEdit('preview', item)">预览 </el-button>
              <el-button link type="primary" @click="handleEdit('edit', item)">编辑 </el-button>
            </div>
          </div>
          <div class="flex flex-col">
            <div class="text-12px text-[#999999]">{{ `${item.remark}；` }}</div>
            <div class="min-h-25 rounded-lg mt-2 p-4 whitespace-pre-line" style="border: 1px solid var(--el-border-color)">
              <div class="leading-7" v-html="formatContent(item.content)"></div>
            </div>
          </div>
        </div>
      </el-scrollbar>
    </div>
    <DefaultDialog
      :lock-scroll="false"
      :title="dialogObjAudit.dialogTitle"
      v-model="dialogObjAudit.dialogVisible"
      width="38%"
      destroy-on-close
      style="min-height: 60%">
      <div v-loading="addLoading" v-if="dialogType === 'edit'">
        <div class="mb-3">
          <div class="pb-3">通知内容</div>
          <JDEditor style="height: 300px" :show-tool-bar="false" v-model="noticeContent.content" />
          <!-- <div class="min-h-30 rounded-lg mt-2 p-4" style="border: 1px solid var(--el-border-color)"> -->
          <!-- <div
            ref="editorRef"
            class="min-h-30 rounded-lg mt-2 p-4"
            style="border: 1px solid var(--el-border-color); white-space: pre-line; line-height: 1.7"
            contenteditable="true"
            :placeholder="'请输入内容...'"
            @input="handleInput"
            @focus="saveSelection"
            @blur="restoreSelection"
            v-html="formatContent(noticeContent.content)"></div> -->
          <!-- </div> -->
        </div>
        <div>
          <span>可配置字段</span>
          <div class="pt-3 grid w-full grid-cols-4 gap-3 flex-wrap">
            <el-tag class="max-w-45 h-7" v-for="item in noticeContent?.fields" :key="item.name" :type="'info'" effect="light" round>
              <span class="text-sm flex-1 border-r"> {{ item.name }}</span>
              <el-button link type="primary" @click="copyText(item.name)">复制</el-button>
            </el-tag>
          </div>
        </div>
      </div>
      <div
        id="previewContent"
        v-loading="addLoading"
        class="details-box whitespace-pre-line leading-7 min-h-40 preview-content"
        v-html="previewContent()"
        v-else></div>
      <template #footer v-if="!addLoading && dialogType !== 'preview'">
        <el-button @click="closeDialog" class="mr-5">取消</el-button>
        <el-button type="primary" @click="submitForm(formRef)">保存</el-button>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import JDEditor from '@/components/biz/JDEditor.vue';
import { ref, onMounted, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getModelList, getTitleList, getNoticeTemplateList, getNoticeTemplateInfo, editNoticeTemplate } from '@/data/NoticeTemplate/NoticeTemplate';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const addLoading = ref(false);
const infoLoading = ref(false);
const modelList = ref([]);
const titleList = ref([]);
const list = ref([]);
const dialogType = ref('');
const noticeContent = ref({});
const selectedModel = ref('');
const selectedTitle = ref('');
const dialogObjAudit = reactive({
  dialogVisible: false,
  dialogTitle: '',
});

const pastedContent = ref('');
const handleEdit = (type, item) => {
  dialogType.value = type;
  const titleMap = {
    edit: '编辑模板',
    preview: '预览',
  };
  dialogObjAudit.dialogTitle = titleMap[type] || '';
  dialogObjAudit.dialogVisible = true;
  viewNoticeTemplateInfo(item);
};

const submitForm = async () => {
  const obj = {
    ...noticeContent.value,
    content: pastedContent.value ? pastedContent.value : noticeContent.value.content,
  };
  await editNoticeTemplate(obj).then(() => {
    ElMessage.success('编辑成功!');
    dialogObjAudit.dialogVisible = false;
    getList(selectedTitle.value, selectedModel.value);
  });
};

// function htmlToTemplate(html) {
//   const modifiedHtml = html.replace(/(\$点击查看\$)/g, '$1<br>');
//   if (modifiedHtml.includes('通知')) {
//     noticeContent.value.content = modifiedHtml.replace(/<(?!br\s*\/?)[^>]+>/g, '').replace(/&nbsp;/g, ' ');
//     return noticeContent.value.content;
//   } else {
//     return modifiedHtml;
//   }
// }

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // $& 表示匹配到的内容本身
}

const closeDialog = () => {
  dialogObjAudit.dialogVisible = false;
  noticeContent.value = {};
};

// 获取通知模板详情
const viewNoticeTemplateInfo = async (value) => {
  addLoading.value = true;
  const { data } = await getNoticeTemplateInfo(value);
  if (data) {
    noticeContent.value = data;
  }
  if (noticeContent.value && noticeContent.value.fields && dialogType.value === 'preview') {
    let content = noticeContent.value.content || '';
    let clickViewData = '';
    // 先找到 $点击查看$ 对应的数据
    noticeContent.value.fields.forEach((item) => {
      if (item.name === '$点击查看$') {
        clickViewData = item.data;
      }
      const escapedName = escapeRegExp(item.name);
      const regex = new RegExp(escapedName, 'g');
      content = content.replace(regex, item.data);
    });
    // 动态为 $点击查看$ 对应的数据添加样式
    if (clickViewData) {
      const regex = new RegExp(escapeRegExp(clickViewData), 'g');
      content = content.replace(regex, `<span style="color: #409eff; text-decoration: underline;">${clickViewData}</span>`);
    }
    noticeContent.value.content = content;
  }
  addLoading.value = false;
};

const previewContent = () => {
  return noticeContent.value?.content || '';
};

// 处理输入事件
// const handleInput = (event) => {
//   pastedContent.value = event.target.innerHTML;
//   htmlToTemplate(pastedContent.value);
// };

// 复制配置字段
const copyText = async (text) => {
  // 步骤1：将 $...$ 高亮为蓝色 span
  const htmlContent = text.replace(/(\$[^$]+\$)/g, '<span style="color:#409EFF;">$1</span>');
  // 步骤2：构建 ClipboardItem，同时包含 plain text 和 html
  const clipboardItem = new ClipboardItem({
    'text/plain': new Blob([text], { type: 'text/plain' }),
    'text/html': new Blob([htmlContent], { type: 'text/html' }),
  });
  try {
    await navigator.clipboard.write([clipboardItem]);
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const handleSelectModel = (item) => {
  selectedModel.value = item;
  getNoticeTemplateTitleList(item);
};
const handleSelectTitle = (item) => {
  selectedTitle.value = item;
  getList(item);
};

const formatContent = (content) => {
  if (content) {
    const highlighted = content.replace(/\$.*?\$/g, '<span style="color:#409EFF">$&</span>');
    return highlighted;
  }
};

const getList = async (title, model) => {
  infoLoading.value = true;
  const { data } = await getNoticeTemplateList({ title: title ? title : undefined, model });
  list.value = data;
  infoLoading.value = false;
};

// 获取通知模板模块列表
const getNoticeTemplateModelList = () => {
  wrapLoading(async () => {
    const { data } = await getModelList();
    modelList.value = (data || [])[0] ? data : [];
    if (modelList.value?.length > 0) {
      selectedModel.value = modelList.value[0];
      getNoticeTemplateTitleList(selectedModel.value);
    }
  });
};

// 获取通知模板标题列表
const getNoticeTemplateTitleList = (selectedModel) => {
  wrapLoading(async () => {
    const { data } = await getTitleList(selectedModel);
    titleList.value = (data || [])[0] ? data : [];
    if (titleList.value?.length > 0) {
      selectedTitle.value = titleList.value[0];
      getList(selectedTitle.value, selectedModel);
    } else {
      titleList.value = [];
      selectedTitle.value = '';
      getList(null, selectedModel);
    }
  });
};

onMounted(() => {
  getNoticeTemplateModelList();
});
</script>

<style scoped>
:deep(.el-main) {
  padding: 0 !important;
}
:deep(.el-tag__content) {
  display: flex;
  justify-content: space-between;
  width: 100%;
}
:deep(.el-menu-item) {
  height: 40px;

  /* 选中状态背景色 */
  /* &.is-active {
    background-color: var(--el-color-primary-light-9);
  } */
}
.name-truncate {
  display: inline-block;
  /* max-width: 180px; */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.is-active {
  color: var(--el-menu-active-color);
}
.is-activeHover:hover {
  background-color: var(--el-color-primary-light-9);
  /* color: var(--el-menu-active-color); */
}
:global(.my-custom-popover) {
  min-width: 70px !important;
}
.el-button + .el-button {
  margin-left: 0px;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
.el-menu {
  border-right: 0px;
}
.details-box {
  margin: 15px 0;
  padding: 16px;
  border-radius: 10px;
  background-color: #f8f9fa;
}
.preview-content {
  color: #606266;
  font-size: 14px;
  line-height: 1.8;
}
</style>
