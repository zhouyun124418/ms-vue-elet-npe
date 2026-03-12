<template>
  <!-- 主标题 -->
  <div class="action-index">
    <!-- 左侧工具栏 -->
    <div class="scroll-btn scroll-left" :class="{ 'is-disabled': scrollLeftWidth === 0 }" v-show="leftRightShow" @click="scrollLeft()">
      <i class="el-icon-arrow-left"></i>
    </div>
    <div class="action-index-left" :style="actionLeftWidth">
      <el-button-group class="btn-group" style="display:flex;align-items: flex-start;">
        <div class="btn-left" style="display:flex;">
          <slot></slot>
        </div>
        <template v-for="(btn, index) in showbtnList">
          <div v-if="btn.name == 'jx'" :key="btn.name + index" style="height:52px;">
            <img :src="btn.ico" style="padding:8px 6px;" />
          </div>
          <div v-else-if="btn.list && $msValidate.checkbtns(btn.btncode)" :key="btn.name + index">
            <dropdown-index :disabled="btn.disabled" :dropdown="[btn]" v-on="$listeners"></dropdown-index>
          </div>
          <el-button v-else-if="$msValidate.checkbtns(btn.btncode)" :key="btn.name" class="buttonlist" :class="{ backgroundcolor: btn.istwinkle && !btn.disabled && isshowbgcolor, backgroundcolor1: btn.istwinkle && !btn.disabled && !isshowbgcolor }" :disabled="btn.disabled" @click="btnclick(btn.name)">
            <div class="buttonitem">
              <el-carousel v-if="btn.istwinkle && !btn.disabled" height="26px" indicator-position="none" :interval="500" arrow="never" @change="changecolor">
                <el-carousel-item>
                  <img :src="btn.ico" style="height:26px;" />
                </el-carousel-item>
                <el-carousel-item>
                  <img :src="btn.switch" style="height:26px;" />
                </el-carousel-item>
                <el-carousel-item>
                  <img :src="btn.ico" style="height:26px;" />
                </el-carousel-item>
                <el-carousel-item>
                  <img :src="btn.switch" style="height:26px;" />
                </el-carousel-item>
              </el-carousel>
              <img v-else :src="btn.ico" style="height:26px;" />
              <span style="height:12px;margin-top:4px;font-size:12px;line-height:12px;color:rgba(0, 0, 0, 1);">
                {{ btn.chineseaname }}
              </span>
            </div>
          </el-button>
        </template>
        <div style="display:flex;">
          <slot name="btn-right"></slot>
        </div>
      </el-button-group>
    </div>
    <!-- 右侧按钮 -->
    <div class="scroll-btn scroll-right" :class="{ 'is-disabled': btngroup <= scrollLeftWidth + actionWidth - actionRigth - 46 }" v-show="leftRightShow" @click="scrollRight()">
      <i class="el-icon-arrow-right"></i>
    </div>
    <!-- 右侧信息展示 -->
    <div class="action-index-right">
      <!-- 消息提醒 下拉框-->
      <el-popover popper-class="action-index-popper" placement="bottom-end" width="344" trigger="click" v-model="visible" v-show="layoutList.indexOf(0) != -1 && messageList.length" :popper-options="boundaries">
        <div class="action-index-right-popover">
          <i class="el-icon-close" @click="visible = false"></i>
          <div class="action-index-right-popover-list" v-for="(item, index) in messageList" :key="index">
            <div class="action-index-right-popover-list-header">
              <span>提醒信息</span>
            </div>
            <div class="action-index-right-popover-list-content">{{ item }}</div>
            <el-divider v-if="messageList.length > ++index" />
          </div>
        </div>
        <!-- 消息提醒按钮+数字  @click.native="reviewMessage"-->
        <el-badge class="action-index-right-badge" :value="messageList.length" slot="reference" :hidden="!messageList.length">
          <el-button class="ms-button ms-button-big-icon-28 action-index-right-btn">
            <i class="iconfont icon_op-Remind-L"></i>
          </el-button>
        </el-badge>
      </el-popover>
      <!-- 重新设置打印机弹窗 -->
      <div v-for="obj in reportTypeArr" :key="obj.reportType">
        <Chooseprinter :ref="'chooseprinter' + obj.reportType" @checkedprinter="checkedprinter" :title="obj.title" />
      </div>
      <slot name="right-left"></slot>
      <!-- 消息提醒按钮 -->
      <el-tooltip class="item" content="消息提醒" placement="bottom-end">
        <el-button v-if="layoutList.indexOf(0) != -1 && !messageList.length" class="ms-button ms-button-big-icon-28 action-index-right-btn">
          <i class="iconfont icon_op-Remind-L"></i>
        </el-button>
      </el-tooltip>
      <!-- 按钮组合方式 -->
      <el-button-group class="ms-el-button-group">
        <!-- 清除信息按钮 -->
        <el-tooltip class="item" content="刷新" placement="bottom-end">
          <el-button class="ms-button ms-button-big-icon-28" :class="{ 'action-index-right-btn-radius': layoutList.indexOf(0) != -1 && !messageList.length }" @click="clear" v-if="layoutList.indexOf(1) != -1">
            <i class="iconfont icon_op-Deireadh-F"></i>
          </el-button>
        </el-tooltip>
        <!-- 重新设置打印机 -->
        <el-tooltip class="item" content="打印机设置" placement="bottom-end">
          <el-button v-if="layoutList.indexOf(3) != -1" class="ms-button ms-button-big-icon-28" @click="resetPrinter">
            <i class="iconfont icon_op-Column-F"></i>
          </el-button>
        </el-tooltip>
        <!-- 仪器选择 -->
        <el-tooltip class="item" content="仪器选择" placement="bottom-end">
          <el-button v-if="layoutList.indexOf(4) != -1" class="ms-button ms-button-big-icon-28" @click="setInstrument">
            <i class="iconfont icon_shezhi"></i>
          </el-button>
        </el-tooltip>
        <!-- 退出当前模块按钮 -->
        <el-tooltip class="item" content="退出" placement="bottom-end">
          <el-button class="ms-button ms-button-big-icon-28 action-index-right-btn" :class="{ 'action-index-right-radius': layoutList.length < 2 }" @click="exit" v-if="layoutList.indexOf(2) != -1">
            <i class="iconfont icon_op-Exit-F"></i>
          </el-button>
        </el-tooltip>
        <slot name="right"></slot>
      </el-button-group>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import layoutActionObjList from './Index.js'
import Chooseprinter from '../frprint/chooseprinter.vue'

export default {
  name: 'ActionIndex',
  components: { Chooseprinter },
  props: {
    // 工具栏按钮
    layoutActionList: {
      type: Array,
      default: () => []
    },
    // 右侧按钮控制显示 默认全显[0,1,2]
    layoutList: {
      type: Array,
      default: () => [2, 3]
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      visible: false,
      messageList: [],
      timer: null,
      layoutActionObjList: layoutActionObjList,
      title: '',
      reportTypeList: [],
      actionWidth: 0,
      actionRigth: 0,
      btngroup: 0,
      isshowbgcolor: true,
      scrollLeftWidth: 0,
      horizontalScrollWidth: 0,
      boundaries: null
    }
  },
  watch: {
    visible() {
      this.messageShowTimer()
    },
    reportTypeArr: {
      handler(newVal) {
        newVal.forEach(obj => {
          this.$nextTick(() => {
            const str = 'chooseprinter' + obj.reportType
            //显示选择打印机弹窗
            this.$refs[str][0].showprinter(obj)
          })
        })
      }
    }
  },
  created() {},
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    // 操作栏按钮宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('action-index')[0], offsetWidth => {
      this.actionWidth = offsetWidth
      if (this.btngroup <= this.actionWidth - this.actionRigth - 30) {
        this.scrollLeftWidth = 0
      }
    })
    // 右侧宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('action-index-right')[0], offsetWidth => (this.actionRigth = offsetWidth))
    // 左侧宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('btn-group')[0], offsetWidth => (this.btngroup = offsetWidth))
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    // 左侧宽度展示
    actionLeftWidth() {
      return `width: ${this.actionWidth - this.actionRigth - 30}px`
    },
    // 处理要展示的按钮
    showbtnList() {
      const showbtnList = []
      this.layoutActionList.forEach(item => {
        if (item.list || item.chineseaname) {
          showbtnList.push(item)
        } else {
          this.layoutActionObjList.forEach(obj => {
            if (item.name == obj.name) {
              obj.disabled = item.disabled
              obj.istwinkle = item.istwinkle
              obj.btncode = item.btncode
              showbtnList.push(obj)
            }
          })
        }
      })
      return showbtnList
    },
    reportTypeArr() {
      const arr = []
      this.reportTypeList.forEach(item => {
        arr.push({ reportType: item, title: CodeEnum[item] && CodeEnum[item].value })
      })
      return arr
    },
    // 左右滑动按钮显示
    leftRightShow() {
      return this.btngroup > this.actionWidth - this.actionRigth
    }
  },
  methods: {
    scrollLeft() {
      const leftwidth = this.actionWidth - this.actionRigth - 65
      const horizontalContent = document.getElementsByClassName('action-index-left')[0]
      this.scrollLeftWidth = horizontalContent.scrollLeft
      if (this.scrollLeftWidth === 0) return
      if (this.scrollLeftWidth - leftwidth < 0) return (horizontalContent.scrollLeft = 0), (this.scrollLeftWidth = 0)
      horizontalContent.scrollLeft = this.scrollLeftWidth - leftwidth
      this.scrollLeftWidth = horizontalContent.scrollLeft
    },
    scrollRight() {
      const leftwidth = this.actionWidth - this.actionRigth - 65
      const horizontalContent = document.getElementsByClassName('action-index-left')[0]
      this.scrollLeftWidth = horizontalContent.scrollLeft
      this.$nextTick(() => {
        // if (this.scrollLeftWidth + leftwidth === this.btngroup) return
        if (this.scrollLeftWidth + leftwidth >= this.btngroup) return (horizontalContent.scrollLeft = this.btngroup - leftwidth)
        horizontalContent.scrollLeft = this.scrollLeftWidth + leftwidth
        this.scrollLeftWidth = horizontalContent.scrollLeft
      })
    },
    // 清空定时器
    clearTimer() {
      if (!this.timer) return
      clearTimeout(this.timer)
      this.timer = null
    },
    // 重新设置打印机
    resetPrinter() {
      this.$emit('resetPrinter')
    },
    // 仪器选择
    setInstrument() {
      this.$emit('setInstrument')
    },
    //需要重新设置打印机的编号
    setreportTypeList(list) {
      this.reportTypeList = list
    },
    // 打印机确认回调
    async checkedprinter(obj) {
      const { reportType, deviceName, model, type } = obj
      await this.$msJsStore.addJsStore([{ key: reportType, value: JSON.stringify({ deviceName, model, type }) }])
    },
    // 消息提醒下拉框维持５秒后，自动关闭
    messageShowTimer() {
      if (!this.visible) return
      this.clearTimer()
      this.timer = setTimeout(() => {
        this.visible = false
      }, 15000)
    },
    // 清除页面信息
    clear() {
      this.$emit('eventClear')
    },
    // 退出当前模块
    exit() {
      this.$emit('eventExit')
    },
    // 父组件调用，给messageList赋值
    setMessageList(messageList, flag) {
      if (!flag) {
        this.messageList = messageList || []
      } else {
        const index = this.messageList.findIndex(e => e.indexOf('健康证还在有效内') !== -1)
        const idx = this.messageList.findIndex(e => e.indexOf('当前人员年龄超过65周岁') !== -1)
        if (!messageList.length && index !== -1) {
          this.messageList.splice(index, 1)
        } else if (messageList.length && index !== -1) {
          this.messageList.splice(index, 1, ...messageList)
        } else if (!messageList.length && idx !== -1) {
          this.messageList.splice(idx, 1)
        } else if (messageList.length && idx !== -1) {
          this.messageList.splice(idx, 1, ...messageList)
        } else {
          this.messageList = [...this.messageList, ...messageList]
        }
      }
      if (!this.messageList.length) return (this.visible = false)
      this.visible = true
    },
    //点击触发事件
    btnclick(clickname) {
      this.$emit(clickname)
    },
    changecolor(e) {
      if (e == 0 || e == 2) {
        this.isshowbgcolor = true
      }
      if (e == 1 || e == 3) {
        this.isshowbgcolor = false
      }
    }
  },
  beforeDestroy() {
    this.clearTimer()
  }
}
</script>

<style lang="less" scoped>
.action-index {
  position: relative;
  z-index: 500;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 54px !important;
  padding: 0 12px 0 6px;
  background: linear-gradient(180deg, rgba(242, 247, 249, 1) 0%, rgba(228, 233, 242, 1) 100%) !important;
  box-shadow: inset 0 -1px 0 rgba(189, 201, 217, 1), 0 1px 2px rgba(0, 0, 0, 0.1);
  mix-blend-mode: normal;
  .scroll-btn {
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
      background: #fff !important;
      box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.02), 0 -1px 1px 0 rgba(0, 0, 0, 0.02), -1px 0 1px 0 rgba(0, 0, 0, 0.02), 1px 0 4px 0 rgba(0, 0, 0, 0.1);
    }
  }
  .scroll-left {
    border-radius: 3px 0 0 3px !important;
  }
  .scroll-right {
    margin-right: 10px;
    border-radius: 0 3px 3px 0 !important;
  }
  &-left {
    display: flex;
    align-items: center;
    height: 100%;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    white-space: nowrap !important;
    &::-webkit-scrollbar {
      display: none;
    }
    // .btn-group {
    //   white-space: nowrap;
    //   word-break: break-all;
    //   display: inline-block;
    //   padding: 0 10px;
    //   box-sizing: border-box;
    //   .ms-el-checkbox-group {
    //     display: inline-block;
    //   }
    // }
    .buttonlist {
      height: 52px;
      padding: 0 12px !important;
      margin-left: 0 !important;
      .buttonitem {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        background: none;
        .el-carousel__item img {
          margin: 0;
          opacity: 1;
        }
        /deep/.el-carousel--horizontal {
          width: 100% !important;
        }
        /deep/.el-carousel__item.is-animating {
          transition: opacity 0.2s ease-in-out !important;
        }
      }
    }
    .backgroundcolor {
      background: linear-gradient(180deg, rgba(242, 247, 249, 1) 0%, rgba(228, 233, 242, 1) 100%) !important;
    }
    .backgroundcolor1 {
      background: linear-gradient(135deg, rgba(252, 245, 242, 1) 0%, rgba(235, 218, 206, 1) 100%), linear-gradient(135deg, rgba(242, 250, 252, 1) 0%, rgba(206, 227, 235, 1) 100%) !important;
      box-shadow: inset 0 1px 2px 0 rgba(179, 179, 179, 0.3), 0 1px 1px 0 rgba(209, 209, 209, 0.8) !important;
    }
  }
  /deep/.ms-el-popoer.el-popover {
    top: 50px !important;
    right: 104px !important;
  }
  &-right {
    display: flex;
    align-items: flex-end;
    justify-content: flex-start;
    &-popover {
      min-height: 30px;
      padding: 0 18px 0 10px;
      /deep/.el-icon-close {
        position: absolute;
        top: 20px;
        right: 18px;
        color: #8fa9c6;
        cursor: pointer;
        &:hover {
          color: #000;
        }
      }
      &-list {
        margin-bottom: 1px;
        background: #fff;
        &-header {
          margin-bottom: 4px;
          font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
          font-size: 12px;
          font-weight: 500;
          line-height: 12px;
          color: #22548c;
          text-align: left;
          &:first-child {
            padding-top: 5px;
          }
        }
        &:last-of-type {
          margin-bottom: 0;
        }
        &-content {
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-size: 12px;
          font-weight: 400;
          line-height: 18px;
          color: #202937;
          text-align: justify;
          white-space: pre-wrap;
          &:not(:last-child) {
            padding-bottom: 8px;
          }
        }
        /deep/.el-divider {
          margin: 0;
          background: #e3e7ed;
        }
      }
    }
    &-badge {
      /deep/ .el-badge__content.is-fixed {
        right: 18px !important;
        z-index: 10 !important;
      }
    }
    &-btn {
      /deep/.el-badge__content {
        margin: 5px 9px 0 0;
      }
      &:first-of-type {
        margin-right: 6px;
      }
    }
    .ms-el-button-group {
      display: flex;
      flex-wrap: nowrap;
    }
    .el-button-group {
      .ms-button-big-icon-28:not(:first-child, :last-child) {
        border-radius: 4px 0 0 4px !important;
      }
    }
    .action-index-right-btn-radius {
      border-radius: 4px 0 0 4px !important;
    }
    /deep/ &-radius.ms-button-big-icon-28:last-child {
      border-radius: 4px !important;
    }
  }
}
.el-button {
  background-color: transparent !important;
  border: none !important;
  &:hover {
    background: linear-gradient(135deg, rgba(242, 250, 252, 1) 0%, rgba(206, 227, 235, 1) 100%) !important;
    background-blend-mode: normal !important;
    border: none !important;
    box-shadow: inset 0 1px 2px rgba(179, 179, 179, 0.3), 0 1px 1px rgba(209, 209, 209, 0.8) !important;
    mix-blend-mode: normal !important;
  }
  &:active {
    background: linear-gradient(135deg, rgba(242, 250, 252, 1) 0%, rgba(206, 227, 235, 1) 100%) !important;
    background-blend-mode: normal !important;
    box-shadow: inset 0 1px 4px rgba(210, 214, 214, 1), inset 0 1px 2px rgba(179, 179, 179, 0.3), 0 1px 1px rgba(209, 209, 209, 0.8) !important;
  }
  &:focus {
    background-color: transparent !important;
    border: none !important;
  }
}
.is-disabled {
  opacity: 0.3;
  &:hover,
  &:active {
    background: none !important;
    background-blend-mode: normal !important;
    box-shadow: none !important;
    mix-blend-mode: normal !important;
  }
}
.action-index-right .el-button-group .ms-button-big-icon-28[data-v-a99c7504]:not(:first-child, :last-child) {
  border-radius: 0 !important;
}
</style>

<style lang="less">
.el-popover.el-popper.action-index-popper {
  z-index: 10000 !important;
}
</style>
