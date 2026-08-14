import type { Union } from 'ts-toolbelt';
import { useRequest } from 'vue-request';

export // eslint-disable-next-line @typescript-eslint/no-explicit-any
type UseRequestOptions<T extends (...args: any[]) => unknown> = Union.NonNullable<Parameters<typeof useRequest<Awaited<ReturnType<T>>>>[1]>;
