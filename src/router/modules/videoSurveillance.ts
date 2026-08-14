import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 视频监控----路由文件配置信息
 * @author lixiaobo
 * @date 2025-11-28
 * @update 2025-11-28
 */
const videoSurveillanceLayout = () => import('@/layouts/VideoSurveillanceLayout.vue');
const VideoSurveillance = () => import('@/views/VideoSurveillance/videoSurveillance/videoSurveillancePage.vue');
const VideoDeviceManagement = () => import('@/views/VideoSurveillance/deviceManagement/deviceManagementPage.vue');
const ExceptionalAlarm = () => import('@/views/VideoSurveillance/exceptionalAlarm/exceptionalAlarmPage.vue');

export const knowledgeBaseRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  VIDEOSURVEILLANCE: { component: videoSurveillanceLayout, path: '/videoSurveillance' },
  VIDEO_SURVEILLANCE: { component: VideoSurveillance },
  VIDEODEVICE_MANAGEMENT: { component: VideoDeviceManagement },
  EXCEPTIONAL_ALARM: { component: ExceptionalAlarm },
};

/**
 *
 * 视频监控 videoSurveillance
 * system:videoSurveillance:page        SYSTEM:VIDEOSURVEILLANCE:PAGE
 * system:videoSurveillance:listPage    SYSTEM:VIDEOSURVEILLANCE:LISTPAGE 查看
 * system:videoSurveillance:UrbanArea   SYSTEM:VIDEOSURVEILLANCE:URBANAREA 省市下拉
 * system:videoSurveillance:Supervision SYSTEM:VIDEOSURVEILLANCE:SUPERVISION 机构下拉
 * system:videoSurveillance:Project     SYSTEM:VIDEOSURVEILLANCE:PROJECT 项目下拉
 * system:videoSurveillance:Section     SYSTEM:VIDEOSURVEILLANCE:SECTION 标段下拉
 *
 * 设备管理 deviceManagement
 * system:videoDeviceManagement:page          SYSTEM:VIDEODEVICEMANAGEMENT:PAGE
 * system:videoDeviceManagement:UrbanArea     SYSTEM:VIDEODEVICEMANAGEMENT:URBANAREA
 * system:videoDeviceManagement:Supervision   SYSTEM:VIDEODEVICEMANAGEMENT:SUPERVISION
 * system:videoDeviceManagement:Project       SYSTEM:VIDEODEVICEMANAGEMENT:PROJECT
 * system:videoDeviceManagement:Section       SYSTEM:VIDEODEVICEMANAGEMENT:SECTION
 * system:videoDeviceManagement:addFolder     SYSTEM:VIDEODEVICEMANAGEMENT:ADDFOLDER 新增目录
 * system:videoDeviceManagement:renameFolder  SYSTEM:VIDEODEVICEMANAGEMENT:RENAMEFOLDER 重命名（目录）
 * system:videoDeviceManagement:deleteFolder  SYSTEM:VIDEODEVICEMANAGEMENT:DELETEFOLDER 删除（目录）
 * system:videoDeviceManagement:add           SYSTEM:VIDEODEVICEMANAGEMENT:ADD 新增设备
 * system:videoDeviceManagement:move          SYSTEM:VIDEODEVICEMANAGEMENT:MOVE 设备移动
 * system:videoDeviceManagement:edit          SYSTEM:VIDEODEVICEMANAGEMENT:EDIT 编辑
 * system:videoDeviceManagement:detail        SYSTEM:VIDEODEVICEMANAGEMENT:DETAIL 详情
 * system:videoDeviceManagement:delete        SYSTEM:VIDEODEVICEMANAGEMENT:DELETE 删除
 *
 * 异常警报 exceptionalAlarm
 * system:exceptionalAlarm:page         SYSTEM:EXCEPTIONALALARM:PAGE
 * system:exceptionalAlarm:UrbanArea    SYSTEM:EXCEPTIONALALARM:URBANAREA
 * system:exceptionalAlarm:Supervision  SYSTEM:EXCEPTIONALALARM:SUPERVISION
 * system:exceptionalAlarm:Project      SYSTEM:EXCEPTIONALALARM:PROJECT
 * system:exceptionalAlarm:Section      SYSTEM:EXCEPTIONALALARM:SECTION
 * system:exceptionalAlarm:export       SYSTEM:EXCEPTIONALALARM:EXPORT 台账导出
 *
 * 规则配置 暂无
 * system:videoRuleConfig:page          SYSTEM:VIDEORULECONFIG:PAGE
 *
 */

export default knowledgeBaseRouteMap;
