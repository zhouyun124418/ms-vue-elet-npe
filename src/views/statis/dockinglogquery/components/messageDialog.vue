<template>
  <div class="message">
    <div class="message-left">
      <ms-headline title="请求记录"></ms-headline>
      <div v-for="record in recordList" :key="record.rid" :class="['record-row', currentRow && currentRow.rid == record.rid ? 'record-row-active' : '']" @click="chooseRow(record)">
        {{ record.requestTime }}
        <div :class="[record.returnStatus == '00' ? 'record-row-success' : 'record-row-fail']">{{ record.returnStatus == '00' ? '成功' : '失败' }}</div>
      </div>
    </div>
    <div class="message-right">
      <div class="message-right-top">
        <ms-headline title="请求参数" slotLayout="right">
          <div class="chunk-copy" @click="copy('request')">
            复制
          </div>
        </ms-headline>
        <div class="message-right-top-content" v-html="transferParams()"></div>
      </div>
      <div class="message-right-body">
        <ms-headline title="响应报文" slotLayout="right">
          <div v-if="currentRow" class="chunk-copy" @click="copy('response')">
            复制
          </div>
        </ms-headline>
        <div class="message-right-body-content" v-if="currentRow">
          <div class="response-index">
            <div class="index-head">请求时间</div>
            <div class="index-value">{{ currentRow.requestTime }}</div>
            <div class="index-head">响应耗时</div>
            <div class="index-value">{{ currentRow.diffTime }}ms</div>
            <div class="index-head">响应状态</div>
            <div class="index-value">{{ currentRow.returnStatus == '00' ? '成功' : '失败' }}</div>
          </div>
          <div class="response-msg" v-html="transferJson()"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { JsonFormat } from '../index.js'
export default {
  props: {
    requestParams: {
      require: true,
      type: String,
      default: ''
    },
    recordList: {
      require: true,
      type: Array,
      default: () => []
    },
    showVisible: {
      require: true,
      type: Boolean,
      default: false
    }
  },
  watch: {
    recordList(newValue) {
      if (newValue.length > 0 && this.showVisible) {
        this.currentRow = this.recordList[0]
      }
    }
  },
  data() {
    return {
      currentRow: null
    }
  },
  methods: {
    //复制
    copy(type) {
      if (type == 'request') {
        this.$msSystem.copy(this.requestParams)
      } else if (type == 'response') {
        this.$msSystem.copy(this.currentRow.returnMess)
      }
    },
    //选择当前行
    chooseRow(row) {
      this.currentRow = row
    },
    transferParams() {
      return JsonFormat(this.requestParams)
    },
    transferJson() {
      if (!this.currentRow?.returnMess) {
        return ''
      }
      return JsonFormat(this.currentRow.returnMess)
    }
  }
}
</script>

<style lang="less" scoped>
.message {
  display: flex;
  height: 100%;
  &-left {
    flex-shrink: 0;
    width: 200px;
    height: 100%;
    border-right: 1px solid #c6cfde;
    .record-row {
      display: flex;
      gap: 5px;
      align-items: center;
      padding: 16px 12px;
      &:hover {
        cursor: pointer;
        background: #ffd479;
      }
    }
    .record-row-active {
      background: #ffd479 !important;
    }
    .record-row-success {
      padding: 1px 4px;
      font-size: 10px;
      color: rgb(53, 149, 29);
      background: rgb(245, 255, 235);
      border: 0.5px solid rgb(154, 209, 117);
    }
    .record-row-fail {
      padding: 1px 4px;
      font-size: 10px;
      color: rgb(244, 29, 57);
      background: rgb(255, 234, 237);
      border: 0.5px solid rgb(255, 199, 207);
    }
  }
  &-right {
    flex: 1;
    &-top {
      height: 200px;
      overflow: hidden;
      &-content {
        height: 170px;
        padding: 20px 30px;
        overflow: auto;
      }
    }
    &-body {
      height: calc(100% - 200px);
      overflow: hidden;
      &-content {
        display: flex;
        height: calc(100% - 30px);
        .response-index {
          width: 180px;
          height: 100%;
          border-right: 1px solid #c6cfde;
          .index-head {
            padding: 8px;
            background: #eef2f7;
            border-bottom: 1px solid #c6cfde;
          }
          .index-value {
            padding: 10px 8px;
            border-bottom: 1px solid #c6cfde;
          }
        }
        .response-msg {
          flex: 1;
          height: 100%;
          padding: 20px 30px;
          overflow: auto;
        }
      }
    }
  }
}
.chunk-copy {
  color: #409eff;
  cursor: pointer;
}
</style>
