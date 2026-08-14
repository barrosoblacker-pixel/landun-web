import { $enum } from 'ts-enum-util';

export function enumToOptions<T extends Record<Extract<keyof T, string>, number | string>>(input: T, mapper: Record<keyof T, string>) {
  const options = $enum(input).map((value, key) => ({ label: mapper[key], value }));
  const optionsMapper = options.reduce(
    (acc, { value, label }) => {
      acc[value] = label;
      return acc;
    },
    {} as Record<number | string, string>
  );
  return {
    options,
    mapper: optionsMapper,
  };
}
