import { inject, type Ref } from 'vue';

export const AnnouncementListInjectKey = Symbol('AnnouncementListInjectKey');

export type AnnouncementListInject = {
  isEditing: Ref<boolean>;
  editMode: Ref<'add' | 'edit'>;
  editingId: Ref<string | undefined>;
  navIndex: Ref<number>;
};

export const useAnnouncementList = () => {
  return inject(AnnouncementListInjectKey) as AnnouncementListInject;
};
