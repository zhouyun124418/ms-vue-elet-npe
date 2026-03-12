import { CodeEnum } from '@/assets/js/enum.js'
let _this
// 设置that
const setThat = that => {
  _this = that
}
// 列选项
const tableHeaderList = () => {
  return [
    { prop: 'num', label: '序号', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'appoStats', label: '预约状态', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'tmpempMode', label: '预约方式', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'peType', label: '体检类型', width: '160', minWidth: '160', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
    { prop: 'importDate', label: '导入日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'appoPeDate', label: '预约日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'personName', label: '人员姓名', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
    { prop: 'sexName', label: '性别', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'idc', label: '证件号码', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'maritalStatusName', label: '婚姻状况', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
    { prop: 'age', label: '年龄', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'birthday', label: '出生日期', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
    { prop: 'orgName', label: '部门', width: '180', minWidth: '180', headerAlign: 'center', align: 'left', resizable: true, sortable: 'custom' },
    { prop: 'bhkSchNames', label: '体检套餐', width: '255', minWidth: '255', headerAlign: 'center', align: 'left', resizable: true },
    { prop: 'labelNames', label: '人员标签', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'mobileTel', label: '联系电话', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'rmk', label: '备注', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true }
  ]
}

// 工具栏按钮控制(业务)
const controlBtn = (layoutList, flag) => {
  for (let i = 0, len = layoutList.length; i < len; i++) {
    if (layoutList[i].name === 'xg' || layoutList[i].name === 'ckxq' || layoutList[i].name === 'zjhxg') {
      layoutList[i].disabled = flag
    }
  }
}

// 操作栏按钮控制
const disabledBtn = (layoutActionList, flag) => {
  // 没有选择人员、按钮功能禁用
  for (let i = 0, len = layoutActionList.length; i < len; i++) {
    if (layoutActionList[i].name === 'sc' || layoutActionList[i].name === 'dc' || layoutActionList[i].name === 'xm' || layoutActionList[i].name === 'sf' || layoutActionList[i].name === 'tcxf' || layoutActionList[i].name === 'chex' || layoutActionList[i].name === 'hf' || layoutActionList[i].name === 'dy') {
      if (layoutActionList[i].disabled === !flag) {
        layoutActionList[i].disabled = flag
      }
    }
  }
}

// 全选
const selectAll = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const param = {
    ...that.msForm,
    tmpempMode: that.msForm.tmpempMode.length ? that.msForm.tmpempMode.join(',') : '',
    peTypes: that.msForm.peTypes.length ? that.msForm.peTypes.join(',') : '',
    bhkschIds: that.msForm.bhkschIds.length ? that.msForm.bhkschIds.join(',') : '',
    appoStatss: that.msForm.appoStatss.length ? that.msForm.appoStatss.join(',') : '',
    settStatss: that.msForm.settStatss.length ? that.msForm.settStatss.join(',') : '',
    sexCodes: that.msForm.sexCodes.join(',')
  }
  for (const key in param) {
    if (!param[key] || key === 'currentPage') {
      delete param[key]
    }
  }
  that.$msSystem.get(that.api + '/npe/getBebhkListIdAll-1', param, true, true, selectAllSuccess, that.error, that)
}

// 检索
const search = (that, clear) => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const param = {
    ...that.msForm,
    tmpempMode: that.msForm.tmpempMode.length ? that.msForm.tmpempMode.join(',') : '',
    peTypes: that.msForm.peTypes.length ? that.msForm.peTypes.join(',') : '',
    bhkschIds: that.msForm.bhkschIds.length ? that.msForm.bhkschIds.join(',') : '',
    appoStatss: that.msForm.appoStatss.length ? that.msForm.appoStatss.join(',') : '',
    settStatss: that.msForm.settStatss.length ? that.msForm.settStatss.join(',') : '',
    sexCodes: that.msForm.sexCodes.join(',')
  }
  for (const key in param) {
    if (!param[key]) {
      delete param[key]
    }
  }
  that.$msSystem.get(that.api + '/npe/getBebhkList-1', param, true, true, searchSuccess, that.error, { that, clear })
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
    that.$msSystem.postJson(that.api + '/npe/updateBebhkPackage-1', { rid }, true, true, res => {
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
const deleteBhkId = (that, index) => {
  const bhkIdList = selectBhkId(that)
  if (!bhkIdList || !bhkIdList.length) return
  // 撤销、恢复、删除
  delBhkIdList(that, index, bhkIdList)
}

// 根据体检信息id集合批量导出体检信息
const batchExport = that => {
  const bhkIdList = selectBhkId(that)
  if (!bhkIdList || !bhkIdList.length) return
  exportListUid(that, bhkIdList)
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

// 获取选择的体检信息rid
const selectBhkId = that => {
  if (!that.selectedDataList || !that.selectedDataList.length) return []
  const selectList = that.selectedDataList.map(item => item.rid)
  return selectList
}

// 打印预约单
const printSheetBatch = async (that, printModel) => {
  // 打印预约单
  const printList = []
  that.selectedDataList.map(item => {
    printList.push({
      bebhkId: item.rid
    })
  })
  if (!printList.length) return
  await printSheetFastreport(printList, printModel, !that.ifPreview ? 1 : 2)
}

// 预约单打印接口-fastreport
const printSheetFastreport = (printerList, printModel, type) => {
  const params = []
  printerList.map(item => {
    params.push({
      params: {
        bebhkIdList: Array.of(item.bebhkId),
        printId: printModel
      }
    })
  })
  // 预约单
  const sheetPrintList = {
    reportType: CodeEnum.REPORT_TYPE_43.key,
    requestmode: 'postJson',
    api: '/npe/getBeBhkReportPrint-1',
    dataList: params
  }
  // 直接打印
  if (~~type === 1) return _this.$refs[`${_this.frprintSheet}`] && _this.$refs[`${_this.frprintSheet}`].noshowpreview(sheetPrintList)
  // 先预览-打印：预约单
  if (~~type === 2) return _this.$refs[`${_this.frprintSheet}`] && _this.$refs[`${_this.frprintSheet}`].showpreview(sheetPrintList)
}

export default { setThat, tableHeaderList, disabledBtn, controlBtn, selectAll, search, editDialog, requestPackageUpdate, matchDataList, deleteBhkId, batchExport, promptInfo, selectBhkId, printSheetBatch, printSheetFastreport }

// 全选返回的rid数据
const selectAllSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$refs[that.checkboxRef] && that.$refs[that.checkboxRef].setAllDataList(that.tableDataList, data.bebhkList)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(data.mess, 'error')
  }
}

// 根据检索条件返回的数据
const searchSuccess = (data, { that, clear }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$refs[that.checkboxRef] && that.$refs[that.checkboxRef].setDataList(that.tableDataList, data.bebhkList, data.bebhkCount, clear)
    that.total = data.bebhkCount
    that.pageSize = data.pageSize
    if (JSON.stringify(that.selectRow) === 'null') return
    const res = data.bebhkList.find(e => e.rid === that.selectRow.rid)
    if (!res) {
      that.selectRow = null
    } else {
      that.selectRow = { ...res }
    }
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 根据体检信息ID集合批量撤销/恢复/删除体检信息
const delBhkIdList = (that, index, bhkIdList) => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    bebhkList: bhkIdList,
    operateType: index
  }
  that.$msSystem.postJson(that.api + '/npe/modifyBebhkState-1', data, true, true, delBhkIdListSuccess, that.error, { that, index })
}

// 批量删除体检信息-获取删除失败的文件
const delBhkIdListSuccess = (data, { that, index }) => {
  if (data.type == '00') {
    that.$store.commit('ROUTER_LOADING', false)
    if (!data.failList || !data.failList.length) {
      that.$msSystem.message(`${data.mess}`, 'success')
      that.eventSearch(true)
    } else {
      // 调用修改失败弹框
      const idx = index === 1 ? 4 : index === 2 ? 5 : 3
      that.$refs.layoutBatchFailure.setShow(idx, data.failList)
      that.eventSearch(true)
    }
  } else if (data.type == '99') {
    that.$store.commit('ROUTER_LOADING', false)
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 获取体检信息导出UID
const exportListUid = (that, bhkIdList) => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    bebhkList: bhkIdList
  }
  that.$msSystem.postJson(that.api + '/npe/generateBebhkExportUid-1', data, true, true, exportListUidSuccess, that.error, that)
}

// 获取体检信息导出UID成功
const exportListUidSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type == '00') {
    // 导出体检信息
    that.$msSystem.downloadUrlFile(`预约体检信息${that.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, that.api + `/npe/getBebhkExportExcel-0?uid=${data.uid}`)
  } else if (data.type == '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
