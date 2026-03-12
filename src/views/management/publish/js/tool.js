import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'

// 获取打印模板
const getPrintModelList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getParameterPrintList-1', {}, true, true, data => {
    if (data.type !== '00') {
      return that.$msSystem.message(`${data.mess}`, 'error')
    }
    that.modeList = data.parameterPrintList.map(item => {
      if (item.ifPrint) {
        return item
      }
    })
    that.selectModeList = [...that.modeList]
    that.$store.commit('ROUTER_LOADING', false)
  })
}

// 预览|发布-体检报告
const fsPreviewPublish = (that, type) => {
  let printList = null
  if (!that.isDisabled) {
    const dataList = dealWithParams(that.checkList, type, that.printModel)
    printList = {
      reportType: CodeEnum.REPORT_TYPE_444.key,
      requestmode: 'postJson',
      api: '/npe/getBhkReportPrint-1',
      dataList: dataList.map(item => {
        return { fileName: item.fileName, params: item.params }
      })
    }
  } else {
    // 默认模板
    const arr = that.checkList.filter(item => {
      if (item.default ?? '' !== '') {
        return item
      }
    })
    if (arr.length == 0) return that.$msSystem.message('所选体检类型没有默认模板', 'warning')
    // 获取没有默认模板的数据
    const arr1 = that.checkList.filter(item => {
      if (!item.default) {
        return item
      }
    })
    if (arr1.length) {
      const message = []
      const newArr1 = dupRemove(arr1)
      newArr1.map(e => {
        const res = that.selectTypeList.find(item => {
          return item.key == e.peType
        })
        const recheckName = e.ifRecheck ? '复检' : ''
        message.push(res?.value + recheckName)
      })
      // 提示
      that.$msSystem.message(`请先维护报告模板,无${message.join('、')}类型的体检报告模板`, 'warning')
    }
    // 从业、招工报告-预览（相同模板），复检报告-职业、放射（相同模板的合成一条数据）
    const dataList = dealWithParams(arr, type)
    printList = {
      reportType: CodeEnum.REPORT_TYPE_444.key,
      requestmode: 'postJson',
      api: '/npe/getBhkReportPrint-1',
      dataList: dataList.map(item => {
        return { filepath: '', fileName: item.fileName, params: item.params }
      })
    }
  }
  printReportFastreport(that, printList, type)
}

// 发布通知单
const fsIssueNoticePublish = that => {
  let printList = null
  const dataList = dealWithNoticeParams(that.checkList, that.printModel)
  printList = {
    reportType: CodeEnum.REPORT_TYPE_111.key,
    requestmode: 'postJson',
    api: '/npe/getBhkdhxListReport-1',
    dataList
  }
  printReportFastreport(that, printList, 1)
}

// 发布api提交-体检报告
const requestReport = that => {
  return new Promise((resolve, reject) => {
    // that.$store.commit('ROUTER_LOADING', true)
    const params = that.submitList[that.progressIndex]?.params
    that.$msSystem.postJson(
      that.api + '/npe/getBhkReportPrint-1',
      params,
      true,
      false,
      data => {
        that.$store.commit('ROUTER_LOADING', false)
        if (data.type === '00') {
          const response = {
            reportCode: data.report?.reportCode,
            reportFilePath: data.report?.reportFilePath,
            versionNumber: data.report?.versionNumber,
            rptDatas: data.rptDatas || [],
            RptDataRefs: data.RptDataRefs || [],
            rid: params.uid
          }
          resolve(response)
        } else {
          reject(data.mess)
        }
      },
      () => {
        that.$store.commit('ROUTER_LOADING', false)
      }
    )
  })
}

// 发布api提交-通知单
const requestNotice = that => {
  return new Promise((resolve, reject) => {
    that.$store.commit('ROUTER_LOADING', true)
    that.$msSystem.postJson(
      that.api + '/npe/getBhkdhxListReport-1',
      { bhkdhxExpList: that.submitList },
      true,
      false,
      data => {
        that.$store.commit('ROUTER_LOADING', false)
        if (data.type === '00') {
          resolve(data.bhkdhxListReport || [])
        } else {
          reject(data.mess)
        }
      },
      () => {
        that.$store.commit('ROUTER_LOADING', false)
      }
    )
  })
}

// 模板配置
const tempaltePz = that => {
  const selectModeList = that.modeList.filter(item => that.selectRow.peType === item.peType).filter(e => (that.selectRow.peType != CodeEnum.PE_WELFARE.key && e.ifRecheck === that.selectRow.ifRecheck) || that.selectRow.peType == CodeEnum.PE_WELFARE.key)
  const printModel = selectModeList.find(item => {
    return item.ifDefault
  })?.rid
  const data = {
    requestmode: 'postJson',
    api: '/npe/getBhkReportPrint-1',
    params: { rid: that.selectRow.fkByPeId.rid, workInfoId: that.selectRow.fkByWorkInfoId.rid, printId: printModel, ifSeal: false, printTag: 2, uid: that.selectRow.rid, peType: that.selectRow.peType }
  }
  // 获取
  Tools.setFsPrintContTemplate(that, that.msFastreport, data)
}

// 撤销
const revokePublic = that => {
  const arr = that.checkList.filter(it => it.ifPublish)
  if (!arr.length) return
  that.$msSystem.postJson(
    that.api + '/npe/revokeElectronicPrint-1',
    {
      ridList: arr.map(it => it.rid)
    },
    true,
    true,
    res => {
      if (res.type !== '00') return that.$msSystem.message(res.mess, 'error')
      if (res.failList.length > 0) {
        that.$refs.failDialogRef.setShow(res.failList)
      } else {
        that.$msSystem.message(res.mess, 'success')
        that.eventSearch()
        that.$refs.waitPrintIndexRef.getPrintcount()
      }
    }
  )
}

// 获取pdf上传-体检报告
const uploadPdfReview = (that, val) => {
  const param = {}
  const bhkExpList = []
  if (val && val.params && !val.params.bhkReportList) {
    val.params.filePath = val.filepath || ''
    bhkExpList.push(val.params)
  }
  if (val && val.params && val.params.bhkReportList && val.params.bhkReportList.length) {
    val.params.bhkReportList.map(e => {
      const obj = {
        rid: e.rid,
        uid: e.uid,
        workInfoId: e.workInfoId,
        filePath: val.filepath || ''
      }
      bhkExpList.push(obj)
    })
  }
  if (bhkExpList.length > 0) {
    param.bhkExpList = bhkExpList
    param.channelTypeList = that.msForm.channelTypeList
    return new Promise((resolve, reject) => {
      that.$msSystem.postJson(that.api + '/npe/updateElectronicPrintState-1', param, true, true, data => {
        if (data.type === '00') {
          resolve()
        } else {
          reject()
        }
      })
    })
  }
}

// 获取pdf上传-通知单报告
const uploadPdfNotice = (that, val) => {
  const bhkExpList = []
  if (val.length) {
    val.forEach(e => {
      bhkExpList.push({
        rid: e.bhkdhxId,
        publishPath: e.filepath || ''
      })
    })
  }
  if (bhkExpList.length > 0) {
    that.$msSystem.postJson(that.api + '/npe/updateBhkdhxReportPath-1', { bhkdhxExpList: bhkExpList, channelTypeList: that.msForm.channelTypeList }, true, true, data => {
      that.$nextTick(() => {
        that.eventSearch()
        that.$refs.waitPrintIndexRef.getPrintcount()
      })
    })
  }
}

export default { getPrintModelList, fsPreviewPublish, fsIssueNoticePublish, requestReport, requestNotice, tempaltePz, revokePublic, uploadPdfReview, uploadPdfNotice }

// 处理同类型的参数
const dealWithParams = (arr, type, printModel) => {
  if (!arr.length) return arr
  // 发布（打印）
  if (type === 0) return dealwithPrint(arr, printModel)
  // 预览
  const dataList = []
  // 从业、招工
  const filterPetypeArr = arr.filter(e => e.peType === CodeEnum.PE_EMPLOYED.key || e.peType === CodeEnum.PE_HIRE.key)
  const peTypes = [...new Set(filterPetypeArr.map(e => e.peType))]
  const temp = []
  peTypes.forEach(e => {
    temp.push(arr.filter(e1 => e1.peType === e))
  })
  // 复检：职业、放射
  const filterRecheckArr = arr.filter(e => e.ifRecheck)
  const res1 = filterRecheckArr.filter(e => e.peType === CodeEnum.PE_PROFESSIONAL.key)
  if (res1.length) {
    temp.push(res1)
  }
  const res2 = filterRecheckArr.filter(e => e.peType === CodeEnum.PE_RADIATION.key)
  if (res2.length) {
    temp.push(res2)
  }
  // 从业、招工、复检：职业、放射处理成特殊数组
  temp.map(e => {
    const bhkReportList = []
    const params = {}
    e.map(e1 => {
      params.peType = e1.peType
      params.ifSeal = false
      params.printId = printModel ? printModel : e1.default
      bhkReportList.push({
        rid: e1.fkByPeId.rid,
        workInfoId: e1.fkByWorkInfoId.rid,
        uid: e1.rid
      })
    })
    params.bhkReportList = bhkReportList
    dataList.push({ fileName: '', params })
  })

  // 获取从业、招工、复检：职业、放射之外的数据
  const outArr = arr
    .filter(e => e.peType !== CodeEnum.PE_EMPLOYED.key)
    .filter(e => e.peType !== CodeEnum.PE_HIRE.key)
    .filter(e => !e.ifRecheck || (e.ifRecheck && e.peType === CodeEnum.PE_WELFARE.key))
  outArr.map(e => {
    dataList.push({
      fileName: '',
      params: {
        peType: e.peType,
        rid: e.fkByPeId.rid,
        workInfoId: e.fkByWorkInfoId.rid,
        printId: printModel ? printModel : e.default,
        ifSeal: false,
        uid: e.rid
      }
    })
  })
  return dataList
}

// 发布（打印）数据处理
const dealwithPrint = (arr, printModel) => {
  const dataList = []
  arr.map(e => {
    //体检编号+人名+体检类型+在岗状态，18998_王二_职业_上岗前
    const commonFileName = `${e.bhkCode}_${e.personName}_${Tools.peTypeFormatter(e.peType).substring(0, 2)}`
    dataList.push({
      fileName: !e.workStateName ? commonFileName : `${commonFileName}_${e.workStateName}`,
      params: {
        peType: e.peType,
        rid: e.fkByPeId.rid,
        workInfoId: e.fkByWorkInfoId.rid,
        printId: printModel ? printModel : e.default,
        ifSeal: false,
        uid: e.rid
      }
    })
  })
  return dataList
}

// 发布通知单处理
const dealWithNoticeParams = arr => {
  if (!arr.length) return arr
  const dataList = []
  arr.map(e => {
    dataList.push({
      bhkId: e.fkByPeId.rid,
      workInfoId: e.fkByWorkInfoId.rid
    })
  })
  return dataList
}

// 预览、发布fastreport
const printReportFastreport = (that, printList, type) => {
  switch (type) {
    case 0:
      // 发布电子报告-进度条弹框初始化
      initProgressData(that, printList, type)
      break
    case 1:
      // 发布通知单-进度条弹框初始化
      initProgressData(that, printList, type)
      break
    case 2:
      // 预览
      that.$refs[that.frprint].showpreview(printList)
      break
    default:
      break
  }
}

// 初始化进度条弹框数据
const initProgressData = (that, printList, type) => {
  that.publishFailList = []
  that.ifClose = false
  that.progressNum = 0
  that.progressIndex = 0
  that.pintCout = 0
  that.submitList = printList?.dataList || []
  that.noticeResponseList = []
  that.printer = []
  if (type !== 1) {
    that.progressVisible = true
    that.totalNum = that.submitList.length
  } else {
    that.totalNum = 0
  }
  // 提交-体检报告
  if (type == 0) return that.registerApi()
  // 提交-通知单
  that.registerNoticeApi()
}

// 去重（根据体检类型、是否复检）
const dupRemove = arr => {
  const temp = []
  if (!arr.length) return temp
  for (let i = 0, len = arr.length; i < len; i++) {
    const index = temp.findIndex(e => e.peType === arr[i].peType && e.ifRecheck === arr[i].ifRecheck)
    if (index === -1) {
      temp.push(arr[i])
    }
    continue
  }
  return temp
}
