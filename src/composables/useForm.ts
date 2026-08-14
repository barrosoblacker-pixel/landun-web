import { useDebounceFn } from '@vueuse/core';
import { clone, isFunction, keys } from 'remeda';
import { ref, toRaw, computed, watch } from 'vue';
import type { FormInstance, FormItemInstance, FormRules } from 'element-plus';
import type { Ref } from 'vue';
import { cloneDeep } from 'lodash';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FormValues = { [key: string]: any };

interface ExtendedFormInstance {
  validate: FormInstance['validate'];
  validateField: FormInstance['validateField'];
  resetFields: FormInstance['resetFields'];
  clearValidate: FormInstance['clearValidate'];
  fields: Record<string, FormItemInstance>;
}

type UseFormOptions<T extends FormValues> = {
  initialValues?: T | (() => T);
  onSubmit?: (values: T) => Promise<void> | void;
  debounce?: number;
};

/** 返回 el-form 所需变量和函数 */
export function useForm<T extends FormValues>(options: UseFormOptions<T>) {
  const formRef: Ref<Undefinable<ExtendedFormInstance>> = ref();
  const initialValues = ref<Undefinable<T>>();

  const currentInitialValues = isFunction(options.initialValues) ? computed(options.initialValues) : ref<T>({} as T);

  const updateInitialValues = () => {
    if (!options.initialValues) {
      (currentInitialValues as Ref).value = {} as T;
    } else {
      (currentInitialValues as Ref).value = clone(options.initialValues);
    }
  };

  if (!isFunction(options.initialValues)) {
    updateInitialValues();
  } else {
    watch(currentInitialValues, () => {
      formValues.value = clone(currentInitialValues.value);
    });
  }

  const setInitialValues = (values: T) => {
    initialValues.value = values;
    resetForm();
  };
  const formValues = ref<T>(clone(currentInitialValues.value)) as Ref<T>;
  const loading = ref(false);
  const error = ref<Error | null>(null);

  const isValid = computed(() => {
    if (!formRef.value) return false;
    return keys(formRef.value.fields).every((field) => {
      const item = formRef.value?.fields[field];
      return item?.validateState !== 'error';
    });
  });

  const validate = async (): Promise<boolean> => {
    if (!formRef.value) return false;
    try {
      await formRef.value.validate();
      return true;
    } catch {
      return false;
    }
  };

  const validateField = async (prop: string): Promise<boolean> => {
    if (!formRef.value) return false;
    try {
      await formRef.value.validateField(prop);
      return true;
    } catch {
      return false;
    }
  };

  const clearValidate = (props?: string | string[]) => {
    formRef.value?.clearValidate(props);
  };

  const resetForm = () => {
    if (!formRef.value) return;
    formRef.value.resetFields();
    formValues.value = clone(currentInitialValues.value);
  };

  const debouncedSubmit = options.debounce && options.onSubmit ? useDebounceFn(options.onSubmit, options.debounce) : null;

  const submit = async () => {
    loading.value = true;
    error.value = null;

    try {
      const isValid = await validate();
      if (!isValid) return;

      if (options.onSubmit) {
        const values = clone(toRaw(formValues.value)) as T;
        if (debouncedSubmit) {
          await debouncedSubmit(values);
        } else {
          await options.onSubmit(values);
        }
      }
    } catch (err) {
      error.value = err as Error;
    } finally {
      loading.value = false;
    }
  };

  const handleSubmit = (onSubmit: (formValues: T) => void) => {
    onSubmit(cloneDeep(formValues.value));
  };

  const createRules = <U extends object = T>(rules: FormRules<U> | (() => FormRules<U>)) => {
    const rulesRef = isFunction(rules) ? computed(rules) : ref(rules);
    return rulesRef;
  };

  return {
    formRef,
    formValues,
    loading,
    error,
    isValid,
    validate,
    validateField,
    clearValidate,
    resetForm,
    submit,
    handleSubmit,
    setInitialValues,
    createRules,
  };
}
