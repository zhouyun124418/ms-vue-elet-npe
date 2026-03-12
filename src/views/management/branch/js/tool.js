import { CodeEnum } from '@/assets/js/enum.js'

// 多选科室、获取科室有模板打印
const printPromptPromiseApi = that => {
  if (!that.olddeptId || (!that.olddeptId && !that.olddeptId.length)) return
  return new Promise(resolve => {
    that.$store.commit('ROUTER_LOADING', true)
    that.$msSystem.postJson(that.api + '/npe/checkDeptPrintParameter-1', { deptIdList: that.olddeptId }, true, true, data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return that.$msSystem.message(`${data.mess}`, 'error')
      resolve(data)
    })
  })
}

// 处理打印|导出数据传参
const handlerExportPdfParamer = (that, deptIdList, bool, type) => {
  const dataList = []
  for (let i = 0, len = that.checkedList.length; i < len; i++) {
    for (let k = 0, len1 = deptIdList.length; k < len1; k++) {
      const res = that.itemList.find(e => e.rid == deptIdList[k])
      const deptName = res?.deptName || ''
      dataList.push({ fileName: `${that.checkedList[i].bhkCode}_${that.checkedList[i].personName} _${deptName}`, params: { ridList: Array.of(that.checkedList[i].rid), deptIdList: Array.of(deptIdList[k]), ifPrint: bool, printTag: type } })
    }
  }
  const printList = {
    reportType: CodeEnum.REPORT_TYPE_28.key,
    requestmode: 'postJson',
    api: '/npe/printDeptReport-1',
    dataList: dataList
  }
  return printList
}

export default { printPromptPromiseApi, handlerExportPdfParamer }
