<template>
  <div style="border: 1px solid #ccc; border-radius: 6px; overflow: hidden; width: 100%">
    <Toolbar v-if="showToolBar" style="border-bottom: 1px solid #ccc" :editor="editorRef" :defaultConfig="toolbarConfig" />
    <Editor
      :class="{ 'is-disabled': props.disabled }"
      :style="editorStyle"
      v-model="editorContent"
      :defaultConfig="editorConfig"
      @onCreated="handleCreated" />
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount, shallowRef, computed } from 'vue';
import '@wangeditor/editor/dist/css/style.css'; // 引入 css
import { storeToRefs } from 'pinia';
import { Editor, Toolbar } from '@wangeditor/editor-for-vue';
import { useUserStore } from '@/store/userStore';
import { ClientType } from '@/enums/auth';
import { clientId, language } from '@/constants/app';
import { useRoute } from 'vue-router';
import { defile } from '@/utils/jsencrypt';
const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  // 编辑器图片上传服务
  request: {
    type: String,
    default: '/file/upload',
  },
  // 只读开关
  readOnly: {
    type: Boolean,
    default: false,
  },
  // 文件上传orgId
  orgId: {
    type: String,
    default: '',
  },
  // 文件上传projectId
  projectId: {
    type: String,
    default: '',
  },
  // 是否显示工具栏
  showToolBar: {
    type: Boolean,
    default: true,
  },
  // 禁用样式
  disabled: {
    type: Boolean,
    default: false,
  },
  // 编辑器样式
  editorStyle: {
    type: Object,
    default: () => ({
      height: '500px',
      overflow: 'hidden',
    }),
  },
});

const emits = defineEmits(['update:modelValue']);
const editorRef = shallowRef();
// 外部传递进来的数据变化
const editorContent = computed({
  get() {
    return props.modelValue ? props.modelValue : '';
  },
  set(val) {
    // 去除默认br符
    let str = '';
    if (val != '<p><br></p>') {
      str = val;
    } else {
      str = '';
    }
    emits('update:modelValue', str);
  },
});
// 工具栏配置项
const toolbarConfig = {
  // 工具栏key
  toolbarKeys: [
    // 菜单 key
    'headerSelect',
    'bold', // 加粗
    'italic', // 斜体
    'through', // 删除线
    'underline', // 下划线
    'bulletedList', // 无序列表
    'numberedList', // 有序列表
    'color', // 文字颜色
    'insertLink', // 插入链接
    'fontSize', // 字体大小
    'lineHeight', // 行高
    'uploadImage', // 上传图片
    'delIndent', // 缩进
    'indent', // 增进
    'deleteImage', //删除图片
    'divider', // 分割线
    'insertTable', // 插入表格
    'justifyCenter', // 居中对齐
    'justifyJustify', // 两端对齐
    'justifyLeft', // 左对齐
    'justifyRight', // 右对齐
    'undo', // 撤销
    'redo', // 重做
    'clearStyle', // 清除格式
  ],
};
const editorConfig = ref({
  placeholder: '请输入内容...',
  readOnly: props.readOnly,
  autoFocus: false,

  MENU_CONF: {},
});
const route = useRoute();
// 上传文件业务模块
let uploadModule = ref(route.name || 'PUBLIC_MODULE_IMG');
const baseUrl = import.meta.env.VITE_APP_BASE_API;
const userStore = useUserStore();
const { token } = storeToRefs(userStore);
const headers = ref({
  ContentType: 'application/json;charset=utf-8',
  ContentLanguage: language,
  Authorization: token.value,
  Clientid: clientId,
  ClientType: ClientType.PC,
});
editorConfig.value.MENU_CONF['uploadImage'] = {
  // 修改 uploadImage 菜单配置
  server: baseUrl + props.request,
  fieldName: 'file',
  // 单个文件的最大体积限制，默认为 2M
  maxFileSize: 5 * 1024 * 1024, // 5M
  // 最多可上传几个文件，默认为 100
  maxNumberOfFiles: 10,
  // 选择文件时的类型限制，默认为 ['image/*'] 。如不想限制，则设置为 []
  allowedFileTypes: ['image/*'],
  // 自定义上传参数，例如传递验证的 token 等。参数会被添加到 formData 中，一起上传到服务端。
  meta: {
    storageType: '2',
    orgId: props.orgId,
    projectId: props.projectId,
    module: uploadModule.value,
  },
  // 将 meta 拼接到 url 参数中，默认 false
  metaWithUrl: false,
  // 自定义增加 http  header
  headers: headers.value,

  // 跨域是否传递 cookie ，默认为 false
  withCredentials: true,

  // 超时时间，默认为 10 秒
  timeout: 5 * 1000, // 5 秒
  // 自定义插入图片
  customInsert(res, insertFn) {
    let { filePath, fileName } = res.data;
    let url = defile(filePath);
    let alt = fileName;
    let href = defile(filePath);
    insertFn(url, alt, href);
  },
  onBeforeUpload(files) {
    return files; // 返回哪些文件可以上传
    // return false 会阻止上传
  },
  // // 上传进度
  // onProgress(progress) {

  // },
  // // 上传成功后回调
  // onSuccess(file, res) {
  // },
  // // 上传失败
  // onFailed(file, res) {

  // },
  // onError(file, err, res) {

  // },
};
// 组件销毁时，也及时销毁编辑器
onBeforeUnmount(() => {
  const editor = editorRef.value;
  if (editor == null) return;
  editor.destroy();
});

const handleCreated = (editor) => {
  editorRef.value = editor; // 记录 editor 实例，重要！
};
// // 拿到所有的数据
// const handleonChange = (editor) => {
//   // 返回的是所有的Html 和所有的数据
//   ctx.emit('changeEdit', editor.children, valueHtml.value);
// };
// // 拿到所有的数据
// const handleonFocus = (editor) => {
//   // 返回的是所有的Html 和所有的数据
//   ctx.emit('changeEdit', editor.children, valueHtml.value);
// };
</script>

<style scoped lang="scss">
:deep(.is-disabled .w-e-text-container) {
  background-color: var(--el-disabled-bg-color) !important;
  color: var(--el-text-color-disabled) !important;
  border-color: var(--el-border-color) !important;
  cursor: not-allowed;
}
</style>
