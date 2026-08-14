import { inject, type Ref } from 'vue';

export enum RegionType {
  COUNTRY = '0',
  PROVINCIAL = '1',
  CITY = '2',
  COUNTY = '3',
}

export const ProjectManagementInjectKey = Symbol('ProjectManagementInjectKey');
export type ProjectManagementInject = {
  navIndex: Ref<number>;
  editingSupervisionId: Ref<string | undefined>;
  editingProjectId: Ref<string | undefined>;
  editingSectionId: Ref<string | undefined>;
};

export function useProjectManagement() {
  return inject(ProjectManagementInjectKey) as ProjectManagementInject;
}
