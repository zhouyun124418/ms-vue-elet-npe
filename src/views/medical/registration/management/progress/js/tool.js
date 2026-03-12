import { CodeEnum } from '@/assets/js/enum.js'
import ToolsA from '../../js/tool'
// 从本地磁盘没有获取到在线参数配置时，请求在线参数的接口数据 // {"sheet":1,"tube":1}
const getStorePrintconfig = async that => {
  // 本地磁盘缓存(流转单)
  const arr = JSON.parse((await that.$msJsStore.getJsStore(CodeEnum.REGISTER_MANAGEMENT_PRINT_SHEET.key)) || '[]')
  // 本地磁盘缓存(条码)
  const barCode = JSON.parse((await that.$msJsStore.getJsStore(CodeEnum.REGISTER_MANAGEMENT_PRINT_BARCODE.key)) || null)
  // 默认优先使用本底磁盘缓存
  that.msForm.printCode = barCode || null
  if (arr.length) that.checkList = arr
}

// 设置本地磁盘缓存，存储上一次勾选的打印设置
const setDefaultPrintConfig = async that => {
  // 设置磁盘缓存
  await that.$msJsStore.addJsStore([{ key: CodeEnum.REGISTER_MANAGEMENT_PRINT_SHEET.key, value: JSON.stringify(that.checkList) }])
}

// 设置本地磁盘缓存，存储条码打印设置
const setDefaultPrintBarcodeConfig = async that => {
  // 设置磁盘缓存
  await that.$msJsStore.addJsStore([{ key: CodeEnum.REGISTER_MANAGEMENT_PRINT_BARCODE.key, value: JSON.stringify(that.msForm.printCode) }])
}

// 体检登记api提交
const request = that => {
  that.$store.commit('ROUTER_LOADING', true)
  if (that.submitList[that.progressIndex].labelList === '') {
    that.submitList[that.progressIndex].labelList = []
  }
  return new Promise((resolve, reject) => {
    that.$msSystem.postJson(that.api + '/npe/addOrModifyBhk-1', that.submitList[that.progressIndex], true, true, res => {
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
  // 条码打印
  if (that.msForm.printCode) {
    // 打印条码
    ToolsA.printTube(that.printer)
  }
  // 检查单-职业
  if (that.msForm.checkOrder) {
    ToolsA.printCheckOrder(that.printer)
  }
  // 流转单打印、预览
  if (!that.checkList.length) return
  if (that.checkList.indexOf(1) !== -1) {
    // 打印/打印模板
    ToolsA.printSheet(that.printer, that.msForm.printModel, 1)
  }
  if (that.checkList.indexOf(2) !== -1) {
    // 预览/打印模板
    ToolsA.printSheet(that.printer, that.msForm.printModel, 2)
  }
}

// 获取提交的数据体检类型是否包含职业|放射
const getPeType = submitList => {
  const workInfoList = submitList[0].workInfoList
  const index = workInfoList.findIndex(e => e.peType === CodeEnum.PE_PROFESSIONAL.key || e.peType === CodeEnum.PE_RADIATION.key)
  const flag = index !== -1 ? true : false
  return flag
}

export default { getStorePrintconfig, setDefaultPrintConfig, setDefaultPrintBarcodeConfig, request, printer, getPeType }
