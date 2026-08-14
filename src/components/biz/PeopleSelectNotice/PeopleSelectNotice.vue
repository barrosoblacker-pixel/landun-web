<template>
  <!-- 选择人员列表弹窗 -->
  <DefaultDialog :title="title" v-model="modelOpen" :width="950" append-to-body destroy-on-close :before-close="cancelDialog">
    <div v-loading="loading" class="min-h-300px">
      <el-row :gutter="20">
        <el-col :span="17">
          <el-tabs v-model="activeName" class="demo-tabs">
            <el-tab-pane v-for="bidSection in bidSectionGroup" :name="bidSection.orgId" :label="bidSection.orgName" :key="bidSection?.orgId">
              <tableItemNotice v-if="activeName === bidSection.orgId" :data="bidSection" v-model:innerValue="tabsData[bidSection.orgId || '']" />
            </el-tab-pane>
          </el-tabs>
        </el-col>
        <el-col :span="7">
          <div style="margin-bottom: 10px">
            已选择
            <span style="color: #1890ff">{{ selectedUserList.length }} </span>人:
          </div>
          <template v-for="item in Object.keys(dynamicTags)" :key="item">
            <div v-if="dynamicTags[item].length">
              <div>
                <div>{{ item }}</div>
                <el-tag
                  style="margin-right: 5px"
                  round
                  v-for="tag in dynamicTags[item]"
                  @close="() => handleClose(item, tag)"
                  :key="tag.id"
                  closable
                  :disable-transitions="false">
                  {{ tag.name }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-col>
      </el-row>
    </div>
    <template v-if="!loading" #footer>
      <el-button @click="cancelDialog">取 消</el-button>
      <el-button type="primary" @click="saveDialog">确 定</el-button>
    </template>
  </DefaultDialog>
</template>

<script setup lang="ts">
import tableItemNotice from './tableItemNotice.vue';
import { storeToRefs } from 'pinia';
import { computed, provide, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { PeopleSelectOrgType } from '@/types/global';
import { useUserStore } from '@/store/userStore';
import { getPeopleSelectTabList } from '@/data/globalData';
import { useLoading } from '@/composables/useLoading';
import DefaultDialog from '../DefaultDialog.vue';
import { uniqBy } from 'lodash';
const { userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();

interface innerListItem {
  id?: string | number;
  name?: string;
}
interface DynamicTags {
  [key: string]: Array<innerListItem>;
}

const props = withDefaults(
  defineProps<{
    title?: string;
    showWork?: boolean;
    disabled?: boolean;
    projectId?: string;
    custom?: PeopleSelectOrgType[];
  }>(),
  {
    title: '选择人员',
    projectId: '',
    showWork: true,
  }
);
let emits = defineEmits(['change']);
// 标段组信息
const bidSectionGroup = ref<Array<PeopleSelectOrgType>>([]);
// 右侧选择人员tags数据
const dynamicTags = ref<DynamicTags>({});
const tabsData = ref<DynamicTags>({});
// 输入框标记
const inputRef = ref();
// 弹窗开关
const modelOpen = ref(false);
// 选择的tabs节点
const activeName = ref('');
// 选中人员数据
const selectedUserList = computed(() => {
  const selectList = Object.values(tabsData.value);
  return selectList.flat() || [];
});

// 接受子集dynamicTags变化
const handleDynamicTagsChange = (type: string, selection: Array<innerListItem>) => {
  dynamicTags.value[type] = selection || [];
  tabsData.value[type] = selection || [];
};

provide('modelOpen', modelOpen);
provide('changeTags', handleDynamicTagsChange);

// tag删除操作
const handleClose = (type: string, tag: innerListItem) => {
  dynamicTags.value[type] = dynamicTags.value[type]?.filter((item) => item.id !== tag.id);
  tabsData.value[type] = tabsData.value[type]?.filter((item) => item.id !== tag.id);
};

const handleOpen = () => {
  modelOpen.value = true;
  wrapLoading(async () => {
    if (userIdentity?.value?.projectId) {
      if (props.custom?.length) {
        const list = (props?.custom as PeopleSelectOrgType[]) || [];
        activeName.value = list?.[0]?.orgId || '';
        bidSectionGroup.value = ((props?.custom as PeopleSelectOrgType[]) || []).map((item) => ({
          ...item,
          initData: props.value?.length ? props.value : [],
        }));
      } else {
        await getPeopleSelectTabList({ projectId: props.projectId || userIdentity.value?.projectId }).then((res) => {
          if (props.showWork) {
            const list = ((res?.data as PeopleSelectOrgType[]) || []).map((item) => ({
              ...item,
              initData: props.value?.length ? props.value : [],
            }));
            bidSectionGroup.value = uniqBy(list, 'orgId');
          } else {
            bidSectionGroup.value = ((res?.data as PeopleSelectOrgType[]) || [])
              .map((item) => ({
                ...item,
                initData: props.value?.length ? props.value : [],
              }))
              .filter((item) => item?.orgCode !== 'w');
          }
          activeName.value = res?.data?.[0]?.orgId || '';
        });
      }
    } else ElMessage.warning('项目信息获取失败，请查看项目信息是否正确');
  });
};

// 重置函数
const reset = () => {
  tabsData.value = {};
  dynamicTags.value = {};
  bidSectionGroup.value = [];
};

// dialog确认事件
const saveDialog = () => {
  emits('change', selectedUserList.value, dynamicTags.value);
  cancelDialog();
};

// dialog取消事件
const cancelDialog = () => {
  reset();
  inputRef?.value?.blur?.();
  modelOpen.value = false;
};

defineExpose({
  open: () => handleOpen(),
  cancel: cancelDialog,
});
</script>
<style scoped lang="scss">
:deep(.el-dialog__header) {
  padding: 0;
}
</style>
