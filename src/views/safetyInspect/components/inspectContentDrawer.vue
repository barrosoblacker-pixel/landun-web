<template>
  <div class="inspectContent">
    <DrawerDialog
      :show-close="false"
      :model-value="drawerVisible"
      direction="rtl"
      size="85%"
      close-on-click-modal
      append-to-body
      destroy-on-close
      @close="dialogClosed">
      <template #header>
        <!-- <div class="title">{{ titleMap[drawerType] }}</div> -->
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <div class="formContent">
        <div class="formContent_title">{{ inspectProject.name || '-' }}</div>
        <div class="contentBox">
          <div class="contentBox_list">
            <div class="contentBox_list_card" v-for="(item, index) in contentList" :key="index">
              <div class="title">
                <div>{{ getContentIndex(index + 1) }}</div>
                <div class="cursor-pointer" @click="delContent(index)">
                  <el-icon color="#ff2f2f" v-if="index != 0" :size="20">
                    <Delete />
                  </el-icon>
                </div>
              </div>
              <div class="content">
                <div class="contentItem">
                  <div class="label">指标类别</div>
                  <div>
                    <el-input v-model="item.category" maxlength="50" show-word-limit class="w-full" placeholder="请输入" />
                  </div>
                </div>
                <div class="contentItem">
                  <div class="label">指标类型</div>
                  <div>
                    <el-input :disabled="!item.category" v-model="item.type" maxlength="50" show-word-limit class="w-full" placeholder="请输入" />
                  </div>
                </div>
                <div class="contentItem langBox">
                  <div class="label"><span class="c-[#f78c8c] mr-6px">*</span>检测内容</div>
                  <div>
                    <div class="autoInput w-full" @click="showUpdateText('content', item.content, index)">
                      <span class="text-[14px] truncate color-[#606266] w-65" v-if="item?.content"> {{ item?.content }}</span>
                      <span class="text-[14px] color-[#a8abb2]" v-else>请输入</span>
                    </div>
                  </div>
                </div>
                <div class="contentItem langBox">
                  <div class="label"><span class="c-[#f78c8c] mr-6px">*</span>标准</div>
                  <div>
                    <div class="autoInput w-full" @click="showUpdateText('standard', item?.standard, index)">
                      <span class="text-[14px] color-[#606266] truncate w-65" v-if="item?.standard">
                        {{ item?.standard }}
                      </span>
                      <span class="text-[14px] color-[#a8abb2]" v-else>请输入</span>
                    </div>
                  </div>
                </div>
                <div class="contentItem">
                  <div class="label"><span class="c-[#f78c8c] mr-6px">*</span>频率</div>
                  <div>
                    <el-input v-model="item.frequency" maxlength="50" show-word-limit class="w-full" placeholder="请输入" />
                  </div>
                </div>
                <div class="contentItem">
                  <div class="label">方法</div>
                  <div>
                    <el-input v-model="item.method" maxlength="50" show-word-limit class="w-full" placeholder="请输入" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="footer" @click="addContent()">
            <div class="btn">新增内容</div>
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :loading="submitLoading" type="primary" @click="submitForm">保存</el-button>
        </div>
      </template>
    </DrawerDialog>
    <inputDialog ref="inputDialogRef" @updateText="updateText" />
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
import { ElMessage } from 'element-plus';
import inputDialog from './inputDialog.vue';
import { Delete } from '@element-plus/icons-vue';
import { addInspectionContentService, editInspectionContentService } from '@/data/safetyInspect/index';
import { validateFieldsNotEmpty, getContentIndex } from '../tool';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
defineProps({
  // 当前选中检测验收用表
  inspectData: {
    type: Object,
    default: () => {},
  },
});
const emit = defineEmits(['refreshData']);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const submitLoading = ref(false);
//内容列表
const contentList = ref([
  {
    content: null,
    category: null,
    type: null,
    standard: null,
    frequency: null,
    method: null,
  },
]);
const drawerType = ref('');
//   检测/验收项目信息
const inspectProject = ref({});
//drawer-开关
const drawerVisible = ref(false);
function showDrawer(row, parentInfo, type) {
  drawerType.value = type;
  inspectProject.value = parentInfo;
  if (row) {
    // 深拷贝，防止未提交影响子级
    contentList.value = JSON.parse(JSON.stringify(row));
  }
  drawerVisible.value = true;
}
// 检测内容/标准
const inputDialogRef = ref(null);
function showUpdateText(type, text, index) {
  inputDialogRef.value.showDialog(type, text, index);
}
// 更新检测内容/标准
function updateText(type, text, index) {
  contentList.value[index][type] = text;
}
//内容新增
function addContent() {
  let lastItem = contentList.value.at(-1);
  // 新增内容是自动带入当前最后一条指标类别
  contentList.value.push({
    content: null,
    category: lastItem?.category || null,
    type: lastItem?.type || null,
    standard: null,
    frequency: lastItem?.frequency | null,
    method: lastItem?.method | null,
  });
}
// 内容删除
function delContent(index) {
  contentList.value.splice(index, 1);
}
// 构建提示信息
function createValidateMessage(invalids) {
  const formattedNames = invalids.map((idx) => {
    const strIdx = idx < 10 ? '0' + idx : '' + idx;
    return `内容${strIdx}`;
  });
  return `${formattedNames.join('，')}数据不完整`;
}
// 提交
function submitForm() {
  // 校验内容列表
  let v = validateFieldsNotEmpty(contentList.value, ['content', 'standard', 'frequency']);
  if (!v.valid) {
    let message = createValidateMessage(v.invalidIndices);
    ElMessage.error(message);
    return;
  }
  let params = createParams();
  submitLoading.value = true;
  // 构建参数
  if (drawerType.value == 'add') {
    addInspectionContentService(params)
      .then(() => {
        ElMessage.success('操作成功!');
        drawerVisible.value = false;
        emit('refreshData');
      })
      .finally(() => {
        submitLoading.value = false;
      });
  } else {
    editInspectionContentService(params)
      .then(() => {
        ElMessage.success('提交成功!');
        drawerVisible.value = false;
        emit('refreshData');
      })
      .finally(() => {
        submitLoading.value = false;
      });
  }
}
function createParams() {
  let { orgId, projectId } = getCurOrgAndProjectId(2);
  let params = contentList.value.map((item) => {
    return { ...item, orgId, projectId, itemId: inspectProject.value.id };
  });
  return params;
}
// drawer-关闭
function dialogClosed() {
  submitLoading.value = false;
  contentList.value = [
    {
      content: null,
      category: null,
      type: null,
      standard: null,
      frequency: null,
      method: null,
    },
  ];
  drawerVisible.value = false;
}
defineExpose({
  showDrawer,
});
</script>
<style>
.el-drawer__header {
  margin-bottom: 0 !important;
}
</style>
<style scoped lang="scss">
.formContent {
  display: flex;
  flex-direction: column;
  // gap: 10px;
  &_title {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .contentBox {
    display: flex;
    flex-direction: column;
    gap: 10px;
    &_list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      &_card {
        display: flex;
        flex-direction: column;
        gap: 6px;
        .title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 10px;
        }
        .content {
          display: flex;
          gap: 5px;
          background-color: #fafbfb;
          padding: 10px;
          border-radius: 10px;
          .contentItem {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 5px;
            .label {
              font-size: 14px;
            }
            .autoInput {
              cursor: pointer;
              background-color: #f5f7fa;
              border: 1px solid #e4e7ed;
              border-radius: 4px;
              padding: 4px 8px;
              display: flex;
              align-items: center;
            }
          }
          .langBox {
            flex: 1.2;
          }
        }
      }
    }
    .footer {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px;
      border: 2px dashed #3a98ef;
      border-radius: 4px;
      background-color: #e6f2ff;
      cursor: pointer;
      .btn {
        display: flex;
        align-items: center;
        gap: 5px;
        color: #3a98ef;
      }
    }
  }
}
</style>
