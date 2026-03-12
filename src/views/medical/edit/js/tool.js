import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
import CommonJs from '../../js/common'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })

let _this
const setThat = that => {
  _this = that
}

// 获取体检信息详情
const getMedicalInfo = that => {
  // 设置vuex中预约、复检、今日登记
  that.$store.commit('REGISTER_EDIT_DIFF', that.row && that.row.differenceType)
  if (!that.row || (that.row && !that.row.differenceType)) return
  // 查看预约详情
  if (that.type == 3) return bebhkInfoDetail(that, that.row.bebhkId)
  const index = ~~that.row.differenceType
  if (that.row.flag) {
    // 今日登记详情
    toDaytBhk(that, that.row.rid, that.row.flag)
  } else if (index === 1) {
    // 预约详情
    bebhkInfo(that, that.row.bebhkId)
  } else if (index === 2) {
    // 复检详情
    rhkInfo(that, that.row.rhkId)
  }
}

// 清除vuex中的关于体检登记的数据
const clearVuexData = that => {
  that.convertType = ''
  that.$store.commit('REGISTER_EDIT_USER_INFO', { sex: '', workState: '', expoHazardsList: [] })
  that.$store.commit('REGISTER_EDIT_TRANSFER', { beforeExpoHazardsList: [], woafterExpoHazardsList: [] })
  that.$store.commit('REGISTER_EDIT_SETT_METHOD', CodeEnum.PAY_AFTER.key)
  that.$store.commit('REGISTER_EDIT_ADD_SETT_METHOD', CodeEnum.PAY_PREPAID.key)
  that.$store.commit('REGISTER_EDIT_IF_DGN', false)
  that.$store.commit('REGISTER_EDIT_MONI_TYPE', '')
  that.$store.commit('REGISTER_EDIT_BHKSCH_LIST', [])
  that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { bhkschList: [], replaceList: [], equList: [], rhkList: [], allHazardsList: [], hazardsList: [], afterList: [], duplicateList: [] })
  that.$store.commit('REGISTER_EDIT_CHGITM', { bhkchgList: [], afterList: [], nonMiffeList: [], originalMiffeList: [] })
  that.$store.commit('REGISTER_EDIT_CONDITIONS', { registerIfSett: false, registerIfChgdhx: false, registerIfExve: false, registerIfCollection: false })
  // 清空人员基本信息
  that.$refs.editUserIndex && that.$refs.editUserIndex.setClearUserInfo()
  // 非转岗 清除人员信息中的除基本信息、危害因素等信息
  that.$refs.editUserIndex && that.$refs.editUserIndex.setClearBusiniessInfo()
}

// 职业、放射危害因素类别赋值(非转岗)
const expoHazardInfo = (badrsnList, expoHazardsObj) => {
  // 设置接触危害因素
  if (!badrsnList.length) return _this.$refs.editUserIndex.setExpoHazardInfo({ expoHazards: expoHazardsObj?.expoHazards, expoRaHazards: expoHazardsObj?.expoRaHazards })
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
  _this.$refs.editUserIndex.setExpoHazardInfo({ expoHazards, expoRaHazards })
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
  that.$store.commit('REGISTER_EDIT_USER_INFO', { workState: '' })
}

// 清除所有的vuex中的危害因素
const removeExpoHazardsList = that => {
  // 清除所有的vuex中的危害因素
  that.$store.commit('REGISTER_EDIT_USER_INFO', { expoHazardsList: [] })
  // 清除转岗危害因素
  that.$store.commit('REGISTER_EDIT_TRANSFER', { beforeExpoHazardsList: [], afterExpoHazardsList: [] })
  ifTransferExpoHazardInfo({ preTransfer: [], afterTransfer: [] })
}

// 清除vuex中的危害因素中的项目组合
const removeHazardsList = that => {
  that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { hazardsList: [], allHazardsList: [] })
}

// 职业、放射危害因素类别赋值(转岗)
const ifTransferExpoHazardInfo = ({ preTransfer, afterTransfer }) => {
  _this.$refs.editTransferIndex && _this.$refs.editTransferIndex.setPreEventHazard(preTransfer)
  _this.$refs.editTransferIndex && _this.$refs.editTransferIndex.setAfterEventHazard(afterTransfer)
}

// 清除vuex中对应的套餐
const removePeTypeBhkschList = that => {
  // 清除vuex中套餐
  that.$store.commit('REGISTER_EDIT_BHKSCH_LIST', [])
  // 清除vuex中对应套餐中的项目组合
  that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { bhkschList: [] })
  // 清除vuex中对应套餐中的收费项目
  that.$store.commit('REGISTER_EDIT_CHGITM', { bhkchgList: [] })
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
  if (!hazardsList.length) return that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { hazardsList: hazardsBhkSchList, allHazardsList: hazardsBhkSchList })

  // 获取危害因素
  that.$store.commit('REGISTER_EDIT_IF_REQUEST', true)
  const addSettMethod = that.$store.state.RegisterEdit.registerEditSettMethod
  CommonJs.accordingApiHazardsList(that, hazardsList, addSettMethod).then(res => {
    res.map(val => {
      hazardsBhkSchList.push(...val)
    })
    // 获取所有的项目组合集合,根据已选择性别过滤危害因素项目组合
    that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { allHazardsList: hazardsBhkSchList, hazardsList: CommonJs.filterSexBhkitmList(hazardsBhkSchList, _this.registerEditSex) })
    // 清除vuex中的后加的与危害因素中的项目组合重复的项目组合
    removeAfterList(that)
    // 清除vuex中的后加的与危害因素中的收费项目重复的收费项目
    removeAfterChgList(that)
    // 请求结束
    that.$store.commit('REGISTER_EDIT_IF_REQUEST', false)
  })
}

// 清除vuex中的后加的与危害因素中的收费项目重复的收费项目
const removeAfterChgList = that => {
  // vuex中获取后加的收费项目
  const afterList = that.$store.state.RegisterEdit.registerEditChgitm.afterList
  // vuex中获取危害因素中的项目组合
  const hazardsList = that.$store.state.RegisterEdit.registerEditBhkitmcombi.hazardsList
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
  that.$store.commit('REGISTER_EDIT_CHGITM', { afterList: newAfterList })
}

// 清除vuex中的后加的与危害因素中的项目组合重复的项目组合
const removeAfterList = that => {
  // vuex中获取后加的项目组合
  const afterList = that.$store.state.RegisterEdit.registerEditBhkitmcombi.afterList
  // vuex中获取危害因素中的项目组合
  const hazardsList = that.$store.state.RegisterEdit.registerEditBhkitmcombi.hazardsList
  if (!afterList.length || !hazardsList.length) return
  const newAfterList = CommonJs.removeUnqiueBhkschList(afterList, hazardsList, 'bhkitmcombiCode')
  // 设置vuex中的后加的项目组合
  that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { afterList: newAfterList })
}

// 清除vuex中的企业套餐
const removePerCrptBhkschList = that => {
  // 获取vuex中的套餐
  const registerBhkschList = that.$store.state.RegisterEdit.registerEditBhkschList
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
  that.$store.commit('REGISTER_EDIT_BHKSCH_LIST', list)
  // 清除vuex中对应套餐中的项目组合 套餐bhkschRid
  CommonJs.removeBhkschList(that, BhkschRids, that.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList, 'REGISTER_EDIT_BHKITMCOMBI')
  // 清除vuex中对应套餐中的收费项目 套餐bhkschRid
  CommonJs.removeBhkchgList(that, BhkschRids, that.$store.state.RegisterEdit.registerEditChgitm.bhkchgList, 'REGISTER_EDIT_CHGITM')
  if (BhkschRids.length) {
    // 恢复vuex中的套餐中的项目组合的是否被替换ifBeReplaced：false,清除vuex中的替换的项目组合
    CommonJs.restoreBhkschList(that, that.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList, that.$store.state.RegisterEdit.registerEditBhkitmcombi.afterList, 'REGISTER_EDIT_BHKITMCOMBI')
  }
  // 如果清除的套餐中有职业和放射的套餐
  if (flag) {
    removeRadiationList(that, BhkschRids)
  }
}

// 清除vuex中对应的性别套餐
const removeSexBhkschList = (that, sex) => {
  // 获取vuex中的套餐
  const registerBhkschList = that.$store.state.RegisterEdit.registerEditBhkschList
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
  that.$store.commit('REGISTER_EDIT_BHKSCH_LIST', list)
  // 清除vuex中对应套餐中的项目组合 套餐bhkschRid
  CommonJs.removeBhkschList(that, BhkschRids, that.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList, 'REGISTER_EDIT_BHKITMCOMBI')
  // 清除vuex中对应套餐中的收费项目 套餐bhkschRid
  CommonJs.removeBhkchgList(that, BhkschRids, that.$store.state.RegisterEdit.registerEditChgitm.bhkchgList, 'REGISTER_EDIT_CHGITM')
  if (BhkschRids.length) {
    // 恢复vuex中的套餐中的项目组合的是否被替换ifBeReplaced：false,清除vuex中的替换的项目组合
    CommonJs.restoreBhkschList(that, that.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList, that.$store.state.RegisterEdit.registerEditBhkitmcombi.afterList, 'REGISTER_EDIT_BHKITMCOMBI')
  } else {
    // 清除vuex中的替换的性别不符合的项目组合
    CommonJs.removeReplaceList(that, sex, that.$store.state.RegisterEdit.registerEditBhkitmcombi.replaceList, 'REGISTER_EDIT_BHKITMCOMBI', that.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList)
  }
  // 清除通用套餐中的不符合性别的项目组合
  CommonJs.filterSexBhkSchList(that, sex, that.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList, that.$store.state.RegisterEdit.registerEditChgitm.bhkchgList, that.$store.state.RegisterEdit.registerEditChgitm.nonMiffeList, 'REGISTER_EDIT_BHKITMCOMBI', 'REGISTER_EDIT_CHGITM')
  // 清除vuex中的后加的性别不符合的项目组合
  CommonJs.removeSexAfterList(that, sex, that.$store.state.RegisterEdit.registerEditBhkitmcombi.afterList, 'REGISTER_EDIT_BHKITMCOMBI')
  // 清除vuex中危害因素中的不合符性别的项目组合
  CommonJs.removeSexHazardsList(that, sex, that.$store.state.RegisterEdit.registerEditBhkitmcombi.allHazardsList, 'REGISTER_EDIT_BHKITMCOMBI')
  // 清除vuex中对应的套餐中的非体检收费项目
  CommonJs.removeBhkChgNonMiffeeList(that, BhkschRids, that.$store.state.RegisterEdit.registerEditChgitm.nonMiffeList || [], 'REGISTER_EDIT_CHGITM')
  // 如果清除的套餐中有职业和放射的套餐
  if (flag) {
    removeRadiationList(that, BhkschRids)
  }
}

// 体检信息修改提交
const registerEditSubmit = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.submitData.newBarCode = that.newBarCode
  const url = that.differenceType === 1 && !that.row.flag ? '/npe/addOrModifyBebhk-1' : '/npe/addOrModifyBhk-1'
  if (that.submitData && that.submitData.num) {
    that.submitData.num = Number(that.submitData.num)
  }
  that.$msSystem.postJson(that.api + `${url}`, that.submitData, true, true, registerEditSubmitSuccess, that.error, that)
}

//获取提交数据submitData(登记管理)
const getSubmitData = that => {
  that.submitData = {}
  // 获取人员信息、岗位信息 非转岗
  const empInfo = that.$refs.editUserIndex.getData()
  // 转岗
  if (that.ifTransfer) {
    empInfo.workInfoList = that.$refs.editTransferIndex.getWorkInfoList()
  }
  // 岗位信息中危害因素、照射种类处理
  empInfo.workInfoList = hazards(empInfo.workInfoList)
  // 图片赋值
  if (empInfo.idcPhoto && !empInfo.photo) {
    empInfo.photo = empInfo.idcPhoto
  }
  const peTypeList = that.$store.state.RegisterEdit.registerEditPeTypeList
  // 福利、招工、从业 默认赋值用工单位
  if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1 && (peTypeList.indexOf(CodeEnum.PE_EMPLOYED.key) !== -1 || peTypeList.indexOf(CodeEnum.PE_HIRE.key) !== -1 || peTypeList.indexOf(CodeEnum.PE_WELFARE.key) !== -1)) {
    empInfo.workCrpt = {
      rid: (empInfo.perCrpt && empInfo.perCrpt.rid) || null
    }
  }
  // id 企业、用工单位rid 为空时赋值null
  that.submitData = Object.assign({}, empInfo)
  that.submitData.ifAppo = that.submitData.bebhkId ? true : false
  that.submitData.ifRhk = that.submitData.rhkId ? true : false
  that.submitData.ifDelayBhk = that.submitData.delayId ? true : false
  that.submitData.bebhkId = that.submitData.bebhkId || null
  that.submitData.rhkId = that.submitData.rhkId || null
  that.submitData.delayId = that.submitData.delayId || null
  that.submitData.rid = that.differenceType === 1 && !that.row.flag ? that.submitData.bebhkId : that.submitData.rid || null
  // 监测类型默认值（职业、放射）PeTypeList
  if (that.peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && that.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    that.submitData.moniType = undefined
  }
  // 早餐 breakfast
  that.submitData.breakfast = null
  // 获取套餐收费方式（默认后付费）
  that.submitData.settMethod = that.$store.state.RegisterEdit.registerEditSettMethod || 2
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
        amoutReceivable: new BigNumber(amoutRevieveTotal), // .minus(new BigNumber(itemObj.amoutRevieveTotal))
        agreeAmount: item.agreeAmount,
        needUpdate: !item.needUpdate ? false : true
      })
    })
  }
  // 登记方式/预约方式 tmpempMode
  if (that.row.flag) {
    that.submitData.peMode = that.submitData.peMode ? that.submitData.peMode : 1
    // 登记信息保存类型（登记信息保存类型）
    that.submitData.operateType = 3
  }
  // 登记信息是否为外出
  that.submitData.ifOut = that.submitData.ifOut || false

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
        progAgreeAmount: item.agreeAmount || item.progAgreeAmount || 0,
        progAgreeDiscnt: String(CommonJs.percent(item.agreeAmount || item.amouMoney, new BigNumber(item.amouMoney).times(item.cnum).toFormat(2))).includes('Infinity') ? '0.00' : CommonJs.percent(item.agreeAmount || item.amouMoney, new BigNumber(item.amouMoney).times(item.cnum).toFormat(2)) || item.progAgreeDiscnt,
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
  const bhkschList = that.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList
  if (!bhkschList.length) return
  const rids = bhkschList.filter(e => e.ifSchDel).map(e => e.rid)
  that.submitData.schDelList.push(...rids)
}

// 判断套餐中的项目组合是否全部被删除 删除之后清除对应的套+项目组合+收费项目
const handleRemoveBhkSchList = (that, bhkschList, checkList) => {
  // 获取套餐信息
  const bhkschInfoList = that.$store.state.RegisterEdit.registerEditBhkschList
  if (!bhkschInfoList.length) return
  if (!checkList.length) {
    // 清除所有套餐信息
    that.$store.commit('REGISTER_EDIT_SETT_METHOD', CodeEnum.PAY_AFTER.key)
    that.$store.commit('REGISTER_EDIT_BHKSCH_LIST', [])
    that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { bhkschList: [] })
    that.$store.commit('REGISTER_EDIT_CHGITM', { bhkchgList: [] })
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

// 页面初始化数据
const initStore = that => {
  // 清空预约、详情、今日登记信息
  that.$store.commit('REGISTER_EDIT_DIFF', 0)
  // 恢复vuex中收费、合成通知单、单科录入、前置完成默认值
  that.$store.commit('REGISTER_EDIT_CONDITIONS', { registerIfSett: false, registerIfChgdhx: false, registerIfExve: false, registerIfCollection: false })
  // 恢复主检状态（默认未主检）
  that.$store.commit('REGISTER_EDIT_IF_DGN', false)
  // 清空人员基本信息
  that.$refs.editUserIndex.setClearUserInfo()
  // 非转岗 清除人员信息中的除基本信息、危害因素等信息
  that.$refs.editUserIndex.setClearBusiniessInfo()
  // 恢复套餐外收费项目初始值
  that.$store.commit('REGISTER_EDIT_ADD_SETT_METHOD', CodeEnum.PAY_PREPAID.key)
  // 转岗 清除岗位信息
  that.$refs.editTransferIndex.setClearRelatedPeTypeInfo()
  // 清除在岗状态、危害因素、危害因素项目组合
  clearHazardsInfo(that)
  // 清除套餐
  that.$store.commit('REGISTER_EDIT_BHKSCH_LIST', { registerEditBhkschList: [] })
  // 清除项目组合
  that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { bhkschList: [], replaceList: [], equList: [], rhkList: [], allHazardsList: [], hazardsList: [], chargeHazardsList: [], afterList: [], duplicateList: [] })
  // 清除收费项目
  that.$store.commit('REGISTER_EDIT_CHGITM', { bhkchgList: [], afterList: [], nonMiffeList: [], originalMiffeList: [] })
  // 恢复套餐默认收费方式
  that.$store.commit('REGISTER_EDIT_SETT_METHOD', CodeEnum.PAY_AFTER.key)
  // 恢复加项默认收费方式
  that.$store.commit('REGISTER_EDIT_ADD_SETT_METHOD', CodeEnum.PAY_PREPAID.key)
}

export default { setThat, getMedicalInfo, clearVuexData, expoHazardInfo, clearHazardsInfo, removeWorkState, removeExpoHazardsList, removeHazardsList, ifTransferExpoHazardInfo, removePeTypeBhkschList, getHazardList, removeAfterChgList, removeAfterList, removePerCrptBhkschList, removeSexBhkschList, registerEditSubmit, getSubmitData, initStore, handleRemoveBhkSchList }

// 清除的套餐中有职业或放射套餐
const removeRadiationList = (that, arr) => {
  if (!arr.length) return
  // 从vuex中获取转岗信息
  const ifTransfer = that.$store.state.RegisterEdit.registerEditIfTransfer
  // 非转岗-清除不符合的套餐对应的vuex中的危害因素
  if (!ifTransfer) {
    // 获取vuex中的非转岗的危害因素信息
    const hazards = that.$store.state.RegisterEdit.registerEditUserInfo.expoHazardsList
    // 清除vuex中的危害因素
    const newHazards = CommonJs.removePeTypeBhkitmcombi(arr, hazards)
    // 设置vuex中的危害因素
    that.$store.commit('REGISTER_EDIT_USER_INFO', { expoHazardsList: newHazards })
    // 清除后的套餐没有职业和放射的套餐-继续清除在岗状态
    // 体检类型有无职业和放射 CodeEnum.PE_PROFESSIONAL.key
    if (!CommonJs.ifPeBhkSchList(that.$store.state.RegisterEdit.registerEditBhkschList) && that.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1 && that.peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1) {
      removeWorkState(that)
    }
  }
  // 转岗-清除不符合的套餐对应的vuex中的危害因素（转岗前+转岗后）
  if (ifTransfer) {
    // vuex中获取转岗前危害因素
    const preHazards = that.$store.state.RegisterEdit.registerTransfer.beforeExpoHazardsList
    // vuex中获取转岗后危害因素
    const afterHazards = that.$store.state.RegisterEdit.registerTransfer.afterExpoHazardsList
    // 清楚不符合条件的危害因素
    const newpreHazards = CommonJs.removePeTypeBhkitmcombi(arr, preHazards)
    const newafterHazards = CommonJs.removePeTypeBhkitmcombi(arr, afterHazards)
    // 设置vuex中的危害因素
    ifTransferExpoHazardInfo({ preTransfer: newpreHazards, afterTransfer: newafterHazards })
    that.$store.commit('REGISTER_EDIT_TRANSFER', { beforeExpoHazardsList: newpreHazards, afterExpoHazardsList: newafterHazards })
  }
}

// 获取体检信息详情
const toDaytBhk = (that, rid, flag) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$store.commit('REGISTER_EDIT_IF_REQUEST', true)
  clearVuexData(that)
  const data = {
    rid
  }
  that.$msSystem.get(that.api + '/npe/geToDayBhk-1', data, true, true, toDaytBhkSuccess, that.error, { that, flag })
}

// 获取预约信息详情
const bebhkInfo = (that, rid) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$store.commit('REGISTER_EDIT_IF_REQUEST', true)
  clearVuexData(that)
  const data = {
    rid
  }
  that.$msSystem.get(that.api + '/npe/getBebhk-1', data, true, true, bebhkInfoSuccess, that.error, that)
}

// 获取复检信息详情
const rhkInfo = (that, rid) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$store.commit('REGISTER_EDIT_IF_REQUEST', true)
  clearVuexData(that)
  const data = {
    rid
  }
  that.$msSystem.get(that.api + '/npe/getRhk-1', data, true, true, rhkInfoSuccess, that.error, that)
}

// 获取预约信息详情（查看）
const bebhkInfoDetail = (that, rid) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$store.commit('REGISTER_EDIT_IF_REQUEST', true)
  clearVuexData(that)
  const data = {
    rid
  }
  that.$msSystem.get(that.api + '/npe/getBebhkDetail-1', data, true, true, bebhkInfoDetailSuccess, that.error, that)
}

// 成功获取今日登记详情
const toDaytBhkSuccess = (data, { that, flag }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    const bhk = data.bhk
    // 职业转福利
    _this.convertType = data.bhk?.convertType
    // 人员信息回显
    setEmpInfo(that, CommonJs.getGeneralInfo(that, bhk, 'REGISTER_EDIT_SETT_METHOD', 'REGISTER_EDIT_IF_DGN', that.differenceType, flag), CommonJs.getBusinessInfo(bhk), handleWorkInfoList(that, bhk.workInfoList, bhk.bhkschList))
    // 套餐-项目组合-收费项目
    setVuexPackageInfo(that, bhk.bhkschList, bhk.bhkcombiList || [], bhk.ifChgdrt)
    // 项目组合、收费项目回显
    setVuexOutInfo(that, bhk.settStats, bhk.bhkschList || [], bhk.bhkcombiList || [], bhk.bhkchgList || [], bhk.workInfoList, bhk.ifChgdrt)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 成功获取预约信息详情
const bebhkInfoSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    const bebhk = data.bebhk || {}
    // 职业转福利
    _this.convertType = data.bebhk?.convertType
    // 人员信息回显
    setEmpInfo(that, CommonJs.getGeneralInfo(that, bebhk, 'REGISTER_EDIT_SETT_METHOD', 'REGISTER_EDIT_IF_DGN', that.differenceType), CommonJs.getBusinessInfo(bebhk), handleWorkInfoList(that, bebhk.workInfoList, bebhk.bhkschList))
    // 套餐-项目组合-收费项目
    setVuexPackageInfo(that, bebhk.bhkschList, bebhk.bhkcombiList || [])
    // 套餐外项目组合、收费项目回显
    setVuexOutInfo(that, bebhk.settStats, bebhk.bhkschList || [], bebhk.bhkcombiList || [], bebhk.bhkchgList || [], bebhk.workInfoList)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 成功获取复检信息详情
const rhkInfoSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    const bhk = data.rhk || {}
    // 职业转福利
    _this.convertType = data.rhk?.convertType
    // 人员信息回显
    setEmpInfo(that, CommonJs.getGeneralInfo(that, bhk, 'REGISTER_EDIT_SETT_METHOD', 'REGISTER_EDIT_IF_DGN', that.differenceType), CommonJs.getBusinessInfo(bhk), handleWorkInfoList(that, bhk.workInfoList))
    // 套餐-项目组合-收费项目
    setVuexPackageInfo(that, [], bhk.bhkcombiList || [])
    // 套餐、项目组合、收费项目回显
    setVuexOutInfo(that, bhk.settStats, [], bhk.bhkcombiList || [], [], bhk.workInfoList)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 成功获取预约详情信息
const bebhkInfoDetailSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    const bebhk = data.bebhk || {}
    // 职业转福利
    _this.convertType = data.bebhk?.convertType
    // 人员信息回显
    setEmpInfo(that, CommonJs.getGeneralInfo(that, bebhk, 'REGISTER_EDIT_SETT_METHOD', 'REGISTER_EDIT_IF_DGN', that.differenceType), CommonJs.getBusinessInfo(bebhk), handleWorkInfoList(that, bebhk.workInfoList, bebhk.bhkschList))
    // 套餐-项目组合-收费项目
    setVuexPackageInfo(that, bebhk.bhkschList, bebhk.bhkcombiList || [])
    // 套餐外项目组合、收费项目回显
    setVuexOutInfo(that, bebhk.settStats, bebhk.bhkschList || [], bebhk.bhkcombiList || [], bebhk.bhkchgList || [], bebhk.workInfoList)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 调用子组件方法，给人员信息赋值,给转岗信息赋值
const setEmpInfo = (that, emplyInfo, businessInfo, workInfoList) => {
  that.$refs.editUserIndex.setData(emplyInfo, businessInfo, workInfoList)
  // 转岗
  that.$refs.editTransferIndex && that.$refs.editTransferIndex.setTransferBadrsnList(workInfoList)
}

// 岗位信息处理
const handleWorkInfoList = (that, workInfoList, bhkschList) => {
  // 调用子组件-体检类型组件方法，给体检类型、转岗赋值
  const ifTransfer = CommonJs.workTransfer(that, workInfoList, 'REGISTER_EDIT_IF_TRANSFER')
  // 设置体检类型
  CommonJs.peTypeList(that, workInfoList, 'REGISTER_EDIT_PE_TYPE_LIST')
  // 设置转岗信息
  that.$store.commit('REGISTER_EDIT_IF_TRANSFER', ifTransfer)
  // 设置vuex中在岗状态(非转岗)
  CommonJs.workState(that, workInfoList, ifTransfer, 'REGISTER_EDIT_USER_INFO')
  // 处理岗位信息中的危害因素
  return CommonJs.echoWorkInfoList(workInfoList, bhkschList)
}

// 设置vuex中套餐回显、套餐中项目组合回显、套餐中收费项目回显
const setVuexPackageInfo = (that, bhkschList, bhkcombiList, ifChgdrt = false) => {
  const origBhkschList = [],
    newBhkschList = [],
    bhkschCombList = [],
    bhkschChgList = []
  if (bhkschList && bhkschList.length) {
    bhkschList.map(item => {
      if (item.basicBhksch) {
        const obj1 = {
          amoutReceivable: item.basicBhksch?.amoutReceivable || item.amoutReceivable,
          agreeAmount: item.basicBhksch?.agreeAmount || item.agreeAmount,
          bhksch: item.basicBhksch,
          rid: item.bhkschId,
          ifCrptProg: item.basicBhksch.ifCrptProg,
          certType: (item.basicBhksch && item.basicBhksch.certType) || null,
          breakfast: (item.basicBhksch && item.basicBhksch.breakfast) || null,
          breakfastLevel: (item.basicBhksch && item.basicBhksch.breakfastLevel) || null,
          breakfastChgitmId: item.basicBhksch?.breakfastChgitmId || null,
          progName: item.basicBhksch.progName,
          pyxName: item.basicBhksch.pyxName,
          peTypeList: item.basicBhksch.peTypeList,
          workState: item.basicBhksch.workState || '',
          sex: item.basicBhksch.sex,
          num: item.basicBhksch.num
        }
        // 套餐原始数据处理
        origBhkschList.push(obj1)
        // vuex中套餐项目
        newBhkschList.push({
          rid: item.basicBhksch.rid,
          ifCrptProg: item.basicBhksch.ifCrptProg,
          certType: (item.basicBhksch && item.basicBhksch.certType) || null,
          breakfast: (item.basicBhksch && item.basicBhksch.breakfast) || null,
          breakfastLevel: (item.basicBhksch && item.basicBhksch.breakfastLevel) || null,
          breakfastChgitmId: item.basicBhksch?.breakfastChgitmId || null,
          amoutReceivable: item.amoutReceivable,
          agreeAmount: item.agreeAmount,
          progName: item.basicBhksch.progName,
          pyxName: item.basicBhksch.pyxName,
          peTypeList: item.basicBhksch.peTypeList,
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
              bhkschRid: item.bhkschId,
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
              ifSett: item1.basicChgitmList && item1.basicChgitmList?.length === 0 ? false : item1.ifSett,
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
            obj.ifSchDel = item1.ifSchDel || false
            obj.agreeAmount = item1.agreeAmount || obj.amouMoney
            obj.bhkschRid = item.bhkschId
            obj.averageAgreeAmount = new BigNumber(item1.agreeAmount).div(new BigNumber(item1.cnum || 1)).toFormat(2)
            obj.amoutReceivable = item1.amoutReceivable || item1.agreeAmount
            obj.averageReceivable = new BigNumber(item1.amoutReceivable || item1.agreeAmount).div(new BigNumber(item1.cnum || 1)).toFormat(2)
            obj.reduDiscnt = item1.reduDiscnt || 1
            obj.reduAmount = item1.reduAmount || 0
            obj.averageReduAmount = new BigNumber(item1.reduAmount || 0).div(new BigNumber(item1.cnum || 1)).toFormat(2)
            obj.settMethod = 3
            obj.ifEnable = item1.ifEnable
            bhkschChgList.push(obj)
          })
        }
      }
    })
  }
  // 比较套餐中的项目组合和接口带回来的项目组合区别-workInfoList（登记是否添加福利体检类型）
  const newBhkschCombList = CommonJs.compareWhetherCombList(bhkschCombList, bhkcombiList)
  // 设置套餐中的原始数据
  _this.$refs.registerEditPlan.setData(origBhkschList)
  _this.$refs.registerEditPlan.ifChgdrt = ifChgdrt
  _this.$refs.registerEditCharge.ifChgdrt = ifChgdrt
  // 设置vuex中的套餐
  that.$store.commit('REGISTER_EDIT_BHKSCH_LIST', newBhkschList)
  // 赋值vuex中的套餐中的项目组合
  that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { bhkschList: newBhkschCombList })
  // 赋值vuex中的套餐中的收费项目
  that.$store.commit('REGISTER_EDIT_CHGITM', { bhkchgList: bhkschChgList })
}

// 设置vuex中套餐外的项目组合、收费项目
const setVuexOutInfo = (that, settStats, bhkschList, bhkcombiList, bhkchgList, workInfoList, ifChgdrt) => {
  const ifRhkList = []
  const newBhkcombiList = []
  bhkcombiList.map(item => {
    newBhkcombiList.push(CommonJs.handlerBhkListItem(item, settStats, ifRhkList))
  })
  // 设置加项收费方式
  CommonJs.handlerAddSettMethods(that, newBhkcombiList, 'REGISTER_EDIT_ADD_SETT_METHOD')
  const afterBhkcombiList = [],
    replaceList = [],
    equList = [],
    hazardsList = [],
    rhkList = []
  // 判断套餐中是否有危害因素项目组合
  const basicBhkschs = bhkschList.map(e => e.basicBhksch) || []
  const ifHazardsFlag = CommonJs.ifHazardsList(that.peTypeList, basicBhkschs)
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
            if (item.peType === CodeEnum.PE_PROFESSIONAL.key || item.peType === CodeEnum.PE_RADIATION.key || item.peType === CodeEnum.PE_WELFARE.key) {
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
  const bhkschLists = that.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList
  if (CommonJs.ifBeEquivalentList(that, newBhkcombiList, bhkschLists)) {
    CommonJs.comparBeEquivalentBhkList(that, afterBhkcombiList, bhkschLists, equList)
  }
  // 套餐中等价项目组合替换
  that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { equList })
  // 设置vuex中替换的项目组合集合
  that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { replaceList: replaceList })
  // 被替换的等价项目组合(危害因素中的项目组合-被等价项目组合替换)
  if (CommonJs.compareBeEquivalentHazardList(that, CommonJs.filterSexBhkitmList(hazardsList, _this.registerEditSex), afterBhkcombiList)) {
    // 获取在岗状态+危害因素
    const hazardBadList = handleWorkInfoList(that, workInfoList)
    CommonJs.accordingHazardsList(that, CommonJs.filterSexBhkitmList(hazardsList, _this.registerEditSex), hazardBadList, afterBhkcombiList, 'REGISTER_EDIT_BHKITMCOMBI', 'REGISTER_EDIT_IF_REQUEST', _this.registerEditSex)
  } else {
    // 设置vuex中危害因素中的项目组合集合
    that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { hazardsList: CommonJs.filterSexBhkitmList(hazardsList, _this.registerEditSex), allHazardsList: hazardsList })
    // 设置vuex中后加的项目组合集合
    that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { afterList: afterBhkcombiList })
    that.$store.commit('REGISTER_EDIT_IF_REQUEST', false)
  }
  // 设置vuex中的复检项目组合
  that.$store.commit('REGISTER_EDIT_BHKITMCOMBI', { rhkList: rhkList })
  // vuex中获取替换项目组合
  const replaceLists = that.$store.state.RegisterEdit.registerEditBhkitmcombi.replaceList
  // 项目组合中是否有收费、合成通知单、科室录入、前置完成
  CommonJs.registerInfoEdit(that, newBhkcombiList, replaceLists, 'REGISTER_EDIT_CONDITIONS')
  // 编辑的收费项目
  CommonJs.editBhkchgList(that, bhkchgList, newBhkcombiList, 'REGISTER_EDIT_CHGITM', ifChgdrt)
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

// 找出套餐中被替换的等价项目组合
const getBeReplacedEquivalent = (that, item) => {
  // 获取vuex中套餐项目组合
  const bhkschcombList = that.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList
  // 获取被等价项目组合替换的项目组合
  const combList = bhkschcombList.filter(e => e.bhkschRid === item.bhkschRid).filter(e => e.ifBeEqu)
  let amoutRevieveTotal = 0
  combList.map(e => {
    e.amoutReceivable = 0
    if (e.chgitmList.length) {
      e.chgitmList.map(val => {
        e.amoutReceivable = new BigNumber(e.amoutReceivable).plus(new BigNumber(val.amoutReceivable || val.agreeAmount)).toFormat(2)
      })
    }
    amoutRevieveTotal = new BigNumber(amoutRevieveTotal).plus(new BigNumber(e.amoutReceivable)).toFormat(2)
  })
  return { amoutRevieveTotal }
}

// 重新计算套餐的价格（被删除的收费项目）
const getDelBhkSchg = (that, item) => {
  // 获取vuex中套餐收费项目
  const bhkschChgList = that.$store.state.RegisterEdit.registerEditChgitm.bhkchgList
  // 获取对应套餐的收费项目
  const filterChgList = bhkschChgList.filter(e => e.bhkschRid === item.rid).filter(e => !e.ifSchDel)
  let amoutRevieveTotal = 0,
    agreeAmountTotal = 0
  filterChgList.map(e => {
    agreeAmountTotal = new BigNumber(agreeAmountTotal).plus(new BigNumber(e.agreeAmount)).toFormat(2)
    amoutRevieveTotal = new BigNumber(amoutRevieveTotal).plus(new BigNumber(e.amoutReceivable)).toFormat(2)
  })
  return { amoutRevieveTotal, agreeAmountTotal }
}

// 体检登记接口提交成功
const registerEditSubmitSuccess = (data, that) => {
  if (data.type === '00') {
    that.$msSystem.message(`${data.mess}`, 'success')
    initStore(that)
    //关闭当前页面
    clearTimeout(viewDialogTimeOut)
    // 延迟页面关闭
    viewDialogTimeOut(that)
  } else if (data.type === '99') {
    that.$store.commit('ROUTER_LOADING', false)
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$store.commit('ROUTER_LOADING', false)
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 添加延迟器
const viewDialogTimeOut = that => {
  that.modelClose()
  that.$store.commit('ROUTER_LOADING', false)
}

// 根据套餐rid 清除对应的套餐信息
const removeBhkschInfo = (that, BhkschRids, bhkschInfoList) => {
  const list = []
  for (let i = 0, len = bhkschInfoList.length; i < len; i++) {
    if (BhkschRids.indexOf(bhkschInfoList[i].rid) === -1) {
      list.push(bhkschInfoList[i])
    }
  }
  that.$store.commit('REGISTER_EDIT_BHKSCH_LIST', list)
  // 清除vuex中对应套餐中的项目组合 套餐bhkschRid
  CommonJs.removeBhkschList(that, BhkschRids, that.$store.state.RegisterEdit.registerEditBhkitmcombi.bhkschList, 'REGISTER_EDIT_BHKITMCOMBI')
  // 清除vuex中对应套餐中的收费项目 套餐bhkschRid
  CommonJs.removeBhkchgList(that, BhkschRids, that.$store.state.RegisterEdit.registerEditChgitm.bhkchgList, 'REGISTER_EDIT_CHGITM')
  // 清除非体检费的保存
  // that.$store.commit('REGISTER_EDIT_CHGITM', { nonMiffeList: [] })
}
