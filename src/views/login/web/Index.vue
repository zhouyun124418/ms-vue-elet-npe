<template>
  <ms-login class="ms-web-login-bg" :minScale="scaleNum" :maxScale="0.9">
    <template #fixed>
      <div class="ms-web-login-title">
        <img class="icon" :src="logoPath" draggable="false" />
      </div>
      <div class="ms-web-login-foot">
        <span style="font-size:16px;font-weight: 400;">-技术支持：中卫信软件股份有限公司-</span>
        <br />
        <span style="font-size:14px;font-weight: 400;">技术支持电话:13915340030 &nbsp;|&nbsp; 客服QQ:800055541</span>
      </div>
    </template>
    <div class="ms-web-login">
      <div class="ms-web-login-box">
        <div class="ms-web-login-content">
          <div class="ms-web-login-content-wrap">
            <div class="carousel-box">
              <div class="ms-web-login-carousel">
                <el-carousel arrow="never">
                  <el-carousel-item v-for="(loginImage, index) in loginImageList" :key="index">
                    <div style="width:100%;height:100%">
                      <img style="width:100%;height:100%" :src="`${baseUrl}img/login/${loginImage}`" draggable="false" />
                    </div>
                  </el-carousel-item>
                </el-carousel>
              </div>
            </div>
            <div class="form-box">
              <div class="ms-web-login-form">
                <div class="ms-web-login-form-title">用户登录</div>
                <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" @submit.native.prevent>
                  <div class="ms-form-item">
                    <el-form-item prop="userNo" :rules="rules.userNo">
                      <el-input ref="userNoRef" class="ms-input" v-model.trim="msForm.userNo" placeholder="请输入账号" clearable>
                        <i slot="prefix" class="el-input__icon ms-input-user-icon"></i>
                      </el-input>
                    </el-form-item>
                  </div>
                  <div class="ms-form-item">
                    <el-form-item prop="password" :rules="rules.password">
                      <el-input class="ms-input" @blur="isShowEye = true" @focus="isShowEye = false" v-model.trim="msForm.password" placeholder="请输入密码" :type="showPassword ? 'password' : 'text'" clearable>
                        <i slot="prefix" class="el-input__icon ms-input-lock-icon"></i>
                        <i slot="suffix" class="el-input__icon el-icon-view" style="cursor: pointer" v-if="isShowEye || !msForm.password" @click="showPassword = !showPassword"></i>
                      </el-input>
                    </el-form-item>
                  </div>
                  <div class="ms-form-item">
                    <div style="width: 355px; margin: 0 auto !important;">
                      <el-form-item :error="errorSlider">
                        <slider-check ref="slider" style="width: 100%" @change="onSuccess"></slider-check>
                      </el-form-item>

                      <!-- <ms-verify ref="slideblock" :width="355" :height="160" :images="imgs" @success="onSuccess" @fail="onFail" :slider-text="text" :accuracy="5"></ms-verify> -->
                    </div>
                  </div>
                </el-form>
                <div class="ms-web-login-form-commit">
                  <el-button class="ms-button ms-button-primary-28 loginbtn" type="primary" @click="login" :disabled="loading">
                    <span v-if="!loading">登 录</span>
                    <ms-loading v-else :diameter="20" background="#fff"></ms-loading>
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <update-password ref="updatePasswordRef" @relogin="eventRelogin" :uid="uid" :message="errorMessage"></update-password>
  </ms-login>
</template>

<script>
import UpdatePassword from './UpdatePassword.vue'
export default {
  name: 'MsWebLogin',
  components: { UpdatePassword },
  data() {
    return {
      api: this.$store.state.api,
      ifSaas: process.env.VUE_APP_OPEN_SAAS,
      baseUrl: this.$store.state.baseUrl,
      scaleNum: window.screen.width < 1000 ? 0.6 : 0.8,
      showPassword: true,
      isShowEye: true,
      msForm: {
        userNo: '',
        password: '',
        tokenCheck: ''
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
      },
      text: '向右滑动滑块填充拼图',
      imgs: [],
      loginImage: process.env.VUE_APP_LOGIN_IMAGE,
      loginImageList: [],
      loading: false,
      drawingValidation: false,
      customerTel: null,
      loginLogoPath: null,
      flag: false,
      uid: '',
      errorMessage: '',
      errorSlider: ''
    }
  },
  beforeCreate() {},
  created() {
    this.loginImageList = this.loginImage.split(',')
    for (let i = 0; i < 10; i++) {
      this.imgs.push(require(`./login_img/drawing_img/${i + 1}.jpg`))
    }
  },
  mounted() {
    const self = this
    window.onbeforeunload = function() {
      self.$destroy()
    }
    this.$refs.userNoRef.focus()
  },
  computed: {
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
  watch: {
    'msForm.userNo'(newValue) {
      this.errorSlider = ''
      this.msForm.tokenCheck = ''
      this.$refs.slider && this.$refs.slider.initSliderCheck()
    }
  },
  methods: {
    eventRelogin() {
      this.$refs.updatePasswordRef.dialogVisible = false
    },
    login() {
      // this.$refs.slider.initSliderCheck()
      this.$refs['msForm'].validate(valid => {
        const flag = this.$refs['slider'] && !this.$refs['slider'].confirmSuccess
        if (flag) {
          this.errorSlider = '请拖动滑块验证'
        } else {
          this.errorSlider = ''
        }
        if (!valid || flag) return
        // if (!this.drawingValidation) return this.$msSystem.message('请进行滑块验证!', 'warning')
        this.loading = true
        const data = {
          userNo: this.msForm.userNo,
          password: this.$msSm.sm2Encrypt123(this.msForm.password),
          tokenCheck: this.msForm.tokenCheck
        }
        this.$msSystem.post(this.api + '/npe/userLogin-0', data, false, true, this.success, this.error)
      })
    },
    success(data) {
      if (data.type === '00') {
        this.errorMessage = ''
        if (data.validType == 0) {
          this.$msBases.init({
            userInfo: data.userInfo
          })
          this.$msCookie.addCookie('msTokenId', data.tokenId)
          location.replace(this.baseUrl + '#/head')
        } else {
          const temp = {
            1: '请修改初始密码',
            2: '密码强度太弱，请修改密码',
            3: '请定期修改密码'
          }
          this.errorMessage = temp[data.validType]
          this.uid = data.validUid
          this.$refs.updatePasswordRef.dialogVisible = true
        }
        // this.$msCookie.addCookie('msTokenId', data.tokenId)
        //
        // location.replace(this.baseUrl + '#/head')
      } else {
        this.msForm.tokenCheck = ''
        this.$refs.slider && this.$refs.slider.initSliderCheck()
        this.$msSystem.message(data.mess, 'error')
      }
      this.loading = false
    },
    error() {
      this.msForm.tokenCheck = ''
      this.$refs.slider && this.$refs.slider.initSliderCheck()
      this.loading = false
      this.errorMessage = `网络连接失败`
    },
    // 图形验证成功
    onSuccess(data) {
      if (!this.msForm.userNo) {
        this.errorSlider = '请先填写用户名'
        this.$refs.slider && this.$refs.slider.initSliderCheck()
      } else {
        this.errorSlider = ''
        this.loading = true
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(this.api + '/npe/userLoginToken-0', { userNo: this.msForm.userNo, ...data }, false, true, this.getTokenSuccess, this.getTokenError)
      }
      // this.drawingValidation = true
    },

    getTokenSuccess(data) {
      if (data.type == '00') {
        this.msForm.tokenCheck = this.$msSm.sm2Encrypt123(this.$msSm.sm2Decrypt123(data.tokenId))
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$refs.slider && this.$refs.slider.initSliderCheck()
      }
      this.loading = false
      this.$store.commit('ROUTER_LOADING', false)
    },
    getTokenError() {
      this.loading = false
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
      setTimeout(() => {
        this.$refs.slider && this.$refs.slider.initSliderCheck()
      }, 500)
    },
    // 图形验证失败
    onFail() {
      this.drawingValidation = false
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
.ms-web-login {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100% !important;
  height: 100% !important;
  &-bg {
    background: url('./login_img/img_Bg.png') center center no-repeat;
    background-size: 100% 100%;
  }
  &-box {
    display: flex;
    flex: 1;
    flex-direction: column;
    width: 100%;
    height: 0;
    margin: 0 auto;
    transform-origin: 50% 50%;
  }
  &-title {
    margin-top: 3%;
    margin-left: 3%;
    transform-origin: left top;
    .icon {
      // width: 680px;
      height: 67px;
    }
  }
  &-content {
    flex: 1;
    height: 0;
    &-wrap {
      display: flex;
      width: 100%;
      height: 95%;
      > div {
        width: 50%;
        height: 100%;
      }
    }
  }
  .form-box {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    padding-left: 220px;
  }
  &-form {
    width: 439px;
    height: 550px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 2px 3px 15px 0 rgba(217, 229, 244, 0.74);
    &-title {
      position: relative;
      margin-top: 60px;
      font-size: 26px;
      font-weight: 400;
      line-height: 30px;
      color: #1f1f1f;
      text-align: center;
      letter-spacing: 2px;
      &::before {
        position: absolute;
        right: 0;
        bottom: -15px;
        left: 0;
        width: 48px;
        height: 3px;
        margin: auto;
        content: '';
        background: #08f;
      }
    }
    /deep/ .ms-form {
      margin-top: 40px;
      .ms-form-item + .ms-form-item {
        margin-top: 30px;
      }
      .el-form-item {
        display: block !important;
        width: 355px;
        height: 50px;
        margin: 0 auto !important;
      }
      .el-form-item__content {
        width: 100%;
        height: 100%;
      }
      .el-input__inner {
        box-sizing: border-box !important;
        width: 355px !important;
        height: 50px !important;
        padding-left: 65px !important;
        font-size: 16px !important;
        font-weight: 400 !important;
        line-height: 50px !important;
        // color: #b5bac2 !important;
        background: #f2f4f9 !important;
        border-radius: 3px !important;
        &:focus {
          box-shadow: none !important;
        }
      }
      .el-form-item:not(.is-error) .el-input__inner {
        border-color: transparent !important;
      }
      .el-form-item.is-error .drag {
        border: 1px solid #ff404f;
      }
      .ms-input {
        width: 355px !important;
        height: 50px !important;
        .el-input__icon {
          font-size: 16px !important;
          line-height: 50px !important;
        }
        &-user-icon,
        &-lock-icon {
          position: relative;
          display: inline-block !important;
          width: 50px !important;
          height: 50px !important;
          line-height: 50px !important;
          &::after {
            position: absolute;
            top: 16px;
            right: 0;
            height: 18px !important;
            border-right: 1px solid #b5bac2 !important;
          }
        }
        &-user-icon {
          background: url('./login_img/ic_user.svg') center center no-repeat !important;
        }
        &-lock-icon {
          background: url('./login_img/ic_secret-code.svg') center center no-repeat !important;
        }
      }
      .el-input__suffix {
        position: absolute !important;
        top: 1px;
        right: 0;
        height: 48px !important;
        line-height: 48px !important;
        .el-input__suffix-inner {
          .el-icon-circle-close::before {
            display: block !important;
            font-size: 16px !important;
            background-color: #f2f4f9 !important;
          }
        }
      }
    }
    /deep/ .slider-verify-loading {
      display: none !important;
    }
    /deep/.slide-verify-slider {
      box-sizing: border-box !important;
      height: 50px !important;
      padding-left: 65px !important;
      font-size: 16px;
      line-height: 50px !important;
      color: #b5bac2;
      text-align: left !important;
      background: #f2f4f9 !important;
      border: none !important;
      .slide-verify-slider-mask-item {
        box-sizing: border-box !important;
        width: 50px !important;
        height: 50px !important;
        border: 1px solid #f2f4f9 !important;
        &:hover {
          border: none !important;
        }
        .slide-verify-slider-mask-item-icon {
          top: 50% !important;
          left: 50% !important;
          background: url('./login_img/ic_right.svg') center center no-repeat !important;
          transform: translate(-50%, -50%) !important;
        }
      }
      .slide-verify-slider-mask {
        height: 100%;
      }
    }
    /deep/ .container-active .slide-verify-slider-mask-item {
      background: #1991fa !important;
      border: none !important;
    }
    /deep/ .container-fail .slide-verify-slider-mask-item {
      border: none !important;
    }
    /deep/ .container-success .slide-verify-slider-mask-item {
      border: none !important;
    }
    &-commit {
      width: 355px;
      margin: 0 auto;
      .loginbtn {
        width: 100%;
        height: 60px !important;
        margin-top: 30px;
        font-size: 20px !important;
        font-weight: 700;
        .ms-loading {
          margin: 0 auto;
        }
      }
    }
  }
  .carousel-box {
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }
  &-carousel {
    width: 582px;
    height: 412px;
    .el-carousel {
      width: 100% !important;
      height: 100%;
      /deep/.el-carousel__container {
        height: 100%;
      }
      /deep/.el-carousel__indicator {
        display: none !important;
        cursor: default !important;
      }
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
  &-foot {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    padding-bottom: 15px;
    line-height: 30px;
    color: #575656;
    text-align: center;
    letter-spacing: 3px;
  }
}
</style>

<style lang="less"></style>
