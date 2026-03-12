import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs, { SetPackageProcess, setExposHazards } from '@/views/medical/js/common.js'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })

let _this

const setThat = that => {
  _this = that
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
  if (!hazardsList.length) return that.$store.commit('REGISTRATION_BHKITMCOMBI', { hazardsList: hazardsBhkSchList, allHazardsList: hazardsBhkSchList })
  // 获取危害因素
  const settMethod = that.$store.state.Registration.registrationSettMethod
  CommonJs.accordingApiHazardsList(that, hazardsList, settMethod, true)
    .then(res => {
      res.map(val => {
        hazardsBhkSchList.push(...val)
      })
      // 获取所有的项目组合集合,根据已选择性别过滤危害因素项目组合
      that.$store.commit('REGISTRATION_BHKITMCOMBI', { allHazardsList: hazardsBhkSchList, hazardsList: CommonJs.filterSexBhkitmList(hazardsBhkSchList, that.registrationSex) })
      // 清除vuex中的后加的与危害因素中的项目组合重复的项目组合
      removeAfterList(that)
      // 清除vuex中的后加的与危害因素中的收费项目重复的收费项目
      removeAfterChgList(that)
    })
    .catch(errorData => {
      // that.$msSystem.message(errorData.mess, 'error')
      // // 请求结束
      // that.$store.commit('REGISTER_IF_REQUEST', false)
    })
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
  // 清除转岗危害因素
  that.$store.commit('REGISTRATION_TRANSFER', { beforeExpoHazardsList: [], afterExpoHazardsList: [] })
  // 设置危害因素
  if (that.setPreEventHazard) {
    that.setPreEventHazard([])
  } else {
    const arr = that.$children || []
    const res = arr.find(e => e?._vnode?.data?.staticClass === 'children-medical-crowd-index')
    res && res.setPreEventHazard([])
  }
  if (that.setAfterEventHazard) {
    that.setAfterEventHazard([])
  } else {
    const arr = that.$children || []
    const res = arr.find(e => e?._vnode?.data?.staticClass === 'children-medical-crowd-index')
    res && res.setAfterEventHazard([])
  }
}

// 清除vuex中的危害因素中的项目组合
const removeHazardsList = that => {
  that.$store.commit('REGISTRATION_BHKITMCOMBI', { hazardsList: [], allHazardsList: [], chargeHazardsList: [] })
}

// 清除vuex中对应的体检类型的套餐
const removePeTypeBhkschList = (that, peTypeList, arr, clear) => {
  // arr体检类型 体检类型中非职业+放射
  if (!arr.length && !peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && !peTypeList.includes(CodeEnum.PE_RADIATION.key)) return
  const commonWorkState = [CodeEnum.WORK_BEFORE.key, CodeEnum.WORK_DURING.key, CodeEnum.WORK_LEAVE.key]
  // 获取vuex中的套餐
  const registerBhkschList = that.$store.state.Registration.registrationBhkschList
  const list = [],
    BhkschRids = []
  let flag = false
  for (let i = 0, len = registerBhkschList.length; i < len; i++) {
    // 体检类型中同时包含职业+放射
    if (!arr.length && peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && peTypeList.includes(CodeEnum.PE_RADIATION.key) && (registerBhkschList[i].peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) || registerBhkschList[i].peTypeList.includes(CodeEnum.PE_RADIATION.key))) {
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
  that.$store.commit('REGISTRATION_BHKSCH_LIST', list)
  // 清除vuex中对应套餐中的项目组合 套餐bhkschRid
  CommonJs.removeBhkschList(that, BhkschRids, that.$store.state.Registration.registrationBhkitmcombi.bhkschList, 'REGISTRATION_BHKITMCOMBI')
  // 清除vuex中对应套餐中的收费项目 套餐bhkschRid
  CommonJs.removeBhkchgList(that, BhkschRids, that.$store.state.Registration.registrationChgitm.bhkchgList, 'REGISTRATION_CHGITM')
  if (BhkschRids.length) {
    // 恢复vuex中的套餐中的项目组合的是否被替换ifBeReplaced：false,清除vuex中的替换的项目组合
    CommonJs.restoreBhkschList(that, that.$store.state.Registration.registrationBhkitmcombi.bhkschList, that.$store.state.Registration.registrationBhkitmcombi.afterList, 'REGISTRATION_BHKITMCOMBI')
  }
  // 清除的套餐中有职业或放射套餐
  if (flag) {
    removeRadiationList(that, BhkschRids, peTypeList)
  } else if (clear) {
    // 无职业和放射套餐，清除危害因素
    removePeTypeExpoHazardsList(that, arr)
  }
  // 清除非体检费的保存
  that.$store.commit('REGISTRATION_CHGITM', { nonMiffeList: [] })
}

// 根据体检类型清除对应的危害因素
const removePeTypeExpoHazardsList = (that, mutexPeTypeList) => {
  if (!mutexPeTypeList.length) return
  // 有无职业和放射体检类型
  if (mutexPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && mutexPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) return
  // vuex中的危害因素
  const expoHazardsList = that.$store.state.Registration.registrationUserInfo.expoHazardsList
  const beforeExpoHazardsList = that.$store.state.Registration.registrationTransfer.beforeExpoHazardsList
  const afterExpoHazardsList = that.$store.state.Registration.registrationTransfer.afterExpoHazardsList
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
  that.$store.commit('REGISTRATION_USER_INFO', { expoHazardsList: newExpoHazardsList })
  that.$store.commit('REGISTRATION_TRANSFER', { beforeExpoHazardsList: newBeforeExpoHazardsList, afterExpoHazardsList: newAfterExpoHazardsList })
  ifTransferExpoHazardInfo(that, { preTransfer: newBeforeExpoHazardsList, afterTransfer: newAfterExpoHazardsList })
}

// 清除的套餐中有职业或放射套餐
const removeRadiationList = (that, arr, peTypeList) => {
  if (!arr.length) return
  // 从vuex中获取转岗信息
  const ifTransfer = that.$store.state.Registration.registrationIfTransfer
  // 非转岗-清除不符合的套餐对应的vuex中的危害因素
  if (!ifTransfer) {
    // 获取vuex中的非转岗的危害因素信息
    const hazards = that.$store.state.Registration.registrationUserInfo.expoHazardsList
    // 判断哪些危害因素是套餐中的
    // 清除vuex中的危害因素
    const newHazards = CommonJs.removePeTypeBhkitmcombi(arr, hazards)
    // 设置vuex中的危害因素
    that.$store.commit('REGISTRATION_USER_INFO', { expoHazardsList: newHazards })
    // 清除后的套餐没有职业和放射的套餐-继续清除在岗状态
    // 体检类型有无职业和放射 CodeEnum.PE_PROFESSIONAL.key
    if (!CommonJs.ifPeBhkSchList(that.$store.state.Registration.registrationBhkschList) && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1 && peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1) {
      removeWorkState(that)
    }
  }
  // 转岗-清除不符合的套餐对应的vuex中的危害因素（转岗前+转岗后）
  if (ifTransfer) {
    // vuex中获取转岗前危害因素
    const preHazards = that.$store.state.Registration.registrationTransfer.beforeExpoHazardsList
    // vuex中获取转岗后危害因素
    const afterHazards = that.$store.state.Registration.registrationTransfer.afterExpoHazardsList
    // 清楚不符合条件的危害因素
    const newpreHazards = CommonJs.removePeTypeBhkitmcombi(arr, preHazards)
    const newafterHazards = CommonJs.removePeTypeBhkitmcombi(arr, afterHazards)
    // 设置vuex中的危害因素
    ifTransferExpoHazardInfo(that, { preTransfer: newpreHazards, afterTransfer: newafterHazards })
    that.$store.commit('REGISTRATION_TRANSFER', { beforeExpoHazardsList: newpreHazards, afterExpoHazardsList: newafterHazards })
  }
}

// 职业、放射危害因素类别赋值(转岗)
const ifTransferExpoHazardInfo = (that, { preTransfer, afterTransfer }) => {
  that.setPreEventHazard(preTransfer)
  that.setAfterEventHazard(afterTransfer)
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
const setVuexWorkInfoList = (that, arr, workInfoList, ifTransfer) => {
  if (!arr.length && (!workInfoList || (workInfoList && !workInfoList.length))) return
  if (!ifTransfer) {
    // 非转岗
    const badrsnList = []
    let workState = ''
    if (!workInfoList || (workInfoList && !workInfoList.length)) {
      arr.map(e => {
        if (e.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) || e.peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
          workState = e.workStat
          badrsnList.push(...e.bhkschbadrsnList)
        }
      })
      // 设置vuex中的在岗状态、危害因素
      that.$store.commit('REGISTRATION_USER_INFO', { workState: workState, expoHazardsList: badrsnList })
      return
    }
    // 岗位信息
    workInfoList.map(item => {
      if (item.peType === CodeEnum.PE_PROFESSIONAL.key || item.peType === CodeEnum.PE_RADIATION.key) {
        workState = item.workState
        badrsnList.push(...item.badrsnList)
      }
    })
    // 设置vuex中的在岗状态、危害因素
    that.$store.commit('REGISTRATION_USER_INFO', { workState: workState, expoHazardsList: badrsnList })
  }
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
          ifCrptProg: item.basicBhksch.ifCrptProg,
          certType: (item.basicBhksch && item.basicBhksch.certType) || null,
          breakfast: (item.basicBhksch && item.basicBhksch.breakfast) || null,
          breakfastLevel: (item.basicBhksch && item.basicBhksch.breakfastLevel) || null,
          breakfastChgitmId: (item.basicBhksch && item.basicBhksch.breakfastChgitmId) || null,
          amoutReceivable: item.amoutReceivable,
          agreeAmount: item.agreeAmount,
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
            const workInfoList = []
            item1.peTypeList.map(e1 => {
              workInfoList.push({ workState: e1 != CodeEnum.PE_PROFESSIONAL.key && e1 != CodeEnum.PE_RADIATION.key ? '' : item.basicBhksch.workState || '', peType: e1 })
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
              ifSett: item1.originalPrice == 0 ? false : item1.ifSett || false,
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
      const ifPeFlag = CommonJs.ifpeWorkInfo(newBhkcombiList[i]?.workInfoList || [])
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
  // 设置vuex中危害因素中的项目组合集合、vuex中后加的项目组合集合
  that.$store.commit('REGISTRATION_BHKITMCOMBI', { hazardsList: hazardsList, afterList: afterBhkcombiList })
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
        nonMiffeBhkchgList.push(JSON.parse(JSON.stringify(obj)))
      }
    })
  }
  // 设置vuex中套餐中的收费项目、后加的、非体检费的收费项目
  that.$store.commit('REGISTRATION_CHGITM', { afterList: afterBhkchgList, nonMiffeList: nonMiffeBhkchgList, originalMiffeList: nonMiffeBhkchgList })
}

// 提交基本信息处理
const handlerSubmitData = (that, dataList, batchList, msForm) => {
  const ifTransfer = that.$store.state.Registration.registrationIfTransfer
  const list = handlerBasicInfo(batchList, ifTransfer)
  // 信息整合
  return integrationInfo(that, dataList, list, msForm)
}

// 提交信息整合
const integrationInfo = (that, dataList, list, msForm) => {
  const newArr = []
  list.map(item => {
    // 企业
    item.perCrpt = {
      rid: msForm.perCrpt?.rid || null
    }
    // 福利、招工、从业 默认赋值用工单位
    if (msForm.peType.indexOf(CodeEnum.PE_EMPLOYED.key) !== -1 || msForm.peType.indexOf(CodeEnum.PE_HIRE.key) !== -1 || msForm.peType.indexOf(CodeEnum.PE_WELFARE.key) !== -1) {
      msForm.workCrpt = {
        rid: msForm.workCrpt?.rid ? msForm.workCrpt?.rid : msForm.perCrpt?.rid || null
      }
    }
    // 用工
    item.workCrpt = {
      rid: msForm.workCrpt?.rid || null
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
    item.settMethod = that.$store.state.Registration.registrationSettMethod || CodeEnum.PAY_AFTER.key

    const res = msForm.ifPortfolio === 1 ? dataList.find(e => e.badrsnName === item.badrsns.trim() && e.wrksta.wrkstaCode === item.workState && e.progName == item.signType) : dataList.find(e => e.signType === item.signType.trim() && e.sex === item.sex)

    // 处理非转岗的接触危害因素
    const ifTransfer = that.$store.state.Registration.registrationIfTransfer
    const obj = handlerPlanInfo(that, res, item.sex, ifTransfer)
    item.workInfoList = handlerWorkInfo(item, (obj && obj.workInfoList) || [], ifTransfer)
    item.bhkchgList = obj?.bhkchgList || []
    item.bhkcombiList = obj?.bhkcombiList || []
    item.bhkschList = obj?.bhkschList || []
    item.schDelList = obj?.schDelList || []
    if (that.ifPortfolio == 1 && item.bhkschList) {
      const perTypeList = []
      item.bhkschList.forEach(e => {
        if (perTypeList.indexOf(e.peTypeList[0]) == -1) {
          perTypeList.push(e.peTypeList[0])
        }
      })
      perTypeList.forEach(e => {
        item.workInfoList.push({ peType: e })
      })
    }
    // 删除部门、工号、工种等
    CommonJs.delObject(item, ['workOther', 'workType', 'orgName', 'workNum', 'afterExpoHazards', 'afterOrg', 'afterWorkNum', 'afterWorkOther', 'afterWorkType', 'preOrg', 'preWorkNum', 'preWorkOther', 'preWorkType', 'preExpoHazards', 'badrsns', 'workState'])
    newArr.push(item)
  })
  return newArr
}

// 处理非转岗的接触危害因素
const handlerExpoHazards = (item, workInfoList) => {
  workInfoList.map(e => {
    if (e.peType === CodeEnum.PE_PROFESSIONAL.key) {
      e.expoHazards = item.expoHazards
    }
    if (e.peType === CodeEnum.PE_RADIATION.key) {
      e.expoRaHazards = item.expoHazards
    }
    return e
  })
}

// 提交岗位信息处理
const handlerWorkInfo = (item, workInfoList, ifTransfer) => {
  if (!workInfoList.length) return []
  const prfraysrtList = []
  if (item.prfraysrt) {
    item.prfraysrt.split('、').map(e => {
      prfraysrtList.push({
        prfraysrt: e
      })
    })
  }
  // 处理岗位信息
  return CommonJs.getSubmitWorkInfoList(ifTransfer, item, workInfoList, prfraysrtList)
}

export default { setThat, getHazardList, clearHazardsInfo, clearVuex, removePeTypeBhkschList, removeEquivalentList, setVuexWorkInfoList, setVuexPackageInfo, setVuexOutInfo, handlerSubmitData }

// 处理岗位信息
const handerWorkInfo = (item, ifTransfer) => {
  const workInfoList = []
  // 岗位信息
  if (!item.workInfoList || (item.workInfoList && !item.workInfoList.length)) {
    if (!ifTransfer) {
      workInfoList.push(...SetPackageProcess.NoTransferWorkInfoList(item.bhkschList))
    }
    if (ifTransfer) {
      // 转岗
      workInfoList.push(...SetPackageProcess.transferWorkInfoList(item.bhkschList))
    }
  } else {
    item.workInfoList.map(e => {
      const workInfo = JSON.parse(JSON.stringify(e))
      if (e.badrsnList && e.badrsnList.length) {
        workInfo.badrsnList = setExposHazards.handlerWorkInfoList(e.badrsnList)
      }
      workInfoList.push(workInfo)
    })
  }
  return workInfoList
}

// 处理基本信息
const handlerBasicInfo = batchList => {
  // 过滤正确的数据
  const newCorrectList = []
  batchList.map(item => {
    const obj = {}
    item.verList.map(e => {
      let key = ''
      if (e.key?.indexOf('Str') !== -1) {
        key = e.key?.replace('Str', '')
      } else if (e?.key?.indexOf('Name') !== -1 && e?.key !== 'orgName' && e?.key !== 'personName') {
        key = e?.key?.replace('Name', '')
      } else {
        key = e?.key
      }
      if (key && key === 'labelList') {
        obj[key] = e?.other ? e.other.split('、') : e?.value || []
      } else {
        obj[key] = e?.other ? e.other : e?.value
      }
      // 转岗工种处理
      if (key === 'afterWorkType') {
        obj.afterWorkType = e.other
        obj.afterWorkOther = e.workOther || ''
      }
      if (key === 'preWorkType') {
        obj.preWorkType = e.other
        obj.preWorkOther = e.workOther || ''
      }
    })
    // 删除职业禁忌证、疑似职业病、字段
    delete obj.jjz
    delete obj.zyb
    delete obj.zybLabelList
    newCorrectList.push(obj)
  })
  newCorrectList.forEach(it => {
    if (it.examinePurpose !== undefined) {
      if (it.examinePurpose === '定期监护') {
        it.examinePurpose = '1'
      }
      if (it.examinePurpose === '诊断') {
        it.examinePurpose = '2'
      }
    }
  })
  return newCorrectList
}

// 处理套餐信息
const handlerPlanInfo = (that, res, sex, ifTransfer) => {
  const obj = {}
  if (!res) return obj
  // 早餐信息
  obj.breakfast = SetPackageProcess.getLvBreakfast(res.bhkschList || [])
  // 岗位信息处理
  const workInfoList = handerWorkInfo(res, ifTransfer)
  obj.workInfoList = workInfoList
  // 项目组合
  const bhkcombiList = handlerCombList(res, sex)
  obj.bhkcombiList = bhkcombiList.filter(e => !e.ifSchDel)
  // 获取套餐删除的项目组合集合rid schDelList
  obj.schDelList = bhkcombiList.filter(e => e.ifSchDel).map(e => e.bhkitmcombiId) || []
  // 收费项目
  obj.bhkchgList = handlerBhkchgList(that, res, sex)
  // 套餐信息
  obj.bhkschList = hanlerPlan(that, res, obj.bhkchgList)
  return obj
}

// 处理套餐信息
const hanlerPlan = (that, item, bhkchgList) => {
  if (!item.bhkschList || (item.bhkschList && !item.bhkschList.length)) return
  // 获取套餐中的所有项目组合
  // const bhkCombList = SetPackageProcess.getPackageBhkCombList(item.bhkschList)
  const bhkschList = []
  item.bhkschList.map(e => {
    // 过滤掉性别的项目组合
    const { agreeAmountTotal, amoutRevieveTotal } = CommonJs.getPackagePriceFilterSchDel(e?.basicChgitmList || e?.bhksch?.basicChgitmList || [], bhkchgList)
    // const diffArr = CommonJs.getEquivalentCombList(that, e?.basicBhkitmcombiList || e?.bhksch?.basicBhkitmcombiList || [], item.bhkcombiList || bhkCombList)
    bhkschList.push({
      agreeAmount: e.agreeAmount,
      amoutReceivable: amoutRevieveTotal,
      bhkschId: e.rid,
      peTypeList: e.peTypeList
    })
  })
  return bhkschList
}

// 处理项目组合信息
const handlerCombList = (item, sex) => {
  const bhkcombiList = []
  if (item.bhkcombiList && item.bhkcombiList.length) {
    // 套餐中的项目组合性别过滤+ifSchDel
    const filterbhkcombiList = CommonJs.filterBhkCombList(item.bhkcombiList, sex)
    filterbhkcombiList.map(e => {
      const obj = {
        bhkitmcombiId: e.rid,
        settMethod: e.settMethod,
        ifEnable: e.ifEnable,
        ifIncludeNotEnableChgitm: e.ifIncludeNotEnableChgitm || false,
        ifSett: e.ifSett || false,
        ifReplace: false,
        ifAfter: e.ifAfter || false,
        ifEqu: e.ifEqu || false,
        ifSchDel: e.ifSchDel || false,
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
  if ((!item.bhkschList || (item.bhkschList && !item.bhkschList.length) || (item.bhkcombiList && item.bhkcombiList.length)) && _this.ifPortfolio == '2') return bhkcombiList
  // 获取套餐中的所有项目组合
  let newBhkcombList = SetPackageProcess.getPackageBhkCombList(item.bhkschList)
  if (_this.ifPortfolio == '1') {
    item.basicBhkitmcombiList.forEach(comitm => {
      comitm.workInfoList = comitm.peTypeList.map(peType => ({ peType, workState: item.wrksta.wrkstaCode }))
    })
    newBhkcombList = [...newBhkcombList, ...item.basicBhkitmcombiList]
  }

  const handlerBhkcombList = CommonJs.unique(newBhkcombList)
  // 套餐中的项目组合性别过滤+ifSchDel
  const filterBhkCombList = CommonJs.filterBhkCombList(handlerBhkcombList, sex)
  // 处理套餐中的项目组合
  filterBhkCombList.forEach(e1 => {
    bhkcombiList.push({
      bhkitmcombiCode: e1.bhkitmcombiCode,
      bhkitmcombiId: e1.rid,
      settMethod: CodeEnum.PAY_PACKAGE.key,
      ifEnable: e1.ifEnable,
      ifIncludeNotEnableChgitm: e1.ifIncludeNotEnableChgitm || false,
      ifSett: e1.ifSett || false,
      ifReplace: false,
      ifAfter: false,
      ifEqu: e1.ifEqu || false,
      ifSchDel: e1.ifSchDel || false,
      workInfoList: e1.workInfoList
    })
  })
  return bhkcombiList
}

// 获取收费项目
// 套餐协议折扣率 = 套餐协议金额/原价
// 应收金额 = 套餐协议金额 - 减免金额
// 减免折扣率 = 应收金额/套餐协议金额
// 非体检费-提交（分开提交）未计算且未合成通知单 + 已结算或已合成通知单的
const handlerBhkchgList = (that, item, sex) => {
  const bhkchgList = []
  if (item.bhkchgList && item.bhkchgList.length) {
    const filterBhkCombList = CommonJs.filterBhkCombList(
      item.bhkcombiList.filter(e => e.bhkschRid),
      sex
    )
    // 获取套餐中的收费项目
    const bhkChgitmList = item.bhkchgList.filter(e => e.bhkschRid)
    // 过滤套餐中的收费项目
    const filterBhkChgitmList = CommonJs.filterBhkChgList(filterBhkCombList, bhkChgitmList, sex)
    item.bhkchgList.map(e => {
      const res = filterBhkChgitmList && filterBhkChgitmList.find(e1 => e1.rid === e.rid)
      if (!e.bhkschRid || res) {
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
      }
    })
    return bhkchgList
  }
  if ((!item.bhkschList || (item.bhkschList && !item.bhkschList.length) || (item.bhkchgList && item.bhkchgList.length)) && _this.ifPortfolio == '2') return bhkchgList
  // 获取套餐中的项目组合
  const bhkCombList = SetPackageProcess.getPackageBhkCombList(item.bhkschList)
  // 套餐中的项目组合性别过滤+ifSchDel
  const filterBhkCombList = CommonJs.filterBhkCombList(bhkCombList, sex)
  // 获取套餐中的收费项目
  let bhkChgitmList = SetPackageProcess.getPackageBhkchgList(item.bhkschList)
  if (_this.ifPortfolio == '1') {
    item.basicChgitmList.forEach(x => {
      x.amoutReceivable = x.amouMoney
    })
    bhkChgitmList = [...bhkChgitmList, ...item.basicChgitmList]
  }
  // 过滤套餐中的收费项目
  const filterBhkChgitmList = CommonJs.filterBhkChgList(filterBhkCombList, bhkChgitmList, sex)
  // 找出被替换的等价项目组合
  const diffArr = CommonJs.getEquivalentCombList(that, filterBhkCombList, filterBhkCombList)
  const handlerChgitmList = CommonJs.getSamePlan(that, diffArr, filterBhkCombList, filterBhkChgitmList, '', true) || filterBhkChgitmList
  const chgitmList = SetPackageProcess.unique(handlerChgitmList)
  // 处理套餐中的收费项目
  chgitmList.map(e => {
    bhkchgList.push({
      chgitmId: e.rid,
      benchPrice: e.amouMoney,
      progAgreeAmount: e.agreeAmount,
      progAgreeDiscnt: CommonJs.percent(e.agreeAmount || e.amouMoney, new BigNumber(e.amouMoney).times(e.cnum).toFormat(2)),
      cnum: e.cnum,
      amoutReceivable: e.agreeAmount || e.amouMoney,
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
