<template>
  <div class="ms-select-simple" :style="selectStyle">
    <el-popover class="ms-popover-select" popper-class="ms-popover" placement="bottom-end" width="215" trigger="manual" v-model="popoverVisible" :visible-arrow="false" :disabled="disabled" @after-enter="popoverShow" @after-leave="popoverHide" :popper-options="boundaries">
      <div v-clickoutside="clickPopoverOut">
        <div class="ms-popover-select-search">
          <el-input class="ms-input" :ref="searchRef" v-model="searchInput" placeholder="输入关键词搜索"></el-input>
        </div>
        <div class="ms-popover-select-content">
          <div class="ms-caret-bottom-dropdown-menu">
            <ms-scrollbar-y style="height: 100%;" :ref="scrollbarRef">
              <recycle-scroller pageMode :items="showSimpleCodeList" key-field="codeNo" :item-size="28" :buffer="2000" v-slot="{ item, active }">
                <div v-if="active" class="ms-select-simple-popper-flex" :class="{ 'ms-select-simple-popper-flex-select': item.codeNo === codeNo }" :key="item.codeNo" @click.prevent="simpleCodeChange(item)">
                  <span>{{ item.codeName }}</span>
                  <div class="ms-select-simple-popper-flex-item" v-if="item.codeName.includes('其他')">
                    <el-input ref="refInput" class="ms-input ms-select-simple-popper-input" style="width: 100% !important;" v-model="item.otherValue" placeholder="" :maxlength="100" clearable @input="changeInput" @change="getInput" @keydown.enter.native="popoverHide" @keyup.enter.native="popoverHide"></el-input>
                  </div>
                </div>
              </recycle-scroller>
            </ms-scrollbar-y>
          </div>
        </div>
      </div>
      <el-input class="ms-input" style="width: 100% !important;" :ref="selectRef" slot="reference" v-model="inputValue" :placeholder="placeholder" :disabled="disabled" readonly v-clickoutside="clickInputOut" @click.native="clickInput" :clearable="clearable">
        <i :class="`el-icon-arrow-up${popoverVisible ? ' is-reverse' : ''}${!disabled && clearable && inputValue ? ' is-clearable' : ''}`" slot="suffix" @click="iconClick"></i>
      </el-input>
    </el-popover>
  </div>
</template>

<script>
import emitter from 'ms-vue-element/src/mixins/emitter'
const {
  methods: { dispatch }
} = emitter
import { CodeEnum } from '@/assets/js/enum.js'
import Clickoutside from 'ms-vue-element/src/utils/clickoutside'
export default {
  name: 'WorkTypeIndex',
  directives: { Clickoutside },
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    excludeCodeNoList: { type: Array, required: false },
    defaultCodeNo: { type: String, required: false, default: '' },
    value: { type: String, required: false, default: '' }
  },
  data() {
    return {
      api: this.$store.state.api,
      selectRef: 'select_' + this.$msSystem.uuid(),
      searchRef: 'searcInput_' + this.$msSystem.uuid(),
      scrollbarRef: 'scrollbar_' + this.$msSystem.uuid(),
      codeEnum: CodeEnum,
      boundaries: null,
      popoverVisible: false,
      ifClickPopoverOut: false,
      ifClickInputOut: false,
      originalCodeList: [],
      simpleCodeList: [],
      showSimpleCodeList: [],
      codeNo: '',
      codeName: '',
      otherValue: '',
      searchInput: '',
      echoCodeNo: this.defaultCodeNo
    }
  },
  watch: {
    searchInput(newValue) {
      this.simpleCodeFilterMethod(newValue)
    },
    popoverVisible(newValue) {
      if (!newValue) {
        this.searchInput = ''
        // 清除其他的字段值showSimpleCodeList
        this.initSimpleCodeList(this.showSimpleCodeList || [])
        return
      }
    },
    value(newValue) {
      dispatch.call(this, 'ElFormItem', 'el.form.change', newValue)
      dispatch.call(this, 'ElFormItem', 'el.form.blur', newValue)
    }
  },
  computed: {
    selectStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    inputValue() {
      const value = !this.otherValue && !this.codeName.includes('其他') ? this.codeName : !this.otherValue && this.codeName.includes('其他') ? '' : `${this.codeName}（${this.otherValue}）`
      return value
    }
  },
  created() {
    this.getSimpleCodeList(true)
  },
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    document.addEventListener('mouseup', this.mouseup, { passive: false })
  },
  methods: {
    // 获取工种码表
    getSimpleCodeList(flag) {
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_WORK.key, simpleCodeList => {
        this.originalCodeList.splice(0, this.originalCodeList.length)
        this.simpleCodeList.splice(0, this.simpleCodeList.length)
        for (let i = 0, length = simpleCodeList.length; i < length; i++) {
          if (this.excludeCodeNoList === undefined || this.excludeCodeNoList.indexOf(simpleCodeList[i].codeNo) === -1) {
            if (simpleCodeList[i].codeName.includes('其他')) {
              simpleCodeList[i].otherValue = ''
            }
            this.simpleCodeList.push(simpleCodeList[i])
            this.originalCodeList.push(simpleCodeList[i])
          }
        }
        if (!flag) return
        // 触发回显显示
        this.echoCodeNoToCodeNo()
        // 根据当前选中内容，处理showSimpleCodeList
        this.dealShowSimpleCodeList()
      })
    },
    // 点击popover之外
    clickPopoverOut() {
      this.ifClickPopoverOut = true
      this.clickOut()
    },
    // 点击input之外
    clickInputOut() {
      this.ifClickInputOut = true
      this.clickOut()
    },
    // 只有同时点击popover和input之外，才会主动隐藏
    clickOut() {
      if (this.ifClickPopoverOut && this.ifClickInputOut) {
        this.popoverVisible = false
        this.ifClickPopoverOut = false
        this.ifClickInputOut = false
      }
    },
    // 点击input
    clickInput() {
      if (this.disabled) return
      this.popoverVisible = !this.popoverVisible
      this.ifClickPopoverOut = false
      this.ifClickInputOut = false
    },
    // popover显示
    popoverShow() {
      this.$refs[this.searchRef] && this.$refs[this.searchRef].focus()
      this.scrollbarReset()
    },
    // 滚动条重置
    scrollbarReset() {
      this.$refs[this.scrollbarRef] && this.$refs[this.scrollbarRef].scrollTop(-232)
    },
    // 鼠标抬起，重置clickout参数
    mouseup() {
      this.ifClickPopoverOut = false
      this.ifClickInputOut = false
    },
    // popover隐藏
    popoverHide() {
      this.ifClickPopoverOut = false
      this.ifClickInputOut = false
      this.popoverVisible = false
      this.$emit('eventSimpleCodeChange')
    },
    // 清空内容
    iconClick(e) {
      if (!(!this.disabled && this.clearable && this.inputValue)) return
      e.stopPropagation()
      this.codeName = ''
      this.codeNo = ''
      this.otherValue = ''
      // 清空显示数据中oterValue
      this.initSimpleCodeList(this.showSimpleCodeList || [])
      this.$emit('eventSimpleCodeChange')
    },
    // 清除列表中其他字段
    initSimpleCodeList(arr) {
      if (!arr.length) return
      arr.map(e => {
        if (e.codeNo !== this.codeNo && e.codeName.includes('其他')) {
          e.otherValue = ''
        }
      })
    },
    // 查询过滤
    simpleCodeFilterMethod(query) {
      this.showSimpleCodeList.splice(0, this.showSimpleCodeList.length)
      for (let i = 0, length = this.simpleCodeList.length; i < length; i++) {
        const pyxName = this.$msBases.pyCamelChars(this.simpleCodeList[i].codeName)
        if (query === undefined || query === null || query === '' || this.simpleCodeList[i].codeName.indexOf(query) !== -1 || pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1) this.showSimpleCodeList.push(this.simpleCodeList[i])
      }
      this.$forceUpdate()
    },
    // 主动监测 根据用工单位rid 重新获取工种
    setActiveMonCodeList(ifActive, crptId, echoCodeNo, otherValue) {
      if (!ifActive) {
        this.simpleCodeList.splice(0, this.simpleCodeList.length)
        for (let i = 0, length = this.originalCodeList.length; i < length; i++) {
          if (this.excludeCodeNoList === undefined || this.excludeCodeNoList.indexOf(this.originalCodeList[i].codeNo) === -1) this.simpleCodeList.push(this.originalCodeList[i])
        }
        this.setEchoCodeNo(echoCodeNo, otherValue)
      }
      // if (ifActive && crptId) {
      //   this.$msSystem.get(this.api + '/npe/getActiveMonitorWorkListByCrptId-1', { crptId }, true, true, data => {
      //     this.echoCodeNo = echoCodeNo
      //     this.otherValue = otherValue || null
      //     this.initSimpleCodeList(this.simpleCodeList || [])
      //     this.simpleCodeCacheValueSuccess(data.simCodeList || [])
      //   })
      // }
      // if (ifActive && !crptId) {
      //   this.simpleCodeList.splice(0, this.simpleCodeList.length)
      //   // 触发回显显示
      //   this.echoCodeNoToCodeNo()
      //   // 根据当前选中内容，处理showSimpleCodeList
      //   this.dealShowSimpleCodeList()
      // }
    },
    // 获取码表数据成功
    simpleCodeCacheValueSuccess(simpleCodeList) {
      this.simpleCodeList.splice(0, this.simpleCodeList.length)
      for (let i = 0, length = simpleCodeList.length; i < length; i++) {
        if (this.excludeCodeNoList === undefined || this.excludeCodeNoList.indexOf(simpleCodeList[i].codeNo) === -1) {
          if (simpleCodeList[i].codeName.includes('其他')) {
            simpleCodeList[i].otherValue = ''
          }
          this.simpleCodeList.push(simpleCodeList[i])
        }
      }
      // 触发回显显示
      this.echoCodeNoToCodeNo()
      // 根据当前选中内容，处理showSimpleCodeList
      this.dealShowSimpleCodeList()
    },
    // 触发回显显示
    echoCodeNoToCodeNo() {
      if (this.echoCodeNo === undefined || this.echoCodeNo === null || this.echoCodeNo === '' || this.simpleCodeList.length === 0) {
        this.codeNo = ''
        this.codeName = ''
        this.otherValue = ''
        this.$emit('eventSimpleCodeChange')
        return
      }
      const index = this.simpleCodeList.findIndex(e => e.codeNo === this.echoCodeNo)
      if (index === -1) {
        this.codeNo = ''
        this.codeName = ''
        return
      }
      for (let i = 0, length = this.simpleCodeList.length; i < length; i++) {
        if (this.echoCodeNo === this.simpleCodeList[i].codeNo) {
          this.codeNo = this.echoCodeNo
          this.codeName = this.simpleCodeList[i].codeName
          // this.simpleCodeList.unshift(this.simpleCodeList[i])
          this.$nextTick(() => {
            // this.simpleCodeList.shift()
          })
          return
        }
      }
    },
    // 根据当前选中内容，处理showSimpleCodeList
    dealShowSimpleCodeList() {
      this.showSimpleCodeList.splice(0, this.showSimpleCodeList.length)
      if (this.simpleCodeList.length === 0) return
      // 当前是否有选中项
      let ifContain = this.codeNo === undefined || this.codeNo === null || this.codeNo === ''
      for (let i = 0, length = this.simpleCodeList.length; i < length; i++) {
        const simpleCode = this.simpleCodeList[i]
        // 判断是否是选中项
        if (!ifContain && simpleCode.codeNo === this.codeNo) {
          simpleCode.otherValue = this.otherValue
          this.showSimpleCodeList.push(simpleCode)
          ifContain = true
          continue
        }
        this.showSimpleCodeList.push(simpleCode)
      }
    },
    // 下拉改变事件
    simpleCodeChange(val) {
      this.codeName = val.codeName
      this.codeNo = val.codeNo
      this.otherValue = val.otherValue || ''
      if (val.codeName.includes('其他')) return
      this.otherValue = ''
      this.popoverVisible = false
    },
    // 其他输入框变化
    changeInput(value) {
      this.otherValue = value
    },
    getInput(value) {
      this.$emit('eventSimpleCodeChange')
    },
    // 设置回显codeNo
    setEchoCodeNo(echoCodeNo, otherValue) {
      this.echoCodeNo = echoCodeNo
      this.otherValue = otherValue || null
      if (!this.simpleCodeList.length) return this.getSimpleCodeList(true)
      this.initSimpleCodeList(this.simpleCodeList || [])
      // 触发回显显示
      this.echoCodeNoToCodeNo()
      // 根据当前选中内容，处理showSimpleCodeList
      this.dealShowSimpleCodeList()
    },
    // 获取选中的码表对象
    getSimpleCode() {
      if (!this.inputValue) return null
      for (let i = 0, length = this.simpleCodeList.length; i < length; i++) {
        if (this.codeNo === this.simpleCodeList[i].codeNo) {
          const obj = Object.assign({}, this.simpleCodeList[i])
          obj.otherValue = this.otherValue
          return obj
        }
      }
      return null
    }
  },
  beforeDestroy() {
    this.originalCodeList.splice(0, this.originalCodeList.length)
    this.simpleCodeList.splice(0, this.simpleCodeList.length)
    this.showSimpleCodeList.splice(0, this.showSimpleCodeList.length)
    document.removeEventListener('mouseup', this.mouseup, { passive: false })
  }
}
</script>

<style lang="less" scoped>
.ms-popover {
  .ms-popover-select-search {
    width: 100% !important;
    padding: 4px !important;
    .ms-input {
      width: 100% !important;
    }
  }
}
</style>

<style lang="less">
.ms-select-simple-popper {
  box-sizing: border-box;
  height: 100%;
  max-height: 200px !important;
  padding: 4px 0 11px !important;
  margin-top: 2px !important;
  &-flex {
    display: flex;
    align-items: center;
    height: 28px !important;
    padding: 0 8px !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    line-height: 28px !important;
    color: #202937 !important;
    &-item {
      flex: 1;
      margin-left: 6px;
    }
    &:hover {
      cursor: pointer;
      background: var(--selectPopperDropdownListItemHoverBackground) !important;
    }
  }
  &-flex-select {
    background: var(--selectPopperDropdownListItemSelectedBackground) !important;
  }
  &-input.ms-input {
    height: 24px !important;
    .el-input__inner {
      height: 24px !important;
      line-height: 22px !important;
    }
    .el-input__suffix {
      .el-icon-circle-close {
        width: 22px !important;
        height: 22px !important;
        line-height: 25px !important;
      }
    }
  }
}
</style>
