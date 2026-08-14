import type { RouteRecordRaw } from 'vue-router';

/**
 * @description 会议系统----路由文件配置信息
 *
 */
const systemMeetingLayout = () => import('@/layouts/SystemMeetingLayout.vue');
const meetingStatics = () => import('@/views/SystemMeeting/meetingStastics/meetingStaticsPage.vue'); //会议统计
const meetingNotice = () => import('@/views/SystemMeeting/meetingNotice/meetingNoticePage.vue'); //会议通知
const meetingRecord = () => import('@/views/SystemMeeting/meetingRecord/meetingRecordPage.vue'); //会议记录

export const operationRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  SYSTEM_MEETING: { component: systemMeetingLayout, path: '/systemMeeting' },
  MEETING_STATICS: { component: meetingStatics },
  MEETING_RECORD: { component: meetingRecord },
  MEETING_NOTICE: { component: meetingNotice },
};

export default operationRouteMap;
