import { useStorage } from '@vueuse/core';
import enUS from 'element-plus/es/locale/lang/en';
import zhCN from 'element-plus/es/locale/lang/zh-cn';
import { defineStore } from 'pinia';
import { computed, reactive, ref } from 'vue';

export const useAppStore = defineStore('app', () => {
  const sidebarStatus = useStorage('sidebarStatus', '1');
  const sidebar = reactive({
    opened: sidebarStatus.value ? !!+sidebarStatus.value : true,
    withoutAnimation: false,
    hide: false,
  });
  const device = ref<string>('desktop');
  const size = useStorage('size', 'default');
  const isShowViewer = ref<boolean>(false);
  const preview = ref<boolean>(false);
  const urlList = ref<Array<string>>([]);
  const dialogPreviewUrl = ref<string>();
  // 语言
  const language = useStorage('language', 'zh_CN');
  const languageObj: Record<string, unknown> = {
    en_US: enUS,
    zh_CN: zhCN,
  };

  const locale = computed(() => {
    return languageObj[language.value];
  });

  const toggleSideBar = (withoutAnimation: boolean) => {
    if (sidebar.hide) {
      return false;
    }

    sidebar.opened = !sidebar.opened;
    sidebar.withoutAnimation = withoutAnimation;
    if (sidebar.opened) {
      sidebarStatus.value = '1';
    } else {
      sidebarStatus.value = '0';
    }
  };

  const updateIsShowViewer = (flag: boolean) => {
    isShowViewer.value = flag;
  };

  const updatePreview = (flag: boolean) => {
    preview.value = flag;
  };

  const updateDialogPreviewUrl = (url: string) => {
    dialogPreviewUrl.value = url;
  };

  const updateUrlList = (list: Array<string>) => {
    urlList.value = list.length ? list : [];
  };

  const closeSideBar = ({ withoutAnimation }: { withoutAnimation: boolean }): void => {
    sidebarStatus.value = '0';
    sidebar.opened = false;
    sidebar.withoutAnimation = withoutAnimation;
  };
  const toggleDevice = (d: string): void => {
    device.value = d;
  };
  const setSize = (s: string): void => {
    size.value = s;
  };
  const toggleSideBarHide = (status: boolean): void => {
    sidebar.hide = status;
  };

  const changeLanguage = (val: string): void => {
    language.value = val;
  };

  return {
    device,
    sidebar,
    language,
    locale,
    size,
    isShowViewer,
    urlList,
    preview,
    dialogPreviewUrl,
    changeLanguage,
    toggleSideBar,
    closeSideBar,
    toggleDevice,
    setSize,
    toggleSideBarHide,
    updateIsShowViewer,
    updatePreview,
    updateDialogPreviewUrl,
    updateUrlList,
  };
});

export default useAppStore;
