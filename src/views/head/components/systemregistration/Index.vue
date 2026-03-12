<template>
  <div class="system-registration-index">
    <el-dialog custom-class="ms-dialog" width="837px" :visible.sync="dialogVisible" :close-on-click-modal="true" @open="dialogVisibleOpen" @close="dialogVisibleClose" :show-close="false">
      <div class="system-registration-index-box">
        <div class="system-registration-index-title">
          <div class="system-registration-index-title-line"></div>
          <span class="system-registration-index-title-word">
            系统注册
          </span>
          <div class="system-registration-index-title-line"></div>
        </div>
        <div class="system-registration-index-content">
          <div class="system-registration-index-content-left">
            <div style="flex:1">
              <div style="display:flex;align-items:center;cursor:pointer;">
                <span class="system-registration-index-content-font">机器码</span>
                <div style="display:flex;align-items:center;" @click="copy">
                  <img src="@/assets/images/register/copy.svg" draggable="false" />
                  <span class="system-registration-index-content-copyfont">
                    复制机器码
                  </span>
                </div>
              </div>
              <div class="info" style="margin-top:10px;">
                <span>
                  {{ machineCode }}
                </span>
              </div>
              <div>
                <div style="margin-top:15px;">
                  <span class="system-registration-index-content-font">注册类型</span>
                </div>
                <div style="margin-top:10px;">
                  <el-radio class="ms-radio" @change="systemTypeChange" v-model="systemType" :label="1">中心系统</el-radio>
                  <el-radio class="ms-radio" @change="systemTypeChange" v-model="systemType" :label="2">外出系统</el-radio>
                </div>
              </div>
              <!-- <div v-if="systemType == 2">
                <div style="margin-top:15px;">
                  <span class="system-registration-index-content-font">服务器地址</span>
                </div>
                <div style="margin-top:10px;">
                  <el-input class="ms-input" v-model="serviceAddress" style="width:298px!important;" placeholder="请输入服务器地址" clearable></el-input>
                </div>
              </div> -->
              <div v-if="systemType == 2">
                <div style="margin-top:15px;">
                  <span class="system-registration-index-content-font">体检记录上传模式</span>
                </div>
                <div style="margin-top:10px;">
                  <el-radio class="ms-radio" v-model="uploadModel" :label="1">现场环节完成后上传</el-radio>
                  <el-radio class="ms-radio" v-model="uploadModel" :label="2">主检完成后上传</el-radio>
                </div>
              </div>
              <div>
                <div style="margin-top:15px;">
                  <span class="system-registration-index-content-font">注册码</span>
                </div>
                <div style="margin-top:10px;">
                  <el-input v-show="systemType == 1" resize="none" ref="registrationCode" class="ms-textarea" v-model="input" style="width:298px!important;" type="textarea" :rows="7" placeholder="请输入系统注册码" clearable></el-input>
                  <el-input v-show="systemType == 2" resize="none" ref="registrationCode" class="ms-textarea" v-model="input" style="width:298px!important;" type="textarea" :rows="5" placeholder="请输入系统注册码" clearable></el-input>
                </div>
              </div>
            </div>
            <el-button class="ms-button ms-button-primary-28" style="flex-shrink: 0 !important;width:100% !important;" type="primary" @click="systemRegister">点击注册</el-button>
          </div>
          <div class="system-registration-index-content-right">
            <div class="system-registration-index-content-right-title">
              <div class="system-registration-index-content-right-title-line"></div>
              <span class="system-registration-index-content-right-title-word">
                基本信息
              </span>
              <div class="system-registration-index-content-right-title-line"></div>
            </div>
            <div class="system-registration-index-content-right-content">
              <template v-if="!ifHaveRegisterInfo">
                <div class="content_box" v-for="(item, index) in systemList" :key="index">
                  <template v-if="item.title !== '服务器地址' && item.title !== '体检记录上传模式'">
                    <span class="title">{{ item.title }}</span>

                    <span class="info" v-if="item.title == '注册类型'">{{ item.value == 1 ? '中心系统' : '外出系统' }}</span>
                    <span class="info" v-else>{{ item.value }}</span>
                  </template>
                  <template v-if="item.title == '服务器地址'">
                    <span class="title">服务器地址</span>
                    <div style="display:flex;margin-top:15px">
                      <el-input :disabled="addressInfoDisabled" class="ms-input" style="width:281px!important;" v-model="addressInfo"></el-input>
                      <el-button class="ms-button ms-button-secondary-28" style="width:44px!important;padding:0 !important;margin-left:5px;text-align:center" @click="saveAddressInfo">{{ addressInfoDisabled ? '修改' : '保存' }}</el-button>
                    </div>
                  </template>
                  <template v-if="item.title == '体检记录上传模式'">
                    <span class="title">体检记录上传模式</span>
                    <div style="display:flex;margin-top:15px">
                      <el-select :disabled="uploadModelInfoDisabled" class="ms-select" style="width:281px!important;" popper-class="ms-select-popper" v-model="uploadModelInfo" placeholder="" clearable>
                        <el-option label="现场环节完成后上传" :value="1"></el-option>
                        <el-option label="主检完成后上传" :value="2"></el-option>
                      </el-select>
                      <el-button class="ms-button ms-button-secondary-28" style="width:44px!important;padding:0 !important;margin-left:5px;text-align:center" @click="saveUploadModelInfo">{{ uploadModelInfoDisabled ? '修改' : '保存' }}</el-button>
                    </div>
                  </template>
                </div>
              </template>
              <template v-else>
                <img class="empty-img" src="@/assets/images/register/Not_registered_yet.svg" draggable="false" />
              </template>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'SystemRegistration',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      machineCode: '',
      input: '',
      systemType: 1,
      registerType: 0,
      ifHaveRegisterInfo: false,
      systemList: [],
      ifsystemRegisterSuccess: false,
      serviceAddress: '',
      uploadModel: 1,
      addressInfo: '',
      addressInfoDisabled: true,
      uploadModelInfo: '',
      uploadModelInfoDisabled: true
    }
  },
  // 方法集合
  methods: {
    systemTypeChange(e) {
      if (this.systemType != this.registerType) {
        this.ifHaveRegisterInfo = true
      } else {
        this.ifHaveRegisterInfo = false
      }
    },
    saveAddressInfo() {
      this.addressInfoDisabled = !this.addressInfoDisabled
      if (this.addressInfoDisabled) {
        this.updateInfo()
      }
    },
    saveUploadModelInfo() {
      this.uploadModelInfoDisabled = !this.uploadModelInfoDisabled
      if (this.uploadModelInfoDisabled) {
        this.updateInfo()
      }
    },
    updateInfo() {
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyOutMes-1',
        {
          serverAddress: this.addressInfo,
          uploadRecords: this.uploadModelInfo
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(`${res.mess}`, 'error')
          }
          this.$msSystem.message(`${res.mess}`, 'success')
        },
        this.error
      )
    },
    dialogVisibleOpen() {},
    dialogVisibleClose() {
      this.input = ''
      if (this.ifsystemRegisterSuccess) {
        window.top.location.reload()
      }
    },
    copy() {
      const save = e => {
        e.clipboardData.setData('text/plain', this.machineCode)
        e.preventDefault()
      }
      document.addEventListener('copy', save)
      document.execCommand('copy')
      document.removeEventListener('copy', save)
      this.$msSystem.message('复制成功', 'success')
    },
    // 获取机器码
    getRandomMachineCode() {
      this.$msSystem.get(this.api + '/systematic/getRandomMachineCode-0', null, true, true, this.getRandomMachineCodeSuccess, this.error)
    },
    getRandomMachineCodeSuccess(data) {
      if (data.type === '00') {
        this.machineCode = data.machineCode
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 获取系统基本信息
    getSystemInfo() {
      this.$msSystem.get(this.api + '/npe/getSystemInfo-1', null, true, true, this.getSystemInfoSuccess, this.error)
    },
    getSystemInfoSuccess(data) {
      if (data.type === '00') {
        this.registerType = data.registerType || 1
        this.systemType = data.registerType || 1
        if (this.systemType == 2) {
          this.uploadModel = data.systemList.find(it => it.title == '体检记录上传模式').value - 0
          this.addressInfo = data.systemList.find(it => it.title == '服务器地址').value
          this.uploadModelInfo = data.systemList.find(it => it.title == '体检记录上传模式').value - 0
        }
        if (data.systemList.length > 0) {
          this.systemList = data.systemList
          this.ifHaveRegisterInfo = false
        } else {
          this.ifHaveRegisterInfo = true
        }
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },

    // 系统注册
    systemRegister() {
      if (this.systemType == 1) {
        this.$msSystem.post(this.api + '/npe/systemRegister-1', { registerCode: this.input }, true, true, this.systemRegisterSuccess, this.error)
      } else {
        this.$msSystem.post(
          this.api + '/npe/systemOutRegister-1',
          {
            registSystem: 2,
            serverAddress: this.serviceAddress,
            uploadRecords: this.uploadModel,
            registerCode: this.input
          },
          true,
          true,
          this.systemRegisterSuccess,
          this.error
        )
      }
    },
    systemRegisterSuccess(data) {
      if (data.type === '00') {
        this.input = ''
        this.serviceAddress = ''
        this.ifsystemRegisterSuccess = true
        this.$msSystem.message(data.mess, 'success')
        this.getSystemInfo()
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    dialogVisible: {
      handler(newV) {
        if (newV) {
          this.getRandomMachineCode()
          this.getSystemInfo()
          this.$nextTick(() => {
            this.$refs.registrationCode.focus()
          })
        }
      }
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
/deep/.el-dialog.ms-dialog {
  margin-top: 0 !important;
  transform: translateY(5vh);
}
.system-registration-index {
  .info {
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
    font-size: 14px;
    font-weight: 400;
    line-height: 18px;
    color: rgba(73, 101, 132, 1);
    letter-spacing: 0;
  }
  /deep/ .el-radio {
    .el-radio__label {
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 14px !important;
      font-weight: 400 !important;
      line-height: 18px !important;
      color: rgba(73, 101, 132, 1) !important;
      letter-spacing: 0 !important;
    }
  }
  /deep/ .el-input {
    .el-input__inner {
      color: rgba(73, 101, 132, 1) !important;
    }
  }
  /deep/ .ms-textarea {
    .el-textarea__inner {
      color: rgba(73, 101, 132, 1) !important;
    }
  }
  &-box {
    width: 100%;
    height: 644px;
    overflow: hidden;
    background: rgba(255, 255, 255, 1);
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  }
  &-title {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 786px;
    height: 50px;
    margin: 20px auto;
    background: linear-gradient(90deg, rgba(127, 180, 240, 0.6) 0%, rgba(108, 147, 240, 0.78) 21.49%, rgba(96, 127, 240, 1) 48.22%, rgba(116, 159, 242, 0.78) 81.91%, rgba(127, 180, 240, 0.6) 100%);
    &-line {
      width: 57px;
      height: 1px;
      background: rgba(255, 255, 255, 1);
    }
    &-word {
      padding: 0 50px;
      font-size: 18px !important;
      color: rgba(255, 255, 255, 1);
    }
  }
  &-content {
    display: flex;
    justify-content: space-between;
    width: 786px;
    height: 535px;
    margin: 0 auto;
    &-left,
    &-right {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      padding: 44px 44px 20px;
    }
    &-right {
      overflow-y: auto;
      &-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        &-line {
          width: 114px;
          height: 1px;
          border-bottom: 1px dashed rgba(230, 233, 245, 1);
        }
        &-word {
          font-size: 14px;
          color: rgba(73, 101, 132, 1);
        }
      }
      &-content {
        display: flex;
        flex-direction: column;
        .empty-img {
          width: 180px;
          margin: 76px auto 0;
        }
        .content_box {
          display: flex;
          flex-direction: column;
          padding-right: 10px;
          .title {
            margin-top: 30px;
            font-size: 18px;
            font-weight: 500;
            line-height: 18px;
            color: rgba(77, 82, 106, 1);
            letter-spacing: 0;
          }
          .info {
            padding-top: 18px;
            font-size: 14px;
            font-weight: 400;
            line-height: 18px;
            color: rgba(73, 101, 132, 1);
            letter-spacing: 0;
          }
        }
      }
    }
    > div {
      width: 388px;
      height: 100%;
      border-radius: 8px;
      box-shadow: 0 0 8px 0 rgba(232, 235, 247, 1);
    }
    &-font {
      padding-right: 8px;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 18px;
      font-weight: 500;
      line-height: 18px;
      color: rgba(77, 82, 106, 1);
    }
    &-copyfont {
      padding-left: 4px;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: 400;
      color: rgba(57, 96, 216, 1);
    }
    .basic_info {
      display: flex;
      align-items: center;
      // justify-content: center;
      .dashLine {
        width: 108px;
        height: 0;
        border-top: 1px dashed #c6cfde;
      }
    }
  }
  .ms-button-primary-28 {
    height: 36px !important;
    background-color: rgba(57, 96, 216, 1) !important;
    &:hover {
      background: rgba(57, 96, 216, 1) !important;
    }
  }
}
/deep/.el-dialog__header {
  display: none !important;
}
</style>
