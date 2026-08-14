<template>
  <div class="w-full h-full flex flex-col">
    <div class="text-[0.9rem]">待办事项</div>
    <div class="flex justify-around text-center py-2">
      <div v-for="(value, index) in list" :key="index">
        <div class="text-[1.1rem]">{{ value.num }}</div>
        <div class="color-[#666666] text-[0.8rem]">{{ value.label }}</div>
      </div>
    </div>
    <div v-if="checkIssueList?.length > 0" class="flex-1 overflow-hidden" v-loading="loading">
      <el-scrollbar>
        <div class="high-risk-list">
          <div class="risk-item" v-for="(item, index) in checkIssueList" :key="index" @click="goLink(item)">
            <div class="risk-info cursor-pointer">
              <div class="flex">
                <div class="risk-name">{{ getTypeName(item) }}</div>
              </div>
              <div class="flex items-center gap-2">
                <DictTag round :options="objectToTagsEnum(tagType)" :value="item?.type" />
                <div class="color-[#666666] text-[0.7rem]">{{ item.createName }}，{{ item.createTime }}</div>
              </div>
            </div>
          </div>
        </div>
      </el-scrollbar>
    </div>
    <el-empty :image-size="4" v-else description="暂无数据" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { auditToModalOptions } from '@/enums/auditModel.ts';
const { options } = auditToModalOptions;
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum } from '@/utils/utils';
import { getToDoList } from '@/data/workbench/workbenchApi';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const checkIssueList = ref([]);

const tagType = {
  WAIT: { type: 'warning', label: '审核中', class: 'customClass' },
  RECTIFICATION: { type: 'warning', label: '整改中', class: 'customClass' },
  REVIEW: { type: 'primary', label: '待复查', class: 'customClass' },
};

const list = ref([
  {
    label: '待我审核',
    num: 0,
    type: 'waitSize',
  },
  {
    label: '整改中问题',
    num: 0,
    type: 'rectificationSize',
  },
  {
    label: '待复查问题',
    num: 0,
    type: 'reviewSize',
  },
]);

const getTypeName = (item) => {
  const modeName = options.find((i) => i.value === item.mode)?.label;
  if (item.type === 'WAIT') {
    return `【${modeName}】${item.title}`;
  } else {
    return `【${item.mode}】${item.title}`;
  }
};

// 跳转对应模块
const goLink = (item) => {
  switch (item.type) {
    case 'WAIT':
      {
        let path = '/processManagement/processAudit';
        const url = new URL(path, window.location.origin);
        window.open(url.href, 'PROCESS_MANAGEMENT');
      }
      break;
    case 'RECTIFICATION':
      {
        let path = '/production/evaluate/checkQuestion';
        const url = new URL(path, window.location.origin);
        url.searchParams.append('tab', 'rectifiedQuestion');
        window.open(url.href, 'PROCESS_MANAGEMENT');
      }
      break;
    case 'REVIEW':
      {
        let path = '/production/evaluate/checkQuestion';
        const url = new URL(path, window.location.origin);
        url.searchParams.append('tab', 'reviewQuestion');
        window.open(url.href, 'PROCESS_MANAGEMENT');
      }
      break;
    default:
      break;
  }
};

const queryToDoList = () => {
  wrapLoading(async () => {
    try {
      const res = await getToDoList({});
      const { data } = res;

      if (data) {
        list.value.forEach((item) => {
          item.num = data[item.type] ?? 0;
        });

        checkIssueList.value = data.list || [];
      } else {
        list.value.forEach((item) => (item.num = 0));
        checkIssueList.value = [];
      }
    } catch (error) {
      console.error('获取待办列表失败：', error);
      list.value.forEach((item) => (item.num = 0));
      checkIssueList.value = [];
    }
  });
};

onMounted(() => {
  queryToDoList();
});
</script>

<style scoped lang="scss">
.high-risk-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.risk-item {
  display: flex;
  border-width: 1px;
  border-style: solid;
  border-color: rgba(234, 234, 234, 1);
  justify-content: space-between;
  align-items: center;
  padding: 0.4rem;
  border-radius: 8px;
  font-size: 0.8rem;
  padding-left: 0.3rem;

  .risk-info {
    width: 60%;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .risk-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .risk-unit {
    color: rgba(255, 255, 255, 0.5);
    font-size: 0.9rem;
    margin-top: 0.3rem;
    margin-left: 0.3rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.risk-level-label {
  height: 1.4rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.3rem;
  border-radius: 11px;
  font-size: 0.8rem;
  font-weight: 500;
  border: 1px solid;
  background-color: transparent;
  flex-shrink: 0;
}

.empty-text {
  text-align: center;
  position: absolute;
  color: #098cff;
}
</style>
