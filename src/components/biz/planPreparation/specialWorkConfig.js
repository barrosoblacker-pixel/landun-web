// 专项工作-编制
// import { defile } from '@/utils/jsencrypt';
import { router } from '@/router';
import { getPlanDetail, updatePlan, updateActivityContent } from '@/data/productionCenter/specialWork/specialWorkApi';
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
    activityId: urlParams.get('activityId'),
    model: urlParams.get('model') || DEFAULT_CONFIG.model,
    moduleType: urlParams.get('moduleType') || null,
  };
  let detailInfo = {};

  return {
    // 返回方法
    handleBack: () => {
      const routeUrl = router.resolve({ path: initData.fromPath });
      window.open(routeUrl.href, 'LANDUN_SYSTEM');
      //   保存完成后关闭编制窗口indow.close();
    },
    // 使用箭头函数this会指向外层作用域 或者bind存this
    // 保存方法
    saveFile: function (OnlyOfficeEditorRef, orgId, projectId) {
      const self = this; // 保存this引用
      return async () => {
        const files = await OnlyOfficeEditorRef.value.getFileObj();
        const fileId = files?.id || initData?.compileFilesArr?.id;
        if (initData.moduleType == 'activity') {
          // 活动总结/小结
          await submitActivityPlan(detailInfo, initData, orgId, projectId, fileId, self);
        } else {
          // 方案列表
          await submitPlan(detailInfo, initData, orgId, projectId, fileId, self);
        }
      };
    },

    initPageData: async (OnlyOfficeEditorRef) => {
      if (initData.moduleType == 'activity') {
        // 活动总结
        detailInfo = JSON.parse(urlParams.get('rowData'));
      } else {
        let res = await getPlanDetail(initData.dataId);
        detailInfo = res.data || {};
      }
      // let fileUrl = detailInfo?.wordFile ? defile(detailInfo?.wordFile[0]?.filePath) : null; // filepath解密

      //是否编辑模式 edit为编辑模式
      OnlyOfficeEditorRef.value.initDocxConfig({ fileInfo:detailInfo?.wordFile[0], model: initData.model,title:detailInfo.planName||'新建文档' });
    },
  };
};
async function submitPlan(detailInfo, initData, orgId, projectId, fileId, self) {
  const params = {
    ...detailInfo,
    id: initData.dataId,
    wordFileIds: [fileId],
    activityId: detailInfo.activityId,
    orgId,
    projectId,
  };
  try {
    const res = await updatePlan(params);
    if (res.code === 200) {
      ElMessage.success('编制成功');
      self.handleBack(); // 现在 this 可用
    }
  } catch (error) {
    console.error('保存失败:', error);
  }
}
async function submitActivityPlan(detailInfo, initData, orgId, projectId, fileId, self) {
  const params = {
    ...detailInfo,
    id: initData.dataId,
    wordFileIds: [fileId],
  };
  try {
    const res = await updateActivityContent(params);
    if (res.code === 200) {
      ElMessage.success('编制成功');
      self.handleBack(); // 现在 this 可用
    }
  } catch (error) {
    console.error('保存失败:', error);
  }
}
export const specialWorkConfigs = createPlanContext();
