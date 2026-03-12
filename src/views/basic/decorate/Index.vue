<template>
  <div class="basic-decorate-index">
    <ms-scrollbar-y ref="msScrollbarY" style=" width: 100%;height: calc(100% - 52px)">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" style="padding:0">
        <!-- 套餐分类配置 -->
        <div class="basic-decorate-index-content">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">套餐分类配置</span>
              <el-button class="ms-button ms-button-sign-plus-20" icon="el-icon-circle-plus-outline" @click.native.stop="add()" :disabled="addDisabled">添加</el-button>
            </div>
            <el-button class="ms-button ms-button-big-icon-28 action-index-right-btn" @click="eventExit">
              <i class="iconfont icon_op-Exit-F"></i>
            </el-button>
          </div>
          <!-- 引导词 -->
          <div class="basic-decorate-index-content-des" v-if="msForm.tjBhkschtypeExpList.length">
            <i class="iconfont icon_op-Dangerous-F basic-decorate-index-content-des-icon"></i>
            <span class="basic-decorate-index-content-des-0">小程序首页套餐分类展示，添加完成后请前往 基础维护-</span>
            <span class="basic-decorate-index-content-des-1" @click="openPackage">体检套餐维护</span>
            <span class="basic-decorate-index-content-des-0">模块进行配置</span>
          </div>
          <!-- 内容 -->
          <div class="basic-decorate-index-content-file">
            <div class="basic-decorate-index-content-file-list">
              <div class="basic-decorate-index-content-file-list-item" :class="{ active: newIndex == idx }" v-for="(item, idx) in msForm.tjBhkschtypeExpList" :key="item.rid" :draggable="draggable" @dragstart.stop="dragstart(item)" @dragenter.stop="dragenter(item)" @dragend.stop="dragend(idx)">
                <el-form-item class="ms-el-form-item-error" label-width="" label="" style="margin-right: 12px;margin-bottom: 0 !important;" :prop="'tjBhkschtypeExpList.' + idx + '.bhkschtypePic'" :rules="rules.bhkschtypePic">
                  <el-popover :ref="'popoverRef' + idx" placement="bottom-start" width="420" trigger="click">
                    <!-- 辅助图片选择 -->
                    <div class="basic-decorate-index-content-file-list-item-image">
                      <div class="basic-decorate-index-content-file-list-item-image-item" v-for="(itm, index) in selectUrlList" :key="index" @click.stop="selectChange(itm, idx)">
                        <img class="basic-decorate-index-content-file-list-item-image-item-image" :src="itm.base64Url" alt="" />
                        <i class="el-icon-success"></i>
                      </div>
                    </div>
                    <div class="ms-upload-image" slot="reference" v-if="!item.bhkschtypePic">
                      <i class="el-icon-upload"></i>
                      点击上传
                    </div>
                    <div class="ms-upload-image-view" slot="reference" v-if="item.bhkschtypePic">
                      <img class="ms-upload-image-visible" :src="item.bhkschtypePic" alt="" />
                    </div>
                  </el-popover>
                </el-form-item>
                <el-form-item label-width="" label="" style="margin-right: 12px;margin-bottom: 0 !important;" :prop="'tjBhkschtypeExpList.' + idx + '.bhkschtypeName'" :rules="rules.bhkschtypeName">
                  <el-input style="width:220px !important" class="ms-input" v-model="item.bhkschtypeName" clearable placeholder="请输入" maxlength="100"></el-input>
                </el-form-item>
                <!-- 删除 -->
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click.native.stop="deleteBhk(item.rid, idx)"></el-button>
                <!-- 拖拽 @click.stop="draggable = true"-->
                <el-button class="ms-button ms-button-sign-delete-20" style="margin-left: 0 !important;cursor:move;" @mousedown.native.stop="draggable = true"><i class="el-icon--right icon-drag"></i></el-button>
                <!-- 序号显示 -->
                <div class="basic-decorate-index-content-file-list-item-num">0{{ idx + 1 }}</div>
              </div>
            </div>
            <!-- 空提示 -->
            <empty-index v-if="!msForm.tjBhkschtypeExpList.length" style="height: 150px !important;" :type="2"></empty-index>
          </div>
        </div>
        <!-- 登录图标配置 -->
        <div class="basic-decorate-index-content" v-if="ifSaas === 'false'">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">登录图标配置</span>
            </div>
          </div>
          <div class="basic-decorate-index-content-icon-config">
            <el-form-item class="ms-el-form-item-error" label-width="" label="" style="margin-right: 12px;" prop="tbTjBaseparameterExp.wxLogoPath" :rules="rules.wxLogoPath">
              <div style="display: flex;">
                <div class="ms-upload-image-view" v-if="blobLoadUrl || msForm.tbTjBaseparameterExp.wxLogoPath">
                  <img class="ms-upload-image-visible" :src="blobLoadUrl || file + msForm.tbTjBaseparameterExp.wxLogoPath" alt="" />
                  <!-- 删除 -->
                  <i class="iconfont icon_op-Delete-L" @click="deletLoad"></i>
                </div>
                <ms-upload v-show="!blobLoadUrl && !msForm.tbTjBaseparameterExp.wxLogoPath" ref="msUpload" @success="loadSuccess" @fileUrl="loadFileUrl" accept=".jpg,.JPG,.JPEG,.jpeg,.png,.svg" :multiple="false" :limit="1">
                  <div class="ms-upload-image">
                    <i class="el-icon-upload"></i>
                    点击上传
                  </div>
                </ms-upload>
                <el-tooltip content="logo最佳尺寸80x80px" placement="top-start" :disabled="false">
                  <i class="el-icon-question iconstyle"></i>
                </el-tooltip>
              </div>
              <span class="ms-upload-image-title">loading图标</span>
            </el-form-item>
            <el-form-item class="ms-el-form-item-error" label-width="" label="" prop="tbTjBaseparameterExp.wxLoginLogoPath" :rules="rules.wxLoginLogoPath">
              <div style="display: flex;">
                <div class="ms-upload-image-view" v-if="blobLogoUrl || msForm.tbTjBaseparameterExp.wxLoginLogoPath">
                  <img class="ms-upload-image-visible" :src="blobLogoUrl || file + msForm.tbTjBaseparameterExp.wxLoginLogoPath" alt="" />
                  <!-- 删除 -->
                  <i class="iconfont icon_op-Delete-L" @click="deletLogo"></i>
                </div>
                <ms-upload v-show="!blobLogoUrl && !msForm.tbTjBaseparameterExp.wxLoginLogoPath" ref="msUploadLogo" @success="logoSuccess" @fileUrl="logoFileUrl" accept=".jpg,.JPG,.JPEG,.jpeg,.png,.svg" :multiple="false" :limit="1">
                  <div class="ms-upload-image">
                    <i class="el-icon-upload"></i>
                    点击上传
                  </div>
                </ms-upload>
                <el-tooltip content="logo最佳尺寸32x32px" effect="dark" placement="top-start" :disabled="false">
                  <i class="el-icon-question iconstyle"></i>
                </el-tooltip>
              </div>
              <span class="ms-upload-image-title">登录页logo</span>
            </el-form-item>
          </div>
        </div>
        <!-- 支付配置 -->
        <div class="basic-decorate-index-content">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">支付配置</span>
            </div>
          </div>
          <!-- 内容 -->
          <div class="basic-decorate-index-content-pay-config">
            <el-form-item label-width="146px" label="支付方式：" prop="tbTjWxpayExp.payType" :rules="rules.payType">
              <el-radio-group v-model="msForm.tbTjWxpayExp.payType" style="margin-top:-3px;">
                <el-radio class="ms-radio" :label="2">线下支付</el-radio>
                <el-radio class="ms-radio" :label="1">微信支付</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label-width="146px" label="小程序APPID：" style="width:50%" prop="tbTjWxpayExp.wxAppid" :rules="rules.wxAppid">
              <el-input style="width:100% !important;min-width: 180px;" class="ms-input" v-model="msForm.tbTjWxpayExp.wxAppid" clearable placeholder="请输入" maxlength="32"></el-input>
            </el-form-item>
            <el-form-item label-width="146px" label="微信SECRET：" prop="tbTjWxpayExp.wxSecret" :rules="rules.wxSecret">
              <el-input style="width:50% !important;min-width: 480px;" class="ms-input" v-model="msForm.tbTjWxpayExp.wxSecret" clearable placeholder="请输入" maxlength="64"></el-input>
            </el-form-item>
            <template v-if="msForm.tbTjWxpayExp.payType == 1">
              <el-form-item label-width="146px" label="开启支付模式：" prop="tbTjWxpayExp.wxWay" :rules="rules.wxWay">
                <el-radio-group v-model="msForm.tbTjWxpayExp.wxWay" style="margin-top:-3px;">
                  <el-radio class="ms-radio" :label="2">服务商</el-radio>
                  <el-radio class="ms-radio" :label="1">直连</el-radio>
                </el-radio-group>
              </el-form-item>
              <!-- 直连模式 -->
              <div class="form-flex" v-if="~~msForm.tbTjWxpayExp.wxWay === 1">
                <el-form-item label-width="146px" label="微信APPID：" style="width:50%" prop="tbTjWxpayExp.wxAppid" :rules="rules.wxAppid">
                  <el-input style="width:100% !important;min-width: 180px;" class="ms-input" v-model="msForm.tbTjWxpayExp.wxAppid" clearable placeholder="请输入" maxlength="32"></el-input>
                </el-form-item>
                <el-form-item label-width="100px" label="商户号：" style="width:50%" prop="tbTjWxpayExp.wxMerchant" :rules="rules.wxMerchant">
                  <el-input style="width:100% !important;min-width: 200px;" class="ms-input" v-model="msForm.tbTjWxpayExp.wxMerchant" clearable placeholder="请输入" maxlength="32"></el-input>
                </el-form-item>
              </div>
              <!-- 服务商模式 -->
              <div class="form-flex" v-if="~~msForm.tbTjWxpayExp.wxWay === 2">
                <!-- <el-form-item label-width="146px" label="服务商APPID：" style="width:50%" prop="tbTjWxpayExp.wxAppid" :rules="rules.wxAppid">
                  <el-input style="width:100% !important;min-width: 180px;" class="ms-input" v-model="msForm.tbTjWxpayExp.wxAppid" clearable placeholder="请输入" maxlength="32"></el-input>
                </el-form-item> -->
                <el-form-item label-width="146px" label="服务商号：" style="width:50%" prop="tbTjWxpayExp.wxMerchant" :rules="rules.wxMerchant">
                  <el-input style="width:100% !important;min-width: 200px;" class="ms-input" v-model="msForm.tbTjWxpayExp.wxMerchant" clearable placeholder="请输入" maxlength="32"></el-input>
                </el-form-item>
              </div>
              <div class="form-flex" v-if="~~msForm.tbTjWxpayExp.wxWay === 2">
                <el-form-item label-width="146px" label="商户APPID：" style="width:50%" prop="tbTjWxpayExp.wxChildAppid" :rules="rules.wxChildAppid">
                  <el-input style="width:100% !important;min-width: 180px;" class="ms-input" v-model="msForm.tbTjWxpayExp.wxChildAppid" clearable placeholder="请输入" maxlength="32"></el-input>
                </el-form-item>
                <el-form-item label-width="100px" label="商户号：" style="width:50%" prop="tbTjWxpayExp.wxChildMerchant" :rules="rules.wxChildMerchant">
                  <el-input style="width:100% !important;min-width: 200px;" class="ms-input" v-model="msForm.tbTjWxpayExp.wxChildMerchant" clearable placeholder="请输入" maxlength="32"></el-input>
                </el-form-item>
              </div>
              <!-- 通用 -->

              <el-form-item label-width="146px" label="证书序列号：" prop="tbTjWxpayExp.wxSerialNumber" :rules="rules.wxSerialNumber">
                <el-input style="width:50% !important;min-width: 480px;" class="ms-input" v-model="msForm.tbTjWxpayExp.wxSerialNumber" clearable placeholder="请输入" maxlength="64"></el-input>
              </el-form-item>
              <el-form-item label-width="146px" label="API v3密钥：" prop="tbTjWxpayExp.wxApiv3Key" :rules="rules.wxApiv3Key">
                <el-input style="width:50% !important;min-width: 480px;" class="ms-input" v-model="msForm.tbTjWxpayExp.wxApiv3Key" clearable placeholder="请输入" maxlength="64"></el-input>
              </el-form-item>
              <el-form-item label-width="146px" label="消息加解密Key：" prop="tbTjWxpayExp.encodingAesKey" :rules="rules.encodingAesKey">
                <el-input style="width:50% !important;min-width: 480px;" class="ms-input" v-model="msForm.tbTjWxpayExp.encodingAesKey" clearable placeholder="请输入" maxlength="50"></el-input>
              </el-form-item>
              <el-form-item label-width="146px" label="商户API证书：" prop="tbTjWxpayExp.wxApiCert" :rules="rules.wxApiCert">
                <el-input class="ms-textarea" style="width: 50% !important;min-width: 480px;" v-model="msForm.tbTjWxpayExp.wxApiCert" type="textarea" :autosize="{ minRows: 4 }" clearable></el-input>
              </el-form-item>
            </template>
          </div>
        </div>
        <!-- 体检码配置 -->
        <div class="basic-decorate-index-content">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">体检码配置</span>
            </div>
          </div>
          <div class="basic-decorate-index-content-pay-config">
            <el-form-item label-width="146px" label="logo：">
              <div class="ms-upload-image-view" v-show="msForm.tbTjBaseparameterExp.wxShareLogoPath">
                <img class="ms-upload-image-visible" :src="file + msForm.tbTjBaseparameterExp.wxShareLogoPath" alt="" />
                <div class="wrap">
                  <i class="iconfont icon_op-Delete-L" @click="deletImg"></i>
                </div>
              </div>
              <ms-upload v-show="!msForm.tbTjBaseparameterExp.wxShareLogoPath" ref="uploadRef" @fileUrl="fileUrl" @success="fileSuccess" accept=".png,.jpg,.jpeg" :multiple="true" :limit="1">
                <el-button class="ms-button ms-button-text-icon-28">
                  <i class="iconfont icon_op-Upload-F"></i>
                  <span style="color:rgba(0,0,0)">上传</span>
                </el-button>
              </ms-upload>
            </el-form-item>
            <div style="padding-left:146px;margin-bottom:12px;font-size: 12px;font-weight: 400;line-height: 22px;color: #777f89;">
              支持格式：png、jpg、jpeg；建议尺寸：150px*47px
            </div>
            <el-form-item label-width="146px" label="机构名称：" prop="unitName">
              <el-input class="ms-input" style="width: 230px !important;" v-model="msForm.tbTjBaseparameterExp.wxShareName" clearable maxlength="6"></el-input>
            </el-form-item>
          </div>
        </div>

        <!-- 个性化加项配置 -->
        <div class="basic-decorate-index-content">
          <div class="basic-decorate-index-headline">
            <div class="basic-decorate-index-headline-left">
              <span class="basic-decorate-index-headline-title">个性化加项配置</span>
            </div>
          </div>
          <!-- 内容 -->
          <div class="basic-decorate-index-content-pay-config">
            <el-form-item label-width="146px" label="是否启用：">
              <el-radio-group v-model="msForm.tbTjSpecialConfigExp.ifSupportAddCombi" style="margin-top:-3px;">
                <el-radio class="ms-radio" :label="true">是</el-radio>
                <el-radio class="ms-radio" :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
            <template v-if="msForm.tbTjSpecialConfigExp.ifSupportAddCombi">
              <el-form-item label-width="146px" label="个性化加项基础套餐：" style="width:50%" prop="tbTjSpecialConfigExp.baseCombiRid" :rules="rules.baseCombiRid">
                <el-select style="width:100% !important;min-width: 180px;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.tbTjSpecialConfigExp.baseCombiRid" placeholder="请选择" clearable>
                  <el-option v-for="item in tjBhkschList" :key="item.rid" :label="item.progName" :value="item.rid"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label-width="146px" label="个性化加项问卷：" style="width:50%">
                <el-select style="width:100% !important;min-width: 180px;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.tbTjSpecialConfigExp.queId" placeholder="请选择" clearable>
                  <el-option :label="item.questionnaireName" :value="item.rid" v-for="(item, index) in questionnaireList" :key="index"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label-width="146px" label="微信自选项目组合：" prop="tbTjSpecialConfigExp.bhkitmcombiCodeList" style="width:50%" :rules="rules.bhkitmcombiCodeList">
                <div style="position: relative;display:flex;width:100% !important;min-width: 180px;">
                  <el-tooltip :content="bhkitmcombiCodeStr" placement="top-start" :disabled="!bhkitmcombiCodeStr">
                    <el-input style="flex:1; " class="ms-input" disabled v-model="bhkitmcombiCodeStr" clearable placeholder="请输入" maxlength="32"></el-input>
                  </el-tooltip>
                  <el-select v-show="false" style="width:100% !important;min-width: 180px;" class="ms-select" popper-class="ms-select-popper" v-model="msForm.tbTjSpecialConfigExp.bhkitmcombiCodeList" placeholder="请选择" clearable multiple>
                    <el-option value="1" key="1">1</el-option>
                  </el-select>
                  <el-button style="position: absolute;right:-70px" class="ms-button ms-button-text-icon-28" icon="el-icon-edit" @click="editQustionnaire">编辑</el-button>
                </div>
              </el-form-item>
            </template>
          </div>
        </div>
      </el-form>
    </ms-scrollbar-y>
    <!-- 保存 -->
    <div class="basic-decorate-index-footer">
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="save()">保存</el-button>
    </div>
    <RegisterDialogCombIndex ref="projectPortfolio" :portfolio-list="deptList" @eventStdcombiConfirm="eventStdcombiConfirm"></RegisterDialogCombIndex>
  </div>
</template>

<script>
import Tool from './js/tool.js'
import RegisterDialogCombIndex from '@/views/basic/decorate/components/RegisterDialogCombIndex.vue'
export default {
  name: 'BasicDecorateIndex',
  components: { RegisterDialogCombIndex },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      menuCode: '0fbc340e9de8801e',
      ifSaas: process.env.VUE_APP_OPEN_SAAS,
      msForm: {
        tjBhkschtypeExpList: [],
        tbTjBaseparameterExp: {
          rid: null,
          wxLogoPath: '',
          wxLoginLogoPath: '',
          wxShareName: '',
          wxShareLogoPath: ''
        },
        tbTjWxpayExp: {
          rid: '',
          wxWay: 2,
          wxAppid: '',
          wxMerchant: '',
          wxChildAppid: '',
          wxChildMerchant: '',
          wxSecret: '',
          wxSerialNumber: '',
          wxApiv3Key: '',
          wxApiCert: '',
          encodingAesKey: '',
          payType: '1'
        },
        logoPath: '',
        tbTjSpecialConfigExp: {
          ifSupportAddCombi: false,
          queId: '',
          baseCombiRid: '',
          bhkitmcombiCodeList: []
        }
      },
      rules: {
        bhkitmcombiCodeList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择项目组合')
            },
            trigger: ['change', 'blur']
          }
        ],
        baseCombiRid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择个性化加项基础套餐')
            },
            trigger: ['change', 'blur']
          }
        ],
        bhkschtypePic: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请上传套餐分类图标')
            },
            trigger: ['change', 'blur']
          }
        ],
        bhkschtypeName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入套餐分类名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        wxLogoPath: [
          {
            required: true,
            validator: (rule, value, callback) => {
              const newValue = value ? value : this.blobLoadUrl
              return this.$msValidate.message(rule, newValue, callback, '请上传loading图标')
            },
            trigger: ['change', 'blur']
          }
        ],
        wxLoginLogoPath: [
          {
            required: true,
            validator: (rule, value, callback) => {
              const newValue = value ? value : this.blobLogoUrl
              return this.$msValidate.message(rule, newValue, callback, '请上传登录页logo')
            },
            trigger: ['change', 'blur']
          }
        ],
        wxAppid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, `请输入${this.msForm.tbTjWxpayExp.wxWay === 1 ? '微信APPID' : '服务商APPID'}`)
            },
            trigger: ['change', 'blur']
          }
        ],
        wxMerchant: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, `请输入${this.msForm.tbTjWxpayExp.wxWay === 1 ? '商户号' : '服务商号'}`)
            },
            trigger: ['change', 'blur']
          }
        ],
        wxChildAppid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入商户APPID')
            },
            trigger: ['change', 'blur']
          }
        ],
        wxChildMerchant: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入商户号')
            },
            trigger: ['change', 'blur']
          }
        ],
        wxSecret: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入微信SECRET')
            },
            trigger: ['change', 'blur']
          }
        ],
        wxSerialNumber: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入证书序列号')
            },
            trigger: ['change', 'blur']
          }
        ],
        wxApiv3Key: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入APIV3密钥')
            },
            trigger: ['change', 'blur']
          }
        ],
        encodingAesKey: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入消息加解密Key')
            },
            trigger: ['change', 'blur']
          }
        ],

        wxApiCert: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入商户API证书字符串')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      originalForm: {
        tjBhkschtypeExpList: [],
        tbTjBaseparameterExp: {},
        tbTjWxpayExp: {},
        tbTjSpecialConfigExp: {}
      },
      selectUrlList: Tool.getBasicIconUrl(),
      draggable: false,
      blobLoadUrl: '',
      blobLogoUrl: '',
      oldIndex: null,
      newIndex: null,
      oldVal: null,
      newOld: null,
      deptList: [],
      questionnaireList: [],
      tjBhkschList: [],
      bhkitmcombiCodeStr: '',
      stdcombiSelectList: []
    }
  },
  beforeCreate() {},
  created() {
    // 获取微信小程序配置
    Tool.getWxConfig(this)
    this.getDeptList()
    this.getQuestionnaireList()
    this.getSpecialBhkschList()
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
    },
    'msForm.tbTjWxpayExp.wxWay'() {
      // 清除校验
      this.$nextTick(() => {
        this.$refs['msForm'] && this.$refs['msForm'].clearValidate([`tbTjWxpayExp.wxAppid`, `tbTjWxpayExp.wxMerchant`, `tbTjWxpayExp.wxChildAppid`, `tbTjWxpayExp.wxChildMerchant`])
      })
    },
    stdcombiSelectList: {
      handler(list) {
        if (list.length == 0) {
          this.msForm.tbTjSpecialConfigExp.bhkitmcombiCodeList = []
          this.bhkitmcombiCodeStr = ''
        } else {
          this.msForm.tbTjSpecialConfigExp.bhkitmcombiCodeList = list.map(it => it.bhkitmcombiCode)
          this.bhkitmcombiCodeStr = list.map(it => it.bhkitmcombiName).join('、')
        }
      },
      deep: true
    }
  },
  mounted() {
    // tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    // 添加按钮禁用
    addDisabled() {
      return this.msForm.tjBhkschtypeExpList.length === 8 ? true : false
    }
  },
  methods: {
    getQuestionnaireList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/getTdQuestionnaireNewConfig-1', {}, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type == '00') {
          this.questionnaireList = res.tdQuestionnaireNewExpList || []
        }
      })
    },
    getSpecialBhkschList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getSpecialBhkschList-1', {}, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type == '00') {
          this.tjBhkschList = res.tjBhkschList || []
        }
      })
    },
    editQustionnaire() {
      this.$refs.projectPortfolio.defaultCheckedKeys = this.msForm.tbTjSpecialConfigExp.bhkitmcombiCodeList.length > 0 ? this.msForm.tbTjSpecialConfigExp.bhkitmcombiCodeList : []
      this.$refs.projectPortfolio.combVisible = true
    },
    //获取组合项目列表
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/getBhkitmAndChgitmList-1', {}, true, true, res => {
        this.deptList = this.handleTree(res.bhkitmcombiList)
      })
    },

    // 检查内容确认
    eventStdcombiConfirm(selectData) {
      this.stdcombiSelectList = selectData
    },

    // 构造树形结构
    handleTree(arr) {
      return arr
        .filter(e => e.upBhkitmcombiCode == e.bhkitmcombiCode || !e.upBhkitmcombiCode)
        .map(e => {
          const list = arr
            .filter(e => e.upBhkitmcombiCode !== e.bhkitmcombiCode)
            .filter(item => e.bhkitmcombiCode == item.upBhkitmcombiCode)
            .map(item => {
              item.disabled = false
              return item
            })
          e.children = list
          return e
        })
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

    deletImg() {
      this.msForm.tbTjBaseparameterExp.wxShareLogoPath = ''
    },
    // 添加套餐分类
    add() {
      this.msForm.tjBhkschtypeExpList.push({
        bhkschtypeName: '',
        bhkschtypePic: '',
        num: this.msForm.tjBhkschtypeExpList.length
      })
    },
    // 删除套餐分类
    deleteBhk(rid, index) {
      if (!rid) return this.msForm.tjBhkschtypeExpList.splice(index, 1)
      if (this.routerLoading) return
      // 弹框提示确认
      Tool.bouncedPromptInfo(this, 1, rid)
    },
    // 拖拽套餐分类排序
    dragstart(val) {
      // 保存旧的节点和当前正在操作的节点
      this.oldVal = val
    },
    dragend(val) {
      if (this.oldVal.bhkschtypeName != this.newOld.bhkschtypeName) {
        this.oldIndex = this.msForm.tjBhkschtypeExpList.findIndex(e => e.bhkschtypeName === this.oldVal.bhkschtypeName)
        // 元素互换位置
        this.msForm.tjBhkschtypeExpList[this.newIndex] = this.msForm.tjBhkschtypeExpList.splice(this.oldIndex, 1, this.msForm.tjBhkschtypeExpList[this.newIndex])[0]
        // 重置正在操作的节点
        this.newIndex = -1
        this.draggable = false
        // 提交
        Tool.commonlyPackageSave(this)
      }
    },
    // 记录移动过程中信息
    dragenter(val) {
      // 即保存要将当前移动的节点放到那个位置
      this.newOld = val
      this.newIndex = this.msForm.tjBhkschtypeExpList.findIndex(e => e.bhkschtypeName === this.newOld.bhkschtypeName)
    },
    // 选择套餐分类图标
    selectChange(item, index) {
      this.msForm.tjBhkschtypeExpList[index].bhkschtypePic = item.base64Url
      this.$refs[`popoverRef${index}`][0].doClose()
    },
    loadFileUrl(windowUrl) {
      this.blobLoadUrl = windowUrl
    },
    loadSuccess(filePathList) {
      this.msForm.tbTjBaseparameterExp.wxLogoPath = filePathList.length ? filePathList[0].filePath : ''
      if (this.blobLogoUrl && !this.msForm.tbTjBaseparameterExp.wxLoginLogoPath) return
      Tool.submitConfigInfo(this)
    },
    logoFileUrl(windowUrl) {
      this.blobLogoUrl = windowUrl
    },
    logoSuccess(filePathList) {
      this.msForm.tbTjBaseparameterExp.wxLoginLogoPath = filePathList.length ? filePathList[0].filePath : ''
      if (this.blobLoadUrl && !this.msForm.tbTjBaseparameterExp.wxLogoPath) return
      Tool.submitConfigInfo(this)
    },
    // 删除
    deletLoad() {
      this.$refs.msUpload.deleteIndex(0)
      this.msForm.tbTjBaseparameterExp.wxLogoPath = ''
      this.blobLoadUrl = ''
    },
    // 删除
    deletLogo() {
      this.$refs.msUploadLogo.deleteIndex(0)
      this.blobLogoUrl = ''
      this.msForm.tbTjBaseparameterExp.wxLoginLogoPath = ''
    },
    // 保存
    save() {
      if (this.routerLoading) return
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          if (!this.msForm.tjBhkschtypeExpList.length) return this.$msSystem.message(`套餐分类不能为空`, 'error')
          // 先上传图片
          if (this.blobLoadUrl || this.blobLogoUrl) return Tool.getFileUploadUid(this)
          // 提交
          Tool.submitConfigInfo(this)
        } else {
          return false
        }
      })
    },
    // 打开体检套餐维护模块
    openPackage() {
      this.$msSystem.windowTop()['menuOpen']('146cfb612832aee7')
    },
    // 退出
    eventExit() {
      // 弹框提示 保存当前结论模板信息
      if (!Tool.compareParameterConfig(this)) {
        Tool.bouncedPromptInfo(this, 2)
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {}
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
    &-pay-config {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      padding: 30px 0;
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
      width: calc(50% + 73px);
      min-width: 626px;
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
    &-title {
      margin-right: 12px;
      font-family: 'PingFang SC', 'PingFang SC-Bold';
      font-size: 16px;
      font-weight: 700;
      line-height: 16px;
      color: #1f2d3d;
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
</style>
<style lang="less"></style>
