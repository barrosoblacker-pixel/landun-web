import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 汽车吊----路由文件配置信息
 */
const CarHangingLayout = () => import('@/layouts/CarHangingLayout.vue');
const CarHangingCalculationPage = () => import('@/views/CarHanging/carHangingCalculation/carHangingCalculationPage.vue'); // 汽车吊计算
const CarTypeModelPage = () => import('@/views/CarHanging/carTypeModel/carTypeModelPage.vue'); // 设备型号库
const CalculationPage = () => import('@/views/CarHanging/Calculation/CalculationPage.vue'); // 计算书
export const carHangingRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  CARHANGING: { component: CarHangingLayout, path: '/carHanging', redirect: { name: 'CARHANGING' } },
  CARHANGINGCALCULATION: { component: CarHangingCalculationPage }, // 汽车吊计算
  CALCULATION: { component: CalculationPage }, // 计算书
  CARTYPEMODEL: { component: CarTypeModelPage }, // 设备型号库 system:
};

export default carHangingRouteMap;
