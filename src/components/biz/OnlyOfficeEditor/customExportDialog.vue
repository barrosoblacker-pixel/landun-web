<template>
  <div class="">
    <!-- 模板导出 -->
    <DefaultDialog title="选择模板" width="40vw" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed" class="min-h-2/5">
      <el-scrollbar max-height="40vh">
        <div @click="goTemplateConfigPage" v-permission="'system:templateConfig:action'" class="color-[#2e99ff] text-end cursor-pointer">
          自定义导出模板
        </div>
        <el-radio-group v-model="selectModel" v-if="templateList.length">
          <div class="modelBox" style="overflow-x: hidden">
            <div class="modelBox_row" v-for="(item, index) in templateList" :key="index">
              <el-radio :value="item.id">
                <el-text class="w-300px" truncated>
                  {{ item.templateName }}
                </el-text>
              </el-radio>
            </div>
          </div>
        </el-radio-group>
        <div class="modelBox w-full" style="display: flex; justify-content: center" v-else>
          <el-empty description="暂无模板" />
        </div>
      </el-scrollbar>

      <template #footer v-if="templateList?.length">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">开始导出</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { getTemplateConfigService, getTemplateFieldService, getTemplateDataService } from '@/data/templateManageMent/templateManagement';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { exportTemplate } from './exportDoc';
import { useRoute } from 'vue-router';
const props = defineProps({
  // 对应模块导出code-具体见导出表
  configCode: {
    type: String,
    default: '',
  },
  // 导出后是否自动下载
  autoSave: {
    type: Boolean,
    default: true,
  },
  customMenuId: {
    type: String,
    default: null,
  },
  // 是否参数自定义
  customParams: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits(['saveCallBack']);
const route = useRoute();
const dialogVisible = ref(false);
const { sectionId } = storeToRefs(useSectionStore());
const submitLoading = ref(false);
const selectModel = ref(null);
const templateList = ref([]);
let modelData = ref([]);
// dataList导出数据源-目前只支持接收一个
let curParams = {};
function showDialog(dataList, params) {
  modelData.value = dataList;
  curParams = params || {};
  dialogVisible.value = true;
  let menuId = props?.customMenuId || route?.meta?.menuId;
  getMenuConfigList(menuId);
}
let configInfo = {};
// 获取当前菜单配置
function getMenuConfigList(menuId) {
  if (!menuId) {
    return;
  }
  getTemplateFieldService({ menuId }).then((res) => {
    let data = res.data || [];
    if (data.length == 1) {
      // 只有一个或直接挂在菜单下
      configInfo = data[0] || {};
      let configId = data[0]?.id;
      getTemplateList(configId);
    } else {
      // 菜单下多个tab
      configInfo = data.find((item) => item.code == props.configCode) || {};
      getTemplateList(configInfo?.id);
    }
  });
}
// 获取模板列表
function getTemplateList(configId) {
  if (sectionId.value && configId) {
    getTemplateConfigService({ orgIds: [sectionId.value], configId, menuId: route?.meta?.menuId }).then((res) => {
      // 启用已发布的模板
      templateList.value = (res.data || []).filter((item) => item.status == 'PUSHED');
    });
  }
}
// 开始导出
function submitForm() {
  if (selectModel.value) {
    submitLoading.value = true;
    getTemplateData();
  } else {
    ElMessage.warning('请先选择一个模板');
  }
}
// 导出回调
function exportCallBack(blob, error) {
  if (blob) {
    submitLoading.value = false;
    dialogVisible.value = false;
    ElMessage.success('导出成功！');
    emit('saveCallBack', blob);
  } else {
    ElMessage.error('生成 Word 文档失败:', error);
  }
}
// 获取模板数据
function getTemplateData() {
  let param = props.customParams ? { ...curParams, configCodes: [configInfo.code] } : { id: modelData.value[0].id, configCodes: [configInfo.code] };
  getTemplateDataService(param)
    .then((res) => {
      let templateData = convertEmptyToEmptyString(res?.data[0] || {});
      let templateObj = templateList.value.find((item) => item.id == selectModel.value);
      let modelUrl = templateObj?.files[0]?.filePath;
      exportTemplate(modelUrl, templateData, templateObj?.templateName || '导出', exportCallBack, props.autoSave);
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
/**
 * 将对象中所有空值（null, undefined, '', [], {}）转换为空字符串 ""
 * 但保留 0、'0'、false 等非空值
 * 支持嵌套对象和数组
 * @param {Object|Array} obj - 输入对象或数组
 * @returns {Object|Array} 新对象，空值已转为 ""
 */
function convertEmptyToEmptyString(obj) {
  // 判断是否为空值（不包括 0、'0'、false）
  function isEmpty(value) {
    if (value === null || value === undefined) {
      return true;
    }

    if (typeof value === 'string' && value === '') {
      return true; // 原本就是空字符串也视为“空”
    }

    if (Array.isArray(value) && value.length === 0) {
      return true;
    }

    if (typeof value === 'object' && value !== null && Object.keys(value).length === 0) {
      return true;
    }

    return false;
  }

  // 递归处理
  if (Array.isArray(obj)) {
    return obj.map((item) => {
      if (isEmpty(item)) {
        return '';
      } else if (typeof item === 'object' && item !== null) {
        return convertEmptyToEmptyString(item);
      }
      return item;
    });
  }

  if (typeof obj === 'object' && obj !== null) {
    const result = {};
    for (const [key, value] of Object.entries(obj)) {
      if (isEmpty(value)) {
        result[key] = '';
      } else if (typeof value === 'object' && value !== null) {
        result[key] = convertEmptyToEmptyString(value);
      } else {
        result[key] = value;
      }
    }
    return result;
  }

  // 原始值（非对象、非数组）
  return isEmpty(obj) ? '' : obj;
}
// 跳转模板配置
function goTemplateConfigPage() {
  let path = '/templateManage';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'TEMPLATE_MANAGE');
}
// 弹窗关闭
function dialogClosed() {
  selectModel.value = null;
  submitLoading.value = false;
  dialogVisible.value = false;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.modelBox {
  width: 38vw;
  // min-height: 30vh;
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  margin-top: 10px;
  &_row {
    display: flex;
    height: 50px;
    align-items: center;
    width: 48%;
    flex-shrink: 0;
    background-color: #f9f9f9;
    padding: 0 10px;
    border-radius: 10px;
  }
}
</style>
