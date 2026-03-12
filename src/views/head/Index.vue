<template>
  <ms-location-replace ref="msLocationReplace" electronShowWidth="100%" electronShowHeight="100%" :electronCompareWidth="680" :electronCompareHeight="400">
    <div class="head-index">
      <div class="head-menus">
        <div>
          <img class="head-image" :style="headIconStyle" :src="headIcon" draggable="false" />
          <div class="head-line"></div>
        </div>
        <ms-menus-horizontal ref="msMenusHorizontal" @menuEvent="menuEvent"></ms-menus-horizontal>
        <div style="margin-right: 8px;" v-if="ifHeadUser">
          <el-popover popper-class="action-index-popper" placement="bottom" width="400" trigger="click" v-model="tipShow">
            <div class="tip-title">
              <img src="@/assets/ico/ic_zhongdayichang.png" alt="" />
              <span class="tip-title-text">重大异常提醒</span>
              <p @click="moreNotice">更多>></p>
            </div>
            <div class="tip-list">
              <div v-for="(item, index) in noticeList" :key="index" class="tip-list-1">
                <p @click="readTip(item)">{{ index + 1 }}、{{ item.messageContent }}</p>
              </div>
              <empty-index style="min-height: 200px !important;" :type="2" v-if="noticeList.length === 0"></empty-index>
            </div>
            <el-badge :value="noticeCount" slot="reference" :max="99" :hidden="noticeCount === 0">
              <el-button class="ms-button ms-handle-main-button tip-btn">
                <img src="@/assets/ico/ic_reminder.png" alt="" />
              </el-button>
            </el-badge>
            <!-- <el-button slot="reference">click 激活</el-button> -->
          </el-popover>
        </div>
        <handle-main ref="msHandleMain" layout="setup, minimize, maximize, close" :hasPdjh="hasPdjh" :fontIconPath="fontIconPath" :setupList="setupList" @openexe="open" @setup="mainSetup" @zoomEvent="zoomEvent" @close="mainClose()" :exeIconPath="exeIconPath"></handle-main>
      </div>
      <div v-if="ifExp" class="head-exp">
        <i class="head-exp-icon" :style="remindIconSvg"></i>
        <span style="margin-left: 14px; font-weight: 600;">服务到期提醒：</span>
        <span>{{ this.systemExpTip }}</span>
      </div>
      <ms-tabs v-if="ifMenusLoaded" ref="msTabs" @tabEvent="tabEvent" @tabIframeClickEvent="tabIframeClickEvent" @tabIframeLoadEvent="tabIframeLoadEvent" @zoomEvent="zoomEvent" :top="ifExp ? 78 : 40" :bottom="28" class="homeTab"></ms-tabs>
      <head-footer-index></head-footer-index>
      <ms-preview ref="msPreview"></ms-preview>
      <update-password ref="updatePasswordRef" @relogin="eventRelogin"></update-password>
      <SystemRegistration ref="systemRegistration"></SystemRegistration>
      <!-- 设备通讯配置 -->
      <equ-comm-config ref="equCommConfig"></equ-comm-config>
      <!-- 中卫信设备通信服务升级 -->
      <ms-updateservice></ms-updateservice>
      <!-- 医生呼叫端通信 -->
      <div class="doc-hjd" v-show="false">
        <ms-ipc ref="wsOpenDocRef" @message="wsSignature" @connect="connect"></ms-ipc>
      </div>
      <el-dialog title="快捷键配置" top="35vh" destroy-on-close custom-class="ms-dialog" :visible.sync="dialogVisible" :close-on-click-modal="false" width="50%" :before-close="handleClose" v-el-drag>
        <el-form :inline="true" :model="formInline" class="ms-form" style="padding:10px">
          <!-- v-model.trim="item.fastKey" -->
          <el-form-item :label="item.fastKeyName" v-for="(item, index) in fastkeyList" :key="item.fastType">
            <el-input
              @keydown.native="
                item.fastKey = ''
                keys = []
              "
              @keyup.native="e => captureShortcut(e, index)"
              class="ms-input"
              v-model.trim="item.fastKey"
              placeholder=""
              clearable
              :maxlength="500"
            ></el-input>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <div>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="handleClose">取消</el-button>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="addOrModifyUserFastkey">保存</el-button>
          </div>
        </span>
      </el-dialog>
      <major-anomaly ref="majorAnomalyRef" @refresh="loadTips"></major-anomaly>
    </div>
  </ms-location-replace>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import HeadFooterIndex from './footer/Index.vue'
import UpdatePassword from './components/updatepassword/Index.vue'
import SystemRegistration from './components/systemregistration/Index'
import HandleMain from './components/handleMain/Index'
import EquCommConfig from './components/equCommConfig/Index.vue'
import ApiData from '../../assets/js/api_data'
import Tools from '@/assets/js/tools.js'
import MajorAnomaly from './components/majorAnomaly/Index.vue'
export default {
  name: 'HeadIndex',
  components: { HeadFooterIndex, UpdatePassword, SystemRegistration, EquCommConfig, HandleMain, MajorAnomaly },
  data() {
    return {
      ifElectron: false,
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      ifSaas: process.env.VUE_APP_OPEN_SAAS,
      headIcon: null,
      headIconWidth: 0,
      ctrlScrollZoomTime: Date.now(),
      ifExit: false,
      ifMenusLoaded: false,
      intervalId: null,
      ifExp: false,
      systemExpTip: process.env.VUE_APP_SYSTEM_EXP_TIP,
      timer: '',
      loginOutTime: '30',
      hasPdjh: false,
      dialogVisible: false,
      msForm: {
        parameterList: []
      },
      formInline: {
        user: '',
        region: ''
      },
      shortTransfer: {
        Delete: 'del',
        Backspace: 'backspace',
        Insert: 'insert',
        NumLock: 'numlock',
        CapsLock: 'capslock',
        Pause: 'pause',
        ContextMenu: 'contextmenu',
        ScrollLock: 'scrolllock',
        BrowserHome: 'browserhome',
        MediaSelect: 'mediaselect',
        Shift: 'shift',
        Control: 'ctrl',
        Alt: 'alt',
        'Alt Graph': 'altgraph',
        'Super (Windows or Mac Cmd)': 'meta',
        'Arrow Up': 'arrowup',
        'Arrow Down': 'arrowdown',
        'Arrow Left': 'arrowleft',
        'Arrow Right': 'arrowright',
        Enter: 'enter',
        Escape: 'esc',
        Tab: 'tab',
        Space: 'space',
        'Page Up': 'pageup',
        'Page Down': 'pagedown',
        Home: 'home',
        End: 'end'
      },
      keys: [],
      fastkeyList: [],
      tipShow: false,
      ifHeadUser: false,
      tipTimer: null,
      noticeList: [],
      noticeCount: 0
    }
  },
  watch: {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    headIconStyle() {
      return `width: ${this.headIconWidth}px !important;`
    },
    fontIconPath() {
      return `${require(`../../assets/${this.skin}/font-size.svg`)}`
    },
    exeIconPath() {
      return `${require(`../../assets/${this.skin}/instrument-docking-configuration.svg`)}`
    },
    remindIconSvg() {
      return `background: url(${require(`../../assets/${this.skin}/ic_remind.svg`)}) center center no-repeat;`
    },
    setupList() {
      return [
        { iconPath: `${require(`../../assets/${this.skin}/register.svg`)}`, content: '系统注册' },
        { iconPath: `${require(`../../assets/${this.skin}/register.svg`)}`, content: '快捷键设置' },
        { iconPath: `${require(`../../assets/${this.skin}/instrument-docking-configuration.svg`)}`, content: '设备通讯配置' },
        { iconPath: `${require(`../../assets/${this.skin}/change-password.svg`)}`, content: '修改密码' },
        { iconPath: `${require(`../../assets/${this.skin}/log-out.svg`)}`, content: '退出登录' }
      ]
      // if (this.hasPdjh) {
      //   return [
      //     { iconPath: `${require(`../../assets/${this.skin}/register.svg`)}`, content: '系统注册' },
      //     { iconPath: `${require(`../../assets/${this.skin}/instrument-docking-configuration.svg`)}`, content: '打开呼叫端' },
      //     { iconPath: `${require(`../../assets/${this.skin}/instrument-docking-configuration.svg`)}`, content: '设备通讯配置' },
      //     { iconPath: `${require(`../../assets/${this.skin}/change-password.svg`)}`, content: '修改密码' },
      //     { iconPath: `${require(`../../assets/${this.skin}/log-out.svg`)}`, content: '退出登录' }
      //   ]
      // } else {
      //   return [
      //     { iconPath: `${require(`../../assets/${this.skin}/register.svg`)}`, content: '系统注册' },
      //     { iconPath: `${require(`../../assets/${this.skin}/instrument-docking-configuration.svg`)}`, content: '设备通讯配置' },
      //     { iconPath: `${require(`../../assets/${this.skin}/change-password.svg`)}`, content: '修改密码' },
      //     { iconPath: `${require(`../../assets/${this.skin}/log-out.svg`)}`, content: '退出登录' }
      //   ]
      // }
    }
  },
  beforeCreate() {
    this.$msElectron.baseElectronIpcRenderer('electron-win-show', false)
    this.$msElectron.baseElectronIpcRenderer('electron-remove')
    this.$msElectron.baseGetIpcRendererRemoveAll()
    this.$msElectron.baseElectronIpcRenderer('electron-win-size', 1320, 1040, 1320, 1040, true, true, true, true)
    this.$nextTick(() => this.$refs['msHandleMain'] && this.$refs['msHandleMain'].setMax())
  },
  created() {
    // 获取服务到期提醒
    this.expirationService()
    this.ifElectron = this.$msElectron.baseIsElectron()
    this.initWindow()
    this.apiCache()
    this.$msSystem.post(this.api + '/npe/systemAuthExp-1', {}, true, true, data => (this.ifExp = data.ifExp))
    this.getUserMenus()
  },
  mounted() {
    const self = this
    window.onbeforeunload = function() {
      self.$destroy()
    }
    this.getIsPdjh()

    Tools.isAutoLoginOut(this, res => {
      this.loginOutTime = res.loginOutTime
      if (res.ifLoginOut == '1') {
        this.$msCookie.addCookie('nothingDoingTime', Date.now().toString())
        this.timer = setInterval(this.nothingDoing, 2000)
      }
    })

    // 获取浏览器图标、标题
    this.getExploreTilte()
    this.$msElectron.baseElectronIpcRenderer('electron-win-show', true)
    window.addEventListener('mousewheel', this.mousewheel, { passive: false })
    this.setMsForageUser()
    this.intervalId = setInterval(() => {
      this.$msSystem.post(this.api + '/systematic/keepOnline-1', {}, true, true)
    }, 3600000)
    // 根据中心注册码 判断是否外出体检 && 是否包含微信权限(获取接口参数)
    this.getIfOut()
  },
  methods: {
    //获取用户菜单
    getUserMenus() {
      this.$msSystem.get(this.api + '/systematic/getUserMenuList-1', {}, true, true, res => {
        const accessMenus = []
        res.menuList?.forEach(i => {
          if (i.menuType == 1 && i.menuUrl) {
            accessMenus.push(i.menuUrl)
          }
        })
        this.$store.commit('SET_ACCESS_MENUS', accessMenus)
      })
    },
    addOrModifyUserFastkey() {
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyUserFastkey-1',
        { fastkeyList: this.fastkeyList },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message('保存成功', 'success')
            this.handleClose()
          }
        },
        this.error
      )
    },
    getUserFastkeyList() {
      this.$msSystem.get(
        this.api + '/npe/getUserFastkeyList-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.fastkeyList = data.fastkeyList
          }
        },
        this.error
      )
    },
    captureShortcut(event, index) {
      // 捕获用户按下的按键
      this.keys.unshift(this.shortTransfer[event.key] ?? event.key)
      this.fastkeyList[index].fastKey = this.keys.join('+')
    },
    handleClose() {
      this.dialogVisible = false
      this.fastkeyList = []
    },
    //获取是否有排队叫号功能参数
    getIsPdjh() {
      this.$msApiCache.parameterCacheValue(this, 'IF_SEND_QUEUE', parameterValue => {
        this.hasPdjh = parameterValue == 0 ? false : true
      })
    },
    //
    connect(connect) {},

    wsSignature(message) {
      if (message.apuType == 'CALLNUM' && message.operate == 'gettokenid') {
        const dateNow = Date.now() + Number(this.$msCookie.getCookieDefault('internetTimeDiff', 0))
        const tokenId = this.$msSm.sm2Encrypt123(this.$msSm.sm2Decrypt123(this.$msCookie.getCookie('msTokenId')) + ',' + dateNow)
        this.$refs['wsOpenDocRef'] && this.$refs['wsOpenDocRef'].send({ apuType: 'CALLNUM', operate: 'tokenid', tokenid: tokenId, ms: dateNow, callNo: message.callNo })
      }
    },
    // 打开医生端
    open(index) {
      this.$store.commit('ROUTER_LOADING', true)
      // 获取指定端口
      const p1 = new Promise(resolve => {
        const data = {
          parameterKeys: CodeEnum.QUEUE_EXTENSION_PORT.key
        }
        this.$msSystem.get(
          this.api + '/systematic/getParameterListByParameterKeys-0',
          data,
          false,
          true,
          data => {
            if (data.type === '00') {
              let URL = (data.parameterList && data.parameterList.length && data.parameterList[0].parameterValue) || ''
              if (!URL) {
                // const arr = this.api.split(':')
                // arr.splice(-1, 1, '9009')
                URL = this.api
              }
              resolve(URL)
            }
          },
          this.error
        )
      })
      const p2 = new Promise(resolve => {
        this.$msSystem.get(this.api + '/npe/queryQueueUserInfo-1', {}, true, true, data => {
          if (data.type === '00') {
            const tokenUid = this.$msSm.sm4JsDecrypt(data.queueUid || '')
            resolve(tokenUid)
          }
        })
      })
      Promise.all([p1, p2]).then(res => {
        this.$store.commit('ROUTER_LOADING', false)
        const [URL, tokenUid] = res
        console.log('接口调用成功', { apuType: 'CALLNUM', operate: 'open', URL, tokenUid, callNo: index, uid: this.users.uid })
        this.$refs['wsOpenDocRef'] && this.$refs['wsOpenDocRef'].send({ apuType: 'CALLNUM', operate: 'open', URL, tokenUid, callNo: index, uid: this.users.uid })
      })
    },
    // 检查中卫信设备通信服务运行状态
    check() {
      this.$refs['wsOpenDocRef'] && this.$refs['wsOpenDocRef'].check()
    },

    //自动退出
    nothingDoing() {
      // 30分钟无任何操作，自动登出
      const dateNow = Date.now()
      const nothingDoingTime = Number(this.$msCookie.getCookie('nothingDoingTime'))
      if (dateNow - nothingDoingTime > Number(this.loginOutTime) * 60 * 1000) {
        clearInterval(this.timer)
        this.timer = null
        this.ifExit = true
        // 因为confirm组件隐藏需要300毫秒，所以这里延时332毫秒
        this.loginOut()
        // this.$refs.headHeader.$refs.headHeaderProfile.loginOut()
        alert('为了保障您的数据安全，本系统' + this.loginOutTime + '分钟内无任何操作，将自动登出！！！\n您的最后一次操作时间为：' + this.$msSystem.formatDate(nothingDoingTime, 'YYYY-MM-DD HH:mm:ss') + '\n本次自动登出时间为：' + this.$msSystem.formatDate(dateNow, 'YYYY-MM-DD HH:mm:ss'))
      }
    },

    // 获取浏览器图标、标题
    async getExploreTilte() {
      const title = await this.$msJsStore.getJsStore('SYS_TITILE')
      // 修改浏览器title
      document.title = title
      const sysIco = await this.$msJsStore.getJsStore('SYS_ICO')
      // 修改浏览器小图标
      const newSysIco = sysIco && this.ifSaas === 'true' ? sysIco : this.$store.state.baseUrl + 'favicon.ico'
      Tools.changeFavicon(newSysIco)
      // 获取操作页LOGO
      const headerLogoStore = await this.$msJsStore.getJsStore('HEADER_LOGO')
      this.headIcon = this.ifSaas === 'false' ? this.$store.state.baseUrl + 'img/header_icon.svg' : headerLogoStore
      const headIconImg = new Image()
      headIconImg.src = this.headIcon
      headIconImg.onload = () => {
        this.headIconWidth = Math.ceil((headIconImg.width * 22) / headIconImg.height / 12) * 12
      }
    },
    // 服务到期提醒
    expirationService() {
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        parameterKeys: CodeEnum.EXPIRE_REMIND_MESSAGE.key
      }
      this.$msSystem.get(
        this.api + '/systematic/getParameterListByParameterKeys-1',
        data,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.systemExpTip = (data.parameterList && data.parameterList.length && data.parameterList[0].parameterValue) || process.env.VUE_APP_SYSTEM_EXP_TIP
          }
        },
        this.error
      )
    },
    // 判断是否外出(注册) && 是否包含微信权限
    getIfOut() {
      this.$msSystem.get(
        this.api + '/npe/queryRegisterType-1',
        {},
        true,
        true,
        async data => {
          if (data.type !== '00') return
          // 是否外出
          const ifOut = ~~data.registSystem == 2 ? true : false
          // 是否包含微信权限
          const ifWxchat = data.canWxModify || false
          // 是否包含从业
          const ifCy = data.ifContainCy || false

          // 是否是科室负责人
          this.ifHeadUser = data.ifHeadUser || false
          if (this.ifHeadUser) {
            if (this.tipTimer) {
              clearInterval(this.tipTimer)
              this.tipTimer = null
            }
            if (!this.tipTimer) {
              this.loadTips()
              this.tipTimer = setInterval(() => {
                this.loadTips()
              }, 30000)
            }
          } else {
            if (this.tipTimer) {
              clearInterval(this.tipTimer)
              this.tipTimer = null
            }
          }

          await this.$msJsStore.addJsStore([
            { key: CodeEnum.REGISTER_IF_OUT.key, value: JSON.stringify(ifOut) },
            { key: CodeEnum.REGISTER_IF_WECHAT.key, value: JSON.stringify(ifWxchat) },
            { key: CodeEnum.REGISTER_IF_CY.key, value: JSON.stringify(ifCy) }
          ])
          if (ifWxchat) return
          // 控制微信菜单显示 | 隐藏
          this.handlerLimitsWx()
        },
        this.error
      )
    },
    loadTips() {
      this.$msSystem.get(
        this.api + '/npe/getTjNotificationList-1',
        {},
        true,
        true,
        data => {
          if (data.type !== '00') return
          this.noticeList = data.tjNotificationList || []
          this.noticeCount = data.count || 0
        },
        this.error
      )
    },
    readTip(item) {
      this.$msSystem.postJson(
        this.api + '/npe/updateNotificationState-1',
        { ridList: [item.rid] },
        true,
        true,
        data => {
          if (data.type !== '00') return
          this.loadTips()
        },
        this.error
      )
    },
    moreNotice() {
      this.tipShow = false
      this.$refs['majorAnomalyRef'] && (this.$refs['majorAnomalyRef'].itemVisible = true)
    },
    /**
     * 查找微信路由 根据权限控制显示 | 隐藏
     */
    handlerLimitsWx() {
      // 微信菜单控制显示和隐藏
      const routerArr = this.$router.options.routes
      for (let i = 0; i < routerArr.length; i++) {
        if (routerArr[i].children) {
          const res = routerArr[i].children.find(e => e.name === 'BasicDecorate')
          if (res) {
            res.meta.ifShowMenu = false
            // 更新菜单
            this.$refs['msMenusHorizontal'] && this.$refs['msMenusHorizontal'].filterRoute()
            break
          }
        }
      }
    },
    /**
     * 暴露接口
     * */
    initWindow() {
      const self = this
      // 暴露imagePreview接口
      // 图片预览窗口打开并显示
      // this.$msSystem.windowTop()['imagePreview'](srcList, activeIndex)
      // srcList：图片集合
      // activeIndex：默认显示的图片index
      window['imagePreview'] = (srcList, activeIndex) => {
        this.$nextTick(() => {
          self.$refs['msPreview'] && self.$refs['msPreview'].setDialogData(srcList, activeIndex)
        })
      }
      // 暴露tabsNameAcitve接口
      // 获取当前选中的tab
      // this.$msSystem.windowTop()['tabsNameAcitve']()
      window['tabsNameAcitve'] = () => {
        return self.$refs['msTabs'] && self.$refs['msTabs'].internalTabsNameAcitve()
      }
      // 暴露backHome接口
      // 回到首页，并指定是否刷新首页
      // this.$msSystem.windowTop()['backHome'](refresh)
      window['backHome'] = refresh => {
        return self.$refs['msTabs'] && self.$refs['msTabs'].internalBackHome(refresh)
      }
      // 暴露getMenuList接口
      // 获取自己有权限的所有菜单对象集合
      // this.$msSystem.windowTop()['getMenuList']()
      window['getMenuList'] = () => {
        return self.$refs['msMenusHorizontal'] && self.$refs['msMenusHorizontal'].internalGetMenuList()
      }
      // 暴露toMenuList接口
      // 将菜单编码集合转化为自己有权限的菜单对象集合，不包含目录
      // this.$msSystem.windowTop()['toMenuList'](menuCodeList)
      window['toMenuList'] = menuCodeList => {
        return self.$refs['msMenusHorizontal'] && self.$refs['msMenusHorizontal'].internalToMenuList(menuCodeList)
      }
      // 暴露menuOpen接口
      // 打开指定菜单编码的菜单，不包含目录
      // this.$msSystem.windowTop()['menuOpen'](menuCode)
      window['menuOpen'] = menuCode => {
        return self.$refs['msMenusHorizontal'] && self.$refs['msMenusHorizontal'].internalMenuOpen(menuCode)
      }
      // 暴露ctrl+滚动接口
      // this.$msSystem.windowTop()['ctrlScroll'](deltaY)
      window['ctrlScroll'] = deltaY => this.ctrlScrollZoom(deltaY)
    },
    async apiCache() {
      await this.$msJsStore.delPrefixesJsStore(['PARAMETER_', 'SIMPLECODE_', 'CURRENCY_'])
      Tools.peTypeList(this, data => {
        const peTypeList = []
        for (let i = 0, length = data.length; i < length; i++) {
          peTypeList.push(data[i].key)
        }
        this.$nextTick(() => {
          this.$refs['msMenusHorizontal'].internalMenuedListShow(peTypeList)
          this.ifMenusLoaded = true
        })
        ApiData.apiData(this)
      })
    },
    menuEvent(menuCode, menuTitle, menuUrl, menuType) {
      this.$refs['msTabs'].internalOpenTab(menuCode, menuTitle, menuUrl, menuType, false)
    },
    tabEvent(tabName) {
      this.$refs['msMenusHorizontal'].internalMenuSelect(tabName)
    },
    tabIframeClickEvent() {
      this.$refs['msMenusHorizontal'].internalMenuHide()
      this.$refs['msHandleMain'].internalDropdownHide()
    },
    zoomEvent(toFactor, toLevel) {
      document.body.style.zoom = toFactor
      this.$refs['msTabs'] && this.$refs['msTabs'].internalIframeZoomFactor(toFactor)
      this.$refs['msHandleMain'] && this.$refs['msHandleMain'].setZoomLevelAfter(toLevel)
    },
    tabIframeLoadEvent() {
      this.$refs['msTabs'] && this.$refs['msTabs'].internalIframeZoomInit()
    },
    mainSetup(index) {
      // let x = index
      // if (!this.hasPdjh && index > 0) x++
      switch (index) {
        case 0:
          this.$refs.systemRegistration.dialogVisible = true
          break
        case 1:
          this.dialogVisible = true
          this.getUserFastkeyList()
          break
        case 2:
          this.$refs.equCommConfig.dialogVisible = true
          break
        case 3:
          this.$refs.updatePasswordRef.dialogVisible = true
          break
        case 4:
          this.$msSystem
            .windowTop()
            .vm.$confirm('确认退出登录吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
            .then(() => this.layoutLogin())
            .catch(() => {})
          break
        default:
          break
      }
    },
    async setMsForageUser() {
      await this.$msJsStore.addJsStore([{ key: 'ms-forage-user', value: JSON.stringify({ userNo: this.users.userNo, userHead: this.users.userHead }) }])
    },
    // 重新登录
    eventRelogin() {
      this.ifExit = true
      // 因为confirm组件隐藏需要300毫秒，所以这里延时332毫秒
      this.loginOut()
    },
    // 退出登录
    layoutLogin() {
      this.$msSystem.post(
        this.api + '/systematic/userLogout-1',
        {},
        true,
        true,
        data => {
          if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
          // 因为confirm组件隐藏需要300毫秒，所以这里延时332毫秒
          this.loginOut()
        },
        error => {
          // 因为confirm组件隐藏需要300毫秒，所以这里延时332毫秒
          this.loginOut()
        }
      )
    },
    loginOut() {
      this.$msCookie.delCookie('msTokenId')
      this.$store.commit('INIT_USER', {})
      this.$refs['msLocationReplace'] && this.$refs['msLocationReplace'].eventLocationReplace(this.$store.state.baseUrl + '#/', 332)
    },
    mainClose() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('确定要退出吗？', '退出提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.ifExit = true
          this.$refs['msHandleMain'].directClose()
        })
        .catch(() => {})
    },
    mousewheel(e) {
      if (!e.ctrlKey) return
      this.ctrlScrollZoom(e.deltaY)
      e.preventDefault()
    },
    ctrlScrollZoom(deltaY) {
      const now = Date.now()
      if (now - this.ctrlScrollZoomTime < 150) return
      this.ctrlScrollZoomTime = now
      if (deltaY < 0) {
        this.$refs['msTabs'] && this.$refs['msTabs'].internalIframeZoomEnlarge()
      } else {
        this.$refs['msTabs'] && this.$refs['msTabs'].internalIframeZoomNarrow()
      }
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {
    if (this.ifExit) this.$msSystem.post(this.api + '/systematic/userLogout-1', {}, true, true)
    window.removeEventListener('mousewheel', this.mousewheel, { passive: false })
    clearInterval(this.intervalId)
    this.intervalId = null
    if (this.timer !== null) clearInterval(this.timer)
    if (this.tipTimer) {
      clearInterval(this.tipTimer)
      this.tipTimer = null
    }
  }
}
</script>

<style lang="less" scoped>
.head-index {
  width: 100% !important;
  height: 100% !important;
  -webkit-app-region: no-drag !important;
  .head-menus {
    display: flex !important;
    align-items: center !important;
    height: 40px !important;
    background: var(--menusHorizontalBackground) !important;
    -webkit-app-region: drag !important;
    & > div {
      display: flex !important;
      align-items: center !important;
      .head-image {
        display: inline-block !important;
        height: 22px !important;
        margin-left: 12px !important;
      }
      .head-line {
        display: inline-block !important;
        width: 2px !important;
        height: 12px !important;
        margin-left: 12px !important;
        background: #143254 !important;
      }
    }
    .ms-menus-horizontal {
      flex: 1 !important;
      margin-right: 12px !important;
      margin-left: 12px !important;
    }
    .ms-handle-main {
      margin-right: 6px !important;
      margin-left: 6px !important;
    }
  }
  .head-exp {
    position: relative !important;
    z-index: 1 !important;
    display: flex !important;
    align-items: center !important;
    height: 38px !important;
    font-size: 14px !important;
    color: rgba(59, 58, 51, 1) !important;
    user-select: none !important;
    background: rgba(253, 245, 223, 1) !important;
    box-shadow: 0 0 6px 0 rgba(0, 0, 0, 0.04), 0 2px 4px 0 rgba(74, 74, 74, 0.12) !important;
    -webkit-user-drag: none !important;
    &-icon {
      display: inline-block !important;
      width: 24px !important;
      height: 24px !important;
      margin-left: 22px !important;
      background-size: 24px 24px !important;
    }
  }
  .tip-btn {
    width: 22px;
    height: 22px;
    padding: 0;
    background: #0d437f;
    border: 0;
  }
}
/deep/ .ms-tabs .ms-tabs-list .el-tabs__header {
  background: var(--pageBackGroundColor) !important;
}
.homeTab {
  /deep/ .ms-tabs-list .el-tabs__header .el-tabs__nav {
    border-top: none !important;
    border-right: none !important;
    border-left: none !important;
  }
}
</style>
<style lang="less">
.tip-title {
  display: flex;
  align-items: center;
  padding: 0 0 10px;
  img {
    width: 16px;
    height: 16px;
    // padding-bottom: 2px;
    margin-right: 4px;
  }
  span {
    font-size: 14px;
    font-weight: bold;
    line-height: 26px;
    color: #5c5c5c;
  }
  p {
    margin-left: 230px;
    font-size: 12px;
    color: #1e88e5;
    cursor: pointer;
  }
}
.tip-list {
  max-height: 600px;
  overflow-y: auto;
  .tip-list-1 {
    padding-bottom: 13px;
    margin-top: 10px;
    border-bottom: 1px dashed #cfcfcf;
    &:last-child {
      border-bottom: none;
    }
    &:first-child {
      margin-top: 0;
    }
    // box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    p {
      padding: 5px 8px;
      font-size: 12px;
      line-height: 18px;
      color: #5c5c5c;
      text-align: justify;
      cursor: pointer;
      background: #f8fafc;
      &:hover {
        background: #ffd479;
      }
    }
  }
}
</style>
