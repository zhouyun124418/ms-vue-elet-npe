import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'

// 接触危害因素校验
const validateExpoHazards = (rule, value, callback, flag) => {
  // 去除开头的空格
  const str = value.trimStart()
  const message = flag === 1 ? '接触' : '放射'
  if (str === undefined || str === null || str === '') return callback(new Error(`请输入${message}危害因素`))
  return callback()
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
      // 部门、工号、工种赋值
      workInfo(that, 'afterTransfer', item)
      // 接触危害因素赋值
      resetParams(that, 'beforeGuard', item, item.badrsnList, false)
    } else if (item.peType === CodeEnum.PE_PROFESSIONAL.key && item.workState === CodeEnum.WORK_DURING.key) {
      // 职业-在岗期间（转岗前、转岗后）
      preTransfer = [...preTransfer, ...item.badrsnList]
      afterTransfer = [...afterTransfer, ...item.badrsnList]
      // 部门、工号、工种赋值
      workInfo(that, 'afterTransfer', item)
      // 接触危害因素赋值
      if (~~that.differenceType === 2) {
        resetParams(that, 'duringGuard', item, item.badrsnList, false)
      } else {
        resetParams(that, 'duringGuard', item, sameFactors(preTransfer, afterTransfer), false)
      }
    } else if (item.peType === CodeEnum.PE_PROFESSIONAL.key && item.workState === CodeEnum.WORK_LEAVE.key) {
      // 职业-离岗时（转岗前）
      preTransfer = [...preTransfer, ...item.badrsnList]
      // 部门、工号、工种赋值
      workInfo(that, 'preTransfer', item)
      // 接触危害因素赋值
      resetParams(that, 'afterGuard', item, item.badrsnList, false)
    } else if (item.peType === CodeEnum.PE_RADIATION.key) {
      if (item.workState === CodeEnum.WORK_BEFORE.key) {
        // 上岗前
        afterTransfer.push(...item.badrsnList)
        workInfo(that, 'afterTransfer', item)
      } else if (item.workState === CodeEnum.WORK_LEAVE.key) {
        // 离岗时
        preTransfer.push(...item.badrsnList)
        workInfo(that, 'preTransfer', item)
      } else if (item.workState === CodeEnum.WORK_DURING.key) {
        // 在岗期间
        afterTransfer.push(...item.badrsnList)
        preTransfer.push(...item.badrsnList)
        workInfo(that, 'afterTransfer', item)
      }
      // 设置放射危害因素体检类型
      that.msForm.radiationGuard.workState = item.workState
      resetParams(that, 'radiationGuard', item, item.badrsnList, true)
    }
  })
  // 设置vuex中转岗危害因素赋值
  that.$store.commit('REGISTER_TRANSFER_DIALOG', { beforeExpoHazardsList: preTransfer, afterExpoHazardsList: afterTransfer })
  assignment(that, preTransfer, afterTransfer)
}

// 父组件调用，赋值岗位信息
const setWorkInfoList = (that, workInfoList) => {
  if (!workInfoList.length) return
  workInfoList.map(item => {
    if (item.peType === CodeEnum.PE_PROFESSIONAL.key && item.workState === CodeEnum.WORK_BEFORE.key) {
      // 职业-上岗前（转岗后）
      professionalLeaveEcho(that, item)
    } else if (item.peType === CodeEnum.PE_PROFESSIONAL.key && item.workState === CodeEnum.WORK_DURING.key) {
      // 职业-在岗期间（转岗前、转岗后）
      transferredWorkInfo(that, item)
    } else if (item.peType === CodeEnum.PE_PROFESSIONAL.key && item.workState === CodeEnum.WORK_LEAVE.key) {
      // 职业-离岗时（转岗前）
      professionalBeforeEcho(that, item)
    } else if (item.peType === CodeEnum.PE_RADIATION.key) {
      // 放射-
      that.msForm.radiationGuard = Object.assign(that.msForm.radiationGuard, item)
      if (item.workState === CodeEnum.WORK_BEFORE.key) {
        // 上岗前
        that.msForm.afterTransfer.badrsnList.push(...item.badrsnList)
      } else if (item.workState === CodeEnum.WORK_LEAVE.key) {
        // 离岗时
        that.msForm.preTransfer.badrsnList.push(...item.badrsnList)
      } else if (item.workState === CodeEnum.WORK_DURING.key) {
        // 在岗期间
        that.msForm.afterTransfer.badrsnList.push(...item.badrsnList)
        that.msForm.preTransfer.badrsnList.push(...item.badrsnList)
      }
      radiationAssignment(that)
    }
  })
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

const hazards = (preTransferList, afterTransfer) => {
  // 转岗前（离岗时、在岗期间）
  const newPreHazards = preTransferList.filter(e => e.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
  // 转岗后（上岗前、在岗期间）
  const newAfeHazards = afterTransfer.filter(e => e.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
  // 首先判断危害因素中是否有共同的危害因素(职业)
  const arrDuring = getCommonHazards(newPreHazards, newAfeHazards)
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

// 获取共同的危害因素
const getCommonHazards = (preTransferList, afterTransfer) => {
  let commonArr = []
  if (!preTransferList.length || !afterTransfer.length) return commonArr
  commonArr = preTransferList.filter(item => afterTransfer.some(ele => ele.badrsnCode === item.badrsnCode))
  return commonArr
}
// 获取岗位信息workInfoList
const getWorkInfoList = that => {
  const workInfoList = []
  // 福利、从业、招工
  that.peTypeList.map(item => {
    if (item === CodeEnum.PE_WELFARE.key || item === CodeEnum.PE_EMPLOYED.key || item === CodeEnum.PE_HIRE.key || item === CodeEnum.PE_PUBLIC.key) {
      workInfoList.push({ peType: item, orgName: that.msForm.preTransfer.orgName, workNum: that.msForm.preTransfer.workNum })
    }
  })
  // 职业、放射
  workInfoList.push(...getHazardList(that))
  return workInfoList
}

// 提交必填验证
const workInfoListValidate = that => {
  let flag = false
  that.$refs.msForm.validate(valid => {
    if (valid) {
      flag = valid
    }
  })
  if (flag && that.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1 && that.peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1) {
    const workInfoList = getWorkInfoList(that)
    flag = CommonJs.verifyHazards(that, workInfoList)
  }

  return flag
}

// 清除对应的体检类型相关的信息
const clearPeTypeInf = that => {
  for (const i in that.msForm) {
    if (that.msForm[i].peType && that.peTypeList.indexOf(that.msForm[i].peType) === -1) {
      that.msForm[i].ifShow = false
      that.msForm[i].orgName = ''
      that.msForm[i].workNum = ''
      that.msForm[i].workType = ''
      that.msForm[i].workOther = ''
      that.msForm[i].badrsnName = ''
      that.msForm[i].expoHazards = ''
      // 照射种类
      if (that.msForm[i].peType === CodeEnum.PE_RADIATION.key) {
        that.msForm[i].prfraysrtList = []
        that.msForm[i].expoRaHazards = ''
      }
    }
  }
}

// 职业、放射危害因素组件过滤
const filterhazardList = that => {
  let fiterArr = []
  if (that.peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && that.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    fiterArr = [CodeEnum.HAZARD_RADIATION.key]
  } else if (that.peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && that.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    fiterArr = CodeEnum.HAZARD_PROFESSIONAL.key
  } else {
    fiterArr = []
  }
  that.$nextTick(() => {
    that.$refs.preHazardIndex && that.$refs.preHazardIndex.setExcludeCodeList(fiterArr)
    that.$refs.afterHazardIndex && that.$refs.afterHazardIndex.setExcludeCodeList(fiterArr)
  })
}

export default { validateExpoHazards, setBadrsnList, setWorkInfoList, leaveAssignment, beforeAssignment, radiationAssignment, getHazardList, getWorkInfoList, workInfoListValidate, clearPeTypeInf, filterhazardList, getEventHazards }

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

// 职业危害因素赋值(离岗时 = 转岗前)/回显
const professionalLeaveEcho = (that, item) => {
  that.msForm.preTransfer = Object.assign(that.msForm.beforeGuard, item)
  that.msForm.afterGuard = Object.assign(that.msForm.beforeGuard, item)
  professionalLeave(that, true)
  that.msForm.afterGuard.expoHazards = item.expoHazards
}

// 职业危害因素赋值(上岗前 = 转岗后)/回显
const professionalBeforeEcho = (that, item) => {
  that.msForm.afterTransfer = Object.assign(that.msForm.afterGuard, item)
  that.msForm.beforeGuard = Object.assign(that.msForm.afterGuard, item)
  professionalBefore(that, true)
  that.msForm.beforeGuard.expoHazards = item.expoHazards
}

// 职业在岗期间岗位信息赋值
const transferredWorkInfo = (that, workInfo) => {
  that.msForm.preTransfer.badrsnList = CommonJs.uniqueHazards([...that.msForm.preTransfer.badrsnList, ...workInfo.badrsnList], 'badrsnCode')
  that.msForm.afterTransfer.badrsnList = CommonJs.uniqueHazards([...that.msForm.afterTransfer.badrsnList, ...workInfo.badrsnList], 'badrsnCode')
}

// 岗位赋值（部门、工号、工种）
const workInfo = (that, value, item) => {
  that.msForm[`${value}`].orgName = item.orgName
  that.msForm[`${value}`].workNum = item.workNum
  that.msForm[`${value}`].workType = item.workType
  that.msForm[`${value}`].workOther = item.workOther || ''
  that.$nextTick(() => {
    // 部门回显
    that.$refs[`${value}Organ`] && that.$refs[`${value}Organ`].setInput(item.orgName)
    // 工种回显
    that.$refs[`${value}WorkType`] && that.$refs[`${value}WorkType`].setEchoCodeNo(item.workType, item.workOther)
  })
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
    if (~~that.differenceType === 2) {
      // 复检
      that.msForm[`${val}`].expoHazards = item.badrsnList.map(e => e.badrsnName).join('、')
    } else {
      that.msForm[`${val}`].expoHazards = item.expoHazards
    }
    return
  }
  if (val === 'radiationGuard') {
    that.msForm[`${val}`].prfraysrtList = item.prfraysrtList || []
    if (~~that.differenceType === 2) {
      // 复检
      that.msForm[`${val}`].expoRaHazards = item.badrsnList.map(e => e.badrsnName).join('、')
    } else {
      that.msForm[`${val}`].expoRaHazards = item.expoRaHazards
    }
    // 放射照射种类回显
    that.$nextTick(() => {
      that.$refs.exposureIndexTransfer && that.$refs.exposureIndexTransfer.setEchoCheckDataCodeList(that.msForm[`radiationGuard`].prfraysrtList.map(item => item.codeNo))
    })
  }
}

// msForm 赋值
const assignment = (that, preTransfer, afterTransfer) => {
  that.preBadrsnList = preTransfer.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
  that.afterBadrsnList = afterTransfer.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
  that.expoPreBadrsnList = preTransfer.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
  that.expoAfterBadrsnList = afterTransfer.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
}
