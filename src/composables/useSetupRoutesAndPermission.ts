import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
import { queryRoleMenuList, useQueryRoleAppMenuTree } from '@/data/menu';
import { useUserStore } from '@/store/userStore';
import { MenuType } from '@/enums/menu';
import { menuTreeToRoutes } from '@/utils/route';
import { SupervisionType } from '@/enums/auth';
export async function useSetupRoutesAndPermission() {
  const { dynamicRoutes, permissions, permissionStatus } = storeToRefs(usePermissionStore());
  const { userIdentity } = storeToRefs(useUserStore());
  const { queryRoleAppMenuTree } = useQueryRoleAppMenuTree({
    onSuccess: async (res) => {
      const routes = menuTreeToRoutes(res.data);
      dynamicRoutes.value = routes;
    },
  });
  const menuList = await queryRoleMenuList({
    isManage: '0',
    menuType: MenuType.BTN,
    roleId: userIdentity.value?.roleId ?? '',
    identity: userIdentity.value?.type,
    // identity: userIdentity.value?.identityType,
    projectId: userIdentity.value?.type == 'INDUSTRY_EXPERT' ? undefined : (userIdentity.value?.projectId ?? ''),
    orgId: userIdentity.value?.type == 'INDUSTRY_EXPERT' ? undefined : (userIdentity.value?.orgId ?? ''),
    identityId: userIdentity.value?.type == 'INDUSTRY_EXPERT' ? userIdentity.value?.id : undefined,
    // supervisionId: '11111',
    // projectId:
    //   userIdentity.value?.type == 'CONSTRUCTION' ||
    //   userIdentity.value?.type == 'SUPERVISOR_UNIT' ||
    //   userIdentity.value?.type == 'CONSTRUCTION_COMPANY'
    //     ? userIdentity.value?.projectId
    //     : undefined,
    // orgId:
    //   userIdentity.value?.type == 'CONSTRUCTION' ||
    //   userIdentity.value?.type == 'SUPERVISOR_UNIT' ||
    //   userIdentity.value?.type == 'CONSTRUCTION_COMPANY'
    //     ? userIdentity.value?.orgId
    //     : undefined,
    supervisionId: SupervisionType[userIdentity.value?.type as keyof typeof SupervisionType] ? userIdentity.value?.supervisionId : undefined,
  });

  // const perms = menuList.data.map((item) => item.menuCode);
  const perms = menuList.data.map((item) => item.perms);

  permissions.value = perms;
  permissionStatus.value = false;
  // 判断 监管身份的给supervisionId。参见三方的给orgId和projectId. 行业专家INDUSTRY_EXPERT给roleId和身份id
  await queryRoleAppMenuTree({
    isManage: '0',
    menuType: `${MenuType.APP},${MenuType.DIR},${MenuType.MENU}`,
    roleId: userIdentity.value?.roleId ?? '',
    identityId: userIdentity.value?.type == 'INDUSTRY_EXPERT' ? userIdentity.value?.id : undefined,
    // roleId: userIdentity.value?.roleId ?? '396bb7ada6c846f708fe781a8cb7c248',
    // supervisionId: '11111',
    projectId: userIdentity.value?.type == 'INDUSTRY_EXPERT' ? undefined : (userIdentity.value?.projectId ?? ''),
    orgId: userIdentity.value?.type == 'INDUSTRY_EXPERT' ? undefined : (userIdentity.value?.orgId ?? ''),
    // projectId:
    //   userIdentity.value?.type == 'CONSTRUCTION' ||
    //   userIdentity.value?.type == 'SUPERVISOR_UNIT' ||
    //   userIdentity.value?.type == 'CONSTRUCTION_COMPANY'
    //     ? userIdentity.value?.projectId
    //     : undefined,
    // orgId:
    //   userIdentity.value?.type == 'CONSTRUCTION' ||
    //   userIdentity.value?.type == 'SUPERVISOR_UNIT' ||
    //   userIdentity.value?.type == 'CONSTRUCTION_COMPANY'
    //     ? userIdentity.value?.orgId
    //     : undefined,
    supervisionId: SupervisionType[userIdentity.value?.type as keyof typeof SupervisionType] ? userIdentity.value?.supervisionId : undefined,
  });

  return { queryRoleAppMenuTree };
}
