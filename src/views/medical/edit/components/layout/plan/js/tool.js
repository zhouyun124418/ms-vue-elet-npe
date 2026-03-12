import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common.js'
import ToolsR from '../../../../js/tool.js'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })

// 列选项
const tableHeaderPlanList = () => {
  return [
    { prop: 'bhkitmcombiName', label: '项目组合', width: '320', minWidth: '320', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false },
    { prop: 'settMethod', label: '收费方式', width: '105', minWidth: '105', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false },
    { prop: 'peType', label: '体检类型', minWidth: '180', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true }
  ]
}

// 在岗状态、危害因素赋值
const setHazardsInfo = that => {
  let expoHazards = '',
    expoRaHazards = ''
  // 非转岗
  if (!that.ifTransfer) {
    const hazards = []
    for (let i = 0, len = that.planSelectList.length; i < len; i++) {
      if (that.planSelectList[i].peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) || that.planSelectList[i].peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
        // 赋值vuex中的在岗状态
        that.$store.commit('REGISTER_EDIT_USER_INFO', { workState: that.planSelectList[i].bhksch.workState })

        if (that.planSelectList[i].peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key)) {
          expoHazards += that.planSelectList[i].expoHazards + '；'
        }
        if (that.planSelectList[i].peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
          expoRaHazards += that.planSelectList[i].expoRaHazards + '；'
        }
      }
      if (that.planSelectList[i].bhksch.bhkschbadrsnList && that.planSelectList[i].bhksch.bhkschbadrsnList.length) {
        hazards.push(...CommonJS.hazardsHandler(that.planSelectList[i].bhksch.bhkschbadrsnList, true))
      }
    }
    // 去除最后一个拼接符
    expoHazards = expoHazards.substring(0, expoHazards.lastIndexOf('；'))
    expoRaHazards = expoRaHazards.substring(0, expoRaHazards.lastIndexOf('；'))
    // 接触危害因素赋值
    // ToolsR.expoHazardInfo(CommonJS.uniqueHazards(hazards, 'badrsnCode'))
    ToolsR.expoHazardInfo([], { expoHazards, expoRaHazards })

    // 赋值vuex中的危害因素集合
    that.$store.commit('REGISTER_EDIT_USER_INFO', { expoHazardsList: CommonJS.uniqueHazards(hazards, 'badrsnCode') })
  }
  // 转岗
  if (that.ifTransfer) {
    // 赋值vuex中的危害因素（转岗前+转岗后）集合
    hazardTtransferHandler(that)
  }
}

// 转岗危害因素处理
const hazardTtransferHandler = that => {
  if (!that.planSelectList.length) return
  let preTransfer = []
  let afterTransfer = []
  that.planSelectList.map(item => {
    // 职业-在岗期间套餐
    if (item.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && item.workState === CodeEnum.WORK_BEFORE.key) {
      // 职业-上岗前（转岗后）
      afterTransfer = [...afterTransfer, ...CommonJS.hazardsHandler(item.bhksch.bhkschbadrsnList, true)]
    } else if (item.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && item.workState === CodeEnum.WORK_DURING.key) {
      // 职业-在岗期间（转岗前、转岗后）
      preTransfer = [...preTransfer, ...CommonJS.hazardsHandler(item.bhksch.bhkschbadrsnList, true)]
      afterTransfer = [...afterTransfer, ...CommonJS.hazardsHandler(item.bhksch.bhkschbadrsnList, true)]
    } else if (item.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && item.workState === CodeEnum.WORK_LEAVE.key) {
      // 职业-离岗时（转岗前）
      preTransfer = [...preTransfer, ...CommonJS.hazardsHandler(item.bhksch.bhkschbadrsnList, true)]
    } else if (item.peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
      if (item.workState === CodeEnum.WORK_BEFORE.key) {
        // 上岗前
        afterTransfer.push(...CommonJS.hazardsHandler(item.bhksch.bhkschbadrsnList, true))
      } else if (item.workState === CodeEnum.WORK_LEAVE.key) {
        // 离岗时
        preTransfer.push(...CommonJS.hazardsHandler(item.bhksch.bhkschbadrsnList, true))
      } else if (item.workState === CodeEnum.WORK_DURING.key) {
        // 在岗期间
        afterTransfer = [...afterTransfer, ...CommonJS.hazardsHandler(item.bhksch.bhkschbadrsnList, true)]
        preTransfer = [...preTransfer, ...CommonJS.hazardsHandler(item.bhksch.bhkschbadrsnList, true)]
      }
    }
  })
  // 接触危害因素赋值
  ToolsR.ifTransferExpoHazardInfo({ preTransfer, afterTransfer })
  // 设置vuex中转岗危害因素赋值
  that.$store.commit('REGISTER_EDIT_TRANSFER', { beforeExpoHazardsList: preTransfer, afterExpoHazardsList: afterTransfer })
}

// 项目组合对应体检类型的选择校验
const BhkitmcombiValidate = (that, workInfoList) => {
  // 非转岗
  const temp = []
  // 转岗
  const tansferTemp = []
  for (let i = 0, len = that.basicBhkitmcombiList.length; i < len; i++) {
    if (that.basicBhkitmcombiList[i].workInfoList && !that.basicBhkitmcombiList[i].workInfoList.length) {
      that.flag = true
      that.$msSystem.message(`${that.basicBhkitmcombiList[i].bhkitmcombiName}缺少体检类型`, 'error')
      continue
    }
    if (that.basicBhkitmcombiList[i].workInfoList && that.basicBhkitmcombiList[i].workInfoList.length) {
      that.basicBhkitmcombiList[i].workInfoList.map(item => {
        const index = temp.findIndex(e => e === item.peType)
        const tansferIndex = tansferTemp.findIndex(e => e.peType === item.peType && e.workState === item.workState)
        // 非转岗
        if (index === -1) {
          temp.push(item.peType)
        }
        // 转岗
        if (tansferIndex === -1) {
          tansferTemp.push(item)
        }
      })
    }
  }
  // 非转岗
  if (!that.ifTransfer) {
    noTransferInfo(that, temp)
  }
  // 转岗
  if (that.ifTransfer) {
    transferInfo(that, tansferTemp, workInfoList)
  }
}

// 获取套餐，套餐中项目组合、套餐中收费项目
const getPackageData = (that, packageList) => {
  if (!packageList.length) return
  packageList.map(item => {
    // 套餐
    that.bhkschList.push({
      rid: item.rid,
      certType: (item.bhksch && item.bhksch.certType) || null,
      ifCrptProg: item.ifCrptProg,
      breakfast: (item.bhksch && item.bhksch.breakfast) || null,
      breakfastLevel: item.bhksch?.breakfastLevel || null,
      breakfastChgitmId: item.bhksch?.breakfastChgitmId || null,
      amoutReceivable: item.amoutReceivable,
      agreeAmount: item.agreeAmount,
      progName: item.progName,
      peTypeList: item.peTypeList || [],
      workState: item.workState || '',
      sex: item.sex
    })
    // 套餐中的项目组合
    if (item.bhksch && item.bhksch.basicBhkitmcombiList && item.bhksch.basicBhkitmcombiList.length) {
      item.bhksch.basicBhkitmcombiList.map(item1 => {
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
          settMethod: CodeEnum.PAY_PACKAGE.key,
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
          ifBeEqu: false,
          ifEqu: false,
          ifSchDel: that.registerSex && item1.sex && that.registerSex !== item1.sex ? true : false
        }
        that.planBhkitmcombiList.push(obj)
      })
    }
    // 套餐中的收费项目
    if (item.bhksch && item.bhksch.basicChgitmList && item.bhksch.basicChgitmList.length) {
      // 处理过滤了性别之后的收费项目
      const basicChgitmList = CommonJS.filterPlanSexBhkSchList(that.registerSex, item?.bhksch?.basicBhkitmcombiList || [], item?.bhksch?.basicChgitmList || [])
      basicChgitmList.map(item1 => {
        const obj = Object.assign({}, item1)
        obj.bhkschRid = item.rid
        obj.settMethod = CodeEnum.PAY_PACKAGE.key
        obj.cnum = item1.cnum
        obj.ifSchDel = item1.ifSchDel
        obj.agreeAmount = item1.agreeAmount
        obj.averageAgreeAmount = new BigNumber(obj.agreeAmount).div(new BigNumber(item1.cnum || 1)).toFormat(2)
        obj.amoutReceivable = !that.ifChgdrt ? item1.agreeAmount || item1.amoutReceivable : item1.amoutReceivable || item1.agreeAmount
        obj.averageReceivable = new BigNumber(obj.amoutReceivable).div(new BigNumber(item1.cnum || 1)).toFormat(2)
        obj.reduDiscnt = item1.reduDiscnt || 0
        obj.reduAmount = item1.reduAmount || 0
        obj.averageReduAmount = new BigNumber(item1.reduAmount || 0).div(new BigNumber(item1.cnum || 1)).toFormat(2)
        that.planBhkchgList.push(obj)
      })
    }
  })
}

// 获取套餐原始数据与vuex中的数据是否相同
const packageSame = that => {
  let flag = false
  // 判断长度
  if (that.bhkschList.length !== that.registerBhkschList.length) return flag
  // 排序后，比较md5
  const sortBhkschList = CommonJS.planHandler(that.bhkschList)
  const sortRegisterBhkschList = CommonJS.planHandler(that.registerBhkschList)
  if (that.$msSm.md5(JSON.stringify(sortBhkschList.sort(CommonJS.compare('rid')))) === that.$msSm.md5(JSON.stringify(sortRegisterBhkschList.sort(CommonJS.compare('rid'))))) {
    flag = true
  }
  return flag
}

// 判断是否有要清除的项目组合
const ifRemoveBhkList = (flag, mutexPeTypeList, arr) => {
  if (flag) return flag
  if (!arr.length) return flag
  for (let i = 0, len = arr.length; i < len; i++) {
    const intersectionArr = arr[i].workInfoList.filter(v => mutexPeTypeList.includes(v.peType))
    if (intersectionArr.length) {
      flag = true
      break
    }
  }
  return flag
}

// 非套餐内的项目组合中的收费方式变化-设置vuex中对应的收费方式变化
const setVuexBhkcombiList = that => {
  if (!that.bhkitmcombiList || !that.bhkitmcombiList.length) return
  that.bhkitmcombiList.map(item => {
    // 危害因素
    that.hazardsList.map(e => {
      if (item.bhkitmcombiCode === e.bhkitmcombiCode) {
        e.settMethod = item.settMethod
      }
    })
    // 复检的项目组合集合
    that.rhkList.map(e => {
      if (item.bhkitmcombiCode === e.bhkitmcombiCode) {
        e.settMethod = item.settMethod
      }
    })
    // 后加的项目组合集合
    that.afterList.map(e => {
      if (item.bhkitmcombiCode === e.bhkitmcombiCode) {
        e.settMethod = item.settMethod
      }
    })
  })
}

// 获取修改后的收费方式与vuex中的数据相比较
const portfolioSame = that => {
  let flag = false
  // 判断长度
  if (that.basicBhkitmcombiList.length !== that.bhkitmcombiList.length) return flag
  // 排序后，比较md5
  const sortBhkschList = [...that.bhkitmcombiList]
  const sortRegisterBhkschList = [...that.basicBhkitmcombiList]
  if (that.$msSm.md5(JSON.stringify(sortBhkschList.sort(CommonJS.compare('rid')))) === that.$msSm.md5(JSON.stringify(sortRegisterBhkschList.sort(CommonJS.compare('rid'))))) {
    flag = true
  }
  return flag
}

export default { tableHeaderPlanList, setHazardsInfo, BhkitmcombiValidate, getPackageData, packageSame, ifRemoveBhkList, setVuexBhkcombiList, portfolioSame }

// 非转岗项目组合必填展示
const noTransferInfo = (that, temp) => {
  const newTemp = []
  that.peTypeList.map(item => {
    if (temp.indexOf(item) === -1) {
      newTemp.push(item)
    }
  })
  // 根据体检类型，xx体检请至少选择1个项目组合
  if (newTemp.length) {
    that.flag = true
    newTemp.map(e => {
      that.$msSystem.message(`${CommonJS.peTypeFormatter(e)}请至少选择1个项目组合`, 'error')
    })
  }
}

// 转岗项目组合必填提示
const transferInfo = (that, tansferTemp, workInfoList) => {
  let newTemp = []
  that.peTypeList.map(item => {
    const index = tansferTemp.findIndex(e => e.peType === item)
    if (index === -1) {
      newTemp.push({ peType: item })
    }
  })
  // 岗位信息
  workInfoList.map(item => {
    const index = tansferTemp.findIndex(e => e.peType === item.peType && ((e.workState && e.workState === item.workState) || !e.workState))
    if (index === -1) {
      newTemp.push(item)
    }
  })
  // 根据体检类型，职业、放射（在岗状态）请至少选择1个项目组合
  if (newTemp.length) {
    that.flag = true
    newTemp = CommonJS.uniqueHazards(newTemp, 'peType')
    newTemp.map(e => {
      that.$msSystem.message(`${CommonJS.workInfoListFormatter([e])}请至少选择1个项目组合`, 'error')
    })
  }
}
