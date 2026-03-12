<template>
  <!-- 齿列录入 -->
  <div class="dentition-index">
    <div class="dentition-index-top">
      <!-- 正常 -->
      <div v-if="!disabled" class="dentition-index-top-item" :class="{ 'dentition-index-top-border': ifNormal }" @click="selectNormalType()">
        <!-- <i class="dentition-index-top-item-icon" :style="btnNomalSvg"></i> -->
        <span class="dentition-index-top-item-text">正常</span>
      </div>
      <!-- 问题类型 -->
      <div class="dentition-index-top-item" :class="[selectProblemType === item.problemType && selectProblemType === codeEnum.PROBLEM_MISS.key ? 'dentition-index-top-border1' : selectProblemType === item.problemType && selectProblemType === codeEnum.PROBLEM_DECA.key ? 'dentition-index-top-border2' : selectProblemType === item.problemType && selectProblemType === codeEnum.PROBLEM_DENT.key ? 'dentition-index-top-border3' : '', { 'dentition-index-top-disabled': disabled }]" v-for="item in defectsList" :key="item.problemType" @click="selectType(item.problemType)">
        <i class="dentition-index-top-item-icon" :style="item.icon"></i>
        <span class="dentition-index-top-item-text">{{ item.problemName }}</span>
      </div>
      <!-- 恢复 -->
      <el-button class="ms-button ms-button-operation-32" style="padding: 0 8px !important;" v-if="!disabled" @click="restore">
        <i class="ms-button-icon ms-button-icon-32" :style="btnRefreshIconSvg"></i>
        恢复
      </el-button>
    </div>
    <div class="dentition-index-footer">
      <div class="dentition-index-footer-common">
        <!-- 上牙 -->
        <div class="dentition-index-footer-common-item" :class="[ifDisabledSeLect(items) === 2 ? 'dentition-index-footer-common-disabled' : ifDisabledSeLect(items) === 1 ? 'dentition-index-footer-common-normal' : '']" :style="divBg(items.problemType)" v-for="(items, index) in toothFlagList[0]" :key="index + '1'" @click="selectToothFlag(items)">
          <i v-if="items.problemType" class="dentition-index-footer-common-item-icon" :style="iconSvg(items.problemType)"></i>
        </div>
      </div>
      <!-- 中间序号 -->
      <div class="dentition-index-footer-common">
        <div class="dentition-index-footer-common-item dentition-index-footer-common-gray" v-for="(item, index) in numList" :key="index + '0'">{{ item }}</div>
      </div>
      <!-- 下牙 -->
      <div class="dentition-index-footer-common">
        <div class="dentition-index-footer-common-item" :class="[ifDisabledSeLect(items) === 2 ? 'dentition-index-footer-common-disabled' : ifDisabledSeLect(items) === 1 ? 'dentition-index-footer-common-normal' : '']" :style="divBg(items.problemType)" v-for="(items, index) in toothFlagList[1]" :key="index + '2'" @click="selectToothFlag(items)">
          <i v-if="items.problemType" class="dentition-index-footer-common-item-icon" :style="iconSvg(items.problemType)"></i>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Tool from './js/tool.js'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'DentitionIndex',
  props: {
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      codeEnum: CodeEnum,
      defectsList: Tool.problemTypeList,
      selectProblemType: null,
      ifNormal: false,
      numList: [8, 7, 6, 5, 4, 3, 2, 1, 2, 3, 4, 5, 6, 7, 8],
      toothFlagList: Tool.toothFlagList(),
    }
  },
  created() {},
  watch: {},
  mounted() {},
  computed: {
    btnNomalSvg() {
      return `background: url(${require('@/assets/ico/small/normal.svg')}) center center no-repeat`
    },
    btnRefreshIconSvg() {
      return `background: url(${require('@/assets/ico/small/recovery.svg')}) center center no-repeat`
    },
    // 齿列单元格背景、图标展示
    divBg() {
      return type => {
        let typeStyle = type === CodeEnum.PROBLEM_MISS.key ? `background: #fdf4ed;` : type === CodeEnum.PROBLEM_DECA.key ? `background: #ffebf0;` : type === CodeEnum.PROBLEM_DENT.key ? `background: rgba(227, 250, 238, 1);` : ``
        return typeStyle
      }
    },
    // 齿列问题类型图标展示
    iconSvg() {
      return type => {
        let iSvg = type === CodeEnum.PROBLEM_MISS.key ? 'missing-teeth.svg' : type === CodeEnum.PROBLEM_DECA.key ? 'irregular-teeth.svg' : type === CodeEnum.PROBLEM_DENT.key ? 'denture-false-teeth.svg' : ''
        return `background: url(${require(`@/assets/ico/small/${iSvg}`)}) center center no-repeat`
      }
    },
    // 齿列选择
    ifDisabledSeLect() {
      return item => {
        const checkList = Tool.handlerProblemTypeList(this)
        let flag = 0
        if ((!this.selectProblemType && !checkList.length) || (!item.problemType && this.ifNormal) || (!this.selectProblemType && !this.ifNormal)) {
          flag = 2
        }
        // 详情展示、改变鼠标指针图标
        if (this.disabled) {
          flag = 1
        }
        return flag
      }
    },
  },
  methods: {
    // 正常按钮选择
    selectNormalType() {
      this.ifNormal = !this.ifNormal
      if (this.selectProblemType) this.selectProblemType = null
    },
    // 选择问题类型
    selectType(type) {
      // 取消选择
      if (this.selectProblemType === type) return (this.selectProblemType = null)
      // 选择
      this.selectProblemType = type
      this.ifNormal = false
    },
    // 标记有问题的牙齿
    selectToothFlag(item) {
      // 无选中问题类型/禁止选择
      if (this.disabled || (!this.selectProblemType && !this.ifNormal) || (this.ifNormal && !item.problemType)) return
      // 重复点击取消
      if (item.problemType && item.problemType === this.selectProblemType) return this.$set(item, 'problemType', null)
      this.$set(item, 'problemType', this.selectProblemType)
    },
    // 恢复（均为正常）
    restore() {
      this.ifNormal = false
      this.selectProblemType = null
      this.toothFlagList = Tool.toothFlagList()
    },
    // 父组件调用，获取齿列录入数据
    setProblemTypeList(arr) {
      // 恢复
      this.restore()
      Tool.setInitProblemTypeList(this, arr)
    },
    // 父组件调用，返回齿列录入数据
    getProblemTypeList() {
      return Tool.handlerProblemTypeList(this)
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.dentition-index {
  width: 100% !important;
  &-top {
    display: flex;
    padding: 8px 12px;
    box-sizing: border-box;
    &-item {
      padding: 5px 8px;
      box-sizing: border-box;
      background: linear-gradient(180deg, #ffffff, #f2f7f9);
      border: 1px solid rgba(0, 0, 0, 0.1);
      border-radius: 3px;
      box-shadow: 0px 1px 1px 0px rgba(0, 0, 0, 0.11);
      cursor: pointer;
      margin-right: 6px;
      &-icon {
        display: inline-block;
        width: 12px;
        height: 12px;
        margin-right: 4px;
        vertical-align: middle;
      }
      &-text {
        font-size: 12px;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
        font-weight: 400;
        color: #000000;
        vertical-align: middle;
      }
    }
    &-disabled {
      cursor: default;
      border: none !important;
      background: transparent !important;
      box-shadow: none !important;
      margin-right: -2px;
      &:first-of-type {
        padding-left: 0px;
      }
    }
    &-border {
      background: rgba(230, 241, 255, 1);
      border: 1px solid rgba(38, 131, 235, 1);
      box-shadow: 0px 1px 1px rgba(0, 0, 0, 0.11);
      border-radius: 2.8px;
      mix-blend-mode: normal;
    }
    &-border1 {
      color: #ff7201;
      border: 1px solid #ff7201;
      background: #fdf4ed;
    }
    &-border2 {
      color: #fc6685;
      border: 1px solid #fc6685;
      background: #ffebf0;
    }
    &-border3 {
      color: #41b678;
      border: 1px solid #41b678;
      background: rgba(227, 250, 238, 1);
    }
  }
  &-footer {
    width: 100%;
    &-common {
      display: flex;
      &-item {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 6.25%;
        min-width: 39px;
        height: 24px;
        text-align: center;
        line-height: 24px;
        box-shadow: -1px -1px 0px 0px #c6cfde inset, 0px 1px 0px 0px #c6cfde inset;
        cursor: pointer;
        &-icon {
          display: inline-block;
          width: 12px;
          height: 12px;
          margin-right: 4px;
          vertical-align: middle;
        }
      }
      &-disabled {
        cursor: not-allowed;
      }
      &-normal {
        cursor: default;
      }
      &-gray {
        background: #dee6ee;
        cursor: default;
        &:nth-of-type(8n) {
          width: 12.5%;
          min-width: 78px;
        }
      }
    }
  }
}
/deep/.ms-button-operation-32 {
  .ms-button-icon-32 {
    width: 12px !important;
    height: 12px !important;
    margin-right: 4px !important;
  }
}
</style>

<style lang="less"></style>
