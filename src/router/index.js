import Vue from 'vue'
import VueRouter from 'vue-router'
import store from '../store'
import views from './view'
import packages from './package'
import { MsCookie, MsSystem, MsBases } from 'ms-vue-elet'
import axios from 'axios'
import Cookies from 'js-cookie'
Vue.use(VueRouter)

const api = store.state.api
const baseUrl = store.state.baseUrl

const routes = views.concat(packages)

const router = new VueRouter({
  routes
})

let routerTo
let routerFrom
let routerNext
// 路由权限判断
router.beforeEach((to, from, next) => {
  const token = to.query?.token
  if (token) {
    axios.get(process.env.VUE_APP_API + '/npe/jiangjinSsoLgin-0' + '?token=' + token).then(response => {
      const data = response.data
      if (data.type == '00') {
        MsCookie.addCookie('msTokenId', data.tokenId)
        next('/head')
      } else {
        alert('token校验失败')
      }
    })
  } else {
    // 是登录页，清除登录信息
    if (to.path === '/') {
      next('/')
      MsCookie.delCookie('msTokenId')
    }
    // 无需权限验证，直接进入页面
    if (to.meta.noRequireAuth) {
      next()
      return
    }
    // 没有tokenId，则一定要noRequireAuth
    if (windowTop().vm?.$store.state?.users.uid) {
      MsBases.init({
        userInfo: windowTop().vm.$store.state.users
      })
    }
    if (!MsCookie.getCookie('msTokenId')) {
      const tokenList = Object.keys(Cookies.get()).filter(item => item.includes('msTokenId'))
      // 如果刷新后有2个以上或没有 msTokenId 进登录页
      if (tokenList.length !== 1) {
        window.top.location.replace(baseUrl)
        return
      }
      // 如果1个 msTokenId 则继续访问
      const uid = tokenList[0].split('_')[0]
      MsBases.init({
        userInfo: { uid }
      })
    }
    //需要进行菜单权限验证
    if (to.meta.menuRoute) {
      const accessMenus = windowTop().vm?.$store.state.accessMenus || store.state.accessMenus
      if (to.meta.jumpValidate || accessMenus.indexOf(to.path) > -1) {
        next()
      } else {
        MsSystem.message('无访问权限', 'warning')
        return next(false)
      }
    }
  }

  // 确定与服务器的时间差
  routerTo = to
  routerFrom = from
  routerNext = next
  const internetTimeDiff = MsCookie.getCookie('internetTimeDiff')
  if (internetTimeDiff !== undefined && internetTimeDiff != null) {
    verifyUser()
  } else {
    MsSystem.post(api + '/time', {}, false, true, timeSuccess)
  }
})

router.afterEach(to => {
  if (to.meta.title) store.commit('BREADCRUMBS', { title: to.meta.title, name: to.name })
})

export default router

const timeSuccess = data => {
  MsCookie.addCookie('internetTimeDiff', (Number(data.time) + Number(data.internetTimeDiff) - Date.now()).toString())
  verifyUser()
}

const verifyUser = () => {
  if (routerTo.meta.noMenuRoute) {
    const data = {}
    MsSystem.post(api + '/systematic/verifyUser-1', data, true, true, verifyUserSuccess, error)
  } else if (routerTo.meta.menuRoute) {
    if (store.state.users.rid) {
      routerNext()
      return
    }
    const data = { menuUrl: routerTo.path }
    MsSystem.post(api + '/systematic/verifyUserMenu-1', data, true, true, verifyUserMenuSuccess, error)
  } else if (routerFrom.name === null) {
    return
  } else {
    routerNext()
  }
}

const verifyUserSuccess = data => {
  if (data.type === '00') {
    store.commit('INIT_USER', data.userInfo)
    routerNext()
    nothingDoingTime()
  } else {
    delCookie()
  }
}

const verifyUserMenuSuccess = data => {
  if (data.type === '00') {
    store.commit('INIT_USER', data.userInfo)
    routerTo.meta.title = data.menu.menuTitle
    store.commit('INIT_BTNS', data.btnList)
    routerNext()
    nothingDoingTime()
  } else {
    delCookie()
  }
}

const error = () => {
  if (routerTo.path === '/head') {
    const vm = windowTop().vm
    const h = vm.$createElement
    vm.$confirm('登录信息异常提醒', { title: '登录信息异常提醒', message: h('div', null, [h('p', null, '身份认证失败，请重新登录！！！'), h('p', null, '或'), h('p', null, '您的账号在另一地点登录，您被强制下线！！！'), h('p', null, '如果不是本人操作，建议您修改密码！！！')]), customClass: 'ms-message-box', iconClass: 'iconfont icon_td-msgwarn-F', confirmButtonClass: 'ms-button ms-button-primary-28', confirmButtonText: '确认', showCancelButton: false, closeOnClickModal: false, closeOnPressEscape: false, closeOnHashChange: false, showClose: false, type: 'warning' })
      .then(() => {
        window.top.location.replace(baseUrl)
      })
      .catch(() => {
        window.top.location.replace(baseUrl)
      })
    // window.top.location.replace(baseUrl)
  } else {
    MsSystem.message('网络连接失败', 'error')
  }
}

const windowTop = () => {
  return window.top === undefined || window.top === null || window.top.vm === undefined || window.top.vm === null ? window : window.top
}

const delCookie = () => {
  MsCookie.delCookie('msTokenId')
  window.top.location.replace(baseUrl)
}

const nothingDoingTime = () => {
  document.onmousemove = doingTime
  document.ontouchmove = doingTime
  document.onmousedown = doingTime
  document.onkeydown = doingTime
}

const doingTime = () => {
  MsCookie.addCookie('nothingDoingTime', Date.now().toString())
}
