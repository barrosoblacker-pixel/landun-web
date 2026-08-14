<script setup lang="ts">
// import { propTypes } from '@/utils/propTypes';
import { computed, nextTick, provide, ref } from 'vue';
import peopleSelectItem from './peopleSelectItem.vue';
// import { useMyStore } from '@/store/modules/projectsBids';
// import { BidSectionGroupType } from '@/api/system/people/types';
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';
import { useSectionStore } from '@/store/sectionStore';
import { BidSectionGroupType } from '@/data/hazardReport/hazard_reportType';
import { queryPeopleGroup } from '@/data/hazardReport/hazard_reportApi';
const { projectId } = storeToRefs(useSectionStore());

interface innerListItem {
  id?: string | number;
  nickName?: string;
}
interface DynamicTags {
  [key: string]: Array<innerListItem>;
}
const props = defineProps({
  value: {
    type: String,
  },
  placeholder: { type: String, default: '请选择' },
  title: { type: String, default: '选择人员' },
  showWork: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  custom: {
    type: Array<BidSectionGroupType>,
    default: () => [],
  },
  limit: { type: Number, default: Infinity },
});
let emits = defineEmits(['change', 'update:value']);
// 标段组信息
const bidSectionGroup = ref<Array<BidSectionGroupType>>([]);
// 右侧选择人员tags数据
const dynamicTags = ref<DynamicTags>({});
const tabsData = ref<DynamicTags>({});
const loading = ref(false);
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
  // const oldtags = dynamicTags.value[type] || [];
  dynamicTags.value[type] = selection || [];
  tabsData.value[type] = selection || [];
};

const selectAllowed = computed(() => selectedUserList.value.length < props.limit);

provide('modelOpen', modelOpen);
provide('changeTags', handleDynamicTagsChange);
provide('selectAllowed', selectAllowed);
provide('selectedUserList', selectedUserList);

// 人员选择输入框value
const inputValue = computed(() => {
  const value: Array<innerListItem> = props.value && props.value?.length ? [...(JSON.parse(props.value || '') as Array<innerListItem>)] : [];
  return value?.reduce((arc, item, index) => {
    return (arc += index > 0 ? `,${item.nickName}` : item.nickName);
  }, '');
});

const onFocus = () => {
  inputRef?.value?.focus?.();
  modelOpen.value = true;
};

// tag删除操作
const handleClose = (type: string, tag: innerListItem) => {
  dynamicTags.value[type] = dynamicTags.value[type]?.filter((item) => item.id !== tag.id);
  tabsData.value[type] = tabsData.value[type]?.filter((item) => item.id !== tag.id);
};

const handleOpened = () => {
  nextTick(async () => {
    if (projectId?.value) {
      loading.value = true;
      if (props.custom?.length) {
        const list = (props?.custom as Array<BidSectionGroupType>) || [];
        activeName.value = list?.[0]?.bidSectionName || '';
        loading.value = false;
        bidSectionGroup.value = ((props?.custom as Array<BidSectionGroupType>) || []).map((item) => ({
          ...item,
          initData: props.value && props.value?.length ? [...(JSON.parse(props.value || '') as Array<innerListItem>)] : [],
        }));
      } else {
        await queryPeopleGroup(projectId?.value)
          .then((res) => {
            if (props.showWork) {
              bidSectionGroup.value = ((res?.data as Array<BidSectionGroupType>) || []).map((item) => ({
                ...item,
                initData: props.value && props.value?.length ? [...(JSON.parse(props.value || '') as Array<innerListItem>)] : [],
              }));
            } else {
              bidSectionGroup.value = ((res?.data as Array<BidSectionGroupType>) || [])
                .map((item) => ({
                  ...item,
                  initData: props.value && props.value?.length ? [...(JSON.parse(props.value || '') as Array<innerListItem>)] : [],
                }))
                .filter((item) => item?.bidSectionType !== 'w');
            }
            activeName.value = res?.data?.[0]?.bidSectionName || '';
          })
          .finally(() => (loading.value = false));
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
  emits('update:value', JSON.stringify(selectedUserList.value?.length ? selectedUserList.value : undefined));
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
  open: () => (modelOpen.value = true),
  cancel: cancelDialog,
});
</script>

<template>
  <el-input ref="inputRef" :placeholder="placeholder" v-model="inputValue" :disabled="disabled" @click="onFocus">
    <template #suffix>
      <el-button v-if="!disabled" @click="onFocus" size="small" plain type="primary" icon="el-icon-plus" circle></el-button>
    </template>
  </el-input>
  <!-- 选择人员列表弹窗 -->
  <el-dialog :title="title" :model-value="modelOpen" :width="950" @opened="handleOpened" append-to-body destroy-on-close :before-close="cancelDialog">
    <div v-loading="loading" style="min-height: 300px">
      <el-row :gutter="20">
        <el-col :span="17">
          <el-tabs v-model="activeName" class="demo-tabs">
            <el-tab-pane
              v-for="bidSection in bidSectionGroup"
              :name="bidSection.bidSectionName"
              :label="bidSection.bidSectionName"
              :key="bidSection?.deptId">
              <peopleSelectItem :data="bidSection" v-model:innerValue="tabsData[bidSection.bidSectionName || '']" />
            </el-tab-pane>
          </el-tabs>
        </el-col>
        <el-col :span="7">
          <div style="margin-bottom: 10px">
            已选择
            <span style="color: #1890ff">{{ selectedUserList.length }}</span
            >人:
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
                  {{ tag.nickName }}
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
  </el-dialog>
</template>

<style scoped lang="scss">
:deep(.el-dialog__header) {
  padding: 0;
}
</style>
