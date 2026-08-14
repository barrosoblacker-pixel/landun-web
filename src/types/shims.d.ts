declare module '*.svg?component' {
  import type { DefineComponent, SVGAttributes } from 'vue';

  const Component: DefineComponent<SVGAttributes>;
  export default Component;
}
