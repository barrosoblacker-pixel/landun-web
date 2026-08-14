// 管理制度-编制
// import { defile } from '@/utils/jsencrypt';
import { router } from '@/router';
import { getManagementDetailApi, updateManagementApi } from '@/data/ManagementSystem/management_systemApi';
import { ElMessage } from 'element-plus';
// 默认配置
const DEFAULT_CONFIG = {
  backPath: '/',
  model: 'view',
};
export const createPlanContext = () => {
  const urlParams = new URLSearchParams(window.location.search);
  // 通过urlParams初始化的变量
  const initData = {
    fromPath: urlParams.get('fromPath') || DEFAULT_CONFIG.backPath,
    id: urlParams.get('id'),
    model: urlParams.get('model') || DEFAULT_CONFIG.model,
    moduleType: urlParams.get('moduleType') || null,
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
    saveFile: function (OnlyOfficeEditorRef, orgId, projectId) {
      const self = this; // 保存this引用
      return async () => {
        const files = await OnlyOfficeEditorRef.value.getFileObj();
        const fileId = files?.id ?? initData?.compileFilesArr?.id;
        const params = {
          ...detailInfo,
          fileIds: [fileId ?? undefined],
          type: '0',
          orgId: detailInfo?.orgId ?? orgId,
          projectId: detailInfo?.projectId ?? projectId,
        };
        handleSubmit(params, self);
      };
    },

    initPageData: async (OnlyOfficeEditorRef) => {
      const result = await getManagementDetailApi({ id: initData.id });
      detailInfo = result?.data ?? {};  
      // let fileUrl = detailInfo?.makeFiles?.length ? defile(detailInfo?.makeFiles?.[0]?.filePath) : null; // filepath解密
      //是否编辑模式 edit为编辑模式
      OnlyOfficeEditorRef.value.initDocxConfig({ fileInfo:detailInfo?.makeFiles?.[0], model: initData.model,title:detailInfo.systemName
||"新建文档" });
    },
  };
};

export const handleSubmit = async (params, self) => {
  try {
    const res = await updateManagementApi(params, self);
    if (res.code === 200) {
      ElMessage.success('编制成功');
      self.handleBack(); // 现在 this 可用
    }
  } catch (error) {
    console.error('保存失败:', error);
  }
};
export const managementSystemConfigs = createPlanContext();
