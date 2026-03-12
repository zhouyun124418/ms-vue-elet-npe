import Vue from 'vue'
import store from './store'
import axios from 'axios'
import VueAxios from 'vue-axios'
import MsVueElement from 'ms-vue-element'
import 'ms-vue-element/lib/theme-chalk/index.css'
// 此处开始import自定义组件
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'
import dicts from './assets/js/dicts'
import components from './components'
import MsVueElet from 'ms-vue-elet'
import 'ms-vue-elet/lib/ms-vue-elet.css'
import 'ms-vue-elet/lib/css/skin/one.less'
import 'ms-vue-elet/lib/css/style/base.less'
import './assets/css/base.css'
import App from './App.vue'
import router from './router'
import './assets/js/directive.js'
import SlideVerify from 'vue-monoplasty-slide-verify'

//弹窗默认点击遮罩改为不关闭 为了防止和拖拽冲突
MsVueElement.Dialog.props.closeOnClickModal.default = false

Vue.use(VueAxios, axios)
Vue.use(MsVueElement)
// 此处开始Vue.use自定义组件
Vue.use(dicts)
Vue.use(components)
Vue.use(MsVueElet)
Vue.use(SlideVerify)
Vue.use(require('vue-shortkey'),{ prevent: ['input', 'textarea'] })
Vue.config.productionTip = false

const vm = new Vue({
  el: '#app',
  router,
  store,
  render: h => h(App)
})
// 腾讯地图
// Vue.prototype.$TMap = window.TMap
window.vm = vm
