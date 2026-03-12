import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs, { setExposHazards } from '@/views/medical/js/common.js'
import BigNumber from 'bignumber.js'
import ToolsA from '../../../../js/tool'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })

// 获取套餐，套餐中项目组合、套餐中收费项目
const getPackageData = that => {
  if (!that.planOriginalList.length) return
  that.planBhkList = []
  that.planOriginalList.map(item => {
    // 套餐
    that.planBhkList.push({
      rid: item.rid,
      ifCrptProg: item.ifCrptProg,
      certType: item.bhksch && item.bhksch.certType ? item.bhksch.certType : item.certType ? item.certType : null,
      breakfast: item.bhksch && item.bhksch.breakfast ? item.bhksch.breakfast : item.breakfast ? item.breakfast : null,
      breakfastLevel: item.bhksch && item.bhksch.breakfastLevel ? item.bhksch.breakfastLevel : item.breakfastLevel ? item.breakfastLevel : null,
      breakfastChgitmId: item.bhksch && item.bhksch.breakfastChgitmId ? item.bhksch.breakfastChgitmId : item.breakfastChgitmId ? item.breakfastChgitmId : null,
      amoutReceivable: item.amoutReceivable,
      agreeAmount: item.agreeAmount,
      progName: item.progName,
      peTypeList: item.peTypeList || [],
      workState: item.workState || '',
      sex: item.sex || ''
    })
    // 套餐中的项目组合
    if ((item.bhksch && item.bhksch.basicBhkitmcombiList && item.bhksch.basicBhkitmcombiList.length) || (item.basicBhkitmcombiList && item.basicBhkitmcombiList.length)) {
      const basicBhkitmcombiList = item.bhksch && item.bhksch.basicBhkitmcombiList && item.bhksch.basicBhkitmcombiList.length ? item.bhksch.basicBhkitmcombiList : item.basicBhkitmcombiList && item.basicBhkitmcombiList.length ? item.basicBhkitmcombiList : []
      basicBhkitmcombiList.map(item1 => {
        const workInfoList = []
        item1.peTypeList.map(e1 => {
          workInfoList.push({ workState: e1 != CodeEnum.PE_PROFESSIONAL.key && e1 != CodeEnum.PE_RADIATION.key ? '' : item.workState || '', peType: e1 })
        })
        const obj = {
          bhkschRid: item.rid,
          rid: item1.rid,
          pyxName: item1.pyxName,
          num: item1.num,
          chgitmList: item1.basicChgitmList,
          workInfoList,
          settMethod: 3,
          bhkitmcombiName: item1.bhkitmcombiName,
          bhkitmcombiCode: item1.bhkitmcombiCode,
          sex: item1.sex,
          originalPrice: item1.originalPrice,
          agreeAmount: item1.agreeAmount,
          ifEnable: item1.ifEnable,
          ifIncludeNotEnableChgitm: item1.ifIncludeNotEnableChgitm,
          ifSett: item1.ifSett,
          ifChgdhx: item1.ifChgdhx,
          ifExve: item1.ifExve,
          ifCollection: item1.ifCollection,
          ifMust: item1.ifMust,
          ifImportant: item1.ifImportant,
          ifBeReplaced: false,
          ifBeEqu: item.ifBeEqu || false,
          ifEqu: item.ifEqu || false
        }
        that.plancombiList.push(obj)
      })
    }
    // 套餐中的收费项目
    if ((item.bhksch && item.bhksch.basicChgitmList && item.bhksch.basicChgitmList.length) || (item.basicChgitmList && item.basicChgitmList.length)) {
      const basicChgitmList = item.bhksch && item.bhksch.basicChgitmList && item.bhksch.basicChgitmList.length ? item.bhksch.basicChgitmList : item.basicChgitmList && item.basicChgitmList.length ? item.basicChgitmList : []
      basicChgitmList.map(item1 => {
        const obj = Object.assign({}, item1)
        obj.bhkschRid = item.rid
        obj.settMethod = 3
        obj.agreeAmount = item1.agreeAmount
        obj.averageAgreeAmount = new BigNumber(obj.agreeAmount).div(new BigNumber(item1.cnum || 1)).toFormat(2)
        obj.amoutReceivable = item1.amoutReceivable || item1.agreeAmount
        obj.averageReceivable = new BigNumber(obj.amoutReceivable).div(new BigNumber(item1.cnum || 1)).toFormat(2)
        obj.reduDiscnt = item1.reduDiscnt || 0
        obj.reduAmount = item1.reduAmount || 0
        obj.averageReduAmount = new BigNumber(item1.reduAmount || 0).div(new BigNumber(item1.cnum || 1)).toFormat(2)
        that.planBhkchgList.push(obj)
      })
    }
  })
}

// 在岗状态、危害因素赋值
const setHazardsInfo = that => {
  // 非转岗
  if (!that.ifTransfer) {
    const hazards = []
    let expoHazards = '',
      expoRaHazards = ''
    for (let i = 0, len = that.planOriginalList.length; i < len; i++) {
      if (that.planOriginalList[i].peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) || that.planOriginalList[i].peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
        // 赋值vuex中的在岗状态
        const workState = that.planOriginalList[i].bhksch && that.planOriginalList[i].bhksch.workState ? that.planOriginalList[i].bhksch.workState : that.planOriginalList[i].workState ? that.planOriginalList[i].workState : ''
        that.$store.commit('REGISTRATION_USER_INFO', { workState: workState })
        if (that.planOriginalList[i].peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key)) {
          expoHazards += that.planOriginalList[i].expoHazards + '；'
        }
        if (that.planOriginalList[i].peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
          expoRaHazards += that.planOriginalList[i].expoRaHazards + '；'
        }
      }
      if ((that.planOriginalList[i].bhksch && that.planOriginalList[i].bhksch.bhkschbadrsnList && that.planOriginalList[i].bhksch.bhkschbadrsnList.length) || (that.planOriginalList[i].bhkschbadrsnList && that.planOriginalList[i].bhkschbadrsnList.length)) {
        const hazardList = that.planOriginalList[i].bhksch && that.planOriginalList[i].bhksch.bhkschbadrsnList && that.planOriginalList[i].bhksch.bhkschbadrsnList.length ? that.planOriginalList[i].bhksch.bhkschbadrsnList : that.planOriginalList[i].bhkschbadrsnList && that.planOriginalList[i].bhkschbadrsnList.length ? that.planOriginalList[i].bhkschbadrsnList : []
        hazards.push(...CommonJs.hazardsHandler(hazardList, true))
      }
    }
    const newHazards = CommonJs.uniqueHazards(hazards, 'badrsnCode')
    // 去除最后一个拼接符
    expoHazards = expoHazards.substring(0, expoHazards.lastIndexOf('；'))
    expoRaHazards = expoRaHazards.substring(0, expoRaHazards.lastIndexOf('；'))
    // 接触危害因素赋值-职业
    that.msForm.expoHazards = that.dataList[that.rowIndex].workInfoList && that.dataList[that.rowIndex].workInfoList.length && that.isSwitch ? setExposHazards.setWorkInfoExpos(that.dataList[that.rowIndex].workInfoList, newHazards) || expoHazards : expoHazards
    // 接触危害因素赋值-放射
    that.msForm.expoRaHazards = that.dataList[that.rowIndex].workInfoList && that.dataList[that.rowIndex].workInfoList.length && that.isSwitch ? setExposHazards.setWorkInfoExpoRas(that.dataList[that.rowIndex].workInfoList, newHazards) || expoRaHazards : expoRaHazards
    // 赋值vuex中的危害因素集合
    that.$store.commit('REGISTRATION_USER_INFO', { expoHazardsList: newHazards })
  }
  // 转岗
  if (that.ifTransfer) {
    // 赋值vuex中的危害因素（转岗前+转岗后）集合
    hazardTtransferHandler(that)
  }
}

// 转岗危害因素处理
const hazardTtransferHandler = that => {
  if (!that.planOriginalList.length) return
  let preTransfer = []
  let afterTransfer = []
  that.planOriginalList.map(item => {
    // 职业-在岗期间套餐
    if (item.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && item.workState === CodeEnum.WORK_BEFORE.key) {
      // 职业-上岗前（转岗后）
      afterTransfer = [...afterTransfer, ...CommonJs.hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
    } else if (item.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && item.workState === CodeEnum.WORK_DURING.key) {
      // 职业-在岗期间（转岗前、转岗后）
      preTransfer = [...preTransfer, ...CommonJs.hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
      afterTransfer = [...afterTransfer, ...CommonJs.hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
    } else if (item.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && item.workState === CodeEnum.WORK_LEAVE.key) {
      // 职业-离岗时（转岗前）
      preTransfer = [...preTransfer, ...CommonJs.hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
    } else if (item.peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
      if (item.workState === CodeEnum.WORK_BEFORE.key) {
        // 上岗前
        afterTransfer.push(...CommonJs.hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true))
      } else if (item.workState === CodeEnum.WORK_LEAVE.key) {
        // 离岗时
        preTransfer.push(...CommonJs.hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true))
      } else if (item.workState === CodeEnum.WORK_DURING.key) {
        // 在岗期间
        afterTransfer = [...afterTransfer, ...CommonJs.hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
        preTransfer = [...preTransfer, ...CommonJs.hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
      }
    }
  })
  // 接触危害因素赋值
  that.setPreEventHazard(preTransfer)
  that.setAfterEventHazard(afterTransfer)
  // 设置vuex中转岗危害因素赋值
  that.$store.commit('REGISTRATION_TRANSFER', { beforeExpoHazardsList: preTransfer, afterExpoHazardsList: afterTransfer })
}

// 获取危害因素
const getHazardList = that => {
  const hazardList = []
  // 职业、放射
  for (const i in that.msForm) {
    if (that.msForm[i].ifShow) {
      switch (i) {
        case 'beforeGuard':
          hazardList.push({
            peType: that.msForm[i].peType,
            workState: that.msForm[i].workState,
            orgName: that.msForm.afterTransfer.orgName,
            workNum: that.msForm.afterTransfer.workNum,
            workType: that.msForm.afterTransfer.workType,
            workOther: that.msForm.afterTransfer.workOther,
            badrsnList: that.msForm[i].badrsnList,
            badrsnName: that.msForm[i].badrsnName,
            expoHazards: that.msForm[i].expoHazards
          })
          break
        case 'duringGuard':
          hazardList.push({
            peType: that.msForm[i].peType,
            workState: that.msForm[i].workState,
            orgName: that.msForm.afterTransfer.orgName,
            workNum: that.msForm.afterTransfer.workNum,
            workType: that.msForm.afterTransfer.workType,
            workOther: that.msForm.afterTransfer.workOther,
            badrsnList: that.msForm[i].badrsnList,
            badrsnName: that.msForm[i].badrsnName,
            expoHazards: that.msForm[i].expoHazards
          })
          break
        case 'afterGuard':
          hazardList.push({
            peType: that.msForm[i].peType,
            workState: that.msForm[i].workState,
            orgName: that.msForm.preTransfer.orgName,
            workNum: that.msForm.preTransfer.workNum,
            workType: that.msForm.preTransfer.workType,
            workOther: that.msForm.preTransfer.workOther,
            badrsnList: that.msForm[i].badrsnList,
            badrsnName: that.msForm[i].badrsnName,
            expoHazards: that.msForm[i].expoHazards
          })
          break
        case 'radiationGuard':
          hazardList.push({
            peType: that.msForm[i].peType,
            workState: that.msForm[i].workState,
            orgName: that.msForm[i].workState === CodeEnum.WORK_BEFORE.key ? that.msForm.afterTransfer.orgName : that.msForm.preTransfer.orgName,
            workNum: that.msForm[i].workState === CodeEnum.WORK_BEFORE.key ? that.msForm.afterTransfer.workNum : that.msForm.preTransfer.workNum,
            workType: that.msForm[i].workState === CodeEnum.WORK_BEFORE.key ? that.msForm.afterTransfer.workType : that.msForm.preTransfer.workType,
            workOther: that.msForm[i].workState === CodeEnum.WORK_BEFORE.key ? that.msForm.afterTransfer.workOther : that.msForm.preTransfer.workOther,
            badrsnList: that.msForm[i].badrsnList,
            badrsnName: that.msForm[i].badrsnName,
            expoRaHazards: that.msForm[i].expoRaHazards,
            prfraysrtList: that.msForm[i].prfraysrtList
          })
          break
      }
    }
  }
  return hazardList
}

// 转岗前 职业危害因素赋值（离岗时）
const leaveAssignment = that => {
  const flag = professionalAssignment(that)
  // 离岗时危害因素
  that.msForm.afterGuard.badrsnList = removeFactors(that.preBadrsnList, that.msForm.duringGuard.badrsnList)
  professionalLeave(that)
  // 在岗期间发生变化，要触发上岗前的变化
  if (!flag) {
    that.msForm.beforeGuard.badrsnList = removeFactors(that.afterBadrsnList, that.msForm.duringGuard.badrsnList)
    professionalBefore(that)
  }
}

// 转岗后 职业危害因素赋值（上岗前）
const beforeAssignment = that => {
  const flag = professionalAssignment(that)
  // 上岗前危害因素
  that.msForm.beforeGuard.badrsnList = removeFactors(that.afterBadrsnList, that.msForm.duringGuard.badrsnList)
  professionalBefore(that)
  // 在岗期间发生变化，要触发离岗时的变化
  if (!flag) {
    that.msForm.afterGuard.badrsnList = removeFactors(that.preBadrsnList, that.msForm.duringGuard.badrsnList)
    professionalLeave(that)
  }
}

// 放射危害因素赋值（在岗状态）
const radiationAssignment = that => {
  // 放射危害因素
  that.msForm.radiationGuard.badrsnList = CommonJs.uniqueHazards([...that.expoPreBadrsnList, ...that.expoAfterBadrsnList], 'badrsnCode')
  // 放射危害因素赋值
  radiationHazards(that, that.expoPreBadrsnList, that.expoAfterBadrsnList)
}

// 清除套餐原始数据
const removeplanOriginalList = that => {
  if (!that.planBhkList.length) that.planOriginalList = []
  const arr = []
  that.planBhkList.map(item => {
    const index = that.planOriginalList.findIndex(val => val.rid === item.rid)
    if (index !== -1) {
      arr.push(that.planOriginalList[index])
    }
  })
  that.planOriginalList = [...arr]
}

const saveCurrentInfo = (that, bhkchgList) => {
  // 岗位信息
  that.dataList[that.rowIndex].workInfoList = handlerWorkInfoList(that)
  // 套餐信息
  if (!that.registrationBhkschList.length) {
    that.dataList[that.rowIndex].bhkschList = []
  }
  that.dataList[that.rowIndex].dealBhkschList = []
  if (that.registrationBhkschList.length) {
    that.dataList[that.rowIndex].dealBhkschList = that.registrationBhkschList
  } else if (!that.registrationBhkschList.length && that.dataList[that.rowIndex].bhkschList && that.dataList[that.rowIndex].bhkschList.length) {
    that.dataList[that.rowIndex].dealBhkschList.push(...that.dataList[that.rowIndex].bhkschList)
  }
  // 项目组合
  that.dataList[that.rowIndex].bhkcombiList = that.duplicateList
  // 收费项目
  that.dataList[that.rowIndex].bhkchgList = bhkchgList
}

// 切换人群分类，保存当前修改信息
const saveInfo = (that, bhkchgList) => {
  saveCurrentInfo(that, bhkchgList)
}

// 人群分类信息修改
const editModify = that => {
  that.rowIndex = that.row.index
  const arr = []
  if (that.row.bhkschList) {
    arr.push(...that.row.bhkschList)
  }
  // 套餐信息赋值
  that.eventPlanChange(arr)
  // 岗位信息回显
  if (!that.ifTransfer) {
    ToolsA.setVuexWorkInfoList(that, arr, that.row.workInfoList || [], that.ifTransfer)
  } else {
    setBadrsnList(that, that.row.workInfoList || [])
  }
  // 设置接触危害因素
  if (that.ifPortfolio === 2) {
    if (that.row.workInfoList && that.row.workInfoList.length && !that.ifTransfer) {
      // 接触危害因素赋值-职业
      that.msForm.expoHazards = setExposHazards.setWorkInfoExpos(that.row.workInfoList)
      // 接触危害因素赋值-放射
      that.msForm.expoRaHazards = setExposHazards.setWorkInfoExpoRas(that.row.workInfoList)
    }
  } else {
    that.msForm.workState = that.row.wrksta.wrkstaCode
    that.msForm.badrsnList = that.row.badrsnList || []
    that.$refs.hazardIndex && that.$refs.hazardIndex.setEchoCheckDataCodeList(that.msForm.badrsnList.map(item => item?.badrsnCode))
    that.msForm.badrsnNameStr = that.row.badrsnNameStr
    if (that.row.workInfoList && that.row.workInfoList.length && !that.ifTransfer) {
      // 接触危害因素赋值-职业
      that.msForm.expoHazards = setExposHazards.setWorkInfoExpos(that.row.workInfoList)
      // 接触危害因素赋值-放射
      that.msForm.expoRaHazards = setExposHazards.setWorkInfoExpoRas(that.row.workInfoList)
    } else {
      that.msForm.expoHazards = that.msForm.badrsnList
        .filter(badrsn => badrsn.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
        ?.map(item => item.badrsnName)
        ?.join('、')
      that.msForm.expoRaHazards = that.msForm.badrsnList
        .filter(badrsn => badrsn.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
        ?.map(item => item.badrsnName)
        ?.join('、')
    }
  }

  const basicChgitmList = []
  arr.forEach(e => {
    if (e.basicBhkitmcombiList) {
      basicChgitmList.push(...e.basicChgitmList)
    }
  })
  const basicBhkitmcombiList = CommonJs.handlerBhkcombiWorkInfoList(that.row.bhkschList || [])
  // 项目组合、收费项目信息赋值
  ToolsA.setVuexOutInfo(that, arr, that.row.bhkcombiList || basicBhkitmcombiList, that.row.bhkchgList || basicChgitmList)
}

// 提交校验
const formValidate = that => {
  let flag = false
  that.$refs.msForm.validate(valid => {
    flag = valid
  })
  return flag
}

// 清除校验
const clearValidate = that => {
  that.$nextTick(() => {
    that.$refs.msForm && that.$refs.msForm.clearValidate()
  })
}

// 处理岗位信息
const handlerWorkInfoList = that => {
  const arr = []
  // 非转岗
  if (!that.ifTransfer) {
    that.registrationPeType.forEach(e => {
      if (e !== CodeEnum.PE_PROFESSIONAL.key && e !== CodeEnum.PE_RADIATION.key) {
        arr.push({ peType: e })
      } else if (e === CodeEnum.PE_PROFESSIONAL.key) {
        arr.push({
          peType: e,
          workState: that.msForm.workState,
          badrsnList: that.msForm.badrsnList?.filter(item => item?.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key) || [],
          expoHazards: that.msForm.expoHazards
        })
      } else if (e === CodeEnum.PE_RADIATION.key) {
        arr.push({
          peType: e,
          workState: that.msForm.workState,
          badrsnList: that.msForm.badrsnList?.filter(item => item?.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key) || [],
          expoRaHazards: that.msForm.expoRaHazards
        })
      }
    })
  }
  // 转岗
  if (that.ifTransfer) {
    // 福利、从业、招工
    that.registrationPeType.map(item => {
      if (item === CodeEnum.PE_WELFARE.key || item === CodeEnum.PE_EMPLOYED.key || item === CodeEnum.PE_HIRE.key || item === CodeEnum.PE_PUBLIC.key) {
        arr.push({ peType: item, orgName: that.msForm.preTransfer.orgName, workNum: that.msForm.preTransfer.workNum })
      }
    })
    // 职业、放射
    arr.push(...getHazardList(that))
  }
  return arr
}

// 获取危害因素(判断是否可更改)
const getEventHazards = (that, checkDataList, refName) => {
  let hazardList = []
  if (refName === 'preTransfer') {
    // 转岗前（离岗时、在岗期间）
    hazardList = hazards(checkDataList, that.msForm.afterTransfer.badrsnList)
  } else if (refName === 'afterTransfer') {
    // 转岗后（上岗前、在岗期间）
    hazardList = hazards(that.msForm.preTransfer.badrsnList, checkDataList)
  }
  return hazardList
}

export default { getPackageData, setHazardsInfo, removeplanOriginalList, getHazardList, leaveAssignment, beforeAssignment, radiationAssignment, saveInfo, saveCurrentInfo, editModify, formValidate, clearValidate, handlerWorkInfoList, getEventHazards }

// 职业危害因素赋值(在岗期间)
const professionalAssignment = that => {
  const md5Old = that.$msSm.md5(JSON.stringify(that.msForm.duringGuard.badrsnList))
  // 在岗期间危害因素
  that.msForm.duringGuard.badrsnList = sameFactors(that.preBadrsnList, that.afterBadrsnList)
  const md5New = that.$msSm.md5(JSON.stringify(that.msForm.duringGuard.badrsnList))
  professionalDuring(that)
  return md5Old === md5New
}

// 职业危害因素选择交集
const sameFactors = (preBadrsnList, afterBadrsnList) => {
  const arr = []
  if (preBadrsnList.length && afterBadrsnList.length) {
    for (let i = 0, length = preBadrsnList.length; i < length; i++) {
      for (let k = 0, len = afterBadrsnList.length; k < len; k++) {
        if (preBadrsnList[i].badrsnCode === afterBadrsnList[k].badrsnCode) {
          arr.push(preBadrsnList[i])
        }
      }
    }
  }
  return arr
}

// 职业危害因素去除重复的
const removeFactors = (arr, commonArr) => {
  const temp = []
  if (!arr.length) return temp
  if (arr.length && !commonArr.length) return arr
  for (let i = 0, len = arr.length; i < len; i++) {
    const index = commonArr.findIndex(item => item.badrsnCode === arr[i].badrsnCode)
    if (index === -1) {
      temp.push(arr[i])
    }
  }
  return temp
}

// 职业危害因素赋值(离岗时 = 转岗前)
const professionalLeave = (that, flag) => {
  that.msForm.afterGuard.ifShow = that.msForm.afterGuard.badrsnList.length ? true : false
  that.msForm.afterGuard.badrsnName = that.msForm.afterGuard.badrsnList.map(item => item.badrsnName).join('、')
  if (flag) return
  that.msForm.afterGuard.expoHazards = that.msForm.afterGuard.badrsnName
}

// 职业危害因素赋值(在岗期间)
const professionalDuring = (that, flag) => {
  that.msForm.duringGuard.ifShow = that.msForm.duringGuard.badrsnList.length ? true : false
  that.msForm.duringGuard.badrsnName = that.msForm.duringGuard.badrsnList.map(item => item.badrsnName).join('、')
  if (flag) return
  that.msForm.duringGuard.expoHazards = that.msForm.duringGuard.badrsnName
}
// 职业危害因素赋值(上岗前 = 转岗后)
const professionalBefore = (that, flag) => {
  that.msForm.beforeGuard.ifShow = that.msForm.beforeGuard.badrsnList.length ? true : false
  that.msForm.beforeGuard.badrsnName = that.msForm.beforeGuard.badrsnList.map(item => item.badrsnName).join('、')
  if (flag) return
  that.msForm.beforeGuard.expoHazards = that.msForm.beforeGuard.badrsnName
}

// 放射危害因素赋值
const radiationHazards = (that, preBadrsnList, afterBadrsnList) => {
  // 放射危害因素显示/隐藏
  that.msForm.radiationGuard.ifShow = !that.msForm.radiationGuard.badrsnList.length ? false : true
  // 在岗状态(上岗前/在岗期间/离岗时)
  that.msForm.radiationGuard.workState = preBadrsnList.length && afterBadrsnList.length ? CodeEnum.WORK_DURING.key : preBadrsnList.length && !afterBadrsnList.length ? CodeEnum.WORK_LEAVE.key : !preBadrsnList.length && afterBadrsnList.length ? CodeEnum.WORK_BEFORE.key : ''
  // 接触危害因素
  that.msForm.radiationGuard.badrsnName = that.msForm.radiationGuard.badrsnList.map(item => item.badrsnName).join('、')
  // 接触危害因素（可编辑）
  that.msForm.radiationGuard.expoRaHazards = that.msForm.radiationGuard.badrsnName
}

// 设置接触危害因素
const resetParams = (that, val, item, badrsnList, flag) => {
  that.msForm[`${val}`].ifShow = true
  that.msForm[`${val}`].badrsnList = that.duplicateRemove(badrsnList)

  that.msForm[`${val}`].badrsnName = that
    .duplicateRemove(badrsnList)
    .map(item => item.badrsnName)
    .join('、')
  if (!flag) {
    that.msForm[`${val}`].expoHazards = item.expoHazards
    return
  }
  if (val === 'radiationGuard') {
    that.msForm[`${val}`].expoRaHazards = item.expoRaHazards
  }
}

// msForm 赋值
const assignment = (that, preTransfer, afterTransfer) => {
  that.preBadrsnList = preTransfer.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
  that.afterBadrsnList = afterTransfer.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
  that.expoPreBadrsnList = preTransfer.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
  that.expoAfterBadrsnList = afterTransfer.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
}

const hazards = (preTransferList, afterTransfer) => {
  // 转岗前（离岗时、在岗期间）
  const newPreHazards = preTransferList.filter(e => e.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
  // 转岗后（上岗前、在岗期间）
  const newAfeHazards = afterTransfer.filter(e => e.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
  // 首先判断危害因素中是否有共同的危害因素(职业)
  const arrDuring = CommonJs.getCommonHazards(newPreHazards, newAfeHazards)
  const hazradsList = []
  // 职业
  if (!arrDuring.length) {
    // 在岗期间
    hazradsList.push({
      workState: CodeEnum.WORK_DURING.key,
      badrsnList: arrDuring.map(e => e.badrsnCode)
    })
  }
  newPreHazards.map(e => {
    const badrsnList = arrDuring.filter(item => item.badrsnCode !== e.badrsnCode)
    if (badrsnList.length) {
      // 离岗时
      hazradsList.push({
        workState: CodeEnum.WORK_LEAVE.key,
        badrsnList: arrDuring.map(e => e.badrsnCode)
      })
    }
  })
  newAfeHazards.map(e => {
    const badrsnList = arrDuring.filter(item => item.badrsnCode !== e.badrsnCode)
    if (badrsnList.length) {
      // 上岗前
      hazradsList.push({
        workState: CodeEnum.WORK_BEFORE.key,
        badrsnList: arrDuring.map(e => e.badrsnCode)
      })
    }
  })
  // 放射危害
  const radiate = []
  const arr1 = preTransferList.filter(e => e.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
  const arr2 = afterTransfer.filter(e => e.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
  if (arr1.length && arr2.length) {
    radiate.push({
      // 在岗期间
      workState: CodeEnum.WORK_DURING.key,
      badrsnList: [...arr1, ...arr2].map(e => e.badrsnCode)
    })
  }
  if (arr1.length && !arr2.length) {
    // 离岗时
    radiate.push({
      workState: CodeEnum.WORK_LEAVE.key,
      badrsnList: arr1.map(e => e.badrsnCode)
    })
  }
  if (!arr1.length && arr2.length) {
    // 上岗前
    radiate.push({
      workState: CodeEnum.WORK_BEFORE.key,
      badrsnList: arr2.map(e => e.badrsnCode)
    })
  }
  if (radiate.length) {
    hazradsList.push(...radiate)
  }
  return hazradsList
}

// 父组件调用，通过套餐赋值转岗信息
const setBadrsnList = (that, workInfoList) => {
  let afterTransfer = [],
    preTransfer = []
  if (!workInfoList.length) return
  workInfoList.map(item => {
    // 职业
    if (item.peType === CodeEnum.PE_PROFESSIONAL.key && item.workState === CodeEnum.WORK_BEFORE.key) {
      // 职业-上岗前（转岗后）
      afterTransfer = [...afterTransfer, ...item.badrsnList]
      // 接触危害因素赋值
      resetParams(that, 'beforeGuard', item, item.badrsnList, false)
    } else if (item.peType === CodeEnum.PE_PROFESSIONAL.key && item.workState === CodeEnum.WORK_DURING.key) {
      // 职业-在岗期间（转岗前、转岗后）
      preTransfer = [...preTransfer, ...item.badrsnList]
      afterTransfer = [...afterTransfer, ...item.badrsnList]
      // 接触危害因素赋值
      if (~~that.differenceType === 2) {
        resetParams(that, 'duringGuard', item, item.badrsnList, false)
      } else {
        resetParams(that, 'duringGuard', item, sameFactors(preTransfer, afterTransfer), false)
      }
    } else if (item.peType === CodeEnum.PE_PROFESSIONAL.key && item.workState === CodeEnum.WORK_LEAVE.key) {
      // 职业-离岗时（转岗前）
      preTransfer = [...preTransfer, ...item.badrsnList]
      // 接触危害因素赋值
      resetParams(that, 'afterGuard', item, item.badrsnList, false)
    } else if (item.peType === CodeEnum.PE_RADIATION.key) {
      if (item.workState === CodeEnum.WORK_BEFORE.key) {
        // 上岗前
        afterTransfer.push(...item.badrsnList)
      } else if (item.workState === CodeEnum.WORK_LEAVE.key) {
        // 离岗时
        preTransfer.push(...item.badrsnList)
      } else if (item.workState === CodeEnum.WORK_DURING.key) {
        // 在岗期间
        afterTransfer.push(...item.badrsnList)
        preTransfer.push(...item.badrsnList)
      }
      // 设置放射危害因素体检类型
      that.msForm.radiationGuard.workState = item.workState
      resetParams(that, 'radiationGuard', item, item.badrsnList, true)
    }
  })
  // 接触危害因素赋值
  that.setPreEventHazard(preTransfer)
  that.setAfterEventHazard(afterTransfer)
  // 设置vuex中转岗危害因素赋值
  that.$store.commit('REGISTRATION_TRANSFER', { beforeExpoHazardsList: preTransfer, afterExpoHazardsList: afterTransfer })
  assignment(that, preTransfer, afterTransfer)
}
