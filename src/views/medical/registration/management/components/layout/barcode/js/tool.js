import { CodeEnum } from '@/assets/js/enum.js'
// 列选项
const tableHeaderList = () => {
  return [
    { prop: 'personName', label: '人员姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'barcode', label: '条码号', width: '130', minWidth: '130', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'itemNames', label: '项目组合', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, showOverFlowTooltip: true },
  ]
}
// 批量获取登记人员条码列表
const barcodeList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    bhkIdList: that.bhkIdList,
  }
  that.$msSystem.postJson(`${that.api}/npe/getBatchBhkBarcodeList-1`, data, true, true, barcodeListSuccess, that.error, that)
}

// 获取体检项目列表
const examDeptList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msApiCache.currencyCacheValue(that, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList', data => examDeptListSuccess(data, that))
}

// 获取分页数据
const currentPageList = (that, currentPage, allBarCodeList, clear) => {
  that.currentPage = currentPage
  that.total = allBarCodeList && allBarCodeList.length
  const barCodeList = allBarCodeList.slice((currentPage - 1) * that.pageSize, currentPage * that.pageSize)
  that.$refs[that.checkboxRef] && that.$refs[that.checkboxRef].setDataList(that.barCodeList, barCodeList, that.total, clear)
}

export default { tableHeaderList, barcodeList, examDeptList, currentPageList }

// 获取所选人员的条码组合
const barcodeListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type == '00') {
    data.barCodeList.map((item, index) => {
      item.rid = `${item.barcode}_${index}`
      return item
    })
    that.allBarCodeList = data.barCodeList || []
    // that.barCodeList = data.barCodeList.slice(0, that.pageSize)
    that.total = data.barCodeList && data.barCodeList.length
    that.$refs[that.checkboxRef] && that.$refs[that.checkboxRef].setDataList(that.barCodeList, data.barCodeList.slice(0, that.pageSize), that.total, true)
  } else if (data.type == '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 获取体检项目列表
const examDeptListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  // 处理体检项目列表
  if (!data.length) return
  that.filterExamDeptList = []
  that.examDeptList = data.filter(e => e.upBhkitmcombiCode && e.ifEnable)
  if (!that.examDeptList.length) return
  that.filterExamDeptList.push(...that.examDeptList)
}
