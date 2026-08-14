<!-- 欢迎提示词 -->
<script setup>
import { Typewriter } from 'vue-element-plus-x';
import { useTimeGreeting } from '@/hooks/useTimeGreeting';
import bigzhiji from '@/assets/icons/bigzhiji.svg?url';
const greeting = useTimeGreeting();
const username = '知几';
</script>

<template>
  <div class="welcome-container">
    <!-- 蓝色半圆 -->
    <!-- <div class="blue-semicircle"></div> -->
    <img :src="bigzhiji" alt="知几" class="" />

    <!-- 打字机文字 -->
    <div class="welcome-text w-full flex flex-wrap items-center justify-center text-center text-lg font-semibold">
      <Typewriter
        :content="`${greeting}好，${username}`"
        :typing="{
          step: 2,
          interval: 45,
        }"
        :is-fog="{
          bgColor: '#fff',
        }" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.welcome-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-bottom: 32px;
  // margin-top: 12px;
  // position: relative;
}

// .blue-semicircle {
//   position: absolute;
//   top: -55px; /* 调整位置使其在文字上方 */
//   width: 220px;
//   height: 110px;
//   border-radius: 110px 110px 0 0;
//   border: 2px solid #006eff;
//   border-bottom: none;
//   background-color: transparent;
//   z-index: 2;
// }

// .blue-semicircle::before {
//   content: '';
//   position: absolute;
//   top: 2px; /* 比实线半圆稍低 */
//   left: 20px; /* 向右偏移10px */
//   width: 220px;
//   height: 110px;
//   border-radius: 110px 110px 0 0;
//   border: 2px solid rgba(0, 110, 255, 0.2); /* 半透明边框 */
//   filter: blur(3px); /* 应用模糊效果 */
//   border-bottom: none;
//   background-color: transparent;
//   z-index: -1;
// }

.welcome-text {
  font-size: 32px;
  line-height: 32px;
  position: relative;
  z-index: 2;
  // margin-top: 60px; /* 为半圆留出空间 */
}

:deep {
  .typer-container {
    overflow: initial;
  }
}
</style>
