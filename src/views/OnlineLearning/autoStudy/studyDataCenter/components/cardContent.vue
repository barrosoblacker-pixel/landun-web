<template>
  <div
    @click="handleClick(item)"
    class="cursor-pointer h-[216px] bg-white rounded-lg shadow-sm overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] hover:-translate-y-2 hover:shadow-xl"
    v-for="item in cardList"
    :key="item.id">
    <!-- 图片容器：占82%高度，保持宽高比 -->
    <div class="w-full h-[82%]">
      <img :src="defile(item.files?.[0]?.filePath)" alt="暂无" class="w-full h-full rounded-t-lg" />
    </div>
    <!-- 文字描述：居中对齐，内边距统一 -->
    <el-tooltip effect="dark" :content="item.name" placement="top">
      <div class="py-2 px-4 text-gray-700 text-sm truncate">
        {{ item.name }}
      </div>
    </el-tooltip>
    <!-- <div class="py-2 px-4 text-gray-700 text-sm">{{ item.name }}</div> -->
  </div>
</template>

<script setup>
import { defile } from '@/utils/jsencrypt';
// import loginBackground from '@/assets/images/loginBackground.png';
import { computed } from 'vue';
const props = defineProps({
  cardList: Array,
});
const cardList = computed(() => props.cardList);

const handleClick = (item) => {
  // 抛出点击事件
  emit('click', item);
};
const emit = defineEmits(['click']);
</script>

<style lang="scss" scoped>
.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%; // 确保宽度限制生效
}
</style>
