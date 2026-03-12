import { CodeEnum } from './enum'

// 获取所有体检类型
const parameterList = [CodeEnum.PE_WELFARE, CodeEnum.PE_EMPLOYED, CodeEnum.PE_HIRE, CodeEnum.PE_PUBLIC, CodeEnum.PE_PROFESSIONAL, CodeEnum.PE_RADIATION]

// 获取所有在岗状态
const workStateList = [CodeEnum.WORK_BEFORE, CodeEnum.WORK_DURING, CodeEnum.WORK_LEAVE, CodeEnum.WORK_AFTER, CodeEnum.WORK_HEALTH, CodeEnum.WORK_ACCIDENT, CodeEnum.WORK_EMERGENCY]

// 基础维护-主检结论
const basiceConclusionList = [CodeEnum.BASIC_CONCLUSION_WJYC, CodeEnum.BASIC_CONCLUSION_FC, CodeEnum.BASIC_CONCLUSION_JJZ, CodeEnum.BASIC_CONCLUSION_ZYB, CodeEnum.BASIC_CONCLUSION_OTHER, CodeEnum.BASIC_CONCLUSION_KCS, CodeEnum.BASIC_CONCLUSION_KYLG, CodeEnum.BASIC_CONCLUSION_FSFC, CodeEnum.BASIC_CONCLUSION_ZSTL, CodeEnum.BASIC_CONCLUSION_XZCS, CodeEnum.BASIC_CONCLUSION_BYCS, CodeEnum.BASIC_CONCLUSION_ZYLJG, CodeEnum.BASIC_CONCLUSION_N0NOEVA, CodeEnum.BASIC_CONCLUSION_FSNOEVA]

// 基础维护-主检模板变量
const basiceTemplateList = [CodeEnum.BASIC_TEMPLATE_HAZARDS, CodeEnum.BASIC_TEMPLATE_PRO, CodeEnum.BASIC_TEMPLATE_OCC, CodeEnum.BASIC_TEMPLATE_TABOO, CodeEnum.BASIC_TEMPLATE_OTHER, CodeEnum.BASIC_TEMPLATE_REPEAT, CodeEnum.BASIC_TEMPLATE_DATE, CodeEnum.BASIC_TEMPLATE_DES, CodeEnum.BASIC_TEMPLATE_LIMIT, CodeEnum.BASIC_TEMPLATE_SUM, CodeEnum.BASIC_TEMPLATE_PERIOND, CodeEnum.BASIC_TEMPLATE_UNINSPECTED_ITEMS]

// 体检类型名称显示
const peTypeFormatter = peType => {
  let str = ''
  for (let i = 0, len = parameterList.length; i < len; i++) {
    if (parameterList[i].key === peType) {
      str = parameterList[i].value
      break
    }
  }
  return str
}

// fastreport配置模板
const printerInfo = {
  rid: null,
  reportCode: '',
  reportFilePath: '',
  versionNumber: ''
}

// 动态修改浏览器小图标
const changeFavicon = link => {
  let favicoPath = document.querySelector('link[rel="icon"]')
  if (favicoPath !== null) {
    favicoPath.href = link
  } else {
    favicoPath = document.createElement('link')
    favicoPath.rel = 'icon'
    favicoPath.href = link
    document.head.appendChild(favicoPath)
  }
}

// 根据在线参数配置，获取对应的体检类型list: [{key: '1', value: '福利体检'}]
const peTypeList = (that, callback) => {
  // 从本地磁盘没有获取到在线参数配置时，请求在线参数的接口数据
  that.$msApiCache.parameterCacheValue(that, CodeEnum.REGISTRATION_PE_TYPE.key, parameterValue => {
    callback(filterTypeList(parameterValue ? JSON.parse(that.$msSm.sm4JsDecrypt(parameterValue)).peTypeList : []))
  })
}

// 根据体检类型获取复检是否需要收费
const rhkTypeCharge = (that, callback) => {
  const p6 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.REGISTRATION_RHK_CHARGING_6.key, parameterValue => {
      resolve({
        peType: 6,
        value: JSON.parse(that.$msSm.sm4JsDecrypt(parameterValue))
      })
    })
  })
  const p5 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.REGISTRATION_RHK_CHARGING_5.key, parameterValue => {
      resolve({
        peType: 5,
        value: JSON.parse(that.$msSm.sm4JsDecrypt(parameterValue))
      })
    })
  })
  const p4 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.REGISTRATION_RHK_CHARGING_4.key, parameterValue => {
      resolve({
        peType: 4,
        value: JSON.parse(that.$msSm.sm4JsDecrypt(parameterValue))
      })
    })
  })
  const p3 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.REGISTRATION_RHK_CHARGING_3.key, parameterValue => {
      resolve({
        peType: 3,
        value: JSON.parse(that.$msSm.sm4JsDecrypt(parameterValue))
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.REGISTRATION_RHK_CHARGING_2.key, parameterValue => {
      resolve({
        peType: 2,
        value: JSON.parse(that.$msSm.sm4JsDecrypt(parameterValue))
      })
    })
  })
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.REGISTRATION_RHK_CHARGING_1.key, parameterValue => {
      resolve({
        peType: 1,
        value: JSON.parse(that.$msSm.sm4JsDecrypt(parameterValue))
      })
    })
  })
  Promise.all([p6, p5, p4, p3, p2, p1]).then(res => {
    callback(res)
  })
}

// 判断采集类型是否是定制管
const checkCollCustom = (that, collType, callback) => {
  if (!collType) return callback(false)
  that.$msApiCache.currencyCacheValue(that, '/npe/getParameterCollList-0', false, CodeEnum.PARAMETER_COLL.key, 'parameterCollList', parameterCollList => {
    const parameterColl = parameterCollList.find(item => {
      return item.collType === collType
    })
    if (parameterColl === undefined || parameterColl === null) return callback(false)
    return callback(parameterColl.ifCustom)
  })
}

// 获取体检配置主检结论列表
const workStateMhkadvList = (that, workStateArr, callback) => {
  if (!workStateArr) return callback([])
  that.$msApiCache.currencyCacheValue(that, '/npe/findParameterMhkadvstateList-1', true, CodeEnum.PARAMETER_MHKADV.key, 'parameterMhkadvstate', parameterMhkadvstate => {
    const resultArr = []
    workStateArr.forEach(workState => {
      const mhkadvstate = parameterMhkadvstate['workState' + workState]
      if (mhkadvstate) {
        mhkadvstate.forEach(mhkadv => {
          mhkadv.workState = workState
          resultArr.push(mhkadv)
        })
      }
    })
    return callback(resultArr)
  })
}

// 体检配置结论模板列表
const parameterConcList = (that, concType, callback) => {
  if (!concType) return callback({})
  that.$msApiCache.currencyCacheValue(that, '/npe/getParameterConcList-1', true, CodeEnum.PARAMETER_CONC.key, 'parameterConcList', parameterConcList => {
    const parameterConc = parameterConcList.find(item => {
      return item.concType === concType
    })
    if (parameterConc === undefined || parameterConc === null) return callback({})
    return callback(parameterConc)
  })
}

// 主检放射限制条件模板列表缓存
const parameterContemList = (that, combiArr, callback) => {
  if (!combiArr || combiArr.length === 0) return callback([])
  that.$msApiCache.currencyCacheValue(that, '/npe/getCacheContemList-1', true, CodeEnum.PARAMETER_CONTEM.key, 'contemList', contemList => {
    const arr = []
    const resultList = []
    contemList.forEach(item => {
      if (combiArr.indexOf(item.bhkitmcombiCode) !== -1 && arr.indexOf(item.rid) === -1) {
        arr.push(item.rid)
        resultList.push(item)
      }
    })
    return callback(resultList)
  })
}

// 科室检查缺项、延期、定量项目偏高、偏低默认说明
const missDelayDefaultInstructions = (that, callback) => {
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.MISS_ITEM_DESCRIBE.key, parameterValue => {
      resolve({
        missItemDescribe: parameterValue
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.DELAY_DESCRIBE.key, parameterValue => {
      resolve({
        delayDescribe: parameterValue
      })
    })
  })
  // 定量项目偏高|偏低
  const p3 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.RATION_ITEM_HIGH_MESS.key, parameterValue => {
      resolve({
        rationItemHighMess: parameterValue
      })
    })
  })
  const p4 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.RATION_ITEM_LOW_MESS.key, parameterValue => {
      resolve({
        rationItemLowMess: parameterValue
      })
    })
  })

  Promise.all([p1, p2, p3, p4]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}

// 加载脚本字符串内容并得到数据
const executeScript = (that, obj, scriptStr, callback) => {
  if (scriptStr) {
    // 对计算公式进行正则匹配得到包含「」的数组
    const matchGroup = scriptStr.match(/「.*?」/g)
    if (matchGroup && matchGroup.length > 0) {
      matchGroup.forEach(match => {
        const item = match.replace('「', '').replace('」', '')
        // 脚本替换
        if ((obj[item] && obj[item] !== '-') || obj[item] === 0) {
          scriptStr = scriptStr.replace(match, obj[item])
        }
      })
    }
  }
  // 如果不存在「」则代表脚本替换成功
  if (scriptStr && scriptStr.indexOf('「') === -1 && scriptStr.indexOf('」') === -1) {
    // 解析脚本
    return callback(that.$msBases.scriptStr(obj, scriptStr))
  }
  return callback()
}

// 基础维护-主检结论配置
const clusionConfigList = () => {
  const clusionList = [
    { name: '职业主检', children: [] },
    { name: '放射主检', children: [] }
  ]
  // 职业主检
  clusionList[0].children = basiceConclusionList.filter(e => !e.ifRadiate)
  // 放射主检
  clusionList[1].children = basiceConclusionList.filter(e => e.ifRadiate)
  return clusionList
}

// 在岗状态-值
const workStateValue = workState => {
  if (workState === undefined || workState === null || workState === '') return undefined
  if (CodeEnum.WORK_BEFORE.key === workState.toString()) return CodeEnum.WORK_BEFORE.value
  if (CodeEnum.WORK_DURING.key === workState.toString()) return CodeEnum.WORK_DURING.value
  if (CodeEnum.WORK_LEAVE.key === workState.toString()) return CodeEnum.WORK_LEAVE.value
  if (CodeEnum.WORK_AFTER.key === workState.toString()) return CodeEnum.WORK_AFTER.value
  if (CodeEnum.WORK_HEALTH.key === workState.toString()) return CodeEnum.WORK_HEALTH.value
  if (CodeEnum.WORK_ACCIDENT.key === workState.toString()) return CodeEnum.WORK_ACCIDENT.value
  if (CodeEnum.WORK_EMERGENCY.key === workState.toString()) return CodeEnum.WORK_EMERGENCY.value
  return undefined
}

// 在岗状态组件过滤（职业、放射）
const filterWrkstaList = peTypeList => {
  // 职业：上岗前、在岗期间、离岗时、离岗后、应急检查
  // 放射：上岗前、在岗期间、离岗时、应急照射、事故照射
  let wrkstaExcludeList = []
  if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    wrkstaExcludeList = [CodeEnum.WORK_BEFORE, CodeEnum.WORK_DURING, CodeEnum.WORK_LEAVE, CodeEnum.WORK_AFTER, CodeEnum.WORK_HEALTH]
  } else if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    wrkstaExcludeList = [CodeEnum.WORK_BEFORE, CodeEnum.WORK_DURING, CodeEnum.WORK_LEAVE, CodeEnum.WORK_ACCIDENT, CodeEnum.WORK_EMERGENCY]
  } else if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    wrkstaExcludeList = [CodeEnum.WORK_BEFORE, CodeEnum.WORK_DURING, CodeEnum.WORK_LEAVE]
  }
  return wrkstaExcludeList
}

// 在岗状态组件过滤（职业、放射）
const filterWrkstaListbj = peTypeList => {
  // 职业：上岗前、在岗期间、离岗时、离岗后、应急检查
  // 放射：上岗前、在岗期间、离岗时、应急照射、事故照射
  let wrkstaExcludeList = []
  if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    wrkstaExcludeList = [CodeEnum.WORK_BEFORE, CodeEnum.WORK_DURING, CodeEnum.WORK_LEAVE, CodeEnum.WORK_AFTER, CodeEnum.WORK_HEALTH]
  } else if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    wrkstaExcludeList = [CodeEnum.WORK_BEFORE, CodeEnum.WORK_DURING, CodeEnum.WORK_LEAVE, CodeEnum.WORK_ACCIDENT, CodeEnum.WORK_EMERGENCY]
  } else if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    wrkstaExcludeList = [CodeEnum.WORK_BEFORE, CodeEnum.WORK_DURING, CodeEnum.WORK_LEAVE, CodeEnum.WORK_AFTER, CodeEnum.WORK_HEALTH, CodeEnum.WORK_ACCIDENT, CodeEnum.WORK_EMERGENCY]
  }
  return wrkstaExcludeList
}

// 配置参数类型(枚举)
const paramterList = [CodeEnum.PARAMETER_TEXT, CodeEnum.PARAMETER_Boolean, CodeEnum.PARAMETER_date, CodeEnum.PARAMETER_COMB_S, CodeEnum.PARAMETER_COMB_M, CodeEnum.PARAMETER_CHARGE_S, CodeEnum.PARAMETER_CHARGE_M, CodeEnum.PARAMETER_DEPT_S]

// 身份证脱敏
const baseIdcDesensitization = idc => {
  if (idc === undefined || idc === null || idc === '') {
    return idc
  }

  if (idc.length < 7) {
    let value = idc.substring(0, 2)
    const after = idc.substring(idc.length - 2)
    for (let i = 0, length = idc.length - 4; i < length; i++) {
      value += '*'
    }
    value += after
    return value
  }

  let value = idc.substring(0, 4)
  const after = idc.substring(idc.length - 2)
  for (let i = 0, length = idc.length - 6; i < length; i++) {
    value += '*'
  }
  value += after
  return value
}

// 电话号码脱敏
const baseMobileDesensitization = phone => {
  if (phone === undefined || phone === null || phone === '' || phone.length < 7) {
    return phone
  }
  const str1 = phone.replace(/(\d{3})\d*(\d{4})/, '$1****$2')
  return str1
}

// 清除在线参数批量缓存
const parametersCacheClear = that => {
  // 在线参数
  const parameterkeyList = []
  // 赋值key值
  for (const key in CodeEnum) {
    if (CodeEnum[key] === undefined || CodeEnum[key].type === undefined) continue
    if (CodeEnum[key].type === 'PARAMETER' && CodeEnum[key].key !== 'PE_TYPE') parameterkeyList.push(CodeEnum[key].key)
  }
  // 在线参数
  const parameterkeys = parameterkeyList.join(',')
  that.$msApiCache.parametersCacheClear(that, parameterkeys)
}

// num排序
const dichotomySort = attr => {
  return function(a, b) {
    return a[attr] - b[attr]
  }
}

// fastreport模板配置
const setFsPrintTemplate = (that, reportType, refName) => {
  let type = ''
  if (!isNaN(reportType)) {
    type = reportType + ''
  } else {
    type = reportType.split('_')[2]
  }
  const data = { reportType: type }
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(
    that.api + '/npe/getPrintTypeById-1',
    data,
    true,
    true,
    setFsPrintTemplateSuccess,
    () => {
      that.$store.commit('ROUTER_LOADING', false)
    },
    { that, refName }
  )
}

// 储值管理模板配置
const setFsPrintTemplate2 = (that, reportType, refName) => {
  let type = ''
  if (!isNaN(reportType)) {
    type = reportType + ''
  } else {
    type = reportType.split('_')[2]
  }
  const data = { reportType: type }
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getTemplateReport-1', data, true, true, setFsPrintTemplateSuccess, that.error, { that, refName })
}

// fastreport模板-对应数据模板设计（预览接口）
const setFsPrintContTemplate = (that, refName, data) => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const { api: intfac, requestmode, params } = data
  const requireType = requestmode ? requestmode : 'get'
  that.$msSystem[requireType](
    that.api + intfac,
    params,
    true,
    false,
    setFsPrintContTemplateSuccess,
    () => {
      that.$store.commit('ROUTER_LOADING', false)
    },
    { that, refName }
  )
}

// fastreport配置模板文件-保存
const commitFastreportFile = (that, { operate, reportName, uploadUrl }) => {
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    rid: printerInfo.rid || null,
    reportFilePath: uploadUrl,
    versionNumber: printerInfo.versionNumber || 1
  }
  that.$msSystem.post(
    that.api + '/npe/savePrintTypeById-1',
    data,
    true,
    true,
    commitFastreportFileSuccess,
    () => {
      that.$store.commit('ROUTER_LOADING', false)
    },
    that
  )
}

// fastreport/word模板确认
const printFastreport = (that, reportKey) => {
  const reportType = reportKey.split('_')[2]
  return new Promise((resolve, reject) => {
    that.$store.commit('ROUTER_LOADING', true)
    that.$msSystem.get(
      that.api + '/npe/getPrintTypeById-1',
      { reportType },
      true,
      true,
      data => {
        that.$store.commit('ROUTER_LOADING', false)
        if (data.type === '00') {
          resolve(data.report || null)
        } else {
          reject(data.mess)
        }
      },
      () => {
        reject(`网络连接失败`)
      }
    )
  })
}

// 调用fastreport中导出并上传pdf的方法(不选择本地地址)
const exportFastreportPdf = (that, refName, data) => {
  const { reportCode, reportFilePath, versionNumber } = data.report
  const rptDatas = data.rptDatas || []
  const RptDataRefs = data.RptDataRefs || []
  that.$refs[refName] && that.$refs[refName].rpt31(reportCode, '', that.file + reportFilePath, versionNumber, rptDatas || [], RptDataRefs || [])
}

// fastreport获取pdf文件并上传至后台
const uploadFastreportPdf = (that, params) => {
  return new Promise((resolve, reject) => {
    that.$msSystem.post(
      that.api + '/npe/updateReportUrl-1',
      params,
      true,
      true,
      data => {
        if (data.type === '00') {
          resolve(data)
        } else {
          reject(data)
        }
      },
      () => {
        reject({ mess: '网络连接失败' })
      }
    )
  })
}

// 文件名截取 filePath
const subFolderName = filePath => {
  const pos = filePath.lastIndexOf('/')
  const str = filePath.substring(pos + 1)
  const folderName = (str && str.substring(0, str.lastIndexOf('.'))) || ''
  return folderName
}

// 获取是否外出
const getIfOut = async that => {
  const ifOut = JSON.parse((await that.$msJsStore.getJsStore(CodeEnum.REGISTER_IF_OUT.key)) || 'false')
  return ifOut
}
// 获取是否从业
const getIfCy = async that => {
  const ifCy = JSON.parse((await that.$msJsStore.getJsStore(CodeEnum.REGISTER_IF_CY.key)) || 'false')
  return ifCy
}

// 获取是否包含微信权限
const getIfWechat = async that => {
  const ifWechat = JSON.parse((await that.$msJsStore.getJsStore(CodeEnum.REGISTER_IF_WECHAT.key)) || 'false')
  return ifWechat
}

// 外出体检禁用 新增、修改、取消、保存、删除按钮
const disabledLayoutActionBtn = btnList => {
  btnList.map(e => {
    if (e.name === 'xz' || e.name === 'xg' || e.name === 'qx' || e.name === 'bc' || e.name === 'sc' || e.name === 'tjks' || e.name === 'tjyh' || e.name === 'quxiao') {
      e.disabled = true
    }
    return e
  })
}

// 清除结果描述选择
const clearItmrsltempList = list => {
  if (!list.length) return
  list.forEach(e => {
    e.checked = false
  })
}

// 处理疾病选择是否是主动选择
const handlerSubmitSicknessList = (bhksicknesList, bhksubList) => {
  const checkedSicknessArr = []
  bhksubList.forEach(e => {
    if (e.itmrsldscList) {
      const checkedArr = e.itmrsldscList.filter(e1 => e1.checked)
      if (!checkedArr) return
      checkedArr.map(e => {
        if (e.sicknesCodeList) {
          checkedSicknessArr.push(...e.sicknesCodeList)
        }
      })
    } else if (!e.itmrsldscList && e.sicknessList && e.sicknessList.length) {
      // 图文
      const noSelectSicknessCode = e.sicknessList.filter(e => !e.ifDocSelect).map(e => e.sicknesCode)
      checkedSicknessArr.push(...noSelectSicknessCode)
    }
  })
  // 设置是否医生主动选择字段 ifDocSelect
  bhksicknesList.forEach(e => {
    const index = checkedSicknessArr.findIndex(e1 => e1 === e.sicknesCode)
    e.ifDocSelect = index === -1 ? true : false
  })
  return bhksicknesList
}

/**
 * 根据出生日期获取年龄
 * @param date '2022-02-03'
 * @returns age
 */
export const getAge = date => {
  if (!date) return ''
  const newDate = /\d{4}-\d{1,2}-\d{1,2}/g.exec(date)
  const dat = new Date()
  const year = dat.getFullYear()
  const month = dat.getMonth() + 1
  const day = dat.getDate()
  const dateArray = newDate[0].split('-')
  let age = year - dateArray[0] - 1
  if (dateArray[1] < month || (dateArray[1] == month && dateArray[2] <= day)) {
    age++
  }
  age = age > 0 ? age : 1
  return age
}

// 职业主检是否可以修改
const zyzjIsDisabled = (that, callback) => {
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.IF_ZY_FS_REVIEW_MODIFY.key, parameterValue => {
      resolve({
        zyzjIsEnable: parameterValue
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.IF_FL_REVIEW_MODIFY.key, parameterValue => {
      resolve({
        flzjIsEnable: parameterValue
      })
    })
  })

  Promise.all([p1, p2]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}

// 职业放射主检全部合格和科室下其他科室合格文字
const zyfszjQualified = (that, callback) => {
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.ZY_QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
      resolve({
        zyzjAllQualified: parameterValue
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.ZY_QUALIFIED_FALSE_DEPT_CONCLUSION.key, parameterValue => {
      resolve({
        zyzjDeptQualified: parameterValue
      })
    })
  })
  const p3 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.FS_QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
      resolve({
        fszjAllQualified: parameterValue
      })
    })
  })
  const p4 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.FS_QUALIFIED_FALSE_DEPT_CONCLUSION.key, parameterValue => {
      resolve({
        fszjDeptQualified: parameterValue
      })
    })
  })

  Promise.all([p1, p2, p3, p4]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}

// 单科复核、图文复核、电测听复核是否可以修改
const deptIsDisabled = (that, callback) => {
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.IF_DEPT_RECHECK_MODIFY.key, parameterValue => {
      resolve({
        branchIsEnable: parameterValue
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.IF_IMAGE_RECHECK_MODIFY.key, parameterValue => {
      resolve({
        electroIsEnable: parameterValue
      })
    })
  })

  const p3 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.IF_DCT_RECHECK_MODIFY.key, parameterValue => {
      resolve({
        graphicIsEnable: parameterValue
      })
    })
  })

  Promise.all([p1, p2, p3]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}

//密码校验参数
const passwordValidate = (that, callback) => {
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.IF_STRONG_PASSWORD.key, parameterValue => {
      resolve({
        strongPassword: parameterValue
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.PASSWORD_LENGTH.key, parameterValue => {
      resolve({
        passwordLength: parameterValue
      })
    })
  })

  Promise.all([p1, p2]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}

//是否自动退出参数
const isAutoLoginOut = (that, callback) => {
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.IF_LOGIN_OUT.key, parameterValue => {
      resolve({
        ifLoginOut: parameterValue
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.LOGIN_OUT_TIME.key, parameterValue => {
      resolve({
        loginOutTime: parameterValue
      })
    })
  })

  Promise.all([p1, p2]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}

// 职业主检和审核是否需要联合主检
const zjDocDisabled = (that, callback) => {
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.IF_NEED_DOCTOR.key, parameterValue => {
      resolve({
        zyzjDocIsEnable: parameterValue
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.IF_NEED_REVIEW_DOCTOR.key, parameterValue => {
      resolve({
        zyzjReviewDocIsEnable: parameterValue
      })
    })
  })

  Promise.all([p1, p2]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}

// 体检套餐是否需要审核
const tjtcIsDisabled = (that, callback) => {
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.IF_PACKAGE_REVIEW.key, parameterValue => {
      resolve({
        packageIsEnable: parameterValue
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.PACKAGE_DISCOUNT_RATIO.key, parameterValue => {
      resolve({
        packagePercent: parameterValue
      })
    })
  })

  Promise.all([p1, p2]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}
// 获取特殊行业编码
const getSpecialIndustryCodeNo = that => {
  return new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.SPECIAL_INDUSTRIES.key, parameterValue => {
      resolve(parameterValue || [])
    })
  })
}

// 判断文件pdf|jpg
const ifPdfFile = url => {
  if (typeof url !== 'string') return
  const arr = url.split('.')
  const str = arr[arr.length - 1]
  return str === 'pdf'
}

// 获取pdf文件名
const getPdfFileName = url => {
  if (typeof url !== 'string') return
  const arr = url.split('/')
  const fileName = arr[arr.length - 1]
  return fileName || ''
}

// 获取打印模板(过滤)
const getPrintModelList = (that, printModelList, deptIdList) => {
  that.$store.commit('ROUTER_LOADING', true)
  return new Promise((resolve, reject) => {
    that.$msSystem.get(
      that.api + '/npe/getParameterPrintList-1',
      {},
      true,
      true,
      data => {
        that.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') {
          reject(data.mess)
        } else {
          const printKeys = printModelList.map(e => e.split('_')[2])
          let modeList = []
          printKeys.map(e => {
            const list = data.parameterPrintList.filter(item => item.ifPrint && item.reportType === ~~e)
            if (!list.length) return
            modeList.push(...list)
          })
          if (deptIdList && deptIdList.length) {
            modeList = modeList.filter(e => {
              if (e.deptIdList && e.deptIdList.length) {
                return deptIdList.some(item => e.deptIdList.includes(item))
              }
            })
          }
          resolve(modeList || [])
        }
      },
      () => {
        console.log('错误回调')
        that.$store.commit('ROUTER_LOADING', false)
      }
    )
  })
}

// 现场登记、导入关于职业放射登记年龄参数配置限制
const registerAgeLimit = (that, callback) => {
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.REGISTRATION_FS_AGE_LIMIT.key, parameterValue => {
      resolve({
        fsAgeLimit: parameterValue
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, CodeEnum.REGISTRATION_ZY_AGE_LIMIT.key, parameterValue => {
      resolve({
        zyAgeLimit: parameterValue
      })
    })
  })
  Promise.all([p1, p2]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}
// 福利主检、审核、默认体检日期、登记日期
const dealDefaultWealfDate = (that, callback) => {
  const minday = {
    '1': 0,
    '2': 7,
    '3': 30
  }
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, 'FL_DGN_DEFAULT_PE_DATE', parameterValue => {
      resolve({
        peDataDays: !parameterValue ? '' : minday[parameterValue]
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, 'FL_DGN_DEFAULT_RCD_DATE', parameterValue => {
      resolve({
        rcdDateDays: !parameterValue ? '' : minday[parameterValue]
      })
    })
  })
  Promise.all([p1, p2]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}

// 职业主检、审核、默认体检日期、登记日期
const dealDefaultOccDate = (that, callback) => {
  const minday = {
    '1': 0,
    '2': 7,
    '3': 30
  }
  const p1 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, 'ZY_DGN_DEFAULT_PE_DATE', parameterValue => {
      resolve({
        peDataDays: !parameterValue ? '' : minday[parameterValue]
      })
    })
  })
  const p2 = new Promise((resolve, reject) => {
    that.$msApiCache.parameterCacheValue(that, 'ZY_DGN_DEFAULT_RCD_DATE', parameterValue => {
      resolve({
        rcdDateDays: !parameterValue ? '' : minday[parameterValue]
      })
    })
  })
  Promise.all([p1, p2]).then(res => {
    let obj = {}
    res.map(e => {
      obj = Object.assign(obj, e)
    })
    callback(obj)
  })
}

// 根据值获取名称
const getLabelByValue = (val, options, valueField = 'value', labelField = 'label') => {
  const obj = options.find(e => e[valueField] === val)
  return obj ? obj[labelField] : ''
}

export default {
  changeFavicon,
  peTypeList,
  rhkTypeCharge,
  peTypeFormatter,
  checkCollCustom,
  basiceTemplateList,
  workStateMhkadvList,
  parameterConcList,
  parameterContemList,
  parameterList,
  workStateList,
  missDelayDefaultInstructions,
  executeScript,
  clusionConfigList,
  workStateValue,
  filterWrkstaList,
  filterWrkstaListbj,
  paramterList,
  baseIdcDesensitization,
  baseMobileDesensitization,
  parametersCacheClear,
  dichotomySort,
  setFsPrintTemplate,
  setFsPrintTemplate2,
  setFsPrintContTemplate,
  commitFastreportFile,
  printFastreport,
  exportFastreportPdf,
  uploadFastreportPdf,
  subFolderName,
  getIfOut,
  getIfCy,
  getIfWechat,
  disabledLayoutActionBtn,
  clearItmrsltempList,
  handlerSubmitSicknessList,
  getAge,
  zyzjIsDisabled,
  deptIsDisabled,
  zjDocDisabled,
  passwordValidate,
  isAutoLoginOut,
  tjtcIsDisabled,
  getSpecialIndustryCodeNo,
  ifPdfFile,
  getPdfFileName,
  getPrintModelList,
  basiceConclusionList,
  zyfszjQualified,
  registerAgeLimit,
  dealDefaultWealfDate,
  dealDefaultOccDate,
  getLabelByValue
}

// 过滤获取对应配置的体检类型list
const filterTypeList = peTypes => {
  const peTypeList = parameterList.filter(parameter => {
    return peTypes.indexOf(parameter.key) !== -1
  })
  return peTypeList
}

// fastreport-模板配置
const setFsPrintTemplateSuccess = (data, { that, refName }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    if (!data.report.ifFastreport) return that.$msSystem.message(`不是fastreport模板`, 'error')
    // 打开fastreport
    printerInfo.rid = data.report.rid || null
    printerInfo.reportCode = data.report.reportCode
    printerInfo.reportFilePath = that.file + data.report.reportFilePath
    printerInfo.versionNumber = data.report.versionNumber
    // 打开模板设计-再次设计
    if (data.report.reportFilePath) return that.$refs[refName] && that.$refs[refName].rpt01(printerInfo.reportCode, printerInfo.reportFilePath, printerInfo.versionNumber, data?.rptDatas || [], data?.RptDataRefs || [])
    // 初次设计
    that.$refs[refName] && that.$refs[refName].rpt00(printerInfo.reportCode, data?.rptDatas || [], data?.RptDataRefs || [])
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// fastreport-模板配置（预览）
const setFsPrintContTemplateSuccess = (data, { that, refName }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    let newPrinterInfo = {}
    if (data.resultList && data.resultList.length) {
      newPrinterInfo = { ...data.resultList[0] }
    } else {
      newPrinterInfo = { ...data }
    }
    if (newPrinterInfo.printMold === 'word') return that.$msSystem.message(`不是fastreport模板`, 'error')
    if (!newPrinterInfo?.printMold && !newPrinterInfo?.report) return that.$msSystem.message(`没有对应的数据或模板`, 'error')
    // 打开fastreport
    printerInfo.rid = newPrinterInfo.report.rid || null
    printerInfo.reportCode = newPrinterInfo.report.reportCode
    printerInfo.reportFilePath = that.file + newPrinterInfo.report.reportFilePath || ''
    printerInfo.versionNumber = newPrinterInfo.report.versionNumber
    // 打开模板设计-再次设计
    if (newPrinterInfo.report.reportFilePath) return that.$refs[refName] && that.$refs[refName].rpt01(printerInfo.reportCode, printerInfo.reportFilePath, printerInfo.versionNumber, newPrinterInfo.rptDatas || [], newPrinterInfo.RptDataRefs || [])
    // 初次设计
    that.$refs[refName] && that.$refs[refName].rpt00(printerInfo.reportCode, [], [])
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// fastreport配置模板文件-保存成功
const commitFastreportFileSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$msSystem.message(`${data.mess}`, 'success')
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
