import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
import CommonJs from '../../js/common'

BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
let _this

// 从本地磁盘没有获取到在线参数配置时，请求在线参数的接口数据 // {"sheet":1,"tube":1}
const getStorePrintconfig = async that => {
  // 本地磁盘缓存(流转单)
  const arr = JSON.parse((await that.$msJsStore.getJsStore(CodeEnum.REGISTER_PRINT_SHEET.key)) || '[]')
  const printId = (await that.$msJsStore.getJsStore(CodeEnum.REGISTER_PRINT_MODEL.key)) !== 'null' ? await that.$msJsStore.getJsStore(CodeEnum.REGISTER_PRINT_MODEL.key) : ''
  // 本地磁盘缓存(条码)
  const barCode = JSON.parse((await that.$msJsStore.getJsStore(CodeEnum.REGISTER_PRINT_BARCODE.key)) || null)
  // 默认优先使用本地磁盘缓存
  that.printCode = barCode
  that.printId = printId
  if (arr.length) that.checkList = arr
}

// 设置本地磁盘缓存，存储上一次勾选的打印设置
const setDefaultPrintConfig = async that => {
  // 设置磁盘缓存(流转单)
  await that.$msJsStore.addJsStore([{ key: CodeEnum.REGISTER_PRINT_SHEET.key, value: JSON.stringify(that.checkList) }])
}

// 设置本地磁盘缓存，存储上一次勾选的打印设置
const setDefaultPrintCodeConfig = async that => {
  // 设置磁盘缓存(条码)
  await that.$msJsStore.addJsStore([{ key: CodeEnum.REGISTER_PRINT_BARCODE.key, value: JSON.stringify(that.printCode) }])
}
// 设置本地磁盘缓存，存储上一次选择的模版
const setDefaultModel = async that => {
  // 设置磁盘缓存(条码)
  await that.$msJsStore.addJsStore([{ key: CodeEnum.REGISTER_PRINT_MODEL.key, value: that.printId }])
}

// 预约、复检、今日登记接口请求
const getDetails = (that, obj, flag) => {
  const index = ~~obj.differenceType
  that.ifToday = false
  if (obj.flag) {
    that.ifToday = obj.flag
    // 今日登记详情
    registerTodayPromptInfo(that, obj, flag)
  } else if (index === 1) {
    // 预约详情
    bebhkInfo(that, obj.bebhkId, flag)
  } else if (index === 2) {
    // 复检详情
    rhkInfo(that, obj)
  } else if (index === 3) {
    // 延期详情
    delayInfo(that, obj)
  }
}

// 获取预约信息详情
const bebhkInfo = (that, rid, showNewest) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$store.commit('REGISTER_IF_REQUEST_DIALOG', true)
  clearVuexData(that)
  const data = {
    rid,
    showNewest: !showNewest ? false : true
  }
  that.$msSystem.get(that.api + '/npe/getBebhk-1', data, true, true, bebhkInfoSuccess, that.error, that)
}

// 获取复检信息详情
const rhkInfo = (that, obj) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$store.commit('REGISTER_IF_REQUEST_DIALOG', true)
  clearVuexData(that)
  const rhkList = obj.rhkList
  const rhkPeTypeMapList = []
  rhkList.map(item => {
    rhkPeTypeMapList.push({
      rhkId: item.rhkId,
      peType: item.peType
    })
  })
  const data = {
    rhkPeTypeMapList
    // delayId: obj.delayId || ''
  }
  that.$msSystem.postJson(that.api + '/npe/getRhk-1', data, true, true, rhkInfoSuccess, that.error, { that, rhkPeTypeMapList })
}

// 获取延期信息详情
const delayInfo = (that, obj) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$store.commit('REGISTER_IF_REQUEST_DIALOG', true)
  clearVuexData(that)
  that.$msSystem.get(that.api + '/npe/getTdTjDelay-1', { rid: obj.delayId }, true, true, delayInfoSuccess, that.error, that)
}

// 获取今日登记详情
const toDaytBhk = (that, rid, flag, showNewest) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$store.commit('REGISTER_IF_REQUEST_DIALOG', true)
  clearVuexData(that)
  const data = {
    rid,
    showNewest: !showNewest ? false : true
  }
  that.$msSystem.get(that.api + '/npe/geToDayBhk-1', data, true, true, toDaytBhkSuccess, that.error, { that, flag, showNewest })
}

// 今日登记信息提示
const registerTodayPromptInfo = (that, obj, flag) => {
  if (that.bhkcombiList.length && !flag) {
    that.$msSystem
      .windowTop()
      .vm.$msgbox({
        customClass: 'ms-message-box',
        iconClass: 'iconfont icon_td-Reconfirm-F',
        confirmButtonClass: 'ms-button ms-button-primary-28',
        cancelButtonClass: 'ms-button ms-button-secondary-28',
        title: '信息提示',
        message: '当前登记操作还未完成，选择今日登记信息将覆盖当前信息，是否继续？',
        confirmButtonText: '确认',
        showCancelButton: true,
        cancelButtonText: '取消',
        closeOnClickModal: false,
        type: 'warning'
      })
      .then(() => {
        toDaytBhk(that, obj.bhk.rid, obj.flag, flag)
      })
      .catch(() => {})
  } else {
    toDaytBhk(that, obj.bhk.rid, obj.flag, flag)
  }
}

// 危害因素获取对应项目组合接口
const getHazardList = that => {
  let hazardsList = []
  const hazardsBhkSchList = []
  // 非转岗
  if (!that.ifTransfer) {
    hazardsList = that.getHazardList()
  } else {
    // 转岗
    hazardsList = that.getHazardList()
  }
  // 设置vuex中的危害因素项目组合
  if (!hazardsList.length)
    return that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', {
      hazardsList: hazardsBhkSchList,
      allHazardsList: hazardsBhkSchList
    })
  // 获取危害因素
  that.$store.commit('REGISTER_IF_REQUEST_DIALOG', true)
  const addSettMethod = that.$store.state.RegisterDialog.registerAddSettMethod
  CommonJs.accordingApiHazardsList(that, hazardsList, addSettMethod)
    .then(res => {
      res.map(val => {
        hazardsBhkSchList.push(...val)
      })
      // 获取vuex中已收费的危害因素项目组合
      const chargeHazards = that.$store.state.RegisterDialog.registerBhkitmcombi.chargeHazardsList
      // 已收费的危害因素项目组合替换重新获取的危害因素项目组合
      const newHazards = CommonJs.replaceChargeHazardsList(chargeHazards, hazardsBhkSchList)
      // 获取所有的项目组合集合,根据已选择性别过滤危害因素项目组合
      that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', {
        allHazardsList: newHazards,
        hazardsList: filterSexBhkitmList(newHazards)
      })
      // 清除vuex中的后加的与危害因素中的项目组合重复的项目组合
      removeAfterList(that)
      // 清除vuex中的后加的与危害因素中的收费项目重复的收费项目
      removeAfterChgList(that)
      that.$store.commit('REGISTER_IF_REQUEST_DIALOG', false)
    })
    .catch(errorData => {
      // that.$msSystem.message(errorData.mess, 'error')
      // // 请求结束
      // that.$store.commit('REGISTER_IF_REQUEST', false)
    })
}

// 危害因素是否可以修改
const ifChangeHazardList = (that, hazards) => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  // 获取体检信息bhkId
  const bhkId = _this.$refs.registerUserIndex.getBhkId() || null
  const params = {
    bhkId,
    badrsnList: hazards
  }
  that.$msSystem.postJson(
    that.api + '/npe/judgeBhkitmcombiByBadrsnCode-0',
    params,
    true,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        if (data.canSave) {
          // 可以修改 关闭弹框
          // 非转岗
          if (!that.ifTransfer) return that.closeHazardConfirm()
          // 转岗
          that.preEventHazardConfirm()
          that.afterEventHazardConfirm()
        } else {
          // 不可修改
          that.$msSystem.message('存在已收费项目，无法调整', 'error')
        }
      } else {
        // 不可修改
        that.$msSystem.message('网络连接失败', 'error')
      }
    },
    that.error
  )
}

// 套餐危害因素获取数据处理
const hazardsHandler = (hazards, flag) => {
  const list = []
  if (!hazards) return list
  hazards.map(item => {
    const obj = {
      ifCancel: item.ifCancel === false ? false : true,
      badrsnCode: item.badrsnCode,
      badrsnName: item.badrsnName,
      upBadrsnCode: item.upBadrsnCode
    }
    if (flag) {
      obj.bhkschRid = (item.fkByBhkschId && item.fkByBhkschId.rid) || ''
    }
    list.push(obj)
  })
  return list
}

// 清除在岗状态、危害因素、危害因素项目组合
const clearHazardsInfo = that => {
  // 清除vuex中的在岗状态
  removeWorkState(that)
  // 清除所有的vuex中的危害因素
  removeExpoHazardsList(that)
  // 清除vuex中的危害因素中的项目组合
  removeHazardsList(that)
}

// 清除vuex中的在岗状态
const removeWorkState = that => {
  that.$store.commit('REGISTER_USER_INFO_DIALOG', { workState: '' })
}

// 清除所有的vuex中的危害因素
const removeExpoHazardsList = that => {
  // 清除所有的vuex中的危害因素
  that.$store.commit('REGISTER_USER_INFO_DIALOG', { expoHazardsList: [] })
  // 清除转岗危害因素
  that.$store.commit('REGISTER_TRANSFER_DIALOG', { beforeExpoHazardsList: [], afterExpoHazardsList: [] })
  ifTransferExpoHazardInfo({ preTransfer: [], afterTransfer: [] })
}

// 根据体检类型清除对应的危害因素
const removePeTypeExpoHazardsList = (that, mutexPeTypeList) => {
  if (!mutexPeTypeList.length) return
  // 有无职业和放射体检类型
  if (mutexPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && mutexPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) return
  // vuex中的危害因素
  const expoHazardsList = that.$store.state.RegisterDialog.registerUserInfo.expoHazardsList
  const beforeExpoHazardsList = that.$store.state.RegisterDialog.registerTransfer.beforeExpoHazardsList
  const afterExpoHazardsList = that.$store.state.RegisterDialog.registerTransfer.afterExpoHazardsList
  let newExpoHazardsList = [],
    newBeforeExpoHazardsList = [],
    newAfterExpoHazardsList = []
  if (mutexPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && mutexPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    // 职业
    if (!that.ifTransfer) {
      newExpoHazardsList = expoHazardsList.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
    } else {
      newBeforeExpoHazardsList = beforeExpoHazardsList.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
      newAfterExpoHazardsList = afterExpoHazardsList.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
    }
  } else if (mutexPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && mutexPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    // 放射
    if (!that.ifTransfer) {
      newExpoHazardsList = expoHazardsList.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
    } else {
      newBeforeExpoHazardsList = beforeExpoHazardsList.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
      newAfterExpoHazardsList = afterExpoHazardsList.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
    }
  } else if (mutexPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && mutexPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    // 职业和放射都清除
    newExpoHazardsList = []
    newBeforeExpoHazardsList = []
    newAfterExpoHazardsList = []
  }
  // 设置vuex中的危害因素
  that.$store.commit('REGISTER_USER_INFO_DIALOG', { expoHazardsList: newExpoHazardsList })
  that.$store.commit('REGISTER_TRANSFER_DIALOG', {
    beforeExpoHazardsList: newBeforeExpoHazardsList,
    afterExpoHazardsList: newAfterExpoHazardsList
  })
  ifTransferExpoHazardInfo({
    preTransfer: newBeforeExpoHazardsList,
    afterTransfer: newAfterExpoHazardsList
  })
}

// 清除vuex中的危害因素中的项目组合
const removeHazardsList = that => {
  that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', {
    hazardsList: [],
    allHazardsList: [],
    chargeHazardsList: []
  })
}

// 清除vuex中对应的性别套餐
const removeSexBhkschList = (that, sex) => {
  // 获取vuex中的套餐
  const registerBhkschList = that.$store.state.RegisterDialog.registerBhkschList
  const list = [],
    BhkschRids = []
  let flag = false
  for (let i = 0, len = registerBhkschList.length; i < len; i++) {
    if (!registerBhkschList[i].sex || (registerBhkschList[i].sex && registerBhkschList[i].sex === sex)) {
      list.push(registerBhkschList[i])
    }
    // 获取被清除的套餐rid
    if (registerBhkschList[i].sex && registerBhkschList[i].sex !== sex) {
      BhkschRids.push(registerBhkschList[i].rid)
      // 判断清除的套餐中是否有职业或放射套餐
      flag = CommonJs.ifRemoveBhkSchList(registerBhkschList[i], flag)
    }
  }
  that.$store.commit('REGISTER_BHKSCH_LIST_DIALOG', list)
  // 清除vuex中对应套餐中的项目组合 套餐bhkschRid
  CommonJs.removeBhkschList(that, BhkschRids, that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList, 'REGISTER_BHKITMCOMBI_DIALOG')
  // 清除vuex中对应套餐中的收费项目 套餐bhkschRid
  CommonJs.removeBhkchgList(that, BhkschRids, that.$store.state.RegisterDialog.registerChgitm.bhkchgList, 'REGISTER_CHGITM_DIALOG')
  if (BhkschRids.length) {
    // 恢复vuex中的套餐中的项目组合的是否被替换ifBeReplaced：false,清除vuex中的替换的项目组合
    CommonJs.restoreBhkschList(that, that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList, that.$store.state.RegisterDialog.registerBhkitmcombi.afterList, 'REGISTER_BHKITMCOMBI_DIALOG')
  } else {
    // 清除vuex中的替换的性别不符合的项目组合
    CommonJs.removeReplaceList(that, sex, that.$store.state.RegisterDialog.registerBhkitmcombi.replaceList, 'REGISTER_BHKITMCOMBI_DIALOG', that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList)
  }
  // 清除通用套餐中的不符合性别的项目组合
  CommonJs.filterSexBhkSchList(that, sex, that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList, that.$store.state.RegisterDialog.registerChgitm.bhkchgList, that.$store.state.RegisterDialog.registerChgitm.nonMiffeList, 'REGISTER_BHKITMCOMBI_DIALOG', 'REGISTER_CHGITM_DIALOG')
  // 清除vuex中的后加的性别不符合的项目组合
  CommonJs.removeSexAfterList(that, sex, that.$store.state.RegisterDialog.registerBhkitmcombi.afterList, 'REGISTER_BHKITMCOMBI_DIALOG')
  // 清除vuex中危害因素中的不合符性别的项目组合
  CommonJs.removeSexHazardsList(that, sex, that.$store.state.RegisterDialog.registerBhkitmcombi.allHazardsList, 'REGISTER_BHKITMCOMBI_DIALOG')
  // 清除vuex中对应的套餐中的非体检收费项目
  CommonJs.removeBhkChgNonMiffeeList(that, BhkschRids, that.$store.state.RegisterDialog.registerChgitm.nonMiffeList || [], 'REGISTER_CHGITM_DIALOG')
  // 如果清除的套餐中有职业和放射的套餐
  if (flag) {
    removeRadiationList(that, BhkschRids)
  }
}

// 清除vuex中的企业套餐
const removePerCrptBhkschList = that => {
  // 获取vuex中的套餐
  const registerBhkschList = that.$store.state.RegisterDialog.registerBhkschList
  const list = [],
    BhkschRids = []
  let flag = false
  for (let i = 0, len = registerBhkschList.length; i < len; i++) {
    // 通用套餐
    if (!registerBhkschList[i].ifCrptProg) {
      list.push(registerBhkschList[i])
    }
    // 获取被清除的套餐rid
    if (registerBhkschList[i].ifCrptProg) {
      BhkschRids.push(registerBhkschList[i].rid)
      // 判断清除的套餐中是否有职业或放射套餐
      flag = CommonJs.ifRemoveBhkSchList(registerBhkschList[i], flag)
    }
  }
  that.$store.commit('REGISTER_BHKSCH_LIST_DIALOG', list)
  // 清除vuex中对应套餐中的项目组合 套餐bhkschRid
  CommonJs.removeBhkschList(that, BhkschRids, that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList, 'REGISTER_BHKITMCOMBI_DIALOG')
  // 清除vuex中对应套餐中的收费项目 套餐bhkschRid
  CommonJs.removeBhkchgList(that, BhkschRids, that.$store.state.RegisterDialog.registerChgitm.bhkchgList, 'REGISTER_CHGITM_DIALOG')
  if (BhkschRids.length) {
    // 恢复vuex中的套餐中的项目组合的是否被替换ifBeReplaced：false,清除vuex中的替换的项目组合
    CommonJs.restoreBhkschList(that, that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList, that.$store.state.RegisterDialog.registerBhkitmcombi.afterList, 'REGISTER_BHKITMCOMBI_DIALOG')
  }
  // 如果清除的套餐中有职业和放射的套餐
  if (flag) {
    removeRadiationList(that, BhkschRids)
  }
}

// 清除vuex中对应的体检类型的套餐
const removePeTypeBhkschList = (that, arr, clear) => {
  // arr体检类型 [3,4]
  if (!arr.length && !that.PeTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && !that.PeTypeList.includes(CodeEnum.PE_RADIATION.key)) return
  const commonWorkState = [CodeEnum.WORK_BEFORE.key, CodeEnum.WORK_DURING.key, CodeEnum.WORK_LEAVE.key]
  // 获取vuex中的套餐
  const registerBhkschList = that.$store.state.RegisterDialog.registerBhkschList
  const list = [],
    BhkschRids = []
  let flag = false
  for (let i = 0, len = registerBhkschList.length; i < len; i++) {
    // 体检类型中同时包含职业+放射
    if (!arr.length && that.PeTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && that.PeTypeList.includes(CodeEnum.PE_RADIATION.key) && (registerBhkschList[i].peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) || registerBhkschList[i].peTypeList.includes(CodeEnum.PE_RADIATION.key))) {
      // 职业+放射套餐中有非公共在岗状态
      if (commonWorkState.includes(registerBhkschList[i].workState)) {
        list.push(registerBhkschList[i])
      } else {
        BhkschRids.push(registerBhkschList[i].rid)
        flag = true
      }
    }
    if (arr.length && !arr.some(value => registerBhkschList[i].peTypeList.includes(value))) {
      list.push(registerBhkschList[i])
    }
    if (arr.length && arr.some(value => registerBhkschList[i].peTypeList.includes(value))) {
      // 获取被清除的套餐rid
      BhkschRids.push(registerBhkschList[i].rid)
      // 判断清除的套餐中是否有职业或放射套餐
      flag = CommonJs.ifRemoveBhkSchList(registerBhkschList[i], flag)
    }
  }
  that.$store.commit('REGISTER_BHKSCH_LIST_DIALOG', list)
  // 清除vuex中对应套餐中的项目组合 套餐bhkschRid
  CommonJs.removeBhkschList(that, BhkschRids, that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList, 'REGISTER_BHKITMCOMBI_DIALOG')
  // 清除vuex中对应套餐中的收费项目 套餐bhkschRid
  CommonJs.removeBhkchgList(that, BhkschRids, that.$store.state.RegisterDialog.registerChgitm.bhkchgList, 'REGISTER_CHGITM_DIALOG')
  if (BhkschRids.length) {
    // 恢复vuex中的套餐中的项目组合的是否被替换ifBeReplaced：false,清除vuex中的替换的项目组合
    CommonJs.restoreBhkschList(that, that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList, that.$store.state.RegisterDialog.registerBhkitmcombi.afterList, 'REGISTER_BHKITMCOMBI_DIALOG')
  }
  // 清除的套餐中有职业或放射套餐
  if (flag) {
    removeRadiationList(that, BhkschRids)
  } else if (clear) {
    // 无职业和放射套餐，清除危害因素
    removePeTypeExpoHazardsList(that, arr)
  }
  // 清除非体检费的保存
  that.$store.commit('REGISTER_CHGITM_DIALOG', { nonMiffeList: [] })
}

// 清除的套餐中有职业或放射套餐
const removeRadiationList = (that, arr) => {
  if (!arr.length) return
  // 从vuex中获取转岗信息
  const ifTransfer = that.$store.state.RegisterDialog.registerIfTransfer
  // 非转岗-清除不符合的套餐对应的vuex中的危害因素
  if (!ifTransfer) {
    // 获取vuex中的非转岗的危害因素信息
    const hazards = that.$store.state.RegisterDialog.registerUserInfo.expoHazardsList
    // 判断哪些危害因素是套餐中的
    // 清除vuex中的危害因素
    const newHazards = CommonJs.removePeTypeBhkitmcombi(arr, hazards)
    // 设置vuex中的危害因素
    that.$store.commit('REGISTER_USER_INFO_DIALOG', { expoHazardsList: newHazards })
    expoHazardInfo(newHazards)
    // 清除后的套餐没有职业和放射的套餐-继续清除在岗状态
    // 体检类型有无职业和放射
    if (!CommonJs.ifPeBhkSchList(that.$store.state.RegisterDialog.registerBhkschList) && that.PeTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1 && that.PeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1) {
      removeWorkState(that)
    }
  }
  // 转岗-清除不符合的套餐对应的vuex中的危害因素（转岗前+转岗后）
  if (ifTransfer) {
    // vuex中获取转岗前危害因素
    const preHazards = that.$store.state.RegisterDialog.registerTransfer.beforeExpoHazardsList
    // vuex中获取转岗后危害因素
    const afterHazards = that.$store.state.RegisterDialog.registerTransfer.afterExpoHazardsList
    // 清楚不符合条件的危害因素
    const newpreHazards = CommonJs.removePeTypeBhkitmcombi(arr, preHazards)
    const newafterHazards = CommonJs.removePeTypeBhkitmcombi(arr, afterHazards)
    // 设置vuex中的危害因素
    ifTransferExpoHazardInfo({ preTransfer: newpreHazards, afterTransfer: newafterHazards })
    that.$store.commit('REGISTER_TRANSFER_DIALOG', {
      beforeExpoHazardsList: newpreHazards,
      afterExpoHazardsList: newafterHazards
    })
  }
}

// 清除vuex中的后加的与套餐中的收费项目重复的收费项目
const removechgAfterList = that => {
  // vuex中获取套餐中的收费项目
  const bhkchgList = that.$store.state.RegisterDialog.registerChgitm.bhkchgList
  // vuex中获取后加的收费项目
  const afterList = that.$store.state.RegisterDialog.registerChgitm.afterList
  if (!afterList.length || !bhkchgList.length) return
  const newAfterList = CommonJs.removeUnqiueBhkschList(afterList, bhkchgList, 'rid')
  // 设置vuex中的后加的项目组合
  that.$store.commit('REGISTER_CHGITM_DIALOG', { afterList: newAfterList })
}

// 清除vuex中的后加的与危害因素中的项目组合重复的项目组合
const removeAfterList = that => {
  // vuex中获取后加的项目组合
  const afterList = that.$store.state.RegisterDialog.registerBhkitmcombi.afterList
  // vuex中获取危害因素中的项目组合
  const hazardsList = that.$store.state.RegisterDialog.registerBhkitmcombi.hazardsList
  if (!afterList.length || !hazardsList.length) return
  const newAfterList = CommonJs.removeUnqiueBhkschList(afterList, hazardsList, 'bhkitmcombiCode')
  // 设置vuex中的后加的项目组合
  that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', { afterList: newAfterList })
}

// 清除vuex中的后加的与危害因素中的收费项目重复的收费项目
const removeAfterChgList = that => {
  // vuex中获取后加的收费项目
  const afterList = that.$store.state.RegisterDialog.registerChgitm.afterList
  // vuex中获取危害因素中的项目组合
  const hazardsList = that.$store.state.RegisterDialog.registerBhkitmcombi.hazardsList
  if (!afterList.length || !hazardsList.length) return
  // 获取危害因素中项目组合中的所有收费项目
  const chgList = []
  hazardsList.map(item => {
    if (item.chgitmList && item.chgitmList.length) {
      chgList.push(...item.chgitmList)
    }
  })
  const newAfterList = CommonJs.removeUnqiueBhkschList(afterList, chgList, 'rid')
  // 设置vuex中的后加的收费项目
  that.$store.commit('REGISTER_CHGITM_DIALOG', { afterList: newAfterList })
}

// 清除危害因素项目组合中对应的体检类型
const removePeTypeHazardsList = (that, mutexPeTypeList) => {
  // vuex中获取的危害因素项目组合
  const allHazardsList = that.$store.state.RegisterDialog.registerBhkitmcombi.allHazardsList
  const hazardsList = that.$store.state.RegisterDialog.registerBhkitmcombi.hazardsList
  if (!hazardsList.length || !allHazardsList.length) return
  // 设置vuex中危害因素项目组合
  that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', {
    hazardsList: removeAllHazardsList(hazardsList, mutexPeTypeList),
    allHazardsList: removeAllHazardsList(allHazardsList, mutexPeTypeList)
  })
}

// 清除vuex中的危害因素项目组合对应体检类型
const removeAllHazardsList = (hazardsList, mutexPeTypeList) => {
  const arr = []
  for (let i = 0, len = hazardsList.length; i < len; i++) {
    const intersectionArr = hazardsList[i].workInfoList.filter(v => mutexPeTypeList.indexOf(v.peType) === -1)
    if (intersectionArr.length) {
      arr.push(hazardsList[i])
    }
  }
  return arr
}

// 清除vuex中的后加的对应的体检类型的项目组合
const removePeTypeAfterList = (that, mutexPeTypeList) => {
  // vuex中获取后加的项目组合
  const afterList = that.$store.state.RegisterDialog.registerBhkitmcombi.afterList
  if (!afterList.length) return
  const arr = []
  for (let i = 0, len = afterList.length; i < len; i++) {
    const intersectionArr = afterList[i].workInfoList.filter(v => !mutexPeTypeList.includes(v.peType))
    if (intersectionArr.length) {
      afterList[i].workInfoList = intersectionArr
      arr.push(afterList[i])
    }
  }
  // 设置vuex中的后加的项目组合
  that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', { afterList: arr })
}

// 体检登记api提交
const registerApi = that => {
  that.$store.commit('ROUTER_LOADING', true)
  // 重新处理拍照图片数据
  if (that.idcPhotoPath) {
    that.submitData.idcPhoto = that.idcPhotoPath
  }
  if ((that.idcPhotoPath && that.livePhotoPath) || that.livePhotoPath) {
    that.submitData.photo = that.livePhotoPath
  } else if (that.idcPhotoPath && !that.livePhotoPath) {
    that.submitData.photo = that.idcPhotoPath
  }
  that.submitData.newBarCode = that.newBarCode
  that.$msSystem.postJson(that.api + `/npe/addOrModifyBhk-1`, that.submitData, true, true, registerApiSuccess, that.error, that)
}

// 登记结束后获取本地磁盘缓存，清空体检信息
const storeGetClear = that => {
  _this = that
  // that.$msApiCache.parameterCacheValue(that, CodeEnum.EXAMINATION_REGISTRATION.key, parameterValue => {
  //   that.configClear = parameterValue || '2'
  // })
}

// 职业、放射危害因素类别赋值(非转岗)
const expoHazardInfo = badrsnList => {
  // 职业
  const expoHazards = badrsnList
    .filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
    .map(item => item.badrsnName)
    .join('、')
  // 放射
  const expoRaHazards = badrsnList
    .filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
    .map(item => item.badrsnName)
    .join('、')
  // 设置接触危害因素
  _this.$refs.registerUserIndex.setExpoHazardInfo({ expoHazards, expoRaHazards })
}
// 职业、放射危害因素类别赋值(非转岗)
const expoHazardInfoTwo = (one, two) => {
  const expoHazards = one.join('、')
  const expoRaHazards = two.join('、')
  // 设置接触危害因素
  _this.$refs.registerUserIndex.setExpoHazardInfo({ expoHazards, expoRaHazards })
}

// 职业、放射危害因素类别赋值(转岗)
const ifTransferExpoHazardInfo = ({ preTransfer, afterTransfer }) => {
  _this.$refs.RegisterTransferIndex.setPreEventHazard(preTransfer)
  _this.$refs.RegisterTransferIndex.setAfterEventHazard(afterTransfer)
}

// 清除vuex中的关于体检登记的数据
const clearVuexData = that => {
  that.$store.commit('REGISTER_USER_INFO_DIALOG', { sex: '', workState: '', expoHazardsList: [] })
  that.$store.commit('REGISTER_TRANSFER_DIALOG', { beforeExpoHazardsList: [], woafterExpoHazardsList: [] })
  that.$store.commit('REGISTER_SETT_METHOD_DIALOG', CodeEnum.PAY_AFTER.key)
  that.$store.commit('REGISTER_ADD_SETT_METHOD_DIALOG', CodeEnum.PAY_PREPAID.key)
  that.$store.commit('REGISTER_IF_DGN_DIALOG', false)
  that.$store.commit('REGISTER_BHKSCH_LIST_DIALOG', [])
  that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', {
    bhkschList: [],
    replaceList: [],
    equList: [],
    rhkList: [],
    allHazardsList: [],
    hazardsList: [],
    chargeHazardsList: [],
    afterList: [],
    duplicateList: []
  })
  that.$store.commit('REGISTER_CHGITM_DIALOG', {
    bhkchgList: [],
    afterList: [],
    nonMiffeList: [],
    originalMiffeList: []
  })
  that.$store.commit('REGISTER_CONDITIONS_DIALOG', {
    registerIfSett: false,
    registerIfChgdhx: false,
    registerIfExve: false,
    registerIfCollection: false
  })
  // 清空人员基本信息
  that.$refs.registerUserIndex.setClearUserInfo()
  // 非转岗 清除人员信息中的除基本信息、危害因素等信息
  that.$refs.registerUserIndex.setClearBusiniessInfo()
  // 清空消息提醒
  // that.eventMessageRemind([])
}

// 体检登记成功后根据配置，清空页面信息
const accordingConfigClear = (that, flag) => {
  // 清空消息提醒
  // that.eventMessageRemind([])
  // 清空预约、详情、今日登记信息
  that.$store.commit('REGISTER_DIFF_DIALOG', 0)
  // 清空详情套餐字段
  that.$store.commit('REGISTER_PACKAGE_DIALOG', false)
  // 清空预约、登记信息
  that.medicalInfo = {}
  // 恢复vuex中收费、合成通知单、单科录入、前置完成默认值
  that.$store.commit('REGISTER_CONDITIONS_DIALOG', {
    registerIfSett: false,
    registerIfChgdhx: false,
    registerIfExve: false,
    registerIfCollection: false
  })
  // 恢复主检状态（默认未主检）
  that.$store.commit('REGISTER_IF_DGN_DIALOG', false)
  // 数据初始化
  that.$refs.registerUserIndex.initOldMsForm()
  clearAll(that, flag)
}

// 流转单（checkList） 1打印、2预览、条码printCode： 1
const printer = async (that, bhkId, hhkCode) => {
  // 条码打印
  if (_this.printCode) {
    // 打印条码
    await printTubeFastreport(_this, bhkId)
  }
  // 流转单打印、预览
  if (!_this.checkList.length) return
  if (_this.checkList.indexOf(1) !== -1) {
    //  打印
    await printSheetFastreport(_this, bhkId, that.printId, 1)
  }
  if (_this.checkList.indexOf(2) !== -1) {
    // 预览
    await printSheetFastreport(_this, bhkId, that.printId, 2)
  }
}

// 根据性别sex过滤项目组合/收费项目列表 '男' '10010001','女' '10010002'
const filterSexBhkitmList = data => {
  if (!data && !data.length) return []
  const sex = _this.registerSex && _this.registerSex === CodeEnum.CODE_SEX_MAN.key ? CodeEnum.CODE_SEX_WOMAN.key : _this.registerSex && _this.registerSex === CodeEnum.CODE_SEX_WOMAN.key ? CodeEnum.CODE_SEX_MAN.key : ''
  const filterSexList = data.filter(item => item.sex !== sex || !sex)
  return filterSexList
}

//获取提交数据submitData
const getSubmitData = that => {
  that.submitData = {}
  // 获取人员信息、岗位信息 非转岗
  const empInfo = that.$refs.registerUserIndex.getData()
  // 转岗
  if (that.ifTransfer) {
    empInfo.workInfoList = that.$refs.RegisterTransferIndex.getWorkInfoList()
  }

  // 岗位信息中危害因素、照射种类处理
  empInfo.workInfoList = hazards(empInfo.workInfoList)
  const peTypeList = that.$store.state.RegisterDialog.registerPeTypeList
  // 福利、招工、从业 默认赋值用工单位
  if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1 && (peTypeList.indexOf(CodeEnum.PE_EMPLOYED.key) !== -1 || peTypeList.indexOf(CodeEnum.PE_HIRE.key) !== -1 || peTypeList.indexOf(CodeEnum.PE_WELFARE.key) !== -1)) {
    empInfo.workCrpt = {
      rid: (empInfo.perCrpt && empInfo.perCrpt.rid) || null
    }
  }

  // id 企业、用工单位rid 为空时赋值null
  that.submitData = Object.assign({}, empInfo)
  that.submitData.ifVip = that.ifVip
  that.submitData.ifAppo = that.submitData.bebhkId ? true : false
  that.submitData.ifRhk = that.submitData.rhkIdList && that.submitData.rhkIdList.length ? true : false
  that.submitData.ifDelayBhk = that.submitData.delayId ? true : false
  that.submitData.bebhkId = that.submitData.bebhkId || null
  // rhkIdList 复检rid集合
  that.submitData.rhkIdList = that.submitData.rhkIdList || null
  that.submitData.rid = that.submitData.rid || null
  // 延期
  that.submitData.delayId = that.submitData.delayId || null
  // 监测类型默认值（职业、放射）PeTypeList
  if (that.PeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && that.PeTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    that.submitData.moniType = undefined
  }
  // 早餐 breakfast
  that.submitData.breakfast = null
  // 获取套餐收费方式（默认后付费）
  that.submitData.settMethod = that.$store.state.RegisterDialog.registerSettMethod || 2
  // 获取套餐
  that.submitData.bhkschList = []
  if (that.bhkschList.length) {
    // 根据早餐等级 获取最大值
    const breakfastLevel = Math.max.apply(
      Math,
      that.bhkschList.map((item, index) => {
        return item.breakfastLevel
      })
    )
    const obj = that.bhkschList.find(e => e.breakfastLevel === breakfastLevel)
    // 早餐
    that.submitData.breakfast = (obj && obj.breakfast) || null
    // 处理套餐（等价项目组-删除被替换的等价项目组合价格）
    that.bhkschList.map(item => {
      // 获取被替换的等价项目组合的应收价格、协议价格综合
      // const itemObj = getBeReplacedEquivalent(that, item)
      // 获取套餐的收费项目总价格（被删除的收费项目）
      const { amoutRevieveTotal } = getDelBhkSchg(that, item)
      that.submitData.bhkschList.push({
        bhkschId: item.rid,
        amoutReceivable: new BigNumber(amoutRevieveTotal),
        agreeAmount: item.agreeAmount,
        needUpdate: !item.needUpdate ? false : true
      })
    })
  }
  // 登记方式
  that.submitData.peMode = that.submitData.peMode ? that.submitData.peMode : 1
  // 登记信息保存类型（现场登记）
  that.submitData.operateType = 2
  // 登记信息是否为外出
  if (!that.submitData.rid || that.submitData.ifAppo || that.submitData.ifRhk) {
    // 新增 | 预约 | 复检
    that.submitData.ifOut = that.ifOut
  } else {
    // 修改
    that.submitData.ifOut = that.submitData.ifOut || false
  }
  that.submitData.wxScanCode = ''
  // 登记信息是否是微信扫码登记 ：不存在微信套餐 | 存在微信扫码套餐，套餐是否在登记套餐中
  // const bhkIndex = that.bhkschList.findIndex(e => e.rid === that.wxScancodeBhksch?.rid)
  // if ((that.wxScancode && !that.wxScancodeBhksch) || (that.wxScancodeBhksch && that.wxScancodeBhksch.rid && bhkIndex !== -1)) {
  //   that.submitData.wxScanCode = that.wxScancode
  // }
  // 获取项目组合(套餐外的项目组合收费方式根据收费项目的收费方式重新定义)
  // 收费项目收费方式全部统一
  that.submitData.bhkcombiList = []
  if (that.bhkcombiList.length) {
    that.bhkcombiList.map(item => {
      const obj = {
        bhkitmcombiId: item.rid,
        settMethod: item.settMethod,
        ifSett: item.ifSett ? item.ifSett : item.chgitmList && item.chgitmList.length === 0 ? true : false,
        ifReplace: item.ifReplace || false,
        ifAfter: item.ifAfter || false,
        ifEqu: item.ifEqu || false,
        workInfoList: item.workInfoList
      }
      // 非套餐内的项目组合
      if (item.settMethod !== 3) {
        if (item.chgitmList && item.chgitmList.length) {
          const settMethods = []
          for (let i = 0, len = item.chgitmList.length; i < len; i++) {
            // 和收费项目列表比较
            const obj = that.bhkchgList.find(e => e.rid === item.chgitmList[i].rid)
            settMethods.push((obj && obj.settMethod) || 0)
          }
          // 收费项目中的收费方式全都为后付费，对应的项目组合的收费方式也要改为后付费
          if (CommonJs.isAllEqual(settMethods)) {
            obj.settMethod = settMethods[0]
          }
        }
      }
      that.submitData.bhkcombiList.push(obj)
    })
  }
  // 获取收费项目
  // 套餐协议折扣率 = 套餐协议金额/原价
  // 应收金额 = 套餐协议金额 - 减免金额
  // 减免折扣率 = 应收金额/套餐协议金额
  // 非体检费-提交（分开提交）未计算且未合成通知单 + 已结算或已合成通知单的
  that.submitData.bhkchgList = []
  if (that.bhkchgList.length) {
    that.bhkchgList.map(item => {
      that.submitData.bhkchgList.push({
        chgitmId: item.rid,
        benchPrice: item.benchPrice || item.amouMoney,
        progAgreeAmount: item.progAgreeAmount || item.agreeAmount || 0,
        progAgreeDiscnt: item.progAgreeDiscnt || CommonJs.percent(item.agreeAmount || item.amouMoney, new BigNumber(item.amouMoney).times(item.cnum).toFormat(2)),
        cnum: item.cnum,
        amoutReceivable: item.amoutReceivable,
        reduDiscnt: item.reduDiscnt || CommonJs.percent(item.amoutReceivable || item.agreeAmount || item.amouMoney, item.agreeAmount),
        reduAmount: item.reduAmount || 0,
        ifSett: item.ifSett || false,
        settMethod: item.settMethod || 1,
        ifAfter: item.ifAfter || false
      })
    })
  }

  // 获取套餐删除的项目组合集合rid schDelList
  that.submitData.schDelList = []
  const bhkschList = that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList
  if (!bhkschList.length) return
  const rids = bhkschList.filter(e => e.ifSchDel).map(e => e.rid)
  that.submitData.schDelList.push(...rids)
}

const handleRemoveBhkSchList = (that, bhkschList, checkList) => {
  // 获取套餐信息
  const bhkschInfoList = that.$store.state.RegisterDialog.registerBhkschList
  if (!bhkschInfoList.length) return
  if (!checkList.length) {
    // 清除所有套餐信息
    that.$store.commit('REGISTER_SETT_METHOD_DIALOG', 1)
    that.$store.commit('REGISTER_BHKSCH_LIST_DIALOG', [])
    that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', { bhkschList: [] })
    that.$store.commit('REGISTER_CHGITM_DIALOG', { bhkchgList: [] })
  }
  const removeBhkschRids = [],
    checkListComCodes = checkList.map(e => e.bhkitmcombiCode)
  // 找出套餐项目组合与添加的项目组合中重合的项目组合
  for (let i = 0, len = bhkschInfoList.length; i < len; i++) {
    const filterComb = bhkschList.filter(e => e.bhkschRid === bhkschInfoList[i].rid)
    const filterCombCodes = filterComb.map(e => e.bhkitmcombiCode)
    const result = CommonJs.intersection(filterCombCodes, checkListComCodes)
    const flag = filterComb.findIndex(e => e.ifBeReplaced)
    if (!result.length && flag === -1) {
      removeBhkschRids.push(bhkschInfoList[i].rid)
    }
  }
  // 找出要删除的套餐的rid
  if (!removeBhkschRids.length) return
  // 根据套餐rid 清除对应的套餐信息
  removeBhkschInfo(that, removeBhkschRids, bhkschInfoList)
}

// 根据套餐rid 清除对应的套餐信息
const removeBhkschInfo = (that, BhkschRids, bhkschInfoList) => {
  const list = []
  for (let i = 0, len = bhkschInfoList.length; i < len; i++) {
    if (BhkschRids.indexOf(bhkschInfoList[i].rid) === -1) {
      list.push(bhkschInfoList[i])
    }
  }
  that.$store.commit('REGISTER_BHKSCH_LIST', list)
  // 清除vuex中对应套餐中的项目组合 套餐bhkschRid
  CommonJs.removeBhkschList(that, BhkschRids, that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList, 'REGISTER_BHKITMCOMBI_DIALOG')
  // 清除vuex中对应套餐中的收费项目 套餐bhkschRid
  CommonJs.removeBhkchgList(that, BhkschRids, that.$store.state.RegisterDialog.registerChgitm.bhkchgList, 'REGISTER_CHGITM_DIALOG')
  // 清除非体检费的保存
  // that.$store.commit('REGISTER_CHGITM', { nonMiffeList: [] })
}

export default {
  handleRemoveBhkSchList,
  getStorePrintconfig,
  setDefaultPrintConfig,
  setDefaultModel,
  setDefaultPrintCodeConfig,
  getDetails,
  registerTodayPromptInfo,
  getHazardList,
  ifChangeHazardList,
  removeAfterList,
  removeAfterChgList,
  hazardsHandler,
  clearHazardsInfo,
  removeWorkState,
  removeExpoHazardsList,
  removeHazardsList,
  removechgAfterList,
  removeSexBhkschList,
  removePerCrptBhkschList,
  removePeTypeBhkschList,
  removePeTypeHazardsList,
  removePeTypeAfterList,
  registerApi,
  storeGetClear,
  expoHazardInfo,
  expoHazardInfoTwo,
  ifTransferExpoHazardInfo,
  accordingConfigClear,
  printer,
  filterSexBhkitmList,
  getSubmitData
}

// 找出套餐中被替换的等价项目组合
const getBeReplacedEquivalent = (that, item) => {
  // 获取vuex中套餐项目组合
  const bhkschcombList = that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList
  // 获取被等价项目组合替换的项目组合
  const combList = bhkschcombList.filter(e => e.bhkschRid === item.bhkschRid).filter(e => e.ifBeEqu)
  let amoutRevieveTotal = 0,
    agreeAmountTotal = 0
  combList.map(e => {
    agreeAmountTotal = new BigNumber(agreeAmountTotal).plus(new BigNumber(e.agreeAmount)).toFormat(2)
    e.amoutReceivable = 0
    if (e.chgitmList.length) {
      e.chgitmList.map(val => {
        e.amoutReceivable = new BigNumber(e.amoutReceivable).plus(new BigNumber(val.amoutReceivable || val.agreeAmount)).toFormat(2)
      })
    }
    amoutRevieveTotal = new BigNumber(amoutRevieveTotal).plus(new BigNumber(e.amoutReceivable)).toFormat(2)
  })
  return { amoutRevieveTotal, agreeAmountTotal }
}

// 重新计算套餐的价格（被删除的收费项目）
const getDelBhkSchg = (that, item) => {
  // 获取vuex中套餐收费项目
  const bhkschChgList = that.$store.state.RegisterDialog.registerChgitm.bhkchgList
  // 获取对应套餐的收费项目
  const filterChgList = bhkschChgList.filter(e => e.bhkschRid === item.rid).filter(e => !e.ifSchDel)
  let amoutRevieveTotal = 0
  filterChgList.map(e => {
    amoutRevieveTotal = new BigNumber(amoutRevieveTotal).plus(new BigNumber(e.amoutReceivable)).toFormat(2)
  })
  return { amoutRevieveTotal }
}

// 危害因素hazards、照射种类prfraysrt处理
const hazards = workInfoList => {
  const arr = []
  workInfoList.map(item => {
    const obj = Object.assign({}, item)
    // 处理危害因素
    if (item.badrsnList && item.badrsnList.length) {
      obj.badrsnList = []
      item.badrsnList.map(val => {
        obj.badrsnList.push({
          hazards: val.badrsnCode
        })
      })
    }
    // 处理照射种类
    if (item.prfraysrtList && item.prfraysrtList.length) {
      obj.prfraysrtList = []
      item.prfraysrtList.map(val => {
        obj.prfraysrtList.push({
          prfraysrt: val.codeNo
        })
      })
    }
    arr.push(obj)
  })
  return arr
}

// 体检登记接口提交成功-
const registerApiSuccess = async (data, that) => {
  if (data.type === '00') {
    that.$msSystem.message(`${data.mess}`, 'success')
    // 打印流转单-条码
    printer(that, data.bhkId, data.bhkCode)
    // 工作量统计处更新统计数据
    that.$refs.registerPernum.getTodayWorkLoad()
    // 今日登记列表刷新显示已登记人员信息，条数显示正确
    that.$refs.registerTodayIndex.getToDayBhkList()
    // 体检类型本地磁盘缓存
    await that.$msJsStore.addJsStore([{ key: CodeEnum.PE_CONFIG.key, value: JSON.stringify(that.PeTypeList) }])
    // 清空页面所有信息
    accordingConfigClear(that, false)
    that.ifVip = false
    that.$refs.registerUserIndex && that.$refs.registerUserIndex.clearValidate()
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 流转单打印接口-fastreport
const printSheetFastreport = (that, bhkId, printId, type) => {
  // 流转单
  const sheetPrintList = {
    reportType: CodeEnum.REPORT_TYPE_18.key,
    requestmode: 'postJson',
    api: '/npe/transferOrder-1',
    dataList: [{ params: { bhkId: bhkId, reportType: CodeEnum.REPORT_TYPE_18.key, printId: printId } }]
  }
  // 直接打印
  if (~~type === 1) return that.$refs[`${that.frprintSheet}`].noshowpreview(sheetPrintList)
  // 先预览-打印：流转单
  if (~~type === 2) return that.$refs[`${that.frprintSheet}`].showpreview(sheetPrintList)
}

const printTubeFastreport = (that, bhkId) => {
  // 条码
  const tubePrintList = {
    reportType: CodeEnum.REPORT_TYPE_19.key,
    requestmode: 'postJson',
    api: '/npe/getBarCodePrintPath-1',
    dataList: [{ params: { bhkId: bhkId, bhkIdList: [bhkId] } }]
  }
  // 直接打印
  that.$refs[`${that.frprintTube}`].noshowpreview(tubePrintList)
}

// 清空所有
const clearAll = that => {
  // 体检类型恢复默认值(设置磁盘缓存)
  that.$refs.registerPeIndex.setDefaultPeTypeList()
  // 清空人员基本信息
  that.$refs.registerUserIndex.setClearUserInfo()
  // 非转岗 清除人员信息中的除基本信息、危害因素等信息
  that.$refs.registerUserIndex.setClearBusiniessInfo()
  // 转岗 清除岗位信息
  that.$refs.RegisterTransferIndex.setClearRelatedPeTypeInfo()
  // 清除在岗状态、危害因素、危害因素项目组合
  clearHazardsInfo(that)

  // 清除套餐
  that.$store.commit('REGISTER_BHKSCH_LIST_DIALOG', { registerBhkschList: [] })
  // 清除项目组合
  that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', {
    bhkschList: [],
    replaceList: [],
    equList: [],
    rhkList: [],
    allHazardsList: [],
    hazardsList: [],
    chargeHazardsList: [],
    afterList: [],
    duplicateList: []
  })
  // 清除收费项目
  that.$store.commit('REGISTER_CHGITM_DIALOG', {
    bhkchgList: [],
    afterList: [],
    nonMiffeList: [],
    originalMiffeList: []
  })
  // 恢复套餐默认收费方式
  that.$store.commit('REGISTER_SETT_METHOD_DIALOG', CodeEnum.PAY_AFTER.key)
  that.$store.commit('REGISTER_ADD_SETT_METHOD_DIALOG', CodeEnum.PAY_PREPAID.key)
  // 恢复项目组合、收费项目中默认值
  restoreBhkitmCombi(that)
  restoreChgitm(that)
  that.editVisible = false
}

// 恢复项目组合中已收费等状态
const restoreBhkitmCombi = that => {
  const bhkschList = that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList
  const replaceList = that.$store.state.RegisterDialog.registerBhkitmcombi.replaceList
  const equList = that.$store.state.RegisterDialog.registerBhkitmcombi.equList
  const rhkList = that.$store.state.RegisterDialog.registerBhkitmcombi.rhkList
  const allHazardsList = that.$store.state.RegisterDialog.registerBhkitmcombi.allHazardsList
  const hazardsList = that.$store.state.RegisterDialog.registerBhkitmcombi.hazardsList
  const chargeHazardsList = that.$store.state.RegisterDialog.registerBhkitmcombi.chargeHazardsList
  const afterList = that.$store.state.RegisterDialog.registerBhkitmcombi.afterList
  restoreBhkSett(bhkschList)
  restoreBhkSett(replaceList)
  restoreBhkSett(equList)
  restoreBhkSett(rhkList)
  restoreBhkSett(allHazardsList)
  restoreBhkSett(hazardsList)
  restoreBhkSett(chargeHazardsList)
  restoreBhkSett(afterList)
}

// 恢复收费项目中已收费等状态
const restoreChgitm = that => {
  const bhkchgList = that.$store.state.RegisterDialog.registerChgitm.bhkchgList
  const nonMiffeList = that.$store.state.RegisterDialog.registerChgitm.nonMiffeList
  const originalMiffeList = that.$store.state.RegisterDialog.registerChgitm.originalMiffeList
  restoreSett(bhkchgList)
  restoreSett(nonMiffeList)
  restoreSett(originalMiffeList)
}

// 恢复默认收费、合成通知单、录入、采样等状态
const restoreBhkSett = bhkitmList => {
  bhkitmList.map(item => {
    item.ifSett = false
    item.ifChgdhx = false
    item.ifCollection = false
    item.ifExve = false
    if (item.chgitmList && item.chgitmList.length) {
      item.chgitmList.map(e => {
        e.ifSett = false
      })
    }
    return item
  })
}

// 恢复默认收费状态
const restoreSett = bhkchgList => {
  bhkchgList.map(item => {
    item.ifSett = false
    return item
  })
}

// 成功获取预约信息详情
const bebhkInfoSuccess = (data, that) => {
  if (data.type === '00') {
    that.$store.commit('ROUTER_LOADING', false)
    const bebhk = data.bebhk || {}
    const idcPhotoPath = that.medicalInfo?.idcPhotoPath
    // 人像采集图片回显
    // setPhotoPath(that, bebhk, idcPhotoPath)
    // 人员信息回显
    // setEmpInfo(that, CommonJs.getGeneralInfo(that, bebhk, 'REGISTER_SETT_METHOD', 'REGISTER_IF_DGN', that.differenceType), CommonJs.getBusinessInfo(bebhk), handleWorkInfoList(that, bebhk.workInfoList, bebhk.bhkschList))
    // 套餐-项目组合-收费项目
    setVuexPackageInfo(that, bebhk.settStats, bebhk.bhkschList, bebhk.bhkcombiList || [])
    // 套餐外项目组合、收费项目回显
    setVuexOutInfo(that, bebhk.settStats, bebhk.bhkschList || [], bebhk.bhkcombiList || [], bebhk.bhkchgList || [], bebhk.workInfoList)
  } else if (data.type === '99') {
    that.$store.commit('ROUTER_LOADING', false)
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$store.commit('ROUTER_LOADING', false)
    that.$msSystem.message(`${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 成功获取复检信息详情
const rhkInfoSuccess = (data, { that, rhkPeTypeMapList }) => {
  if (data.type === '00') {
    that.$store.commit('ROUTER_LOADING', false)
    const bhk = data.rhk || {}
    bhk.rhkIdList = rhkPeTypeMapList.map(e => e.rhkId)
    const idcPhotoPath = that.medicalInfo?.idcPhotoPath
    // 人像采集图片回显
    // setPhotoPath(that, bhk, idcPhotoPath)
    // 人员信息回显
    // setEmpInfo(that, CommonJs.getGeneralInfo(that, bhk, 'REGISTER_SETT_METHOD', 'REGISTER_IF_DGN', that.differenceType), CommonJs.getBusinessInfo(bhk), handleWorkInfoList(that, bhk.workInfoList))
    // 套餐-项目组合-收费项目
    setVuexPackageInfo(that, bhk.settStats, [], bhk.bhkcombiList || [])
    // 套餐、项目组合、收费项目回显
    setVuexOutInfo(that, bhk.settStats, [], bhk.bhkcombiList || [], [], bhk.workInfoList)
  } else if (data.type === '99') {
    that.$store.commit('ROUTER_LOADING', false)
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$store.commit('ROUTER_LOADING', false)
    that.$msSystem.message(`${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 成功获取延期日期登记详情
const delayInfoSuccess = (data, that) => {
  if (data.type === '00') {
    that.$store.commit('ROUTER_LOADING', false)
    const bhk = data.tdTjDelay || {}
    const idcPhotoPath = that.medicalInfo?.idcPhotoPath
    // 人像采集图片回显
    // setPhotoPath(that, bhk, idcPhotoPath)
    // 人员信息回显
    // setEmpInfo(that, CommonJs.getGeneralInfo(that, bhk, 'REGISTER_SETT_METHOD', 'REGISTER_IF_DGN', that.differenceType), CommonJs.getBusinessInfo(bhk), handleWorkInfoList(that, bhk.workInfoList))
    // 套餐-项目组合-收费项目
    setVuexPackageInfo(that, bhk.settStats, [], bhk.bhkcombiList || [])
    // 套餐、项目组合、收费项目回显
    setVuexOutInfo(that, bhk.settStats, [], bhk.bhkcombiList || [], [], bhk.workInfoList)
  } else if (data.type === '99') {
    that.$store.commit('ROUTER_LOADING', false)
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$store.commit('ROUTER_LOADING', false)
    that.$msSystem.message(`${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 成功获取今日登记详情
const toDaytBhkSuccess = (data, { that, flag, showNewest }) => {
  if (data.type === '00') {
    that.$store.commit('ROUTER_LOADING', false)
    const bhk = data.bhk
    that.ifVip = bhk.ifVip ?? false
    // 人像采集图片回显
    // setPhotoPath(that, bhk)
    // 人员信息回显
    // setEmpInfo(that, CommonJs.getGeneralInfo(that, bhk, 'REGISTER_SETT_METHOD', 'REGISTER_IF_DGN', that.differenceType, flag), CommonJs.getBusinessInfo(bhk), handleWorkInfoList(that, bhk.workInfoList, bhk.bhkschList))
    // 套餐-项目组合-收费项目
    setVuexPackageInfo(that, bhk.settStats, bhk.bhkschList, bhk.bhkcombiList || [], showNewest)
    // 项目组合、收费项目回显
    setVuexOutInfo(that, bhk.settStats, bhk.bhkschList || [], bhk.bhkcombiList || [], bhk.bhkchgList || [], bhk.workInfoList)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
    that.$store.commit('ROUTER_LOADING', false)
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
    that.$store.commit('ROUTER_LOADING', false)
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 人像采集图片信息回显
const setPhotoPath = (that, data, idcReadCardPhotoPath) => {
  that.$nextTick(() => {
    const idcPhotoPath = data.idcPhoto || data.empInfo?.photo || null
    if (idcReadCardPhotoPath) {
      // 预约有身份证照片默认选择身份证照片
      that.$refs.registerPortraitIndex.setPhotoPath({ idcPhotoPath: '', livePhotoPath: data.photo })
      that.$refs.registerPortraitIndex.setIdcPhotoBase64(idcReadCardPhotoPath)
    } else {
      that.$refs.registerPortraitIndex.setPhotoPath({
        idcPhotoPath: idcPhotoPath,
        livePhotoPath: data.photo
      })
    }
  })
}

// 岗位信息处理
const handleWorkInfoList = (that, workInfoList, bhkschList) => {
  // 调用子组件-体检类型组件方法，给体检类型、转岗赋值
  const ifTransfer = CommonJs.workTransfer(that, workInfoList, 'REGISTER_IF_TRANSFER_DIALOG')
  that.$refs.registerPeIndex.setPeTypeList(CommonJs.peTypeList(that, workInfoList, 'REGISTER_PE_TYPE_LIST_DIALOG'), ifTransfer)
  // 设置vuex中在岗状态(非转岗)
  CommonJs.workState(that, workInfoList, ifTransfer, 'REGISTER_USER_INFO_DIALOG')
  // 处理岗位信息中的危害因素
  return CommonJs.echoWorkInfoList(workInfoList, bhkschList)
}

// 调用子组件方法，给人员信息赋值,给转岗信息赋值
const setEmpInfo = (that, emplyInfo, businessInfo, workInfoList) => {
  that.$refs.registerUserIndex.setData(emplyInfo, businessInfo, workInfoList)
  // 转岗
  that.$refs.RegisterTransferIndex && that.$refs.RegisterTransferIndex.setTransferBadrsnList(workInfoList, emplyInfo.rid)
}

// 设置vuex中套餐回显、套餐中项目组合回显、套餐中收费项目回显
const setVuexPackageInfo = (that, settStats, bhkschList, bhkcombiList, showNewest) => {
  const origBhkschList = [],
    newBhkschList = [],
    bhkschCombList = [],
    bhkschChgList = []
  if (bhkschList && bhkschList.length) {
    that.$store.commit('REGISTER_PACKAGE_DIALOG', true)
    bhkschList.map(item => {
      if (item.basicBhksch) {
        // const wxIfSett = that.wxScancodeBhksch && that.wxScancodeBhksch.rid === (item.basicBhksch?.rid || item.bhkschId) ? true : false
        const obj1 = {
          amoutReceivable: (item.basicBhksch && item.basicBhksch.amoutReceivable) || item.amoutReceivable,
          agreeAmount: (item.basicBhksch && item.basicBhksch.agreeAmount) || item.agreeAmount,
          bhksch: item.basicBhksch,
          rid: (item.basicBhksch && item.basicBhksch.rid) || item.bhkschId,
          ifCrptProg: item.basicBhksch.ifCrptProg,
          certType: (item.basicBhksch && item.basicBhksch.certType) || null,
          breakfast: (item.basicBhksch && item.basicBhksch.breakfast) || null,
          breakfastLevel: (item.basicBhksch && item.basicBhksch.breakfastLevel) || null,
          breakfastChgitmId: (item.basicBhksch && item.basicBhksch.breakfastChgitmId) || null,
          progName: item.basicBhksch.progName,
          pyxName: item.basicBhksch.pyxName,
          peTypeList: item.basicBhksch.peTypeList || [],
          workState: item.basicBhksch.workState || '',
          sex: item.basicBhksch.sex,
          num: item.basicBhksch.num
        }
        // 套餐原始数据处理
        origBhkschList.push(obj1)
        // vuex中套餐项目
        newBhkschList.push({
          rid: item.basicBhksch.rid,
          needUpdate: showNewest,
          ifCrptProg: item.basicBhksch.ifCrptProg,
          certType: (item.basicBhksch && item.basicBhksch.certType) || null,
          breakfast: (item.basicBhksch && item.basicBhksch.breakfast) || null,
          breakfastLevel: (item.basicBhksch && item.basicBhksch.breakfastLevel) || null,
          breakfastChgitmId: (item.basicBhksch && item.basicBhksch.breakfastChgitmId) || null,
          amoutReceivable: (item.basicBhksch && item.basicBhksch.amoutReceivable) || item.amoutReceivable,
          agreeAmount: (item.basicBhksch && item.basicBhksch.agreeAmount) || item.agreeAmount,
          progName: item.basicBhksch.progName,
          pyxName: item.basicBhksch.pyxName,
          peTypeList: item.basicBhksch.peTypeList || [],
          workState: item.basicBhksch.workState || '',
          sex: item.basicBhksch.sex,
          num: item.basicBhksch.num
        })
        // 套餐中的项目组合
        if (item.basicBhksch.basicBhkitmcombiList && item.basicBhksch.basicBhkitmcombiList.length) {
          item.basicBhksch.basicBhkitmcombiList.map(item1 => {
            // if (item1.ifEnable) {
            const workInfoList = []
            item1.peTypeList.map(e => {
              workInfoList.push({
                peType: e,
                workState: item.basicBhksch.workState
              })
            })
            const obj = {
              bhkschRid: (item.basicBhksch && item.basicBhksch.rid) || item.bhkschId,
              rid: item1.rid,
              pyxName: item1.pyxName,
              chgitmList: item1.basicChgitmList,
              workInfoList,
              settMethod: 3,
              bhkitmcombiName: item1.bhkitmcombiName,
              bhkitmcombiCode: item1.bhkitmcombiCode,
              num: item1.num,
              sex: item1.sex,
              originalPrice: item1.originalPrice || 0,
              agreeAmount: item1.agreeAmount || item1.originalPrice || 0,
              ifEnable: item1.ifEnable,
              ifIncludeNotEnableChgitm: item1.ifIncludeNotEnableChgitm,
              ifSett: item1.originalPrice == 0 && ~~settStats !== 2 ? false : item1.ifSett,
              ifChgdhx: item1.ifChgdhx,
              ifExve: item1.ifExve,
              ifCollection: item1.ifCollection,
              ifMust: item1.ifMust,
              ifImportant: item1.ifImportant,
              ifBeReplaced: item1.ifBeReplaced,
              ifBeEqu: item1.ifBeEqu,
              ifEqu: item1.ifEqu,
              ifSchDel: item1.ifSchDel || false,
              upBhkitmcombiCode: item1.upBhkitmcombiCode
            }
            bhkschCombList.push(obj)
            // }
          })
        }
        if (item.basicBhksch.basicChgitmList && item.basicBhksch.basicChgitmList.length) {
          item.basicBhksch.basicChgitmList.map(item1 => {
            const obj = Object.assign({}, item1)
            obj.ifSett = item1.ifSett
            obj.ifSchDel = item1.ifSchDel || false
            obj.agreeAmount = item1.agreeAmount || obj.amouMoney
            obj.bhkschRid = (item.basicBhksch && item.basicBhksch.rid) || item.bhkschId
            obj.averageAgreeAmount = new BigNumber(item1.agreeAmount).div(new BigNumber(item1.cnum || 1)).toFormat(2)
            obj.amoutReceivable = item1.amoutReceivable || item1.agreeAmount
            obj.averageReceivable = new BigNumber(item1.amoutReceivable || item1.agreeAmount).div(new BigNumber(item1.cnum || 1)).toFormat(2)
            obj.reduDiscnt = item1.reduDiscnt || 1
            obj.reduAmount = item1.reduAmount || 0
            obj.averageReduAmount = new BigNumber(item1.reduAmount || 0).div(new BigNumber(item1.cnum || 1)).toFormat(2)
            obj.settMethod = CodeEnum.PAY_PACKAGE.key
            bhkschChgList.push(obj)
          })
        }
      }
    })
  }
  // 设置套餐中的原始数据
  _this.$refs.registerPlan.setData(origBhkschList)
  // 设置vuex中的套餐
  that.$store.commit('REGISTER_BHKSCH_LIST_DIALOG', newBhkschList)
  // 赋值vuex中的套餐中的项目组合
  that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', { bhkschList: bhkschCombList || [] })
  // 赋值vuex中的套餐中的收费项目
  that.$store.commit('REGISTER_CHGITM_DIALOG', { bhkchgList: bhkschChgList })
}

// 设置vuex中套餐外的项目组合、收费项目
const setVuexOutInfo = (that, settStats, bhkschList, bhkcombiList, bhkchgList, workInfoList) => {
  // 是否是复检 | 延期 体检类型复检是否要收费
  let ifRhkList = []
  if (~~that.differenceType === 2 && !that.ifToday) {
    ifRhkList = CommonJs.ifRhkChargeList(that.$store.state.RegisterDialog.registerPeTypeCharge, workInfoList)
  }
  that.oldBhkcombiList = []
  that.oldBhkchgList = []
  // 处理项目组合信息
  that.oldBhkcombiList = CommonJs.planBhkCombHandler(bhkcombiList)
  // 处理收费项目信息
  that.oldBhkchgList = CommonJs.planBhkChgHandler(bhkchgList)
  const newBhkcombiList = []
  bhkcombiList.map(item => {
    newBhkcombiList.push(CommonJs.handlerBhkListItem(item, settStats, ifRhkList))
  })
  // 设置加项收费方式
  CommonJs.handlerAddSettMethods(that, newBhkcombiList, 'REGISTER_ADD_SETT_METHOD_DIALOG')
  const afterBhkcombiList = [],
    equList = [],
    replaceList = [],
    hazardsList = [],
    // 复检项目组合集合
    rhkList = []
  // 判断套餐中是否有危害因素项目组合
  const basicBhkschs = bhkschList.map(e => e.basicBhksch) || []
  const ifHazardsFlag = CommonJs.ifHazardsList(that.PeTypeList, basicBhkschs)
  // 危害因素、替换、编辑项目组合
  if (newBhkcombiList.length && that.differenceType !== 2 && that.differenceType !== 3) {
    for (let i = 0, len = newBhkcombiList.length; i < len; i++) {
      // 判断岗位信息中是否有职业、放射体检类型
      const ifPeFlag = CommonJs.ifpeWorkInfo(newBhkcombiList[i].workInfoList)
      // 危害因素项目组合
      if (ifHazardsFlag && ifPeFlag && !newBhkcombiList[i].ifReplace && !newBhkcombiList[i].ifAfter) {
        // 处理和危害因素项目组合重复项
        newBhkcombiList[i].settMethod = newBhkcombiList[i].settMethod === 3 ? 2 : newBhkcombiList[i].settMethod
        const newItem = JSON.parse(JSON.stringify(newBhkcombiList[i]))
        newItem.ifHazard = true
        newItem.workInfoList = []
        if (newBhkcombiList[i].workInfoList && newBhkcombiList[i].workInfoList.length) {
          newBhkcombiList[i].workInfoList.map(item => {
            if (item.peType === CodeEnum.PE_PROFESSIONAL.key || item.peType === CodeEnum.PE_RADIATION.key) {
              newItem.workInfoList.push(item)
            }
          })
        }
        hazardsList.push(newItem)
      }
      // 替换的项目组合
      if (newBhkcombiList[i].ifReplace) {
        replaceList.push(newBhkcombiList[i])
      }
      // 套餐中替换的等价项目组合
      if (newBhkcombiList[i].ifEqu && ~~newBhkcombiList[i].settMethod === 3) {
        equList.push(newBhkcombiList[i])
      }
      // 后加项目组合
      if (newBhkcombiList[i].ifAfter) {
        afterBhkcombiList.push(newBhkcombiList[i])
      }
    }
  }
  // 复检
  if (that.differenceType === 2) {
    if (newBhkcombiList.length) {
      newBhkcombiList.map(item => {
        if (item.ifAfter) {
          afterBhkcombiList.push(item)
        } else {
          rhkList.push(item)
        }
      })
    }
  }
  // 延期
  if (that.differenceType === 3) {
    newBhkcombiList.map(item => {
      if (!that.ifToday) {
        item.chgitmList = []
      }
      if (item.ifAfter) {
        afterBhkcombiList.push(item)
      } else {
        if (that.ifToday) {
          item.chgitmList = []
        }
        rhkList.push(item)
      }
    })
  }
  // 判断是否有被替换的等价项目组合(处理套餐中的项目组合-被等价项目组合替换)
  // 套餐中的项目组合集合
  const bhkschLists = that.$store.state.RegisterDialog.registerBhkitmcombi.bhkschList
  if (CommonJs.ifBeEquivalentList(that, newBhkcombiList, bhkschLists)) {
    CommonJs.comparBeEquivalentBhkList(that, afterBhkcombiList, bhkschLists, equList)
  }
  // 套餐中等价项目组合替换
  that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', { equList })
  // 设置vuex中替换的项目组合集合
  that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', { replaceList })
  // 被替换的等价项目组合(危害因素中的项目组合-被等价项目组合替换)
  if (CommonJs.compareBeEquivalentHazardList(that, filterSexBhkitmList(hazardsList), afterBhkcombiList)) {
    // 获取在岗状态+危害因素
    const hazardBadList = handleWorkInfoList(that, workInfoList)
    CommonJs.accordingHazardsList(that, filterSexBhkitmList(hazardsList), hazardBadList, afterBhkcombiList, 'REGISTER_BHKITMCOMBI_DIALOG', 'REGISTER_IF_REQUEST', _this.registerSex)
  } else {
    // 设置vuex中危害因素中的项目组合集合
    that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', {
      hazardsList: filterSexBhkitmList(hazardsList),
      allHazardsList: hazardsList,
      chargeHazardsList: CommonJs.filterChargeHazards(filterSexBhkitmList(hazardsList))
    })
    // 设置vuex中后加的项目组合集合
    that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', { afterList: afterBhkcombiList })
    that.$store.commit('REGISTER_IF_REQUEST_DIALOG', false)
  }
  // 设置vuex中的复检项目组合
  that.$store.commit('REGISTER_BHKITMCOMBI_DIALOG', { rhkList: rhkList })
  // vuex中获取替换项目组合
  const replaceLists = that.$store.state.RegisterDialog.registerBhkitmcombi.replaceList
  // 项目组合中是否有收费、合成通知单、科室录入、前置完成
  CommonJs.registerInfoEdit(that, newBhkcombiList, replaceLists, 'REGISTER_CONDITIONS_DIALOG')
  // 编辑的收费项目
  CommonJs.editBhkchgList(that, bhkchgList, newBhkcombiList, 'REGISTER_CHGITM_DIALOG')
}
