<template>
  <div :class="{ hidden: hidden }" class="pagination-container">
    <el-pagination
      :background="initBg"
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :layout="initLayout"
      :page-sizes="pageSizes"
      :pager-count="pagerCount"
      :total="total"
      :size="size"
      v-bind="props.fieldProps"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useUserStore } from '@/store/userStore';
import { recordPageView } from '@/data/account';
const props = withDefaults(
  defineProps<{
    total: number;
    page?: number;
    limit?: number;
    pageSizes?: number[];
    fieldProps?: object;
    size?: 'default' | 'small';
    pagerCount?: number; // 移动端页码按钮的数量端默认值5
    background?: boolean;
    hidden?: boolean;
    float?: string;
  }>(),
  {
    pageSizes: () => [10, 20, 30, 50],
    layout: 'total, sizes, prev, pager, next, jumper',
    pagerCount: document.body.clientWidth < 992 ? 5 : 7,
    background: true,
    hidden: false,
    float: 'right',
    size: 'default',
    page: 1,
    limit: 10,
  }
);

const userStore = useUserStore();
const emit = defineEmits(['update:page', 'update:limit', 'change', 'update:layout', 'size-change']);
const currentPage = computed({
  get() {
    return props.page;
  },
  set(val) {
    emit('update:page', val);
  },
});
const pageSize = computed({
  get() {
    return props.limit;
  },
  set(val) {
    emit('update:limit', val);
  },
});

const initLayout = computed(() => (props.size === 'default' ? 'total, sizes, prev, pager, next, jumper' : 'prev, pager, next, jumper'));
const initBg = computed(() => (props.size === 'default' ? true : false));
function handleSizeChange(val: number) {
  // 每次记录分页数量 接口
  recordPageView({
    pageSize: val,
  });
  //存到accountHabit里面pageSize
  if (userStore.userAccount) {
    if (!userStore.userAccount.accountHabit) {
      userStore.userAccount.accountHabit = {};
    }
    userStore.userAccount.accountHabit.pageSize = val;
  }
  currentPage.value = 1;
  emit('update:limit', val);
  emit('change', { page: currentPage.value, limit: val });
  emit('size-change', val);
}
function handleCurrentChange(val: number) {
  emit('change', { page: val, limit: pageSize.value });
  // if (props.autoScroll) {
  //   scrollTo(0, 800);
  // }
}

onMounted(() => {
  const habitPageSize = userStore.userAccount?.accountHabit?.pageSize;
  if (habitPageSize && props.limit !== habitPageSize) {
    emit('update:limit', habitPageSize);
  }
});
</script>

<style lang="scss" scoped>
.pagination-container {
  padding: 24px 16px;
  .el-pagination {
    float: v-bind(float);
  }
}
.pagination-container.hidden {
  display: none;
}
</style>
