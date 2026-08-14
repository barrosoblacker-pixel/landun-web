import { createHead } from '@unhead/vue/client';
import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import { createApp } from 'vue';
import { setupPermissionDirective } from '@/utils/permission';
import { getCurOrgAndProjectId, getCurSelectBidSectionType } from '@/utils/section';

import '@unocss/reset/tailwind.css';
import 'element-plus/theme-chalk/index.css';
import 'uno.css';
import '@/assets/styles/index.scss';
import './global.css';
import ElementPlusX from 'vue-element-plus-x';
import VueSignaturePad from 'vue-signature-pad';
import App from './App.vue';
import { router } from './router';
import { effect } from 'vue';
import { useUserStore } from './store/userStore';
import { useNow, useDateFormat } from '@vueuse/core';
import VxeUITable from 'vxe-table';
import 'vxe-table/es/style.css';
import DataVVue3 from '@kjgl77/datav-vue3';
import { initIdentityWindowSync } from '@/utils/identityWindowSync';
import { setupProductionSecurityGuard } from '@/utils/productionSecurity';
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

const head = createHead();

const app = createApp(App);

setupProductionSecurityGuard();
app.use(pinia);
app.use(router);
app.use(ElementPlusX);
app.use(head);
app.use(DataVVue3);
app.use(VxeUITable);
app.use(VueSignaturePad);
app.provide('getCurOrgAndProjectId', getCurOrgAndProjectId);
app.provide('getCurSelectBidSectionType', getCurSelectBidSectionType);
setupPermissionDirective(app);
app.mount('#app');
initIdentityWindowSync();
/* --------------------------------------------------------- 全局水印 --------------------------------------------------------- */
const effectCleanups: (() => void)[] = []; // 用于清理监听，防止内存泄漏
const formattedTime = useDateFormat(useNow(), 'YYYY-MM-DD HH:mm');
// 定义全局变量水印颜色
const watermarkColor = 'rgba(0, 0, 0, 0.12)';
// const watermarkDate = useDateFormat(useNow(), 'YYYY-MM-DD hh:mm');
const addWatermark = () => {
  // 清除上一次的监听（防止重复监听）
  effectCleanups.forEach((stop) => stop());
  effectCleanups.length = 0;

  // 获取窗口的宽度和高度
  const windowWidth = window.innerWidth;
  const windowHeight = window.innerHeight;

  // 每个水印块的宽度和高度
  const watermarkWidth = 200; // 水印块的宽度
  const watermarkHeight = 100; // 水印块的高度

  // 获取用户信息取水印渲染内容
  const userStore = useUserStore();
  // debugger;
  // return;
  const userInfo = userStore.userIdentity;

  // const userInfo = store.state?.value?.user?.userInfo;

  // 获取视口对角线大小
  const diagonalLength = Math.sqrt(windowWidth * windowWidth + windowHeight * windowHeight);

  // 创建水印元素
  const watermark = document.createElement('div');
  watermark.style.width = `${diagonalLength * 2}px`;
  watermark.style.height = `${diagonalLength * 2}px`;
  watermark.style.transformOrigin = '50% 50%';
  watermark.style.transform = 'rotate(-30deg)';
  watermark.style.overflow = 'visible';
  watermark.className = 'watermark';
  watermark.style.whiteSpace = 'nowrap';
  watermark.style.position = 'fixed';
  watermark.style.inset = `-${diagonalLength / 2 + 40}px`;
  watermark.style.pointerEvents = 'none';
  watermark.style.zIndex = '9999';

  // 设置水印行数
  const rows = Math.ceil(diagonalLength / watermarkHeight);

  // 设置每行显示的 div 数
  const divsPerRow = Math.ceil(diagonalLength / watermarkWidth);

  // 设置水印行间距
  const rowMarginBottom = 100;

  // 创建水印行和 div
  for (let i = 0; i < rows; i++) {
    const rowElement = document.createElement('div');
    // rowElement.style.margin = `${rowMarginBottom}px 0`;
    if (i % 2 === 0) {
      rowElement.style.margin = `${rowMarginBottom}px 0 0 -100px`;
    } else {
      rowElement.style.margin = `${rowMarginBottom}px 0 0 100px`;
    }
    rowElement.style.display = 'flex';

    for (let j = 0; j < divsPerRow; j++) {
      const divElement = document.createElement('div');
      divElement.style.width = `${watermarkWidth}px`;
      divElement.style.height = `${watermarkHeight}px`;
      divElement.style.fontSize = '12px';
      divElement.style.margin = '0 50px';
      divElement.style.color = watermarkColor;
      divElement.style.opacity = '0.5';

      const watermarkContent = document.createElement('div');
      watermarkContent.style.textAlign = 'center';

      const name = document.createElement('div');
      const depart = document.createElement('div');
      const date = document.createElement('div');
      // name.textContent = userInfo.sysUserAudit.nickName || userInfo.sysUserAudit.phonenumber;
      // depart.textContent = userInfo.sysUserAudit.sectionName || userInfo.sysUserAudit.deptName;
      name.textContent = userInfo?.name || '';
      depart.textContent = userInfo?.orgCode || '';
      date.textContent = formattedTime.value;

      const stopEffect = effect(() => {
        date.textContent = formattedTime.value; // 时间变化时，自动重写内容
      });
      effectCleanups.push(stopEffect); // 保存清理函数，后续移除水印时用
      watermarkContent.appendChild(name);
      watermarkContent.appendChild(depart);
      // if (userInfo?.sysUserAudit) watermarkContent.appendChild(depart);
      watermarkContent.appendChild(date);

      divElement.appendChild(watermarkContent);
      rowElement.appendChild(divElement);
    }

    watermark.appendChild(rowElement);
  }

  // 将水印元素添加到 body 中
  document.body.appendChild(watermark);
  return watermark;
};

let currentWatermark: Element | null = null;

router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  const isLogin = userStore.token;
  // 登录页不显示水印
  if (!isLogin) {
    // 清除现有的水印
    if (currentWatermark && currentWatermark?.parentNode) {
      currentWatermark?.parentNode?.removeChild(currentWatermark);
    }
    effectCleanups.forEach((stop) => stop()); // 清除时间监听
  } else if (to.path !== '/') {
    // 清除现有的水印
    if (currentWatermark && currentWatermark?.parentNode) {
      currentWatermark?.parentNode?.removeChild(currentWatermark);
    }
    // 生成新的水印
    currentWatermark = addWatermark();
    // 添加窗口大小变化的监听器
    window.addEventListener('resize', () => {
      // 清除现有的水印
      if (currentWatermark && currentWatermark?.parentNode) {
        currentWatermark?.parentNode?.removeChild(currentWatermark);
      }
      // 重新生成水印
      currentWatermark = addWatermark();
    });
    effectCleanups.forEach((stop) => stop());
  } else {
    if (currentWatermark && currentWatermark?.parentNode) {
      currentWatermark?.parentNode?.removeChild(currentWatermark);
    }
  }
  next();
});

// 在路由卸载时移除窗口大小变化的监听器
router.afterEach((to, from) => {
  const userStore = useUserStore();
  const isLogin = userStore.token;
  if (!isLogin || to.path === '/') {
    // 移除窗口大小变化的监听器
    window.removeEventListener('resize', () => {
      if (currentWatermark && currentWatermark?.parentNode) {
        currentWatermark?.parentNode?.removeChild(currentWatermark);
      }
      currentWatermark = addWatermark();
    });
    effectCleanups.forEach((stop) => stop());
  }
});
