type ApiResult<T = null, U extends 'data' | 'rows' = 'data'> = U extends 'data'
  ? { code: number; data: T; msg: string }
  : { code: number; rows: T[]; total: number; msg: string };
