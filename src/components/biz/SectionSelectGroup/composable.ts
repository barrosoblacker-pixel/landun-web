import { inject, type Ref } from 'vue';

type Controls = {
  hidden: boolean;
  disabled: boolean;
};

export type SectionSelectGroupParams = {
  control: {
    region: Controls;
    supervision: Controls;
    project: Controls;
    section: Controls;
  };
};

export const SectionSelectGroupInjectionKey = Symbol('SectionSelectGroup');

export function useSectionSelectGroup() {
  return inject(SectionSelectGroupInjectionKey) as { control: Ref<SectionSelectGroupParams['control']> };
}
