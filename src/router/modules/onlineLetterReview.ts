import type { RouteRecordRaw } from 'vue-router';

const OnlineLetterReviewLayout = () => import('@/layouts/OnlineLetterReview.vue');
const examinationLetterPage = () => import('@/views/OnlineLetterReview/ExaminationByLetter/ExaminationByLetter.vue');

export const OnlineLetterReviewRouteMap: Record<string, Partial<RouteRecordRaw>> = {
  ONLINE_LETTER_REVIEW: { component: OnlineLetterReviewLayout, path: '/onlineLetter', redirect: { name: 'EXAMINATION_BY_LETTER' } },
  EXAMINATION_BY_LETTER: { component: examinationLetterPage },
};

export default OnlineLetterReviewRouteMap;
