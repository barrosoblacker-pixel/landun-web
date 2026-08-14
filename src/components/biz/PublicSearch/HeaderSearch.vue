<template>
  <Transition name="slide-in-r">
    <el-input
      v-if="showSearchInput"
      :prefix-icon="Search"
      clearable
      placeholder="请输入关键字"
      style="width: 160px"
      class="!rounded-10"
      v-model="searchKeyWord"
      ref="headerSearchRef"
      @blur="handleHeaderSearchBlur"
      @keyup.enter="handleHeaderSearch" />
  </Transition>
  <el-icon v-show="!showSearchInput && needShowSearchIcon" :size="16" @mouseover="handleIconMouseOver">
    <Search />
  </el-icon>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue';
import { Search } from '@element-plus/icons-vue';
import { useRouter, useRoute } from 'vue-router';
const router = useRouter();
const route = useRoute();

const headerSearchRef = ref();
const showSearchInput = ref(false);
const needShowSearchIcon = ref(false);
// 滑过icon显示搜素框
function handleIconMouseOver() {
  showSearchInput.value = true;
  nextTick(() => {
    headerSearchRef.value.focus();
  });
}

/**
 * src/components/biz/ProductionAppLayoutHeader.vue - 已引入
 * src/components/biz/AppLayoutHeader.vue - 已引入
 * src/components/biz/OnlineLetterReviewHeader.vue - 已引入
 */
const searchKeyWord = ref('');
// 回车搜索
function handleHeaderSearch() {
  router.push({
    name: 'publicSearch',
    query: {
      keyWord: searchKeyWord.value,
    },
  });

  headerSearchRef.value.blur();
}
// 焦点失去隐藏输入框
function handleHeaderSearchBlur() {
  showSearchInput.value = false;
}

onMounted(() => {
  // 全局搜索页不展示icon
  needShowSearchIcon.value = route.name !== 'publicSearch';
});
</script>

<style scoped lang="scss">
.slide-in-r-enter-from,
.slide-in-r-leave-to {
  transform: scaleX(0);
  opacity: 0;
  transform-origin: right center;
}

.slide-in-r-enter-active,
.slide-in-r-leave-active {
  transition:
    transform 300ms ease,
    opacity 300ms ease;
}

.slide-in-r-enter-to,
.slide-in-r-leave-from {
  transform: scaleX(1);
  opacity: 1;
  transform-origin: right center;
}
</style>
