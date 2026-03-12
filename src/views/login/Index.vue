<template>
  <ms-electron-login ref="msElectronLogin" v-if="this.type === 1"></ms-electron-login>
  <ms-web-login ref="msWebLogin" v-else-if="this.type === 2"></ms-web-login>
  <div v-else></div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import MsElectronLogin from './electron/Index.vue'
import MsWebLogin from './web/Index.vue'
export default {
  name: 'MsLogin',
  components: { MsElectronLogin, MsWebLogin },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      baseUrl: this.$store.state.baseUrl,
      ifSaas: process.env.VUE_APP_OPEN_SAAS,
      title: process.env.VUE_APP_TITLE,
      // 0、尚未进行是否客户端判断 1、表示客户端 2、web端
      type: 0,
      dataInfo: {
        customerTel: null,
        loginLogoPath: null,
        headLogoPath: null,
        sysTitle: null,
        sysIco: null
      }
    }
  },
  beforeCreate() {},
  created() {
    this.type = this.$msElectron.baseIsElectron() ? 1 : 2
    // 获取客服电话（系统配置）
    this.serviceTel()
    // 获取登录页LOGO
    if (this.ifSaas == 'false') this.getLocalLogo()
    if (this.ifSaas == 'true') this.getLoginLogo()
  },
  mounted() {
    const self = this
    window.onbeforeunload = function() {
      self.$destroy()
    }
  },
  computed: {},
  methods: {
    // 获取客服电话
    serviceTel() {
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        parameterKeys: CodeEnum.CUSTOMER_SERVICE_TEL.key
      }
      this.$msSystem.get(
        this.api + '/systematic/getParameterListByParameterKeys-0',
        data,
        false,
        true,
        data => {
          if (data.type === '00') {
            this.dataInfo.customerTel = (data.parameterList && data.parameterList.length && data.parameterList[0].parameterValue) || '0510-85210868'
            // 设置web/electron
            this.$nextTick(() => {
              this.$refs.msWebLogin && this.$refs.msWebLogin.setParams(this.dataInfo)
            })
          }
        },
        this.error
      )
    },
    // 获取登录页LOGO
    getLoginLogo() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getLoginParameter-0',
        {},
        false,
        true,
        async data => {
          if (data.type === '00') {
            this.dataInfo.loginLogoPath = !data.loginLogoPath ? this.baseUrl + 'img/login_icon.svg' : this.file + data.loginLogoPath
            this.dataInfo.headLogoPath = !data.headLogoPath ? this.baseUrl + 'img/header_icon.svg' : this.file + data.headLogoPath
            this.dataInfo.sysTitle = data.sysTitle || this.title
            this.dataInfo.sysIco = !data.sysIco ? this.baseUrl + 'favicon.ico' : this.file + data.sysIco
            // 设置web/electron
            this.$nextTick(() => {
              this.$refs.msWebLogin && this.$refs.msWebLogin.setParams(this.dataInfo)
              this.$refs.msElectronLogin && this.$refs.msElectronLogin.setParams(this.dataInfo)
            })
            // 修改浏览器标题、图标
            this.modifyExplorer()
            // 设置本地存储
            await this.$msJsStore.addJsStore([
              { key: 'SYS_TITILE', value: this.dataInfo.sysTitle },
              { key: 'SYS_ICO', value: this.dataInfo.sysIco },
              { key: 'HEADER_LOGO', value: this.dataInfo.headLogoPath }
            ])
          }
        },
        this.error
      )
    },
    // 获取本地logo图片等
    async getLocalLogo() {
      // 修改浏览器title
      document.title = this.title
      // 修改浏览器ico
      const sysIco = this.baseUrl + 'favicon.ico'
      Tools.changeFavicon(sysIco)
      // 设置本地存储
      await this.$msJsStore.addJsStore([
        { key: 'SYS_TITILE', value: this.title },
        { key: 'SYS_ICO', value: sysIco },
        { key: 'HEADER_LOGO', value: this.baseUrl + 'img/header_icon.svg' }
      ])
    },
    // 修改浏览器title、ico
    modifyExplorer() {
      // 修改浏览器title
      document.title = this.dataInfo.sysTitle
      // 修改浏览器ico
      const sysIco = this.dataInfo.sysIco
      Tools.changeFavicon(sysIco)
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.errorMessage = `网络连接失败`
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.ms-login {
  display: flex !important;
  width: 100% !important;
  height: 100% !important;
}
</style>

<style lang="less"></style>
