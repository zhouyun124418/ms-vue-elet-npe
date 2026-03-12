<template>
  <div :class="'ms-complex-table ' + complexTableUid" :style="complexTableStyle">
    <el-popover class="ms-popover-select" popper-class="ms-popover" v-model="popoverVisible" @after-enter="popoverShow" @after-leave="popoverHide" placement="bottom-start" trigger="manual" :disabled="disabled" :popper-options="boundaries">
      <div :style="popoverSelectStyle" v-clickoutside="clickPopoverOut">
        <div class="ms-popover-select-search">
          <el-input class="ms-input" :ref="searchRef" v-model="searchInput" :placeholder="searchPlaceholder" clearable></el-input>
        </div>
        <div class="ms-popover-select-content">
          <div class="ms-popover-select-content-left">
            <el-table class="ms-table has-height" style="width: 100%" max-height="310" @row-click="row => (row.msChecked = !row.msChecked)" :row-key="dataCodeFiled" :data="showDataList" border stripe>
              <el-table-column label="选择" width="54" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.msChecked" @click.native.stop=""></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column prop="msDataUpName" :label="tableUpName" header-align="left" align="left" show-overflow-tooltip></el-table-column>
              <el-table-column :prop="dataNameFiled" :label="tableSelfName" header-align="left" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <div style="display: flex;align-items: center;">
                    <span>{{ scope.row[dataNameFiled] }}</span>
                    <ms-sign style="margin-left: 10px;line-height: 16px !important;" v-if="scope.row.seveLevel === 1" innerBgColor="#e75d55">A类</ms-sign>
                    <ms-sign style="margin-left: 10px;line-height: 16px !important;" v-if="scope.row.seveLevel === 2" innerBgColor="#fa8c15">B类</ms-sign>
                  </div>
                </template>
              </el-table-column>
            </el-table>
            <div class="ms-complex-table-loading" v-if="ifShowLoading">
              <ms-loading :diameter="32" background="#4269f2"></ms-loading>
            </div>
          </div>
          <div class="ms-popover-select-content-right">
            <div class="ms-popover-select-content-right-check">已选（{{ showCheckDataList.length }}）</div>
            <ms-scrollbar-y style="height: 280px" :ref="checkScrollbarRef">
              <recycle-scroller pageMode :items="showCheckDataList" :key-field="dataCodeFiled" :item-size="26" :buffer="2000" v-slot="{ item, index, active }">
                <div v-if="active" class="ms-popover-select-content-right-item" :key="index">
                  <el-tooltip :content="item[dataNameFiled]" placement="top-start" :enterable="false">
                    <div>{{ item[dataNameFiled] }}</div>
                  </el-tooltip>
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="item.msChecked = false"></el-button>
                </div>
              </recycle-scroller>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="ms-popover-select-footer">
          <el-pagination class="ms-pagination" @current-change="showPageDataList" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
          <div>
            <slot name="icon"></slot>
            <el-button class="ms-button ms-button-secondary-28" @click="popoverVisible = false">取消</el-button>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm()">确认</el-button>
          </div>
        </div>
      </div>
      <el-input class="ms-input" style="width: 100% !important" slot="reference" v-model="input" :placeholder="placeholder" :readonly="ifReadonly" :disabled="disabled" v-clickoutside="clickInputOut" @click.native="clickInput">
        <i :class="`el-icon-arrow-up${popoverVisible ? ' is-reverse' : ''}${!disabled && clearable && input ? ' is-clearable' : ''}`" slot="suffix" icon="el-icon-arrow-up" @click="iconClick"></i>
      </el-input>
    </el-popover>
  </div>
</template>

<script>
import Clickoutside from 'ms-vue-element/src/utils/clickoutside'
export default {
  name: 'MsComplexTable',
  directives: { Clickoutside },
  props: {
    innerWidth: { type: [String, Number], required: false, default: '526' },
    placeholder: { type: String, required: false, default: '' },
    searchPlaceholder: { type: String, required: false, default: '关键词检索' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    dataPyxNameFiled: { type: String, required: false, default: '' },
    dataNameFiled: { type: String, required: true },
    dataCodeFiled: { type: String, required: true },
    dataUpCodeFiled: { type: String, required: true },
    ifClearNotice: { type: Boolean, required: false, default: false },
    ifParentCanSelect: { type: Boolean, required: false, default: false },
    pageSize: { type: Number, required: false, default: 10 },
    tableUpName: { type: String, required: false, default: '上级名称' },
    tableSelfName: { type: String, required: false, default: '名称' },
    maxSelectCount: { type: Number, required: false, default: 0 },
    ifLoading: { type: Boolean, required: false, default: false },
    ifReadonly: { type: Boolean, required: false, default: true }
  },
  data() {
    return {
      complexTableUid: 'complexTable_' + this.$msSystem.uuid(),
      searchRef: 'input_' + this.$msSystem.uuid(),
      checkScrollbarRef: 'check_' + this.$msSystem.uuid(),
      popoverVisible: false,
      ifClickPopoverOut: false,
      ifClickInputOut: false,
      offsetWidth: 0,
      input: '',
      searchInput: '',
      dataList: [],
      showDataList: [],
      checkDataList: [],
      showCheckDataList: [],
      echoCheckDataCodeList: [],
      unmatchDataList: [],
      currentPage: 1,
      total: 0,
      selectOrderList: [],
      boundaries: null,
      ifShowLoading: false
    }
  },
  created() {},
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName(this.complexTableUid), this.complexTableUidCallback)
    document.addEventListener('mouseup', this.mouseup, { passive: false })
    this.boundaries = { boundariesElement: document.querySelector('#app') }
  },
  watch: {
    input: {
      handler(newInput) {
        // 输入框内容改变事件
        this.inputContentChange()
        if (newInput === '' || newInput === undefined || newInput === null) return
        const echoList = newInput.split('、')
        // 数据还没加载出来
        if (this.showDataList.length === 0) return
        this.checkDataList.splice(0, this.checkDataList.length)
        this.unmatchDataList.splice(0, this.unmatchDataList.length)
        // 匹配原始数据中的值
        for (let i = 0, length = this.dataList.length; i < length; i++) {
          const dataListData = this.dataList[i]
          // 如果是已经勾选的，则参与不匹配
          const index = this.checkDataList.findIndex(checkData => {
            return checkData[this.dataCodeFiled] === dataListData[this.dataCodeFiled]
          })
          if (index !== -1) continue
          // 如果匹配到了，则加入到checkDataList中
          if (echoList.findIndex(item => item === dataListData[this.dataNameFiled]) === -1) continue
          this.checkDataList.push(dataListData)
        }
        // 过滤出未匹配的数据
        this.unmatchDataList = echoList.filter(item => !this.checkDataList.map(item1 => item1.name).includes(item))
        echoList.splice(0, echoList.length)
        this.stateUpdate()
        this.$nextTick(() => {
          // 排序问题
          this.checkDataList.splice(0, this.checkDataList.length)
          for (let i = 0, length = this.showCheckDataList.length; i < length; i++) {
            this.checkDataList.push(this.showCheckDataList[i])
          }
        })
      },
      immediate: true
    },
    searchInput() {
      if (this.popoverVisible) this.search(this.searchInput)
      if (this.searchInput === undefined || this.searchInput === null || this.searchInput === '') return (this.total = this.dataList.length)
      let total = 0
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        const dataListData = this.dataList[i]
        if (dataListData[this.dataNameFiled].indexOf(this.searchInput) !== -1) {
          total++
        } else if (dataListData.msDataUpName !== undefined && dataListData.msDataUpName !== null && dataListData.msDataUpName !== '' && dataListData.msDataUpName.indexOf(this.searchInput) !== -1) {
          total++
        } else if (dataListData[this.dataPyxNameFiled] !== undefined && dataListData[this.dataPyxNameFiled] !== null && dataListData[this.dataPyxNameFiled] !== '' && dataListData[this.dataPyxNameFiled].toUpperCase().indexOf(this.searchInput.toUpperCase()) !== -1) {
          total++
        } else if (dataListData.msDataUpPyxName !== undefined && dataListData.msDataUpPyxName !== null && dataListData.msDataUpPyxName !== '' && dataListData.msDataUpPyxName.toUpperCase().indexOf(this.searchInput.toUpperCase()) !== -1) {
          total++
        }
      }
      this.total = total
    },
    dataList: {
      handler(dataList) {
        //数据加载好关闭loading
        const state = !this.ifLoading || dataList === undefined || dataList === null || !dataList.length
        if (!state) this.ifShowLoading = false

        this.showCheckDataList.splice(0, this.showCheckDataList.length)
        for (let i = 0, length = this.dataList.length; i < length; i++) {
          const dataListData = this.dataList[i]
          if (!dataListData.msChecked) continue
          if (!this.selectOrderList.includes(dataListData)) this.selectOrderList.push(dataListData)
        }
        this.selectOrderList = this.selectOrderList.filter(item => item.msChecked === true)
        if (this.maxSelectCount === 0) return (this.showCheckDataList = [...this.selectOrderList])
        for (let i = 0, length = this.selectOrderList.length - this.maxSelectCount; i < length; i++) {
          this.selectOrderList[i].msChecked = false
          this.selectOrderList.splice(0, i)
        }
        this.showCheckDataList = [...this.selectOrderList]
      },
      deep: true,
      immediate: true
    },
    popoverVisible(visible) {
      if (!this.ifLoading || this.dataList === undefined || this.dataList === null || this.dataList.length) return
      if (visible) return (this.ifShowLoading = true)
      this.ifShowLoading = false
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    complexTableStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    popoverSelectStyle() {
      return `width: ${this.offsetWidth}px !important;`
    }
  },
  methods: {
    // 监听组件宽高
    complexTableUidCallback(offsetWidth) {
      this.offsetWidth = offsetWidth < 600 ? 600 : offsetWidth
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
    // 线形，第一级
    linearDataListTableFisrt(linearDataCopyList, dataList) {
      const linearDataCopyListDeleteList = []
      for (let i = 0, length = linearDataCopyList.length; i < length; i++) {
        const linearDataCopyListData = linearDataCopyList[i]
        if (linearDataCopyListData[this.dataUpCodeFiled] !== undefined && linearDataCopyListData[this.dataUpCodeFiled] !== null && linearDataCopyListData[this.dataUpCodeFiled] !== '' && linearDataCopyListData[this.dataUpCodeFiled] !== linearDataCopyListData[this.dataCodeFiled]) continue
        linearDataCopyListData.msChecked = false
        linearDataCopyListData.msDataUpName = ''
        linearDataCopyListData.msDataUpPyxName = ''
        dataList.push(linearDataCopyListData)
        linearDataCopyListDeleteList.push(linearDataCopyListData[this.dataCodeFiled])
      }
      if (linearDataCopyListDeleteList.length === 0) return
      const linearDataCopyListFilter = linearDataCopyList.filter(item => linearDataCopyListDeleteList.indexOf(item[this.dataCodeFiled]) === -1)
      linearDataCopyList.splice(0, linearDataCopyList.length)
      for (let i = 0, length = linearDataCopyListFilter.length; i < length; i++) {
        linearDataCopyList.push(linearDataCopyListFilter[i])
      }
      linearDataCopyListDeleteList.splice(0, linearDataCopyListDeleteList.length)
      linearDataCopyListFilter.splice(0, linearDataCopyListFilter.length)
    },
    // 线形，子级
    linearDataListTableChild(linearDataCopyList, dataList) {
      const linearDataCopyListDeleteList = []
      for (let i = 0, length = dataList.length; i < length; i++) {
        const dataListData = dataList[i]
        if (this.ifParentCanSelect) this.dataList.push(dataListData)
        for (let j = 0, jLength = linearDataCopyList.length; j < jLength; j++) {
          const linearDataCopyListData = linearDataCopyList[j]
          if (dataListData[this.dataCodeFiled] !== linearDataCopyListData[this.dataUpCodeFiled]) continue
          linearDataCopyListData.msChecked = false
          linearDataCopyListData.msDataUpName = dataListData[this.dataNameFiled]
          linearDataCopyListData.msDataUpPyxName = dataListData[this.dataPyxNameFiled]
          this.dataList.push(linearDataCopyListData)
          linearDataCopyListDeleteList.push(linearDataCopyListData[this.dataCodeFiled])
        }
        if (linearDataCopyListDeleteList.length === 0) continue
        const linearDataCopyListFilter = linearDataCopyList.filter(item => linearDataCopyListDeleteList.indexOf(item[this.dataCodeFiled]) === -1)
        linearDataCopyList.splice(0, linearDataCopyList.length)
        for (let i = 0, length = linearDataCopyListFilter.length; i < length; i++) {
          linearDataCopyList.push(linearDataCopyListFilter[i])
        }
        linearDataCopyListDeleteList.splice(0, linearDataCopyListDeleteList.length)
        linearDataCopyListFilter.splice(0, linearDataCopyListFilter.length)
      }
      linearDataCopyList.splice(0, linearDataCopyList.length)
      dataList.splice(0, dataList.length)
    },
    // 显示第几页的table列表
    showPageDataList(currentPage) {
      this.search(this.searchInput, currentPage)
    },
    // 回显
    echoCheckDataList() {
      this.input = ''
      this.search('')
      if (this.dataList.length === 0) return
      // 选中
      this.checkDataList.splice(0, this.checkDataList.length)
      for (let i = 0, length = this.echoCheckDataCodeList.length; i < length; i++) {
        const dataListFindData = this.dataList.find(data => {
          return data[this.dataCodeFiled] === this.echoCheckDataCodeList[i]
        })
        if (dataListFindData === undefined || dataListFindData === null) continue
        this.checkDataList.push(dataListFindData)
      }
      this.stateUpdate()
      this.input = this.checkDataList.map(checkData => checkData[this.dataNameFiled]).join('、')
      // 搜索触发过滤
      this.$nextTick(() => this.search(''))
    },
    // popover显示
    popoverShow() {
      if (this.ifReadonly) this.$refs[this.searchRef] && this.$refs[this.searchRef].focus()
    },
    // popover隐藏
    popoverHide() {
      this.search('')
      this.stateUpdate()
      this.$refs[this.checkScrollbarRef] && this.$refs[this.checkScrollbarRef].scrollTop(-280)
      this.selectOrderList.splice(0, this.selectOrderList.length)
    },
    // 状态更新
    stateUpdate() {
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        const dataListData = this.dataList[i]
        if (dataListData.msChecked) dataListData.msChecked = false
      }
      for (let i = 0, length = this.checkDataList.length; i < length; i++) {
        this.checkDataList[i].msChecked = true
      }
    },
    // 搜索
    search(searchInput, currentPage) {
      this.searchInput = searchInput
      this.currentPage = currentPage === undefined ? 1 : currentPage
      this.showDataList.splice(0, this.showDataList.length)
      let count = 0
      const countStart = (this.currentPage - 1) * this.pageSize
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        if (count >= countStart + this.pageSize) break
        const dataListData = this.dataList[i]
        if (searchInput === undefined || searchInput === null || searchInput === '') {
          if (count >= countStart) this.showDataList.push(dataListData)
          count++
        } else if (dataListData[this.dataNameFiled].indexOf(searchInput) !== -1) {
          if (count >= countStart) this.showDataList.push(dataListData)
          count++
        } else if (dataListData.msDataUpName !== undefined && dataListData.msDataUpName !== null && dataListData.msDataUpName !== '' && dataListData.msDataUpName.indexOf(searchInput) !== -1) {
          if (count >= countStart) this.showDataList.push(dataListData)
          count++
        } else if (dataListData[this.dataPyxNameFiled] !== undefined && dataListData[this.dataPyxNameFiled] !== null && dataListData[this.dataPyxNameFiled] !== '' && dataListData[this.dataPyxNameFiled].toUpperCase().indexOf(searchInput.toUpperCase()) !== -1) {
          if (count >= countStart) this.showDataList.push(dataListData)
          count++
        } else if (dataListData.msDataUpPyxName !== undefined && dataListData.msDataUpPyxName !== null && dataListData.msDataUpPyxName !== '' && dataListData.msDataUpPyxName.toUpperCase().indexOf(searchInput.toUpperCase()) !== -1) {
          if (count >= countStart) this.showDataList.push(dataListData)
          count++
        }
      }
    },
    // 清空内容
    iconClick(e) {
      if (!(!this.disabled && this.clearable && this.input)) return
      e.stopPropagation()
      if (this.ifClearNotice) return this.$emit('eventWillClear')
      this.setClear(true)
    },
    // 确认
    confirm() {
      this.checkDataList = []
      for (let i = 0, length = this.showCheckDataList.length; i < length; i++) {
        this.checkDataList.push(this.showCheckDataList[i])
      }
      const newInputList = Array.from(new Set([...this.unmatchDataList, ...this.checkDataList.map(checkData => checkData[this.dataNameFiled])]))
      const inputList = this.input.split('、')
      newInputList.sort((x, y) => {
        const indexX = inputList.indexOf(x)
        const indexY = inputList.indexOf(y)
        return (indexX !== -1 ? indexX : Infinity) - (indexY !== -1 ? indexY : Infinity)
      })

      this.input = newInputList.join('、')
      this.popoverVisible = false
      this.$emit('eventConfirm')
    },
    // 设置线形数据集合
    setLinearDataList(linearDataList) {
      if (linearDataList === undefined || linearDataList === null || linearDataList === '') return
      // 深拷贝集合，不动外部的集合
      const linearDataCopyList = JSON.parse(JSON.stringify(linearDataList)) || []
      this.dataList.splice(0, this.dataList.length)
      // 找出第一级
      const dataList = []
      // 线形，第一级
      this.linearDataListTableFisrt(linearDataCopyList, dataList)
      // 线形，子级
      this.linearDataListTableChild(linearDataCopyList, dataList)
      // 清零临时数据
      linearDataCopyList.splice(0, linearDataCopyList.length)
      dataList.splice(0, dataList.length)
      // 页数相关
      this.currentPage = 1
      this.total = this.dataList.length
      // 显示第几页的列表，第一页
      this.showPageDataList(1)
      // 回显
      this.echoCheckDataList()
    },
    // 设置集合回显
    setEchoCheckDataCodeList(echoCheckDataCodeList) {
      this.echoCheckDataCodeList.splice(0, this.echoCheckDataCodeList.length)
      // 如果回显集合大于最大可选条数 从后面取值
      if (this.maxSelectCount !== 0 && echoCheckDataCodeList.length > this.maxSelectCount) {
        echoCheckDataCodeList.splice(0, echoCheckDataCodeList.length - this.maxSelectCount)
      }
      for (let i = 0, length = echoCheckDataCodeList.length; i < length; i++) {
        this.echoCheckDataCodeList.push(echoCheckDataCodeList[i])
      }
      // 回显
      this.echoCheckDataList()
    },
    // 通过文本额外匹配勾选
    setMatchText(matchText) {
      // 入参是个空的，直接不匹配、不处理
      if (matchText === undefined || matchText === null || matchText === '') return
      // 数据还没加载出来，也不处理
      if (this.dataList.length === 0) return
      // 匹配原始数据中的值
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        const dataListData = this.dataList[i]
        // 如果是已经勾选的，则参与不匹配
        const index = this.checkDataList.findIndex(checkData => {
          return checkData[this.dataCodeFiled] === dataListData[this.dataCodeFiled]
        })
        if (index !== -1) continue
        // 如果匹配到了，则加入到checkDataList中
        if (matchText.indexOf(dataListData[this.dataNameFiled]) === -1) continue
        this.checkDataList.push(dataListData)
      }
      this.stateUpdate()
      this.$nextTick(() => {
        // 排序问题
        this.checkDataList.splice(0, this.checkDataList.length)
        for (let i = 0, length = this.showCheckDataList.length; i < length; i++) {
          this.checkDataList.push(this.showCheckDataList[i])
        }
        // 输入框文本显示内容重新赋值
        this.input = this.checkDataList.map(checkData => checkData[this.dataNameFiled]).join('、')
      })
    },
    // 获取选中的集合
    getCheckDataList() {
      const checkDataList = JSON.parse(JSON.stringify(this.checkDataList)) || []
      for (let i = 0, length = checkDataList.length; i < length; i++) {
        const checkDataListData = checkDataList[i]
        delete checkDataListData.msChecked
        delete checkDataListData.msDataUpName
        delete checkDataListData.msDataUpPyxName
      }
      return checkDataList
    },
    // 设置input
    setInput(input) {
      if (input === undefined || input === null || input === '') return (this.input = '')
      this.input = input
    },
    // 获取input
    getInput() {
      return this.input
    },
    // 确认清除
    setClear(ifEvent) {
      this.checkDataList = []
      this.unmatchDataList = []
      this.input = ''
      this.search('')
      this.stateUpdate()
      if (ifEvent === undefined || ifEvent) this.$emit('eventConfirm')
    },
    // 输入框内容改变事件
    inputContentChange() {
      this.$emit('eventInputContentChange')
    }
  },
  beforeDestroy() {
    this.dataList = []
    this.showDataList = []
    this.checkDataList = []
    this.showCheckDataList = []
    this.echoCheckDataCodeList = []
    this.selectOrderList = []
    this.unmatchDataList = []
    document.removeEventListener('mouseup', this.mouseup, { passive: false })
  }
}
</script>

<style lang="less" scoped>
.ms-popover {
  .ms-popover-select-search {
    width: 100% !important;
    padding: var(--complexPopoverSelectSearchPadding) !important;
    .ms-input {
      width: 100% !important;
    }
  }
  .ms-popover-select-content {
    display: flex !important;
    height: var(--complexPopoverSelectContentHeight) !important;
    margin-top: var(--complexPopoverSelectContentMarginTop) !important;
    &-left {
      position: relative !important;
      flex: var(--complexPopoverSelectContentLeftFlex) !important;
      width: var(--complexPopoverSelectContentLeftWidth) !important;
      height: 100% !important;
      padding-top: var(--complexPopoverSelectContentLeftPaddingTop) !important;
      background: var(--complexPopoverSelectContentLeftBgColor) !important;
      box-shadow: var(--complexPopoverSelectContentLeftBoxShadow) !important;
      /deep/.ms-table thead tr th .cell {
        line-height: var(--complexPopoverSelectContentLeftTableLineHeight) !important;
      }
      /deep/.ms-table .el-table__body tr td:last-child .cell {
        overflow: hidden !important;
      }
    }
    &-right {
      flex: var(--complexPopoverSelectContentRightFlex) !important;
      width: var(--complexPopoverSelectContentRightWidth) !important;
      height: 100% !important;
      background: var(--complexPopoverSelectContentRightBgColor) !important;
      box-shadow: var(--complexPopoverSelectContentRightBoxShadow) !important;
      &-check {
        width: calc(100% - 1px) !important;
        height: var(--complexPopoverSelectContentRightCheckHeight) !important;
        padding-left: var(--complexPopoverSelectContentRightCheckPaddingLeft) !important;
        margin: var(--complexPopoverSelectContentRightCheckMargin) !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: var(--complexPopoverSelectContentRightCheckFontSize) !important;
        font-weight: var(--complexPopoverSelectContentRightCheckFontWeight) !important;
        line-height: var(--complexPopoverSelectContentRightCheckLineHeight) !important;
        color: var(--complexPopoverSelectContentRightCheckColor) !important;
        background: var(--complexPopoverSelectContentRightCheckBgColor) !important;
        box-shadow: var(--complexPopoverSelectContentRightCheckBoxShadow) !important;
      }
      &-item {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        width: 100% !important;
        height: var(--complexPopoverSelectContentRightItemHeight) !important;
        padding-right: var(--complexPopoverSelectContentRightItemPaddingRight) !important;
        padding-left: var(--complexPopoverSelectContentRightItemPaddingLeft) !important;
        & > div {
          margin-right: var(--complexPopoverSelectContentRightItemDivMarginRight) !important;
          overflow: hidden !important;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
          font-size: var(--complexPopoverSelectContentRightItemDivFontSize) !important;
          font-weight: var(--complexPopoverSelectContentRightItemDivFontWeight) !important;
          line-height: var(--complexPopoverSelectContentRightItemDivLineHeight) !important;
          color: var(--complexPopoverSelectContentRightItemDivColor) !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
        }
      }
    }
  }
  .ms-popover-select-footer {
    position: relative !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    width: 100% !important;
    height: var(--complexPopoverSelectFooterHeight) !important;
    padding-right: var(--complexPopoverSelectFooterPaddingRight) !important;
    background: var(--complexPopoverSelectFooterBgColor) !important;
    box-shadow: var(--complexPopoverSelectFooterBoxShadow) !important;
    .ms-button {
      padding: var(--complexPopoverSelectFooterButtonPadding) !important;
    }
  }
}
.ms-complex-table-loading {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
}
</style>

<style lang="less"></style>
