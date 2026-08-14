import { isFunction } from 'remeda';
import { type MaybeRef, unref } from 'vue';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FunctionProperty<T, K extends keyof T> = K extends keyof T ? (T[K] extends (...args: any[]) => any ? K : never) : never;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FunctionParameters<T, K extends keyof T> = T[K] extends (...args: infer P) => any ? P : [];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FunctionReturnType<T, K extends keyof T> = T[K] extends (...args: any[]) => any ? ReturnType<T[K]> : never;

export function useExposedFn<T extends object, K extends keyof T>(targetRef: MaybeRef<T | undefined | null>, key: FunctionProperty<T, K>) {
  return ((...args: FunctionParameters<T, K>) => {
    const value = unref(targetRef);
    if (!value) return;

    const fn = value[key];
    if (!isFunction(fn)) return;

    return fn(...args) as FunctionReturnType<T, K>;
  }) as T[K];
}
