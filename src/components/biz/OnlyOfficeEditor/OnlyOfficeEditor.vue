<template>
  <!-- <div id="onlyoffice">Fallback text</div> -->
  <DocumentEditor
    ref="editorRef"
    id="docEditor"
    :onsubmit="onSubmit"
    :events_onDocumentReady="onDocumentReady"
    :events_onDocumentStateChange="onDocumentStateChange"
    :onLoadComponentError="onLoadComponentError"
    :documentServerUrl="documentServerUrl"
    :config="editorconfig" />
</template>
<script setup>
import { onMounted, ref, watch } from 'vue';
import { getFileUrlService } from '@/data/templateManageMent/templateManagement';
import { DocumentEditor } from '@onlyoffice/document-editor-vue';
import { defile } from '@/utils/jsencrypt';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useRoute } from 'vue-router';
//   import { uploadOss, getBase64Url } from "@/api/system/oss";
import { getBase64FromUrl } from './exportDoc';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
let documentServerUrl = import.meta.env.VITE_SERVICE_API + '/office/';
// const props = defineProps({
//   config: {
//     type: Object,
//     default: null,
//   },
//   model: {
//     type: String,
//     default: '模板',
//   },
// });

const onSubmit = (event) => {
  console.log(event, 'event');
  // console.log(docEditorInstance.value, 'docEditorInstance');
};

const editorRef = ref(null);
//http://47.97.74.235:8100/
// let pdfUrl = 'https://blueshield-prod-file.oss-cn-beijing.aliyuncs.com/2025/06/10/3593709bc61341d08b5d88807767a807.pdf';
let initDocxUrl =
  'https://blueshield-cloud-dev.oss-cn-beijing.aliyuncs.com/buleshield/6f785b873f134c7f890f028af1e4867a/121c0d72094347b381d78a9d1077c1e0/FIREPREVTECH_UPLOAD/20251220/d8d9f16339a043fb93ed40db499ef59b.docx';
let key = 'onlyOffice_' + userIdentity.value.id + '_' + String(Date.now());

let editorconfig = ref({
  //编辑器配置项
  type: 'desktop',
  width: '100%',
  height: '100%',
  documentType: 'word',
  document: {
    fileType: 'docx',
    key,
    title: '新建文档',
    url: initDocxUrl,
    // url:pdfUrl,
    permissions: {
      //文档权限
      download: false, //下载
      edit: true, //编辑
      fillForms: true, //审阅
      print: true, //打印
      chat: false, //聊天
    },
  },
  editorConfig: {
    callbackUrl: `${import.meta.env.VITE_SERVICE_API}${import.meta.env.VITE_APP_BASE_API}/onlyOffice/docx/save`,
    lang: 'zh-CN',
    coEditing: {
      mode: 'fast',
      change: true,
    },
    customization: {
      // "toolbarNoTabs": true,
      // 'rightLabel':false,
      autosave: true,
      forcesave: true,
      hideRightMenu: true,
      compactFooter: true,
      compactToolbar: true,
      comments: true, //评论/批注
      feedback: false, //反馈
      help: false, //帮助
      history: false, //历史
      toolbarNoClose: true,
      toolbarSeparator: true,
      moreActions: false,
      ui: {
        hideAboutButton: true,
      },
    },

    user: {
      // "id": userId, //用户ID
      // "name": userName //用户全名称
    },
  },
});
// let isChange = false;
/**
 * 初始化文档配置
 * @param {config-type } 访问文档的平台类型
 *
 */
let curConfig = {};
let isChange = false;
async function initDocxConfig(config) {
  //初始化文档
  isChange = false;
  curConfig = config;
  key = 'onlyOffice_' + userIdentity.value.id + '_' + String(Date.now());
  let { fileType, title, fileInfo, type, model, documentType, module } = config || {};
  uploadModule.value = module || route.query?.officeModule || route.name;
  let fileUrl = fileInfo?.filePath ? defile(fileInfo?.filePath) : null;
  // console.log(fileUrl, 'fileUrl', config);

  editorconfig.value = {
    //编辑器配置项
    type: type || 'desktop',
    width: '100%',
    height: '100%',
    documentType: documentType || 'word',
    document: {
      fileType: fileType || 'docx',
      key,
      title: title || '新建文档',
      url: fileUrl || initDocxUrl,
      // url:pdfUrl,
      permissions: {
        //文档权限
        chat: false, //聊天
        comment: true,
        copy: true,
        commentGroups: {
          edit: ['Group2', ''],
          remove: [''],
          view: '',
        },
        deleteCommentAuthorOnly: false,
        download: false,
        edit: model ? model == 'edit' : true, //是否为编辑状态
        editCommentAuthorOnly: true, //是否只能编辑自己的评论
        fillForms: true,
        modifyContentControl: true,
        modifyFilter: true,
        print: false,
        protect: true,
        review: false,
        reviewGroups: [''],
        userInfoGroups: [''],
      },
    },
    editorConfig: {
      // callbackUrl: `https://jiangdaokeji.cn/dev-api/system/onlyOffice/docx/save`,
      callbackUrl: getOnlyOfficeCallbackUrl(uploadModule.value, title || '新建文档'),
      lang: 'zh-CN',
      coEditing: {
        mode: 'fast',
        change: true,
      },
      customization: {
        // "toolbarNoTabs": true,
        // 'rightLabel':false,
        about: false,
        autosave: true,
        forcesave: true, //强制保存
        hideRightMenu: true,
        compactFooter: true,
        compactToolbar: false,
        comments: true, //评论/批注
        feedback: false, //反馈
        help: false, //帮助
        history: false, //历史
        toolbarNoClose: true,
        toolbarSeparator: true,
        moreActions: false,
        customer: {
          address: '南京',
          info: '',
          logo: '',
          logoDark: '',
          mail: '',
          name: '匠道',
          phone: '',
          www: '',
        },
        ui: {
          hideAboutButton: true,
        },
      },
      user: {
        id: userIdentity.value.id || '', //用户ID
        name: userIdentity.value.name || '', //用户全名称
      },
    },
  };
}
// initDocxConfig()
//获取文件对象
/**
 *
 * @param {isModel}  是否为模板为false时直接返回上传后的文件对象
 * @param {modelData} 模板数据
 * @param {fileName}  文件名称
 * @param {callBack}  导出回调
 */
const route = useRoute();
let uploadModule = ref(route.query?.officeModule || route.name);

function getOnlyOfficeCallbackUrl(module, fileName) {
  const params = new URLSearchParams({
    key,
    storageType: '2',
    module: String(module || ''),
    fileName: fileName || '新建文档',
  });
  return `${import.meta.env.VITE_SERVICE_API}${import.meta.env.VITE_APP_BASE_API}/onlyOffice/callback?${params.toString()}`;
}
// 获取文件对象
async function getFileObj() {
  let fileObj = null;
  //relationId档案编号-当初始文件非底板文件时接口返回
  let params = {
    key,
    storageType: '2',
    relationId: curConfig?.relationId || null,
    module: uploadModule.value,
    fileName: curConfig?.title || '新建文档',
  };
  if (isChange) {
    let res = await getFileUrlService(params);
    if (res?.data?.sysFile?.filePath) {
      let base64Url = await getBase64FromUrl(defile(res.data.sysFile.filePath));
      fileObj = { ...res.data.sysFile, base64Url };
    } else {
      ElMessage.warning('未获取到文件！请点击编辑器保存后重试！');
      return;
      // if (isChange) {
      //   ElMessage.error('文档已更改但未保存！请点击文档保存按钮！');
      //   return;
      // }
    }
    return fileObj;
  } else {
    // 若未更改文件直接返回原文件对象
    if (curConfig?.fileInfo) {
      return curConfig?.fileInfo;
    } else {
      ElMessage.warning('不可保存空文件!');
      return;
    }
  }
}
function onDocumentStateChange() {
  isChange = true;
}
const docEditorInstance = ref(null);
function onDocumentReady() {
  docEditorInstance.value = window.DocEditor.instances['docEditor'];

  // documentEditor.showMessage("Welcome to ONLYOFFICE Editor!")
}

function onLoadComponentError(errorCode) {
  switch (errorCode) {
    case -1: // Unknown error loading component
      break;

    case -2: // Error load DocsAPI from http://documentserver/
      break;

    case -3: // DocsAPI is not defined
      break;
  }
}

defineExpose({
  initDocxConfig,
  getFileObj,
});
onMounted(() => {});

watch(
  () => editorRef.value,
  () => {},
  { immediate: true }
);
</script>

<style scoped>
/* 添加一些样式 */
</style>
