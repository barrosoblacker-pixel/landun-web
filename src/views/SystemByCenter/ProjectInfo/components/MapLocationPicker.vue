<template>
  <div class="w-full">
    <div class="pb-4 flex space-between" style="width: 100%; gap: 15px">
      <el-input clearable :disabled="isDisabled" style="width: 20%" v-model="innerLng" placeholder="经度" />
      <el-input clearable :disabled="isDisabled" style="width: 20%" v-model="innerLat" placeholder="纬度" />
      <el-autocomplete
        :disabled="isDisabled"
        :fetch-suggestions="querySearch"
        :trigger-on-focus="false"
        @select="handleSelect"
        clearable
        id="input"
        name="input"
        v-model="innerLocation"
        placeholder="请输入位置信息"
        style="flex: 1" />
      <el-button v-if="isShowSearchInput" type="primary" @click="searchLocation" :disabled="isDisabled"> 搜索地图 </el-button>
      <div v-if="error" class="el-form-item__error" style="margin-top: 4px">
        {{ error }}
      </div>
    </div>
    <!-- 地图容器：确保ref和样式正确 -->
    <div class="mapContainer" ref="mapContainer" :style="{ height: mapHeight, width: '100%' }"></div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, defineEmits, defineProps, onBeforeUnmount, nextTick } from 'vue';
import AMapLoader from '@amap/amap-jsapi-loader';
import { ElMessage } from 'element-plus';

// 1. 定义Props
const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({
      lng: '',
      lat: '',
      location: '',
    }),
  },
  // 是否显示输出框
  isShowSearchInput: {
    type: Boolean,
    default: true,
  },
  // 是否显示标题
  isShowLabel: {
    type: Boolean,
    default: true,
  },
  // 是否禁用
  isDisabled: {
    type: Boolean,
    default: false,
  },
  // 地图高度
  mapHeight: {
    type: String,
    default: '400px',
  },
  // 默认维度
  defaultLat: {
    type: Number,
    default: 32.039603,
  },
  // 默认经度
  defaultLng: {
    type: Number,
    default: 118.779745,
  },
  // 搜索范围
  searchCity: {
    type: String,
    default: '全国',
  },
  searchRadius: {
    type: Number,
    default: 1000,
  },
  // 地图缩放尺寸
  searchZoom: {
    type: Number,
    default: 10,
  },
});

// 2. 定义Emits
const emit = defineEmits(['update:modelValue', 'search-success', 'search-fail']);

const error = ref('');
// 3. 内部状态
const innerLng = ref(props.modelValue.lng);
const innerLat = ref(props.modelValue.lat);
const innerLocation = ref(props.modelValue.location);
const map = ref(null); // 地图实例
const marker = ref(null); // 标记点实例
const autocomplete = ref(null); // 自动补全实例
const zooms = ref(10);
const mapContainer = ref(null); // 地图容器ref
const AMap = ref(null); // 高德地图核心实例
const mapLoaded = ref(false); // 标记地图是否已加载完成

// 定义不同类型地点的缩放级别配置
const zoomConfig = {
  // 行政区域缩放级别
  region: {
    province: 6, // 省份：视角最广
    city: 10, // 城市
    district: 12, // 区县
    street: 14, // 街道
  },

  poi: 15,

  default: 10,
};

// const validate = (callback) => {
//   const { lng, lat, location } = props.modelValue;

//   let isValid = true;
//   let errorMsg = '';

//   if (!location?.trim()) {
//     errorMsg = '位置信息不能为空';
//     isValid = false;
//   } else if (!lng || !lat) {
//     errorMsg = '请选择有效的位置（需包含经纬度）';
//     isValid = false;
//   }

//   error.value = errorMsg;

//   if (typeof callback === 'function') {
//     callback(isValid);
//   }
//   return isValid;
// };

// 5. 辅助函数：根据地点类型获取对应缩放级别
const getZoomByLocationType = (geocode) => {
  if (!geocode) return zoomConfig.default;

  const level = geocode.level;
  switch (level) {
    case 'province':
      return zoomConfig.region.province;
    case 'city':
      return zoomConfig.region.city;
    case 'district':
      return zoomConfig.region.district;
    case 'street':
      return zoomConfig.region.street;
    case 'poi':
      return zoomConfig.poi;
    default:
      return zoomConfig.default;
  }
};

// 6. 辅助函数：通过名称判断行政区域类型（适配自动补全）
const getZoomByRegionName = (name) => {
  if (name.includes('省')) return zoomConfig.region.province;
  if (name.includes('市')) return zoomConfig.region.city;
  if (name.includes('区') || name.includes('县')) return zoomConfig.region.district;
  if (name.includes('街道') || name.includes('路')) return zoomConfig.region.street;
  // 默认按POI处理
  return zoomConfig.poi;
};

// 7. 监听内部状态变化，同步到父组件
watch(
  [innerLng, innerLat, innerLocation],
  () => {
    emit('update:modelValue', {
      lng: innerLng.value,
      lat: innerLat.value,
      location: innerLocation.value,
    });
    // validate();
  },
  { deep: true }
);

//
watch(
  () => props.modelValue,
  (newVal) => {
    innerLng.value = newVal.lng;
    innerLat.value = newVal.lat;
    innerLocation.value = newVal.location;
    if (mapLoaded.value && newVal.lng && newVal.lat) {
      updateMapCenter(newVal.lat, newVal.lng);
    }
  },
  { immediate: true, deep: true }
);

// 9. 初始化地图
const initMap = async (lat = props.defaultLat, lng = props.defaultLng) => {
  if (mapLoaded.value) return; // 避免重复初始化
  if (!mapContainer.value) {
    ElMessage.error('地图容器未找到');
    emit('search-fail', { msg: '地图容器未找到' });
    return;
  }

  try {
    // 配置安全密钥
    window._AMapSecurityConfig = {
      securityJsCode: 'fb25041765098d198effc97410ff2f60',
    };

    // 加载高德地图SDK
    const amapInstance = await AMapLoader.load({
      key: 'a41b6f0a3a803a32aacb4449237e395f',
      version: '2.0',
      plugins: ['AMap.Geocoder', 'AMap.AutoComplete', 'AMap.PlaceSearch', 'AMap.Marker'],
    });

    AMap.value = amapInstance;

    // 初始化地图：使用ref的DOM元素，而非id
    map.value = new amapInstance.Map(mapContainer.value, {
      zoom: zooms.value,
      center: [lng, lat],
      resizeEnable: true, // 开启自适应容器大小
    });

    // 添加标记点
    updateMarker(lat, lng);

    // 绑定地图点击事件
    bindMapClickEvent();

    // 初始化自动补全
    initAutoComplete();

    mapLoaded.value = true;
  } catch (err) {
    console.error('地图初始化失败：', err);
    mapLoaded.value = false;
    emit('search-fail', { msg: '地图初始化失败', error: err });
    ElMessage.error(`地图加载失败：${err.message}`);
  }
};

//  更新地图中心点
const updateMapCenter = (lat, lng) => {
  if (!map.value) return;
  map.value.setZoomAndCenter(zooms.value, [lng, lat]);
  updateMarker(lat, lng);
};

// 更新标记点
const updateMarker = (lat, lng) => {
  if (!AMap.value || !map.value) return;

  if (marker.value) {
    map.value.remove(marker.value);
    marker.value = null;
  }

  marker.value = new AMap.value.Marker({
    position: [lng, lat],
    zoomToAccuracy: true,
    title: innerLocation.value || '当前位置',
  });
  map.value.add(marker.value);
};

// 地图点击事件
const bindMapClickEvent = () => {
  if (!map.value || !AMap.value) return;

  map.value.off('click');

  map.value.on('click', (e) => {
    const { lng, lat } = e.lnglat;
    innerLng.value = lng;
    innerLat.value = lat;
    // 点击地图默认用POI级别缩放
    zooms.value = zoomConfig.poi;
    updateMapCenter(lat, lng);

    // 逆地理编码获取地址
    const geocoder = new AMap.value.Geocoder({
      city: props.searchCity,
      radius: props.searchRadius,
      extensions: 'all',
    });
    geocoder.getAddress([lng, lat], (status, result) => {
      if (status === 'complete' && result.info === 'OK') {
        innerLocation.value = result.regeocode.formattedAddress;
        // validate();
      }
    });
  });
};

// 13. 初始化自动补全
const initAutoComplete = () => {
  if (!AMap.value) return;
  AMap.value.plugin(['AMap.AutoComplete', 'AMap.PlaceSearch'], () => {
    const auto = new AMap.value.AutoComplete({
      city: props.searchCity,
    });
    autocomplete.value = auto;
    const placeSearch = new AMap.value.PlaceSearch({
      map: map.value,
      city: props.searchCity,
    });

    auto.on('select', (e) => {
      if (e.poi.location) {
        zooms.value = getZoomByRegionName(e.poi.name);
        innerLng.value = e.poi.location.lng;
        innerLat.value = e.poi.location.lat;
        innerLocation.value = e.poi.name;
        updateMapCenter(e.poi.location.lat, e.poi.location.lng);
        placeSearch.search(e.poi.name);
      }
    });
  });
};

// 14. 处理自动补全选择（整合动态缩放）
const handleSelect = async (item) => {
  if (item?.location) {
    zooms.value = getZoomByRegionName(item.name);
    innerLng.value = item.location.lng;
    innerLat.value = item.location.lat;
    updateMapCenter(item.location.lat, item.location.lng);
  } else if (item?.name) {
    ElMessage.info('正在获取区域中心点坐标...');
    await getRegionCenter(item.name);
  }
  // validate();
};

// 15. 获取行政区域中心点
const getRegionCenter = async (regionName) => {
  if (!AMap.value) return;

  const geocoder = new AMap.value.Geocoder({
    city: props.searchCity,
    extensions: 'all',
  });

  geocoder.getLocation(regionName, (status, result) => {
    if (status === 'complete' && result.info === 'OK') {
      const geocode = result.geocodes[0];
      if (geocode?.location) {
        // 根据地理编码结果动态设置缩放
        zooms.value = getZoomByLocationType(geocode);
        innerLng.value = geocode.location.lng;
        innerLat.value = geocode.location.lat;
        innerLocation.value = regionName;
        updateMapCenter(geocode.location.lat, geocode.location.lng);
        ElMessage.success('已定位到区域中心点');
      }
    } else {
      ElMessage.warning('无法获取该区域的坐标');
    }
  });
};

// 16. 搜索地图（核心：动态缩放逻辑）
const searchLocation = async () => {
  if (props.isDisabled) return;
  if (!innerLocation.value.trim()) {
    ElMessage.warning('请输入位置信息');
    emit('search-fail', { msg: '请输入位置信息' });
    return;
  }

  if (!mapLoaded.value) {
    ElMessage.info('地图正在初始化，请稍等...');
    await initMap();
  }

  if (!AMap.value) {
    ElMessage.error('地图初始化失败，无法搜索');
    emit('search-fail', { msg: '地图初始化失败' });
    return;
  }

  // 地理编码搜索
  const geocoder = new AMap.value.Geocoder({
    city: props.searchCity,
    radius: props.searchRadius,
    extensions: 'all',
  });

  geocoder.getLocation(innerLocation.value, (status, result) => {
    if (status === 'complete' && result.info === 'OK') {
      const geocode = result.geocodes[0];
      if (!geocode?.location) {
        ElMessage.warning('未查询到该位置的经纬度信息');
        emit('search-fail', { msg: '未查询到经纬度信息', result });
        return;
      }

      // 核心：根据地点类型动态设置缩放级别
      zooms.value = getZoomByLocationType(geocode);

      // 更新状态和地图
      innerLng.value = geocode.location.lng;
      innerLat.value = geocode.location.lat;
      updateMapCenter(geocode.location.lat, geocode.location.lng);

      emit('search-success', {
        location: innerLocation.value,
        lng: geocode.location.lng,
        lat: geocode.location.lat,
        geocodes: result.geocodes,
      });
      ElMessage.success('位置搜索成功');
    } else {
      const errMsg = `搜索失败：${result.info || '未知错误'}`;
      ElMessage.error(errMsg);
      emit('search-fail', { msg: errMsg, result });
    }
  });
};

// 边输边查询
const querySearch = async (queryString, cb) => {
  if (!autocomplete.value || !queryString.trim()) {
    cb([]);
    return;
  }

  try {
    const result = await new Promise((resolve, reject) => {
      autocomplete.value.search(queryString, (status, res) => {
        if (status === 'complete' && res.info === 'OK') {
          resolve(res.tips);
        } else {
          reject(res);
        }
      });
    });

    const suggestions = result.map((tip) => ({
      value: tip.name,
      name: tip.name,
      location: tip.location,
      ...tip,
    }));
    cb(suggestions);
  } catch (error) {
    console.log('搜索失败：', error);
    cb([]);
  }
};

// 18. 生命周期：挂载时初始化地图
onMounted(() => {
  nextTick(() => {
    const initLat = innerLat.value || props.defaultLat;
    const initLng = innerLng.value || props.defaultLng;
    initMap(initLat, initLng);
    if (innerLng.value && innerLat.value && innerLocation.value) {
      // validate();
    }
  });
});

// 19. 生命周期：卸载前销毁地图资源
onBeforeUnmount(() => {
  if (map.value) {
    map.value.destroy(); // 销毁地图实例
    map.value = null;
  }
  AMap.value = null;
  marker.value = null;
  autocomplete.value = null;
  mapLoaded.value = false;
});

// 20. 暴露方法给父组件
defineExpose({
  map: map.value,
  reloadMap: initMap,
  searchLocation,
  // validate,
});
</script>

<style scoped>
.mapContainer {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
}
</style>
