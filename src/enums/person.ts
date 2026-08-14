import { enumToOptions } from '@/utils/enum';

export enum Sex {
  'MAN' = 'MAN',
  'FEMALE' = 'FEMALE',
}

export const sexOptions = enumToOptions(Sex, {
  MAN: '男',
  FEMALE: '女',
});
