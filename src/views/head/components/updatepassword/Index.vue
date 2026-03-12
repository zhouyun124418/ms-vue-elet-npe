<template>
  <div class="update-password-index">
    <el-dialog custom-class="ms-dialog update-password-index" title="" :visible.sync="dialogVisible" width="358px" @open="dialogVisibleOpen" @close="dialogVisibleClose" :append-to-body="true">
      <div class="form-box">
        <div class="form-box-title">
          <div class="avtor-box">
            <img class="avtor" src="~@/assets/login/images/user.svg" draggable="false" />
          </div>
          <div class="form-box-title-content">更改密码</div>
        </div>
        <div class="form-box-content">
          <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="top">
            <el-form-item prop="oldPassword" label="旧密码" :error="oldPasswordError">
              <el-input class="ms-input" style="width:100% !important;" placeholder="请输入密码" v-model.trim="msForm.oldPassword" :type="view ? 'password' : null" @input="handleOldPassword" @blur="handleOldPassword">
                <i slot="prefix" class="el-input__icon ms-el-icon-s-goods"></i>
                <div slot="suffix" class="el-input__icon ms-login-box-form-box-input-eye">
                  <i class="ms-login-box-form-box-input-eye-border" />
                  <i class="ms-login-box-form-box-input-eye-i" :style="open" @click="passSee()"></i>
                </div>
              </el-input>
              <template slot="error">
                <div class="el-form-input_tip el-form-item__error">
                  {{ oldPasswordError }}
                </div>
              </template>
            </el-form-item>
            <el-form-item prop="newPassword" label="新密码">
              <el-input class="ms-input" style="width:100% !important;" placeholder="请输入密码" v-model.trim="msForm.newPassword" :type="view0 ? 'password' : null">
                <i slot="prefix" class="el-input__icon ms-el-icon-s-goods"></i>
                <div slot="suffix" class="el-input__icon ms-login-box-form-box-input-eye">
                  <i class="ms-login-box-form-box-input-eye-border" />
                  <i class="ms-login-box-form-box-input-eye-i" :style="open0" @click="passSee0()"></i>
                </div>
              </el-input>
            </el-form-item>
            <el-form-item prop="surePassword" label="再次确认新密码">
              <el-input class="ms-input" style="width:100% !important;" placeholder="请输入密码" v-model.trim="msForm.surePassword" :type="view1 ? 'password' : null">
                <i slot="prefix" class="el-input__icon ms-el-icon-s-goods"></i>
                <div slot="suffix" class="el-input__icon ms-login-box-form-box-input-eye">
                  <i class="ms-login-box-form-box-input-eye-border" />
                  <i class="ms-login-box-form-box-input-eye-i" :style="open1" @click="passSee1()"></i>
                </div>
              </el-input>
            </el-form-item>
            <el-form-item>
              <el-button class="ms-button ms-button-primary-28" type="primary" style="width:100%;height:30px !important;margin-top:12px" @click="eventSureUpdate">确认修改</el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
export default {
  name: 'UpdatePassword',
  components: {},
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      view: true,
      view0: true,
      view1: true,
      msForm: {
        oldPassword: '',
        newPassword: '',
        surePassword: ''
      },
      oldPasswordError: '',
      rules: {}
    }
  },
  computed: {
    open() {
      const images = this.view ? require('@/assets/login/icos/ic_preview_close.svg') : require('@/assets/login/icos/ic_preview_open.svg')
      return `background: url(${images}) center center no-repeat`
    },
    open0() {
      const images = this.view0 ? require('@/assets/login/icos/ic_preview_close.svg') : require('@/assets/login/icos/ic_preview_open.svg')
      return `background: url(${images}) center center no-repeat`
    },
    open1() {
      const images = this.view1 ? require('@/assets/login/icos/ic_preview_close.svg') : require('@/assets/login/icos/ic_preview_open.svg')
      return `background: url(${images}) center center no-repeat`
    }
  },
  created() {
    Tools.passwordValidate(this, res => {
      this.rules = {
        oldPassword: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['blur', 'change']
          }
        ],
        newPassword:
          res.strongPassword == '0'
            ? [
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return this.$msValidate.message(rule, value, callback, '请输入')
                  },
                  trigger: ['blur', 'change']
                },
                {
                  validator: (rule, val, callback) => {
                    if (val === this.msForm.oldPassword) {
                      return callback(new Error('新密码不能和旧密码相同'))
                    }
                    callback()
                  },
                  trigger: ['blur']
                }
              ]
            : [
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return this.$msValidate.message(rule, value, callback, '请输入')
                  },
                  trigger: ['blur', 'change']
                },
                {
                  validator: (rule, value, callback) => {
                    if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
                    if (value === undefined || value === null || value.length < Number(res.passwordLength) || value.length > 16) return callback(new Error(`密码应为${res.passwordLength}-16位，必须包含大小写字母、特殊符号和数字`))
                    if (!(/([A-Z]+)/.test(value) && /([a-z]+)/.test(value) && /([0-9]+)/.test(value) && /[!@#$%^&*()_+{}:;<>,.?~\\|]/.test(value))) return callback(new Error(`密码应为${res.passwordLength}-16位，必须包含大小写字母、特殊符号和数字`))
                    return callback()
                  },
                  trigger: ['blur']
                },
                {
                  validator: (rule, val, callback) => {
                    if (val === this.msForm.oldPassword) {
                      return callback(new Error('新密码不能和旧密码相同'))
                    }
                    callback()
                  },
                  trigger: ['blur']
                }
              ],
        surePassword: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['blur', 'change']
          },
          {
            validator: (role, value, callback) => {
              if (value !== this.msForm.newPassword) {
                return callback(new Error('两次输入密码不一致！'))
              }
              callback()
            },
            trigger: 'blur'
          }
        ]
      }
    })
  },
  methods: {
    handleOldPassword(val) {
      this.oldPasswordError = ''
      if (!val) {
        this.oldPasswordError = '请输入'
      }
    },
    passSee() {
      this.view = !this.view
    },
    passSee0() {
      this.view0 = !this.view0
    },
    passSee1() {
      this.view1 = !this.view1
    },
    dialogVisibleOpen() {
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    dialogVisibleClose() {
      this.msForm = {
        oldPassword: '',
        newPassword: '',
        surePassword: ''
      }
      this.oldPasswordError = ''
      this.$refs.msForm.clearValidate()
    },
    eventSureUpdate() {
      if (this.oldPasswordError) {
        return
      }
      this.$refs.msForm.validate((val, object) => {
        if (Object.keys(object).includes('oldPassword')) {
          this.oldPasswordError = '请输入'
        }
        if (!val) return
        this.$msSystem.post(
          this.api + '/npe/modifyHomePassword-1',
          {
            oldPassword: this.$msSm.sm2Encrypt123(this.msForm.oldPassword),
            newPassword: this.$msSm.sm2Encrypt123(this.msForm.newPassword)
          },
          true,
          true,
          res => {
            if (res.type !== '00') {
              this.oldPasswordError = res.mess
              return
            }
            this.$msSystem.message(res.mess, 'success')
            this.$emit('relogin')
            this.dialogVisible = false
          }
        )
      })
    }
  }
}
</script>

<style lang="less" scoped>
.update-password-index {
  .form-box-title {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-items: flex-start;
    padding: 30px 30px 25px;
    .avtor-box {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      margin-bottom: 12px;
      overflow: hidden;
      border: 1px solid rgba(77, 82, 106, 1);
      border-radius: 50%;
    }
    &-content {
      font-size: 18px;
      font-weight: 400;
      color: #4d526a;
    }
  }
  .ms-form {
    padding: 0 30px 12px;
    .el-form-item {
      width: 100%;
      margin-bottom: 12px !important;
    }
    /deep/.el-form-item__label {
      font-size: 14px !important;
      font-weight: 500 !important;
      color: #4d526a !important;
      &::before {
        display: none;
      }
    }
  }
}
.ms-login-box-form-box-input-eye {
  position: absolute;
  top: 1.5px;
  display: flex;
  align-items: center;
  height: 28px;
  cursor: pointer;
  &-i {
    display: inline-block;
    width: 16px;
    height: 16px;
    background-size: 100% 100% !important;
    opacity: 0.9;
    &:hover {
      opacity: 1;
    }
  }
  &-border {
    display: inline-block;
    width: 1px;
    height: 12px;
    margin-right: 4px;
    background: #b8c0d7;
  }
}
/deep/ .ms-form {
  .el-form-item.is-error .el-form-item__error {
    position: absolute !important;
    right: 0;
    padding-right: 0 !important;
    padding-left: 0 !important;
    text-align: right;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
  }
}
/deep/.ms-input.el-input--suffix .el-input__inner:hover,
/deep/.ms-input.el-input--suffix .el-input__inner:focus {
  padding-left: 30px !important;
}
/deep/ .ms-input {
  .el-input__inner {
    height: 30px !important;
    padding-left: 30px !important;
    line-height: 30px !important;
  }
  .el-input__icon {
    font-size: 12px;
    line-height: 28px !important;
  }
  .ms-el-icon-user-solid,
  .ms-el-icon-s-goods {
    display: inline-block;
    width: 16px;
    line-height: 28px;
    &::after {
      height: 12px;
      margin-left: 20px;
      border-right: 1px solid #a8b6cd;
    }
  }
  .ms-el-icon-s-goods {
    background: url('../../../../assets/ico/ic_update-lock.svg') center center no-repeat;
  }
}
/deep/.el-dialog__header {
  background: transparent !important;
  box-shadow: none !important;
}
</style>
