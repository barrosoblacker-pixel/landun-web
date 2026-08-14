// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function debounceFn<T extends (...args: any[]) => void>(fn: T, delay: number): (...funcArgs: Parameters<T>) => void {
  let timerId: ReturnType<typeof setTimeout> | null;

  return function (...args: Parameters<T>) {
    if (timerId) clearTimeout(timerId);

    timerId = setTimeout(() => {
      fn(...args);
      timerId = null; // 清除计时器ID，确保可以正确清除定时器
    }, delay);
  };
}
interface SourceType {
  label?: string;
  value?: string;
}
export function labelOf(value: string | number, source: SourceType[]) {
  return source.find((item) => item.value == value)?.label || '-';
}
