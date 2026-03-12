<template>
  <ms-location-replace ref="msLocationReplace" electronShowWidth="680px" electronShowHeight="400px" :electronCompareWidth="680" :electronCompareHeight="400">
    <div class="ms-electron-login">
      <div class="ms-electron-login-banner">
        <div class="ms-electron-login-banner-icon">
          <img class="icon" :src="logoPath" draggable="false" />
        </div>
        <div class="ms-electron-login-banner-carousel">
          <el-carousel arrow="never">
            <el-carousel-item v-for="(loginImage, index) in loginImageList" :key="index">
              <div>
                <img :src="`${baseUrl}img/login/${loginImage}`" draggable="false" />
              </div>
            </el-carousel-item>
          </el-carousel>
        </div>
      </div>
      <div class="ms-electron-login-form">
        <div class="ms-electron-login-form-close">
          <el-button class="ms-button ms-button-sign-delete-20" style="-webkit-app-region: no-drag !important;" v-if="ifElectron" icon="el-icon-close" @click="close()"></el-button>
        </div>
        <div class="ms-electron-login-form-header">
          <img :src="userHead" :onerror="'this.src=\'' + userSvg + '\''" draggable="false" />
        </div>
        <div class="ms-electron-login-form-title">用户登录</div>
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" @submit.native.prevent>
          <div class="ms-electron-login-form-item">
            <el-form-item prop="userNo" :rules="rules.userNo">
              <el-input class="ms-input" v-model.trim="msForm.userNo" placeholder="请输入账号" clearable>
                <i slot="prefix" class="el-input__icon ms-input-user-icon"></i>
              </el-input>
            </el-form-item>
          </div>
          <div class="ms-electron-login-form-item">
            <el-form-item prop="password" :rules="rules.password">
              <el-input class="ms-input" v-model.trim="msForm.password" placeholder="请输入密码" :type="eyeOpen ? null : 'password'" @keyup.enter.native="login()">
                <i slot="prefix" class="el-input__icon ms-input-lock-icon"></i>
                <div slot="suffix" class="el-input__icon ms-electron-login-form-item-eye" @click="eyeOpen = !eyeOpen">
                  <i class="ms-electron-login-form-item-eye-border" />
                  <i class="ms-electron-login-form-item-eye-i" :style="eyeStyle"></i>
                </div>
              </el-input>
            </el-form-item>
          </div>
        </el-form>
        <div class="ms-electron-login-form-error" v-if="errorMessage">
          <div class="ms-electron-login-form-error-box">
            <i class="el-icon-warning ms-electron-login-form-error-icon"></i>
            {{ errorMessage }}
          </div>
        </div>
        <div class="ms-electron-login-form-commit">
          <el-button class="ms-button ms-button-text-icon-28" @click="login()">登录</el-button>
        </div>
        <div style="display: flex; justify-content: center; width: 100%;" v-if="ifElectronPackage">
          <div class="ms-electron-login-form-server-set" @click="serverAddress()">服务器配置</div>
        </div>
        <div class="ms-electron-login-form-text">{{ loginText }} | {{ edition }}</div>
      </div>
      <div class="ms-electron-login-loading" v-if="loading">
        <ms-loading :diameter="32" background="#4269f2"></ms-loading>
      </div>
    </div>
  </ms-location-replace>
</template>

<script>
export default {
  name: 'MsElectronLogin',
  data() {
    return {
      ifElectron: false,
      api: this.$store.state.api,
      file: this.$store.state.file,
      baseUrl: this.$store.state.baseUrl,
      loginImage: process.env.VUE_APP_LOGIN_IMAGE,
      loginImageList: [],
      loginLogoPath: null,
      flag: false,
      loginText: process.env.VUE_APP_LOGIN_TEXT,
      edition: process.env.VUE_APP_EDITION,
      eyeOpen: false,
      errorMessage: '',
      loading: false,
      userHead: '',
      ifElectronPackage: false,
      msForm: {
        userNo: '',
        password: ''
      },
      rules: {
        userNo: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入账号')
            },
            trigger: ['change', 'blur']
          }
        ],
        password: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入密码')
            },
            trigger: ['change', 'blur']
          }
        ]
      }
    }
  },
  beforeCreate() {
    this.$msElectron.baseElectronIpcRenderer('electron-win-show', false)
    this.$msElectron.baseElectronIpcRenderer('electron-remove')
    this.$msElectron.baseGetIpcRendererRemoveAll()
    // 注意ms-location-replace也是设置的680x400，以及head页的ms-location-replace，如果需要修改尺寸，需要同时修改
    this.$msElectron.baseElectronIpcRenderer('electron-win-size', 680, 400, 680, 400, false, true, false, false)
  },
  created() {
    this.ifElectron = this.$msElectron.baseIsElectron()
    this.storeUser()
    this.loginImageList = this.loginImage.split(',')
  },
  mounted() {
    const self = this
    window.onbeforeunload = function() {
      self.$destroy()
    }
    document.body.style.zoom = 1.0
    this.ifElectronPackage = this.ifElectron && this.$msElectron.baseElectronIpcRenderer('electron-check-package')
    this.$msElectron.baseElectronIpcRenderer('electron-win-show', true, true)
  },
  computed: {
    userSvg() {
      return `${require(`../../../assets/login/images/user.svg`)}`
    },
    eyeStyle() {
      return `background: url(${this.eyeOpen ? require('../../../assets/login/icos/ic_preview_open.svg') : require('../../../assets/login/icos/ic_preview_close.svg')}) center center no-repeat;`
    },
    logoPath() {
      let image = ''
      if (this.ifSaas == 'true' && !this.flag) return image
      if (this.ifSaas == 'true' && this.flag) {
        image = this.loginLogoPath
      }
      if (this.ifSaas == 'false') {
        image = this.baseUrl + 'img/login_icon.svg'
      }
      return image
    }
  },
  methods: {
    async storeUser() {
      const storeUser = await this.$msJsStore.getJsStore('ms-forage-user')
      if (storeUser !== undefined && storeUser !== null) {
        const storeUserOb = JSON.parse(storeUser)
        this.msForm.userNo = storeUserOb?.userNo || ''
        const userHead = storeUserOb?.userHead || ''
        this.userHead = userHead === '' ? '' : this.file + userHead
      }
    },
    close() {
      this.$msElectron.baseElectronIpcRenderer('electron-win-direct-close')
    },
    login() {
      this.$refs['msForm'].validate(valid => {
        if (!valid) return
        this.loading = true
        const data = {
          userNo: this.msForm.userNo,
          password: this.$msSm.sm2Encrypt123(this.msForm.password)
        }
        this.$msSystem.post(this.api + '/npe/userLogin-0', data, false, true, this.success, this.error)
      })
    },
    success(data) {
      if (data.type === '00') {
        this.errorMessage = ''
        this.$msCookie.addCookie('msTokenId', data.tokenId)
        this.$refs['msLocationReplace'] && this.$refs['msLocationReplace'].eventLocationReplace(this.baseUrl + '#/head', 32)
      } else {
        this.errorMessage = `${data.mess}`
      }
      this.loading = false
    },
    serverAddress() {
      if (!this.ifElectronPackage) return
      this.$refs['msLocationReplace'] && this.$refs['msLocationReplace'].eventLocationReplace('app://./index.html#/serverAddress', 32)
    },
    error() {
      this.loading = false
      this.errorMessage = `网络连接失败`
    },
    setParams(dataInfo) {
      this.flag = true
      this.customerTel = dataInfo.customerTel
      this.loginLogoPath = dataInfo.loginLogoPath
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.ms-electron-login {
  display: flex !important;
  width: 100% !important;
  height: 100% !important;
  -webkit-app-region: drag !important;
  &-banner {
    width: 321px !important;
    background: #f0f6ff !important;
    &-icon {
      height: 28px !important;
      margin-top: 20px !important;
      margin-left: 20px !important;
    }
    &-carousel {
      display: flex !important;
      align-items: center !important;
      height: calc(100% - 48px) !important;
      .el-carousel {
        /deep/.el-carousel__indicator {
          cursor: default !important;
        }

        width: 100% !important;
        /deep/.el-carousel__button {
          width: 4px !important;
          height: 4px !important;
          cursor: default !important;
          background-color: rgba(0, 0, 0, 0.2) !important;
          border: none !important;
          border-radius: 50% !important;
          -webkit-app-region: no-drag !important;
        }
        /deep/ .is-active .el-carousel__button {
          background: #8b8cf2 !important;
        }
      }
    }
  }
  &-form {
    position: relative !important;
    flex: 1 !important;
    background: url('../../../assets/login/images/img_background.png') center center no-repeat !important;
    &-close {
      width: 100% !important;
      height: 30px !important;
      line-height: 30px !important;
      text-align: right !important;
      /deep/.el-icon-close {
        display: inline-block !important;
        width: 24px !important;
        height: 24px !important;
        font-size: 16px !important;
        font-weight: bold !important;
        line-height: 24px !important;
        color: #fff !important;
        text-align: center !important;
        border-radius: 2px !important;
        -webkit-app-region: no-drag !important;
        &:hover {
          background: rgba(0, 0, 0, 0.4) !important;
          opacity: 0.7 !important;
        }
      }
    }
    &-header {
      display: flex !important;
      justify-content: center !important;
      height: 38px !important;
      margin-top: 30px !important;
      img {
        width: 38px !important;
        height: 38px !important;
        border: 1px solid rgb(141, 151, 182) !important;
        border-radius: 50% !important;
      }
    }
    &-title {
      width: 100% !important;
      margin: 13px 0 25px !important;
      font-size: 16px !important;
      font-weight: 500 !important;
      line-height: 18px !important;
      color: #fff !important;
      text-align: center !important;
      letter-spacing: 1.93px !important;
      user-select: none !important;
    }
    &-item {
      width: 220px !important;
      margin: 0 auto !important;
      & + & {
        margin-top: 8px !important;
      }
      /deep/.el-input__suffix-inner {
        position: relative !important;
      }
      /deep/.ms-input {
        width: 220px !important;
        -webkit-app-region: no-drag !important;
        .el-input__inner {
          height: 30px !important;
          padding-left: 30px !important;
          line-height: 30px !important;
        }
        .el-input__icon {
          font-size: 12px !important;
          line-height: 28px !important;
        }
        &-user-icon,
        &-lock-icon {
          display: inline-block !important;
          width: 16px !important;
          line-height: 28px !important;
          &::after {
            height: 12px !important;
            margin-left: 20px !important;
            border-right: 1px solid #a8b6cd !important;
          }
        }
        &-user-icon {
          background: url('../../../assets/login/icos/ic_user.svg') center center no-repeat !important;
        }
        &-lock-icon {
          background: url('../../../assets/login/icos/ic_lock.svg') center center no-repeat !important;
        }
      }
      &-eye {
        position: absolute !important;
        top: 1.5px !important;
        display: flex !important;
        align-items: center !important;
        height: 28px !important;
        cursor: pointer !important;
        -webkit-app-region: no-drag !important;
        &-i {
          display: inline-block !important;
          width: 16px !important;
          height: 16px !important;
          background-size: 100% 100% !important;
          opacity: 0.9 !important;
          &:hover {
            opacity: 1 !important;
          }
        }
        &-border {
          display: inline-block !important;
          width: 1px !important;
          height: 12px !important;
          margin-right: 4px !important;
          background: #b8c0d7 !important;
        }
      }
    }
    &-error {
      display: flex !important;
      justify-content: center !important;
      width: 100% !important;
      margin-top: 6px !important;
      &-box {
        padding: 6px 12px !important;
        margin: 2px auto 6px !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        color: #de4b4b !important;
        text-align: center !important;
        background: #fff4f4 !important;
        border: 1px solid #f8dbdb !important;
        border-radius: 3px !important;
        -webkit-app-region: no-drag !important;
      }
      &-icon {
        font-size: 12px !important;
        color: #ff404f !important;
      }
    }
    &-commit {
      width: 150px !important;
      margin: 0 auto !important;
      margin-top: 8px !important;
      /deep/.el-button {
        width: 100% !important;
        height: 30px !important;
        border-radius: 15px !important;
        -webkit-app-region: no-drag !important;
        & > :first-child {
          color: #243465 !important;
        }
      }
    }
    &-server-set {
      margin-top: 16px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px !important;
      font-weight: 400 !important;
      color: #fff !important;
      cursor: pointer !important;
      user-select: none !important;
      -webkit-app-region: no-drag !important;
    }
    &-text {
      position: absolute !important;
      bottom: 12px !important;
      width: 100% !important;
      font-size: 10px !important;
      font-weight: 400 !important;
      color: #fff !important;
      text-align: center !important;
      user-select: none !important;
    }
  }
  &-loading {
    position: absolute !important;
    top: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    left: 0 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
}
</style>

<style lang="less"></style>
