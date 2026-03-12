<template>
  <div class="basic-decorate-index">
    <ms-scrollbar-y ref="msScrollbarY" style=" width: 100%;height: calc(100% - 52px)">
      <el-form class="ms-form" ref="msForm" :model="msForm" :rules="rules" label-position="right" style="padding:0">
        <!-- 首页配置 -->
        <div class="basic-decorate-index-content">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">首页配置</span>
              <div class="basic-decorate-index-headline-tip" @click="goSetting">
                <img :src="setting" alt="" srcset="" />
                &nbsp;点击配置
              </div>
            </div>
            <el-button class="ms-button ms-button-big-icon-28 action-index-right-btn">
              <i class="iconfont icon_op-Exit-F"></i>
            </el-button>
          </div>
          <!-- 内容  -->
          <div class="basic-decorate-index-content-file">
            <el-form-item class="ms-el-form-item-error" style="margin-right: 12px;" prop="imagePath">
              <div class="basic-decorate-index-content-file-layout">
                <img :src="baseUrl + 'img/ytj/' + msForm.imagePath" v-if="msForm.imagePath" />
                <span v-if="msForm.imagePath">当前布局</span>
              </div>
            </el-form-item>
          </div>
        </div>

        <!-- 登录图标配置 -->
        <div class="basic-decorate-index-content">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">自助机图标配置</span>
            </div>
          </div>
          <div class="basic-decorate-index-content-icon-config">
            <el-form-item class="ms-el-form-item-error" style="margin-right: 12px;" prop="headLogoPath">
              <div style="display: flex;">
                <div class="ms-upload-image-view" v-if="headLogoPathUrl || msForm.headLogoPath">
                  <img class="ms-upload-image-visible" :src="headLogoPathUrl || file + msForm.headLogoPath" alt="" />
                  <!-- 删除 -->
                  <i class="iconfont icon_op-Delete-L" @click="deleteheadLogoPath"></i>
                </div>
                <ms-upload v-show="!headLogoPathUrl && !msForm.headLogoPath" ref="headLogoPath" @success="loadSuccess" @fileUrl="loadlogoPathUrl" accept=".jpg,.JPG,.JPEG,.jpeg,.png,.svg" :multiple="false" :limit="1">
                  <div class="ms-upload-image">
                    <i class="el-icon-upload"></i>
                    点击上传
                  </div>
                </ms-upload>
                <el-tooltip content="logo最佳尺寸80x80px" placement="top-start" :disabled="false">
                  <i class="el-icon-question iconstyle"></i>
                </el-tooltip>
              </div>
              <span class="ms-upload-image-title">logo</span>
            </el-form-item>
          </div>
        </div>
        <!-- 首页提醒配置 -->
        <div class="basic-decorate-index-content">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">首页提醒配置</span>
            </div>
          </div>
          <!-- 内容 -->
          <div class="basic-decorate-index-content-pay-config">
            <el-form-item label-width="146px" label="提醒内容：" prop="homeRemind">
              <el-input class="ms-textarea" style="min-width: 480px;" placeholder="请输入" v-model="msForm.homeRemind" type="textarea" :autosize="{ minRows: 4 }" clearable></el-input>
            </el-form-item>
          </div>
        </div>
        <!-- 关机密码配置 -->
        <div class="basic-decorate-index-content">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">关机密码配置</span>
            </div>
          </div>
          <!-- 内容 -->
          <div class="basic-decorate-index-content-pay-config">
            <el-form-item label-width="146px" label="关机密码：" prop="shutdownPass">
              <el-input class="ms-textarea" show-password style="min-width: 480px;" maxlength="4" placeholder="请输入" v-model="msForm.shutdownPass"></el-input>
            </el-form-item>
          </div>
        </div>
        <!-- 自动返回时间配置 -->
        <div class="basic-decorate-index-content">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">自动返回时间配置</span>
            </div>
          </div>
          <!-- 内容 -->
          <div class="basic-decorate-index-content-pay-config">
            <el-form-item label-width="146px" label="返回时间(秒)：" prop="returnTime">
              <el-input class="ms-input" style="min-width: 480px;" v-model="msForm.returnTime"></el-input>
            </el-form-item>
          </div>
        </div>
        <!-- 支持功能 -->
        <div class="basic-decorate-index-content">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">支持功能</span>
            </div>
          </div>
          <div class="basic-decorate-index-content-icon-config">
            <el-form-item class="ms-el-form-item-error" style="margin-right: 12px;" prop="moduleTypeList">
              <div class="options-row">
                <span :class="{ active: item.tabActive }" v-for="(item, index) in charge" :key="index" @click="changeFun(item, index)">{{ item.label }}</span>
              </div>
            </el-form-item>
          </div>
        </div>
        <!-- 微信公众号配置 -->
        <div class="basic-decorate-index-content" v-show="iswxPublic">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">微信公众号配置</span>
            </div>
          </div>
          <div class="basic-decorate-index-content-icon-config">
            <el-form-item class="ms-el-form-item-error" style="margin-right: 12px;" prop="wxLogoPath" :rules="iswxPublic ? rules.wxLogoPath : [{ required: false }]">
              <div style="display: flex;">
                <div class="ms-upload-image-view" v-if="wxLogoPathUrl || msForm.wxLogoPath">
                  <img class="ms-upload-image-visible" :src="wxLogoPathUrl || file + msForm.wxLogoPath" alt="" />
                  <!-- 删除 -->
                  <i class="iconfont icon_op-Delete-L" @click="deletewxLogoPath"></i>
                </div>
                <ms-upload v-show="!wxLogoPathUrl && !msForm.wxLogoPath" ref="wxLogoPath" @success="loadlogoSuccess" @fileUrl="loadwxlogoPathUrl" accept=".jpg,.JPG,.JPEG,.jpeg,.png,.svg" :multiple="false" :limit="1">
                  <div class="ms-upload-image">
                    <i class="el-icon-upload"></i>
                    点击上传
                  </div>
                </ms-upload>
                <el-tooltip content="微信公众号配置最佳尺寸80x80px" placement="top-start" :disabled="false">
                  <i class="el-icon-question iconstyle"></i>
                </el-tooltip>
              </div>
              <span class="ms-upload-image-title">公众号</span>
            </el-form-item>
          </div>
        </div>
        <!-- 支付配置重新布局 -->
        <div class="basic-decorate-index-content" v-show="isPay">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">支付配置</span>
            </div>
          </div>
          <!-- 内容 -->
          <div class="basic-decorate-index-content-pay-config-payway">
            <el-form-item class="ms-el-form-item-error" label="支付方式：" style="margin-right: 12px;" prop="payTypeList" :rules="isPay ? rules.payTypeList : [{ required: false }]">
              <div class="options-row">
                <span :class="{ active: item.tabActive }" style="width:146px" @click="changePay(item)" v-for="(item, index) in paylist" :key="index">
                  <img :src="item.src" alt="" />
                  &nbsp;{{ item.label }}
                </span>
              </div>
            </el-form-item>
            <div class="tableBox" v-if="paylistfilter.length > 0">
              <div class="tabbar">
                <div :class="['item', { active: item.active }]" @click="changeItem(item)" v-for="(item, index) in paylistfilter" :key="index">{{ item.label }}</div>
              </div>
              <!-- 微信 -->
              <div class="table" v-if="isWeixinPay">
                <div class="item">
                  <div class="left">
                    <div class="form-flex">
                      <el-form-item label-width="116px" label="商户APPID：" style="width:50%" prop="macWxpayExp.wxAppid" :rules="isPay && isWeixinPay ? rules.macWxpayExp.wxAppid : [{ required: false }]">
                        <el-input style="width:50% !important;min-width: 180px;" class="ms-input" v-model="msForm.macWxpayExp.wxAppid" clearable placeholder="请输入" maxlength="32"></el-input>
                      </el-form-item>
                      <el-form-item label-width="100px" label="商户号：" style="width:50%" prop="macWxpayExp.wxMerchant" :rules="isPay && isWeixinPay ? rules.macWxpayExp.wxMerchant : [{ required: false }]">
                        <el-input style="width:50% !important;min-width: 200px;" class="ms-input" v-model="msForm.macWxpayExp.wxMerchant" clearable placeholder="请输入" maxlength="32"></el-input>
                      </el-form-item>
                    </div>
                    <el-form-item label-width="116px" label="证书序列号：" prop="macWxpayExp.wxSerialNumber" :rules="isPay && isWeixinPay ? rules.macWxpayExp.wxSerialNumber : [{ required: false }]">
                      <el-input style="width:50% !important;min-width: 480px;" class="ms-input" v-model="msForm.macWxpayExp.wxSerialNumber" clearable placeholder="请输入" maxlength="64"></el-input>
                    </el-form-item>
                    <el-form-item label-width="116px" label="API v3密钥：" prop="macWxpayExp.wxApiv3Key" :rules="isPay && isWeixinPay ? rules.macWxpayExp.wxApiv3Key : [{ required: false }]">
                      <el-input style="width:50% !important;min-width: 480px;" class="ms-input" v-model="msForm.macWxpayExp.wxApiv3Key" clearable placeholder="请输入" maxlength="64"></el-input>
                    </el-form-item>
                    <el-form-item label-width="116px" label="商户API证书：" prop="macWxpayExp.wxApiCert" :rules="isPay && isWeixinPay ? rules.macWxpayExp.wxApiCert : [{ required: false }]">
                      <el-input class="ms-textarea" style="width: 50% !important;min-width: 480px;" v-model="msForm.macWxpayExp.wxApiCert" type="textarea" :autosize="{ minRows: 4 }" clearable></el-input>
                    </el-form-item>
                  </div>
                </div>
              </div>
              <!-- 支付宝 -->
              <div class="table" v-if="isAliPay">
                <div class="item">
                  <div class="left">
                    <el-form-item label-width="116px" label="支付宝公钥" prop="zfbpayExp.zfbPublicKey" :rules="isPay && isAliPay ? rules.zfbpayExp.zfbPublicKey : [{ required: false }]">
                      <el-input class="ms-textarea" style="width:50% !important;min-width: 480px;" v-model="msForm.zfbpayExp.zfbPublicKey" clearable placeholder="请输入" maxlength="500" type="textarea" :autosize="{ minRows: 4 }"></el-input>
                    </el-form-item>
                    <el-form-item label-width="116px" label="应用私钥：" prop="zfbpayExp.zfbPrivateKey" :rules="isPay && isAliPay ? rules.zfbpayExp.zfbPrivateKey : [{ required: false }]">
                      <el-input class="ms-textarea" style="width:50% !important;min-width: 480px;" v-model="msForm.zfbpayExp.zfbPrivateKey" clearable placeholder="请输入" type="textarea" :autosize="{ minRows: 4 }"></el-input>
                    </el-form-item>
                    <el-form-item label-width="116px" label="应用appId：" prop="zfbpayExp.zfbAppid" :rules="isPay && isAliPay ? rules.zfbpayExp.zfbAppid : [{ required: false }]">
                      <el-input style="width: 50% !important;min-width: 480px;" class="ms-input" v-model="msForm.zfbpayExp.zfbAppid" clearable></el-input>
                    </el-form-item>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-form>
    </ms-scrollbar-y>
    <!-- 保存 -->
    <div class="basic-decorate-index-footer">
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="save">保存</el-button>
    </div>
    <Ytj ref="ytj" @changeLayout="changeLayout"></Ytj>
  </div>
</template>

<script>
import Tool from './js/tool.js'
import Ytj from './ytjsetting/Index.vue'

export default {
  name: 'BasicDecorateIndex',
  components: { Ytj },
  data() {
    return {
      setting: require('@/assets/images/basic/setting-fill.png'),
      api: this.$store.state.api,
      file: this.$store.state.file,
      menuCode: '3c58acc4b34a1f41',
      rules: {
        imagePath: [{ required: true, message: '请配置首页布局', trigger: ['blur', 'change'] }],
        headLogoPath: [
          {
            required: true,
            validator: (rule, value, callback) => {
              const newValue = value ? value : this.headLogoPathUrl
              return this.$msValidate.message(rule, newValue, callback, '请上传自助机图标')
            },
            trigger: ['change', 'blur']
          }
        ],
        wxLogoPath: [
          {
            required: true,
            validator: (rule, value, callback) => {
              const newValue = value ? value : this.wxLogoPathUrl
              return this.$msValidate.message(rule, newValue, callback, '请上传微信公众号图片')
            },
            trigger: ['change', 'blur']
          }
        ],
        payTypeList: [{ type: 'array', required: true, message: '请至少选择一个支付方式', trigger: 'change' }],
        moduleTypeList: [{ type: 'array', required: true, message: '请至少选择一个支持功能', trigger: 'change' }],
        homeRemind: [{ required: true, message: '请输入首页提醒配置', trigger: ['blur'] }],
        shutdownPass: [{ required: true, message: '请输入关机密码', trigger: ['change', 'blur'] }],
        returnTime: [{ required: true, message: '请输入返回时间', trigger: ['change', 'blur'] }],
        macWxpayExp: {
          wxAppid: [{ required: true, message: '请输入商户APPID', trigger: ['change', 'blur'] }],
          wxMerchant: [{ required: true, message: '请输入商户号', trigger: ['change', 'blur'] }],
          wxSerialNumber: [{ required: true, message: '请输入证书序列号', trigger: ['change', 'blur'] }],
          wxApiv3Key: [{ required: true, message: '请输入API v3密钥', trigger: ['change', 'blur'] }],
          wxApiCert: [{ required: true, message: '请输入商户API证书', trigger: ['change', 'blur'] }]
        },
        zfbpayExp: {
          zfbPublicKey: [{ required: true, message: '请输入支付宝公钥', trigger: ['change', 'blur'] }],
          zfbPrivateKey: [{ required: true, message: '请输入应用私钥', trigger: ['change', 'blur'] }],
          zfbAppid: [{ required: true, message: '请输入应用appId', trigger: ['change', 'blur'] }]
        }
      },
      charge: [
        { label: '预约登记', value: 1, tabActive: true },
        { label: '报告打印', value: 2, tabActive: true },
        { label: '排队取号', value: 3, tabActive: true },
        { label: '自助登记', value: 4, tabActive: true },
        { label: '体检缴费', value: 5, tabActive: true },
        { label: '健康证打印', value: 6, tabActive: true },
        { label: '服务评价', value: 7, tabActive: true },
        { label: '微信公众号', value: 8, tabActive: true }
      ],
      isPay: false,
      iswxPublic: false,
      paylist: [
        {
          label: '微信支付',
          value: 2,
          tabActive: false,
          src: require('@/assets/images/basic/wechatPay.png')
        },
        {
          label: '支付宝支付',
          value: 3,
          tabActive: false,
          src: require('@/assets/images/basic/alipay.png')
        }
      ],
      activeName: 'second',
      baseUrl: this.$store.state.baseUrl,
      msForm: {
        imagePath: '',
        rid: '',
        macTempId: '',
        tempContent: '',
        headLogoPath: '',
        homeRemind: '',
        shutdownPass: '0000',
        returnTime: 120,
        wxLogoPath: '',
        payTypeList: [],
        insUnitUid: '',
        insUnitName: '',
        moduleTypeList: [1, 2, 3, 4, 5, 6, 7, 8],
        zfbpayExp: {
          zfbPublicKey: '',
          zfbPrivateKey: '',
          zfbAppid: ''
        },
        macWxpayExp: {
          wxAppid: '',
          wxSerialNumber: '',
          wxApiv3Key: '',
          wxMerchant: '',
          wxApiCert: ''
        }
      },
      paylistfilter: [],
      isWeixinPay: false,
      isAliPay: false,
      headLogoPathUrl: '',
      wxLogoPathUrl: ''
    }
  },
  watch: {
    msForm: {
      handler(v) {
        this.$nextTick(() => {
          this.$msSystem.formErrorScrollbarY(this, this.$refs['msScrollbarY'])
        })
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    this.getMacParameter()
  },
  methods: {
    getMacParameter() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getMacParameter-1', {}, true, true, data => {
        if (data.type == '00') {
          if (Object.keys(data.macParameter).length > 0) {
            this.msForm = data.macParameter
            this.charge.map(item => {
              if (!data.macParameter.moduleTypeList.includes(item.value)) {
                item.tabActive = false
              }
            })
            this.isPay = this.charge[4].tabActive ? true : false
            this.iswxPublic = this.charge[7].tabActive ? true : false
            this.paylist.map(item => {
              if (data.macParameter.payTypeList.includes(item.value)) {
                item.tabActive = true
              }
            })
            this.changepayListFilter()
          } else {
            this.isPay = true
            this.iswxPublic = true
          }
        }
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    deleteheadLogoPath() {
      this.headLogoPathUrl = ''
      this.msForm.headLogoPath = ''
      this.$refs.headLogoPath.deleteIndex(0)
    },
    deletewxLogoPath() {
      this.wxLogoPathUrl = ''
      this.msForm.wxLogoPath = ''
      this.$refs.wxLogoPath.deleteIndex(0)
    },
    goSetting() {
      this.$refs.ytj.showHome()
    },
    changeLayout(imgPath) {
      this.msForm.imagePath = imgPath
      this.getMacParameter()
    },
    changeFun(item) {
      item.tabActive = !item.tabActive
      this.isPay = this.charge[4].tabActive ? true : false
      this.iswxPublic = this.charge[7].tabActive ? true : false
      this.msForm.moduleTypeList = this.charge.filter(item => item.tabActive).map(it => it.value)
    },
    changeItem(item) {
      this.paylistfilter.map(item => (item.active = false))
      item.active = true
      this.paylistfilter.map(item => {
        if (item.active) {
          if (item.value == '2') {
            this.isWeixinPay = true
            this.isAliPay = false
          } else {
            this.isAliPay = true
            this.isWeixinPay = false
          }
        }
      })
    },
    changePay(item) {
      item.tabActive = !item.tabActive
      this.changepayListFilter()
    },
    changepayListFilter() {
      const arr = this.paylist
        .filter(m => m.tabActive)
        .map(item => {
          return {
            ...item,
            active: false
          }
        })
      if (arr.length > 0) {
        arr[0].active = true
        if (arr[0].value == '2') {
          this.isWeixinPay = true
          this.isAliPay = false
        } else {
          this.isAliPay = true
          this.isWeixinPay = false
        }
      }
      this.paylistfilter = arr
      this.msForm.payTypeList = this.paylist.filter(item => item.tabActive).map(it => it.value)
    },
    fileUrl() {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: '1' }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['uploadRef'].submit(uid)
        }
      })
    },
    fileSuccess(filePathList) {
      this.$refs['uploadRef'].setInitFilePathList([])
      this.msForm.tbTjBaseparameterExp.wxShareLogoPath = filePathList[0].filePath
    },

    loadlogoPathUrl(windowUrl) {
      this.headLogoPathUrl = windowUrl
      this.$refs.msForm.validateField('headLogoPath')
    },
    loadwxlogoPathUrl(windowUrl) {
      this.wxLogoPathUrl = windowUrl
      this.$refs.msForm.validateField('wxLogoPath')
    },
    logoFileUrl(windowUrl) {
      this.blobLogoUrl = windowUrl
    },
    loadSuccess(filePathList) {
      this.msForm.headLogoPath = filePathList.length ? filePathList[0].filePath : ''
      if (this.wxLogoPathUrl && !this.msForm.wxLogoPath) return
      this.submit()
    },
    loadlogoSuccess(fileList) {
      this.msForm.wxLogoPath = fileList.length ? fileList[0].filePath : ''
      if (this.headLogoPathUrl && !this.msForm.headLogoPath) return
      this.submit()
    },

    // 保存
    save() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          // 先上传图片
          if (this.headLogoPathUrl || this.wxLogoPathUrl) return Tool.getFileUploadUid(this)
          // 提交
          this.submit()
        } else {
          return false
        }
      })
    },
    submit() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyMacParameter-1',
        {
          ...this.msForm,
          payTypeList: this.isPay ? this.msForm.payTypeList : []
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          // 恢复初始值
          this.headLogoPathUrl = ''
          this.wxLogoPathUrl = ''
          this.$msSystem.message(data.mess, 'success')
          this.getMacParameter()
        },
        this.error
      )
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.basic-decorate-index {
  width: 100%;
  height: 100%;
  &-content {
    margin: 12px 12px 0;
    background: #fff;
    &-des {
      display: flex;
      align-items: center;
      width: 100%;
      height: 30px;
      padding: 0 12px;
      background: #f4f9ff;
      border-bottom: 0.5px solid #b4ceef;
      &-icon {
        margin-right: 6px;
        font-size: 16px;
        color: #0060ff;
      }
      &-0 {
        font-family: 'HarmonyOS Sans SC', 'HarmonyOS Sans SC-Regular';
        font-size: 14px;
        color: #0060ff;
      }
      &-1 {
        color: #ff5400;
        cursor: pointer;
      }
    }
    &-file {
      box-sizing: border-box;
      padding: 30px 30px 8px;
      &-layout {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 121px;
        height: 230px;
        padding: 10px;
        border: 1px solid #d6d8dd;
        border-radius: 4px;
        box-shadow: 0 1px 1px 0 rgba(199, 212, 233, 0.5);
        img {
          width: 100px;
        }
        span {
          margin: 10px 0;
        }
      }
      &-list {
        display: flex;
        flex-wrap: wrap;
        max-width: 940px;
        &-item {
          position: relative;
          box-sizing: border-box;
          display: flex;
          flex: 0 0 384px;
          align-items: center;
          padding: 8px;
          margin-right: 30px;
          margin-bottom: 30px;
          &:nth-child(2n) {
            margin-right: 0;
          }
          &:hover {
            background: #fff;
            border-radius: 2px;
            box-shadow: 0 0 16px 0 rgba(180, 195, 217, 0.5);
          }
          &-image {
            box-sizing: border-box;
            display: flex;
            flex-wrap: wrap;
            padding: 20px 30px 0;
            &-item {
              position: relative;
              display: flex;
              align-items: center;
              justify-content: center;
              width: 48px;
              height: 48px;
              margin-right: 45px;
              margin-bottom: 20px;
              cursor: pointer;
              &:nth-child(4n) {
                margin-right: 0;
              }
              &-image {
                width: 100%;
                height: 100%;
              }
              .el-icon-success {
                position: absolute;
                top: -8px;
                right: -8px;
                display: none;
                font-size: 16px;
                color: #5776db;
              }
              &:hover {
                background: #f2f5ff;
                border: 1px solid #d5d9e0;
                border-radius: 4px;
                .el-icon-success {
                  display: block;
                }
              }
            }
          }
          &-num {
            position: absolute;
            top: 3px;
            right: 10px;
            font-family: 'Helvetica Neue', 'Helvetica Neue-Bold';
            font-size: 24px;
            font-style: oblique;
            font-weight: 700;
            line-height: 24px;
            color: #e6e6e6;
          }
        }
        .active {
          border-radius: 4px;
          box-shadow: 0 0 30px rgba(180, 195, 217, 0.5);
        }
      }
      /deep/.ms-button-sign-delete-20 > :first-child {
        color: #9caac2 !important;
      }
      .icon-drag {
        display: inline-block;
        width: 20px;
        height: 20px;
        background: url('../../../assets/ico/ic_drag.svg') no-repeat 100%;
      }
      .el-icon--right {
        margin-left: 0 !important;
      }
    }
    &-icon-config {
      box-sizing: border-box;
      padding: 30px;
    }
    .options-row {
      display: flex;
      align-items: center;
      > span {
        position: relative !important;
        display: flex;
        align-items: center;
        height: 32px !important ;
        padding: 0 10px !important;
        margin-right: 12px !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        line-height: 32px !important;
        color: #4b586c;
        text-align: center;
        cursor: pointer;
        background: #f6f8fb !important;
        border: 1px solid #f6f8fb;
        border-radius: 2px !important;
        &.active {
          color: #316cf5;
          border: 1px solid #316cf5;
          &::before {
            position: absolute !important;
            top: -1px !important;
            right: -1px !important;
            width: 14px !important;
            height: 15px !important;
            padding-right: 2px !important;
            padding-bottom: 1px !important;
            font-family: element-icons !important;
            font-size: 9px !important;
            line-height: 16px !important;
            color: #fff !important;
            text-align: right !important;
            content: '\e6da' !important;
            background: linear-gradient(135deg, #316cf5 100%, transparent 0%) !important;
            background-size: 14px 14px !important;
            border-top-right-radius: 4px !important;
            border-bottom-left-radius: 15px !important;
          }
        }
      }
    }
    &-pay-config {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      padding: 30px 0;
      &-payway {
        padding: 30px;
      }
    }
    .ms-upload-image {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 72px;
      height: 72px;
      font-size: 12px;
      color: #22548c;
      cursor: pointer;
      background: #fcfdff;
      border: 1px dashed #a8b6cd;
      border-radius: 2px;
      .el-icon-upload {
        font-size: 18px;
        color: #9caac2;
      }
      &:hover {
        border: 1px dashed #4a75f5;
      }
    }
    /deep/.ms-el-form-item-error.is-error {
      .ms-upload-image {
        border: 1px dashed #ff404f;
      }
    }
    .ms-upload-image-title {
      display: inline-block;
      width: 100%;
      margin-top: 10px;
      font-family: 'HarmonyOS Sans SC', 'HarmonyOS Sans SC-Regular';
      font-size: 12px;
      font-weight: 400;
      line-height: 12px;
      color: #202937;
      text-align: center;
    }
    .ms-upload-image-view {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 72px;
      height: 72px;
      cursor: pointer;
      user-select: none;
      background: #fcfdff;
      border: 1px dashed #a8b6cd;
      border-radius: 2px;
      &-icon {
        position: absolute;
        top: 0;
        left: 2px;
      }
      .ms-upload-image-visible {
        width: 48px;
        height: 48px;
        object-fit: contain;
      }
      .icon_op-Delete-L {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 10;
        display: none;
        width: 100%;
        height: 100%;
        font-size: 18px;
        line-height: 72px;
        color: #fff;
        text-align: center;
        cursor: pointer;
        background: rgba(0, 0, 0, 0.5);
      }
      &:hover .icon_op-Delete-L {
        display: block;
      }
    }
    .ms-upload-image-view-hide {
      border: none;
    }
    .form-flex {
      display: flex;
    }
  }
  .ms-button-sign-delete-20 {
    font-size: 16px !important;
  }
  &-headline {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 48px;
    padding: 10px 20px;
    background: #fff;
    box-shadow: 0 -1px 0 0 #d5d9e0 inset;
    &-left {
      display: flex;
    }
    &-title {
      margin-right: 12px;
      font-family: 'PingFang SC', 'PingFang SC-Bold';
      font-size: 16px;
      font-weight: 700;
      line-height: 16px;
      color: #1f2d3d;
    }
    &-tip {
      display: flex;
      align-content: center;
      font-size: 12px;
      font-weight: 400;
      color: #2683eb;
      cursor: pointer;
    }
  }
  &-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    box-sizing: border-box;
    width: 100%;
    padding: 12px 60px;
  }
  .iconstyle {
    padding-left: 8px;
    color: #316cf5;
    vertical-align: middle;
    cursor: pointer;
  }
  .ms-upload-image-view {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    cursor: pointer;
    user-select: none;
    background: #fcfdff;
    border: 1px dashed #a8b6cd;
    border-radius: 2px;
    &-icon {
      position: absolute;
      top: 0;
      left: 2px;
    }
    .ms-upload-image-visible {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .icon_op-Delete-L {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 10;
      display: none;
      width: 100%;
      height: 100%;
      font-size: 18px;
      line-height: 72px;
      color: #fff;
      text-align: center;
      cursor: pointer;
      background: rgba(0, 0, 0, 0.5);
    }
    &:hover .icon_op-Delete-L {
      display: block;
    }
  }
}
.tableBox {
  width: 1100px;
  padding: 0 20px 20px;
  margin-top: 20px;
  border: 1px solid #d5d9e0;
  .tabbar {
    display: flex;
    align-items: center;
    height: 38px;
    margin-bottom: 20px;
    line-height: 38px;
    border-bottom: 1px solid #d5d9e0;
    .item {
      height: 100%;
      font-size: 14px;
      color: #777f89;
      cursor: pointer;
      & ~ .item {
        margin-left: 32px;
      }
      &.active {
        color: #4b5fd8;
        box-shadow: 0 -2px 0 0 #165dff inset;
      }
    }
  }
  .table {
    display: inline-block;
    .item {
      display: flex;
      align-items: center;
      border-radius: 2px;
      & + .item {
        margin-top: 6px;
      }
      .left {
        display: flex;
        flex: 1;
        flex-direction: column;
        align-items: center;
        height: 100%;
        .title {
          width: 70px;
          margin-right: 20px;
          font-size: 16px;
          font-weight: 400;
          color: #788cae;
          text-align: center;
        }
        .input {
          display: flex;
          align-items: center;
          font-size: 14px;
          color: #3a485e;
          & + .input {
            margin-left: 20px;
          }
          .label {
            margin-right: 10px;
            span {
              color: red;
            }
          }
        }
      }
      .right {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 56px;
        height: 100%;
        margin-left: 10px;
        .del {
          font-size: 16px;
          color: #777f89;
          cursor: pointer;
        }
      }
    }
    .add {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 38px;
      margin-top: 6px;
      font-size: 14px;
      color: #165dff;
      cursor: pointer;
      border: 1px dashed #d5d9e0;
      border-radius: 2px;
      &:hover {
        border: 1px dashed #165dff;
      }
      i {
        margin-right: 3px;
        font-weight: bold;
      }
    }
  }
}
</style>
<style lang="less"></style>
