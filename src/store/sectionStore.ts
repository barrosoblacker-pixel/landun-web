import type { AreaInfo, SysOrgVO, SysProjectVO, SysSupervisionBO } from '@/data/permissionData';
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useSectionStore = defineStore('section', () => {
  const regionId = ref<string>(); // 地区id
  const supervisionId = ref<string>(); // 监管单位id
  const projectId = ref<string>(); // 项目id
  const sectionId = ref<string>(); // 标段id

  const areaList = ref<AreaInfo[]>(); // 地区list
  const supervisionList = ref<SysSupervisionBO[]>(); // 监管单位list
  const projectList = ref<SysProjectVO[]>(); // 项目list
  const sectionList = ref<SysOrgVO[]>(); // 标段list
  const orgList = ref<SysOrgVO[]>(); // 标段list 过滤后的
  const urbanArea = ref<boolean>();
  const supervision = ref<boolean>();
  const project = ref<boolean>();
  const section = ref<boolean>();
  const anyFilterEnabled = ref<boolean>();
  function resetSection() {
    supervisionId.value = undefined;
    projectId.value = undefined;
    sectionId.value = undefined;
  }
  function resetSelectionList() {
    areaList.value = [];
    supervisionList.value = [];
    projectList.value = [];
    sectionList.value = [];
    orgList.value = [];
    urbanArea.value = false;
    supervision.value = false;
    project.value = false;
    section.value = false;
    anyFilterEnabled.value = false;
  }

  return {
    regionId, // 地区id
    supervisionId, // 监管单位id
    projectId, // 项目id
    sectionId, // 标段id
    areaList, // 地区list
    supervisionList, // 监管单位list
    projectList, // 项目list
    sectionList, // 标段list
    orgList, // 标段list 过滤后的
    urbanArea, // 是否是现实市级
    supervision, //是否显示监管单位
    project, //是否显示项目
    section, //是否显示标段
    anyFilterEnabled, //筛选器的开关
    resetSection, // 重置标段信息
    resetSelectionList, // 重置选择信息
  };
});
