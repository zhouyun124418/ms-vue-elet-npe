import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'

let _this
// 设置that
const setThat = that => {
  _this = that
}

// 列选项
const tableHeaderList = () => {
  return [
    { prop: 'num', label: '序号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'bhkCode', label: '体检编号', width: '190', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'peMode', label: '登记方式', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'ifOut', label: '是否外出体检', width: '180', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'peType', label: '体检类型', width: '180', minWidth: '180', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
    { prop: 'rhkType', label: '复检类型', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'rcdUser', label: '登记人员', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
    { prop: 'rcdDate', label: '登记日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'personName', label: '人员姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
    { prop: 'sexName', label: '性别', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'idc', label: '证件号码', width: '200', minWidth: '160', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'mobileTel', label: '联系方式', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'bhkPassword', label: '查询密码', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'maritalStatusName', label: '婚姻状况', width: '140', minWidth: '140', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
    { prop: 'age', label: '年龄', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'birthday', label: '出生日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'labelNames', label: '人员标签', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'bhkschNames', label: '体检套餐', width: '140', minWidth: '140', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'benchPriceSum', label: '套餐原价', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'agreeAmountSum', label: '协议价格', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'progAgreeAmountSum', label: '应收金额', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'examinePurpose', label: '检查目的', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'amoutReceivableSum', label: '实收金额', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'itmBenchPriceSum', label: '原价', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'settStats', label: '结算状态', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'bhkitmcombiNames', label: '项目组合', width: '150', minWidth: '150', headerAlign: 'center', align: 'center' },
    { prop: 'peDate', label: '体检日期', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'perCrptName', label: '用人单位', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'workCrptName', label: '用工单位', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'orgName', label: '部门', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'workNum', label: '工号', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'workType', label: '工种', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'familyAddr', label: '家庭住址', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'curAddrZoneCode', label: '现住址', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'certTypeName', label: '发证类别', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'expoRaHazards', label: '接触放射危害因素', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'hazards', label: '危害因素', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'expoHazards', label: '接触危害因素', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'workStateName', label: '在岗状态', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'rmk', label: '备注', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' }
  ]
}

// 工具栏按钮控制(业务)
const controlBtn = (layoutList, flag, ifInquiryComplete) => {
  for (let i = 0, len = layoutList.length; i < len; i++) {
    if (layoutList[i].name === 'xg' || layoutList[i].name === 'zjxg' || layoutList[i].name === 'rqxg' || layoutList[i].name === 'tsxg' || layoutList[i].name === 'tpgl' || layoutList[i].name === 'spxg' || layoutList[i].name === 'zjhxg') {
      layoutList[i].disabled = flag
    }
    // 问诊按钮特殊修改
    if (layoutList[i].name === 'gwwz') {
      layoutList[i].disabled = flag || !ifInquiryComplete ? true : false
    }
  }
}

// 工具栏按钮控制(批量处理)
const disabledBtn = (layoutList, flag) => {
  // 没有选择人员、按钮功能禁用
  for (let i = 0, len = layoutList.length; i < len; i++) {
    if (layoutList[i].name === 'sc' || layoutList[i].name === 'dc' || layoutList[i].name === 'xm' || layoutList[i].name === 'sf' || layoutList[i].name === 'tcxf' || layoutList[i].name === 'dy' || layoutList[i].name === 'zpdc' || layoutList[i].name === 'bd') {
      if (layoutList[i].disabled === !flag) {
        layoutList[i].disabled = flag
      }
    }
  }
}

// 编辑
const editDialog = (that, refName, index) => {
  const bhkIdList = selectBhkId(that)
  if (!bhkIdList || !bhkIdList.length) return
  that.$refs[refName].setShow(index, bhkIdList)
}

// 套餐修复api提交
const requestPackageUpdate = (that, rid) => {
  that.$store.commit('ROUTER_LOADING', true)
  return new Promise((resolve, reject) => {
    that.$msSystem.postJson(that.api + '/npe/updatePackageContent-1', { rid }, true, true, res => {
      that.$store.commit('ROUTER_LOADING', false)
      resolve(res)
    })
  })
}

// 根据rid匹配出数据（包含父级）
const matchDataList = (hierarchicalData, bhkList) => {
  if (!bhkList) return []
  const newArr = []
  hierarchicalData.map(item => {
    item.children = item.children.filter(obj => bhkList.some(obj1 => obj.rid == obj1.rid))
    if (item.children && item.children.length) {
      newArr.push(item)
    }
  })
  return newArr
}

// 删除体检信息
const deleteBhkId = that => {
  const bhkIdList = selectBhkId(that)
  if (!bhkIdList || !bhkIdList.length) return
  delBhkIdList(that, bhkIdList)
}

// 根据体检信息id集合批量导出体检信息
const batchExport = that => {
  const bhkIdList = selectBhkId(that)
  if (!bhkIdList || !bhkIdList.length) return
  exportListUid(that, bhkIdList)
}

// 打印
const printer = (that, index) => {
  if (index === 1) {
    // 打印条码
    const bhkIdList = selectBhkId(that)
    if (!bhkIdList || !bhkIdList.length) return
    that.$refs['layoutBarcode'].setShow(bhkIdList)
  }
  if (index === 0) {
    // 判断流转单弹框是否打开
    Tools.getPrintModelList(that, Array.of(CodeEnum.REPORT_TYPE_18.key))
      .then(data => {
        if (data.length === 1) return printSheetBatch(that, data[0].rid)
        // 选择流转单模板（弹框）
        that.$refs.transferOrder.setShow()
      })
      .catch(err => {
        that.$msSystem.message(`${err.mess}`, 'error')
      })
  }
  if (index === 2) {
    // 检查单-职业
    // 判断检查单弹框是否打开
    Tools.getPrintModelList(that, Array.of(CodeEnum.REPORT_TYPE_42.key))
      .then(data => {
        if (data.length === 1) return printerChecklist(that, data[0].rid)
        // 选择检查单模板（弹框）
        that.$refs.checkOrderRef.setShow()
      })
      .catch(err => {
        that.$msSystem.message(`${err.mess}`, 'error')
      })
  }
}

// 打印流转单
const printSheetBatch = (that, printModel) => {
  // 打印流转单
  const printList = []
  that.selectedDataList.map(item => {
    printList.push({
      bhkCode: item.bhkCode,
      bhkId: item.rid
    })
  })
  if (!printList.length) return
  printSheet(printList, printModel, that.yulan ? 2 : 1)
}

// 打印流转单
const printSheet = async (printerList, printModel, type) => {
  await printSheetFastreport(printerList, printModel, type)
}

// 流转单打印接口-fastreport
const printSheetFastreport = (printerList, printModel, type) => {
  const params = []
  printerList.map(item => {
    params.push({
      params: {
        bhkIdList: Array.of(item.bhkId),
        printId: printModel,
        printTag: type
      }
    })
  })
  // 流转单
  const sheetPrintList = {
    reportType: CodeEnum.REPORT_TYPE_18.key,
    requestmode: 'postJson',
    api: '/npe/transferOrder-1',
    dataList: params
  }
  // 直接打印
  if (~~type === 1) return _this.$refs[`${_this.frprintSheet}`] && _this.$refs[`${_this.frprintSheet}`].noshowpreview(sheetPrintList)
  // 先预览-打印：流转单
  if (~~type === 2) return _this.$refs[`${_this.frprintSheet}`] && _this.$refs[`${_this.frprintSheet}`].showpreview(sheetPrintList)
}

// 打印条码
const printTube = async printerList => {
  await printTubeFastreport(printerList)
}

//条码打印-fastreport
const printTubeFastreport = printerList => {
  const params = []
  printerList.map(item => {
    params.push(item.bhkId)
  })
  // 条码
  const tubePrintList = {
    reportType: CodeEnum.REPORT_TYPE_19.key,
    requestmode: 'postJson',
    api: '/npe/getBarCodePrintPath-1',
    dataList: [{ params: { bhkId: printerList[0].bhkId, bhkIdList: params } }]
  }
  // 直接打印
  _this.$refs[`${_this.frprintTube}`] && _this.$refs[`${_this.frprintTube}`].noshowpreview(tubePrintList)
}

// 批量补打条码
const batchPrintTube = async (that, printerList) => {
  await batchPrintTubeFastreport(that, printerList)
}

// 批量打印条码-fastreport
const batchPrintTubeFastreport = (that, printerList) => {
  // 条码
  const tubePrintList = {
    reportType: CodeEnum.REPORT_TYPE_19.key,
    requestmode: 'postJson',
    api: '/npe/batchPrintBhkBarcode-1',
    dataList: []
  }
  // 批量打印条码
  tubePrintList.dataList.push({
    uid: '',
    name: '',
    chinesename: '',
    params: { barCodeList: printerList, reportType: CodeEnum.REPORT_TYPE_19.key }
  })
  // 直接打印
  that.$refs[`${that.frprintTube}`].noshowpreview(tubePrintList)
}

// 打印检查单-职业
const printerChecklist = (that, printModel) => {
  // 打印检查单-职业
  const printList = []
  that.selectedDataList.map(item => {
    printList.push({
      bhkCode: item.bhkCode,
      bhkId: item.rid
    })
  })
  if (!printList.length) return
  const type = that.yulan ? 2 : 1
  const params = []
  printList.map(item => {
    params.push(item.bhkId)
  })
  // 检查单-职业
  const sheetPrintList = {
    reportType: CodeEnum.REPORT_TYPE_42.key,
    requestmode: 'postJson',
    api: '/npe/checklistPrintData-1',
    dataList: [{ params: { bhkIdList: params, printId: printModel } }]
  }
  // 直接打印
  if (~~type === 1) return _this.$refs[`${_this.frprintSheet}`] && _this.$refs[`${_this.frprintSheet}`].noshowpreview(sheetPrintList)
  // 先预览-打印：检查单-职业
  if (~~type === 2) return _this.$refs[`${_this.frprintSheet}`] && _this.$refs[`${_this.frprintSheet}`].showpreview(sheetPrintList)
}

// 关闭子窗口提示信息
const promptInfo = that => {
  that.$msSystem
    .windowTop()
    .vm.$confirm(`子窗口有信息未保存，请确认是否关闭？`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      that.ifClose = true
      // 关闭主窗口tabs
      that.close()
      // 向子窗口传递要关闭主窗口的信息
      that.command()
    })
    .catch(() => {
      that.ifClose = false
    })
}

// 问诊查看、修改
const editGwwz = (that, data) => {
  // 判断是职业或放射问诊
  for (let i = 0; i < data.workInfoList.length; i++) {
    if (data.workInfoList[i].peType === CodeEnum.PE_PROFESSIONAL.key || data.workInfoList[i].peType === CodeEnum.PE_RADIATION.key) {
      // 职业、放射问诊
      that.$refs['inquiryDialogIndex'] && that.$refs['inquiryDialogIndex'].setDialog(data)
      break
    }
    if (data.workInfoList[i].peType === CodeEnum.PE_PUBLIC.key) {
      // 公卫问诊
      that.$refs['publicqnquiry'] && that.$refs['publicqnquiry'].showDialog(data)
      break
    }
  }
}

// 获取选择的体检信息rid
const selectBhkId = that => {
  if (!that.selectedDataList || !that.selectedDataList.length) return []
  const selectList = that.selectedDataList.map(item => item.rid)
  return selectList
}

// 特殊修改-职业转福利-二次弹框确认
const occupationToWel = that => {
  that.$msSystem
    .windowTop()
    .vm.$confirm(`职业转福利将删除人员职业相关信息、职业问诊信息、职业主检信息等，并且修改后无法恢复数据，请确认是否操作？`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-msgerror-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      // 确认职业转福利
      const bhkIdList = selectBhkId(that)
      if (!bhkIdList || !bhkIdList.length) return
      // 进度条
      that.$refs.occToWelfProgress.setShow(bhkIdList)
    })
    .catch(() => {})
}

// 特殊修改-危害因素删除
const delHazards = that => {
  that.$refs.hazardousRef.setShow(that.selectRow)
}

// 特殊修改-危害因素恢复
const recoverHazards = that => {
  that.$msSystem
    .windowTop()
    .vm.$confirm('请确认是否恢复危害因素, 部门、工号、工种到初始状态？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      that.$store.commit('ROUTER_LOADING', true)
      that.$msSystem.get(that.api + '/npe/specialRecovryBadrsn-1', { rid: that.selectRow.rid }, true, true, res => {
        that.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return that.$msSystem.message(`${res.mess}`, 'error')
        that.$msSystem.message(`${res.mess}`, 'success')
      })
    })
    .catch(() => {})
}

// 特殊修改-职业转福利api提交
const requestOccToWel = (that, rid) => {
  that.$store.commit('ROUTER_LOADING', true)
  return new Promise((resolve, reject) => {
    that.$msSystem.get(that.api + '/npe/convertOccupationToWel-1', { rid }, true, true, res => {
      that.$store.commit('ROUTER_LOADING', false)
      resolve(res)
    })
  })
}

// 检查单-职业
const printCheckOrder = printerList => {
  // 获取检查单-职业模板id
  _this.$msSystem.get(_this.api + '/npe/getParameterPrintList-1', {}, true, true, async res => {
    if (res.type == '00') {
      const printerlist = res.parameterPrintList || []
      const checkType = CodeEnum.REPORT_TYPE_42.key.split('_')[2]
      const arr1 = printerlist.filter(item => item.reportType == checkType)
      const checkOrderId = arr1.length === 1 ? arr1[0].rid : arr1.find(item => item.ifDefault)?.rid
      await printCheckOrderFastreport(printerList, checkOrderId)
    }
  })
}

// 检查单-职业-fastreport
const printCheckOrderFastreport = (printerList, checkOrderId) => {
  if (!checkOrderId) return _this.$msSystem.message(`没有检查单-职业模板`, 'error')
  const params = []
  printerList.map(item => {
    params.push(item.bhkId)
  })
  const tubePrintList = {
    reportType: CodeEnum.REPORT_TYPE_42.key,
    requestmode: 'postJson',
    api: '/npe/checklistPrintData-1',
    dataList: [{ params: { bhkIdList: params, printId: checkOrderId } }]
  }
  _this.$refs[`${_this.checkfrprintTube}`] && _this.$refs[`${_this.checkfrprintTube}`].noshowpreview(tubePrintList)
}

export default { setThat, tableHeaderList, controlBtn, disabledBtn, editDialog, requestPackageUpdate, matchDataList, deleteBhkId, batchExport, printer, printSheetBatch, printSheet, printerChecklist, printTube, batchPrintTube, promptInfo, editGwwz, selectBhkId, occupationToWel, requestOccToWel, delHazards, recoverHazards, printCheckOrder }

// 根据体检信息ID集合批量删除体检信息
const delBhkIdList = (that, bhkIdList) => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    bhkIdList: bhkIdList
  }
  that.$msSystem.postJson(that.api + '/npe/delBhkListByBhkIdList-1', data, true, true, delBhkIdListSuccess, that.error, that)
}

// 批量删除体检信息-获取删除失败的文件
const delBhkIdListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type == '00') {
    if (!data.failList || !data.failList.length) return that.eventSearch(true)
    that.$refs.layoutBatchFailure.setShow(3, data.failList)
  } else if (data.type == '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 获取体检信息导出UID
const exportListUid = (that, bhkIdList) => {
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    ridList: bhkIdList
  }
  that.$msSystem.postJson(that.api + '/npe/getBhkExportUid-1', data, true, true, exportListUidSuccess, that.error, that)
}

// 获取体检信息导出UID成功
const exportListUidSuccess = (data, that) => {
  if (data.type == '00') {
    // 导出体检信息
    downloadXlsxFile(that.api + `/npe/getBhkExport-0?uid=${data.uid}`, `体检信息${that.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, that)
  } else if (data.type == '99') {
    that.$store.commit('ROUTER_LOADING', false)
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

const downloadXlsxFile = (url, filename, that) => {
  const xhr = new XMLHttpRequest()
  xhr.open('GET', url, true)
  xhr.responseType = 'blob'
  xhr.onload = function() {
    if (xhr.status === 200) {
      const blob = new Blob([xhr.response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const urlObject = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = urlObject
      a.download = filename
      a.click()
      window.URL.revokeObjectURL(urlObject)
      that.$store.commit('ROUTER_LOADING', false)
    } else {
      that.$store.commit('ROUTER_LOADING', false)
    }
  }
  xhr.onerror = function() {
    that.$store.commit('ROUTER_LOADING', false)
  }
  xhr.send()
}
