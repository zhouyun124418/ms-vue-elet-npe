import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from './common.js'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })

let _this

const setThat = that => {
  _this = that
}

// 收费方式
const settMethods = [CodeEnum.PAY_PREPAID, CodeEnum.PAY_AFTER]

// 判断业务字段在不同的体检类型选择中显示
const accordPeType = (peType, peTypeList) => {
  const accordPeTypeList = peTypeList.filter(item => item === peType)
  return accordPeTypeList.length ? true : false
}

// 危害因素获取对应项目组合接口
const getHazardList = (that, { workState, badrsnList }) => {
  // 设置vuex中的危害因素项目组合
  if (!badrsnList.length) return that.$store.commit('REGISTRATION_BHKITMCOMBI', { hazardsList: [] })
  badrsnCodeList(that, { workState, badrsnList })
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
  that.$store.commit('REGISTRATION_USER_INFO', { workState: '' })
}

// 清除所有的vuex中的危害因素
const removeExpoHazardsList = that => {
  // 清除所有的vuex中的危害因素
  that.$store.commit('REGISTRATION_USER_INFO', { expoHazardsList: [] })
}

// 清除vuex中的危害因素中的项目组合
const removeHazardsList = that => {
  that.$store.commit('REGISTRATION_BHKITMCOMBI', { hazardsList: [] })
}

// 清除vuex中对应的套餐
const removePeTypeBhkschList = that => {
  // 清除vuex中套餐
  that.$store.commit('REGISTRATION_BHKSCH_LIST', [])
  // 清除vuex中对应套餐中的项目组合
  that.$store.commit('REGISTRATION_BHKITMCOMBI', { bhkschList: [] })
  // 清除vuex中对应套餐中的收费项目
  that.$store.commit('REGISTRATION_CHGITM', { bhkchgList: [] })
}

// 清除vuex中的后加的与套餐中的收费项目重复的收费项目
const removechgAfterList = that => {
  // vuex中获取套餐中的收费项目
  const bhkchgList = that.$store.state.Registration.registrationChgitm.bhkchgList
  // vuex中获取后加的收费项目
  const afterList = that.$store.state.Registration.registrationChgitm.afterList
  if (!afterList.length || !bhkchgList.length) return
  const newAfterList = CommonJs.removeUnqiueBhkschList(that, afterList, bhkchgList, 'rid')
  // 设置vuex中的后加的项目组合
  that.$store.commit('REGISTRATION_CHGITM', { afterList: newAfterList })
}

// 清除vuex中的后加的与危害因素中的项目组合重复的项目组合
const removeAfterList = that => {
  // vuex中获取后加的项目组合
  const afterList = that.$store.state.Registration.registrationBhkitmcombi.afterList
  // vuex中获取危害因素中的项目组合
  const hazardsList = that.$store.state.Registration.registrationBhkitmcombi.hazardsList
  if (!afterList.length || !hazardsList.length) return
  const newAfterList = CommonJs.removeUnqiueBhkschList(that, afterList, hazardsList, 'bhkitmcombiCode')
  // 设置vuex中的后加的项目组合
  that.$store.commit('REGISTRATION_BHKITMCOMBI', { afterList: newAfterList })
}

// 清除vuex中的后加的与危害因素中的收费项目重复的收费项目
const removeAfterChgList = that => {
  // vuex中获取后加的收费项目
  const afterList = that.$store.state.Registration.registrationChgitm.afterList
  // vuex中获取危害因素中的项目组合
  const hazardsList = that.$store.state.Registration.registrationBhkitmcombi.hazardsList
  if (!afterList.length || !hazardsList.length) return
  // 获取危害因素中项目组合中的所有收费项目
  const chgList = []
  hazardsList.map(item => {
    if (item.chgitmList && item.chgitmList.length) {
      chgList.push(...item.chgitmList)
    }
  })
  const newAfterList = CommonJs.removeUnqiueBhkschList(that, afterList, chgList, 'rid')
  // 设置vuex中的后加的项目组合
  that.$store.commit('REGISTRATION_CHGITM', { afterList: newAfterList })
}

// 清除vuex中编辑的等价项目组合（替换）
const removeEquivalentList = that => {
  // vuex中获取后加的项目组合
  const afterList = that.$store.state.Registration.registrationBhkitmcombi.afterList
  if (!afterList.length) return
  const newAfterList = afterList.filter(e => !e.ifEqu)
  // 设置vuex中的后加的项目组合
  that.$store.commit('REGISTRATION_BHKITMCOMBI', { afterList: newAfterList })
}

// 清除vuex中关于人群分类的套餐、项目组合、收费信息
const clearVuex = that => {
  // 清除危害因素等
  clearHazardsInfo(that)
  // 清除vuex中的套餐
  that.$store.commit('REGISTRATION_BHKSCH_LIST', [])
  // 清除vuex中项目组合
  that.$store.commit('REGISTRATION_BHKITMCOMBI', { bhkschList: [], hazardsList: [], afterList: [], duplicateList: [] })
  // 清除vuex中收费项目
  that.$store.commit('REGISTRATION_CHGITM', { bhkchgList: [], afterList: [], nonMiffeList: [], originalMiffeList: [] })
}

// 设置vuex中的岗位信息
const setVuexWorkInfoList = (that, arr, workInfoList) => {
  if (!arr.length && (!workInfoList || (workInfoList && !workInfoList.length))) return
  if (!workInfoList || (workInfoList && !workInfoList.length)) {
    arr.map(e => {
      if (e.peType === CodeEnum.PE_PROFESSIONAL.key || e.peType === CodeEnum.PE_RADIATION.key) {
        // 设置vuex中的在岗状态、危害因素
        that.$store.commit('REGISTRATION_USER_INFO', { workState: e.workState, expoHazardsList: e.bhkschbadrsnList || [] })
      }
    })
    return
  }
  // 岗位信息
  workInfoList.map(item => {
    if (item.peType === CodeEnum.PE_PROFESSIONAL.key || item.peType === CodeEnum.PE_RADIATION.key) {
      // 设置vuex中的在岗状态、危害因素
      that.$store.commit('REGISTRATION_USER_INFO', { workState: item.workState, expoHazardsList: item.badrsnList || [] })
    }
  })
}

// 设置vuex中套餐回显、套餐中项目组合回显、套餐中收费项目回显
const setVuexPackageInfo = (that, bhkschList) => {
  const origBhkschList = [],
    newBhkschList = [],
    bhkschCombList = [],
    bhkschChgList = []
  if (bhkschList && bhkschList.length) {
    bhkschList.map(item => {
      if (item.basicBhksch) {
        const obj1 = {
          amoutReceivable: item.amoutReceivable,
          agreeAmount: item.agreeAmount,
          bhksch: item.basicBhksch,
          rid: item.bhkschId,
          ifCrptProg: item.basicBhksch.ifCrptProg,
          certType: (item.basicBhksch && item.basicBhksch.certType) || null,
          breakfast: (item.basicBhksch && item.basicBhksch.breakfast) || null,
          breakfastLevel: (item.basicBhksch && item.basicBhksch.breakfastLevel) || null,
          progName: item.basicBhksch.progName,
          pyxName: item.basicBhksch.pyxName,
          peType: item.basicBhksch.peType,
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
          amoutReceivable: item.amoutReceivable,
          agreeAmount: item.agreeAmount,
          progName: item.basicBhksch.progName,
          pyxName: item.basicBhksch.pyxName,
          peType: item.basicBhksch.peType,
          workState: item.basicBhksch.workState || '',
          sex: item.basicBhksch.sex,
          num: item.basicBhksch.num
        })
        // 套餐中的项目组合
        if (item.basicBhksch.basicBhkitmcombiList && item.basicBhksch.basicBhkitmcombiList.length) {
          item.basicBhksch.basicBhkitmcombiList.map(item1 => {
            const obj = {
              bhkschRid: item.bhkschId,
              rid: item1.rid,
              pyxName: item1.pyxName,
              chgitmList: item1.basicChgitmList,
              workInfoList: [{ peType: item.basicBhksch.peType, workState: item.basicBhksch.workState || '' }],
              settMethod: 3,
              bhkitmcombiName: item1.bhkitmcombiName,
              bhkitmcombiCode: item1.bhkitmcombiCode,
              num: item1.num,
              sex: item1.sex,
              originalPrice: item1.originalPrice || 0,
              agreeAmount: item1.agreeAmount || item.originalPrice || 0,
              ifSett: item.originalPrice == 0 ? false : item1.ifSett || false,
              ifEnable: item1.ifEnable,
              ifIncludeNotEnableChgitm: item1.ifIncludeNotEnableChgitm,
              ifChgdhx: item1.ifChgdhx,
              ifExve: item1.ifExve,
              ifCollection: item1.ifCollection,
              ifMust: item1.ifMust,
              ifImportant: item1.ifImportant,
              ifBeReplaced: item1.ifBeReplaced,
              ifBeEqu: item1.ifBeEqu,
              ifEqu: item1.ifEqu,
              upBhkitmcombiCode: item1.upBhkitmcombiCode
            }
            bhkschCombList.push(obj)
          })
        }
        if (item.basicBhksch.basicChgitmList && item.basicBhksch.basicChgitmList.length) {
          item.basicBhksch.basicChgitmList.map(item1 => {
            const obj = Object.assign({}, item1)
            obj.agreeAmount = item1.agreeAmount || obj.amouMoney
            obj.bhkschRid = item.bhkschId
            obj.averageAgreeAmount = new BigNumber(item1.agreeAmount).div(new BigNumber(item1.cnum || 1)).toFormat(2)
            obj.amoutReceivable = item1.amoutReceivable || item1.agreeAmount
            obj.averageReceivable = new BigNumber(item1.amoutReceivable || item1.agreeAmount).div(new BigNumber(item1.cnum || 1)).toFormat(2)
            obj.reduDiscnt = item1.reduDiscnt || 1
            obj.reduAmount = item1.reduAmount || 0
            obj.averageReduAmount = new BigNumber(item1.reduAmount || 0).div(new BigNumber(item1.cnum || 1)).toFormat(2)
            obj.settMethod = 3
            bhkschChgList.push(obj)
          })
        }
      }
    })
  }
  // 设置套餐中的原始数据
  _this.$refs.childrenMedicalCrowd.setBhkschsignList(origBhkschList)
  // 设置vuex中的套餐
  that.$store.commit('REGISTER_BHKSCH_LIST', newBhkschList)
  // 赋值vuex中的套餐中的项目组合
  that.$store.commit('REGISTRATION_BHKITMCOMBI', { bhkschList: bhkschCombList })
  // 赋值vuex中的套餐中的收费项目
  that.$store.commit('REGISTRATION_CHGITM', { bhkchgList: bhkschChgList })
}

// 设置vuex中套餐外的项目组合、收费项目
const setVuexOutInfo = (that, bhkschList, bhkcombiList, bhkchgList) => {
  const newBhkcombiList = []
  bhkcombiList.map(item => {
    newBhkcombiList.push(handlerBhkListItem(item))
  })
  const afterBhkcombiList = [],
    hazardsList = []
  // 判断是否有危害因素项目组合
  const ifHazardsFlag = CommonJs.ifHazardsList(that.$store.state.Registration.registrationPeType, bhkschList)
  // 危害因素、替换、编辑项目组合
  if (newBhkcombiList.length) {
    for (let i = 0, len = newBhkcombiList.length; i < len; i++) {
      // 判断岗位信息中是否有职业、放射体检类型
      const ifPeFlag = CommonJs.ifpeWorkInfo(newBhkcombiList[i].workInfoList)
      // 危害因素项目组合
      if (ifHazardsFlag && ifPeFlag && !newBhkcombiList[i].ifAfter) {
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
      // 后加项目组合
      if (newBhkcombiList[i].ifAfter) {
        afterBhkcombiList.push(newBhkcombiList[i])
      }
    }
  }

  // 编辑的收费项目
  editBhkchgList(that, bhkchgList)
  // 设置vuex中危害因素中的项目组合集合
  that.$store.commit('REGISTRATION_BHKITMCOMBI', { hazardsList: hazardsList })
  // 设置vuex中后加的项目组合集合
  that.$store.commit('REGISTRATION_BHKITMCOMBI', { afterList: afterBhkcombiList })
}

// 项目组合数据回显处理
const handlerBhkListItem = item => {
  const item1 = item.basicBhkitmcombi ? item.basicBhkitmcombi : item
  // 项目组合中的收费项目处理
  if (item1.basicChgitmList) {
    item1.basicChgitmList.map(e => {
      e.bhkitmcombiId = item1.rid
      e.agreeAmount = e.progAgreeAmount
      e.originalPrice = e.benchPrice
      return e
    })
  }
  const obj = {
    rid: item1.rid,
    pyxName: item1.pyxName,
    workInfoList: item.workInfoList,
    chgitmList: item1.basicChgitmList ? item1.basicChgitmList : item1.chgitmList || [],
    settMethod: item.settMethod || 2,
    bhkitmcombiName: item1.bhkitmcombiName,
    bhkitmcombiCode: item1.bhkitmcombiCode,
    num: item1.num,
    sex: item1.sex,
    originalPrice: item.originalPrice,
    agreeAmount: item.agreeAmount,
    ifEnable: item1.ifEnable,
    ifIncludeNotEnableChgitm: item.ifIncludeNotEnableChgitm,
    ifSett: item.originalPrice == 0 ? false : item.ifSett || false,
    ifMust: item.ifMust,
    ifImportant: item.ifImportant,
    ifReplace: item.ifReplace || false,
    ifAfter: item.ifAfter || false,
    ifEqu: item.ifEqu || false,
    upBhkitmcombiCode: item1.upBhkitmcombiCode
  }
  return obj
}

// 编辑收费项目ifAfter:true
const editBhkchgList = (that, bhkchgList) => {
  const afterBhkchgList = [],
    nonMiffeBhkchgList = []
  if (bhkchgList.length) {
    bhkchgList.map(item => {
      if (item.ifAfter) {
        item.agreeAmount = item.progAgreeAmount || item.amouMoney
        item.averageAgreeAmount = new BigNumber(item.agreeAmount).div(new BigNumber(item.cnum || 1)).toFormat(2)
        item.amoutReceivable = item.amoutReceivable || item.agreeAmount
        item.averageReceivable = new BigNumber(item.amoutReceivable || item.agreeAmount).div(new BigNumber(item.cnum || 1)).toFormat(2)
        item.reduAmount = item.reduAmount || 0
        item.averageReduAmount = new BigNumber(item.reduAmount).div(new BigNumber(item.cnum || 1)).toFormat(2)
        afterBhkchgList.push(item)
      }
      if (!item.ifMefee) {
        const obj = {
          rid: item.rid,
          cnum: item.cnum,
          ifSett: item.ifSett || false,
          ifChgdhx: item.ifChgdhx,
          agreeAmount: item.progAgreeAmount || item.agreeAmount || item.amouMoney,
          averageAgreeAmount: new BigNumber(item.progAgreeAmount || item.agreeAmount || item.amouMoney).div(new BigNumber(item.cnum || 1)).toFormat(2),
          amoutReceivable: item.amoutReceivable || new BigNumber(new BigNumber(item.progAgreeAmount || item.agreeAmount || item.amouMoney).div(new BigNumber(item.cnum || 1)).toFormat(2)).times(new BigNumber(item.cnum || 1)).toFormat(2),
          averageReceivable: new BigNumber(new BigNumber(new BigNumber(item.progAgreeAmount || item.agreeAmount || item.amouMoney).div(new BigNumber(item.cnum || 1)).toFormat(2)).times(new BigNumber(item.cnum || 1)).toFormat(2)).div(new BigNumber(item.cnum || 1)).toFormat(2),
          benchPrice: item.benchPrice,
          progAgreeAmount: item.progAgreeAmount || item.agreeAmount,
          progAgreeDiscnt: item.progAgreeDiscnt,
          reduAmount: item.reduAmount || 0,
          averageReduAmount: new BigNumber(item.reduAmount || 0).div(new BigNumber(item.cnum || 1)).toFormat(2),
          reduDiscnt: item.reduDiscnt || 1
        }
        nonMiffeBhkchgList.push(obj)
      }
    })
  }
  // 设置vuex中套餐中的收费项目、后加的、非体检费的收费项目
  that.$store.commit('REGISTRATION_CHGITM', { afterList: afterBhkchgList, nonMiffeList: nonMiffeBhkchgList, originalMiffeList: nonMiffeBhkchgList })
}

// 提交基本信息处理
const handlerSubmitData = (that, dataList, batchList, msForm) => {
  const arr = handlerPlanInfo(that, dataList)
  const list = handlerBasicInfo(batchList)
  // 信息整合
  return integrationInfo(that, arr, list, msForm)
}

// 提交信息整合
const integrationInfo = (that, arr, list, msForm) => {
  const newArr = []
  list.map(item => {
    // 企业
    item.perCrpt = {
      rid: (msForm.perCrpt && msForm.perCrpt.rid) || null
    }
    // 福利、招工、从业 默认赋值用工单位
    if (msForm.peType === CodeEnum.PE_EMPLOYED.key || msForm.peType === CodeEnum.PE_HIRE.key || msForm.peType === CodeEnum.PE_WELFARE.key) {
      msForm.workCrpt = {
        rid: (msForm.perCrpt && msForm.perCrpt.rid) || null
      }
    }
    // 用工
    item.workCrpt = {
      rid: (msForm.workCrpt && msForm.workCrpt.rid) || null
    }
    item.peMode = 2
    item.ifAppo = false
    item.bebhkId = null
    item.ifRhk = false
    item.rhkId = null
    // 是否外出体检
    item.ifOut = msForm.ifOut
    // 登记信息保存类型(1 导入保存)
    item.operateType = 1
    // 套餐收费方式
    item.settMethod = that.$store.state.Registration.registrationSettMethod || 1
    const obj = arr.find(e => e.signType === item.signType)
    item.workInfoList = handlerWorkInfo(item, (obj && obj.workInfoList) || [])
    item.bhkchgList = obj && obj.bhkchgList
    item.bhkcombiList = obj && obj.bhkcombiList
    item.bhkschList = obj && obj.bhkschList
    // 删除部门、工号、工种等
    newArr.push(item)
  })
  return newArr
}

// 提交岗位信息处理
const handlerWorkInfo = (item, workInfoList) => {
  if (!workInfoList.length) return []
  const prfraysrtList = []
  if (item.prfraysrt) {
    item.prfraysrt.split('、').map(e => {
      prfraysrtList.push({
        prfraysrt: e
      })
    })
  }
  const arr = []
  arr.push({
    peType: workInfoList[0].peType,
    orgName: item.orgName,
    workNum: item.workNum,
    expoHazards: workInfoList[0].expoHazards || null,
    expoRaHazards: workInfoList[0].expoRaHazards || null,
    badrsnList: workInfoList[0].badrsnList,
    prfraysrtList: prfraysrtList,
    workType: item.workType,
    workOther: item.workOther,
    workState: workInfoList[0].workState
  })
  return arr
}

export default { setThat, settMethods, accordPeType, getHazardList, clearHazardsInfo, clearVuex, removePeTypeBhkschList, removechgAfterList, removeEquivalentList, setVuexWorkInfoList, setVuexPackageInfo, setVuexOutInfo, handlerSubmitData }

// 根据体检危害因素编码获取体检项目组合列表
const badrsnCodeList = (that, item) => {
  const badrsnCodes = item.badrsnList.map(item => item.badrsnCode)
  // 设置vuex中的危害因素项目组合
  if (!badrsnCodes.length || !item.workState) return that.$store.commit('REGISTRATION_BHKITMCOMBI', { hazardsList: [] })
  if (badrsnCodes.length) {
    that.$store.commit('ROUTER_LOADING', true)
    that.$msSystem.postJson(that.api + '/npe/getbhkitmcombiByBadrsnCode-0', { badrsnCodeList: badrsnCodes, wrksta: item.workState }, false, true, badrsnCodeListSuccess, that.error, { that, item })
  }
}
// 成功获取体检项目组合 危害因素项目组合收费方式默认预付费
const badrsnCodeListSuccess = (data, { that, item }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    const hazardBhkList = []
    // 获取体检类型
    const peType = _this.$store.state.Registration.registrationPeType
    data.basicBhkitmcombiList.map(e => {
      const obj = {
        rid: e.rid,
        chgitmList: e.chgitmList,
        workInfoList: [{ peType: peType, workState: item.workState || '' }],
        settMethod: that.$store.state.Registration.registrationSettMethod || 1,
        num: e.num,
        cnum: 1,
        pyxName: e.pyxName,
        bhkitmcombiName: e.bhkitmcombiName,
        bhkitmcombiCode: e.bhkitmcombiCode,
        sex: e.sex,
        originalPrice: e.originalPrice,
        agreeAmount: e.originalPrice,
        ifEnable: e.ifEnable,
        ifIncludeNotEnableChgitm: e.ifIncludeNotEnableChgitm,
        ifSett: e.ifSett,
        ifChgdhx: e.ifChgdhx,
        ifExve: e.ifExve,
        ifCollection: e.ifCollection,
        ifMust: e.ifMust,
        ifImportant: e.ifImportant,
        ifBeReplaced: false,
        ifBeEqu: false,
        ifEqu: false,
        ifHazard: true,
        upBhkitmcombiCode: e.upBhkitmcombiCode
      }
      hazardBhkList.push(obj)
    })
    that.$store.commit('REGISTRATION_BHKITMCOMBI', { hazardsList: hazardBhkList })
    // 清除vuex中的后加的与危害因素中的项目组合重复的项目组合
    removeAfterList(that)
    // 清除vuex中的后加的与危害因素中的收费项目重复的收费项目
    removeAfterChgList(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 处理岗位信息
const handerWorkInfo = (that, item) => {
  const workInfoList = []
  // 岗位信息
  if (!item.workInfoList || !item.workInfoList.length) {
    let workInfo = { peType: item.bhksch.peType }
    if (item.bhksch.peType === CodeEnum.PE_PROFESSIONAL.key || item.bhksch.peType === CodeEnum.PE_RADIATION.key) {
      workInfo.workState = item.bhksch.workState
      const badrsnList = handlerWorkInfoList(item.bhksch.bhkschbadrsnList)
      workInfo.badrsnList = badrsnList
      // 接触危害因素
      const expoHazards = item.bhksch.bhkschbadrsnList.map(item => item.badrsnName).join(',')
      workInfo = Object.assign(workInfo, handlerHazards(item.bhksch.peType, expoHazards))
    }
    workInfoList.push(workInfo)
  } else {
    let workInfo = {}
    item.workInfoList.map(e => {
      workInfo = {
        peType: e.peType,
        workState: e.workState,
        badrsnList: handlerWorkInfoList(e.badrsnList)
      }
      workInfo = Object.assign(workInfo, handlerHazards(e.peType, e.expoHazards))
    })
    workInfoList.push(workInfo)
  }
  return workInfoList
}

// 危害因素信息提交
const handlerWorkInfoList = bhkschbadrsnList => {
  if (!bhkschbadrsnList || !bhkschbadrsnList.length) return []
  // 危害因素集合
  const badrsnList = []
  bhkschbadrsnList.map(item => {
    badrsnList.push({ hazards: item.badrsnCode })
  })
  return badrsnList
}

// 接触危害因素（职业、放射区分）
const handlerHazards = (peType, expoHazards) => {
  const hazards = {}
  if (peType === CodeEnum.PE_PROFESSIONAL.key) {
    // 职业
    hazards.expoHazards = expoHazards
  } else if (peType === CodeEnum.PE_RADIATION.key) {
    // 放射
    hazards.expoRaHazards = expoHazards
  }
  return hazards
}

// 处理基本信息
const handlerBasicInfo = batchList => {
  // 过滤正确的数据
  const correctInfo = batchList.filter(item => !item.hasError)
  const newCorrectList = []
  correctInfo.map(item => {
    const obj = {}
    item.verList.map(e => {
      let key = ''
      if (e.key.indexOf('Str') !== -1) {
        key = e.key.replace('Str', '')
      } else if (e.key.indexOf('Name') !== -1 && e.key !== 'orgName' && e.key !== 'personName') {
        key = e.key.replace('Name', '')
      } else {
        key = e.key
      }
      obj[key] = e.other ? e.other : e.value
    })
    newCorrectList.push(obj)
  })
  return newCorrectList
}

// 处理套餐信息
const handlerPlanInfo = (that, dataList) => {
  const arr = []
  if (!dataList || !dataList.length) return arr
  dataList.map(item => {
    // 早餐信息
    const obj = item.bhkschList && item.bhkschList.find(e => e.breakfast)
    item.breakfast = !item.bhksch ? (obj && obj.breakfast ? obj.breakfast : null) : item.bhksch.breakfast
    // 岗位信息处理
    const workInfoList = handerWorkInfo(that, item)
    item.workInfoList = workInfoList
    // 套餐信息
    item.bhkschList = hanlerPlan(that, item)
    // 项目组合
    item.bhkcombiList = handlerCombList(that, item)
    // 收费项目
    item.bhkchgList = handlerBhkchgList(that, item)
    arr.push(item)
  })
  return arr
}

// 处理套餐信息
const hanlerPlan = (that, item) => {
  if (!item.bhksch) return
  const combList = (item.bhksch && item.bhksch.bhksch && item.bhksch.bhksch.basicBhkitmcombiList) || (item.bhksch && item.bhksch.basicBhkitmcombiList)
  const diffArr = CommonJs.getEquivalentCombList(that, combList, item.bhkcombiList || item?.bhksch?.basicBhkitmcombiList)
  const bhkschList = []
  if (item.bhkschList && item.bhkschList.length) {
    item.bhkschList.map(e => {
      bhkschList.push({
        agreeAmount: calculatePlan(e.agreeAmount, diffArr, 'agreeAmount'),
        amoutReceivable: calculatePlan(e.amoutReceivable, diffArr, 'originalPrice'),
        bhkschId: e.rid
      })
    })
  }
  if (!item.bhksch || (item.bhkschList && item.bhkschList.length)) return bhkschList
  bhkschList.push({
    agreeAmount: calculatePlan(item.bhksch.agreeAmount, diffArr, 'agreeAmount'),
    amoutReceivable: calculatePlan(item.bhksch.amoutReceivable, diffArr, 'originalPrice'),
    bhkschId: item.bhksch.rid
  })
  return bhkschList
}

// 处理套餐中项目组合被等价项目组合替换 套餐的总价计算
const calculatePlan = (total, diffArr, value) => {
  if (!diffArr.length) return total
  // 被替换的等价项目组合求和
  let sum = 0
  diffArr
    .map(e => e[value])
    .reduce((pre, curr) => {
      sum = new BigNumber(pre).plus(curr).toFormat(2)
      return sum
    })
  // 去除被替换的等价项目组合价格
  return new BigNumber(total).minus(sum).toFormat(2)
}

// 处理项目组合信息
const handlerCombList = (that, item) => {
  const bhkcombiList = []
  if (item.bhkcombiList && item.bhkcombiList.length) {
    item.bhkcombiList.map(e => {
      const obj = {
        bhkitmcombiId: e.rid,
        settMethod: e.settMethod,
        ifEnable: e.ifEnable,
        ifIncludeNotEnableChgitm: e.ifIncludeNotEnableChgitm,
        ifSett: e.ifSett || false,
        ifReplace: false,
        ifAfter: e.ifAfter || false,
        ifEqu: e.ifEqu || false,
        workInfoList: e.workInfoList
      }
      // 非套餐内的项目组合
      if (e.settMethod !== 3 || (e.settMethod === 3 && e.ifEqu)) {
        if (e.chgitmList && e.chgitmList.length) {
          const settMethods = []
          for (let i = 0, len = e.chgitmList.length; i < len; i++) {
            // 和收费项目列表比较
            const obj = item.bhkchgList.find(e1 => e1.rid === e.chgitmList[i].rid)
            settMethods.push((obj && obj.settMethod) || 0)
          }
          // 收费项目中的收费方式全都为后付费，对应的项目组合的收费方式也要改为后付费
          if (isAllEqual(settMethods)) {
            obj.settMethod = settMethods[0]
          }
        }
      }
      bhkcombiList.push(obj)
    })
    return bhkcombiList
  }
  if (!item.bhksch || (item.bhkcombiList && item.bhkcombiList.length)) return bhkcombiList
  item.bhksch.basicBhkitmcombiList.map(e => {
    bhkcombiList.push({
      bhkitmcombiId: e.rid,
      settMethod: CodeEnum.PAY_PACKAGE.key,
      ifEnable: e.ifEnable,
      ifIncludeNotEnableChgitm: e.ifIncludeNotEnableChgitm,
      ifSett: e.ifSett || false,
      ifReplace: false,
      ifAfter: false,
      ifEqu: item.ifEqu || false,
      workInfoList: [{ peType: item.bhksch.peType, workState: item.bhksch.workState }]
    })
  })
  return bhkcombiList
}

// 获取收费项目
// 套餐协议折扣率 = 套餐协议金额/原价
// 应收金额 = 套餐协议金额 - 减免金额
// 减免折扣率 = 应收金额/套餐协议金额
// 非体检费-提交（分开提交）未计算且未合成通知单 + 已结算或已合成通知单的
const handlerBhkchgList = (that, item) => {
  const bhkchgList = []
  if (item.bhkchgList && item.bhkchgList.length) {
    item.bhkchgList.map(e => {
      bhkchgList.push({
        chgitmId: e.rid,
        benchPrice: e.amouMoney,
        progAgreeAmount: e.agreeAmount,
        progAgreeDiscnt: CommonJs.percent(e.agreeAmount || e.amouMoney, new BigNumber(e.amouMoney).times(e.cnum).toFormat(2)),
        cnum: e.cnum,
        amoutReceivable: e.amoutReceivable,
        reduDiscnt: CommonJs.percent(e.amoutReceivable || e.agreeAmount || e.amouMoney, e.agreeAmount || e.amouMoney),
        reduAmount: e.reduAmount || 0,
        ifEnable: e.ifEnable,
        ifSett: e.ifSett || false,
        settMethod: e.settMethod || 1,
        ifAfter: e.ifAfter || false
      })
    })
    return bhkchgList
  }
  if (!item.bhksch || (item.bhkchgList && item.bhkchgList.length)) return bhkchgList
  item.bhksch.basicChgitmList.map(e => {
    bhkchgList.push({
      chgitmId: e.rid,
      benchPrice: e.amouMoney,
      progAgreeAmount: e.agreeAmount,
      progAgreeDiscnt: CommonJs.percent(e.agreeAmount || e.amouMoney, new BigNumber(e.amouMoney).times(e.cnum).toFormat(2)),
      cnum: e.cnum,
      amoutReceivable: e.agreeAmount,
      reduDiscnt: 1,
      reduAmount: 0,
      ifSett: false,
      ifEnable: e.ifEnable,
      settMethod: CodeEnum.PAY_PACKAGE.key,
      ifAfter: false
    })
  })
  return bhkchgList
}

// 判断数组中的元素全相同
const isAllEqual = array => {
  if (array.length > 0) array.every(value => value === array[0])
}
