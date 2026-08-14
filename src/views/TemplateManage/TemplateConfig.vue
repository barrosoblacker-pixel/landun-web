<template>
  <div class="templateConfig w-full h-full overflow-hidden" v-loading="loading">
    <!-- 模板配置 -->
    <div class="templateConfig_left">
      <div class="templateConfig_left_title">
        <div class="flex gap-[10px] items-center">
          <div class="text-[14px] color-[#3F97F8]">自定义模板</div>
          <el-checkbox @change="handleSearch()" v-if="userIdentity.type == 'ADMIN'" v-model="showSelf">本单位</el-checkbox>
        </div>
        <div>
          <!-- 新增 -->
          <el-dropdown v-permission="'system:templateConfig:action'" v-show="sectionInfo?.isOwnSection || userIdentity.type == 'ADMIN'">
            <el-icon size="18" color="#377cf2">
              <CirclePlusFilled />
            </el-icon>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="showTemplateConfig(null, 'add')"> 新增 </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
      <inputSearch
        class="search-input"
        v-model="searchParams.templateName"
        input-width="100%"
        hintText="名称"
        @search-change="handleSearch()"
        @search-click="handleSearch()"></inputSearch>
      <!-- 模板区域 -->
      <el-scrollbar height="76vh">
        <div>
          <div class="templateList" v-if="templateList.length">
            <div
              :class="{ templateList_card: true, activeCard: activeTemplate?.id == item?.id }"
              v-for="(item, index) in templateList"
              :key="index"
              @click="viewTemplate(item)">
              <div class="row">
                <div>{{ item.templateName || '-' }}</div>
                <div>
                  <el-dropdown v-if="showActionBtn(item)">
                    <el-icon size="18">
                      <MoreFilled />
                    </el-icon>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item v-if="permissions?.includes('system:templateConfig:action')" @click="showTemplateConfig(item, 'edit')"
                          >编辑</el-dropdown-item
                        >
                        <el-dropdown-item
                          v-if="
                            permissions?.includes('system:templateConfig:action') ||
                            (userIdentity.type == 'ADMIN' && permissions?.includes('system:template:pub'))
                          "
                          @click="publishTemplate(item)"
                          :disabled="item.status == 'PUSHED'"
                          >发布</el-dropdown-item
                        >
                        <el-dropdown-item v-if="permissions?.includes('system:templateConfig:del')" @click="deleteDangerFunc(item)"
                          ><span class="color-[#F56C6C]">删除</span></el-dropdown-item
                        >
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </div>
              <div class="row">{{ item?.createTime || '-' }}</div>
              <div class="row">
                <div class="status">
                  <dict-tag effect="light" round :options="objectToTagsEnum(publishStatus)" :value="item.status ?? '-'" />
                </div>
                <div class="author" v-if="item?.updateBy?.name">{{ item?.updateBy?.name || '' }}，{{ item.updateTime || '-' }} 更新</div>
              </div>
            </div>
          </div>
          <div v-else>
            <el-empty description="暂无数据" />
          </div>
        </div>
      </el-scrollbar>
    </div>
    <div class="templateConfig_right">
      <OnlyOfficeEditor ref="OnlyOfficeEditorRef" />
    </div>
  </div>
</template>
<script setup>
import { onMounted, ref, inject, watch } from 'vue';
import DictTag from '@/components/base/DictTag.vue';
import inputSearch from '@/components/biz/inputSearch.vue';
import { getTemplateConfigService, delTemplateConfigService, editTemplateConfigService } from '@/data/templateManageMent/templateManagement';
import { CirclePlusFilled, MoreFilled } from '@element-plus/icons-vue';
import { publishStatus } from './constants';
import { storeToRefs } from 'pinia';
import { objectToTagsEnum } from '@/utils/utils';
import { ElMessageBox, ElMessage } from 'element-plus';
import { useSectionStore } from '@/store/sectionStore';
import { usePermissionStore } from '@/store/permissionStore';
import OnlyOfficeEditor from '@/components/biz/OnlyOfficeEditor/OnlyOfficeEditor.vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/userStore';
const { permissions } = storeToRefs(usePermissionStore());
const { userIdentity } = storeToRefs(useUserStore());
const router = useRouter();
const OnlyOfficeEditorRef = ref(null);
const loading = ref(false);
const { orgList } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const templateList = ref([]);
const searchParams = ref({});
const showSelf = ref(false);
// 搜索
function handleSearch() {
  templateList.value = [];
  getDataList();
}
function getDataList() {
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  getTemplateConfigService({ ...searchParams.value, adminSearch: showSelf.value, noAdmin: true })
    .then((res) => {
      templateList.value = res?.data || [];
      if (templateList.value.length) {
        let index = templateList.value.findIndex((item) => activeTemplate.value?.id == item?.id);
        let initIndex = index == -1 ? 0 : index;
        let obj = templateList.value[initIndex];
        activeTemplate.value = obj;
        OnlyOfficeEditorRef.value?.initDocxConfig({ model: 'view', fileInfo: obj.files[0], title: obj?.templateName || '模板' });
      } else {
        OnlyOfficeEditorRef.value?.initDocxConfig({ model: 'view' });
      }
    })
    .finally(() => {
      loading.value = false;
    });
}
const activeTemplate = ref({});
//是否显示操作按钮
function showActionBtn(item) {
  return (
    ((sectionInfo.value?.isOwnSection && item.orgId) || (userIdentity.value.type == 'ADMIN' && !item.orgId)) &&
    activeTemplate.value?.id == item?.id &&
    permissions.value?.includes('system:templateConfig:action') &&
    (permissions.value?.includes('system:templateConfig:action') ||
      (userIdentity.value.type == 'ADMIN' && permissions.value?.includes('system:template:pub'))) &&
    permissions.value?.includes('system:templateConfig:del')
  );
}
// 模板查看
function viewTemplate(row) {
  // 点击数据与当前选中相同-直接返回
  if (activeTemplate.value.id == row.id) {
    return;
  }
  activeTemplate.value = row;
  OnlyOfficeEditorRef.value?.initDocxConfig({
    model: 'view',
    fileInfo: activeTemplate.value?.files[0],
    title: activeTemplate.value?.templateName || '模板',
  });
}
// 模板新增/编辑
function showTemplateConfig(row) {
  router.push({
    path: '/templateEditor',
    query: row
      ? {
          templateId: row.id,
        }
      : null,
  });
}
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delTemplateConfigService([row.id]).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};
// 发布
function publishTemplate(row) {
  ElMessageBox.confirm('确定发布该模板?', '提示', { type: 'warning' }).then(async () => {
    await editTemplateConfigService({ ...row, status: 'PUSHED' }).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
}
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    templateList.value = [];
    getDataList();
  },
  { deep: true }
);
onMounted(() => {
  OnlyOfficeEditorRef.value?.initDocxConfig({ model: 'view' });
  handleSearch();
});
</script>
<style scoped lang="scss">
.templateConfig {
  padding: 0 12px;
  display: flex;
  gap: 15px;
  &_left {
    width: 25%;
    background-color: #ffffff;
    border-radius: 10px;
    padding: 14px 5px;
    :deep(.search-input .el-input__wrapper) {
      border-radius: 50px;
      opacity: 0.8;
      margin: 10px;
    }
    &_title {
      padding: 4px 14px;
      display: flex;
      justify-content: space-between;
    }
    .templateList {
      display: flex;
      flex-direction: column;
      padding: 0 16px;
      gap: 10px;
      &_card {
        display: flex;
        flex-direction: column;
        gap: 8px;

        padding: 12px;
        box-sizing: border-box;
        border-radius: 6px;
        background-color: #f9f9f9;
        .row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 15px;
          .author {
            color: #999b9c;
            font-size: 14px;
          }
        }
      }
      .activeCard {
        background-color: #ffffff;
        border: 1px solid #c9e5ff;
      }
    }
  }
  &_right {
    flex: 1;
  }
}
</style>
