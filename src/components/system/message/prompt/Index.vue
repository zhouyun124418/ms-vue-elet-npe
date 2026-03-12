<template>
  <div class="message-prompt-index">
    <div class="message-prompt-box">
      <el-popover placement="bottom-end" width="344" trigger="click" popper-class="message-prompt-index" v-model="visible" v-if="btnShowList.indexOf(0) != -1 && list.length" :popper-options="boundaries">
        <div class="message-prompt-box-popover">
          <i class="el-icon-close" @click="visible = false"></i>
          <div class="message-prompt-box-popover-list" v-for="(item, index) in list" :key="index">
            <div class="message-prompt-box-popover-list-header">
              <span>提醒信息</span>
            </div>
            <div class="message-prompt-box-popover-list-content">
              {{ item }}
            </div>
            <el-divider v-if="list.length > ++index" />
          </div>
        </div>
        <el-badge class="message-prompt-box-btn" :value="list.length" slot="reference" :hidden="!list.length">
          <el-button class="ms-button ms-button-big-icon-28" :class="{ 'message-prompt-box-btn-right': btnShowList.length > 1 }">
            <i class="iconfont icon_op-Remind-L"></i>
          </el-button>
        </el-badge>
      </el-popover>
      <el-button v-if="btnShowList.indexOf(0) != -1 && !list.length" class="ms-button ms-button-big-icon-28" :class="{ 'message-prompt-box-btn-right': btnShowList.length > 1 }">
        <i class="iconfont icon_op-Remind-L"></i>
      </el-button>
      <div class="message-prompt-box-right" :class="btnShowList.length !== 3 ? 'message-prompt-box-group' : 'el-button-group'">
        <el-button class="ms-button ms-button-big-icon-28" @click="$emit('clear')" v-if="btnShowList.indexOf(1) != -1">
          <i class="iconfont icon_op-Deireadh-F"></i>
        </el-button>
        <el-button class="ms-button ms-button-big-icon-28 op-Exit-F" @click="$emit('exit')" v-if="btnShowList.indexOf(2) != -1">
          <i class="iconfont icon_op-Exit-F"></i>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MessagePromptIndex',
  props: {
    messageList: {
      type: Array,
      default: () => [],
    },
    btnShowList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      visible: false,
      list: this.messageList,
      timer: null,
      boundaries: null,
    }
  },
  watch: {
    messageList: {
      handler(newVal, old) {
        if (JSON.stringify(newVal) == JSON.stringify(old)) return
        this.list = newVal
        if (newVal.length) {
          this.$nextTick(() => {
            this.visible = true
          })
        }
      },
      deep: true,
    },
    visible(newVal, old) {
      if (JSON.stringify(newVal) == JSON.stringify(old)) return
      if (!this.list.length && newVal) this.visible = false
      if (newVal) {
        this.clearTime()
        this.timer = setTimeout(() => {
          this.visible = false
        }, 5000)
      }
    },
  },
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
  },
  methods: {
    // 清空提醒信息list
    clearMessageList() {
      this.list = []
    },
    // 取消定时器
    clearTime() {
      if (this.timer === null) return
      clearTimeout(this.timer)
      this.timer = null
    },
  },
  // 生命周期 - 销毁之前
  beforeDestroy() {
    // 移除定时器
    this.clearTime()
  },
}
</script>

<style lang="less" scoped>
.message-prompt-index {
  .message-prompt-box {
    display: flex;
    justify-content: flex-start;
    align-items: flex-end;
    margin-right: 10px;
    &-popover {
      min-height: 30px;
      padding: 0 18px 0 10px;
      /deep/.el-icon-close {
        position: absolute;
        right: 18px;
        top: 20px;
        cursor: pointer;
      }
      &-list {
        background: #ffffff;
        margin-bottom: 1px;
        &-header {
          font-size: 12px;
          font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
          font-weight: 500;
          text-align: left;
          color: #22548c;
          line-height: 16px;
          padding-top: 8px;
          margin-bottom: 6px;
          &:first-child {
            padding-top: 5px;
          }
        }
        &:last-of-type {
          margin-bottom: 0;
        }
        &-content {
          font-size: 12px;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-weight: 400;
          text-align: left;
          color: #202937;
          line-height: 18px;
          &:not(:last-child) {
            padding-bottom: 10px;
          }
        }
        /deep/.el-divider {
          margin: 0;
        }
      }
    }
    &-btn {
      &-right {
        margin-right: 10px;
      }
      /deep/.el-badge__content {
        margin: 5px 9px 0 0;
      }
    }
    &-group {
      display: flex;
      justify-content: flex-start;
      align-items: flex-end;
    }
  }
}
</style>

<style lang="less"></style>
