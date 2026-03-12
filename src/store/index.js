import Vue from 'vue'
import Vuex from 'vuex'
import Register from './modules/register'
import RegisterEdit from './modules/registerEdit'
import Registration from './modules/registration'
import Reservation from './modules/reservation'
import SimpleCode from './modules/simple_code'
import RegisterDialog from './modules/registerDialog'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    title: process.env.VUE_APP_TITLE,
    api: process.env.VUE_APP_API ? process.env.VUE_APP_API : window.location.protocol + '//' + window.location.host,
    file: process.env.VUE_APP_FILE ? process.env.VUE_APP_FILE : window.location.protocol + '//' + window.location.host,
    menuedList: process.env.VUE_APP_MENUED_LIST,
    baseUrl: process.env.BASE_URL,
    breadcrumbs: [],
    keepAlive: [],
    users: {},
    btns: [],
    ifBtns: false,
    showWatermark: false,
    routerLoading: false,
    skin: 'default',
    equBhkitmcombiList: [], //等价项目组合
    workInfoList: [],
    workInfoList1: [],
    occworkInfoList: [],
    welworkInfoList: [],
    accessMenus: [], //后端返回的菜单权限
    timer: null
  },
  mutations: {
    BREADCRUMBS: (state, breadcrumb) => {
      const index = state.keepAlive.indexOf(breadcrumb.name)
      if (index === -1) {
        state.breadcrumbs.push({ title: breadcrumb.title, name: breadcrumb.name })
        state.keepAlive.push(breadcrumb.name)
      } else {
        state.breadcrumbs.splice(index + 1, state.breadcrumbs.length - index)
        state.keepAlive.splice(index + 1, state.keepAlive.length - index)
      }
    },
    INIT_USER: (state, users) => {
      state.users = users
    },
    INIT_BTNS: (state, btns) => {
      state.btns = btns
      state.ifBtns = true
    },
    /**
     * 增加是否阻塞参数block
     * 默认false不阻塞，超过30秒自动隐藏，防止页面卡死
     * 对于确实有的接口响应时间长，设置block为true，可以阻塞loading直到响应完成
     */
    ROUTER_LOADING: (state, routerLoading, block = false) => {
      state.routerLoading = routerLoading
      if (state.routerLoading && !block) {
        if (state.timer) {
          clearTimeout(state.timer)
          state.timer = null
        }
        state.timer = setTimeout(() => {
          state.routerLoading = false
          if (state.timer) {
            clearTimeout(state.timer)
            state.timer = null
          }
        }, 30000)
      }
    },
    INIT_SKIN: (state, skin) => {
      state.skin = skin
    },
    // 等价项目组合
    EQU_BHKITMCOMBI_LIST: (state, equBhkitmcombiList) => {
      if (equBhkitmcombiList !== undefined && equBhkitmcombiList !== null) state.equBhkitmcombiList = []
      for (let i = 0, length = equBhkitmcombiList !== undefined && equBhkitmcombiList !== null ? equBhkitmcombiList.length : 0; i < length; i++) {
        state.equBhkitmcombiList.push(equBhkitmcombiList[i])
      }
    },
    //保存接口返回的用户菜单信息，用作路由跳转权限判断
    SET_ACCESS_MENUS: (state, menus) => {
      state.accessMenus = menus
    }
  },
  actions: {},
  modules: {
    Register,
    RegisterEdit,
    Registration,
    Reservation,
    SimpleCode,
    RegisterDialog
  }
})
