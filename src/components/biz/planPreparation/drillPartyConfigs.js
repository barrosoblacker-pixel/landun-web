// 演练方案-编制
// import { defile } from '@/utils/jsencrypt';
import { router } from '@/router';
// import { getPlanDetail, updatePlan, updateActivityContent } from '@/data/productionCenter/specialWork/specialWorkApi';
import { detaDrillScheme, editDrillScheme } from '@/data/EmergencyResources/drillPlan';

// 默认配置
const DEFAULT_CONFIG = {
  backPath: '/',
  model: 'view',
};
export const createPlanContext = () => {
  const urlParams = new URLSearchParams(window.location.search);
  // 通过urlparams初始化的变量
  const initData = {
    fromPath: urlParams.get('fromPath') || DEFAULT_CONFIG.backPath,
    dataId: urlParams.get('dataId'),
    // activityId: urlParams.get('activityId'),
    model: urlParams.get('model') || DEFAULT_CONFIG.model,
    // moduleType: urlParams.get('moduleType') || null,
  };
  let detailInfo = {};

  return {
    // 返回方法
    handleBack: () => {
      const routeUrl = router.resolve({ path: initData.fromPath });
      window.open(routeUrl.href, 'LANDUN_SYSTEM');
      //   保存完成后关闭编制窗口
      window.close();
    },
    // 使用箭头函数this会指向外层作用域 或者bind存this
    // 保存方法
    saveFile: function (OnlyOfficeEditorRef) {
      const self = this; // 保存this引用
      return async () => {
        const files = await OnlyOfficeEditorRef.value.getFileObj();
        const fileId = files?.id || initData?.compileFilesArr?.id;
        await submitDrill(detailInfo, fileId, self);
      };
    },

    initPageData: async (OnlyOfficeEditorRef) => {
      let res = await detaDrillScheme({ id: initData.dataId });
      detailInfo = res.data || {};
      // let fileUrl = detailInfo?.files ? defile(detailInfo?.files[0]?.filePath) : null; // filepath解密
      //是否编辑模式 edit为编辑模式
      OnlyOfficeEditorRef.value.initDocxConfig({ fileInfo: detailInfo?.files?.[0], model: initData.model,title:detailInfo.name||"新建文档" });
    },
  };
};

async function submitDrill(detailInfo, fileId, self) {
  const params = {
    ...detailInfo,
    fileId,
    optMake: '1', // 编制
  };
  try {
    const res = await editDrillScheme(params);
    if (res.code === 200) {
      ElMessage.success('编制成功');
      self.handleBack(); // 现在 this 可用
    }
  } catch (error) {
    console.error('保存失败:', error);
  }
}
export const drillPartyConfigs = createPlanContext();
