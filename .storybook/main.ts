import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs'],
  framework: { name: '@storybook/react-vite', options: {} },
  staticDirs: ['../public'],
  // GH Pages では '/<repo>/storybook/' 配下に配置するため base を切り替える。
  // STORYBOOK_BASE_PATH 環境変数で制御。未指定なら '/' のままで dev/build 共に動く。
  async viteFinal(viteConfig) {
    const basePath = process.env.STORYBOOK_BASE_PATH ?? '/'
    return {
      ...viteConfig,
      base: basePath,
    }
  },
}

export default config
