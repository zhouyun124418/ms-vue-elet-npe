<template>
  <div :class="'ms-select-business-input ' + selectBusinessInputUid" :style="selectBusinessInputStyle">
    <el-popover class="ms-popover-select" popper-class="ms-popover" v-model="popoverVisible" @after-enter="popoverShow" @after-leave="popoverHide" placement="bottom-start" trigger="manual" :disabled="disabled" :popper-options="boundaries">
      <div :style="popoverInputStyle" v-clickoutside="clickPopoverOut">
        <div class="ms-popover-select-input" v-show="!hideSearch">
          <el-input class="ms-input" :ref="searchRef" v-model="searchInput" :placeholder="searchPlaceholder" clearable></el-input>
        </div>
        <div :class="`ms-popover-select-content${hideSearch ? ' hide-search' : ''}`">
          <div class="ms-caret-bottom-dropdown-menu">
            <ms-scrollbar-y style="height: 100%" :ref="scrollbarRef">
              <recycle-scroller pageMode :items="showItemList" key-field="id" :item-size="28" :buffer="2000" v-slot="{ item }">
                <div class="el-dropdown-menu__item ms-select-item" :class="dropdownItemClass(item.name)" :key="item.id" @click="itemClick(item.name)" :title="item.name">{{ item.name }}</div>
              </recycle-scroller>
            </ms-scrollbar-y>
          </div>
        </div>
      </div>
      <el-input class="ms-input ms-input-append-button" style="width: 100% !important" slot="reference" :ref="inputRef" v-model="input" :maxLength="maxLength" :placeholder="placeholder" :disabled="disabled" v-clickoutside="clickInputOut" @click.native="clickInput">
        <i :class="`el-icon-clearable${!disabled && clearable && input ? ' is-clearable' : ''}`" slot="suffix" @click.stop="iconClear"></i>
        <el-button slot="append" icon="el-icon-caret-bottom" @click="inputBtnClick"></el-button>
      </el-input>
    </el-popover>
  </div>
</template>

<script>
import Clickoutside from 'ms-vue-element/src/utils/clickoutside'
export default {
  name: 'MsSelectBusinessInput',
  directives: { Clickoutside },
  props: {
    filterSex: {},
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    searchPlaceholder: { type: String, required: false, default: '关键词检索' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    dataPyxNameFiled: { type: String, required: false, default: '' },
    dataNameFiled: { type: String, required: true },
    maxLength: { type: Number, required: false },
    multiple: { type: Boolean, required: false, default: false },
    multipleSplit: { type: String, required: false, default: '、' },
    hideSearch: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      selectBusinessInputUid: 'selectBusinessInput_' + this.$msSystem.uuid(),
      searchRef: 'search_' + this.$msSystem.uuid(),
      scrollbarRef: 'scrollbar_' + this.$msSystem.uuid(),
      inputRef: 'input_' + this.$msSystem.uuid(),
      popoverVisible: false,
      ifClickPopoverOut: false,
      ifClickInputOut: false,
      offsetWidth: 0,
      input: '',
      searchInput: '',
      itemList: [],
      showItemList: [],
      boundaries: null,
      keyword: ''
    }
  },
  created() {},
  watch: {
    input(newInput) {
      this.input = this.maxLength === undefined ? newInput : newInput.slice(0, this.maxLength)
      // 输入框内容改变事件
      this.inputContentChange()
    },
    searchInput() {
      // 格式化input的值
      if (this.searchInput === undefined || this.searchInput === null) return (this.searchInput = '')
      // 每次输入都会重新检索显示内容，将显示数组清零
      this.showItemList.splice(0, this.showItemList.length)
      // 搜索过滤
      const searchText = JSON.parse(JSON.stringify(this.searchInput))
      for (let i = 0, length = this.itemList.length; i < length; i++) {
        if (this.itemList[i].name.indexOf(searchText) !== -1 || this.itemList[i].pyxName.toUpperCase().indexOf(searchText.toUpperCase()) !== -1) this.showItemList.push(this.itemList[i])
      }
    }
  },
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName(this.selectBusinessInputUid), this.selectBusinessInputUidCallback)
    document.addEventListener('mouseup', this.mouseup, { passive: false })
    this.boundaries = { boundariesElement: document.querySelector('#app') }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    selectBusinessInputStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    popoverInputStyle() {
      return `width: ${this.offsetWidth}px !important;`
    },
    inputList() {
      return this.input === undefined || this.input === null || this.input === '' ? [] : this.input.split(this.multipleSplit)
    },
    dropdownItemClass() {
      return itemName => {
        return this.inputList.indexOf(itemName) === -1 ? (this.multiple ? 'ms-caret-bottom-dropdown-item-select-multiple' : '') : this.multiple ? 'ms-caret-bottom-dropdown-item-select-multiple-select' : 'ms-caret-bottom-dropdown-item-select'
      }
    }
  },
  methods: {
    getList() {
      this.$msSystem.get(
        this.api + '/npe/getAllBasicSicknesList-0',
        {
          ifContainUp: false,
          sex: this.filterSex
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.showItemList = []
            _.map(data.sicknesList, item => {
              this.showItemList.push({ id: item.rid, name: item.sicknesName, pyxName: item.pyxName })
            })
            this.itemList = _.cloneDeep(this.showItemList)
          }
        }
      )
    },
    // 监听组件宽高
    selectBusinessInputUidCallback(offsetWidth) {
      this.offsetWidth = offsetWidth < 160 ? 160 : offsetWidth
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
    // 鼠标抬起，重置clickout参数
    mouseup() {
      this.ifClickPopoverOut = false
      this.ifClickInputOut = false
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
      if (!this.hideSearch) this.$refs[this.searchRef] && this.$refs[this.searchRef].focus()
      this.getList()
      this.scrollbarReset()
    },
    // popover隐藏
    popoverHide() {
      this.searchInput = ''
      // 滚动条重置
      this.scrollbarReset()
    },
    // input清空
    iconClear() {
      if (!(!this.disabled && this.clearable && this.input)) return
      this.input = ''
    },
    // 输入框按钮点击事件
    inputBtnClick() {
      if (!this.disabled) this.$refs[this.inputRef] && this.$refs[this.inputRef].focus()
    },
    // 滚动条重置
    scrollbarReset() {
      this.$refs[this.scrollbarRef] && this.$refs[this.scrollbarRef].scrollTop(-232)
    },
    // item的点击事件
    itemClick(name) {
      this.$nextTick(() => {
        // 非多选，直接赋值
        if (!this.multiple) {
          this.clickInput()
          this.input = name
          return
        }
        // 聚焦输入框
        this.$refs[this.inputRef] && this.$refs[this.inputRef].focus()
        // 如果尚未存在输入内容，直接赋值
        if (this.input === undefined || this.input === null || this.input === '') return (this.input = name)
        // 是否有相等
        let ifEquals = false
        // 前后缀
        if (this.input.includes(this.multipleSplit + name + this.multipleSplit)) {
          for (;;) {
            const input = JSON.parse(JSON.stringify(this.input))
            this.input = this.input.replace(new RegExp(this.multipleSplit + name + this.multipleSplit, 'g'), this.multipleSplit)
            if (input === this.input) break
          }
          ifEquals = true
        }
        // 前缀，且是最后一位
        if (this.input.lastIndexOf(this.multipleSplit + name) !== -1 && this.input.lastIndexOf(this.multipleSplit + name) === this.input.length - (this.multipleSplit + name).length) {
          this.input = this.input.slice(0, this.input.length - (this.multipleSplit + name).length)
          ifEquals = true
        }
        // 后缀，且是第一位
        if (this.input.indexOf(name + this.multipleSplit) === 0) {
          this.input = this.input.slice((name + this.multipleSplit).length, this.input.length)
          ifEquals = true
        }
        // 与input相等才算内容存在
        if (this.input === name) {
          this.input = ''
          ifEquals = true
        }
        // 如果有相等
        if (ifEquals) return
        // 如果最后一位是分割符，则不用加分割符拼接
        if (this.input.lastIndexOf(this.multipleSplit) === this.input.length - 1) return (this.input += name)
        // 分割符不是最后一位，则需要加分割符拼接
        this.input += this.multipleSplit + name
      })
    },
    // 输入框内容改变事件
    inputContentChange() {
      this.$emit('eventInputContentChange')
    },
    // 设置数据集合
    setDataList(dataList) {
      if (dataList === undefined || dataList === null || dataList === '') return
      // 深拷贝集合，不动外部的集合
      const dataCopyList = _.cloneDeep(dataList)
      this.itemList.splice(0, this.itemList.length)
      for (let i = 0, length = dataCopyList.length; i < length; i++) {
        if (this.dataPyxNameFiled === undefined || this.dataPyxNameFiled === null || this.dataPyxNameFiled === '') {
          this.itemList.push({ id: String(i), name: dataCopyList[i][this.dataNameFiled], pyxName: this.$msBases.pyCamelChars(dataCopyList[i][this.dataNameFiled]) })
        } else {
          this.itemList.push({ id: String(i), name: dataCopyList[i][this.dataNameFiled], pyxName: dataCopyList[i][this.dataPyxNameFiled] })
        }
      }
      // 显示初始数据
      this.showItemList.splice(0, this.showItemList.length)

      for (let i = 0, length = this.itemList.length; i < length; i++) {
        this.showItemList.push(this.itemList[i])
      }
    },
    // 设置input
    setInput(input) {
      if (input === undefined || input === null || input === '') return (this.input = '')
      this.input = input
    },
    // 获取input
    getInput() {
      return this.input
    }
  },
  beforeDestroy() {
    this.itemList = []
    this.showItemList = []
    document.removeEventListener('mouseup', this.mouseup, { passive: false })
  }
}
</script>

<style lang="less" scoped>
.ms-popover {
  .ms-popover-select-input {
    width: 100% !important;
    padding: var(--selectBusinessInputPopoverSelectInputPadding) !important;
    .ms-input {
      width: 100% !important;
    }
  }
  .ms-popover-select-content {
    padding-top: var(--selectBusinessInputPopoverSelectContentPaddingTop) !important;
    margin-top: var(--selectBusinessInputPopoverSelectContentMarginTop) !important;
    box-shadow: var(--selectBusinessInputPopoverSelectContentBoxShadow) !important;
    .ms-caret-bottom-dropdown-menu {
      width: 100% !important;
      box-shadow: none !important;
      .ms-select-item {
        height: 26px !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
    }
    &.hide-search {
      padding-top: var(--selectBusinessInputPopoverSelectContentHideSearchPaddingTop) !important;
      margin-top: var(--selectBusinessInputPopoverSelectContentHideSearchMarginTop) !important;
      box-shadow: none !important;
    }
  }
}
.ms-select-business-input {
  .ms-input {
    /deep/.el-input__suffix {
      top: var(--selectBusinessInputSuffixTop) !important;
      right: var(--selectBusinessInputSuffixRight) !important;
      height: var(--selectBusinessInputSuffixHeight) !important;
      .el-icon-clearable {
        line-height: var(--selectBusinessInputSuffixIconClearableLineHeight) !important;
        transform: none;
        &::before {
          font-size: var(--selectBusinessInputSuffixIconClearableBeforeFontSize) !important;
          color: var(--selectBusinessInputSuffixIconClearableBeforeColor) !important;
          content: ' ' !important;
        }
      }
    }
    &:hover {
      .el-input__suffix {
        .el-icon-clearable {
          &.is-clearable {
            line-height: var(--selectBusinessInputHoverSuffixIconClearableLineHeight) !important;
            transition: none !important;
            &::before {
              font-size: var(--selectBusinessInputHoverSuffixIconClearableBeforeFontSize) !important;
              color: var(--selectBusinessInputHoverSuffixIconClearableBeforeColor) !important;
              content: '' !important;
            }
          }
        }
      }
    }
  }
}
</style>

<style lang="less"></style>
