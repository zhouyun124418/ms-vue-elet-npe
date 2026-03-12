const WebpackCodeInspectorPlugin = require('webpack-code-inspector-plugin')
const webpack = require('webpack')
module.exports = {
  // 应用部署的基本路径
  publicPath: '/',
  // 构建时的输出目录
  outputDir: 'dist',
  // 放置静态资源的目录
  assetsDir: 'assets',
  // html的输出路径
  indexPath: 'index.html',
  // 文件名哈希
  filenameHashing: true,
  // 页
  pages: {
    index: {
      entry: 'src/main.js',
      template: 'public/index.html',
      filename: 'index.html'
    }
  },
  // lint检查
  lintOnSave: false,
  // 是否使用带有浏览器内编译器的完整构建版本
  runtimeCompiler: true,
  // 如果你不需要生产环境的 source map，可以将其设置为 false 以加速生产环境构建
  productionSourceMap: process.env.NODE_ENV !== 'production',
  // 在生成的 HTML 中的 <link rel="stylesheet"> 和 <script> 标签上启用 Subresource Integrity (SRI)
  integrity: false,
  // css相关配置
  css: {
    // 是否将组件中的 CSS 提取至一个独立的 CSS 文件中
    extract: process.env.NODE_ENV === 'production',
    // 是否开启 CSS source maps
    sourceMap: false,
    // 向 CSS 相关的 loader 传递选项
    loaderOptions: {},
    // 为所有的 CSS 及其预处理文件开启 CSS Modules
    requireModuleExtension: true
  },
  chainWebpack: config => {
    // add this configuration in the development environment
    config.plugin('webpack-code-inspector-plugin').use(new WebpackCodeInspectorPlugin())
  },
  // 开发环境配置
  devServer: {
    open: false,
    host: '0.0.0.0',
    port: 7081,
    https: false
    // 跨域设置
    // proxy: {},
  },
  // webpack
  configureWebpack: {
    performance: { hints: false },
    externals: { './cptable': 'var cptable' },
    devtool: 'source-map',
    plugins: [
      new webpack.ProvidePlugin({
        _: 'lodash'
      })
    ]
  },
  // electron打包配置
  pluginOptions: {
    electronBuilder: {
      builderOptions: {
        extraResources: [
          // { from: './dll/', to: 'dll' }
        ]
      },
      externals: ['ffi-napi', 'ref-napi']
    }
  }
}
