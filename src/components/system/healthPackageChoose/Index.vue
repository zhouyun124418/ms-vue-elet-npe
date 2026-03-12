<template>
  <div :class="'ms-complex ' + complexUid" :style="complexStyle">
    <el-popover class="ms-popover-select" popper-class="ms-popover" v-model="popoverVisible" @after-enter="popoverShow" @after-leave="popoverHide" placement="bottom-start" trigger="manual" :disabled="disabled" :popper-options="boundaries">
      <div :style="popoverSelectStyle" v-clickoutside="clickPopoverOut">
        <div class="ms-popover-select-search">
          <el-input class="ms-input" :ref="searchRef" v-model="searchInput" :placeholder="searchPlaceholder" clearable></el-input>
        </div>
        <div class="ms-popover-select-content">
          <div class="ms-popover-select-content-left">
            <ms-scrollbar-y style="height: 311px" :ref="treeScrollbarRef">
              <el-tree :class="'ms-tree' + treeClass + disabledHideTreeClass" :ref="treeRef" :data="showDataList" @check="treeCheckChange" @node-click="nodeClick" :filter-node-method="filterNodeMethod" node-key="rid" children="children" :check-on-click-node="canSelectAll" :check-strictly="ifStrictly" :show-checkbox="maxSelectCount !== 1" accordion>
                <template slot-scope="{ node, data }">
                  <!-- <el-tooltip :disabled="!node.label" :content="node.label" placement="top-start"> -->
                  <span :title="node.label" :style="{ color: data.color || '#000' }">{{ node.label }}</span>
                  <!-- </el-tooltip> -->
                </template>
              </el-tree>
            </ms-scrollbar-y>
            <div class="ms-complex-loading" v-if="ifShowLoading">
              <ms-loading :diameter="32" background="#4269f2"></ms-loading>
            </div>
          </div>
          <div class="ms-popover-select-content-right">
            <div class="ms-popover-select-content-right-check">已选（{{ showCheckDataList.length }}）</div>
            <ms-scrollbar-y style="height: 281px" :ref="checkScrollbarRef">
              <recycle-scroller pageMode :items="showCheckDataList" :key-field="dataCodeFiled" :item-size="26" :buffer="2000" v-slot="{ item, index, active }">
                <div v-if="active" class="ms-popover-select-content-right-item" :key="index">
                  <!-- <el-tooltip :content="item[dataNameFiled]" placement="top-start" :enterable="false"> -->
                  <div :title="item[dataNameFiled]">{{ item[dataNameFiled] }}</div>
                  <!-- </el-tooltip> -->
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="showCheckDataListDelete(index)" :disabled="item.disabled"></el-button>
                </div>
              </recycle-scroller>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="ms-popover-select-footer">
          <el-button class="ms-button ms-button-secondary-28" @click="popoverVisible = false">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm()">确认</el-button>
        </div>
      </div>
      <el-input class="ms-input" style="width: 100% !important" slot="reference" v-model="input" :placeholder="placeholder" readonly :disabled="disabled" v-clickoutside="clickInputOut" @click.native="clickInput">
        <i :class="`el-icon-arrow-up${popoverVisible ? ' is-reverse' : ''}${!disabled && clearable && input ? ' is-clearable' : ''}`" slot="suffix" icon="el-icon-arrow-up" @click="iconClick"></i>
      </el-input>
    </el-popover>
  </div>
</template>

<script>
import Clickoutside from 'ms-vue-element/src/utils/clickoutside'
export default {
  name: 'HealthPackageChooseIndex',
  directives: { Clickoutside },
  props: {
    innerWidth: { type: [String, Number], required: false, default: '526' },
    placeholder: { type: String, required: false, default: '请选择套餐' },
    searchPlaceholder: { type: String, required: false, default: '关键词检索' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    dataPyxNameFiled: { type: String, required: false, default: 'pyxName' },
    dataNameFiled: { type: String, required: false, default: 'progName' },
    dataCodeFiled: { type: String, required: false, default: 'rid' },
    dataUpCodeFiled: { type: String, required: false, default: 'upRid' },
    ifCanSelectAll: { type: Boolean, required: false, default: false },
    ifClearNotice: { type: Boolean, required: false, default: false },
    ifStrictly: { type: Boolean, required: false, default: false },
    maxSelectCount: { type: Number, required: false, default: 0 },
    needConfirmCustom: { type: Boolean, required: false, default: false },
    ifLoading: { type: Boolean, required: false, default: false },
    disabledHide: { type: Boolean, required: false, default: false },
    crptIdList: { type: Array, required: false, default: () => [] }
  },
  data() {
    return {
      api: this.$store.state.api,
      complexUid: 'complex_' + this.$msSystem.uuid(),
      searchRef: 'input_' + this.$msSystem.uuid(),
      treeScrollbarRef: 'tree_' + this.$msSystem.uuid(),
      treeRef: 'tree_' + this.$msSystem.uuid(),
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
      disabledDataCodeList: [],
      excludeCodeList: [],
      selectOrderList: [],
      boundaries: null,
      ifShowLoading: false,
      peTypeKesList: []
    }
  },
  created() {
    this.getCrptAndCurrencyBhkSchList()
  },
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName(this.complexUid), this.complexUidCallback)
    document.addEventListener('mouseup', this.mouseup, { passive: false })
    this.boundaries = { boundariesElement: document.querySelector('#app') }
  },
  watch: {
    searchInput() {
      if (this.popoverVisible) this.search(this.searchInput)
    },
    showCheckDataList: {
      handler() {
        // 删除selectOrderList中多余的
        const selectOrderListDeleteList = []
        for (let i = 0, length = this.selectOrderList.length; i < length; i++) {
          const selectOrderListData = this.selectOrderList[i]
          const index = this.showCheckDataList.findIndex(data => {
            return data[this.dataCodeFiled] === selectOrderListData
          })
          if (index !== -1) continue
          selectOrderListDeleteList.push(selectOrderListData)
        }
        if (selectOrderListDeleteList.length > 0) {
          this.selectOrderList = this.selectOrderList.filter(item => selectOrderListDeleteList.indexOf(item) === -1)
          selectOrderListDeleteList.splice(0, selectOrderListDeleteList.length)
        }
        // 新增selectOrderList中没有的
        for (let i = 0, length = this.showCheckDataList.length; i < length; i++) {
          const showCheckDataListData = this.showCheckDataList[i]
          const index = this.selectOrderList.findIndex(data => {
            return data === showCheckDataListData[this.dataCodeFiled]
          })
          if (index !== -1) continue
          this.selectOrderList.push(showCheckDataListData[this.dataCodeFiled])
        }
      },
      immediate: true,
      deep: true
    },
    selectOrderList: {
      handler() {
        if (this.maxSelectCount <= 0 || this.selectOrderList.length <= this.maxSelectCount) return
        // selectOrderList长度过长，则删除showCheckDataList
        const selectOrderListDeleteList = []
        const showCheckDataListDeleteList = []
        for (let i = 0, length = this.selectOrderList.length - this.maxSelectCount; i < length; i++) {
          const selectOrderListData = this.selectOrderList[i]
          const index = this.showCheckDataList.findIndex(data => {
            return data[this.dataCodeFiled] === selectOrderListData
          })
          if (index !== -1) showCheckDataListDeleteList.push(selectOrderListData)
          selectOrderListDeleteList.push(selectOrderListData)
        }
        if (selectOrderListDeleteList.length > 0) {
          this.selectOrderList = this.selectOrderList.filter(item => selectOrderListDeleteList.indexOf(item) === -1)
          selectOrderListDeleteList.splice(0, selectOrderListDeleteList.length)
        }
        if (showCheckDataListDeleteList.length > 0) {
          this.showCheckDataList = this.showCheckDataList.filter(item => showCheckDataListDeleteList.indexOf(item[this.dataCodeFiled]) === -1)
          showCheckDataListDeleteList.splice(0, showCheckDataListDeleteList.length)
        }
        this.checkedNodes(this.showCheckDataList)
      },
      immediate: true,
      deep: true
    },
    popoverVisible(visible) {
      if (!this.ifLoading || this.dataList === undefined || this.dataList === null || this.dataList.length) return
      if (visible) return (this.ifShowLoading = true)
      this.ifShowLoading = false
    },
    dataList: {
      handler(dataList) {
        if (!this.ifLoading || dataList === undefined || dataList === null || !dataList.length) return
        this.ifShowLoading = false
      },
      immediate: true,
      deep: true
    },
    crptIdList: {
      handler(v) {
        this.getCrptAndCurrencyBhkSchList()
      },
      deep: true
    }
  },
  computed: {
    complexStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    popoverSelectStyle() {
      return `width: ${this.offsetWidth}px !important;`
    },
    canSelectAll() {
      // 如果父子是不互相关联，则返回true
      if (this.ifStrictly) return true
      // 如果最大可选数量大于0，则返回false
      if (this.maxSelectCount > 0) return false
      // 否则，返回设置的值
      return this.ifCanSelectAll
    },
    treeClass() {
      return `${this.canSelectAll ? '' : ' ms-complex-tree-not-all'}`
    },
    disabledHideTreeClass() {
      return `${!this.disabledHide ? '' : ' ms-complex-tree-disabled-hide'}`
    },
    justLeaf() {
      // 如果不支持全选，则只能返回叶子节点
      if (!this.canSelectAll) return true
      // 如果父子是不互相关联的，则不限制只能返回叶子节点
      // 如果父子是互相关联的，则只能返回叶子节点
      return !this.ifStrictly
    }
  },
  methods: {
    getCrptAndCurrencyBhkSchList() {
      const data = { crptIdList: this.crptIdList }
      this.$msSystem.postJson(this.api + '/npe/getBhkschTreeList-1', data, true, true, this.getCrptAndCurrencyBhkSchListSuccess)
    },
    // 获取套餐
    getCrptAndCurrencyBhkSchListSuccess(data) {
      if (data.type === '00') {
        // 获取的套餐数据处理
        this.$nextTick(() => {
          this.handlerTree(data)
          this.ifDataLoaded = true
          if (this.matchText === '') return
          this.setMatchText(this.matchText)
          this.matchText = ''
        })
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    //套餐数据处理
    handlerTree(data) {
      const treeData = []
      const crpSchList = data.bhkschList || []
      crpSchList.forEach(e => {
        const subBhkschList = e.subBhkschList || []
        subBhkschList.forEach(i => {
          i.label = i[this.dataNameFiled]
        })
        treeData.push({
          label: e.name,
          [this.dataPyxNameFiled]: e.name,
          [this.dataNameFiled]: e.pyxName,
          children: subBhkschList
        })
      })
      this.showDataList = treeData
    },
    // 监听组件宽高
    complexUidCallback(offsetWidth) {
      this.offsetWidth = offsetWidth < 526 ? 526 : offsetWidth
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
    // 线形转树形第一级
    linearDataListTreeFisrt(dataList) {
      this.showDataList.splice(0, this.showDataList.length)
      const dataListDeleteList = []
      for (let i = 0, length = dataList.length; i < length; i++) {
        const dataListData = dataList[i]
        if (dataListData[this.dataUpCodeFiled] !== undefined && dataListData[this.dataUpCodeFiled] !== null && dataListData[this.dataUpCodeFiled] !== '' && dataListData[this.dataUpCodeFiled] !== dataListData[this.dataCodeFiled]) continue
        this.showDataList.push(dataListData)
        dataListDeleteList.push(dataListData[this.dataCodeFiled])
      }
      if (dataListDeleteList.length === 0) return
      const dataListFilter = dataList.filter(item => dataListDeleteList.indexOf(item[this.dataCodeFiled]) === -1)
      dataList.splice(0, dataList.length)
      for (let i = 0, length = dataListFilter.length; i < length; i++) {
        dataList.push(dataListFilter[i])
      }
      dataListDeleteList.splice(0, dataListDeleteList.length)
      dataListFilter.splice(0, dataListFilter.length)
    },
    // 线形转树形递归
    linearDataListTreeRecursion(showDataList, dataList) {
      const dataListDeleteList = []
      for (let i = 0, length = showDataList.length; i < length; i++) {
        const showDataListData = showDataList[i]
        for (let j = 0, jLength = dataList.length; j < jLength; j++) {
          const dataListData = dataList[j]
          if (showDataListData[this.dataCodeFiled] !== dataListData[this.dataUpCodeFiled]) continue
          if (showDataListData.children === undefined) showDataListData.children = []
          dataListData.dataLevelCode = showDataListData.dataLevelCode + '.' + dataListData[this.dataCodeFiled]
          showDataListData.children.push(dataListData)
          dataListDeleteList.push(dataListData[this.dataCodeFiled])
        }
        if (dataListDeleteList.length > 0) {
          const dataListFilter = dataList.filter(item => dataListDeleteList.indexOf(item[this.dataCodeFiled]) === -1)
          dataList.splice(0, dataList.length)
          for (let i = 0, length = dataListFilter.length; i < length; i++) {
            dataList.push(dataListFilter[i])
          }
          dataListDeleteList.splice(0, dataListDeleteList.length)
          dataListFilter.splice(0, dataListFilter.length)
        }
        if (showDataListData.children !== undefined) this.linearDataListTreeRecursion(showDataListData.children, dataList)
      }
    },
    // checked节点变化
    checkedNodes(checkDataList) {
      this.$nextTick(() => {
        this.$refs[this.treeRef] && this.$refs[this.treeRef].setCheckedNodes(checkDataList)
        this.treeCheckChange()
      })
    },
    // 回显
    echoCheckDataList() {
      this.input = ''
      this.search('')
      if (this.showDataList.length === 0) return
      // 禁选
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        const dataListData = this.dataList[i]
        dataListData.disabled = this.disabledDataCodeList.indexOf(dataListData[this.dataCodeFiled].toString()) !== -1
      }
      // 选中
      this.checkDataList.splice(0, this.checkDataList.length)
      for (let i = 0, length = this.echoCheckDataCodeList.length; i < length; i++) {
        const dataListFindData = this.dataList.find(data => {
          return data[this.dataCodeFiled] === this.echoCheckDataCodeList[i]
        })
        if (dataListFindData === undefined || dataListFindData === null) continue
        if (this.justLeaf && dataListFindData.children !== undefined && dataListFindData.children !== null && dataListFindData.children.length > 0) continue
        if (this.checkIfExcludeCode(dataListFindData)) continue
        this.checkDataList.push(dataListFindData)
      }
      this.checkedNodes(this.checkDataList)
      this.input = this.checkDataList.map(checkData => checkData[this.dataNameFiled]).join('、')
      // 搜索触发过滤
      this.$nextTick(() => this.search(''))
    },
    // 树形节点改变事件
    treeCheckChange() {
      this.showCheckDataList.splice(0, this.showCheckDataList.length)
      const showCheckDataList = (this.$refs[this.treeRef] && this.$refs[this.treeRef].getCheckedNodes(this.justLeaf)) || []
      for (let i = 0, length = showCheckDataList.length; i < length; i++) {
        this.showCheckDataList.push(showCheckDataList[i])
      }
      // 限制最大可选数量
      if (this.maxSelectCount <= 0 || this.showCheckDataList.length <= this.maxSelectCount) this.$forceUpdate()
    },
    // 树形节点点击事件
    nodeClick(node) {
      // 如果可以全选，则直接用自带的check-on-click-node属性
      if (this.canSelectAll) return
      // 如果有子节点，则退回
      if (node.children && node.children.length > 0) return
      // 判断是否已经被勾选
      const index = this.showCheckDataList.findIndex(showCheckData => {
        return showCheckData['rid'] === node.rid
      })
      // 如果没有被勾选，则勾选
      if (index === -1) {
        this.showCheckDataList.push(node)
      }
      // 如果已经被勾选，则取消勾选
      else {
        this.showCheckDataList.splice(index, 1)
      }
      // 限制最大可选数量
      if (this.maxSelectCount <= 0 || this.showCheckDataList.length <= this.maxSelectCount) this.checkedNodes(this.showCheckDataList)
    },
    // 树形节点过滤
    filterNodeMethod(query, data) {
      if (this.checkIfExcludeCode(data)) return false
      if (query === undefined || query === null || query === '') return true
      return data[this.dataNameFiled]?.indexOf(query) !== -1 || (this.dataPyxNameFiled !== undefined && this.dataPyxNameFiled !== null && this.dataPyxNameFiled !== '' && data[this.dataPyxNameFiled]?.toUpperCase().indexOf(query.toUpperCase()) !== -1)
    },
    // popover显示
    popoverShow() {
      this.$refs[this.searchRef] && this.$refs[this.searchRef].focus()
      this.$emit('visible-change', true)
    },
    // popover隐藏
    popoverHide() {
      this.search('')
      this.checkedNodes(this.checkDataList)
      this.$refs[this.treeScrollbarRef] && this.$refs[this.treeScrollbarRef].scrollTop(-311)
      this.$refs[this.checkScrollbarRef] && this.$refs[this.checkScrollbarRef].scrollTop(-281)
      this.$emit('visible-change', false)
    },
    // 搜索
    search(searchInput) {
      this.searchInput = searchInput
      this.$refs[this.treeRef] && this.$refs[this.treeRef].filter(this.searchInput)
      this.$refs[this.treeScrollbarRef] && this.$refs[this.treeScrollbarRef].scrollTop(-311)
    },
    // 删除选中项
    showCheckDataListDelete(index) {
      if (this.showCheckDataList.length <= index) return
      this.showCheckDataList.splice(index, 1)
      this.checkedNodes(this.showCheckDataList)
    },
    // 清空内容
    iconClick(e) {
      if (!(!this.disabled && this.clearable && this.input)) return
      e.stopPropagation()
      if (this.ifClearNotice) return this.$emit('eventWillClear')
      this.setClear()
    },
    // 确认
    confirm() {
      if (!this.needConfirmCustom) return this.finalConfirm()
      let input = ''
      const checkDataList = JSON.parse(JSON.stringify(this.showCheckDataList)) || []
      for (let i = 0, length = checkDataList.length; i < length; i++) {
        const checkDataListData = checkDataList[i]
        delete checkDataListData.label
        delete checkDataListData.dataLevelCode
      }
      input = checkDataList.map(checkData => checkData[this.dataNameFiled]).join('、')
      this.$emit('eventConfirmCustom', checkDataList, input)
    },
    // 最终确认
    finalConfirm() {
      this.input = ''
      this.checkDataList.splice(0, this.checkDataList.length)
      for (let i = 0, length = this.showCheckDataList.length; i < length; i++) {
        this.checkDataList.push(this.showCheckDataList[i])
      }
      this.input = this.checkDataList.map(checkData => checkData[this.dataNameFiled]).join('、')
      this.popoverVisible = false
      this.$emit('eventConfirm', this.checkDataList, this.input)
    },
    // 判断是否是排除项
    checkIfExcludeCode(data) {
      if (this.excludeCodeList.indexOf(data[this.dataCodeFiled]) !== -1) return true
      if (data.dataLevelCode && data.dataLevelCode.indexOf('.') !== -1) {
        const index = this.excludeCodeList.findIndex(excludeCode => {
          return data.dataLevelCode.indexOf(excludeCode + '.') === 0 || data.dataLevelCode.indexOf('.' + excludeCode + '.') !== -1 || data.dataLevelCode.indexOf('.' + excludeCode) === data.dataLevelCode.length - ('.' + excludeCode).length
        })
        if (index !== -1) return true
      }
      return false
    },
    // 设置线形数据集合
    setLinearDataList(linearDataList) {
      if (linearDataList === undefined || linearDataList === null || linearDataList === '') return
      // 深拷贝集合，不动外部的集合
      const linearDataCopyList = JSON.parse(JSON.stringify(linearDataList)) || []
      this.dataList.splice(0, this.dataList.length)
      const dataList = []
      for (let i = 0, length = linearDataCopyList.length; i < length; i++) {
        const linearDataCopyListData = linearDataCopyList[i]
        linearDataCopyListData.label = linearDataCopyListData[this.dataNameFiled]
        linearDataCopyListData.dataLevelCode = linearDataCopyListData[this.dataCodeFiled]
        this.dataList.push(linearDataCopyListData)
        dataList.push(linearDataCopyListData)
      }
      // 线形转树形第一级
      this.linearDataListTreeFisrt(dataList)
      // 线形转树形递归
      this.linearDataListTreeRecursion(this.showDataList, dataList)
      // 清零临时数据
      dataList.splice(0, dataList.length)
      // 回显
      this.echoCheckDataList()
    },
    // 设置过滤编码集合
    setExcludeCodeList(excludeCodeList) {
      this.excludeCodeList.splice(0, this.excludeCodeList.length)
      for (let i = 0, length = excludeCodeList.length; i < length; i++) {
        this.excludeCodeList.push(excludeCodeList[i])
      }
      this.input = ''
      this.search('')
      if (this.showDataList.length === 0) return
      const checkDataListDeleteList = []
      for (let i = 0, length = this.checkDataList.length; i < length; i++) {
        const checkDataListData = this.checkDataList[i]
        if (!this.checkIfExcludeCode(checkDataListData)) continue
        checkDataListDeleteList.push(checkDataListData[this.dataCodeFiled])
      }
      if (checkDataListDeleteList.length > 0) {
        this.checkDataList = this.checkDataList.filter(item => checkDataListDeleteList.indexOf(item[this.dataCodeFiled]) === -1)
        checkDataListDeleteList.splice(0, checkDataListDeleteList.length)
      }
      this.checkedNodes(this.checkDataList)
      this.input = this.checkDataList.map(checkData => checkData[this.dataNameFiled]).join('、')
    },
    // 设置禁用集合（必须在「设置集合回显」之前调用）
    setDisabledDataCodeList(disabledDataCodeList) {
      this.disabledDataCodeList.splice(0, this.disabledDataCodeList.length)
      for (let i = 0, length = disabledDataCodeList.length; i < length; i++) {
        this.disabledDataCodeList.push(disabledDataCodeList[i])
      }
    },
    // 设置集合回显
    setEchoCheckDataCodeList(echoCheckDataCodeList) {
      this.echoCheckDataCodeList.splice(0, this.echoCheckDataCodeList.length)
      for (let i = 0, length = echoCheckDataCodeList.length; i < length; i++) {
        this.echoCheckDataCodeList.push(echoCheckDataCodeList[i])
      }
      // 限制最大可选数量
      if (this.maxSelectCount > 0 && this.echoCheckDataCodeList.length > this.maxSelectCount) this.echoCheckDataCodeList.splice(0, this.echoCheckDataCodeList.length - this.maxSelectCount)
      // 回显
      this.echoCheckDataList()
    },
    // 通过文本额外匹配勾选
    setMatchText(matchText) {
      // 入参是个空的，直接不匹配、不处理
      if (matchText === undefined || matchText === null || matchText === '') return
      // 数据还没加载出来，也不处理
      if (this.showDataList.length === 0) return
      // 匹配原始数据中的值
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        const dataListData = this.dataList[i]
        // 如果只返回子节点数据，且存在子节点，则参与不匹配
        if (this.justLeaf && dataListData.children !== undefined && dataListData.children !== null && dataListData.children.length > 0) continue
        // 如果是在过滤集合中，则参与不匹配
        if (this.checkIfExcludeCode(dataListData)) continue
        // 如果是已经勾选的，则参与不匹配
        const index = this.checkDataList.findIndex(checkData => {
          return checkData[this.dataCodeFiled] === dataListData[this.dataCodeFiled]
        })
        if (index !== -1) continue
        // 如果匹配到了，则加入到checkDataList中
        if (matchText.indexOf(dataListData[this.dataNameFiled]) === -1) continue
        this.checkDataList.push(dataListData)
      }
      // 设置节点勾选
      this.checkedNodes(this.checkDataList)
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
        delete checkDataListData.label
        delete checkDataListData.dataLevelCode
      }
      return checkDataList
    },
    // 确认清除
    setClear() {
      // 保留禁选的
      const checkDataListDeleteList = []
      for (let i = 0, length = this.checkDataList.length; i < length; i++) {
        const checkDataListData = this.checkDataList[i]
        if (checkDataListData.disabled) continue
        checkDataListDeleteList.push(checkDataListData[this.dataCodeFiled])
      }
      if (checkDataListDeleteList.length > 0) {
        this.checkDataList = this.checkDataList.filter(item => checkDataListDeleteList.indexOf(item[this.dataCodeFiled]) === -1)
        checkDataListDeleteList.splice(0, checkDataListDeleteList.length)
      }
      this.input = this.checkDataList.map(checkData => checkData[this.dataNameFiled]).join('、')
      this.search('')
      this.checkedNodes(this.checkDataList)
      this.$emit('eventConfirm')
    }
  },
  beforeDestroy() {
    this.dataList.splice(0, this.dataList.length)
    this.showDataList.splice(0, this.showDataList.length)
    this.checkDataList.splice(0, this.checkDataList.length)
    this.showCheckDataList.splice(0, this.showCheckDataList.length)
    this.echoCheckDataCodeList.splice(0, this.echoCheckDataCodeList.length)
    this.disabledDataCodeList.splice(0, this.disabledDataCodeList.length)
    this.excludeCodeList.splice(0, this.excludeCodeList.length)
    this.selectOrderList.splice(0, this.selectOrderList.length)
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
      .ms-tree {
        margin: var(--complexPopoverSelectContentLeftTreeMargin) !important;
        &.ms-complex-tree-not-all {
          /deep/.el-checkbox {
            display: none !important;
          }
          /deep/ .is-leaf + .el-checkbox {
            display: flex !important;
          }
        }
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
    justify-content: flex-end !important;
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
.ms-complex-loading {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
}
/deep/.ms-complex-tree-disabled-hide.ms-tree .el-checkbox.is-disabled .el-checkbox__input.is-disabled {
  display: none !important;
}
</style>

<style lang="less"></style>
