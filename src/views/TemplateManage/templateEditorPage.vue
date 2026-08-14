<template>
  <div class="configPage w-full h-full overflow-hidden" v-loading="loading">
    <!-- 模板配置 -->
    <div class="configPage_left">
      <div class="configPage_left_title">
        <div class="flex gap-[10px]" @click="handleBack">
          <el-icon :size="20" color="#3F97F8"><workInfoBack /></el-icon>
          <div class="text-[16px] color-[#3F97F8]">模板配置</div>
        </div>
        <div>
          <!-- 操作 -->
          <el-button type="primary" :loading="submitLoading" plain @click="saveTemplate('WAITING')">保存</el-button>
          <el-button
            v-if="userIdentity.type == 'ADMIN'"
            v-permission="'system:template:pub'"
            type="primary"
            :loading="submitLoading"
            plain
            @click="saveTemplate('PUSHED')"
            >保存并发布</el-button
          >
          <el-button v-else type="primary" :loading="submitLoading" plain @click="saveTemplate('PUSHED')">保存并发布</el-button>
        </div>
      </div>
      <!-- 配置区 -->
      <div class="configBox">
        <el-form ref="configFormRef" :model="formInfo" :rules="rules" label-width="80px" label-position="top">
          <el-form-item label="模板名称" prop="templateName">
            <el-input maxlength="50" show-word-limit v-model="formInfo.templateName" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="应用模块" prop="menuId">
            <el-cascader v-model="formInfo.menuId" @change="updateMenuId" :options="menuIdOpts" :props="cascadeProps" style="width: 100%" />
          </el-form-item>
          <el-form-item label="字段来源" prop="configId">
            <el-select filter v-model="formInfo.configId" placeholder="请选择所在标段字段来源，否则将无法导出数据" @change="updateFieldSource">
              <el-option v-for="item in configOpts" :key="item.id" :label="item.templateName" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="复制模板" prop="copyTemplateId">
            <el-select filter v-model="formInfo.copyTemplateId" placeholder="请选择" clearable @change="updateTemplate">
              <el-option v-for="item in templateOpts" :key="item.id" :label="item.templateName" :value="item.id" />
            </el-select>
          </el-form-item>
          <!-- 可配置字段 -->
          <div class="fieldBox">
            <div class="fieldBox_title">可配置字段</div>
            <el-scrollbar height="51vh" v-if="fieldList.length">
              <div class="fieldBox_list">
                <div class="fieldBox_list_row" v-for="(item, index) in fieldList" :key="index">
                  <div class="label">{{ item.placeholderEn || '-' }}</div>
                  <div class="value" @click="copyText(item)">复制</div>
                </div>
              </div>
            </el-scrollbar>

            <div v-else>
              <el-empty description="暂无数据" />
            </div>
          </div>
        </el-form>
      </div>
    </div>
    <div class="configPage_right">
      <OnlyOfficeEditor ref="OnlyOfficeEditorRef" />
    </div>
  </div>
</template>
<script setup>
import { onMounted, ref, inject } from 'vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import {
  detailTemplateService,
  addTemplateConfigService,
  editTemplateConfigService,
  getTemplateFieldService,
  getTemplateConfigService,
} from '@/data/templateManageMent/templateManagement';
import { TEMPLATE_MENU_CODE } from './constants';
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
// import { getMenuTreeData } from '@/data/ITOperationManagement/menuManagement';
import { ElMessage } from 'element-plus';
import { useRouter, useRoute } from 'vue-router';
import useClipboard from 'vue-clipboard3';
import { useUserStore } from '@/store/userStore';
import OnlyOfficeEditor from '@/components/biz/OnlyOfficeEditor/OnlyOfficeEditor.vue';

const router = useRouter();
const route = useRoute();
const { userIdentity } = storeToRefs(useUserStore());
const emit = defineEmits(['updatePageType', 'refreshData']);
const { dynamicRoutes } = storeToRefs(usePermissionStore());
const OnlyOfficeEditorRef = ref(null);
const loading = ref(false);
const submitLoading = ref(false);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const fieldList = ref([]);
const formInfo = ref({});
const cascadeProps = ref({
  label: 'menuName',
  value: 'id',
  children: 'childrenMenu',
  multiple: false,
  emitPath: false,
});
const configFormRef = ref(null);
const rules = {
  templateName: [{ required: true, message: '请输入模板名称', trigger: 'blur' }],
  menuId: [{ required: true, message: '请选择应用模块', trigger: 'blur' }],
  configId: [{ required: true, message: '请选择字段来源', trigger: 'blur' }],
};
// 字段来源
const configOpts = ref([]);
const menuIdOpts = ref([]);
function getMenuOpts() {
  // getMenuTreeData().then((res) => {
  //   let arr = (res.data || []).filter((item) => TEMPLATE_MENU_CODE.includes(item.menuCode));
  //   menuIdOpts.value = filterTreeByMenuType(arr);
  // });
  // menuIdOpts.value = filterTreeByMenuType(arr);
  // 读取动态路由内包含模板导出的首级路由
  let arr = (dynamicRoutes.value || []).filter((item) => TEMPLATE_MENU_CODE.includes(item.name));
  menuIdOpts.value = createMenuOpts(arr);
}
// /**
//  * 从树形结构中移除 menuType 为 'BTN' 的节点
//  * @param {Array|Object} tree - 树形结构数据（数组或单个节点）
//  * @param {String} childrenKey - 子节点的字段名，默认 'children'
//  * @returns {Array|Object} 过滤后的新树结构
//  */
// function filterTreeByMenuType(tree, childrenKey = 'childrenMenu') {
//   // 如果是数组，递归处理每个元素
//   if (Array.isArray(tree)) {
//     return tree
//       .filter((item) => item.menuType !== 'BTN') // 先过滤掉 BTN 节点
//       .map((item) => {
//         // 如果节点有子节点，递归处理
//         if (item[childrenKey] && item[childrenKey].length > 0) {
//           return {
//             ...item,
//             [childrenKey]: filterTreeByMenuType(item[childrenKey], childrenKey),
//           };
//         }
//         return { ...item }; // 返回副本，避免修改原对象
//       });
//   }

//   // 如果是单个节点对象（非数组）
//   if (tree && typeof tree === 'object') {
//     if (tree.menuType === 'BTN') {
//       return null; // 直接丢弃
//     }
//     const result = { ...tree };
//     if (result[childrenKey] && Array.isArray(result[childrenKey])) {
//       result[childrenKey] = filterTreeByMenuType(result[childrenKey], childrenKey);
//     }
//     return result;
//   }

//   return tree;
// }
// 处理应用模块opts
function createMenuOpts(data) {
  return data.map((item) => {
    item.id = item.meta.menuId;
    item.menuName = item.meta.title;
    if (item?.children && item.children?.length) {
      item.childrenMenu = createMenuOpts(item?.children);
    }
    return item;
  });
}
// 应用模块更新
function updateMenuId(val) {
  OnlyOfficeEditorRef.value.initDocxConfig({ model: 'edit' });
  formInfo.value.configId = null;
  formInfo.value.configCode = null;
  fieldList.value = [];
  templateOpts.value = [];
  formInfo.value.copyTemplateId = null;
  if (val) {
    getFieldOpts(val);
  }
}

// 获取字段来源
function getFieldOpts(menuId, configId, file) {
  getTemplateFieldService({ menuId }).then((res) => {
    configOpts.value = res.data || [];
    if (configOpts.value.length == 1) {
      updateFieldSource(configOpts.value[0]?.id, file);
    }
    // 编辑初始化字符列表
    if (configId) {
      let curTemplate = configOpts.value.find((item) => item.id == configId);
      fieldList.value = curTemplate?.placeholder || [];
    }
  });
}
// 更新字段来源
function updateFieldSource(val, file) {
  templateOpts.value = [];
  formInfo.value.copyTemplateId = null;
  OnlyOfficeEditorRef.value.initDocxConfig({ model: 'edit', fileInfo: file || {} });
  let res = configOpts.value.find((item) => item.id == val);
  formInfo.value.configId = res?.id;
  formInfo.value.configCode = res?.code;
  fieldList.value = res?.placeholder || [];
  getTemplateOpts();
}
const templateOpts = ref([]);
// 获取复制模板
function getTemplateOpts() {
  if (formInfo.value.configId) {
    let { orgId } = sectionInfo.value;
    getTemplateConfigService({
      orgIds: orgId ? [orgId] : null,
      configId: formInfo.value.configId,
      adminSearch: userIdentity.value.type == 'ADMIN',
    }).then((res) => {
      templateOpts.value = res.data || [];
    });
  } else {
    templateOpts.value = [];
    formInfo.value.copyTemplateId = null;
  }
}
// 更新复制模板选择
function updateTemplate(val) {
  if (val) {
    let template = templateOpts.value.find((item) => item.id == val);
    OnlyOfficeEditorRef.value.initDocxConfig({ model: 'edit', fileInfo: template?.files[0] });
  } else {
    formInfo.value.copyTemplateId = null;
    OnlyOfficeEditorRef.value.initDocxConfig({ model: 'edit' });
  }
}
function handleBack() {
  formInfo.value = {};
  fieldList.value = [];
  router.go(-1);
}
const { toClipboard } = useClipboard();
// 复制
async function copyText(item) {
  const text = item?.placeholderCH ? '${{' + item?.placeholderCH + '}}' : '';
  try {
    await toClipboard(text);
    ElMessage.success('复制成功');
  } catch {
    ElMessage.error('复制失败');
  }
}
// async function copyText(item) {
//   const text = item?.placeholderCH ? '${{' + item?.placeholderCH + '}}' : '';

//   // 优先使用现代 Clipboard
//   if (navigator.clipboard && window.isSecureContext) {
//     try {
//       await navigator.clipboard.writeText(text);
//       ElMessage.success('复制成功');
//       return;
//     } catch (err) {
//       console.warn('Clipboard API 失败，尝试 fallback:', err);
//     }
//   }

//   // Fallback：使用 document.execCommand（兼容 Safari 和旧浏览器）
//   const textarea = document.createElement('textarea');
//   textarea.value = text;
//   textarea.style.position = 'fixed';  // 避免滚动
//   textarea.style.opacity = '0';
//   textarea.style.pointerEvents = 'none'; // 不影响点击
//   document.body.appendChild(textarea);
//   textarea.focus();
//   textarea.select();

//   try {
//     const success = document.execCommand('copy');
//     if (success) {
//       ElMessage.success('复制成功');
//     } else {
//       ElMessage.error('复制失败');
//     }
//   } catch (err) {
//     ElMessage.error('复制失败');
//   } finally {
//     document.body.removeChild(textarea);
//   }
// }
// 保存模板
function saveTemplate(status) {
  configFormRef.value.validate(async (v) => {
    if (v) {
      submitLoading.value = true;
      const file = await OnlyOfficeEditorRef.value.getFileObj().catch(() => {
        submitLoading.value = false;
      });
      if (!file) {
        submitLoading.value = false;
        return;
      }
      let params = createParams();
      params.fileIds = [file?.id];
      params.status = status;
      delete params.copyTemplateId;
      if (formInfo.value.id) {
        // 编辑
        editTemplateConfigService(params)
          .then(() => {
            ElMessage.success('保存成功!');
            handleBack();
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        // 新增
        addTemplateConfigService(params)
          .then(() => {
            ElMessage.success('保存成功!');
            handleBack();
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
  let { orgId, projectId } = sectionInfo.value;
  return userIdentity.value.type == 'ADMIN' ? { ...formInfo.value } : { ...formInfo.value, orgId, projectId };
}
// 初始化页面数据
function initPageData() {
  getMenuOpts();
  let id = route?.query?.templateId || null;
  if (id) {
    detailTemplateService(id).then((res) => {
      formInfo.value = res.data || {};
      getFieldOpts(formInfo.value?.menuId, formInfo.value?.configId, formInfo.value?.files[0]);
      getTemplateOpts();
      OnlyOfficeEditorRef.value.initDocxConfig({ model: 'edit', fileInfo: formInfo.value?.files[0], title: formInfo.value?.templateName || '模板' });
    });
  } else {
    OnlyOfficeEditorRef.value.initDocxConfig({ model: 'edit', title: '模板' });
  }
}
onMounted(() => {
  initPageData();
});
</script>
<style scoped lang="scss">
:deep(.el-form) {
  margin: 0;
}
.configPage {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 300;
  width: 100vw;
  height: 100vh;
  padding: 0 12px;
  background-color: #f5f6fb;
  padding: 12px;
  display: flex;
  gap: 15px;
  &_left {
    width: 25%;
    background-color: #ffffff;
    border-radius: 10px;
    padding: 14px;
    display: flex;
    flex-direction: column;

    &_title {
      display: flex;
      justify-content: space-between;
    }
    .fieldBox {
      flex: 1;
      &_title {
        margin: 10px 0;
        font-size: 16px;
      }
      &_list {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-right: 16px;
        &_row {
          display: flex;
          justify-content: space-between;
          cursor: pointer;
          .value {
            color: #ff8b3f;
            // cursor: pointer;
          }
        }
        &_row:hover {
          color: #409eff;
          .value {
            color: #409eff;
          }
        }
      }
    }
  }
  &_right {
    flex: 1;
  }
}
</style>
