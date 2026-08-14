import { isObjectType } from 'remeda';
import { isRef, isReactive, type Ref } from 'vue';

/** 代替 Object.assign(reactive, value)，防止丢失响应式 */

export function patchReactivity<T extends object>(target: T | Ref<T>, patch: PartialDeep<T>): void {
  if (isRef(target)) {
    target = target.value;
  }
  for (const key in patch) {
    if (!Object.prototype.hasOwnProperty.call(patch, key)) continue;

    const patchValue = patch[key];
    const targetValue = target[key];

    if (isRef(targetValue)) {
      targetValue.value = patchValue;
    } else if (isReactive(targetValue) && isObjectType(patchValue)) {
      patchReactivity(targetValue, patchValue);
    } else {
      target[key] = patchValue as unknown as T[Extract<keyof T, string>];
    }
  }
}
