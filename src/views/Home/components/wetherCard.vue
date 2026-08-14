<template>
  <div class="weather_top rounded-6" @click="linkToWeather">
    <div style="display: flex; height: 80%">
      <div style="color: #fff; display: flex; align-items: center; justify-content: center; flex-direction: column; width: 54%; margin-top: 30px">
        <div style="display: flex; height: 20%; width: 100%">
          <div class="date_box">{{ weatherData.currentDate }}</div>
          <div class="date_box" style="margin-left: 10px">{{ weatherData.province }} {{ weatherData.city }}</div>
        </div>
        <div>
          <div style="font-size: 60px; text-align: center; margin-bottom: 3px">{{ weatherData.temperature }}°</div>
          <div style="font-size: 18px; text-align: center; margin-bottom: 3px">
            最高{{ weatherData.maxTemperature }}° 最低{{ weatherData.minTemperature }}°
          </div>
        </div>
      </div>
      <div class="weather_img" v-if="weatherIcons[weatherData.weather]">
        <img :src="weatherIcons[weatherData.weather]" style="width: 140px; height: 140px; margin-right: 10px; margin-top: 35px" />
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue';
// import { searchWeatherService } from '@/data/OperationManage/dataManage';
import { weatherIcons } from './weather.config';
// 天气
const weatherData = ref({
  weather: '',
});
// 获取天气数据
// function getWeatherData() {
//   searchWeatherService().then((res) => {
//     weatherData.value = res?.data || {
//       weather: '',
//     };
//   });
// }
// getWeatherData();
const linkToWeather = () => {
  window.open('https://www.weather.com.cn/');
};
</script>
<style lang="scss" scoped>
.weather_top {
  height: 100%;
  background: linear-gradient(90deg, #56bcf8 0%, #3c87f7 99%);
  padding: 20px;
  box-sizing: border-box;
}

.date_box {
  flex: 1;
  height: 27px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.3);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.weather_img {
  justify-content: center;
  align-items: center;
  display: flex;
  width: 46%;
}
</style>
