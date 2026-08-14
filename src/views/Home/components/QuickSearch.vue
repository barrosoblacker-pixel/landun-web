<template>
  <div class="quick-barrage">
    <div class="barrage-row" v-for="(row, rowIndex) in barrageRows" :key="rowIndex">
      <div
        class="barrage-track"
        :class="{ paused: !startScroll }"
        :style="{ '--duration': `${rowIndex === 1 ? 34 : 30}s`, '--delay': `${rowIndex * -7}s` }">
        <div class="barrage-group">
          <button class="barrage-item" @click="openUrl(item.url)" v-for="(item, index) in row" :key="`${rowIndex}-${index}`">
            <img :src="item.icon" alt="" class="icon" />
            <span>{{ item.name }}</span>
          </button>
        </div>
        <div class="barrage-group">
          <button class="barrage-item" @click="openUrl(item.url)" v-for="(item, index) in row" :key="`${rowIndex}-copy-${index}`">
            <img :src="item.icon" alt="" class="icon" />
            <span>{{ item.name }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import nationalEmblem from '@/assets/images/nationalEmblem.svg?url';
import servicePlatform from '@/assets/images/servicePlatform.svg?url';
import workStandard from '@/assets/images/workStandard.svg?url';
import safeProduction from '@/assets/images/safeProduction.svg?url';
import emergencyInformation from '@/assets/images/emergencyInformation.svg?url';
import specialOperationPersonnel from '@/assets/images/specialOperationPersonnel.svg?url';

defineProps({
  startScroll: {
    type: Boolean,
    default: true,
  },
});

const quickSearchList = [
  {
    name: '中华人民共和国交通运输部',
    url: 'https://www.mot.gov.cn/',
    icon: nationalEmblem,
  },
  {
    name: '中华人民共和国应急管理部',
    url: 'https://www.mem.gov.cn/',
    icon: nationalEmblem,
  },
  {
    name: '江苏省交通运输厅',
    url: 'https://jtyst.jiangsu.gov.cn/',
    icon: nationalEmblem,
  },
  {
    name: '国家法律法规数据库',
    url: 'https://flk.npc.gov.cn/',
    icon: nationalEmblem,
  },
  {
    name: '交通运输法规查询系统',
    url: 'http://law.mot.gov.cn/index.action',
    icon: nationalEmblem,
  },
  {
    name: '交通运输标准化信息系统',
    url: 'https://jtst.mot.gov.cn/search/std?q=&tid=gb',
    icon: nationalEmblem,
  },
  {
    name: '全国标准信息公共服务平台',
    url: 'https://std.samr.gov.cn/',
    icon: servicePlatform,
  },
  {
    name: '地方标准信息服务平台',
    url: 'https://dbba.sacinfo.org.cn',
    icon: servicePlatform,
  },
  {
    name: '国家标准全文公开系统',
    url: 'https://openstd.samr.gov.cn/bzgk/gb/',
    icon: nationalEmblem,
  },
  {
    name: '工标网',
    url: 'http://www.csres.com/',
    icon: workStandard,
  },
  {
    name: '中国安全生产网',
    url: 'http://www.aqsc.cn/',
    icon: safeProduction,
  },
  {
    name: '中国应急信息网',
    url: 'https://www.emerinfo.cn/',
    icon: emergencyInformation,
  },
  {
    name: '特种作业操作证查询',
    url: 'https://cx.mem.gov.cn/',
    icon: nationalEmblem,
  },
  {
    name: '全国特种设备公示信息查询平台',
    url: 'https://cnse.samr.gov.cn/info-pub/pub',
    icon: nationalEmblem,
  },
  {
    name: '江苏省建筑施工特种作业人员查询',
    url: 'http://58.213.147.240:7001/QLSXHY_TY/MattersCenter/Pages/Housing.aspx',
    icon: specialOperationPersonnel,
  },
];

const barrageRows = computed(() => {
  const rowCount = 3;
  return Array.from({ length: rowCount }, (_, index) => quickSearchList.filter((_, itemIndex) => itemIndex % rowCount === index));
});

const openUrl = (url) => {
  window.open(url, '_blank');
};
</script>

<style lang="scss" scoped>
.quick-barrage {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 20px;
  overflow: hidden;
}

.barrage-row {
  height: 40px;
  overflow: hidden;
}

.barrage-track {
  display: flex;
  width: max-content;
  animation: barrageMove var(--duration) linear infinite;
  animation-delay: var(--delay);
}

.barrage-track.paused {
  animation-play-state: paused;
}

.quick-barrage:hover .barrage-track {
  animation-play-state: paused;
}

.barrage-group {
  display: flex;
  gap: 20px;
  padding-right: 20px;
  flex-shrink: 0;
}

.barrage-item {
  height: 38px;
  padding: 0 20px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 0;
  border-radius: 19px;
  background: #fff;
  box-shadow: 0 6px 16px rgba(31, 45, 61, 0.12);
  color: #303846;
  font-size: 13px;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.barrage-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(31, 45, 61, 0.18);
}

.barrage-item span {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.icon {
  width: 17px;
  height: 18px;
  flex: 0 0 auto;
}

@keyframes barrageMove {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}
</style>
