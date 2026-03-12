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
import Tool from './js/tool'
export default {
  name: 'RegisterPeIndex',
  props: {
    appointment: {
      type: Number,
      default: 1
    },
    peTypeStoreName: {
      type: String,
      default: ''
    }
  },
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
      peTypeWidth: 600
    }
  },
  watch: {
    ifDisabled(newValue) {
      if (!newValue) return
      // 判断是否取消转岗选择
      this.ifTransfer = false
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
      let peTypeName = '',
        transferName = false
      if (this.appointment === 1) {
        // 登记管理
        peTypeName = 'REGISTRATION_PE_TYPE'
        transferName = 'REGISTRATION_IF_TRANSFER'
      } else if (this.appointment === 2) {
        // 预约管理
        peTypeName = 'RESERVATION_PE_TYPE'
        transferName = 'RESERVATION_IF_TRANSFER'
      }
      // vuex 体检类型赋值
      this.$store.commit(peTypeName, this.peSeleckedList)
      // vuex 转岗赋值
      this.$store.commit(transferName, this.ifTransfer)
      // 通知父组件
      this.$emit('eventPeTypeList', {
        peType: this.peSeleckedList,
        ifTransfer: this.ifTransfer
      })
    },
    //点击选择体检类型
    clickEvent(type) {
      // 转岗按钮禁用
      if (type === '7' && this.ifDisabled) return
      const arr = type === '7' ? this.peSeleckedList : Tool.setPeTypeList(type, this.peSeleckedList)
      this.peSeleckedList = [...arr]
      if (type === '7') {
        this.ifTransfer = !this.ifTransfer
      }
      this.peTypeListChange()
    },

    // 父组件调用，赋值
    setWidth(width) {
      this.peTypeWidth = width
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
