import { emergencyPlanConfigs } from './configFactory';
import { specialWorkConfigs } from './specialWorkConfig';
import { drillPartyConfigs } from './drillPartyConfigs';
import { managementSystemConfigs } from './managementSystemConfigs';
// 按模块分类的配置
export const configModules = {
  emergencyPlan: emergencyPlanConfigs,
  specialWork: specialWorkConfigs,
  drillParty: drillPartyConfigs, //演练方案
  managementSystem: managementSystemConfigs, //管理制度
};

// 统一工厂函数
export const preparationInit = (configType = 'default') => {
  return configModules[configType] || configModules.emergencyPlan;
};
