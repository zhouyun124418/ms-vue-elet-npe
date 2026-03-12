<template>
  <!-- 体检类型和转岗 -->
  <div class="register-pe-index" :style="registerPeWidth">
    <!-- 左侧按钮 -->
    <div class="register-pe-index-btn register-pe-index-left" :class="{ 'is-disabled': scrollLeftWidth === 0 }" v-show="leftRightShow" @click="scrollLeft()">
      <i class="el-icon-arrow-left"></i>
    </div>
    <div class="register-pe-index-wrap">
      <div class="register-pe-index-wrap-scroll">
        <!-- 体检类型 -->
        <el-checkbox-group v-model="peSeleckedList" class="ms-el-checkbox-group">
          <el-checkbox class="ms-checkbox" v-for="item in peTypeList" :key="item.key" :label="item.key" border @click.native.prevent="clickEvent(item.key)">{{ item.value }}</el-checkbox>
        </el-checkbox-group>
        <el-divider class="register-pe-index-divider" direction="vertical" v-if="visible"></el-divider>
        <!-- 转岗 -->
        <el-checkbox class="ms-checkbox ms-checkbox-muddleheaded" v-if="visible" v-model="ifTransfer" border :disabled="ifDisabled" @click.native.prevent="clickEvent('7')">转岗</el-checkbox>
      </div>
    </div>
    <!-- 右侧按钮 -->
    <div class="register-pe-index-btn register-pe-index-right" :class="{ 'is-disabled': horizontalScrollWidth - (scrollLeftWidth + horizontalWidth) < 1 }" v-show="leftRightShow" @click="scrollRight()">
      <i class="el-icon-arrow-right"></i>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common.js'
import Tool from './js/tool'
export default {
  name: 'RegisterPeIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      peTypeList: [],
      DefaultpeSeleckedList: [],
      peType: null,
      visible: false,
      peSeleckedList: [],
      ifTransfer: false,
      replaceIfExve: false,
      replaceIfCollection: false,
      beReplacedIfSett: false,
      beReplacedIfChgdhx: false,
      beReplacedIfExve: false,
      beReplacedIfCollection: false,
      exceptDuplicateList: [],
      horizontalWidth: 0,
      horizontalScrollWidth: 0,
      scrollLeftWidth: 0,
      peTypeWidth: 0
    }
  },
  watch: {
    ifDisabled(newValue) {
      if (!newValue) return
      // 判断是否取消转岗选择
      this.ifTransfer = false
    },
    replaceList: {
      handler(v) {
        Tool.handlerReplaceList(this)
      },
      deep: true,
      immediate: true
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    registerPeWidth() {
      return `max-width: ${this.peTypeWidth}px`
    },
    // 左右滑动按钮显示
    leftRightShow() {
      return this.horizontalScrollWidth > this.horizontalWidth
    },
    // 判断转岗按钮是否禁用
    ifDisabled() {
      const flag = this.peSeleckedList && this.peSeleckedList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 ? true : false
      return flag
    },
    // 获取vuex中预约、复检、今日登记
    differenceType() {
      return this.$store.state.Register.registerDiff
    },
    // 获取vuex中微信扫码登记套餐
    wxScancodeBhksch() {
      return this.$store.state.Register.registerWxScanCodeBhksch
    },
    // vuex中获取替换项目组合
    replaceList() {
      return this.$store.state.Register.registerBhkitmcombi.replaceList
    },
    // vuex中获取所有项目组合
    duplicateList() {
      return this.$store.state.Register.registerBhkitmcombi.duplicateList
    },
    // 获取vuex中的套餐
    registerBhkschList() {
      return this.$store.state.Register.registerBhkschList
    },
    // 获取vuex中是否已结算
    registerIfSett() {
      return this.$store.state.Register.registerConditions.registerIfSett
    },
    // 获取vuex中是否合成通知单
    registerIfChgdhx() {
      return this.$store.state.Register.registerConditions.registerIfChgdhx
    },
    // 获取vuex中是否单科录入
    registerIfExve() {
      return this.$store.state.Register.registerConditions.registerIfExve
    },
    // 获取vuex中是否是否前置完成
    registerIfCollection() {
      return this.$store.state.Register.registerConditions.registerIfCollection
    },
    // 获取vuex中是否已主检
    registerIfDgn() {
      return this.$store.state.Register.registerIfDgn
    },
    // 获取vuex中的在岗状态
    registerWorkState() {
      return this.$store.state.Register.registerUserInfo.workState
    }
  },
  created() {},
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName('register-pe-index-wrap')[0], offsetWidth => (this.horizontalWidth = offsetWidth))
    this.$msBases.listenDocumentWH(document.getElementsByClassName('register-pe-index-wrap-scroll')[0], offsetWidth => (this.horizontalScrollWidth = offsetWidth))
    const horizontalContent = document.getElementsByClassName('register-pe-index-wrap')[0]
    this.scrollLeftWidth = horizontalContent.scrollLeft
    // 体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
      // 判断转岗按钮是否显示
      Tool.transferVisibel(this)
      // 默认勾选体检类型
      Tool.DefaultPeTypeList(this)
    })
  },

  methods: {
    // 左侧按钮
    scrollLeft() {
      Tool.scrollLeftClick(this)
    },
    // 右侧按钮
    scrollRight() {
      Tool.scrollRightClick(this)
    },
    // 通知父组件，获取已勾选的体检类型和转岗
    peTypeListChange() {
      if (this.peSeleckedList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1) {
        this.ifTransfer = false
      }
      // vuex 体检类型赋值
      this.$store.commit('REGISTER_PE_TYPE_LIST', this.peSeleckedList)
      // vuex 转岗赋值
      this.$store.commit('REGISTER_IF_TRANSFER', this.ifTransfer)
    },

    // 职业/放射体检类型禁止勾选
    checkPeType(type) {
      let message = ''
      if (this.registerIfSett) {
        message = '项目组合已经结算'
      } else if (this.registerIfChgdhx) {
        message = '项目组合已经合成通知单'
      } else if (this.registerIfExve) {
        message = '项目组合已经前置完成'
      } else if (this.registerIfCollection) {
        message = '项目组合已经录入结果'
      }
      if (!message) return
      const typeValue = type === CodeEnum.PE_PROFESSIONAL.key ? '职业' : '放射'
      this.$msSystem.message(`${message}，不能选择${typeValue}体检类型。`, 'error')
    },

    // 体检类型禁止修改(替换项目组合)
    replaceDisabledPeType(type) {
      let flag = false
      // 判断对应的体检类型有无套餐
      const index = this.peSeleckedList.indexOf(type)
      const index1 = this.registerBhkschList.findIndex(e => ~~e.peType === ~~type)
      if (index !== -1 && index1 === -1) return flag
      // 任一替换项目组合所属体检流程已录入（是否前置）完成
      if (this.replaceIfExve || this.replaceIfCollection) {
        let message = ''
        if (this.replaceIfCollection) {
          message = '存在替换项目组合已前置完成，不能取消勾选'
        } else if (this.replaceIfExve) {
          message = '存在替换项目组合已录入，不能取消勾选'
        }
        this.$msSystem.message(`${message}`, 'error')
        flag = true
      }
      return flag
    },
    // 体检类型禁止修改(对应体检类型的任一非替换项目组合)
    noReplaceDisabledPeType(type) {
      Tool.handlerExceptDuplicateList(this, type)
      let flag = false
      // 任一非替换项目组合所属体检流程已结算、已合成通知单、已录入（是否前置）完成
      if (this.beReplacedIfSett || this.beReplacedIfChgdhx || this.beReplacedIfExve || this.beReplacedIfCollection) {
        let message = ''
        if (this.beReplacedIfSett) {
          message = '体检类型关联的项目组合已经结算，不能取消'
        } else if (this.beReplacedIfChgdhx) {
          message = '体检类型关联的项目组合已经合成通知单，不能取消'
        } else if (this.beReplacedIfCollection) {
          message = '体检类型关联的项目组合已经前置完成，不能取消'
        } else if (this.beReplacedIfExve) {
          message = '体检类型关联的项目组合已经录入结果，不能取消。'
        }
        this.$msSystem.message(`${message}`, 'error')
        flag = true
      }
      return flag
    },
    //点击选择体检类型
    clickEvent(type) {
      // 复检 禁止修改体检类型
      if (this.differenceType === 2 || this.differenceType === 3) return this.$msSystem.message(this.differenceType === 2 ? '复检' : '延期' + '不能修改体检类型', 'error')
      // 转岗按钮禁用
      if (type === '7' && this.ifDisabled) return
      this.peType = type
      // 可选择的体检类型
      const newPeSeleckedList = this.peType === '7' ? this.peSeleckedList : Tool.setPeTypeList(this.peType, this.peSeleckedList)
      // 互斥或取消勾选的体检类型
      const mutexPeTypeList = this.peSeleckedList.filter(item => newPeSeleckedList.indexOf(item) === -1)
      // 不存在互斥或者取消勾选体检类型、转岗按钮勾选
      if ((!mutexPeTypeList || !mutexPeTypeList.length) && type !== '7') {
        // 判断套餐中有无职业/放射套餐
        let flag = false
        this.registerBhkschList.map(e => {
          if (e.peType === CodeEnum.PE_PROFESSIONAL.key || e.peType === CodeEnum.PE_RADIATION.key) {
            flag = true
          }
        })
        // 禁止勾选（职业或放射存在套餐且已结算、已合成通知单、已录入、前置完成）、已主检
        if (flag && (this.registerIfSett || this.registerIfChgdhx || this.registerIfExve || this.registerIfCollection) && (type === CodeEnum.PE_PROFESSIONAL.key || type === CodeEnum.PE_RADIATION.key)) return this.checkPeType(type)
        const typeValue = type === CodeEnum.PE_PROFESSIONAL.key ? '职业' : '放射'
        // 禁止勾选 职业或放射 在岗状态非通用的 且已结算、已合成通知单、已录入、前置完成(非转岗)
        if (type !== '7' && (type === CodeEnum.PE_PROFESSIONAL.key || type === CodeEnum.PE_RADIATION.key) && this.registerWorkState && !CommonJs.CommonWorkStateList().includes(this.registerWorkState) && (this.registerIfSett || this.registerIfChgdhx || this.registerIfExve || this.registerIfCollection)) return this.$msSystem.message(`在岗状态不适用，不能选择${typeValue}体检类型。`, 'error')
        // 禁止勾选（已主检）
        if (this.registerIfDgn) return this.$msSystem.message(`已主检，不能选择${typeValue}体检类型。`, 'error')
        // 同时存在职业+放射 判断是否有要清除的套餐
        if (flag && !this.registerIfSett && !this.registerIfChgdhx && !this.registerIfExve && !this.registerIfCollection && (type === CodeEnum.PE_PROFESSIONAL.key || type === CodeEnum.PE_RADIATION.key))
          return this.$emit('eventPeTypeList', {
            peType: type,
            mutexPeTypeList: [],
            ifTransfer: this.ifTransfer
          })
        // 勾选
        this.peTypeChecked()
        return
      }
      // 禁止取消(替换项目组合中存在已录入、前置完成)
      if (this.replaceDisabledPeType(type)) return
      // 禁止取消(对应体检类型中任一项目组合中存在已结算、已合成通知单、已录入、前置完成)
      if (this.noReplaceDisabledPeType(type)) return
      // 通知父组件有存在互斥的体检类型或取消勾选的体检类型
      this.$emit('eventPeTypeList', {
        peType: type,
        mutexPeTypeList: mutexPeTypeList,
        ifTransfer: this.ifTransfer
      })
    },

    // 体检类型选择赋值
    peTypeChecked() {
      const arr = this.peType === '7' ? this.peSeleckedList : Tool.setPeTypeList(this.peType, this.peSeleckedList)
      this.peSeleckedList = [...arr]
      if (this.peType === '7') {
        this.ifTransfer = !this.ifTransfer
      }
      this.peTypeListChange()
    },

    // 父组件调用，是否展示弹框 flag:true/false
    setMessageInfo(flag, peType) {
      // 体检类型勾选赋值
      if (!flag) return this.peTypeChecked()
      // 如果能够取消勾选，存在替换项目组合，撤销所有替换情况：弹框确认提示存在替换项目组合，将会撤销替换情况，确定就是撤销掉，并且清除相关体检类型的数据，取消就是保留不变
      let message = '',
        ifPeType = false
      if (this.replaceList && this.replaceList.length) {
        const index = this.replaceList.map(item => item.workInfoList).findIndex(item => peType === item.peType)
        if (index !== -1) {
          ifPeType = true
        }
      }
      if (ifPeType) {
        message = '套餐存在替换项目组合，将会撤销替换情况！'
      } else {
        const msg = ~~peType === 7 ? '转岗' : '体检类型'
        //  ~~peType === CodeEnum.PE_PUBLIC.key || this.peSeleckedList.indexOf(CodeEnum.PE_PUBLIC.key) !== -1 ? '切换' :
        const typeMessage = (~~peType === 7 && !this.ifTransfer) || (~~peType === CodeEnum.PE_PROFESSIONAL.key && this.peSeleckedList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1) || (~~peType === CodeEnum.PE_RADIATION.key && this.peSeleckedList.indexOf(CodeEnum.PE_RADIATION.key) === -1) ? '勾选' : '取消'
        message = `请确认是否${typeMessage + msg}，${typeMessage}将清空当前数据！`
      }
      // 显示弹框提示
      this.$msSystem
        .windowTop()
        .vm.$msgbox({
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          title: '信息提示',
          message: `${message}`,
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          // 弹框确认体检类型勾选赋值
          this.peTypeChecked()
          this.$emit('eventClearRelatedTypeInfo')
        })
        .catch(() => {})
    },

    // 父组件调用，赋值
    setWidth(width) {
      this.peTypeWidth = width
    },

    // 父组件调用, 给peTypeList,ifTransfer赋值
    setPeTypeList(peTypeList, ifTransfer) {
      this.peSeleckedList = peTypeList
      this.ifTransfer = ifTransfer
    },

    // 父组件调用, 给peSeleckedList赋默认值
    setDefaultPeTypeList() {
      Tool.setDefaultPeTypeList(this)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.register-pe-index {
  position: relative;
  display: flex;
  align-items: center;
  &-btn {
    width: 12px;
    height: 32px;
    margin: 1px;
    font-size: 12px;
    line-height: 32px;
    text-align: center;
    background: #fff;
    box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.02), 0 -1px 1px 0 rgba(0, 0, 0, 0.02), -1px 0 1px 0 rgba(0, 0, 0, 0.02), 1px 0 4px 0 rgba(0, 0, 0, 0.1);
    &:hover,
    &:hover {
      color: rgba(94, 143, 240, 1) !important;
      cursor: pointer !important;
      background: rgba(247, 250, 255, 1);
      box-shadow: -1px 0 4px 0 rgba(0, 0, 0, 0.1);
    }
    &.is-disabled {
      color: rgba(189, 189, 189, 1) !important;
      cursor: not-allowed !important;
      background: #fff;
      box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.02), 0 -1px 1px 0 rgba(0, 0, 0, 0.02), -1px 0 1px 0 rgba(0, 0, 0, 0.02), 1px 0 4px 0 rgba(0, 0, 0, 0.1);
    }
  }
  &-left {
    border-radius: 3px 0 0 3px !important;
  }
  &-right {
    border-radius: 0 3px 3px 0 !important;
  }
  &-wrap {
    overflow-x: auto !important;
    overflow-y: hidden !important;
    white-space: nowrap !important;
    &::-webkit-scrollbar {
      display: none;
    }
    &-scroll {
      box-sizing: border-box;
      display: inline-block;
      padding: 0 10px;
      word-break: break-all;
      white-space: nowrap;
      .ms-el-checkbox-group {
        display: inline-block;
      }
    }
  }
  /deep/.ms-checkbox.ms-checkbox-muddleheaded .el-checkbox__input > .el-checkbox__inner {
    border-color: #2683eb !important;
    box-shadow: 0 1px 1px 0 rgba(48, 140, 243, 0.3) !important;
  }
  /deep/.ms-checkbox.ms-checkbox-muddleheaded .el-checkbox__input.is-checked > .el-checkbox__inner {
    background: #2683eb !important;
  }
  /deep/.ms-checkbox.ms-checkbox-muddleheaded.is-disabled .el-checkbox__input > .el-checkbox__inner {
    border-color: #dcdfe0 !important;
  }
  &-divider.el-divider--vertical {
    width: 2px !important;
    height: 18px !important;
    margin: 0 12px !important;
    background: #c6cfde !important;
  }
}
</style>

<style lang="less"></style>
