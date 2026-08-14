import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';
import postcssAutoPrefixer from 'autoprefixer';
import postcssNesting from 'postcss-nesting';
import postcssPresetEnv from 'postcss-preset-env';
// import { keys } from 'remeda';
import UnoCSS from 'unocss/vite';
import autoImport from 'unplugin-auto-import/vite';
import IconsResolver from 'unplugin-icons/resolver';
import Icons from 'unplugin-icons/vite';
import svg from 'unplugin-svg-vue-component/vite';
import svgBatch from 'vite-plugin-svg-vue-component-batch';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
import components from 'unplugin-vue-components/vite';
import { defineConfig, loadEnv } from 'vite';
import { VueMcp } from 'vite-plugin-vue-mcp';
// import pkg from './package.json';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const isDev = mode === 'development';
  const isProd = mode === 'production';
  // const isTest = mode === 'test';
  const isTest = mode === 'testone' || mode === 'testSecond' || mode === 'testThird';

  return {
    base: '/',
    plugins: [
      autoImport({
        // imports: ['vue'],
        resolvers: [
          ElementPlusResolver({
            importStyle: false,
          }),
          IconsResolver({
            enabledCollections: ['ep'],
          }),
        ],
        dirs: [],
        // dts: 'src/auto-imports.d.ts', // 生成类型声明文件
        eslintrc: {
          enabled: true,
          filepath: './.eslintrc-auto-import.json',
          globalsPropValue: true,
        },
      }),
      vue(),
      UnoCSS({
        hmrTopLevelAwait: false,
      }),
      svgBatch({
        dir: ['./src/assets/icons'],
      }),
      svg(),

      components({
        resolvers: [
          ElementPlusResolver({
            importStyle: false,
          }),
          IconsResolver({ enabledCollections: ['ep'] }),
        ],
        dirs: [],
        dts: false,
      }),
      Icons({
        compiler: 'vue3',
        autoInstall: true,
      }),
      VueMcp(),
    ],
    css: {
      postcss: isProd
        ? {
            plugins: [postcssNesting(), postcssPresetEnv({ stage: 3, features: { 'nesting-rules': false } }), postcssAutoPrefixer()],
          }
        : undefined,
    },
    esbuild: {
      drop: isProd ? ['debugger', 'console'] : [],
      keepNames: !isDev,
      dropLabels: isProd ? ['__DEV__'] : [],
      legalComments: isProd ? 'none' : 'inline',
      target: 'es2020',
      supported: {
        'top-level-await': true,
      },
    },
    worker: {
      format: 'es',
    },
    define: {
      __DEV__: isDev || isTest,
    },
    build: {
      minify: 'esbuild',
      // 全局禁用 sourcemap 以降低内存占用（部署环境内存有限）
      sourcemap: false,
      chunkSizeWarningLimit: 4096,
      // 内存优化配置
      target: 'es2020',
      reportCompressedSize: false,
      cssMinify: false,
      // 恢复默认内联阈值，减少 HTTP 请求
      assetsInlineLimit: 4096,
      // 优化: 减少打包过程中的内存使用
      write: true,
      // 关闭 rollup 的性能警告
      rollupOptions: {
        output: {
          // 简化代码分割策略，避免循环依赖
          manualChunks(id) {
            if (id.includes('node_modules')) {
              const modulePart = id.split('node_modules').at(-1);
              if (modulePart?.includes('element-plus')) {
                return 'ep';
              } else if (['/vue/', '/vue-router/', '/pinia/'].some((item) => modulePart?.includes(item))) {
                return 'vue';
              } else if (modulePart?.includes('@tato30/vue-pdf')) {
                return 'tato30-vue-pdf';
              }
              return 'vendor';
            }
          },
        },
        // 优化: 减少包体积优化的时间消耗
        treeshake: {
          moduleSideEffects: false,
          propertyReadSideEffects: false,
        },
      },
      // 压缩配置优化
      esbuildOptions: {
        legalComments: 'none',
      },
    },
    server: {
      hmr: {
        overlay: false,
      },
      host: '0.0.0.0',
      port: 3000,
      open: true,
      proxy: {
        [env.VITE_APP_BASE_API]: {
          target: env.VITE_BACKEND_API,
          changeOrigin: true,
          ws: true,
          // rewrite: (path) => path.replace(new RegExp('^' + env.VITE_APP_BASE_API), ''),
        },
      },
    },
    resolve: {
      alias: {
        '~': resolve(__dirname, './'),
        '@': resolve(__dirname, './src'),
      },
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
    },
    optimizeDeps: {
      include: [
        'vue',
        'vue-router',
        'pinia',
        'axios',
        'element-plus',
        '@vueuse/core',
        '@tato30/vue-pdf',
        '@vueup/vue-quill',
        'echarts',
        'path-to-regexp',
        '@wangeditor/editor',
        '@wangeditor/editor-for-vue',
      ],
      // 优化: 排除大型库，减少预构建时间
      exclude: ['echarts-wordcloud'],
    },
    // 优化: 缓存配置
    cacheDir: 'node_modules/.vite',
  };
});
