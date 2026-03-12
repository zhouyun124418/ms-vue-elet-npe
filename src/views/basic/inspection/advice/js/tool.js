import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'

// 判断当前模板结论和左侧模板结论是否一致
const compareParameterConfig = that => {
  // 原先的
  const obj1 = {
    mhkadvType: that.conclusion.mhkadvType,
    mhkadv: that.conclusion.mhkadv,
    parameterDgnadvList: handlerParameterDgnadvList(that.conclusion.parameterDgnadvList),
    workStateList: that.conclusion.workStateList
  }
  // 修改后的
  const obj2 = {
    mhkadvType: that.msForm.mhkadvType,
    mhkadv: handlerMhkadv(that),
    parameterDgnadvList: handlerParameterDgnadvList(that.msForm.parameterDgnadvList),
    workStateList: that.msForm.workStateList
  }
  return that.$msSm.md5(JSON.stringify(obj2)) === that.$msSm.md5(JSON.stringify(obj1))
}

// 获取所有在岗状态
const getAllStateList = async that => {
  await that.$msSystem.get(that.api + '/npe/getAllWrkstaList-1', {}, true, true, getAllStateListSuccess, that.error, that)
}

// 在岗状态组件过滤（职业、放射）
const filterWrkstaList = (that, peType) => {
  let wrkstaExcludeList = []
  // 职业
  if (peType === CodeEnum.PE_PROFESSIONAL.key) {
    wrkstaExcludeList = that.allStateList.filter(e => e.wrkstaCode !== CodeEnum.WORK_ACCIDENT.key).filter(e => e.wrkstaCode !== CodeEnum.WORK_EMERGENCY.key)
  }
  // 放射
  if (peType === CodeEnum.PE_RADIATION.key) {
    wrkstaExcludeList = that.allStateList.filter(e => e.wrkstaCode !== CodeEnum.WORK_AFTER.key).filter(e => e.wrkstaCode !== CodeEnum.WORK_HEALTH.key)
  }
  return wrkstaExcludeList
}

// 左侧主检结论（枚举）
const paramterConfigList = that => {
  const dataList = Tools.clusionConfigList()
  // 左侧树形结构数据处理
  handlerConfitList(that, dataList)
}

// 获取右侧主检结论与建议
const getParameterDesList = async that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    mhkadvType: that.conclusion.rid
  }
  await that.$msSystem.get(that.api + '/npe/getParameterDes-1', data, true, true, getParameterListSuccess, that.error, that)
}

// 左侧模板切换赋值
const switchSetData = (that, data) => {
  that.rowIndex = null
  that.isEdit = true
  that.conclusion = data
  // 获取右侧模板数据详情
  getParameterDesList(that)
}

// 新增/修改主检结论与建议
const addParameterTemplate = that => {
  // 阻止重复多次点击提交
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  // 提交数据处理
  const data = handlerForm(that)
  that.$msSystem.postJson(that.api + `/npe/addOrModifyParameterDes-1`, data, true, true, addParameterTemplateSuccess, that.error, that)
}

// 处理建议初始值
const initParameterDgnadvInfo = that => {
  const parameterDgnadvInfo = {
    rid: null,
    num: null,
    dgnadvabb: '',
    ifSuggAbno: false,
    ifOnlyRhk: false,
    seveLevel: null,
    ifGrantJkz: false,
    ifSpe: false,
    ifRhk: false,
    rhkFreq: null,
    rhkIntDay: null,
    dgnadvfull: '',
    dgnadv: '',
    workStateList: [],
    parameterBadrsnList: [],
    parameterBhkitmcombiList: []
  }
  parameterDgnadvInfo.uid = 'uid_' + that.$msSystem.uuid()
  return JSON.parse(JSON.stringify(parameterDgnadvInfo))
}

// 职业、放射危害因素赋值
const expoHazards = (that, index) => {
  that.msForm.parameterDgnadvList[index].parameterBadrsnList.length = 0
  const badrsnList = (that.$refs[`hazardIndex${index}`] && that.$refs[`hazardIndex${index}`][0].getCheckDataList()) || []
  // 原始数据赋值
  that.msForm.parameterDgnadvList[index].parameterBadrsnList = hazardsHandler(badrsnList || [])
  // 接触危害因素赋值
  that.msForm.parameterDgnadvList[index].badrsn = badrsnList && badrsnList.map(item => item.badrsnName).join('、')
  if (!that.msForm.parameterDgnadvList[index].parameterBadrsnList.length) return
  // 清除项目组合校验
  that.$refs['msForm'].clearValidate([`parameterDgnadvList.${index}.parameterBhkitmcombiList`])
}

// 项目组合赋值
const portfolio = (that, index) => {
  that.msForm.parameterDgnadvList[index].parameterBhkitmcombiList.length = 0
  const parameterBhkitmcombiIdList = (that.$refs[`combIndex${index}`] && that.$refs[`combIndex${index}`][0].getCheckDataList()) || []
  // 原始数据赋值
  that.msForm.parameterDgnadvList[index].parameterBhkitmcombiList = bhkitmcombHandler(parameterBhkitmcombiIdList || [])
  // 项目组合赋值
  that.msForm.parameterDgnadvList[index].bhkits = parameterBhkitmcombiIdList && parameterBhkitmcombiIdList.map(item => item.bhkitmcombiName).join('、')

  if (!that.msForm.parameterDgnadvList[index].parameterBhkitmcombiList.length) return
  // 清除危害因素校验
  that.$refs['msForm'].clearValidate([`parameterDgnadvList.${index}.parameterBadrsnList`])
}

// 设置在岗状态组件下拉数据动态赋值
const assignWorkInfoList = (that, statesList) => {
  that.workInfoList = []
  that.workInfoList = that.workInfoStateList.filter(e => statesList.indexOf(e.wrkstaCode) !== -1)
  // 设置在岗状态组件下拉数据赋值
  that.msForm.parameterDgnadvList.map((item, index) => {
    that.$nextTick(() => {
      that.$refs[`selectWorkStats${index}`] && that.$refs[`selectWorkStats${index}`][0].setDataList(that.workInfoList)
    })
  })
}

// 清除选中的在岗状态
const clearWorkStatesLis = that => {
  if (that.$msSm.md5(JSON.stringify(that.conclusion.workStateList)) === that.$msSm.md5(JSON.stringify(that.msForm.workStateList))) return
  // 清除
  that.msForm.parameterDgnadvList.map((item, index) => {
    that.$set(item, 'workStateList', [])
    that.$set(item, 'states', '')
    // 在岗状态
    that.$refs[`selectWorkStats${index}`] && that.$refs[`selectWorkStats${index}`][0].setEchoDataKeyList(item.workStateList)
  })
}

// 在岗状态发生变化、结论模板维护数据变化
const modifyWorkStateList = (that, newValue, oldValue) => {
  newValue.map(item => {
    const index = that.msForm.workStateMhkadv.findIndex(e => e.workState === item)
    if (index === -1) {
      that.msForm.workStateMhkadv.push({
        workState: item,
        mhkadv: ''
      })
    }
  })
  // 修改后和修改前比较
  oldValue.map(item => {
    const index = newValue.findIndex(e => e === item)
    if (index === -1) {
      const idx = that.msForm.workStateMhkadv.findIndex(e => e.workState === item)
      if (idx === -1) return
      that.msForm.workStateMhkadv.splice(idx, 1)
    }
  })
}

// 弹框提示
const bouncedPromptInfo = (that, data) => {
  const message = '当前结论模板未保存，请确认是否切换？'
  that.$msSystem
    .windowTop()
    .vm.$confirm(`${message}`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      // 确认切换赋值
      switchSetData(that, data)
    })
    .catch(() => {
      that.$refs.configSearch.setCurrentNode(that.conclusion.rid)
    })
}

// 在指定光标位置插入内容
const insertContentHanle = (that, index, text, flag) => {
  const idx = that.blurIndex
  if (flag) {
    // 头部列表的模板结论
    const str = that.msForm.workStateMhkadv[index].mhkadv
    that.msForm.workStateMhkadv[index].mhkadv = str.slice(0, idx) + text + str.slice(idx)
    return
  }
  // 列表内的模板结论
  const str = that.msForm.parameterDgnadvList[index].dgnadv
  that.msForm.parameterDgnadvList[index].dgnadv = str.slice(0, idx) + text + str.slice(idx)
}

export default { getAllStateList, filterWrkstaList, compareParameterConfig, paramterConfigList, getParameterDesList, switchSetData, addParameterTemplate, initParameterDgnadvInfo, expoHazards, portfolio, assignWorkInfoList, clearWorkStatesLis, modifyWorkStateList, bouncedPromptInfo, insertContentHanle }

// 获取所有在岗状态
const getAllStateListSuccess = (data, that) => {
  if (data.type !== '00') return
  that.allStateList = data.wrkstaList || []
}

// 处理结论与建议内容（是否发生改变）
const handlerParameterDgnadvList = arr => {
  const list = []
  if (!arr.length) return list
  arr.map(e => {
    const obj = {
      rid: e.rid || null,
      num: e.num,
      dgnadvabb: e.dgnadvabb,
      ifSuggAbno: e.ifSuggAbno || false,
      ifOnlyRhk: e.ifOnlyRhk || false,
      seveLevel: e.seveLevel || null,
      ifGrantJkz: e.ifGrantJkz || false,
      ifSpe: e.ifSpe || false,
      ifRhk: e.ifRhk || false,
      rhkFreq: e.rhkFreq || '',
      rhkIntDay: e.rhkIntDay || '',
      dgnadvfull: e.dgnadvfull,
      dgnadv: e.dgnadv,
      workStateList: e.workStateList,
      badrsnList: [],
      parameterBhkitmcombiIdList: []
    }
    obj.badrsnList = (e.parameterBadrsnList && e.parameterBadrsnList.length && e.parameterBadrsnList.map(e1 => e1.hazards)) || []
    // 处理项目组合
    obj.parameterBhkitmcombiIdList = (e.parameterBhkitmcombiList && e.parameterBhkitmcombiList.length && e.parameterBhkitmcombiList.map(e1 => e1.bhkitmcombiId)) || []
    list.push(obj)
  })
  return list
}

// 获取主检结论与建议
const getParameterListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // 处理返回的模板数据
    handlerTmplateList(that, data.parameterDes || null)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 处理返回的模板数据（右侧）
const handlerTmplateList = (that, parameterDes) => {
  if (!parameterDes) return
  // 右侧赋值
  that.msForm.mhkadvType = parameterDes.mhkadvType
  that.msForm.mhkadv = parameterDes.mhkadv
  that.msForm.workStateMhkadv = hanlderReviewMhKadv(parameterDes.mhkadv, parameterDes.workStateList)
  that.msForm.workStateList = parameterDes.workStateList
  that.msForm.parameterDgnadvList = parameterDes.parameterDgnadvList.map(e => {
    e.uid = 'uid_' + that.$msSystem.uuid()
    return e
  })
  that.conclusion.mhkadvType = parameterDes.mhkadvType
  that.conclusion.mhkadv = parameterDes.mhkadv
  that.conclusion.workStateMhkadv = JSON.parse(JSON.stringify(hanlderReviewMhKadv(parameterDes.mhkadv, parameterDes.workStateList)))
  that.conclusion.workStateList = parameterDes.workStateList
  that.conclusion.parameterDgnadvList = JSON.parse(JSON.stringify(parameterDes.parameterDgnadvList))
  // 在岗状态组件下拉数据动态赋值
  assignWorkInfoList(that, that.msForm.workStateList)
  // 在岗状态、危害因素、项目组合组件赋值
  componentEcho(that)
}

// 在岗状态、危害因素、项目组合组件赋值
const componentEcho = that => {
  if (!that.msForm.parameterDgnadvList || !that.msForm.parameterDgnadvList.length) return
  that.msForm.parameterDgnadvList.map((item, index) => {
    that.$nextTick(() => {
      // 在岗状态
      that.$refs[`selectWorkStats${index}`] && that.$refs[`selectWorkStats${index}`][0].setEchoDataKeyList(item.workStateList)
      // 危害因素
      that.$refs[`hazardIndex${index}`] && that.$refs[`hazardIndex${index}`].length && that.$refs[`hazardIndex${index}`][0].setEchoCheckDataCodeList((item.parameterBadrsnList && item.parameterBadrsnList.map(e => e.hazards)) || [])
      // 项目组合
      that.$refs[`combIndex${index}`] && that.$refs[`combIndex${index}`].length && that.$refs[`combIndex${index}`][0].setEchoCheckDataCodeList((item.parameterBhkitmcombiList && item.parameterBhkitmcombiList.map(e => e.bhkitmcombiCode)) || [])
    })
    // 在岗状态
    item.states = statesNames(that, item.workStateList && item.workStateList)
    // 危害因素
    item.badrsn = item.parameterBadrsnList && item.parameterBadrsnList.map(e => e.badrsnName).join('、')
    // 项目组合
    item.bhkits = item.parameterBhkitmcombiList && item.parameterBhkitmcombiList.map(e => e.bhkitmcombiName).join('、')
    return item
  })
}

// 处理返回的结论模板数据
const handlerConfitList = (that, dataList) => {
  that.conclusionList = []
  that.conclusionList = dataList.map(item => {
    item.ifFinish = true
    item.ifNoStandard = false
    item.ifStd = false
    item.ifChoose = false
    item.ifEnable = true
    item.ifWarn = false
    item.rid = that.$msSystem.uuid()
    item.children = item.children.map(item => {
      item.name = item.value
      item.rid = item.key
      item.ifNoStandard = false
      item.ifStd = false
      item.ifChoose = true
      item.ifEnable = true
      item.ifFinish = true
      item.ifWarn = false
      return item
    })
    return item
  })
  // 设置数组件页面渲染数据
  that.$refs.configSearch.setDataList(that.conclusionList)
  if (that.conclusionList[0].children && that.conclusionList[0].children.length > 0) {
    that.$nextTick(() => {
      that.$refs.configSearch.setCurrentNode(that.conclusionList[0].children[0].rid)
      that.selectChange(that.conclusionList[0].children[0], true)
      that.isEdit = true
      // 获取右侧主检结论与建议
      getParameterDesList(that)
    })
  }
}

// 新增、修改模板提交
const addParameterTemplateSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$msSystem.message(`${data.mess}`, 'success')
    that.isEdit = true
    // 清除主检结论缓存
    that.$msApiCache.currencyCacheClear(that, CodeEnum.PARAMETER_MHKADV.key)
    // 获取右侧模板数据详情
    getParameterDesList(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 在岗状态回显处理
const statesNames = (that, workStateList) => {
  const arr = []
  workStateList.map(e => {
    const obj = that.workInfoStateList.find(e1 => e1.wrkstaCode === e)
    if (obj) {
      arr.push(obj.value)
    }
  })
  return arr.join('、')
}

// 危害因素获取数据处理
const hazardsHandler = hazards => {
  const list = []
  hazards.map(item => {
    const obj = {
      hazards: item.badrsnCode,
      badrsnName: item.badrsnName
    }
    list.push(obj)
  })
  return list
}

// 项目组合获取数据处理
const bhkitmcombHandler = bhkitmcombList => {
  const list = []
  bhkitmcombList.map(item => {
    const obj = {
      bhkitmcombiId: item.rid,
      bhkitmcombiName: item.bhkitmcombiName,
      bhkitmcombiCode: item.bhkitmcombiCode
    }
    list.push(obj)
  })
  return list
}

// 处理提交数据
const handlerForm = that => {
  const data = {
    mhkadv: handlerMhkadv(that),
    mhkadvType: that.msForm.mhkadvType,
    parameterDgnadvList: handlerParameterDgnadvList(that.msForm.parameterDgnadvList),
    workStateList: that.msForm.workStateList
  }
  return data
}

// 结论模板结论数据回显处理
const hanlderReviewMhKadv = (mhkadv, workInfoList) => {
  const arr = mhkadv.split('@@')
  const newArr = []
  if (arr.length === 1 && !arr[0].match(/<.*?>/g)) {
    workInfoList.map(e => {
      newArr.push({
        workState: e,
        mhkadv: ''
      })
    })
  } else {
    arr.map(item => {
      const arr1 = item.match(/<.*?>/g)
      const workState = arr1 && arr1.length ? arr1[0].replace(/</g, '').replace(/>/g, '') : ''
      if (workState) {
        newArr.push({
          workState,
          mhkadv: findStrSubtring(item, 0)
        })
      }
    })
  }
  return newArr
}

// 截取字符串指定字符后面的文字
const findStrSubtring = (str, num) => {
  let x = str.indexOf('>')
  for (let i = 0; i < num; i++) {
    x = str.indexOf('>', x + 1)
  }
  return str.substring(x + 1, str.length)
}

// 处理结论模板结论数据字符串拼接
const handlerMhkadv = that => {
  if (!that.msForm.workStateMhkadv.length) return
  let str = ''
  that.msForm.workStateMhkadv.map(item => {
    str += `<${item.workState}>${item.mhkadv}@@`
  })
  str = str.slice(0, -2)
  return str
}
