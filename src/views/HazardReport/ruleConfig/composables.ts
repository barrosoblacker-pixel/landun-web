import { cloneDeep, assign, fromPairs } from 'lodash';
import { useRequest } from 'vue-request';
import { useDebounceFn } from '@vueuse/core';
import { computed } from 'vue';
import { ReportConfigItem } from '@/data/hazardReport/hazard_reportType';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { IdentityTypeEnum } from '@/enums/global';

interface ApiParams {
  deptId?: string | number;
  projectId?: string | number;
  orgId?: string | number;
  type?: string;
  categoryType?: string;
  businessType?: string;
}

interface RuleConfigurationApi<T> {
  getList: (params?: ApiParams) => Promise<{ data: T[] }>;
  addItem: (params: Partial<T> & ApiParams) => Promise<unknown>;
}

interface FormItem {
  name: string;
  type: string;
  value: string;
  open: string;
  modelValue: unknown;
  field: 'value' | 'open';
}

export function useRuleConfiguration<T extends Record<string, FormItem>>(
  initialValues: T,
  transformers: Record<keyof T, [(value?: string) => unknown, (value: unknown) => unknown]>,
  api: RuleConfigurationApi<ReportConfigItem>,
  options?: {
    debounceTime?: number;
  }
) {
  const {
    runAsync: runGetAsync,
    data,
    loading,
    refreshAsync,
  } = useRequest(api.getList, {
    manual: true,
  });

  const { runAsync: runAddAsync, loading: addLoading } = useRequest(api.addItem, {
    manual: true,
    onSuccess: refreshAsync,
  });

  const originData = computed(() => data.value?.data);

  function transformForm(data: ReportConfigItem[]) {
    const entries = data?.map((item) => {
      const key = item.name as keyof T;
      const transform = transformers[key]?.[0];
      const modelItem = initialValues[key];
      const field = modelItem?.field as 'value' | 'open';
      const fieldValue = item[field];

      const value = { ...modelItem, ...item, modelValue: transform?.(fieldValue || '') ?? item.value };

      return [key, value];
    });

    return fromPairs(entries);
  }

  function transformFieldReverse(item: ReportConfigItem, model: T) {
    const key = item.name as keyof T;
    const transform = transformers[key][1];
    const modelItem = model[key];
    const field = modelItem?.field;
    const fieldValue = modelItem.modelValue;

    const clonedItem = cloneDeep(item);
    assign(clonedItem, { [field]: transform(fieldValue || '') });
    return clonedItem;
  }

  const submitField = useDebounceFn(async (key: keyof T, model: T, extraParams?: Record<string, unknown>) => {
    const item = cloneDeep(originData.value?.find((it: ReportConfigItem) => it.name === key));
    let payload: Partial<ReportConfigItem> & ApiParams;
    if (item) {
      payload = transformFieldReverse(item, model);
    } else {
      const transform = transformers[key][1];
      const modelItem = model[key];
      const field = modelItem.field;
      const fieldValue = modelItem.modelValue;
      payload = {
        ...modelItem,
        [field]: transform(fieldValue),
        modelValue: undefined,
        field: undefined,
      };
    }

    if (extraParams) {
      assign(payload, extraParams);
    }

    await runAddAsync(payload);
  }, options?.debounceTime ?? 300);

  return {
    originData,
    loading,
    addLoading,
    runGetAsync,
    refreshAsync,
    transformForm,
    submitField,
  };
}

export const transOpen = (value?: string) => Boolean(Number(value));
export const transOpenReverse = (value: unknown) => (value ? '1' : '0');
export const transString = (value?: string) => value ?? '';
export const transNumber = (value?: string) => Number(value ?? 0);

export function useDisabled() {
  // const myStore = useMyStore();
  // const userStore = ;

  const { userIdentity } = storeToRefs(useUserStore());
  // const { userInfo } = storeToRefs(userStore);
  // const { isAdmin, isJL, isSG, isJS } = toRefs(userInfo.value);
  const isDisabled = computed(() => {
    if (
      userIdentity.value?.type === IdentityTypeEnum.ADMIN ||
      userIdentity.value?.type === IdentityTypeEnum.CONSTRUCTION ||
      userIdentity.value?.type === IdentityTypeEnum.SUPERVISOR_UNIT ||
      userIdentity.value?.type === IdentityTypeEnum.CONSTRUCTION_COMPANY
    ) {
      return false;
    } else {
      return true;
    }
    // if (isJL.value) {
    //   if (bidSectionType.value === '3') {
    //     return true;
    //   } else {
    //     return false;
    //   }
    // }else {
    //   return true;
    // }
  });

  return {
    isDisabled,
  };
}
