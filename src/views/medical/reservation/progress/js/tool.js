import ToolsA from '../../js/tool'

// 体检登记api提交
const request = that => {
  that.$store.commit('ROUTER_LOADING', true)
  return new Promise((resolve, reject) => {
    that.$msSystem.postJson(that.api + '/npe/addOrModifyBebhk-1', that.submitList[that.progressIndex], true, true, res => {
      that.$store.commit('ROUTER_LOADING', false)
      if (res.type === '00') {
        resolve(res)
      } else {
        reject(res.mess)
      }
    })
  })
}

// 打印流转单、条码 0流转单 1条码
const printer = that => {
  if (!that.printer.length) return

  // 预约单打印、预览
  if (!that.checkList.length) return
  if (that.checkList.indexOf(1) !== -1) {
    // 打印/打印模板
    ToolsA.printSheetFastreport(that.printer, that.msForm.printModel, 1)
  }
  if (that.checkList.indexOf(2) !== -1) {
    // 预览/打印模板
    ToolsA.printSheetFastreport(that.printer, that.msForm.printModel, 2)
  }
}

export default { request, printer }
