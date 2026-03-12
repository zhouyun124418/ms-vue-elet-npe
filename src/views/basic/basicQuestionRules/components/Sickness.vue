<template>
  <div class="inspection-sickness-index">
    <el-dialog custom-class="ms-dialog" title="选择阳性指征" width="680px" :visible.sync="visible" :close-on-click-modal="false" v-el-drag>
      <div :class="'ms-complex-table ' + complexTableUid" :style="complexTableStyle">
        <div class="ms-popover-select-search">
          <el-input class="ms-input" :ref="searchRef" v-model="searchInput" :placeholder="placeholder" clearable></el-input>
        </div>
        <div class="ms-popover-select-content">
          <div class="ms-popover-select-content-left">
            <el-table class="ms-table has-height" style="width: 100%;" max-height="360" @row-click="row => (row.msChecked = !row.msChecked)" row-key="sicknesCode" :data="showDataList" border stripe>
              <el-table-column label="选择" width="54" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.msChecked" @click.native.stop=""></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column prop="msDataUpName" :label="tableUpName" header-align="left" align="left" show-overflow-tooltip></el-table-column>
              <el-table-column prop="sicknesName" :label="tableSelfName" header-align="left" align="left" show-overflow-tooltip></el-table-column>
            </el-table>
          </div>
          <div class="ms-popover-select-content-right">
            <div class="ms-popover-select-content-right-check">已选（{{ showCheckDataList.length }}）</div>
            <ms-scrollbar-y style="height: 280px;" :ref="checkScrollbarRef">
              <div class="ms-popover-select-content-right-item" v-for="(item, index) in showCheckDataList" :key="index">
                <el-tooltip :content="item.sicknesName" placement="top-start" :enterable="false">
                  <div>{{ item.sicknesName }}</div>
                </el-tooltip>
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="item.msChecked = false"></el-button>
              </div>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="ms-popover-select-footer">
          <el-pagination class="ms-pagination" @current-change="showPageDataList" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
          <div>
            <el-button class="ms-button ms-button-secondary-28" @click="visible = false">取消</el-button>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm()">确认</el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'SicknessIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '679' },
    placeholder: { type: String, required: false, default: '关键词检索' },
    clearable: { type: Boolean, required: false, default: true },
    ifClearNotice: { type: Boolean, required: false, default: false },
    ifParentCanSelect: { type: Boolean, required: false, default: false },
    tableUpName: { type: String, required: false, default: '所属系统' },
    tableSelfName: { type: String, required: false, default: '名称' },
    maxSelectCount: { type: Number, required: false, default: 0 }
  },
  data() {
    return {
      complexTableUid: 'complexTable_' + this.$msSystem.uuid(),
      searchRef: 'input_' + this.$msSystem.uuid(),
      checkScrollbarRef: 'check_' + this.$msSystem.uuid(),
      visible: false,
      ifClickPopoverOut: false,
      ifClickInputOut: false,
      offsetWidth: 0,
      searchInput: '',
      dataList: [],
      showDataList: [],
      checkDataList: [],
      showCheckDataList: [],
      echoCheckDataCodeList: [],
      pageSize: 12,
      currentPage: 1,
      total: 0,
      selectOrderList: [],
      sicknesList: []
    }
  },
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName(this.complexTableUid), this.complexTableUidCallback)
    document.addEventListener('mouseup', this.mouseup, { passive: false })
  },
  watch: {
    searchInput() {
      if (this.visible) this.search(this.searchInput)
      if (this.searchInput === undefined || this.searchInput === null || this.searchInput === '') return (this.total = this.dataList.length)
      let total = 0
      for (let i = 0, length = this.dataList.length; i < length; i++) {
        const dataListData = this.dataList[i]
        if (dataListData['sicknesName'].indexOf(this.searchInput) !== -1) {
          total++
        } else if (dataListData.msDataUpName !== undefined && dataListData.msDataUpName !== null && dataListData.msDataUpName !== '' && dataListData.msDataUpName.indexOf(this.searchInput) !== -1) {
          total++
        } else if (dataListData['pyxName'] !== undefined && dataListData['pyxName'] !== null && dataListData['pyxName'] !== '' && dataListData['pyxName'].toUpperCase().indexOf(this.searchInput.toUpperCase()) !== -1) {
          total++
        } else if (dataListData.msDataUpPyxName !== undefined && dataListData.msDataUpPyxName !== null && dataListData.msDataUpPyxName !== '' && dataListData.msDataUpPyxName.toUpperCase().indexOf(this.searchInput.toUpperCase()) !== -1) {
          total++
        }
      }
      this.total = total
    },
    dataList: {
      handler() {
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
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    complexTableStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    }
  },
  methods: {
    // 监听组件宽高
    complexTableUidCallback(offsetWidth) {
      this.offsetWidth = offsetWidth < 526 ? 526 : offsetWidth
    },

    // 只有同时点击popover和input之外，才会主动隐藏
    clickOut() {
      if (this.ifClickPopoverOut && this.ifClickInputOut) {
        this.visible = false
        this.ifClickPopoverOut = false
        this.ifClickInputOut = false
      }
    },
    // 鼠标抬起，重置clickout参数
    mouseup() {
      this.ifClickPopoverOut = false
      this.ifClickInputOut = false
    },
    // 线形，第一级
    linearDataListTableFisrt(linearDataCopyList, dataList) {
      const linearDataCopyListDeleteList = []
      for (let i = 0, length = linearDataCopyList.length; i < length; i++) {
        const linearDataCopyListData = linearDataCopyList[i]
        if (linearDataCopyListData['upSicknesCode'] !== undefined && linearDataCopyListData['upSicknesCode'] !== null && linearDataCopyListData['upSicknesCode'] !== '' && linearDataCopyListData['upSicknesCode'] !== linearDataCopyListData['sicknesCode']) continue
        linearDataCopyListData.msChecked = false
        linearDataCopyListData.msDataUpName = ''
        linearDataCopyListData.msDataUpPyxName = ''
        dataList.push(linearDataCopyListData)
        linearDataCopyListDeleteList.push(linearDataCopyListData['sicknesCode'])
      }
      if (linearDataCopyListDeleteList.length === 0) return
      const linearDataCopyListFilter = linearDataCopyList.filter(item => linearDataCopyListDeleteList.indexOf(item['sicknesCode']) === -1)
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
          if (dataListData['sicknesCode'] !== linearDataCopyListData['upSicknesCode']) continue
          linearDataCopyListData.msChecked = false
          linearDataCopyListData.msDataUpName = dataListData['sicknesName']
          linearDataCopyListData.msDataUpPyxName = dataListData['pyxName']
          this.dataList.push(linearDataCopyListData)
          linearDataCopyListDeleteList.push(linearDataCopyListData['sicknesCode'])
        }
        if (linearDataCopyListDeleteList.length === 0) continue
        const linearDataCopyListFilter = linearDataCopyList.filter(item => linearDataCopyListDeleteList.indexOf(item['sicknesCode']) === -1)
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
        } else if (dataListData['sicknesName'].indexOf(searchInput) !== -1) {
          if (count >= countStart) this.showDataList.push(dataListData)
          count++
        } else if (dataListData.msDataUpName !== undefined && dataListData.msDataUpName !== null && dataListData.msDataUpName !== '' && dataListData.msDataUpName.indexOf(searchInput) !== -1) {
          if (count >= countStart) this.showDataList.push(dataListData)
          count++
        } else if (dataListData['pyxName'] !== undefined && dataListData['pyxName'] !== null && dataListData['pyxName'] !== '' && dataListData['pyxName'].toUpperCase().indexOf(searchInput.toUpperCase()) !== -1) {
          if (count >= countStart) this.showDataList.push(dataListData)
          count++
        } else if (dataListData.msDataUpPyxName !== undefined && dataListData.msDataUpPyxName !== null && dataListData.msDataUpPyxName !== '' && dataListData.msDataUpPyxName.toUpperCase().indexOf(searchInput.toUpperCase()) !== -1) {
          if (count >= countStart) this.showDataList.push(dataListData)
          count++
        }
      }
    },
    // 确认
    confirm() {
      this.checkDataList.splice(0, this.checkDataList.length)
      for (let i = 0, length = this.showCheckDataList.length; i < length; i++) {
        this.checkDataList.push(this.showCheckDataList[i])
      }
      this.visible = false
      this.$emit('eventConfirm')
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
          return data['sicknesCode'] === this.echoCheckDataCodeList[i]
        })
        if (dataListFindData === undefined || dataListFindData === null) continue
        this.checkDataList.push(dataListFindData)
      }
      this.stateUpdate()
      this.input = this.checkDataList.map(checkData => checkData['sicknesName']).join('、')
      // 搜索触发过滤
      this.$nextTick(() => this.search(''))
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
          return checkData['sicknesCode'] === dataListData['sicknesCode']
        })
        if (index !== -1) continue
        // 如果匹配到了，则加入到checkDataList中
        if (matchText.indexOf(dataListData['sicknesName']) === -1) continue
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
        this.input = this.checkDataList.map(checkData => checkData['sicknesName']).join('、')
      })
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
      this.visible = true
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
    // 确认清除
    setClear(positindicationList) {
      this.checkDataList.splice(0, this.checkDataList.length)
      this.search('')
      this.stateUpdate()
      const sickReviewList = positindicationList.map(e => e.sicknesCode)
      if (this.sicknesList.length) {
        this.setLinearDataList(this.sicknesList)
        this.setEchoCheckDataCodeList(sickReviewList || [])
        return
      }
      // 获取阳性指征数据
      this.$msApiCache.currencyCacheValue(this, '/npe/getAllBasicSicknesList-0', false, CodeEnum.SICKNESSES.key, 'sicknesList', data => {
        this.sicknesList = data
        this.setLinearDataList(data)
        this.setEchoCheckDataCodeList(sickReviewList || [])
      })
    }
  },
  beforeDestroy() {
    this.dataList.splice(0, this.dataList.length)
    this.showDataList.splice(0, this.showDataList.length)
    this.checkDataList.splice(0, this.checkDataList.length)
    this.showCheckDataList.splice(0, this.showCheckDataList.length)
    this.echoCheckDataCodeList.splice(0, this.echoCheckDataCodeList.length)
    this.selectOrderList.splice(0, this.selectOrderList.length)
    document.removeEventListener('mouseup', this.mouseup, { passive: false })
  }
}
</script>

<style lang="less" scoped>
.inspection-sickness-index {
  .ms-popover-select-search {
    width: 100% !important;
    padding: 8px 12px 0 !important;
    .ms-input {
      width: 100% !important;
    }
  }
  .ms-popover-select-content {
    display: flex !important;
    height: 361px !important;
    margin-top: 7px !important;
    &-left {
      flex: 325 !important;
      width: 0 !important;
      height: 100% !important;
      padding-top: 1px !important;
      background: #fff !important;
      box-shadow: 0 1px 0 0 #c6cfde inset !important;
      /deep/.ms-table thead tr th .cell {
        line-height: 30px !important;
      }
      /deep/.ms-table .el-table__body tr td:last-child .cell {
        overflow: hidden !important;
      }
    }
    &-right {
      flex: 201 !important;
      width: 0 !important;
      height: 100% !important;
      background: #fff !important;
      box-shadow: 1px 1px 0 0 #c6cfde inset !important;
      &-check {
        width: calc(100% - 1px) !important;
        height: 30px !important;
        padding-left: 12px !important;
        margin: 1px 0 0 1px !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        line-height: 30px !important;
        color: #000 !important;
        background: #fff !important;
        box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1), 0 -1px 0 0 #d3dce6 inset !important;
      }
      &-item {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        width: 100% !important;
        height: 26px !important;
        padding-right: 25px !important;
        padding-left: 9px !important;
        & > div {
          margin-right: 11px !important;
          overflow: hidden !important;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
          font-size: 12px !important;
          font-weight: 400 !important;
          line-height: 12px !important;
          color: #202937 !important;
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
    height: 44px !important;
    padding-right: 12px !important;
    background: #fff !important;
    box-shadow: 0 -2px 5px 0 rgba(0, 0, 0, 0.1) !important;
    .ms-button {
      padding: 0 14px !important;
    }
  }
}
</style>

<style lang="less"></style>
