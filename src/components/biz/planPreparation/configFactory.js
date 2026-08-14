import { editEmergencylist } from '@/data/emergencyPlan/emergencyPlan';
// import { defile } from '@/utils/jsencrypt';
import { router } from '@/router';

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
    rowId: urlParams.get('id'),
    compileRecordNo: urlParams.get('compileRecordNo'),
    emergencyPlanType: urlParams.get('emergencyPlanType'),
    officeModule: urlParams.get('officeModule'),
    compileFilesArr: JSON.parse(urlParams.get('compileFiles') || '[]'),
    model: urlParams.get('model') || DEFAULT_CONFIG.model,
    name:urlParams.get('name')
  };
  return {
    // 返回方法
    handleBack: () => {
      const routeUrl = router.resolve({ path: initData.fromPath });
      window.open(routeUrl.href, 'LANDUN_SYSTEM');
      window.close();
    },
    // 使用箭头函数this会指向外层作用域 或者bind存this
    // 保存方法
    saveFile: function (OnlyOfficeEditorRef, orgId, projectId, userIdentity) {
      const self = this; // 保存this引用
      return async () => {
        const files = await OnlyOfficeEditorRef.value.getFileObj();
        const fileId = files?.id || initData?.compileFilesArr?.id;
        const params = {
          compilePeople: {
            userId: userIdentity.accountId,
            name: userIdentity.name,
            identityId: userIdentity.id,
          },
          id: initData.rowId,
          compileFileIds: [fileId],
          emergencyPlanType: initData.emergencyPlanType,
          orgId,
          projectId,
          ...(initData.compileRecordNo && { compileRecordNo: initData.compileRecordNo }),
        };
        try {
          const res = await editEmergencylist(params);
          if (res.code === 200) {
            ElMessage.success('编制成功');
            self.handleBack(); // 现在 this 可用
          }
        } catch (error) {
          console.error('保存失败:', error);
        }
      };
    },

    initPageData: (OnlyOfficeEditorRef) => {
      initData.compileFilesArr.fileInfo = initData.compileFilesArr; // filepath解密
      initData.compileFilesArr.model = initData.model; //是否编辑模式 edit为编辑模式
      initData.compileFilesArr.module = initData.officeModule;
      OnlyOfficeEditorRef.value.initDocxConfig({...initData.compileFilesArr,model:initData.model,title:initData.name||'新建文档'});
    },
  };
};
export const emergencyPlanConfigs = createPlanContext();
