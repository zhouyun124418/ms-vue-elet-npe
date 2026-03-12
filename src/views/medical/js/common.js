import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })

let _this

const setThat = that => {
  _this = that
}

// 流转单/条码配置模板
const printerInfo = {
  rid: null,
  reportCode: '',
  reportFilePath: '',
  versionNumber: ''
}

// 在岗状态
const workStateList = Tools.workStateList
// 体检类型
const peTypeKesList = Tools.parameterList
// 收费方式
const settMethods = [CodeEnum.PAY_PREPAID, CodeEnum.PAY_AFTER]

// 通用在岗状态
const CommonWorkStateList = () => {
  return [CodeEnum.WORK_BEFORE.key, CodeEnum.WORK_DURING.key, CodeEnum.WORK_AFTER.key]
}

// 获取当前登录人所在机构的地区编码-截取到市
const subZoneCode = (that, users) => {
  const zoneCode = !users.ifSuperAdmin ? (users.fkByUnitId && users.fkByUnitId.fkByZoneId && users.fkByUnitId.fkByZoneId.zoneCode12) || '000000000000' : '000000000000'
  // 截取到市
  return `${that.$msSystem.subZoneCode12(zoneCode, 2)}00000000`
}

// 获取等价项目组合列表
const equBhkitmcombiList = that => {
  // 等价项目组合列表缓存
  that.$msApiCache.currencyCacheValue(that, '/npe/getAllEquBhkitmcombiList-0', true, CodeEnum.EQU_BHKITMCOMBI.key, 'equBhkitmcombiList', data => equBhkitmcombiListSuccess(data, that))
}

// 身份证号码校验
const ifIdcCode = value => {
  let flag = false
  if (value === undefined || value === null || value === undefined || value.length === 0) return flag
  value = value.toUpperCase()
  if (!/(^\d{15}$)|(^\d{17}([0-9]|X)$)/.test(value)) return flag
  const citys = ['11', '12', '13', '14', '15', '21', '22', '23', '31', '32', '33', '34', '35', '36', '37', '41', '42', '43', '44', '45', '46', '50', '51', '52', '53', '54', '61', '62', '63', '64', '65', '71', '81', '82', '91']
  const code2 = value.substring(0, 2)
  let inCitys = false
  for (let i = 0, length = citys.length; i < length; i++) {
    if (code2 === citys[i]) {
      inCitys = true
      break
    }
  }
  if (!inCitys) return flag
  const arrInt = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const arrCh = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']
  const birthday = new Date(value.substring(6, 10) + '/' + value.substring(10, 12) + '/' + value.substring(12, 14))
  if (!(birthday.getFullYear().toString() === value.substring(6, 10) && (birthday.getMonth() + 1 < 10 ? '0' + (birthday.getMonth() + 1) : birthday.getMonth() + 1).toString() === value.substring(10, 12) && (birthday.getDate() < 10 ? '0' + birthday.getDate() : birthday.getDate()).toString() === value.substring(12, 14))) return flag
  let temp = 0
  for (let tempI = 0; tempI < 17; tempI++) {
    temp += value.substring(tempI, tempI + 1) * arrInt[tempI]
  }
  flag = arrCh[temp % 11] === value.substring(17) ? true : false
  return flag
}

// 校验职业、放射危害因素必填
const verifyHazards = (that, workInfoList) => {
  let flag = true
  const index1 = workInfoList.findIndex(e => e.peType === CodeEnum.PE_PROFESSIONAL.key)
  const index2 = workInfoList.findIndex(e => e.peType === CodeEnum.PE_RADIATION.key)
  if (index1 === -1) {
    that.$msSystem.message(`未选择职业危害因素`, 'error')
    return false
  }
  if (index2 === -1) {
    that.$msSystem.message(`未选择放射危害因素`, 'error')
    return false
  }
  if (workInfoList.length) {
    for (let i = 0, len = workInfoList.length; i < len; i++) {
      if (workInfoList[i].peType === CodeEnum.PE_PROFESSIONAL.key && !workInfoList[i].badrsnList.length) {
        flag = false
        that.$msSystem.message(`未选择职业危害因素`, 'error')
        break
      }
      if (workInfoList[i].peType === CodeEnum.PE_RADIATION.key && !workInfoList[i].badrsnList.length) {
        flag = false
        that.$msSystem.message(`未选择放射危害因素`, 'error')
        break
      }
    }
  }
  return flag
}

/**
 * 体检类型名称显示
 * 体检类型为职业、放射体检，要显示在岗状态：workState
 */
const workInfoListFormatter = workInfoList => {
  if (!workInfoList || !workInfoList.length) return ''
  const arr = []
  for (let i = 0, len = workInfoList.length; i < len; i++) {
    for (let k = 0, length = peTypeKesList.length; k < length; k++) {
      if (workInfoList[i].peType === peTypeKesList[k].key) {
        if ((workInfoList[i].peType === CodeEnum.PE_PROFESSIONAL.key || workInfoList[i].peType === CodeEnum.PE_RADIATION.key) && workInfoList[i].workState) {
          // 显示体检类型(在岗状态)
          arr.push(`${peTypeKesList[k].value}(${workStateFormatter(workInfoList[i].workState)})`)
        } else {
          arr.push(peTypeKesList[k].value)
        }
        break
      }
    }
  }
  return arr.join('、')
}

/**
 * 套餐名称显示
 * 体检类型为职业、放射体检，要显示在岗状态：workState
 */
const progListFormatter = progList => {
  if (!progList || !progList.length) return '--'
  const arr = []
  for (let i = 0, len = progList.length; i < len; i++) {
    if (progList[i].peType === CodeEnum.PE_PROFESSIONAL.key || progList[i].peType === CodeEnum.PE_RADIATION.key) {
      // 显示套餐名称(在岗状态)
      arr.push(`${progList[i].progName}(${workStateFormatter(progList[i].workState)})`)
    } else {
      arr.push(progList[i].progName)
    }
  }
  return arr.join('、')
}

// 体检类型显示
const peTypeFormatter = peType => {
  let str = ''
  for (let i = 0, len = peTypeKesList.length; i < len; i++) {
    if (peTypeKesList[i].key === peType) {
      str = peTypeKesList[i].value
      break
    }
  }
  return str
}

// 体检类型混合显示（混合体检）
const MixPeTypeFormatter = (peTypeList, workState) => {
  const arr = []
  for (let i = 0, len = peTypeKesList.length; i < len; i++) {
    const peType = peTypeList.find(e => peTypeKesList[i].key == e)
    if (peType && workState && (peType === CodeEnum.PE_PROFESSIONAL.key || peType === CodeEnum.PE_RADIATION.key)) {
      arr.push(`${peTypeKesList[i].value}（${workStateFormatter(workState)}）`)
    } else if (peType && peType !== CodeEnum.PE_PROFESSIONAL.key && peType !== CodeEnum.PE_RADIATION.key) {
      arr.push(peTypeKesList[i].value)
    }
  }
  return arr.join('、')
}

// 在岗状态过滤显示
const workStateFormatter = workState => {
  let str = ''
  for (let i = 0, len = workStateList.length; i < len; i++) {
    if (workStateList[i].key === workState) {
      str = workStateList[i].value
      break
    }
  }
  return str
}

// 收费方式显示
const settMethodeFormat = settMethod => {
  if (!settMethod) return ''
  let settMethodName = ''
  switch (~~settMethod) {
    case 1:
      settMethodName = '后付费'
      break
    case 2:
      settMethodName = '预付费'
      break
    case 3:
      settMethodName = '套餐'
      break
  }
  return settMethodName
}

// 判断清除的套餐中是否有职业或放射套餐
const ifRemoveBhkSchList = (obj, flag) => {
  if (obj.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) || obj.peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
    flag = true
  }
  return flag
}

// 清除vuex中的后加的与套餐中的项目组合重复的项目组合
const removeBhkAfterList = (that, bhkschList, afterList, refName) => {
  if (!afterList.length || !bhkschList.length) return
  const newAfterList = removeUnqiueBhkschList(afterList, bhkschList, 'bhkitmcombiCode')
  // 设置vuex中的后加的项目组合
  that.$store.commit(`${refName}`, { afterList: newAfterList })
}

// 清除vuex中的后加的与套餐中的项目组合重复的收费项目
const removechgAfterList = (that, bhkchgList, afterChgList, refName) => {
  if (!afterChgList.length || !bhkchgList.length) return
  const newAfterList = removeUnqiueBhkschList(afterChgList, bhkchgList, 'rid')
  // 设置vuex中的后加的项目组合
  that.$store.commit(`${refName}`, { afterList: newAfterList })
}

// 清除vuex中的原套餐中的费体检收费项目
const removeChgNonMiffList = (that, bhkschList, nonMiffeList, refName) => {
  if (!nonMiffeList.length) return
  const newNonMiffeList = []
  nonMiffeList.forEach(e => {
    if (e.bhkschRid) {
      const arr = e.bhkschRid.split(',')
      arr.map(e1 => {
        const idx = bhkschList.find(e2 => e2.rid === e1)
        if (!idx) {
          e.cnum--
        }
      })
      if (e.cnum != 0) {
        newNonMiffeList.push(e)
      }
    } else {
      newNonMiffeList.push(e)
    }
  })
  newNonMiffeList.map(e => {
    e.agreeAmount = new BigNumber(e.averageAgreeAmount).times(new BigNumber(e.cnum || 1)).toFormat(2)
    e.amoutReceivable = new BigNumber(e.averageReceivable).times(new BigNumber(e.cnum || 1)).toFormat(2)
    e.reduAmount = new BigNumber(e.averageReduAmount).times(new BigNumber(e.cnum || 1)).toFormat(2)
    e.progAgreeAmount = new BigNumber(e.averageAgreeAmount).times(new BigNumber(e.cnum || 1)).toFormat(2)
  })
  // 设置vuex中的非体检收费项目
  that.$store.commit(`${refName}`, { nonMiffeList: newNonMiffeList })
}

// 套餐中项目组合去重，体检类型和在岗状态合并
const basicBhkitmcombiList = arr => {
  const list = []
  if (!arr.length) return []
  arr.map(item => {
    if (item.bhksch && item.bhksch.basicBhkitmcombiList) {
      item.bhksch.basicBhkitmcombiList.map(e => {
        e.workInfoList = []
        e.peTypeList.map(e1 => {
          e.workInfoList.push({ workState: item.workState, peType: e1 })
        })
        list.push(e)
      })
    } else if (item.basicBhkitmcombiList && item.basicBhkitmcombiList.length) {
      item.basicBhkitmcombiList.map(e => {
        e.workInfoList = []
        e.peTypeList.map(e1 => {
          e.workInfoList.push({ workState: item.workState, peType: e1 })
        })
        list.push(e)
      })
    }
  })
  return unique(list)
}

/**
 * 项目组合-数组去重 (ifSett、ifChgdhx、ifExve、ifCollection,ifMust,ifImportant)
 * 已选项目组合中的数据列表根据项目组合编码bhkitmcombiCode进行去重展示
 * 是否结算、合成通知单、体检流程已录入、前置完成、必检、重点、原价总价、协议金额总价
 * 是否计算、合成通知单，是则保留价格，其他状态合并 否则保留最便宜的价格，其他状态合并
 */
const unique = arr => {
  const temp = []
  for (let i = 0, len = arr.length; i < len; i++) {
    // 根据项目组合编码bhkitmcombiCode去重
    const index = temp.findIndex(item => item.bhkitmcombiCode === arr[i].bhkitmcombiCode)
    if (index === -1) {
      temp.push(JSON.parse(JSON.stringify(arr[i])))
      continue
    } else {
      // 项目组合去重，岗位信息合并(岗位信息要去重)
      temp[index].workInfoList = uniqueWork([...arr[i].workInfoList, ...temp[index].workInfoList])
      // 其他状态合并（体检流程已录入、前置完成、必检、重点）
      temp[index].ifExve = arr[i].ifExve ? arr[i].ifExve : temp[index].ifExve
      temp[index].ifCollection = arr[i].ifCollection ? arr[i].ifCollection : temp[index].ifCollection
      temp[index].ifMust = arr[i].ifMust ? arr[i].ifMust : temp[index].ifMust
      temp[index].ifImportant = arr[i].ifImportant ? arr[i].ifImportant : temp[index].ifImportant
      // 如果重复项目组合已收费、或已合成通知单，则保留其价格，其他状态合并
      if (arr[i].ifSett || arr[i].ifChgdhx) {
        temp[index].ifAfter = arr[i].ifAfter
        temp[index].settMethod = arr[i].settMethod
        temp[index].ifSett = arr[i].ifSett
        temp[index].ifChgdhx = arr[i].ifChgdhx
        temp[index].agreeAmount = Number(arr[i].agreeAmount || 0)
        temp[index].originalPrice = Number(arr[i].originalPrice || 0)
      } else {
        // 如果重复项目组合未收费且未合成通知单，价格同等的保留套餐中的项目组合（后加的标记去除、是否重点、是否必检保留，体检类型合并）
        if (Number(arr[i].agreeAmount || 0) === Number(temp[index].agreeAmount || 0)) {
          temp[index].settMethod = ~~arr[i].settMethod === CodeEnum.PAY_PACKAGE.key ? arr[i].settMethod : temp[index].settMethod
        }
        // 如果重复项目组合未收费且未合成通知单，则保留其中价格最低的，其他状态保留
        if (Number(arr[i].agreeAmount || 0) < Number(temp[index].agreeAmount || 0)) {
          temp[index].settMethod = arr[i].settMethod
          temp[index].ifAfter = arr[i].ifAfter ? temp[index].ifAfter : arr[i].ifAfter
          temp[index].agreeAmount = Number(arr[i].agreeAmount || 0)
          temp[index].originalPrice = Number(arr[i].originalPrice || 0)
        }
      }
    }
  }
  return temp
}

// 危害因素原始数据与vuex中的数据是否相同
const hazardsSame = (that, hazardsOrig, hazardsVuex) => {
  let flag = false
  // 转岗-去重
  const newHazardsOrig = uniqueHazards(hazardsOrig || [], 'badrsnCode')
  const newHazardsVuex = uniqueHazards(hazardsVuex || [], 'badrsnCode')
  // 判断长度
  if (newHazardsOrig.length !== newHazardsVuex.length) return flag
  const sortHazardsOrig = []
  const sortHazardsVuex = []
  // 去除套餐id
  for (let i = 0, len = newHazardsOrig.length; i < len; i++) {
    sortHazardsOrig.push({
      badrsnCode: newHazardsOrig[i].badrsnCode,
      badrsnName: newHazardsOrig[i].badrsnName,
      upBadrsnCode: newHazardsOrig[i].upBadrsnCode
    })
  }
  for (let i = 0, len = newHazardsVuex.length; i < len; i++) {
    sortHazardsVuex.push({
      badrsnCode: newHazardsVuex[i].badrsnCode,
      badrsnName: newHazardsVuex[i].badrsnName,
      upBadrsnCode: newHazardsVuex[i].upBadrsnCode
    })
  }
  // 排序后，比较md5
  if (that.$msSm.md5(JSON.stringify(sortHazardsOrig.sort(compare('badrsnCode')))) === that.$msSm.md5(JSON.stringify(sortHazardsVuex.sort(compare('badrsnCode'))))) {
    flag = true
  }
  return flag
}

// 套餐危害因素获取数据处理
const hazardsHandler = (hazards, flag) => {
  const list = []
  if (!hazards) return list
  hazards.map(item => {
    const obj = {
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

// 危害因素去重
const uniqueHazards = (arr, val) => {
  const res = new Map()
  return arr.filter(item => !res.has(item[val]) && res.set(item[val], 1))
}

// 收费项目合并去重
/**
 * 收费项目-合并且去重（替换的项目组合除外ifReplaced）
 * 根据项目组合rid去重、合并
 * 体检费-是否结算、合成通知单 是则保留其价格，其他状态合并，否保留最便宜的价格，其他状态合并
 * 后加的体检收费项目参与去重（是否已结算、合成通知单）
 * 1、先加收费项目；2、再加项目组合包含1收费项目；3、去除1的后加的收费项目；
 * 4、如果此时将后加的项目组合去除：是 5、需要将1的收费项目补回来 否 5、不需要将1的收费项目补回来
 * 非体检费-前端展示(合并)、提交：未计算且未合成通知单 + 已结算或已合成通知单的
 * 非体检费合并价格计算，有套餐平均应收价格的按照套餐的价格*数量averageReceivable*cnum
 */
const uniqueChg = (arr, that, refName) => {
  const temp = []
  for (let i = 0, len = arr.length; i < len; i++) {
    // 根据收费项目rid去重
    const index = temp.findIndex(item => item.rid === arr[i].rid)
    if (index === -1) {
      arr[i].amoutReceivable = Number(arr[i].amoutReceivable || 0)
      temp.push(JSON.parse(JSON.stringify(arr[i])))
      continue
    } else {
      // 体检费用去重
      temp[index].ifAfter = arr[i].ifAfter ? temp[index].ifAfter : arr[i].ifAfter
      if (arr[i].ifMefee) {
        //结算、合成通知单，保留其价格其他状态合并
        mefeeBbhkchgList(temp[index], arr[i], that, refName)
      } else {
        // 非体检费的合并且去重：数量相加、金额相加
        // 收费方式
        temp[index].bhkschRid = temp[index].bhkschRid + ',' + arr[i].bhkschRid
        temp[index].settMethod = Number(temp[index].averageReceivable) < Number(arr[i].averageReceivable) ? temp[index].settMethod : Number(temp[index].averageReceivable) === Number(arr[i].averageReceivable) && ~~temp[index].settMethod === CodeEnum.PAY_PACKAGE.key ? temp[index].settMethod : arr[i].settMethod
        temp[index].ifSett = temp[index].ifSett ? temp[index].ifSett : arr[i].ifSett
        temp[index].ifChgdhx = temp[index].ifChgdhx ? temp[index].ifChgdhx : arr[i].ifChgdhx
        temp[index].cnum = ~~temp[index].cnum + ~~arr[i].cnum
        temp[index].freeCnum = ~~temp[index].freeCnum + ~~arr[i].freeCnum
        temp[index].averageAgreeAmount = Number(temp[index].averageAgreeAmount) < Number(arr[i].averageAgreeAmount) ? temp[index].averageAgreeAmount : arr[i].averageAgreeAmount
        temp[index].agreeAmount = new BigNumber(temp[index].averageAgreeAmount).times(new BigNumber(temp[index].cnum)).toFormat(2)
        temp[index].averageReceivable = Number(temp[index].averageReceivable) < Number(arr[i].averageReceivable) ? temp[index].averageReceivable : arr[i].averageReceivable
        temp[index].amoutReceivable = new BigNumber(temp[index].averageReceivable).times(~~temp[index].cnum - (~~temp[index].freeCnum || 0)).toFormat(2)
        temp[index].averageReduAmount = Number(temp[index].averageReduAmount) < Number(arr[i].averageReduAmount) ? temp[index].averageReduAmount : arr[i].averageReduAmount
        temp[index].reduAmount = new BigNumber(temp[index].averageReduAmount).times(new BigNumber(temp[index].cnum)).toFormat(2)
      }
    }
  }
  return temp
}

// 设置vuex中编辑的收费项目
const setVuexAfterChg = (arr, bhkchgList) => {
  arr.map(item => {
    const obj = bhkchgList.find(e => e.rid === item.rid)
    item.settMethod = obj.settMethod
    item.cnum = obj.cnum
  })
}

// 非套餐内的项目组合的收费方式、以及收费项目的收费方式
const chargeSettmethods = arr => {
  const newArr = []
  if (!arr.length) return newArr
  arr.map(item => {
    const obj = JSON.parse(JSON.stringify(item))
    if (obj.chgitmList && obj.chgitmList.length) {
      obj.chgitmList.map(val => {
        val.settMethod = obj.settMethod
      })
    }
    newArr.push(obj)
  })
  return newArr
}

// 收费项目、项目组合根据num排序
const dichotomySort = attr => {
  return function(a, b) {
    return a[attr] - b[attr]
  }
}

// 判断后加的收费项目与vuex中的收费项目是否相同
const nonBhkchgListChgSame = (that, newAfterList, nonBhkchgList) => {
  let flag = false
  // 判断长度
  if (nonBhkchgList.length !== newAfterList.length) return flag
  const newNonBhkchgList = nonBhkchgList.map(e => {
    delete e.bhkschRid
    return e
  })
  // 排序后，比较md5
  const sortBhkschList = [...newNonBhkchgList]
  const sortRegisterBhkschList = [...newAfterList]
  if (that.$msSm.md5(JSON.stringify(sortBhkschList.sort(compare('rid')))) === that.$msSm.md5(JSON.stringify(sortRegisterBhkschList.sort(compare('rid'))))) {
    flag = true
  }
  return flag
}

// 判断项目组合原始数据与vuex中的数据是否相同
const compareSame = (that, newValue, oldValue) => {
  let flag = false
  // 判断长度
  if (newValue.length !== oldValue.length) return flag
  // 排序后，比较md5
  const sortnewValue = [...newValue]
  const sortoldValue = [...oldValue]
  if (that.$msSm.md5(JSON.stringify(sortnewValue.sort(compare('rid')))) === that.$msSm.md5(JSON.stringify(sortoldValue.sort(compare('rid'))))) {
    flag = true
  }
  return flag
}

// 去除重复的项目组合、收费项目
const removeUnqiueBhkschList = (afterList, bhkschList, val) => {
  const arr = []
  for (let i = 0, length = afterList.length; i < length; i++) {
    const index = bhkschList.findIndex(item => item[val] === afterList[i][val])
    if (index === -1) {
      arr.push(afterList[i])
    }
  }
  return arr
}

// 根据性别sex过滤项目组合/收费项目列表 '男' '10010001','女' '10010002'
const filterSexBhkitmList = (data, registrationSex, flag) => {
  if (!data && !data.length) return []
  const sex = registrationSex && registrationSex === CodeEnum.CODE_SEX_MAN.key ? CodeEnum.CODE_SEX_WOMAN.key : registrationSex && registrationSex === CodeEnum.CODE_SEX_WOMAN.key ? CodeEnum.CODE_SEX_MAN.key : null
  const filterSexList = data.filter(item => (sex && item.sex !== sex) || (!sex && !item.sex))
  if (flag) {
    filterSexList.filter(item => item.ifEnable)
  }
  return filterSexList
}

// 根据性别sex过滤套餐 '男' '10010001','女' '10010002',套餐启用ifEnable：true
const filterSexPlan = (data, value) => {
  if (!data && !data.length) return []
  const sex = value && value === CodeEnum.CODE_SEX_MAN.key ? CodeEnum.CODE_SEX_WOMAN.key : value && value === CodeEnum.CODE_SEX_WOMAN.key ? CodeEnum.CODE_SEX_MAN.key : ''
  const filterSexList = data.filter(item => (sex && item.sex !== sex) || (!sex && !item.sex))
  return filterSexList
}

// 项目组合中的等价项目组合已收费、合成通知单、前置完成、可是录入编辑的时候同类的等价项目组合禁止选择
const disabledPlanCombList = (that, duplicateList, portfolioList) => {
  const arr = []
  duplicateList.map(item => {
    // 判断是否是等价项目组合
    if (ifEquivalent(item)) {
      arr.push(item)
    }
  })
  // 没有等价项目组合
  if (!arr.length) return
  arr.map(item1 => {
    // 被替换的等价项目组合，禁止选择
    if (item1.ifEqu || item1.ifMust || item1.settMethod === CodeEnum.PAY_PACKAGE.key) {
      portfolioList.map(value => {
        // 所有项目组合中
        const obj = value.children.find(e => e.rid === item1.rid)
        if (obj) {
          // 禁选
          obj.disabled = true
        }
      })
    }
    const minArr = minEquGroupList(that, item1)
    // 比当前等价项目组合优先级低的等价项目组合
    if (minArr.length) {
      minArr.map(item => {
        portfolioList.map(value => {
          // 所有项目组合中
          const obj = value.children.find(e => e.rid === item.bhkitmcombiId)
          if (obj) {
            // 禁选
            obj.disabled = true
          }
        })
      })
    } else {
      // 优先级高的项目组合
      const maxArr = maxEquGroupList(that, item1)
      maxArr.map(item => {
        portfolioList.map(value => {
          // 所有项目组合中
          const obj = value.children.find(e => e.rid === item.bhkitmcombiId)
          // 已收费、合成通知单、前置完成、科室录入对应的同类型的等价项目组合禁用
          if (obj && (item1.ifSett || item1.ifChgdhx || item1.ifExve || item1.ifCollection)) {
            // 禁选
            obj.disabled = true
          }
        })
      })
    }
  })
}

// 删除套餐中的项目组合
const delPackageBhkids = (that, bhkschList, originalList, bhkchgList, nonMiffeList, vuexBhkitName, vuexBhkchgName, vuexBhkSchName, vuexBhkGetName) => {
  if (!bhkschList.length) return
  const filterBhkschList = [],
    delBhkschList = []
  bhkschList.forEach(e => {
    const index = originalList.findIndex(e1 => e1.bhkitmcombiCode === e.bhkitmcombiCode)
    if (index === -1 && !e.ifBeEqu && !e.ifBeReplaced && !e.ifSchDel) {
      e.ifSchDel = true
      delBhkschList.push(e)
    }
    filterBhkschList.push(e)
  })
  // 设置vuex中的套餐项目组合
  that.$store.commit(vuexBhkitName, {
    bhkschList: filterBhkschList
  })
  // 删除vuex中的套餐的收费项目
  if (!delBhkschList.length) return
  // 获取收费项目
  getDelBhkchgList(that, delBhkschList, bhkschList, bhkchgList, nonMiffeList, vuexBhkchgName)
}

// 添加套餐中的项目组合
const addPackageBhkids = (that, bhkschList, checkList, bhkchgList, nonMiffeList, vuexBhkitName, vuexBhkchgName) => {
  if (!checkList.length || !bhkschList.length) return checkList
  const afterList = [],
    addBhkschList = [],
    newBhkschList = []
  checkList.map(e => {
    const filterList = bhkschList.filter(e1 => e1.bhkitmcombiCode === e.bhkitmcombiCode && !e1.ifBeReplaced)
    if (filterList.length) {
      addBhkschList.push(...filterList)
    } else {
      afterList.push(e)
    }
  })
  if (!addBhkschList) return afterList
  bhkschList.forEach(e => {
    const index = addBhkschList.findIndex(e1 => e1.bhkitmcombiCode === e.bhkitmcombiCode)
    if (index !== -1) {
      e.ifSchDel = false
    }
    newBhkschList.push(e)
  })
  // 处理vuex中的套餐的收费项目
  getAddBhkchgList(that, addBhkschList, bhkchgList, nonMiffeList, vuexBhkchgName)
  // 设置vuex中的套餐项目组合
  that.$store.commit(vuexBhkitName, {
    bhkschList: newBhkschList
  })
  return afterList
}

// 判断套餐项目组合中有没有被替换的等价项目组合
const ifBeEquivalent = duplicateList => {
  const obj = duplicateList.find(e => e.ifEqu === true)
  return obj && obj.settMethod === CodeEnum.PAY_PACKAGE.key ? true : false
}

// 判断当前选择的项目组合是否在等价项目列表中
const ifEquivalent = data => {
  const equBhkitmcombiList = _this.$store.state.equBhkitmcombiList
  const obj = equBhkitmcombiList.find(e => e.bhkitmcombiId === data.rid)
  const flag = !obj ? false : true
  return flag
}

// 判断当前选择的项目组合是否有要被替换的等价项目组合(套餐、危害因素项目组合) 非编辑的项目组合
const ifEquivalentReplace = (that, data, list) => {
  let flag = false
  // 非编辑的项目组合
  const arr = list.filter(e => !e.ifAfter)
  if (!arr.length) return flag
  // 找出优先级低的项目组合
  const minArr = minEquGroupList(that, data)
  if (!minArr.length) return flag
  // 判断是否有被替换的等价项目组合
  for (let i = 0, len = minArr.length; i < len; i++) {
    if (flag) break
    for (let k = 0, length = arr.length; k < length; k++) {
      if (minArr[i].bhkitmcombiId === arr[k].rid) {
        flag = true
        break
      }
    }
  }
  return flag
}

// 优先级高的等价项目组合替换优先级低的等价项目组合-套餐、危害因素（保留被替换的项目组合的属性（收费方式、体检类型等且体检类型不可修改））
const keepEquivalentAttr = (that, data, list) => {
  // 找出同类型中优先级低的项目组合列表
  const minArr = minEquGroupList(that, data)
  if (!minArr.length) return
  for (let i = 0, len = minArr.length; i < len; i++) {
    for (let k = 0, length = list.length; k < length; k++) {
      if (minArr[i].bhkitmcombiId === list[k].rid) {
        // 保留被替换项目组合的属性
        data.ifAfter = true
        data.settMethod = list[k].settMethod
        data.ifEqu = true
        data.ifMust = list[k].ifMust
        data.ifImportant = list[k].ifImportant
        // 岗位信息默认赋值
        data.workInfoList = list[k].workInfoList
        break
      }
    }
  }
  return data
}

// 等价项目组合处理
const handlerEquivalent = (that, data, list, portfolioList, checkList) => {
  // 找出同类型中优先级低的项目组合列表
  const minArr = minEquGroupList(that, data)
  if (!minArr.length) return
  // 优先级低的禁止选择/删除
  minArr.map(e => {
    portfolioList.map(value => {
      // 所有项目组合中
      const obj = value.children.find(item => item.rid === e.bhkitmcombiId)
      // 选中的项目组合
      const index = checkList.findIndex(item => item.rid === e.bhkitmcombiId)
      // 危害因素或是套餐中的项目组合
      const arr = list.filter(e => !e.ifAfter)
      const index1 = arr.findIndex(item => item.rid === e.bhkitmcombiId)
      if (obj) {
        // 禁选
        obj.disabled = true
      }
      if (index !== -1) {
        // 删除优先级低的项目组合、保留优先级高的项目组合
        that.$refs.combTree.setChecked(checkList[index].bhkitmcombiCode)
        checkList.splice(index, 1)
      }
      // 危害因素或是套餐带出的项目组合
      if (index1 !== -1) {
        // 设置被替换的优先级低的等价项目组合字段为true
        that.$refs.combTree.setChecked(arr[index1].bhkitmcombiCode)
      }
    })
  })
}

// 登记管理、预约管理项目组合批量修改（等价项目组合处理）
const handlerEquivalentBatch = (that, data, portfolioList, checkList, combTree) => {
  // 找出同类型中优先级低的项目组合列表
  const minArr = minEquGroupList(that, data)
  if (!minArr.length) return
  // 优先级低的禁止选择/删除
  minArr.map(e => {
    portfolioList.map(value => {
      // 所有项目组合中
      const obj = value.children.find(item => item.rid === e.bhkitmcombiId)
      // 选中的项目组合
      const index = checkList.findIndex(item => item.rid === e.bhkitmcombiId)
      if (obj) {
        // 禁选
        that.$set(obj, 'disabled', true)
      }
      if (index !== -1) {
        // 删除优先级低的项目组合、保留优先级高的项目组合
        that.$refs[`${combTree}`].setChecked(checkList[index].bhkitmcombiCode)
        checkList.splice(index, 1)
      }
    })
  })
}

// 找出优先级低的项目组合
const minEquGroupList = (that, data) => {
  const equBhkitmcombiList = _this.$store.state.equBhkitmcombiList
  const obj = equBhkitmcombiList.find(e => e.bhkitmcombiId === data.rid)
  // 找出同一类的等价项目组合
  let arr = []
  if (obj) {
    arr = equBhkitmcombiList.filter(e => e.equGroup === obj.equGroup)
  }
  // 找出优先级比当前选择低的项目组合
  return arr.filter(e => e.equLevel < obj.equLevel)
}

// 找出优先级高的项目组合
const maxEquGroupList = (that, data) => {
  const equBhkitmcombiList = _this.$store.state.equBhkitmcombiList
  const obj = equBhkitmcombiList.find(e => e.bhkitmcombiId === data.rid)
  // 找出同一类的等价项目组合
  const arr = equBhkitmcombiList.filter(e => e.equGroup === obj.equGroup)
  // 找出优先级比当前选择高的项目组合
  return arr.filter(e => e.equLevel > obj.equLevel)
}

// 重新设置套餐中的被等价替换的项目组合
const editHazardsList = (that, obj) => {
  // 获取套餐项目组合
  const arr = that.$store.state.Register.registerBhkitmcombi.bhkschList
  if (!arr.length) return
  arr.map(item => {
    if (item.rid === obj.rid) {
      item.ifBeEqu = true
    }
    return item
  })
  // 设置vuex中的套餐项目组合
  that.$store.commit('REGISTER_BHKITMCOMBI', {
    bhkschList: arr
  })
}

// 取消等价项目的禁选功能
const removeDisabledEquivalent = (that, data, portfolioList, bhkschList, hazardsList, originalList) => {
  // 找出同类型中优先级低的项目组合列表
  const minArr = minEquGroupList(that, data)
  if (!minArr.length) return
  // 优先级低的取消禁止选择
  minArr.map(e => {
    portfolioList.map(value => {
      // 所有项目组合中
      const obj = value.children.find(item => item.rid === e.bhkitmcombiId)
      const obj1 = bhkschList.find(item => item.rid === e.bhkitmcombiId)
      const obj2 = hazardsList.find(item => item.rid === e.bhkitmcombiId)
      const index = originalList.findIndex(item => item.rid === e.bhkitmcombiId)
      // 恢复套餐中的被替换的等价项目组合
      if (obj1 || obj2) {
        const newObj = obj1 ? obj1 : obj2
        newObj.ifBeEqu = false
        newObj.disabled = true
        originalList[index].ifBeEqu = false
        that.$refs.combTree.setChecked(newObj.bhkitmcombiCode, true)
      }
      if (obj && !obj1 && !obj2) {
        // 取消禁选
        obj.disabled = false
      }
    })
  })
}

// 登记管理、预约管理项目组合批量-取消等价项目的禁选功能
const removeDisabledEquivalentBatch = (that, data, portfolioList) => {
  // 找出同类型中优先级低的项目组合列表
  const minArr = minEquGroupList(that, data)
  if (!minArr.length) return
  // 优先级低的取消禁止选择
  minArr.map(e => {
    portfolioList.map(value => {
      // 所有项目组合中
      const obj = value.children.find(item => item.rid === e.bhkitmcombiId)
      if (obj) {
        // 取消禁选
        that.$set(obj, 'disabled', false)
      }
    })
  })
}

// 处理套餐中的收费项目（等价项目组合被替换）
const equivalentChgList = (that, bhkschCombList, duplicateList, bhkchgLists, value) => {
  // 找出被替换的等价项目组合
  const diffArr = getEquivalentCombList(that, bhkschCombList, duplicateList)
  // 删除被替换的等价项目组合中的收费项目
  getSamePlan(that, diffArr, bhkschCombList, bhkchgLists, value)
}

// 处理危害因素项目组合中的被替换的等价项目组合
const equivalentHazardsChgList = (hazardsList, duplicateList) => {
  const diffArr = []
  if (!hazardsList.length) return diffArr
  // 去除被替换的等价项目组合
  hazardsList.map(item => {
    const obj = duplicateList.find(e => e.bhkitmcombiCode === item.bhkitmcombiCode)
    if (obj) {
      diffArr.push(item)
    }
  })
  return diffArr
}

// 找出套餐中被替换的等价项目组合
const getEquivalentCombList = (that, bhkschCombList, duplicateList) => {
  // 找出被替换的等价项目组合
  const diffArr = []
  // vuex中获取等价项目组合
  const equBhkitmcombiList = that.$store.state.equBhkitmcombiList
  bhkschCombList.map(item => {
    const obj = duplicateList.find(e => e.bhkitmcombiCode === item.bhkitmcombiCode)
    const obj1 = equBhkitmcombiList.find(e => e.bhkitmcombiId === item.rid)
    if (!obj && obj1) {
      diffArr.push(item)
      item.ifBeEqu = true
    }
    return item
  })
  return diffArr
}

// 找出同一个套餐的所有项目组合
const getSamePlan = (that, diffArr, bhkschCombList, bhkchgLists, value, flag) => {
  if (!diffArr.length) return
  const newChgList = []
  const deleteChgList = []
  diffArr.map(item => {
    // 同一个套餐中的所有项目组合(去除当前被替换的项目组合)
    const combList = bhkschCombList.filter(e => e.bhkschRid === item.bhkschRid).filter(e => e.bhkitmcombiCode !== item.bhkitmcombiCode)
    // 同一个套餐中的所有收费项目
    const chgList = bhkchgLists.filter(e => e.bhkschRid === item.bhkschRid)
    // 删除被替换的项目组合中的收费项目
    const arr = deletChgList(item, combList, chgList)
    if (arr && arr.length) {
      deleteChgList.push(...arr)
    }
  })
  if (!deleteChgList.length) return
  bhkchgLists.map(item => {
    let ifDel = false
    for (let i = 0, len = deleteChgList.length; i < len; i++) {
      if (deleteChgList[i].bhkschRid === item.bhkschRid && deleteChgList[i].rid === item.rid) {
        ifDel = true
        break
      }
    }
    if (!ifDel) {
      newChgList.push(item)
    }
  })
  if (flag) return newChgList
  // 设置vuex中的套餐收费项目
  that.$store.commit(value, { bhkchgList: newChgList })
}

// 判断是否有危害因素项目组合
const ifHazardsList = (peType, bhkList) => {
  let flag = true
  if (!bhkList.length) return flag
  for (let i = 0, len = bhkList.length; i < len; i++) {
    if (bhkList[i].peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) || bhkList[i].peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
      flag = false
      break
    }
  }
  if (!flag) return flag
  // 体检类型中有无职业、放射
  if (Array.isArray(peType) && peType.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && peType.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    flag = false
  } else if (typeof peType === 'string' && peType !== CodeEnum.PE_PROFESSIONAL.key && peType !== CodeEnum.PE_RADIATION.key) {
    flag = false
  }
  return flag
}

// 体检登记、预约登记、登记管理、复检详情,延期
// 人员信息
const getGeneralInfo = (that, bhk, refName, refDgnName, differenceType, flag) => {
  const generalInfo = {
    num: bhk.num,
    empId: bhk?.fkByEmpId?.rid || '',
    rid: bhk.rid,
    personName: bhk.personName,
    cardType: bhk.cardType,
    idc: bhk.idc,
    age: bhk.age,
    sex: bhk.sex,
    birthday: bhk.birthday,
    country: bhk.country,
    userNation: bhk.userNation,
    familyAddr: bhk.familyAddr,
    curAddrZoneCode: bhk.curAddrZoneCode,
    mobileTel: bhk.mobileTel,
    idcPhoto: bhk.idcPhoto,
    photo: bhk.photo,
    maritalStatus: bhk.maritalStatus,
    labelList: bhk.labelList,
    importDate: bhk.importDate,
    settStats: bhk.settStats,
    ifOut: bhk.ifOut || false,
    examinePurpose: bhk.examinePurpose,
    rmk: bhk.rmk,
    rmk2: bhk.rmk2 || '',
    rmk3: bhk.rmk3 || '',
    rmk4: bhk.rmk4 || '',
    rmk5: bhk.rmk5 || ''
  }
  // 设置套餐收费方式
  that.$store.commit(`${refName}`, bhk.settMethod)
  // 设置vuex中体检信息是否已主检
  that.$store.commit(`${refDgnName}`, bhk.ifDgn || false)
  // 预约、复检
  generalInfo.ifAppo = false
  generalInfo.bebhkId = null
  generalInfo.ifRhk = false
  generalInfo.rhkIdList = null
  generalInfo.ifDelayBhk = false
  generalInfo.delayId = null
  generalInfo.rid = null
  if (differenceType === 1 && !flag) {
    generalInfo.ifAppo = true
    generalInfo.bebhkId = bhk.rid
    generalInfo.appoPeDate = bhk.appoPeDate
    generalInfo.tmpempMode = bhk.tmpempMode
  } else if (differenceType === 2 && !flag) {
    generalInfo.ifRhk = true
    generalInfo.rhkIdList = bhk.rhkIdList
  } else if (differenceType === 3 && !flag) {
    generalInfo.ifDelayBhk = true
    generalInfo.delayId = bhk.rid
  } else if (differenceType === 4 || flag) {
    // 体检信息rid
    generalInfo.rid = bhk.rid
    generalInfo.peMode = bhk.peMode
  }
  return generalInfo
}

// 业务信息
const getBusinessInfo = bhk => {
  const businessInfo = {
    perCrpt: bhk.perCrpt,
    workCrpt: bhk.workCrpt,
    certType: bhk.certType,
    peCode: bhk.peCode,
    degreeEdu: bhk.degreeEdu,
    moniType: bhk.moniType,
    position: bhk.position,
    photo: bhk.photo
  }
  return businessInfo
}

// 根据岗位信息判断是否转岗
const workTransfer = (that, workInfoList, refsName) => {
  let flag = false
  for (let i = 0, len = workInfoList.length - 1; i < len; i++) {
    if (workInfoList[i].workState && workInfoList[i + 1].workState && workInfoList[i].workState !== workInfoList[i + 1].workState) {
      flag = true
      break
    }
  }
  // 设置vuex中的转岗信息
  that.$store.commit(`${refsName}`, flag)
  return flag
}

// 获取在岗状态
const workState = (that, workInfoList, ifTransfer, refName) => {
  if (!ifTransfer) {
    for (let i = 0, len = workInfoList.length; i < len; i++) {
      if (workInfoList[i].workState) {
        // 设置vuex中在岗状态(非转岗)
        that.$store.commit(`${refName}`, { workState: workInfoList[i].workState })
        break
      }
    }
  }
}

// 处理回显数据中的危害因素 badrsnList bebadrsnList
const echoWorkInfoList = (workInfoList, bhkschList) => {
  const badrsnListNew = []
  if (bhkschList) {
    bhkschList.map(item => {
      if (item.basicBhksch && item.basicBhksch.bhkschbadrsnList) {
        item.basicBhksch.bhkschbadrsnList.map(e => {
          e.bhkschRid = item.basicBhksch.rid
          badrsnListNew.push(e)
        })
      }
    })
  }
  const works = workInfoList.map(item => {
    if (item.badrsnList && item.badrsnList.length) {
      item.badrsnList = item.badrsnList.map(e => {
        const badrsnCode = e.hazards || e.badrsnCode
        const obj = badrsnListNew.find(e1 => e1.badrsnCode === badrsnCode)
        const bhkschRid = obj && obj.bhkschId
        return {
          bhkschRid: bhkschRid,
          ifCancel: e.ifCancel === false ? false : true,
          badrsnCode: e.hazards || e.badrsnCode,
          badrsnName: e.badrsnName,
          upBadrsnCode: item.peType === CodeEnum.PE_RADIATION.key ? CodeEnum.HAZARD_RADIATION.key : null
        }
      })
    } else if (badrsnListNew && badrsnListNew.length) {
      // 微信扫码登记
      item.badrsnList = badrsnListNew.map(e => {
        return {
          bhkschRid: e.bhkschRid,
          ifCancel: e.ifCancel === false ? false : true,
          badrsnCode: e.hazards || e.badrsnCode,
          badrsnName: e.badrsnName,
          upBadrsnCode: e.upBadrsnCode
        }
      })
      // 接触危害因素赋值
      if (item.peType === CodeEnum.PE_PROFESSIONAL.key) {
        item.expoHazards = (item.badrsnList && item.badrsnList.map(e => e.badrsnName).join('、')) || ''
      } else if (item.peType === CodeEnum.PE_RADIATION.key) {
        item.expoRaHazards = (item.badrsnList && item.badrsnList.map(e => e.badrsnName).join('、')) || ''
      }
    }
    // 照射种类
    if (item.prfraysrtList && item.prfraysrtList.length) {
      item.prfraysrtList = item.prfraysrtList.map(e => {
        return {
          codeNo: e.prfraysrt
        }
      })
    }
    return item
  })
  return works
}

// 项目组合数据回显处理
const handlerBhkListItem = (item, settStats, ifRhkList) => {
  // 复检 体检类型复检是否收费
  if (ifRhkList && ifRhkList.length) {
    item.workInfoList.map(e => {
      if (ifRhkList.indexOf(e.peType) !== -1) {
        e.ifRhkFree = true
      }
    })
  }
  const item1 = item.basicBhkitmcombi || {}
  // 项目组合中的收费项目处理(复检 freeCnum)
  if (item1.basicChgitmList) {
    item1.basicChgitmList.map(e => {
      e.bhkitmcombiId = item1.rid
      e.agreeAmount = e.progAgreeAmount
      e.originalPrice = e.benchPrice
      // e.amoutReceivable = e.amoutReceivable
      e.freeCnum = ifRhkCharge(item.workInfoList, ifRhkList) ? e.cnum || 1 : 0
      return e
    })
  }

  const obj = {
    rid: item1.rid,
    pyxName: item1.pyxName,
    workInfoList: item.workInfoList,
    chgitmList: item1.basicChgitmList || [],
    settMethod: item.settMethod || 2,
    bhkitmcombiName: item1.bhkitmcombiName,
    bhkitmcombiCode: item1.bhkitmcombiCode,
    num: item1.num,
    sex: item1.sex,
    originalPrice: item.originalPrice,
    agreeAmount: item.agreeAmount,
    ifEnable: item1.ifEnable,
    ifIncludeNotEnableChgitm: item.ifIncludeNotEnableChgitm,
    ifSett: (item.basicBhkitmcombi && item.basicBhkitmcombi?.basicChgitmList && item.basicBhkitmcombi?.basicChgitmList.length === 0) || (item1.basicChgitmList && item1.basicChgitmList.length === 0) ? false : item.ifSett, // && ~~settStats !== 2
    ifChgdhx: item.ifChgdhx,
    ifExve: item.ifExve,
    ifCollection: item.ifCollection,
    ifMust: item.ifMust,
    ifImportant: item.ifImportant,
    ifReplace: item.ifReplace || false,
    ifAfter: item.ifAfter,
    ifEqu: item.ifEqu || false,
    upBhkitmcombiCode: item1.upBhkitmcombiCode
  }
  return obj
}

// 判断当前项目组合中是否有体检类型复检是否收费的
const ifRhkCharge = (workInfoList, ifRhkList) => {
  let flag = false
  for (let i = 0, len = workInfoList.length; i < len; i++) {
    if ((ifRhkList && ifRhkList.indexOf(workInfoList[i].peType) !== -1) || workInfoList[i].ifRhkFree) {
      flag = true
      break
    }
  }
  return flag
}

// 判断套餐项目组合是否有被替换的等价项目组合
const ifBeEquivalentList = (that, bhkcombiList, bhkschCombList) => {
  let flag = false
  if (!bhkschCombList.length) return flag
  // vuex中获取等价项目组合
  const equBhkitmcombiList = that.$store.state.equBhkitmcombiList
  // 所有项目组合中去除被替换的项目组合
  const newBhkcombiList = bhkcombiList.filter(e => !e.ifReplace)
  // 判断套餐中是否有被替换的项目组合后
  for (let k = 0, len = bhkschCombList.length; k < len; k++) {
    // 判断是否是等价项目组合
    const index = equBhkitmcombiList.findIndex(e => e.bhkitmcombiId === bhkschCombList[k].rid)
    if (index !== -1) {
      const index1 = newBhkcombiList.findIndex(e => e.rid === bhkschCombList[k].rid)
      if (index1 === -1) {
        flag = true
        break
      }
    }
  }
  return flag
}

const uniqueS = arr => {
  const temp = []
  for (let i = 0, len = arr.length; i < len; i++) {
    // 根据项目组合编码bhkitmcombiCode去重
    const index = temp.findIndex(item => item.bhkitmcombiCode === arr[i].bhkitmcombiCode)
    if (index === -1) {
      // JSON.parse(JSON.stringify(arr[i]))
      temp.push(JSON.parse(JSON.stringify(arr[i])))
      continue
    } else {
      // 项目组合去重，岗位信息合并(岗位信息要去重)
      temp[index].workInfoList = uniqueWork([...arr[i].workInfoList, ...temp[index].workInfoList])
      // 其他状态合并（体检流程已录入、前置完成、必检、重点）
      temp[index].ifExve = arr[i].ifExve ? arr[i].ifExve : temp[index].ifExve
      temp[index].ifCollection = arr[i].ifCollection ? arr[i].ifCollection : temp[index].ifCollection
      temp[index].ifMust = arr[i].ifMust ? arr[i].ifMust : temp[index].ifMust
      temp[index].ifImportant = arr[i].ifImportant ? arr[i].ifImportant : temp[index].ifImportant
      // 如果重复项目组合已收费、或已合成通知单，则保留其价格，其他状态合并
      if (arr[i].ifSett || arr[i].ifChgdhx) {
        temp[index].ifAfter = arr[i].ifAfter
        temp[index].settMethod = arr[i].settMethod
        temp[index].ifSett = arr[i].ifSett
        temp[index].ifChgdhx = arr[i].ifChgdhx
        temp[index].agreeAmount = Number(arr[i].agreeAmount || 0)
        temp[index].originalPrice = Number(arr[i].originalPrice || 0)
      } else {
        // 如果重复项目组合未收费且未合成通知单，价格同等的保留套餐中的项目组合（后加的标记去除、是否重点、是否必检保留，体检类型合并）
        if (Number(arr[i].agreeAmount || 0) === Number(temp[index].agreeAmount || 0)) {
          temp[index].settMethod = ~~arr[i].settMethod === CodeEnum.PAY_PACKAGE.key ? arr[i].settMethod : temp[index].settMethod
        }
        // 如果重复项目组合未收费且未合成通知单，则保留其中价格最低的，其他状态保留
        if (Number(arr[i].agreeAmount || 0) < Number(temp[index].agreeAmount || 0)) {
          temp[index].settMethod = arr[i].settMethod
          temp[index].ifAfter = arr[i].ifAfter ? temp[index].ifAfter : arr[i].ifAfter
          temp[index].agreeAmount = Number(arr[i].agreeAmount || 0)
          temp[index].originalPrice = Number(arr[i].originalPrice || 0)
        }
      }
    }
  }
  return temp
}

// 根据所有套餐中的项目组合和所有选中的项目组合列表对比获取被等价项目组合替换的项目组合
const comparBeEquivalentBhkList = (that, afterBhkcombiList, bhkComList, equList) => {
  // 套餐中的项目组合合并 uniqueS(bhkComList)
  const bhkschList = uniqueS(bhkComList)
  // vuex中获取等价项目组合
  const equBhkitmcombiList = that.$store.state.equBhkitmcombiList
  for (let i = 0, len = bhkschList.length; i < len; i++) {
    const obj = equBhkitmcombiList.find(e => e.bhkitmcombiId === bhkschList[i].rid)
    if (obj) {
      const arr = equBhkitmcombiList.filter(e => e.equGroup === obj.equGroup)
      // 找出优先级高的项目组合
      const arr1 = arr.filter(e => e.equLevel > obj.equLevel)
      if (!arr1.length) return
      // 套餐中替换的等价项目组合
      equList.map(item => {
        const ob = arr1.find(e => e.bhkitmcombiId === item.rid)
        if (ob) {
          item.ifMust = bhkschList[i].ifMust ? bhkschList[i].ifMust : item.ifMust
          item.ifImportant = bhkschList[i].ifImportant ? bhkschList[i].ifImportant : item.ifImportant
          item.ifEqu = true
        }
        return item
      })
      // 编辑的项目组合中替换的等价项目组合
      afterBhkcombiList.map(item => {
        const ob = arr1.find(e => e.bhkitmcombiId === item.rid)
        if (ob) {
          item.ifMust = bhkschList[i].ifMust
          item.ifImportant = bhkschList[i].ifImportant
          item.ifEqu = true
        }
        return item
      })
    }
  }
}

// 编辑收费项目ifAfter:true
const editBhkchgList = (that, bhkchgList, newBhkcombiList, refName, ifChgdrt) => {
  const newChaList = staticChargeFreeCnum(newBhkcombiList)
  const afterBhkchgList = [],
    nonMiffeBhkchgList = []
  if (bhkchgList.length) {
    bhkchgList.map(item => {
      if (item.ifAfter) {
        item.rid = item.chgitmId
        item.agreeAmount = item.progAgreeAmount || item.amouMoney
        item.averageAgreeAmount = new BigNumber(item.agreeAmount).div(new BigNumber(item.cnum || 1)).toFormat(2)
        item.amoutReceivable = ifChgdrt ? item.amoutReceivable : item.amoutReceivable || item.agreeAmount
        item.averageReceivable = new BigNumber(item.amoutReceivable).div(new BigNumber(item.cnum || 1)).toFormat(2)
        item.reduAmount = item.reduAmount || 0
        item.averageReduAmount = new BigNumber(item.reduAmount).div(new BigNumber(item.cnum || 1)).toFormat(2)
        afterBhkchgList.push(item)
      }
      if (!item.ifMefee) {
        const obj1 = newChaList.find(e => e.rid === item.chgitmId)
        const obj = {
          rid: item.chgitmId,
          cnum: item.cnum,
          freeCnum: obj1?.freeCnum || 0,
          ifEnable: item.ifEnable,
          ifSett: item.ifSett,
          ifChgdhx: item.ifChgdhx,
          agreeAmount: item.settMethod === CodeEnum.PAY_PACKAGE.key ? item.progAgreeAmount : item.progAgreeAmount || item.amouMoney,
          averageAgreeAmount: item.settMethod === CodeEnum.PAY_PACKAGE.key ? calculateTieValue(item.progAgreeAmount, item.cnum || 1, obj1) : calculateTieValue(ifStringEmpty(item.progAgreeAmount) ? item.amouMoney : item.progAgreeAmount, item.cnum || 1, obj1),
          amoutReceivable: ifChgdrt ? item.amoutReceivable : item.amoutReceivable || item.agreeAmount,
          averageReceivable: item.settMethod === CodeEnum.PAY_PACKAGE.key || ifChgdrt ? calculateTieValue(item.amoutReceivable, item.cnum || 1, obj1) : calculateTieValue(ifStringEmpty(item.amoutReceivable) ? (ifStringEmpty(item.progAgreeAmount) ? item.amouMoney : item.progAgreeAmount) : item.amoutReceivable, item.cnum || 1, obj1),
          benchPrice: item.benchPrice,
          progAgreeAmount: item.progAgreeAmount,
          progAgreeDiscnt: item.progAgreeDiscnt,
          reduAmount: item.reduAmount || 0,
          averageReduAmount: calculateTieValue(item.reduAmount || 0, item.cnum || 1, obj1),
          reduDiscnt: item.reduDiscnt || 1
        }
        nonMiffeBhkchgList.push(obj)
      }
    })
  }
  // 设置vuex中后加的、非体检费的收费项目
  that.$store.commit(`${refName}`, { afterList: afterBhkchgList, nonMiffeList: nonMiffeBhkchgList, originalMiffeList: nonMiffeBhkchgList })
}

// 判断危害因素项目组合被替换的等价项目组合
const compareBeEquivalentHazardList = (that, hazardsList, afterBhkcombiList) => {
  let flag = false
  // 没有危害因素相关的项目组合
  if (!hazardsList.length) return flag
  // vuex中获取等价项目组合
  const equBhkitmcombiList = that.$store.state.equBhkitmcombiList
  // 判断后加的项目组合中是否有等价项目组合
  const flag1 = ifCompareAfterCombList(equBhkitmcombiList, afterBhkcombiList)
  // 判断危害因素项目组合中是否有等价项目组合
  const flag2 = ifCompareHazardsCombList(equBhkitmcombiList, hazardsList)
  // 后加的项目组合和危害因素项目组合中没有等价项目组合
  flag = !flag2 && !flag1 ? false : true
  return flag
}

// 根据在岗状态+危害因素获取项目组合（新增）
const accordingApiHazardsList = (that, hazardBadList, settMethod, ifMust = false) => {
  return Promise.all(
    hazardBadList.map(item => {
      return new Promise((resolve, reject) => {
        const badrsnCodes = item.badrsnList.map(item => item.badrsnCode)
        const params = {
          badrsnCodeList: badrsnCodes,
          wrksta: item.workState
        }
        that.$msSystem.postJson(
          that.api + '/npe/getbhkitmcombiByBadrsnCode-0',
          params,
          false,
          true,
          data => {
            if (data.type === '00') {
              const basicBhkitmcombiList = ifMust ? data.basicBhkitmcombiList.filter(e => e.ifMust) : data.basicBhkitmcombiList
              resolve(handlerHazardsApi(basicBhkitmcombiList || [], item, settMethod))
            } else {
              reject(data)
            }
          },
          that.error
        )
      })
    })
  )
}

// 根据在岗状态+危害因素获取项目组合
const accordingHazardsList = (that, hazardsList, hazardBadList, afterBhkcombiList, refName, refNameRequest, sex, hazardsBhkSchList = []) => {
  Promise.all(
    hazardBadList.map(item => {
      return new Promise((resolve, reject) => {
        const badrsnCodes = item.badrsnList.map(item => item.badrsnCode)
        // 在岗状态+危害因素
        if (!badrsnCodes.length || !item.workState) resolve([])
        that.$msSystem.postJson(
          that.api + '/npe/getbhkitmcombiByBadrsnCode-0',
          { badrsnCodeList: badrsnCodes, wrksta: item.workState },
          false,
          true,
          data => {
            if (data.type === '00') {
              resolve(filterSexBhkitmList(data.basicBhkitmcombiList) || [], sex)
            } else {
              reject()
            }
          },
          that.error
        )
      })
    })
  ).then(res => {
    res.map(val => {
      hazardsBhkSchList.push(...val)
    })
    // 获取等价项目组合
    const equBhkitmcombiList = that.$store.state.equBhkitmcombiList
    handlerEquBhkitmHazardsList(that, hazardsList, equBhkitmcombiList, hazardsBhkSchList, afterBhkcombiList, refName, refNameRequest, sex)
  })
}

/**
 * ifSett 是否收费
 * ifChgdhx 是否合成通知单
 * ifExve 是否单科录入
 * ifCollection 是否前置完成 任一项目组合所属体检流程已录入、任一替换项目组合所属体检流程已录入（是否前置）完成
 */
const registerInfoEdit = (that, duplicateList, replaceList, refName) => {
  let registerIfSett = false,
    registerIfChgdhx = false,
    registerIfExve = false,
    registerIfCollection = false
  // 获取项目组合（替换除外）
  const exceptDuplicateList = duplicateList.filter(item => !item.ifReplace)
  // 任一替换的项目组合
  if (replaceList.length) {
    for (let i = 0, len = replaceList.length; i < len; i++) {
      if (registerIfExve && registerIfCollection) {
        break
      }
      // 是否单科录入
      if (replaceList[i].ifExve) {
        registerIfExve = true
      }
      // 是否前置完成
      if (replaceList[i].ifCollection) {
        registerIfCollection = true
      }
    }
  }
  // 任一项目组合
  if (duplicateList.length) {
    for (let i = 0, len = duplicateList.length; i < len; i++) {
      if (registerIfExve && registerIfCollection) {
        break
      }
      // 是否单科录入
      if (duplicateList[i].ifExve) {
        registerIfExve = true
      }
      // 是否前置完成
      if (duplicateList[i].ifCollection) {
        registerIfCollection = true
      }
    }
  }
  // 除替换的项目组合
  if (exceptDuplicateList.length) {
    for (let i = 0, len = exceptDuplicateList.length; i < len; i++) {
      if (registerIfSett && registerIfChgdhx && registerIfExve && registerIfCollection) {
        break
      }
      // 是否收费
      if (exceptDuplicateList[i].ifSett) {
        registerIfSett = true
      }
      // 是否合成通知单
      if (exceptDuplicateList[i].ifChgdhx) {
        registerIfChgdhx = true
      }
      // 是否单科录入
      if (exceptDuplicateList[i].ifExve) {
        registerIfExve = true
      }
      // 是否前置完成
      if (exceptDuplicateList[i].ifCollection) {
        registerIfCollection = true
      }
    }
  }

  // 设置vuex中收费、合成通知单、单科录入、前置完成
  that.$store.commit(`${refName}`, { registerIfSett, registerIfChgdhx, registerIfExve, registerIfCollection })
}

// 排序
const compare = val => {
  return (a, b) => {
    const value1 = a[val]
    const value2 = b[val]
    return value1 - value2
  }
}

// 恢复vuex中的套餐中的项目组合的是否被替换(等价项目组合)ifBeReplaced：false ifBeEqu:false
const restoreBhkschList = (that, bhkschList, vuexAfterList, refName) => {
  // 清除vuex中的替换的项目组合（撤销替换操作）
  that.$store.commit(`${refName}`, { replaceList: [] })
  if (!bhkschList.length) return
  const list = []
  for (let i = 0, len = bhkschList.length; i < len; i++) {
    const obj = Object.assign({}, bhkschList[i])
    obj.ifBeReplaced = false
    obj.ifBeEqu = false
    list.push(obj)
  }
  that.$store.commit(`${refName}`, { bhkschList: list || [] })
  // 清除vuex中套餐中替换的等价项目组合集合
  that.$store.commit(`${refName}`, { equList: [] })
  // 清除vuex中替换的项目组合
  removeEquList(that, vuexAfterList, refName)
}

// 清处vuex中的等价项目组合
const removeEquList = (that, vuexAfterList, refName) => {
  // 获取vuex中的变价的项目组合
  if (!vuexAfterList.length) return
  const arr = vuexAfterList.filter(e => !e.ifEqu)
  // 设置vuex中后加的项目组合
  that.$store.commit(`${refName}`, { afterList: arr })
}

// 获取体检类型
const peTypeList = (that, workInfoList, refName) => {
  const peTypeList = workInfoList.reduce((pre, cur) => {
    if (!pre.includes(cur.peType)) {
      return pre.concat(cur.peType)
    } else {
      return pre
    }
  }, [])
  // 设置vuex中的体检类型

  that.$store.commit(`${refName}`, peTypeList)
  return peTypeList
}

// 清除vuex中的后加的在岗状态不符合的项目组合-非转岗
const removeAfterWorkState = (that, workState, afterList, refName) => {
  if (!afterList.length) return
  const arr = []
  for (let i = 0, len = afterList.length; i < len; i++) {
    if (afterList[i].workInfoList && afterList[i].workInfoList.length) {
      afterList[i].workInfoList.map(item => {
        if (item.peType === CodeEnum.PE_PROFESSIONAL.key || item.peType === CodeEnum.PE_RADIATION.key) {
          if (item.workState && item.workState === workState) {
            arr.push(afterList[i])
          } else if (!item.workState || !workState || (item.workState && workState && item.workState !== workState)) {
            // 职业或放射无在岗状态，赋值
            item.workState = workState
            arr.push(afterList[i])
          }
        } else {
          arr.push(afterList[i])
        }
      })
    }
  }
  // 设置vuex中后加的项目组合
  that.$store.commit(`${refName}`, { afterList: arr })
}

// 清除vuex中的后加的项目组合不符合要求的在岗状态
const removeBhkWorkStateAfterList = (that, workInfoList, afterList, refName) => {
  if (!afterList.length) return
  const arr = []
  for (let i = 0, len = afterList.length; i < len; i++) {
    if (afterList[i].workInfoList && afterList[i].workInfoList.length) {
      const workInfoData = removeDiffWorkInfoList(afterList[i].workInfoList, workInfoList)
      afterList[i].workInfoList = workInfoData
    }
    arr.push(afterList[i])
  }
  // 设置vuex中后加的项目组合
  that.$store.commit(`${refName}`, { afterList: arr })
}

// vuex中的套餐有无职业、放射套餐 （混合套餐）
const ifPeBhkSchList = registerBhkschList => {
  let flag = false
  if (!registerBhkschList.length) return flag
  for (let i = 0, len = registerBhkschList.length; i < len; i++) {
    if (registerBhkschList[i].peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) || registerBhkschList[i].peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
      flag = true
      break
    }
  }
  return flag
}

// 判断套餐中有无从业套餐(无)
const ifEmpBhkSchList = (registerBhkschList, registerOldBhkschList) => {
  let flag = true
  // 套餐中有无从业套餐
  const oldRes = registerOldBhkschList.find(e => e.peType === CodeEnum.PE_EMPLOYED.key)
  const newRes = registerBhkschList.find(e => e.peType === CodeEnum.PE_EMPLOYED.key)
  // 旧套餐中有从业、新套餐中无从业
  if (oldRes && !newRes) {
    flag = false
  }
  return flag
}

// 清除业务信息中的发证类别
const clearCertType = (that, refName) => {
  // 父组件调用，根据套餐选择回显发证类别
  that.msForm.businessInfo.certType.value = ''
  that.$nextTick(() => {
    that.$refs[`${refName}`] && that.$refs[`${refName}`].setEchoCodeNo('')
  })
}

// 判断项目组合中的岗位信息中是否有职业、放射体检类型
const ifpeWorkInfo = workInfoList => {
  let flag = false
  if (!workInfoList.length) return flag
  for (let i = 0, len = workInfoList.length; i < len; i++) {
    if (workInfoList[i].peType === CodeEnum.PE_PROFESSIONAL.key || workInfoList[i].peType === CodeEnum.PE_RADIATION.key) {
      flag = true
      break
    }
  }
  return flag
}

// 清除vuex中对应套餐中的项目组合 套餐bhkschRid
const removeBhkschList = (that, arr, bhkschList, refName) => {
  // arr 要清除的套餐rid
  if (!arr.length) return
  const newBhkschList = removePeTypeBhkitmcombi(arr, bhkschList)
  that.$store.commit(`${refName}`, { bhkschList: newBhkschList || [] })
}

// 清除vuex中对应套餐中的收费项目 套餐bhkschRid
const removeBhkchgList = (that, arr, bhkchgList, refName) => {
  if (!arr.length) return
  const newBhkchgList = removePeTypeBhkitmcombi(arr, bhkchgList)
  that.$store.commit(`${refName}`, { bhkchgList: newBhkchgList })
}

// 清除vuex中对应套餐中的非体检收费项目 套餐bhkschRid
const removeBhkChgNonMiffeeList = (that, arr, nonBhkchgList, refName) => {
  if (!arr.length) return
  const newBhkchgList = removePeTypeBhkitmcombi(arr, nonBhkchgList)
  that.$store.commit(`${refName}`, { nonBhkchgList: newBhkchgList })
}

// 清除vuex中的替换的性别不符合的项目组合
const removeReplaceList = (that, sex, replaceList, refName, bhkschList) => {
  if (!replaceList.length) return
  const newReplaceList = removeSexBhkitmcombi(sex, replaceList)
  that.$store.commit(`${refName}`, { replaceList: newReplaceList })
  if (newReplaceList.length) return
  // 恢复vuex中的套餐中的项目组合的是否被替换ifBeReplaced：false
  if (!bhkschList || (bhkschList && !bhkschList.length)) return
  const list = []
  for (let i = 0, len = bhkschList.length; i < len; i++) {
    const obj = Object.assign({}, bhkschList[i])
    obj.ifBeReplaced = false
    obj.ifBeEqu = false
    list.push(obj)
  }
  that.$store.commit(`${refName}`, { bhkschList: list })
}

// 清除vuex中的后加的性别不符合的项目组合
const removeSexAfterList = (that, sex, afterList, refName) => {
  if (!afterList.length) return
  const newAfterList = removeSexBhkitmcombi(sex, afterList)
  that.$store.commit(`${refName}`, { afterList: newAfterList })
}

// 清除vuex中危害因素中的不合符性别的项目组合
const removeSexHazardsList = (that, sex, hazardsList, refName) => {
  if (!hazardsList.length) return
  const newHazardsList = removeSexBhkitmcombi(sex, hazardsList)
  that.$store.commit(`${refName}`, { hazardsList: newHazardsList })
}

// 根据套餐Bhkschrid清除对应的项目组合
const removePeTypeBhkitmcombi = (arr, bhkchgList) => {
  const list = []
  for (let i = 0, len = bhkchgList.length; i < len; i++) {
    if (!bhkchgList[i].bhkschRid || (bhkchgList[i].bhkschRid && arr.indexOf(bhkchgList[i].bhkschRid) === -1)) {
      list.push(bhkchgList[i])
    }
  }
  return list
}

// 清除Vuex中后加的收费项目
const clearVuexAfterChgList = (that, duplicateList, refName) => {
  // 清除vuex中的后加的收费项目
  if (!duplicateList || !duplicateList.length) that.$store.commit(`${refName}`, { afterList: [] })
}

// 判断数组中的元素全相同
const isAllEqual = array => {
  if (array.length > 0) array.every(value => value === array[0])
}

// 处理提交数据
const percent = (agreeAmount, amouMoney) => {
  let percentNum = new BigNumber(agreeAmount).div(amouMoney).toFormat(2)
  percentNum = percentNum === 'NaN' || percentNum === 'Infinity' ? 1 : percentNum
  return percentNum
}

// 套餐比较处理
const planHandler = data => {
  const arr = []
  if (!data.length) return arr
  for (let i = 0, len = data.length; i < len; i++) {
    const obj = {
      // agreeAmount: data[i].agreeAmount,
      // amoutReceivable: data[i].amoutReceivable,
      breakfast: data[i].breakfast,
      breakfastLevel: data[i].breakfastLevel,
      breakfastChgitmId: data[i].breakfastChgitmId,
      certType: data[i].certType,
      ifCrptProg: data[i].ifCrptProg,
      peType: data[i].peType,
      progName: data[i].progName,
      rid: data[i].rid,
      sex: data[i].sex,
      workState: data[i].workState
    }
    arr.push(obj)
  }
  return arr
}

// 判断套餐是否更新
const packageUpdateSame = (that, checkDataList, bhkschLists, bhkchgLists) => {
  checkDataList.map(item => {
    let flag = false
    const bhkCombList = bhkschLists.filter(e => e.bhkschRid === item.rid)
    const bhkChgList = bhkchgLists.filter(e => e.bhkschRid === item.rid)
    // 比较项目组合是否相同
    flag = bhkCombSame(that, bhkCombList, item.bhksch.basicBhkitmcombiList)
    if (flag) {
      item.needUpdate = flag
      return
    }
    // 比较收费项目是否相同
    flag = bhkChgSame(that, bhkChgList, item.bhksch.basicChgitmList)
    item.needUpdate = flag
  })
}

// 在岗状态组件过滤（职业、放射）
const filterWrkstaList = (that, PeTypeList, refName, type) => {
  // 职业：上岗前、在岗期间、离岗时、离岗后、应急检查
  // 放射：上岗前、在岗期间、离岗时、应急照射、事故照射
  let wrkstaExcludeList = []
  if (PeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && PeTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    wrkstaExcludeList = [CodeEnum.WORK_ACCIDENT.key, CodeEnum.WORK_EMERGENCY.key]
    // 清除放射因素类别
    if (type === 1) {
      that.msForm.businessInfo.expoRaHazards.value = ''
    }
  } else if (PeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && PeTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    wrkstaExcludeList = [CodeEnum.WORK_AFTER.key, CodeEnum.WORK_HEALTH.key]
    // 清除职业危害类别
    if (type === 1) {
      that.msForm.businessInfo.expoHazards.value = ''
    }
  } else if (PeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && PeTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    wrkstaExcludeList = [CodeEnum.WORK_AFTER.key, CodeEnum.WORK_ACCIDENT.key, CodeEnum.WORK_EMERGENCY.key, CodeEnum.WORK_HEALTH.key]
  }
  that.$nextTick(() => {
    that.$refs[refName] && that.$refs[refName].setExcludeWrkstaCodeList(wrkstaExcludeList)
  })
}

// 职业、放射危害因素组件过滤
const filterhazardList = (that, peTypeList, refName, refs) => {
  let fiterArr = []
  if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    fiterArr = [CodeEnum.HAZARD_RADIATION.key]
  } else if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    fiterArr = CodeEnum.HAZARD_PROFESSIONAL.key
  } else {
    fiterArr = []
  }
  that.$nextTick(() => {
    that.$refs[refName] && that.$refs[refName].setExcludeCodeList(fiterArr)
    if (!refs) return
    refs.map(name => {
      that.$refs[name] && that.$refs[name].setExcludeCodeList(fiterArr)
    })
  })
}

// 根据体检类型 职业+放射同时存在 需要过滤除（上岗前，在岗期间，离岗时）之外的套餐
const filterProBhkSchList = (currencySchList, crpSchList, dataList, peTypeLists, ifTransfer) => {
  const arr = [...currencySchList, ...crpSchList]
  dataList.length = 0
  // 体检类型
  const peTypeList = (peTypeLists && peTypeLists.split(',')) || []
  arr.map(item => {
    // 职业+放射
    if ((peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key.toString()) !== -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key.toString()) !== -1) || (ifTransfer && peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key.toString()) !== -1 && peTypeList.indexOf(CodeEnum.PE_RADIATION.key.toString()) === -1)) {
      if (item.workState && (item.workState === CodeEnum.WORK_BEFORE.key || item.workState === CodeEnum.WORK_DURING.key || item.workState === CodeEnum.WORK_LEAVE.key)) {
        dataList.push(item)
      } else if (item.peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) == -1 && item.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) == -1) {
        dataList.push(item)
      }
    } else {
      dataList.push(item)
    }
  })
  // dataList.sort(compare('peType'))
}

/**
 * 判断当前项目组合、收费项目是否有停用或包含停用的项目
 * @param {*} data
 * @param {*} type 1、收费项目（ifEnable） 2、项目组合（ifEnable、ifIncludeNotEnableChgitm）
 */
const ifEnableNot = (data, type) => {
  let flag = false
  if (!data.length) return flag
  for (let i = 0, len = data.length; i < len; i++) {
    // 收费项目
    if (type === 1 && !data[i].ifEnable && !data[i].ifSett && !data[i].ifChgdhx) {
      flag = true
      break
    }
    // 项目组合
    if (type === 2 && (!data[i].ifEnable || data[i].ifIncludeNotEnableChgitm === true) && !data[i].ifSett && !data[i].ifChgdhx && !data[i].ifCollection && !data[i].ifExve) {
      flag = true
      break
    }
  }
  return flag
}

// 提交判断是否有停用的项目组合、收费项目
const submitEnableNot = (bhkcombiList, bhkchgList) => {
  let flag = false
  // 项目组合
  for (let i = 0, len = bhkcombiList.length; i < len; i++) {
    if ((!bhkcombiList[i].ifEnable || bhkcombiList[i].ifIncludeNotEnableChgitm === true) && !bhkcombiList[i].ifSett && !bhkcombiList[i].ifChgdhx && !bhkcombiList[i].ifCollection && !bhkcombiList[i].ifExve) {
      flag = true
      break
    }
  }
  if (flag) return flag
  // 收费项目
  for (let i = 0, len = bhkchgList.length; i < len; i++) {
    if (!bhkchgList[i].ifEnable && !bhkchgList[i].ifSett && !bhkchgList[i].ifChgdhx) {
      flag = true
      break
    }
  }
  return flag
}

// 判断体检类型复检是否要收费 ifRhkFree
const ifRhkChargeList = (registerPeTypeCharge, workInfoList) => {
  const arr = []
  for (let i = 0, len = workInfoList.length; i < len; i++) {
    const obj = registerPeTypeCharge.find(e => e.peType === workInfoList[i].peType)
    if (obj && ~~obj.value === 0) {
      arr.push(obj.peType)
    }
  }
  return arr
}

// 过滤危害因素带出的项目组合已收费、合成通知单、采样、科室录入
const filterChargeHazards = hazardsList => {
  if (!hazardsList.length) return
  const chargeHazards = []
  hazardsList.map(e => {
    if (e.ifSett || e.ifChgdhx || e.ifExve || e.ifCollection) {
      chargeHazards.push(e)
    }
  })
  return chargeHazards
}

// 过滤危害因素禁止选择项
const filterBadrsnListDisabled = badrsnList => {
  if (!badrsnList.length) return []
  const arr = badrsnList.filter(e => e.ifCancel === false).map(e => e.badrsnCode)
  return arr
}

// 已收费的危害因素项目组合替换重新获取的危害因素项目组合
const replaceChargeHazardsList = (chargeHazards, hazardsBhkSchList) => {
  if (!chargeHazards.length) return hazardsBhkSchList
  const newHazardsList = [...hazardsBhkSchList]
  hazardsBhkSchList.map((item, index) => {
    // 项目编号一致、体检类型、在岗状态一致
    let obj = null
    for (let i = 0, length = chargeHazards.length; i < length; i++) {
      if (chargeHazards[i].bhkitmcombiCode === item.bhkitmcombiCode && ifUnionWorkInfoList(chargeHazards[i].workInfoList, item.workInfoList)) {
        obj = { ...chargeHazards[i] }
      }
      if (obj) break
    }
    if (obj) {
      newHazardsList[index] = obj
    }
  })
  return newHazardsList
}

// 根据早餐等级过滤早餐中的收费项目
const filterBreakChgitmList = (bhkchgLists, registerBhkschList) => {
  let breakList = []
  registerBhkschList.map(item => {
    if (item.breakfastChgitmId) {
      breakList.push(item.breakfastChgitmId)
    }
  })
  // 获取最高等级的早餐
  const breakfastLevel = breakfastLevelMax(registerBhkschList)
  const obj = registerBhkschList.find(e => e.breakfastLevel === breakfastLevel)
  if (obj) {
    breakList = breakList.filter(e => e !== obj.breakfastChgitmId)
  }
  const arr = []
  bhkchgLists.map(item => {
    const index = breakList.findIndex(e => e === item.rid)
    if (index === -1) {
      arr.push(item)
    }
  })
  return arr
}

// 套餐控制多选-非转岗
const accordingPlanNon = (that, row, peTypeList, checkedList, checkedPeTypeList) => {
  for (let i = 0; i < checkedList.length; i++) {
    if (row.peTypeList.every(value => peTypeList.includes(value).toString())) {
      if (row.peTypeList.some(value => checkedList[i].peTypeList.includes(value))) {
        that.$set(row, 'checked', true)
        // 从业、招工、公卫 (不支持多选套餐；)
        if ((row.peTypeList.indexOf(CodeEnum.PE_EMPLOYED.key) != -1 || row.peTypeList.indexOf(CodeEnum.PE_HIRE.key) != -1 || row.peTypeList.indexOf(CodeEnum.PE_PUBLIC.key) != -1) && (checkedList[i].peTypeList.indexOf(CodeEnum.PE_EMPLOYED.key) != -1 || checkedList[i].peTypeList.indexOf(CodeEnum.PE_HIRE.key) != -1 || checkedList[i].peTypeList.indexOf(CodeEnum.PE_PUBLIC.key) != -1)) that.$set(checkedList[i], 'checked', false)
        // 职业+放射
        if (row.peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) != -1 || row.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) != -1) accordingWorkState(that, row, checkedList)
      } else if (!row.peTypeList.every(value => checkedPeTypeList.includes(value))) {
        that.$set(row, 'checked', true)
        // 职业+放射
        if (row.peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) != -1 || row.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) != -1) accordingWorkState(that, row, checkedList)
      }
    }
  }
}

// 套餐控制多选-转岗
const accordingPlan = (that, row, peTypeList, checkedList, checkedPeTypeList) => {
  for (let i = 0; i < checkedList.length; i++) {
    if (row.peTypeList.every(value => peTypeList.includes(value).toString())) {
      if (row.peTypeList.some(value => checkedList[i].peTypeList.includes(value))) {
        that.$set(row, 'checked', true)
        // 从业、招工、公卫 (不支持多选套餐；)
        if ((row.peTypeList.indexOf(CodeEnum.PE_EMPLOYED.key) != -1 || row.peTypeList.indexOf(CodeEnum.PE_HIRE.key) != -1 || row.peTypeList.indexOf(CodeEnum.PE_PUBLIC.key) != -1) && (checkedList[i].peTypeList.indexOf(CodeEnum.PE_EMPLOYED.key) != -1 || checkedList[i].peTypeList.indexOf(CodeEnum.PE_HIRE.key) != -1 || checkedList[i].peTypeList.indexOf(CodeEnum.PE_PUBLIC.key) != -1)) that.$set(checkedList[i], 'checked', false)
        // 放射（同一个在岗状态可以多选、不同在岗状态互斥）
        if (row.peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) != -1 || row.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) != -1) accordingTransferWorkState(that, row, checkedList)
      } else if (!row.peTypeList.every(value => checkedPeTypeList.includes(value))) {
        // 福利+放射+职业
        that.$set(row, 'checked', true)
      }
    }
  }
}

// 处理非转岗套餐匹配-职业、放射在岗状态不一致时 优先保留职业
const priorityBhkSch = (peType, bhkschList, ifTransfer) => {
  if (!bhkschList) return null
  const arr = []
  const workStateList = [CodeEnum.WORK_BEFORE.key, CodeEnum.WORK_DURING.key, CodeEnum.WORK_LEAVE.key]
  const bhkSchFilterList = bhkschList.filter(e => !e.peTypeList.includes(CodeEnum.PE_RADIATION.key) && !e.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key))
  const bhkSchFilterListPE = bhkschList.filter(e => e.peTypeList.includes(CodeEnum.PE_RADIATION.key) || e.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key))
  if (bhkSchFilterList.length) {
    arr.push(...bhkSchFilterList)
  }
  // 无职业+放射
  if (!bhkSchFilterListPE.length) return arr
  // 同时存在职业|放射 通过在岗状态过滤套餐
  if (peType.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && peType.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    // 优先判断是否有在岗状态不在职业和放射中共同拥有的
    const filterWorkStates = bhkSchFilterListPE.filter(e => workStateList.includes(e.workState))
    // 找出同一种在岗状态最多的套餐（非转岗）
    if (!ifTransfer) {
      const filterWorkStateArr = getMoreWorkState(filterWorkStates)
      arr.push(...filterWorkStateArr)
    } else {
      // 转岗
      const filterWorkStateArr = getMoreRadWorkState(filterWorkStates)
      arr.push(...filterWorkStateArr)
    }
  } else {
    if (!ifTransfer) {
      // 找出同一种在岗状态最多的套餐（非转岗） 优先企业套餐
      const filterWorkStateArr = getMoreWorkState(bhkSchFilterListPE)
      // 职业 | 放射
      arr.push(...filterWorkStateArr)
    } else {
      // 转岗
      const filterWorkStates = bhkSchFilterListPE.filter(e => workStateList.includes(e.workState))
      arr.push(...filterWorkStates)
    }
  }
  return arr
}

// 把一个数组按照一定长度分割成若干数组
const group = (array, subGroupLength) => {
  let index = 0
  const newArray = []
  while (index < array.length) {
    newArray.push(array.slice(index, (index += subGroupLength)))
  }
  return newArray
}

// 批量导入错误数据排序
const handlerErrorCompare = batchVerList => {
  const errorList = batchVerList.filter(item => item.hasError)
  const qualifiedList = batchVerList.filter(item => !item.hasError)
  return [...errorList, ...qualifiedList]
}

// 列表数据渲染处理
const handlerTableList = batchVerList => {
  let errorList = []
  if (!batchVerList || !batchVerList.length) return []
  // 有问题数据
  errorList = batchVerList.filter(item => item.hasError)
  return errorList
}

// 切换性别时，判断是否有相关性别的信息要清除
const ifSexClearInfo = (newSex, registerBhkschList, duplicateList, bhkschList) => {
  let flag = false
  if (!newSex || (!registerBhkschList.length && !duplicateList.length)) return flag
  // 判断套餐中是否有要清除的信息
  for (let i = 0, len = registerBhkschList.length; i < len; i++) {
    if (registerBhkschList[i].sex && registerBhkschList[i].sex !== newSex) {
      flag = true
      break
    }
  }
  if (flag) return flag
  // 判断套餐中的项目组合是否要要清除的信息
  for (let i = 0, len = bhkschList.length; i < len; i++) {
    if (bhkschList[i].sex && bhkschList[i].sex !== newSex) {
      flag = true
      break
    }
  }
  if (flag) return flag
  // 判断项目组合中是否有要清除的信息
  for (let k = 0, len = duplicateList.length; k < len; k++) {
    if (duplicateList[k].sex && duplicateList[k].sex !== newSex) {
      flag = true
      break
    }
  }
  return flag
}

// 判断是否有对应的企业信息套餐要清除
const ifCompanyClearInfo = registerBhkschList => {
  let flag = false
  if (!registerBhkschList.length) return flag
  // 判断套餐中是否有要清除的信息
  for (let i = 0, len = registerBhkschList.length; i < len; i++) {
    if (registerBhkschList[i].ifCrptProg) {
      flag = true
      break
    }
  }
  return flag
}

// 判断业务字段在不同的体检类型选择中显示
const accordPeType = (peType, peTypeList) => {
  if (!peType || (peType && !peType.length)) return false
  let flag = false
  for (let i = 0, len = peType.length; i < len; i++) {
    const index = peTypeList.findIndex(item => ~~item === ~~peType[i])
    if (index !== -1) {
      flag = true
      break
    }
  }
  return flag
}
// 获取混合体检类型批量导入表头+字段
const mixImportHeaderFields = (peTypeTemplateAll, peType) => {
  const fieldsName = [],
    fields = []
  peTypeTemplateAll.map(e => {
    if (!e.accrod) {
      // 通用
      fieldsName.push(e.name)
      fields.push(e.key)
    } else {
      // 业务
      const res = peType.filter(item => e.accrod.includes(item))
      if (res && res.length) {
        fieldsName.push(e.name)
        fields.push(e.key)
      }
    }
  })
  return { fieldsName, fields }
}

// 判断一个字符串是否全为0
const ifStringEmpty = str => {
  let num = true
  if (!str) return num
  const arr = str.split('.')
  if (arr.every(value => value == 0)) {
    num = true
  } else {
    num = false
  }
  return num
}

// 计算平均值
const calculateTieValue = (progAgreeAmount, cnum, obj1) => {
  let calValue = 0
  if ((~~cnum || 1) - ((obj1 && ~~obj1.freeCnum) || 0) === 0) {
    calValue = new BigNumber(progAgreeAmount).div(~~cnum || 1).toFormat(2)
  } else {
    calValue = new BigNumber(progAgreeAmount).div((~~cnum || 1) - ((obj1 && ~~obj1.freeCnum) || 0)).toFormat(2)
  }
  return calValue
}

// 处理岗位信息
const hanlderWorkInfoList = workInfoList => {
  const arr = []
  if (!workInfoList.length) return arr
  workInfoList.map(item => {
    const obj = {}
    obj.peType = item.peType
    if (item.peType !== CodeEnum.PE_PUBLIC.key) {
      obj.orgName = item.orgName || null
      obj.workNum = item.workNum || null
    }
    if (item.peType === CodeEnum.PE_PROFESSIONAL.key || item.peType === CodeEnum.PE_RADIATION.key) {
      obj.workType = item.workType || null
      obj.workOther = item.workOther || null
      obj.workState = item.workState || null
    }
    if (item.peType === CodeEnum.PE_PROFESSIONAL.key) {
      obj.expoHazards = item.expoHazards || null
      obj.badrsnList = item.badrsnList || []
    }
    if (item.peType === CodeEnum.PE_RADIATION.key) {
      obj.expoRaHazards = item.expoRaHazards || null
      obj.badrsnList = item.badrsnList || []
      obj.prfraysrtList = item.prfraysrtList || []
    }
    arr.push(obj)
  })
  return arr
}
// 处理form表单信息
const handlerFormEmpty = form => {
  for (const i in form) {
    if (form[i] === '' || form[i] === undefined || form[i] === null) {
      form[i] = null
    }
  }
  return form
}
// 套餐中的项目组合比较处理
const planBhkCombHandler = data => {
  const arr = []
  if (!data.length) return arr
  for (let i = 0, len = data.length; i < len; i++) {
    const obj = {
      rid: data[i]?.basicBhkitmcombi?.rid || data[i].rid,
      pyxName: data[i].pyxName,
      num: data[i].num,
      bhkitmcombiName: data[i].bhkitmcombiName,
      bhkitmcombiCode: data[i].bhkitmcombiCode || data[i]?.basicBhkitmcombi?.bhkitmcombiCode,
      sex: data[i].sex,
      originalPrice: data[i].originalPrice,
      agreeAmount: data[i].agreeAmount,
      ifEnable: data[i].ifEnable,
      ifIncludeNotEnableChgitm: data[i].ifIncludeNotEnableChgitm,
      ifSett: data[i].ifSett,
      ifChgdhx: data[i].ifChgdhx,
      ifExve: data[i].ifExve,
      ifCollection: data[i].ifCollection,
      ifMust: data[i].ifMust,
      ifImportant: data[i].ifImportant
    }
    arr.push(obj)
  }
  return arr
}
// 套餐中的收费项目比较处理
const planBhkChgHandler = data => {
  const arr = []
  if (!data.length) return arr
  for (let i = 0, len = data.length; i < len; i++) {
    const obj = {
      agreeAmount: data[i].agreeAmount,
      amouMoney: data[i].amouMoney,
      chgCode: data[i].chgCode,
      chgitmName: data[i].chgitmName,
      cnum: data[i].cnum,
      ifDelete: data[i].ifDelete,
      ifDetail: data[i].ifDetail,
      ifEnable: data[i].ifEnable,
      ifMefee: data[i].ifMefee,
      num: data[i].num,
      pyxName: data[i].pyxName,
      rid: data[i].rid
    }
    arr.push(obj)
  }
  return arr
}

// 判断企业名称是否禁用
const perCrptDisabled = that => {
  let flag = false
  if (that.differenceType === 1 || that.differenceType === 2 || that.registerIfExve || that.registerIfCollection || that.registerIfSett || that.registerIfChgdhx) {
    flag = !that.ifRequiredPerCrpt || (that.ifRequiredPerCrpt && that.msForm.businessInfo.perCrpt.value) ? true : false
  }
  if (that.differenceType === 1 && !that.msForm.businessInfo.perCrpt.value) {
    flag = false
  }
  return flag
}

// 获取体检类型的选择
// 职业、放射、从业、招工、公卫、福利优先级最低
// 转岗（职业） 上岗前、在岗期间、离岗时
const getSelectTypeList = (peTypeList, workInfoList, ifTransfer) => {
  // 获取排序好的体检类型
  const peTypeArray = [CodeEnum.PE_PROFESSIONAL, CodeEnum.PE_RADIATION, CodeEnum.PE_EMPLOYED, CodeEnum.PE_HIRE, CodeEnum.PE_PUBLIC, CodeEnum.PE_WELFARE]
  // 获取选择的体检类型
  const newPeTypeList = peTypeArray.filter(parameter => {
    return peTypeList.indexOf(parameter.key) !== -1
  })
  const arr = []
  if (!workInfoList.length) {
    newPeTypeList.map((item, index) => {
      // 非转岗
      if (!ifTransfer) {
        arr.push({
          key: index,
          workInfo: `${item.key}-`,
          peType: item.key,
          workState: '',
          label: item.value
        })
      }
    })
  } else {
    // 获取排序好的岗位信息
    const sortWorkInfoList = []
    peTypeArray.map(item => {
      workInfoList.map(val => {
        if (~~item.key === ~~val.peType) {
          sortWorkInfoList.push(val)
        }
      })
    })
    sortWorkInfoList.map((item, index) => {
      arr.push({
        key: index,
        workInfo: `${item.peType}-${item.workState || ''}`,
        peType: item.peType,
        workState: item.workState,
        label: item.workState ? `${peTypeFormatter(item.peType)}（${workStateFormatter(item.workState)}）` : peTypeFormatter(item.peType)
      })
    })
  }
  return arr
}

// 处理岗位信息提交
const getSubmitWorkInfoList = (ifTransfer, item, workInfoList, prfraysrtList) => {
  const works = []
  // 非转岗
  if (!ifTransfer) {
    workInfoList.forEach(e => {
      const obj = {}
      obj.peType = e.peType
      if (e.peType !== CodeEnum.PE_PUBLIC.key) {
        obj.orgName = item.orgName || null
        obj.workNum = item.workNum || null
      }
      if (e.peType === CodeEnum.PE_PROFESSIONAL.key || e.peType === CodeEnum.PE_RADIATION.key) {
        obj.workType = item.workType || null
        obj.workOther = item.workOther || null
        obj.workState = e.workState || null
      }
      if (e.peType === CodeEnum.PE_PROFESSIONAL.key) {
        obj.expoHazards = e.expoHazards || null
        obj.badrsnList = e.badrsnList
      }
      if (e.peType === CodeEnum.PE_RADIATION.key) {
        obj.expoRaHazards = e.expoRaHazards || null
        obj.badrsnList = e.badrsnList
        obj.prfraysrtList = prfraysrtList || []
      }
      works.push(obj)
    })
  }
  // 转岗
  if (ifTransfer) {
    workInfoList.forEach(e => {
      const obj = {}
      obj.peType = e.peType
      if (e.peType !== CodeEnum.PE_PUBLIC.key && e.peType !== CodeEnum.PE_PROFESSIONAL.key && e.peType !== CodeEnum.PE_RADIATION.key) {
        obj.orgName = item.afterOrg || null
        obj.workNum = item.afterWorkNum || null
      }
      // 上岗前
      if (e.workState === CodeEnum.WORK_BEFORE.key && (e.peType === CodeEnum.PE_PROFESSIONAL.key || e.peType === CodeEnum.PE_RADIATION.key)) {
        obj.workType = item.afterWorkType || null
        obj.workOther = item.afterWorkOther || null
        obj.workState = e.workState || null
        if (e.peType === CodeEnum.PE_PROFESSIONAL.key) {
          obj.expoHazards = e.expoHazards || null
          obj.badrsnList = e.badrsnList
        }
      }
      // 离岗时
      if (e.workState === CodeEnum.WORK_LEAVE.key && (e.peType === CodeEnum.PE_PROFESSIONAL.key || e.peType === CodeEnum.PE_RADIATION.key)) {
        obj.workType = item.preWorkType || null
        obj.workOther = item.preWorkOther || null
        obj.workState = e.workState || null
        if (e.peType === CodeEnum.PE_PROFESSIONAL.key) {
          obj.expoHazards = e.expoHazards || null
          obj.badrsnList = e.badrsnList
        }
      }
      // 在岗期间
      if (e.workState === CodeEnum.WORK_DURING.key && (e.peType === CodeEnum.PE_PROFESSIONAL.key || e.peType === CodeEnum.PE_RADIATION.key)) {
        obj.workType = item.afterWorkType || null
        obj.workOther = item.afterWorkOther || null
        obj.workState = e.workState || null
        if (e.peType === CodeEnum.PE_PROFESSIONAL.key) {
          obj.expoHazards = e.expoHazards || null
          obj.badrsnList = e.badrsnList
        }
      }
      if (e.peType === CodeEnum.PE_RADIATION.key) {
        obj.expoRaHazards = e.expoRaHazards || null
        obj.badrsnList = e.badrsnList
        obj.prfraysrtList = prfraysrtList || []
      }
      works.push(obj)
    })
  }
  return works
}

// 处理套餐项目组合赋值岗位信息
const handlerBhkcombiWorkInfoList = bhkschList => {
  if (!bhkschList.length) return []
  const bhkcombiList = []
  bhkschList.forEach(item => {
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
        bhkcombiList.push(obj)
      })
    }
  })
  return bhkcombiList
}

// 项目组合对应体检类型的选择校验
const BhkitmcombiValidate = (that, workInfoList, basicBhkitmcombiList, peTypeList, ifTransfer) => {
  // 非转岗
  const temp = []
  // 转岗
  const tansferTemp = []
  for (let i = 0, len = basicBhkitmcombiList.length; i < len; i++) {
    if (basicBhkitmcombiList[i].workInfoList && !basicBhkitmcombiList[i].workInfoList.length) {
      that.flag = 2
      that.$msSystem.message(`${basicBhkitmcombiList[i].bhkitmcombiName}缺少体检类型`, 'error')
      continue
    }
    if (basicBhkitmcombiList[i].workInfoList && basicBhkitmcombiList[i].workInfoList.length) {
      basicBhkitmcombiList[i].workInfoList.map(item => {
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
  if (!ifTransfer) {
    noTransferInfo(that, temp, peTypeList)
  }
  // 转岗
  if (ifTransfer) {
    transferInfo(that, tansferTemp, peTypeList, workInfoList)
  }
}

// 职业、放射年龄提示
const ageLimitNoticeMessage = (that, peTypeList, age, fsAgeLimit, zyAgeLimit) => {
  let flag1 = true
  if (peTypeList.indexOf(CodeEnum.PE_EMPLOYED.key) !== -1 && Number(age) < 16) {
    that.$msSystem.message(`从业登记最低年龄限制16岁`, 'error')
    flag1 = false
    return flag1
  }
  if (peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1 && Number(age) < Number(fsAgeLimit)) {
    that.$msSystem.message(`放射卫生登记最低年龄限制${fsAgeLimit}岁`, 'error')
    flag1 = false
    return flag1
  }
  if (peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && (peTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1 || (peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1 && Number(fsAgeLimit) < Number(zyAgeLimit))) && Number(age) < Number(zyAgeLimit)) {
    that.$msSystem.message(`职业卫生登记最低年龄限制${zyAgeLimit}岁`, 'error')
    flag1 = false
    return flag1
  }
  // if ((peTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 || peTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) && Number(age) > 65) {
  // that.$msSystem.message(`当前劳动者年龄超过65周岁，请核实劳动者年龄是否准确`, 'error')
  // flag1 = false
  // return flag1
  // }
  return flag1
}

// 批量混合导入 接触危害因素赋值
export class setExposHazards {
  // 职业-接触危害因素赋值（危害因素）
  static setHazardsExpos(Hazards) {
    return Hazards.filter(e => e.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
      .map(item => item.badrsnName)
      .join('、')
  }

  // 放射-接触危害因素赋值（危害因素）
  static setHazardsExpoRas(Hazards) {
    return Hazards.filter(e => e.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
      .map(item => item.badrsnName)
      .join('、')
  }
  // 职业-接触危害因素赋值（岗位信息）
  static setWorkInfoExpos(workInfoList, Hazards) {
    let expoHazards = ''
    const res = workInfoList.find(e => e.peType === CodeEnum.PE_PROFESSIONAL.key)
    if (res) {
      expoHazards = res?.expoHazards || ''
    } else if (Hazards && Hazards.length) {
      expoHazards = Hazards.filter(e => e.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
        .map(item => item.badrsnName)
        .join('、')
    }
    return expoHazards
  }

  // 放射-接触危害因素赋值（岗位信息）
  static setWorkInfoExpoRas(workInfoList, Hazards) {
    let expoHazards = ''
    const res = workInfoList.find(e => e.peType === CodeEnum.PE_RADIATION.key)
    if (res) {
      expoHazards = res?.expoRaHazards || ''
    } else if (Hazards && Hazards.length) {
      expoHazards = Hazards.filter(e => e.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
        .map(item => item.badrsnName)
        .join('、')
    }
    return expoHazards
  }
  // 危害因素信息提交
  static handlerWorkInfoList(bhkschbadrsnList) {
    if (!bhkschbadrsnList || !bhkschbadrsnList.length) return []
    // 危害因素集合
    const badrsnList = []
    bhkschbadrsnList.map(item => {
      badrsnList.push({ hazards: item.badrsnCode })
    })
    return badrsnList
  }
}

// 混合导入-套餐处理
export class SetPackageProcess {
  // 获取体检套餐中等级最高的早餐
  static getLvBreakfast(bhkschList) {
    // 根据早餐等级 获取最大值
    const breakfastLevel = Math.max.apply(
      Math,
      bhkschList.map(item => {
        return item.breakfastLevel
      })
    )
    const obj = bhkschList.find(e => e.breakfastLevel === breakfastLevel)
    return obj?.breakfast || null
  }

  // 获取套餐中的所有项目组合
  static getPackageBhkCombList(bhkschList) {
    if (!bhkschList.length) return []
    const bhkCombList = []
    bhkschList.forEach(e => {
      const basicBhkitmcombiList = e.basicBhkitmcombiList && e.basicBhkitmcombiList.length ? e.basicBhkitmcombiList : e.bhksch?.basicBhkitmcombiList && e.bhksch?.basicBhkitmcombiList.length ? e.bhksch?.basicBhkitmcombiList : []
      if (basicBhkitmcombiList.length) {
        basicBhkitmcombiList.forEach(e1 => {
          const workInfoList = []
          e1.peTypeList.map(e1 => {
            workInfoList.push({ workState: e1 != CodeEnum.PE_PROFESSIONAL.key && e1 != CodeEnum.PE_RADIATION.key ? '' : e.workState || '', peType: e1 })
          })
          e1.bhkschRid = e.rid
          e1.workInfoList = workInfoList
          bhkCombList.push(e1)
        })
      }
    })
    return bhkCombList
  }

  // 获取套餐中所有的收费项目
  static getPackageBhkchgList(bhkschList) {
    if (!bhkschList.length) return []
    const bhkchgList = []
    bhkschList.forEach(e => {
      const basicChgitmList = e.basicChgitmList && e.basicChgitmList.length ? e.basicChgitmList : e.bhksch?.basicChgitmList && e.bhksch?.basicChgitmList.length ? e.bhksch?.basicChgitmList : []
      if (basicChgitmList.length) {
        basicChgitmList.forEach(e1 => {
          e1.bhkschRid = e.rid
          bhkchgList.push(e1)
        })
      }
    })
    return bhkchgList
  }

  // 处理套餐中项目组合被等价项目组合替换 套餐的总价计算
  static calculatePlan(total, diffArr, value) {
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

  // 套餐中的收费项目去重
  static unique(arr) {
    const temp = []
    for (let i = 0; i < arr.length; i++) {
      // 根据收费项目rid去重
      const index = temp.findIndex(item => item.rid === arr[i].rid)
      if (index === -1) {
        arr[i].amoutReceivable = Number(arr[i].amoutReceivable || arr[i].agreeAmount || 0)
        temp.push(JSON.parse(JSON.stringify(arr[i])))
        continue
      } else {
        // 体检费用去重
        temp[index].ifAfter = arr[i].ifAfter ? temp[index].ifAfter : arr[i].ifAfter
        if (arr[i].ifMefee) {
          temp[index].agreeAmount = Number(arr[i].agreeAmount || 0) > Number(temp[index].agreeAmount || 0) ? Number(temp[index].agreeAmount || 0) : Number(arr[i].agreeAmount || 0)
          // 应收价格
          temp[index].amoutReceivable = Number(arr[i].amoutReceivable || arr[i].agreeAmount || 0) > Number(temp[index].amoutReceivable || 0) ? Number(temp[index].amoutReceivable || temp[index].agreeAmount || 0) : Number(arr[i].amoutReceivable || arr[i].agreeAmount || 0)
        } else {
          // 非体检费的合并且去重：数量相加、金额相加
          // 收费方式
          temp[index].settMethod = Number(temp[index].averageReceivable) < Number(arr[i].averageReceivable) ? temp[index].settMethod : Number(temp[index].averageReceivable) === Number(arr[i].averageReceivable) && ~~temp[index].settMethod === CodeEnum.PAY_PACKAGE.key ? temp[index].settMethod : arr[i].settMethod
          temp[index].cnum = ~~temp[index].cnum + ~~arr[i].cnum
          temp[index].averageAgreeAmount = Number(temp[index].averageAgreeAmount) < Number(arr[i].averageAgreeAmount) ? temp[index].averageAgreeAmount || temp[index].agreeAmount : arr[i].averageAgreeAmount || arr[i].agreeAmount
          temp[index].agreeAmount = new BigNumber(temp[index].averageAgreeAmount || temp[index].agreeAmount).times(new BigNumber(temp[index].cnum)).toFormat(2)
          temp[index].averageReceivable = Number(temp[index].averageReceivable) < Number(arr[i].averageReceivable) ? temp[index].averageReceivable || temp[index].averageAgreeAmount || temp[index].agreeAmount : arr[i].averageReceivable || arr[i].averageAgreeAmount || arr[i].agreeAmount
          temp[index].amoutReceivable = new BigNumber(temp[index].averageReceivable).times(new BigNumber(temp[index].cnum)).toFormat(2)
          temp[index].averageReduAmount = Number(temp[index].averageReduAmount) < Number(arr[i].averageReduAmount) ? temp[index].averageReduAmount || temp[index].reduAmount || 0 : arr[i].averageReduAmount || arr[i].reduAmount || 0
          temp[index].reduAmount = new BigNumber(temp[index].averageReduAmount || temp[index].reduAmount || 0).times(new BigNumber(temp[index].cnum)).toFormat(2)
        }
      }
    }
    return temp
  }

  // 非转岗-根据套餐 获取岗位信息-提交
  static NoTransferWorkInfoList(bhkschList) {
    const workInfoArr = []
    const hazardsCode = [],
      peTypes = []
    let workState = ''
    // 非转岗
    bhkschList.forEach(e => {
      peTypes.push(...e.peTypeList)
      if (e.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) || e.peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
        workState = e.workState
        const initBadrsnList = e.bhksch?.bhkschbadrsnList || e.bhkschbadrsnList
        hazardsCode.push(...hazardsHandler(initBadrsnList))
      }
    })
    // 接触危害因素
    const badrsnListHandler = uniqueHazards(hazardsCode, 'badrsnCode')
    const expoHazards = badrsnListHandler
      .filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
      .map(item => item.badrsnName)
      .join('、')
    // 放射
    const expoRaHazards = badrsnListHandler
      .filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
      .map(item => item.badrsnName)
      .join('、')
    const peTypeList = Array.from(new Set(peTypes))
    peTypeList.forEach(e => {
      const workInfo = { peType: e }
      if (e === CodeEnum.PE_PROFESSIONAL.key) {
        workInfo.workState = workState
        workInfo.badrsnList = setExposHazards.handlerWorkInfoList(badrsnListHandler.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key))
        workInfo.expoHazards = expoHazards
      }
      if (e === CodeEnum.PE_RADIATION.key) {
        workInfo.workState = workState
        workInfo.badrsnList = setExposHazards.handlerWorkInfoList(badrsnListHandler.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key))
        workInfo.expoRaHazards = expoRaHazards
      }
      workInfoArr.push(workInfo)
    })
    return workInfoArr
  }

  // 转岗-根据套餐 获取岗位信息-提交
  static transferWorkInfoList(bhkschList) {
    let afterTransfer = [],
      preTransfer = []
    const peTypes = []
    bhkschList.map(item => {
      if (!item.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && !item.peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
        peTypes.push(...item.peTypeList)
      }
      // 职业-在岗期间套餐
      if (item.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && item.workState === CodeEnum.WORK_BEFORE.key) {
        // 职业-上岗前（转岗后）
        afterTransfer = [...afterTransfer, ...hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
      } else if (item.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && item.workState === CodeEnum.WORK_DURING.key) {
        // 职业-在岗期间（转岗前、转岗后）
        preTransfer = [...preTransfer, ...hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
        afterTransfer = [...afterTransfer, ...hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
      } else if (item.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && item.workState === CodeEnum.WORK_LEAVE.key) {
        // 职业-离岗时（转岗前）
        preTransfer = [...preTransfer, ...hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
      } else if (item.peTypeList.includes(CodeEnum.PE_RADIATION.key)) {
        if (item.workState === CodeEnum.WORK_BEFORE.key) {
          // 上岗前
          afterTransfer.push(...hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true))
        } else if (item.workState === CodeEnum.WORK_LEAVE.key) {
          // 离岗时
          preTransfer.push(...hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true))
        } else if (item.workState === CodeEnum.WORK_DURING.key) {
          // 在岗期间
          afterTransfer = [...afterTransfer, ...hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
          preTransfer = [...preTransfer, ...hazardsHandler(item?.bhksch?.bhkschbadrsnList || item.bhkschbadrsnList || [], true)]
        }
      }
    })
    const peTypeList = Array.from(new Set(peTypes))
    const newPreTransfer = uniqueHazards(preTransfer, 'badrsnCode')
    const newAfterTransfer = uniqueHazards(afterTransfer, 'badrsnCode')
    // 获取共同的危害因素
    const commonHazards = getCommonHazards(newPreTransfer, newAfterTransfer)
    const durWorInfo = {},
      preWorkInfo = {},
      afterWorkInfo = {},
      radWorkInfo = {}
    const preBadrsnCodes = getArrDifference(newPreTransfer, commonHazards)
    const preBadrsnList = preBadrsnCodes.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
    const preRadBadrsnList = preBadrsnCodes.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
    if (preBadrsnList.length) {
      afterWorkInfo.workState = CodeEnum.WORK_LEAVE.key
      afterWorkInfo.peType = CodeEnum.PE_PROFESSIONAL.key
      afterWorkInfo.badrsnList = setExposHazards.handlerWorkInfoList(preBadrsnList)
      afterWorkInfo.expoHazards = preBadrsnList.map(e => e.badrsnName).join('、')
    }
    if (preRadBadrsnList.length) {
      radWorkInfo.workState = CodeEnum.WORK_LEAVE.key
      radWorkInfo.peType = CodeEnum.PE_RADIATION.key
      radWorkInfo.badrsnList = setExposHazards.handlerWorkInfoList(preRadBadrsnList)
      radWorkInfo.expoRaHazards = preRadBadrsnList.map(e => e.badrsnName).join('、')
    }
    const afterBadrsnCodes = getArrDifference(newAfterTransfer, commonHazards)
    const afterBadrsnList = afterBadrsnCodes.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
    const afterRadBadrsnList = afterBadrsnCodes.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
    if (afterBadrsnList.length) {
      preWorkInfo.workState = CodeEnum.WORK_BEFORE.key
      preWorkInfo.peType = CodeEnum.PE_PROFESSIONAL.key
      preWorkInfo.badrsnList = setExposHazards.handlerWorkInfoList(afterBadrsnList)
      preWorkInfo.expoHazards = afterBadrsnList.map(e => e.badrsnName).join('、')
    }
    if (afterRadBadrsnList.length) {
      radWorkInfo.workState = CodeEnum.WORK_BEFORE.key
      radWorkInfo.peType = CodeEnum.PE_RADIATION.key
      radWorkInfo.badrsnList = setExposHazards.handlerWorkInfoList(afterRadBadrsnList)
      radWorkInfo.expoHazards = afterRadBadrsnList.map(e => e.badrsnName).join('、')
    }
    const commonBadrsnList = commonHazards.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
    const commonRadBadrsnList = commonHazards.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
    if (commonBadrsnList.length) {
      durWorInfo.workState = CodeEnum.WORK_DURING.key
      durWorInfo.peType = CodeEnum.PE_PROFESSIONAL.key
      durWorInfo.badrsnList = setExposHazards.handlerWorkInfoList(commonBadrsnList)
      durWorInfo.expoHazards = commonBadrsnList.map(e => e.badrsnName).join('、')
    }
    if (commonRadBadrsnList.length) {
      radWorkInfo.workState = CodeEnum.WORK_DURING.key
      radWorkInfo.peType = CodeEnum.PE_RADIATION.key
      radWorkInfo.badrsnList = setExposHazards.handlerWorkInfoList(commonRadBadrsnList)
      radWorkInfo.expoHazards = commonRadBadrsnList.map(e => e.badrsnName).join('、')
    }
    const workInfoArr = []
    peTypeList.map(e => {
      workInfoArr.push({ peType: e })
    })
    // 职业、放射岗位信息
    if (JSON.stringify(preWorkInfo) !== '{}') {
      workInfoArr.push(preWorkInfo)
    }
    if (JSON.stringify(afterWorkInfo) !== '{}') {
      workInfoArr.push(afterWorkInfo)
    }
    if (JSON.stringify(durWorInfo) !== '{}') {
      workInfoArr.push(durWorInfo)
    }
    if (JSON.stringify(radWorkInfo) !== '{}') {
      workInfoArr.push(radWorkInfo)
    }
    return workInfoArr
  }
}

// 获取共同的危害因素
const getCommonHazards = (preTransferList, afterTransfer) => {
  let commonArr = []
  if (!preTransferList.length || !afterTransfer.length) return commonArr
  commonArr = preTransferList.filter(item => afterTransfer.some(ele => ele.badrsnCode === item.badrsnCode))
  return commonArr
}

// 获取不同的危害因素
const getArrDifference = (arr1, arr2) => {
  const result = []
  for (let i = 0; i < arr1.length; i++) {
    let isExist = false
    for (let j = 0; j < arr2.length; j++) {
      if (arr1[i].badrsnCode === arr2[j].badrsnCode) {
        isExist = true
        break
      }
    }
    if (!isExist) {
      result.push(arr1[i])
    }
  }
  return result
}

// 删除对象属性
const delObject = (item, arr) => {
  arr.forEach(e => {
    delete item[e]
  })
}
/**
 * 判断选择的新增的项目组合是否重新生成条码号
 * @param bhkIdList 体检信息ID集合
 * @param bhkitmcombiList 项目组合集合
 */

const ifRegenerateBarCode = (that, bhkIdList, bhkitmcombiList) => {
  if (that.routerLoading) return
  return new Promise((resolve, reject) => {
    that.$store.commit('ROUTER_LOADING', true)
    const params = {
      bhkIdList: bhkIdList,
      bhkcombiList: bhkitmcombiList
    }
    that.$msSystem.postJson(`${that.api}/npe/queryBarcodeStatusByBhkIdList-1`, params, true, true, data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        resolve(data)
      } else {
        reject(data.mess)
      }
    })
  })
}

// 判断导入数据中是否有主动监测
const activeMonFlag = () => {}

// 判断当前企业是否是主动监测企业
const ifActiveCrpt = async (that, crptRid) => {
  let crptList = [],
    flag = false
  // 获取主动监测企业
  const value = await that.$msJsStore.getJsStore('CURRENCY_' + that.$msSm.md5(CodeEnum.ACTIVE_CRPT_LIST.KEY))
  if (value) {
    crptList = JSON.parse(value)
  }
  const index = crptList.findIndex(e => e.rid == crptRid)
  flag = index !== -1 ? true : false
  return flag
}
// 套餐弹框搜索过滤
const searchPlanFilterValue = (tabIndex, value, showDataList, dataList) => {
  // 清空 showDataList
  showDataList.splice(0, showDataList.length)
  // 先过滤符合条件的项
  const filteredItems = dataList.filter(item => {
    const matchesProgName = item.progName.includes(value)
    const matchesPyxName = item.pyxName && item.pyxName.toUpperCase().includes(value.toUpperCase())
    if (tabIndex === '1' && item.ifCrptProg) {
      // 企业套餐
      return matchesProgName || matchesPyxName
    } else if (tabIndex === '2' && !item.ifCrptProg) {
      // 通用套餐
      return matchesProgName || matchesPyxName
    }
    return false
  })

  // 对过滤后的结果进行排序
  filteredItems.sort((a, b) => {
    // 1. 完全匹配 progName 的优先级最高
    const aExactMatch = a.progName === value
    const bExactMatch = b.progName === value
    if (aExactMatch && !bExactMatch) return -1
    if (!aExactMatch && bExactMatch) return 1
    // 2. 左模糊匹配（progName 以搜索词开头）优先级次高
    const aStartsWith = a.progName.startsWith(value)
    const bStartsWith = b.progName.startsWith(value)
    if (aStartsWith && !bStartsWith) return -1
    if (!aStartsWith && bStartsWith) return 1
    // 3. 部分匹配 progName（包含但不以搜索词开头）优先级较低
    const aProgMatch = a.progName.includes(value)
    const bProgMatch = b.progName.includes(value)
    if (aProgMatch && !bProgMatch) return -1
    if (!aProgMatch && bProgMatch) return 1
    // 4. 匹配 pyxName 的优先级最低
    const aPyxMatch = a.pyxName && a.pyxName.toUpperCase().includes(value.toUpperCase())
    const bPyxMatch = b.pyxName && b.pyxName.toUpperCase().includes(value.toUpperCase())
    if (aPyxMatch && !bPyxMatch) return -1
    if (!aPyxMatch && bPyxMatch) return 1
    // 如果所有条件相同，保持原顺序
    return 0
  })

  // 将排序后的结果存入 showDataList
  filteredItems.forEach(item => showDataList.push(item))
}

// 判断套餐中非体检费收费项目数量与非体检费的收费项目数量是否一致
const ifChangeBhkChgList = (nonBhkchgList, bhkchgList) => {
  let flag = true
  if (!nonBhkchgList.length || !bhkchgList.length) return flag
  for (let i = 0, len = nonBhkchgList.length; i < len; i++) {
    if (nonBhkchgList[i].bhkschRid) {
      const res = bhkchgList.find(e1 => e1.bhkschRid === nonBhkchgList[i].bhkschRid)
      if (res && res.cnum < nonBhkchgList[i].cnum) {
        flag = false
        break
      }
    }
  }
  return flag
}

// 处理套餐收费项目中的非体检费的数量问题
const handlerChangeBhkChgList = (nonBhkchgList, bhkchgList) => {
  bhkchgList.map(e => {
    if (!e.ifMefee && e.bhkschRid) {
      const res = nonBhkchgList.find(e1 => e1.rid === e.rid)
      if (res && res.cnum != e.cnum) {
        e.cnum = res.cnum
      }
    }
  })
  return bhkchgList
}

// 重新处理列表数据
const handlerbBatchList = (that, batchVerList) => {
  const batchList = []
  if (!batchVerList.length) return batchList
  batchVerList.forEach(e => {
    const obj = {}
    e.verList.forEach(e1 => {
      obj[e1.key] = e1.value
    })
    obj.peTypes = that.msForm.peType.join(',')
    obj.ifTransfer = that.ifTransfer
    batchList.push(obj)
  })
  that.totalNum = batchList.length
  return group(batchList, 500)
}

// 找出两个数组中重复的对象
const intersection = (arr1, arr2) => {
  const set1 = new Set(arr1)
  const set2 = new Set(arr2)
  const intersectionSet = new Set([...set1].filter(item => set2.has(item)))
  return [...intersectionSet]
}

// 清除vuex中对应套餐中不符合性别的项目组合
const filterSexBhkSchList = (that, sex, bhkschList, bhkchgLists, nonMiffeList, refName, refChgName) => {
  if (!bhkschList.length || !sex) return
  const filterBhkschList = [],
    delBhkschList = [],
    addBhkschList = []
  bhkschList.forEach(e => {
    if (e.sex && e.sex !== sex && !e.ifBeEqu && !e.ifBeReplaced && !e.ifSchDel) {
      e.ifSchDel = true
      delBhkschList.push(e)
    }
    if (e.sex && e.sex === sex && !e.ifBeEqu && !e.ifBeReplaced && e.ifSchDel) {
      e.ifSchDel = false
      addBhkschList.push(e)
    }
    filterBhkschList.push(e)
  })
  // 设置vuex中的套餐项目组合
  that.$store.commit(refName, {
    bhkschList: filterBhkschList
  })
  if (!delBhkschList.length && !addBhkschList.length) return
  // 删除收费项目
  getDelBhkchgList(that, delBhkschList, bhkschList, bhkchgLists, nonMiffeList, refChgName)
  // 增加收费项目
  getAddBhkchgList(that, addBhkschList, bhkchgLists, nonMiffeList, refChgName)
}

//
const filterPlanSexBhkSchList = (sex, basicBhkitmcombiList, basicChgitmList) => {
  if (!basicBhkitmcombiList.length) return basicChgitmList
  const delBhkschList = filterBhkCombList(basicBhkitmcombiList, sex).filter(e => e.ifSchDel)
  if (!delBhkschList.length) return basicChgitmList
  const newChgList = [],
    deleteChgList = []
  delBhkschList.map(item => {
    // 删除被删除的项目组合中的收费项目（体检费+非体检费）
    const arr = delBhkSchChgList(item, basicBhkitmcombiList, basicChgitmList)
    deleteChgList.push(...arr)
  })
  if (!deleteChgList.length) return basicChgitmList
  basicChgitmList.map(item => {
    const res = deleteChgList.find(e => e.rid === item.rid)
    if (res && res.ifMefee) {
      item.ifSchDel = true
    }
    if (res && !res?.ifMefee && res?.cnum !== 0) {
      const num = item.cnum
      const averageAgreeAmount = new BigNumber(item.agreeAmount).div(num).toFormat(2)
      item.cnum = new BigNumber(item.cnum).minus(res.cnum).toFormat()
      item.agreeAmount = new BigNumber(averageAgreeAmount).times(new BigNumber(item.cnum || 1)).toFormat(2)
      item.ifSchDel = item.cnum == 0 ? true : false
    }
    newChgList.push(item)
  })
  return newChgList
}

// 套餐中的项目组合性别过滤
const filterBhkCombList = (handlerBhkcombList, sex) => {
  return handlerBhkcombList.map(e => {
    if (e.sex && sex && e.sex != sex && !e.ifBeReplaced) {
      e.ifSchDel = true
    }
    return e
  })
}

// 套餐中的收费项目
const filterBhkChgList = (filterBhkCombList, bhkChgitmList, sex) => {
  const delBhkschList = filterBhkCombList.filter(e => e.ifSchDel)
  if (!delBhkschList.length) return bhkChgitmList
  const newChgList = [],
    deleteChgList = []
  delBhkschList.map(item => {
    // 同一个套餐中的所有项目组合(去除当前被删除的项目组合)
    const combList = filterBhkCombList.filter(e => e.bhkschRid === item.bhkschRid).filter(e => e.bhkitmcombiCode !== item.bhkitmcombiCode)
    // 同一个套餐中的所有收费项目
    const chgList = bhkChgitmList.filter(e => e.bhkschRid === item.bhkschRid)
    // 删除被删除的项目组合中的收费项目（体检费+非体检费）
    const arr = delBhkSchChgList(item, combList, chgList)
    deleteChgList.push(...arr)
  })
  if (!deleteChgList.length) return bhkChgitmList
  bhkChgitmList.map(item => {
    const res = deleteChgList.find(e => e.bhkschRid === item.bhkschRid && e.rid === item.rid)
    if (res && res.ifMefee) {
      item.ifSchDel = true
    }
    if (res && !res?.ifMefee && res?.cnum !== 0) {
      item.cnum = new BigNumber(item.cnum).minus(res.cnum).toFormat()
      item.agreeAmount = new BigNumber(item.averageAgreeAmount).times(new BigNumber(item.cnum || 1)).toFormat(2)
      item.amoutReceivable = new BigNumber(item.averageReceivable).times(new BigNumber(item.cnum || 1)).toFormat(2)
      item.reduAmount = new BigNumber(item.averageReduAmount).times(new BigNumber(item.cnum || 1)).toFormat(2)
      item.ifSchDel = item.cnum == 0 ? true : false
    }
    newChgList.push(item)
  })
  return newChgList.filter(e => !e.ifSchDel)
}

// 获取批量导入套餐的价格（过滤删除的）
const getPackagePriceFilterSchDel = (basicChgitmList, bhkchgList) => {
  const filterChgList = []
  basicChgitmList.map(e => {
    const idx = bhkchgList.findIndex(e1 => e1.chgitmId === e.rid)
    if (idx !== -1) {
      if (!e.ifMefee && e.cnum > bhkchgList[idx].cnum) {
        e.cnum = bhkchgList[idx].cnum
      }
      filterChgList.push(e)
    }
  })
  let amoutRevieveTotal = 0
  // agreeAmountTotal = 0
  filterChgList.map(e => {
    // agreeAmountTotal = new BigNumber(agreeAmountTotal).plus(new BigNumber(e.agreeAmount || e.progAgreeAmount)).toFormat(2)
    amoutRevieveTotal = new BigNumber(amoutRevieveTotal).plus(new BigNumber(e.agreeAmount)).toFormat(2)
  })
  return { amoutRevieveTotal }
}

// 删除套餐中的项目组合（收费项目不变）
const delPackageNoBhkids = (that, bhkschList, originalList, vuexBhkitName) => {
  if (!bhkschList.length) return
  const filterBhkschList = []
  bhkschList.forEach(e => {
    const index = originalList.findIndex(e1 => e1.bhkitmcombiCode === e.bhkitmcombiCode)
    if (index === -1 && !e.ifBeEqu && !e.ifBeReplaced && !e.ifSchDel) {
      e.ifSchDel = true
    }
    filterBhkschList.push(e)
  })
  // 设置vuex中的套餐项目组合
  that.$store.commit(vuexBhkitName, {
    bhkschList: filterBhkschList
  })
}

// 职业、放射体检类型根据在岗状态+危害因素获取项目组合（去重）
const getHazardCombList = async (that, workInfoList) => {
  const hazardsList = workInfoList.filter(item => item.peType === CodeEnum.PE_PROFESSIONAL.key || item.peType === CodeEnum.PE_RADIATION.key)
  const hazardsBhkSchList = []
  if (!hazardsList.length) return hazardsBhkSchList
  // 获取危害因素
  that.$store.commit('ROUTER_LOADING', true)
  await accordingApiHazardsList(that, hazardsList, null, false)
    .then(res => {
      res.map(val => {
        hazardsBhkSchList.push(...val)
      })
      that.$store.commit('ROUTER_LOADING', false)
    })
    .catch(errorData => {
      that.$store.commit('ROUTER_LOADING', false)
    })
  // 去重
  return uniqueHazards(hazardsBhkSchList || [], 'rid')
}

// 获取两个数组中相同的项目
const getSamePortfolio = (arr1, arr2) => {
  if (!arr1.length || !arr2.length) return []
  const newArr2 = arr2.map(e => e.rid)
  const data = arr1.filter(item => newArr2.indexOf(item.rid) > -1)
  return data
}

// 获取变化的项目组合
const geChangetList = (selectList, selection) => {
  if (!selection.length) return { delList: selectList, addList: [] }
  const delList = [],
    addList = []
  selectList.forEach(e => {
    const idx = selection.findIndex(e1 => e1.rid === e.rid)
    if (idx === -1) {
      delList.push(e)
    }
  })
  selection.forEach(e => {
    const idx = selectList.findIndex(e1 => e1.rid === e.rid)
    if (idx === -1) {
      addList.push(e)
    }
  })
  return { delList, addList }
}

const editBasicBhkitmCombi = (workState, duplicateList) => {
  const arr = []
  if (!duplicateList.length) return arr
  duplicateList.forEach(e => {
    if (e.workInfoList) {
      e.workInfoList.map(e1 => {
        if (e1.peType == CodeEnum.PE_PROFESSIONAL.key || e1.peType == CodeEnum.PE_RADIATION.key) {
          e1.workState = workState
        }
        return e1
      })
    }
    arr.push(e)
  })
  return arr
}

// 设置套餐外项目组合收费项目
const setMetthodsCombList = (that, setMetthod, combList, vuexItem, vuexName) => {
  if (!combList.length) return
  const arr = combList.map(e => {
    if (!e.ifSett && !e.ifChgdhx && !e.ifExve && !e.ifCollection) {
      e.settMethod = setMetthod
    }
    return e
  })
  const obj = {}
  obj[vuexItem] = arr
  // 设置vuex中通过危害因素和在岗状态获取的项目组合
  that.$store.commit(vuexName, obj)
}

// 判断项目组合原始数据与vuex中的数据是否相同
const bhkSchListSame = (that, newValue, oldValue) => {
  let flag = false
  // 判断长度
  if (newValue.length !== oldValue.length) return flag
  // 排序后，比较md5
  const sortBhkschList = [...newValue]
  const sortRegisterBhkschList = [...oldValue]
  if (that.$msSm.md5(JSON.stringify(sortBhkschList.sort(compare('rid')))) === that.$msSm.md5(JSON.stringify(sortRegisterBhkschList.sort(compare('rid'))))) {
    flag = true
  }
  return flag
}

const getPeTypeName = bhkschPeTypeList => {
  if (bhkschPeTypeList && bhkschPeTypeList.length > 1) return '混合'
  const result = peTypeKesList.find(item => item.key == bhkschPeTypeList[0])
  return result ? result.value.replace('体检', '') : ''
}
const getPeTypeClass = bhkschPeTypeList => {
  const peType = bhkschPeTypeList && bhkschPeTypeList.length > 1 ? 7 : bhkschPeTypeList[0]
  switch (peType) {
    case CodeEnum.PE_EMPLOYED.key:
      return 'color5'
    case CodeEnum.PE_HIRE.key:
      return 'color5'
    case CodeEnum.PE_PROFESSIONAL.key:
      return 'color3'
    case CodeEnum.PE_RADIATION.key:
      return 'color2'
    case CodeEnum.PE_PUBLIC.key:
      return 'color4'
    case CodeEnum.PE_WELFARE.key:
      return 'color1'
    case 7:
      return 'color7'
    default:
      return ''
  }
}
// 判断项目组合中是否有免费收费的
const ifRhkFreeCharge = workInfoList => {
  let flag = false
  const idx = workInfoList.findIndex(e => e.ifRhkFree)
  if (idx !== -1) {
    flag = true
  }
  return flag
}

// 设置加项收费方式
const handlerAddSettMethods = (that, bhkcombiList, refName) => {
  // 默认预付费
  let settMethod = CodeEnum.PAY_PREPAID.key
  if (!bhkcombiList.length) return that.$store.commit(refName, settMethod)
  const res = bhkcombiList.find(e => e.settMethod != CodeEnum.PAY_PACKAGE.key)
  if (!res) return that.$store.commit(refName, settMethod)
  settMethod = res?.settMethod
  for (let i = 0, len = bhkcombiList.length; i < len; i++) {
    if (settMethod !== bhkcombiList[i].settMethod && bhkcombiList[i].settMethod != CodeEnum.PAY_PACKAGE.key) {
      settMethod = CodeEnum.PAY_PREPAID.key
      break
    }
  }
  that.$store.commit(refName, settMethod)
}

const compareWhetherCombList = (bhkschCombList, bhkcombiList) => {
  // 优先找出套餐中的项目组合（收费方式为3）并且有福利体检类型
  const schCombList = bhkcombiList.filter(e => e.settMethod === CodeEnum.PAY_PACKAGE.key).filter(e => e.workInfoList.find(e1 => e1.peType === CodeEnum.PE_WELFARE.key) !== undefined)
  if (!schCombList.length) return bhkschCombList
  const newBhkschCombList = [...bhkschCombList]
  schCombList.forEach(e => {
    const arr = newBhkschCombList.filter(e1 => e1.rid === e.bhkitmcombiId)
    const mergeWorkInfoList = []
    arr.map(e1 => {
      mergeWorkInfoList.push(...e1.workInfoList)
    })
    const resultWorkInfoList = deduplicateByKey(mergeWorkInfoList)
    // 比较两个wokInfoList中体检类型是否一致（是否有福利体检类型）
    const res = resultWorkInfoList.find(e1 => e1.peType === CodeEnum.PE_WELFARE.key)
    if (!res) {
      newBhkschCombList.map(e1 => {
        if (e1.rid === e.bhkitmcombiId) {
          const obj = e.workInfoList.find(e2 => e2.peType === CodeEnum.PE_WELFARE.key)
          e1.workInfoList.push(obj)
        }
        return e1
      })
    }
  })
  return newBhkschCombList
}

export default {
  setThat,
  CommonWorkStateList,
  subZoneCode,
  equBhkitmcombiList,
  ifIdcCode,
  verifyHazards,
  workInfoListFormatter,
  progListFormatter,
  peTypeFormatter,
  MixPeTypeFormatter,
  workStateFormatter,
  basicBhkitmcombiList,
  settMethods,
  settMethodeFormat,
  unique,
  removeBhkAfterList,
  removechgAfterList,
  removeBhkWorkStateAfterList,
  removeChgNonMiffList,
  hazardsSame,
  uniqueHazards,
  hazardsHandler,
  uniqueChg,
  compare,
  disabledPlanCombList,
  ifRemoveBhkSchList,
  setVuexAfterChg,
  chargeSettmethods,
  dichotomySort,
  removeUnqiueBhkschList,
  nonBhkchgListChgSame,
  compareSame,
  filterSexBhkitmList,
  filterSexPlan,
  ifBeEquivalent,
  delPackageBhkids,
  addPackageBhkids,
  ifEquivalent,
  ifEquivalentReplace,
  keepEquivalentAttr,
  minEquGroupList,
  handlerEquivalent,
  handlerEquivalentBatch,
  removeDisabledEquivalent,
  removeDisabledEquivalentBatch,
  editHazardsList,
  equivalentChgList,
  equivalentHazardsChgList,
  getEquivalentCombList,
  getSamePlan,
  ifHazardsList,
  workTransfer,
  workState,
  getGeneralInfo,
  getBusinessInfo,
  echoWorkInfoList,
  handlerBhkListItem,
  ifBeEquivalentList,
  comparBeEquivalentBhkList,
  editBhkchgList,
  compareBeEquivalentHazardList,
  accordingApiHazardsList,
  accordingHazardsList,
  registerInfoEdit,
  restoreBhkschList,
  removeEquList,
  peTypeList,
  removeAfterWorkState,
  ifPeBhkSchList,
  ifEmpBhkSchList,
  clearCertType,
  ifpeWorkInfo,
  removeBhkschList,
  removeBhkchgList,
  removeBhkChgNonMiffeeList,
  removeReplaceList,
  removeSexAfterList,
  removeSexHazardsList,
  removePeTypeBhkitmcombi,
  clearVuexAfterChgList,
  isAllEqual,
  percent,
  planHandler,
  packageUpdateSame,
  filterProBhkSchList,
  filterWrkstaList,
  filterhazardList,
  ifEnableNot,
  submitEnableNot,
  ifRhkChargeList,
  filterBadrsnListDisabled,
  filterChargeHazards,
  replaceChargeHazardsList,
  filterBreakChgitmList,
  accordingPlanNon,
  accordingPlan,
  priorityBhkSch,
  group,
  handlerErrorCompare,
  handlerTableList,
  ifSexClearInfo,
  ifCompanyClearInfo,
  accordPeType,
  mixImportHeaderFields,
  ifStringEmpty,
  calculateTieValue,
  hanlderWorkInfoList,
  handlerFormEmpty,
  planBhkCombHandler,
  planBhkChgHandler,
  perCrptDisabled,
  getSelectTypeList,
  getSubmitWorkInfoList,
  handlerBhkcombiWorkInfoList,
  BhkitmcombiValidate,
  ageLimitNoticeMessage,
  getCommonHazards,
  delObject,
  ifRegenerateBarCode,
  activeMonFlag,
  ifActiveCrpt,
  searchPlanFilterValue,
  ifChangeBhkChgList,
  handlerChangeBhkChgList,
  handlerbBatchList,
  intersection,
  filterSexBhkSchList,
  filterPlanSexBhkSchList,
  filterBhkCombList,
  filterBhkChgList,
  getPackagePriceFilterSchDel,
  delPackageNoBhkids,
  getHazardCombList,
  getSamePortfolio,
  geChangetList,
  editBasicBhkitmCombi,
  bhkSchListSame,
  setMetthodsCombList,
  getPeTypeName,
  getPeTypeClass,
  ifRhkFreeCharge,
  handlerAddSettMethods,
  compareWhetherCombList
}

// 根据性别清除对应的项目组合
const removeSexBhkitmcombi = (sex, arr) => {
  const list = []
  for (let i = 0, len = arr.length; i < len; i++) {
    if (!arr[i].sex || (arr[i].sex && arr[i].sex === sex)) {
      list.push(arr[i])
    }
  }
  return list
}

// 项目组合中岗位信息去重
const uniqueWork = arr => {
  const temp = []
  for (let i = 0, len = arr.length; i < len; i++) {
    const index = temp.findIndex(item => item.peType === arr[i].peType)
    if (index === -1) {
      temp.push(arr[i])
      continue
    } else {
      // 在岗状态
      if (temp[index].workState && arr[i].workState) {
        const index1 = temp.findIndex(item => {
          return item.workState === arr[i].workState && item.peType === arr[i].peType
        })
        if (index1 === -1) {
          temp.push(arr[i])
        }
      }
    }
  }
  return temp
}

// 项目组合中出现等价项目组合（同类型的等价项目组合，优先级低的会替换掉优先级高的等价项目组合）ifBeEquivalent
const uniqueEquivalent = arr => {
  //  获取等价项目组合配置列表
  const equivalentList = (_this && _this.$store.state.equBhkitmcombiList) || []
  if (!equivalentList.length || !arr.length) return arr
  const newArr = []
  // 找出等价项目组合
  equivalentList.map(item => {
    const equivalentArr = arr.filter(e => e.rid === item.bhkitmcombiId)
    if (equivalentArr.length) {
      equivalentArr.map(e => {
        e.equGroup = item.equGroup
        e.equLevel = item.equLevel
        newArr.push(e)
      })
    }
  })
  // 获取到的等价项目组合是否有同类的等价项目组合
  if (newArr.length < 2) return arr
  for (let i = 0, len = newArr.length; i < len; i++) {
    for (let k = 0, length = newArr.length; k < length; k++) {
      if (newArr[i].equGroup === newArr[k].equGroup && newArr[i].rid !== newArr[k].rid) {
        if (newArr[i].equLevel > newArr[k].equLevel) {
          newArr[k].ifBeEqu = true
          newArr[i].ifEqu = true
          newArr[i].ifAfter = newArr[i].ifAfter ? newArr[i].ifAfter : newArr[k].ifAfter
          newArr[i].workInfoList = uniqueWork([...newArr[i].workInfoList, ...newArr[k].workInfoList])
          newArr[i].ifMust = newArr[i].ifMust ? newArr[i].ifMust : newArr[k].ifMust
          newArr[i].ifImportant = newArr[i].ifImportant ? newArr[i].ifImportant : newArr[k].ifImportant
          newArr[i].settMethod = newArr[i].settMethod === CodeEnum.PAY_PACKAGE.key ? newArr[i].settMethod : newArr[k].settMethod === CodeEnum.PAY_PACKAGE.key ? newArr[k].settMethod : newArr[i].settMethod
        } else {
          newArr[i].ifBeEqu = true
          newArr[k].ifEqu = true
          newArr[k].workInfoList = newArr[i].ifAfter ? newArr[k].workInfoList : uniqueWork([...newArr[i].workInfoList, ...newArr[k].workInfoList])
          newArr[k].ifMust = newArr[i].ifMust ? newArr[i].ifMust : newArr[k].ifMust
          newArr[k].ifImportant = newArr[i].ifImportant ? newArr[i].ifImportant : newArr[k].ifImportant
          newArr[k].settMethod = newArr[i].settMethod === CodeEnum.PAY_PACKAGE.key ? newArr[i].settMethod : newArr[k].settMethod === CodeEnum.PAY_PACKAGE.key ? newArr[k].settMethod : newArr[k].settMethod && newArr[k].settMethod !== newArr[i].settMethod ? newArr[k].settMethod : newArr[i].settMethod
        }
      }
    }
  }
  return arr.filter(e => !e.ifBeEqu)
}

// 成功获取等价项目组合列表 equGroup equLevel bhkitmcombiId
const equBhkitmcombiListSuccess = (data, that) => {
  // 设置vuex中等价项目组合的存储
  that.$store.commit('EQU_BHKITMCOMBI_LIST', data)
}

// 处理套餐中的收费项目（体检费+非体检费）删除
const getDelBhkchgList = (that, delBhkschList, bhkschCombList, bhkchgLists, nonMiffeList, vuexBhkchgName) => {
  if (!delBhkschList.length) return
  const newChgList = [],
    deleteChgList = [],
    newNonMiffeList = nonMiffeList.length ? [...nonMiffeList] : []
  delBhkschList.map(item => {
    // 同一个套餐中的所有项目组合(去除当前被删除的项目组合)
    const combListCommon = bhkschCombList.filter(e => e.bhkschRid === item.bhkschRid)
    const combList = getCommonNoDeletList(item, delBhkschList, combListCommon || [])
    // 同一个套餐中的所有收费项目
    const chgList = bhkchgLists.filter(e => e.bhkschRid === item.bhkschRid)
    // 删除被删除的项目组合中的收费项目（体检费+非体检费）
    const arr = delBhkSchChgList(item, combList, chgList)
    deleteChgList.push(...arr)
  })
  if (!deleteChgList.length) return
  bhkchgLists.map(item => {
    const res = deleteChgList.find(e => e.bhkschRid === item.bhkschRid && e.rid === item.rid)
    if (res && res.ifMefee) {
      item.ifSchDel = true
    }
    if (res && !res?.ifMefee && res?.cnum !== 0) {
      item.cnum = new BigNumber(item.cnum).minus(res.cnum).toFormat()
      item.agreeAmount = new BigNumber(item.averageAgreeAmount).times(new BigNumber(item.cnum || 1)).toFormat(2)
      item.amoutReceivable = new BigNumber(item.averageReceivable).times(new BigNumber(item.cnum || 1)).toFormat(2)
      item.reduAmount = new BigNumber(item.averageReduAmount).times(new BigNumber(item.cnum || 1)).toFormat(2)
      const nonMiffeIndex = newNonMiffeList.findIndex(e => e.rid === item.rid)
      if (nonMiffeIndex !== -1) {
        newNonMiffeList[nonMiffeIndex].cnum = new BigNumber(newNonMiffeList[nonMiffeIndex].cnum).minus(res.cnum).toFormat()
        newNonMiffeList[nonMiffeIndex].agreeAmount = new BigNumber(newNonMiffeList[nonMiffeIndex].averageAgreeAmount).times(new BigNumber(newNonMiffeList[nonMiffeIndex].cnum || 1)).toFormat(2)
        newNonMiffeList[nonMiffeIndex].amoutReceivable = new BigNumber(newNonMiffeList[nonMiffeIndex].averageReceivable).times(new BigNumber(newNonMiffeList[nonMiffeIndex].cnum || 1)).toFormat(2)
        newNonMiffeList[nonMiffeIndex].reduAmount = new BigNumber(newNonMiffeList[nonMiffeIndex].averageReduAmount).times(new BigNumber(newNonMiffeList[nonMiffeIndex].cnum || 1)).toFormat(2)
        newNonMiffeList[nonMiffeIndex].progAgreeAmount = new BigNumber(newNonMiffeList[nonMiffeIndex].averageAgreeAmount).times(new BigNumber(newNonMiffeList[nonMiffeIndex].cnum || 1)).toFormat(2)
      }
      item.ifSchDel = item.cnum == 0 ? true : false
    }
    newChgList.push(item)
  })
  // 设置vuex中的套餐收费项目
  that.$store.commit(vuexBhkchgName, { bhkchgList: newChgList, nonMiffeList: newNonMiffeList })
}

// 删除套餐中的收费信息
const delBhkSchChgList = (item, combList, chgList) => {
  const delList = []
  const chgitmList = item.chgitmList && item.chgitmList.length ? item.chgitmList : item.basicChgitmList && item.basicChgitmList.length ? item.basicChgitmList : []
  if (!chgitmList.length) return delList
  const newArr = []
  combList.map(e => {
    if (e.chgitmList && e.chgitmList.length) {
      newArr.push(...e.chgitmList)
    }
  })
  for (let i = 0, len = chgitmList.length; i < len; i++) {
    // 判断套餐收费项目中是否有对应的收费项目
    const chgIndex = chgList.findIndex(e => e.rid === chgitmList[i].rid)
    if (chgIndex !== -1) {
      // 套餐中的项目组合（排除被删除的）中是否有对应的收费项目
      const combChgIndex = newArr.findIndex(e => e.rid === chgitmList[i].rid)
      // 体检费+无
      if (combChgIndex === -1 && chgList[chgIndex].ifMefee) delList.push(chgList[chgIndex])
      // 非体检费
      if (!chgList[chgIndex].ifMefee) {
        const obj = JSON.parse(JSON.stringify(chgList[chgIndex]))
        obj.cnum = chgitmList[i].cnum
        delList.push(obj)
      }
    }
  }
  return delList
}

// 处理套餐中的收费项目（体检费+非体检费）添加
const getAddBhkchgList = (that, addBhkschList, bhkchgLists, nonMiffeList, vuexBhkchgName) => {
  if (!addBhkschList.length) return
  const newChgList = [],
    addChgList = [],
    newNonMiffeList = nonMiffeList.length ? [...nonMiffeList] : []
  addBhkschList.map(item => {
    // 同一个套餐中的所有收费项目
    const chgList = bhkchgLists.filter(e => e.bhkschRid === item.bhkschRid)
    // 恢复被删除的项目组合中的收费项目（体检费+非体检费）
    const arr = addBhkSchChgList(item, chgList)
    addChgList.push(...arr)
  })
  if (!addChgList.length) return
  bhkchgLists.map(e => {
    const res = addChgList.find(e1 => e1.bhkschRid === e.bhkschRid && e1.rid === e.rid)
    if (res && res.ifMefee) {
      e.ifSchDel = false
      e.agreeAmount = e.agreeAmount || e.amouMoney
      e.averageAgreeAmount = new BigNumber(e.agreeAmount || e.amouMoney).div(new BigNumber(e.cnum || 1)).toFormat(2)
      e.amoutReceivable = e.agreeAmount || e.amoutReceivable
      e.averageReceivable = new BigNumber(e.agreeAmount || e.amoutReceivable).div(new BigNumber(e.cnum || 1)).toFormat(2)
      e.reduDiscnt = e.progAgreeDiscnt || e.reduDiscnt || 1
      e.reduAmount = new BigNumber(e.amouMoney || e.agreeAmount).minus(new BigNumber(e.agreeAmount)).toFormat(2) || 0
      e.averageReduAmount = new BigNumber(e.reduAmount || 0).div(new BigNumber(e.cnum || 1)).toFormat(2)
    }
    if (res && !res.ifMefee && e.ifSchDel) {
      e.ifSchDel = false
      e.cnum = new BigNumber(res.cnum).toFormat()
    } else if (res && !res.ifMefee && !e.ifSchDel) {
      e.cnum = new BigNumber(res.cnum).plus(e.cnum).toFormat()
    }
    if (res && !res.ifMefee) {
      e.agreeAmount = new BigNumber(e.averageAgreeAmount).times(new BigNumber(e.cnum || 1)).toFormat(2)
      e.amoutReceivable = new BigNumber(e.averageReceivable).times(new BigNumber(e.cnum || 1)).toFormat(2)
      e.reduAmount = new BigNumber(e.averageReduAmount).times(new BigNumber(e.cnum || 1)).toFormat(2)
      const nonMiffeIndex = newNonMiffeList.findIndex(e1 => e1.rid === e.rid)
      if (nonMiffeIndex !== -1) {
        newNonMiffeList[nonMiffeIndex].cnum = new BigNumber(newNonMiffeList[nonMiffeIndex].cnum).plus(res.cnum).toFormat()
        newNonMiffeList[nonMiffeIndex].agreeAmount = new BigNumber(newNonMiffeList[nonMiffeIndex].averageAgreeAmount).times(new BigNumber(newNonMiffeList[nonMiffeIndex].cnum || 1)).toFormat(2)
        newNonMiffeList[nonMiffeIndex].amoutReceivable = new BigNumber(newNonMiffeList[nonMiffeIndex].averageReceivable).times(new BigNumber(newNonMiffeList[nonMiffeIndex].cnum || 1)).toFormat(2)
        newNonMiffeList[nonMiffeIndex].reduAmount = new BigNumber(newNonMiffeList[nonMiffeIndex].averageReduAmount).times(new BigNumber(newNonMiffeList[nonMiffeIndex].cnum || 1)).toFormat(2)
        newNonMiffeList[nonMiffeIndex].progAgreeAmount = new BigNumber(newNonMiffeList[nonMiffeIndex].averageAgreeAmount).times(new BigNumber(newNonMiffeList[nonMiffeIndex].cnum || 1)).toFormat(2)
      } else {
        newNonMiffeList.push(e)
      }
    }
    newChgList.push(e)
  })
  // 设置vuex中的套餐收费项目
  that.$store.commit(vuexBhkchgName, { bhkchgList: newChgList, nonMiffeList: newNonMiffeList })
}

// 添加套餐中的收费信息
const addBhkSchChgList = (item, chgList) => {
  const addList = []
  if (!item.chgitmList || (item.chgitmList && !item.chgitmList.length)) return addList
  for (let i = 0, len = item.chgitmList.length; i < len; i++) {
    // 判断套餐收费项目中是否有对应的收费项目
    const res = chgList.find(e => e.rid === item.chgitmList[i].rid)
    if (res) {
      const obj = Object.assign({}, res)
      obj.ifSett = false
      obj.ifSchDel = false
      obj.cnum = item.chgitmList[i].cnum
      addList.push(obj)
    }
  }
  return addList
}

// 删除套餐中的被替换的等价项目组合的收费项目
const deletChgList = (item, combList, chgList) => {
  const delList = []
  if (!item.chgitmList || (item.chgitmList && !item.chgitmList.length)) return delList
  let newArr = []
  combList.map(e => {
    newArr = [...newArr, ...e.chgitmList]
  })
  for (let i = 0, len = item.chgitmList.length; i < len; i++) {
    const index = newArr.findIndex(e => e.rid === item.chgitmList[i].rid)
    if (index === -1) {
      const index1 = chgList.findIndex(e => e.rid === item.chgitmList[i].rid)
      if (index1 === -1) return
      delList.push(chgList[index1])
    }
  }
  return delList
}

// 判断后加的项目组合中是否有等价项目组合
const ifCompareAfterCombList = (equBhkitmcombiList, afterBhkcombiList) => {
  let flag = false
  if (!afterBhkcombiList.length) return flag
  for (let i = 0, len = afterBhkcombiList.length; i < len; i++) {
    const index = equBhkitmcombiList.findIndex(e => e.bhkitmcombiId === afterBhkcombiList[i].rid)
    if (index !== -1) {
      flag = true
      break
    }
  }
  return flag
}

// 判断危害因素中是否有等价项目组合
const ifCompareHazardsCombList = (equBhkitmcombiList, hazardsList) => {
  let flag = false
  if (!hazardsList.length) return flag
  for (let i = 0, len = hazardsList.length; i < len; i++) {
    const index = equBhkitmcombiList.findIndex(e => e.bhkitmcombiId === hazardsList[i].rid)
    if (index !== -1) {
      flag = true
      break
    }
  }
  return flag
}

// 处理替换的项目组合 保留ifMust | ifImportant等字段
const handlerEquBhkitmHazardsList = (that, hazardsList, equBhkitmcombiList, hazardsBhkSchList, afterBhkcombiList, refName, refNameRequest, sex) => {
  // 找出危害因素项目组合中是否有等价项目组合
  const eqHazardscombiList = []
  hazardsBhkSchList.map(item => {
    const obj = equBhkitmcombiList.find(e => e.bhkitmcombiId === item.rid)
    if (obj) {
      eqHazardscombiList.push(item)
    }
  })
  // 危害因素项目组合中无等价项目组合
  if (!eqHazardscombiList.length) return
  // 返回的危害因素中是否有项目组合
  const returnEqHazardsList = []
  hazardsList.map(item => {
    const obj = equBhkitmcombiList.find(e => e.bhkitmcombiId === item.rid)
    if (obj) {
      returnEqHazardsList.push(item)
    }
  })
  // 危害因素中的等价项目组合被替换
  if (returnEqHazardsList.length) {
    for (let i = 0, len = returnEqHazardsList.length; i < len; i++) {
      let arr = []
      const obj = equBhkitmcombiList.find(e => e.bhkitmcombiId === returnEqHazardsList[i].rid)
      if (obj) {
        // 找出优先级比当前选择低的项目组合
        arr = equBhkitmcombiList.filter(e => e.equGroup === obj.equGroup).filter(e => e.equLevel < obj.equLevel)
        arr.map(val => {
          const objE = eqHazardscombiList.find(e1 => e1.rid === val.bhkitmcombiId)
          if (objE) {
            returnEqHazardsList[i].ifMust = objE.ifMust ? objE.ifMust : returnEqHazardsList[i].ifMust
            returnEqHazardsList[i].ifImportant = objE.ifImportant ? objE.ifImportant : returnEqHazardsList[i].ifImportant
          }
        })
      }
    }
  }
  // 找出被替换的等价项目组合
  for (let i = 0, len = afterBhkcombiList.length; i < len; i++) {
    let arr = []
    const obj = equBhkitmcombiList.find(e => e.bhkitmcombiId === afterBhkcombiList[i].rid)
    if (obj) {
      // 找出优先级比当前选择低的项目组合
      arr = equBhkitmcombiList.filter(e => e.equGroup === obj.equGroup).filter(e => e.equLevel < obj.equLevel)
      arr.map(val => {
        const objE = eqHazardscombiList.find(e1 => e1.rid === val.bhkitmcombiId)
        if (objE) {
          afterBhkcombiList[i].ifMust = objE.ifMust
          afterBhkcombiList[i].ifImportant = objE.ifImportant
          afterBhkcombiList[i].ifEqu = true
        }
      })
    }
  }
  // 设置vuex中危害因素中的项目组合集合/后加的项目组合集合
  that.$store.commit(refName, { hazardsList: filterSexBhkitmList(hazardsList, sex, true), allHazardsList: hazardsList, chargeHazardsList: filterChargeHazards(filterSexBhkitmList(hazardsList)), afterList: afterBhkcombiList })
  // 接口请求结束
  that.$store.commit(refNameRequest, false)
}

// 根据早餐等级获取最大值
const breakfastLevelMax = bhkschList => {
  const level = Math.max.apply(
    Math,
    bhkschList.map((item, index) => {
      return item.breakfastLevel
    })
  )
  return level
}

// 体检费合并
const mefeeBbhkchgList = (item1, item2, that, refName) => {
  // 免费数量
  item1.freeCnum = ~~item2.freeCnum !== 0 ? item2.freeCnum : item1.freeCnum || 0
  //结算、合成通知单，保留其价格其他状态合并
  item1.ifSett = item2.ifSett ? item2.ifSett : item1.ifSett
  item1.ifChgdhx = item2.ifChgdhx ? item2.ifChgdhx : item1.ifChgdhx
  // 收费方式
  item1.settMethod = item2.ifSett || item2.ifChgdhx ? item2.settMethod : item1.ifSett || item1.ifChgdhx ? item1.settMethod : Number(item2.agreeAmount || 0) > Number(item1.agreeAmount || 0) ? item1.settMethod : Number(item2.agreeAmount || 0) === Number(item1.agreeAmount || 0) && ~~item1.settMethod === CodeEnum.PAY_PACKAGE.key ? item1.settMethod : item2.settMethod
  // 协议价格
  item1.agreeAmount = item2.ifSett || item2.ifChgdhx ? Number(item2.agreeAmount || 0) : item1.ifSett || item1.ifChgdhx ? Number(item1.agreeAmount || 0) : Number(item2.agreeAmount || 0) > Number(item1.agreeAmount || 0) ? Number(item1.agreeAmount || 0) : Number(item2.agreeAmount || 0)
  // 应收价格
  item1.amoutReceivable = item2.ifSett || item2.ifChgdhx ? Number(item2.amoutReceivable || 0) : item1.ifSett || item1.ifChgdhx ? Number(item1.amoutReceivable || 0) : Number(item2.amoutReceivable || 0) > Number(item1.amoutReceivable || 0) ? Number(item1.amoutReceivable || 0) : Number(item2.amoutReceivable || 0)
  // 后加的收费项目
  if (item2.ifAfter && !item2.ifSett && !item2.ifChgdhx) {
    // 删除后加的收费项目中的收费项目
    const newAfterList = that.afterVuexList.filter(e => e.rid !== item2.rid)
    that.$store.commit(`${refName}`, { afterList: newAfterList })
  }
}

const staticChargeFreeCnum = BhkcombiList => {
  const chargeList = []
  BhkcombiList.map(e => {
    chargeList.push(...e.chgitmList)
  })
  // 合并收费项目中的freeCnum
  return uniqueFreeCnumChg(chargeList)
}

const uniqueFreeCnumChg = arr => {
  const temp = []
  for (let i = 0, len = arr.length; i < len; i++) {
    // 根据收费项目rid去重
    const index = temp.findIndex(item => item.rid === arr[i].rid)
    if (index === -1) {
      arr[i].amoutReceivable = Number(arr[i].amoutReceivable || 0)
      temp.push(arr[i])
      continue
    } else {
      // 体检费用去重
      temp[index].ifAfter = arr[i].ifAfter ? temp[index].ifAfter : arr[i].ifAfter
      if (arr[i].ifMefee) {
        temp[index].freeCnum = ~~temp[index].freeCnum !== 0 ? ~~temp[index].freeCnum : ~~arr[i].freeCnum || 0
      } else {
        // 非体检费的合并且去重：数量相加、金额相加
        temp[index].cnum = ~~temp[index].cnum + ~~arr[i].cnum
        temp[index].freeCnum = ~~temp[index].freeCnum + ~~arr[i].freeCnum
      }
    }
  }
  return temp
}

const bhkCombSame = (that, originalArr, nowArr) => {
  let flag = false
  // 判断长度
  if (originalArr.length !== nowArr.length) return true
  // 排序后，比较md5
  const sortBhkschList = planBhkCombHandler(originalArr)
  const sortRegisterBhkschList = planBhkCombHandler(nowArr)
  if (that.$msSm.md5(JSON.stringify(sortBhkschList.sort(compare('rid')))) !== that.$msSm.md5(JSON.stringify(sortRegisterBhkschList.sort(compare('rid'))))) {
    flag = true
  }
  return flag
}
const bhkChgSame = (that, originalArr, nowArr) => {
  let flag = false
  // 判断长度
  if (originalArr.length !== nowArr.length) return true
  // 排序后，比较md5
  const sortBhkschList = planBhkChgHandler(originalArr)
  const sortRegisterBhkschList = planBhkChgHandler(nowArr)
  if (that.$msSm.md5(JSON.stringify(sortBhkschList.sort(compare('rid')))) !== that.$msSm.md5(JSON.stringify(sortRegisterBhkschList.sort(compare('rid'))))) {
    flag = true
  }
  return flag
}

// 接口获取的危害因素处理
const handlerHazardsApi = (basicBhkitmcombiList, item, settMethod) => {
  const newArr = []
  if (!basicBhkitmcombiList.length) return newArr
  basicBhkitmcombiList.map(e => {
    const obj = {
      rid: e.rid,
      chgitmList: e.chgitmList,
      workInfoList: [{ peType: item.peType, workState: item.workState || '' }],
      settMethod: settMethod || CodeEnum.PAY_PREPAID.key,
      num: e.num,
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
      ifHazard: true,
      ifBeReplaced: false,
      ifBeEqu: false,
      ifEqu: false,
      upBhkitmcombiCode: e.upBhkitmcombiCode
    }
    newArr.push(obj)
  })
  return newArr
}

// 套餐根据在岗状态判断勾选（非转岗）职业+放射
const accordingWorkState = (that, row, checkedList) => {
  for (let k = 0; k < checkedList.length; k++) {
    if (checkedList[k].workState && checkedList[k].workState !== row.workState) {
      that.$set(checkedList[k], 'checked', false)
    }
  }
}

// 套餐根据在岗状态判断勾选（转岗）放射
const accordingTransferWorkState = (that, row, checkedList) => {
  for (let i = 0; i < checkedList.length; i++) {
    if (row.peTypeList.indexOf(CodeEnum.PE_RADIATION.key) != -1 && checkedList[i].peTypeList.indexOf(CodeEnum.PE_RADIATION.key) != -1 && checkedList[i].workState && checkedList[i].workState !== row.workState) {
      that.$set(checkedList[i], 'checked', false)
    }
  }
}

// 判断一个数组中的数据在另一个数组中
const ifUnionWorkInfoList = (workInfoList, itmWorkInfoList) => {
  let flag = false
  for (let i = 0, len = workInfoList.length; i < len; i++) {
    for (let k = 0, length = itmWorkInfoList.length; k < length; k++) {
      if (workInfoList[i].peType === itmWorkInfoList[k].peType && workInfoList[i].workState === itmWorkInfoList[k].workState) {
        flag = true
        break
      }
    }
    if (flag) break
  }
  return flag
}

// 套餐选择功能需求未改（备份）
// 非转岗 职业+放射 要判断在岗状态是否一致
const accordingPlanNonBack = (that, row, peTypeList, checkedList, checkedPeTypeList) => {
  if (!that.ifTransfer) {
    for (let i = 0; i < checkedList.length; i++) {
      if (peTypeList.indexOf(row.peType.toString()) !== -1) {
        if (row.peType === checkedList[i].peType) {
          // 非职业+放射
          that.$set(row, 'checked', true)
          that.$set(checkedList[i], 'checked', false)
          // 职业+放射
          accordingWorkStateBack(that, row, checkedList)
        } else if (checkedPeTypeList.indexOf(row.peType) === -1) {
          that.$set(row, 'checked', true)
          // 职业+放射
          accordingWorkStateBack(that, row, checkedList)
        }
      }
    }
  }
}

// 转岗 职业体检根据在岗状态选择（每个在岗状态只能选择一种）福利体检、放射体检除外
const accordingPlanBack = (that, row, peTypeList, checkedList, checkedPeTypeList) => {
  if (that.ifTransfer) {
    for (let i = 0; i < checkedList.length; i++) {
      if (peTypeList.indexOf(row.peType.toString()) !== -1) {
        if (row.peType === checkedList[i].peType) {
          // 福利+放射
          if (row.peType !== CodeEnum.PE_PROFESSIONAL.key) {
            that.$set(row, 'checked', true)
            that.$set(checkedList[i], 'checked', false)
          }
          // 职业
          accordingTransferWorkStateBack(that, row, checkedList)
        } else if (checkedPeTypeList.indexOf(row.peType) === -1) {
          // 福利+放射+职业
          that.$set(row, 'checked', true)
        }
      }
    }
  }
}

// 套餐根据在岗状态判断勾选（非转岗）职业+放射
const accordingWorkStateBack = (that, row, checkedList) => {
  if (row.peType === CodeEnum.PE_PROFESSIONAL.key || row.peType === CodeEnum.PE_RADIATION.key) {
    for (let k = 0; k < checkedList.length; k++) {
      if (checkedList[k].workState && checkedList[k].workState !== row.workState) {
        that.$set(checkedList[k], 'checked', false)
      }
    }
  }
}

// 套餐根据在岗状态判断勾选（转岗）职业
const accordingTransferWorkStateBack = (that, row, checkedList) => {
  if (row.peType === CodeEnum.PE_PROFESSIONAL.key) {
    // 获取职业体检类型的选择
    const professionalList = checkedList.filter(item => item.peType === CodeEnum.PE_PROFESSIONAL.key)
    // 获取所有在岗状态
    const checkedWorkState = []
    professionalList.map(item => {
      // 职业体检获取在岗状态
      if (item.peType === CodeEnum.PE_PROFESSIONAL.key) {
        checkedWorkState.push(item.workState)
      }
    })
    // 在岗状态不在当前选择的列表中
    if (checkedWorkState.indexOf(row.workState) === -1) {
      that.$set(row, 'checked', true)
      return
    }
    for (let k = 0; k < professionalList.length; k++) {
      if (professionalList[k].workState && professionalList[k].workState === row.workState) {
        that.$set(row, 'checked', true)
        that.$set(professionalList[k], 'checked', false)
        break
      }
    }
  }
}

// 非转岗项目组合必填展示
const noTransferInfo = (that, temp, peTypeList) => {
  const newTemp = []
  peTypeList.map(item => {
    if (temp.indexOf(item) === -1) {
      newTemp.push(item)
    }
  })
  // 根据体检类型，xx体检请至少选择1个项目组合
  if (newTemp.length) {
    that.flag = 2
    newTemp.map(e => {
      that.$msSystem.message(`${peTypeFormatter(e)}请至少选择1个项目组合`, 'error')
    })
  }
}

// 转岗项目组合必填提示
const transferInfo = (that, tansferTemp, peTypeList, workInfoList) => {
  let newTemp = []
  peTypeList.map(item => {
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
    that.flag = 2
    newTemp = uniqueHazards(newTemp, 'peType')
    newTemp.map(e => {
      that.$msSystem.message(`${workInfoListFormatter([e])}请至少选择1个项目组合`, 'error')
    })
  }
}

// 清除岗位信息中不对等的在岗状态和体检类型
const removeDiffWorkInfoList = (afterWorkInfoList, workInfoList) => {
  const newWorkInfoList = []
  afterWorkInfoList.forEach(e => {
    if (e.peType === CodeEnum.PE_PROFESSIONAL.key || e.peType === CodeEnum.PE_RADIATION.key) {
      if (e.workState) {
        const res = workInfoList.find(e1 => e1.workState === e.workState)
        if (res) {
          newWorkInfoList.push(e)
        }
      }
    } else {
      newWorkInfoList.push(e)
    }
  })
  return newWorkInfoList
}

// 获取同个套餐中除删除的项目组合
const getCommonNoDeletList = (item, delBhkschList, combListCommon) => {
  const delCombList = delBhkschList.filter(e => e.bhkschRid === item.bhkschRid)
  const combList = []
  combListCommon.forEach(e => {
    const idx = delCombList.findIndex(itm => itm.bhkitmcombiCode === e.bhkitmcombiCode)
    if (idx === -1 && !e.ifSchDel) {
      combList.push(e)
    }
  })
  return combList
}

// 找出多个套餐中（职业+放射）包含同一个在岗状态数量最多的 优先企业套餐
const getMoreWorkState = arr => {
  const proArr = arr.filter(e => e.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key))
  const radArr = arr.filter(e => !e.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && e.peTypeList.includes(CodeEnum.PE_RADIATION.key))
  // 找到出现次数最多的职业 workState 的对象
  const filterMore = getMoreCrptProg(!proArr.length ? arr : proArr)
  if (!radArr.length) return filterMore
  const workStata = filterMore[0]?.workStata
  let filterRadArr = []
  if (workStata) {
    filterRadArr = radArr.filter(e => e.workStata === workStata)
  } else {
    filterRadArr = getMoreCrptProg(radArr || [])
  }
  // 根据套餐rid 去重
  const newArr = uniqueHazards([...filterMore, ...filterRadArr] || [], 'rid')
  return newArr
}

// 找出多个套餐中（放射）包含同一个在岗状态数量最多的
const getMoreRadWorkState = arr => {
  const radArr = arr.filter(e => e.peTypeList.includes(CodeEnum.PE_RADIATION.key))
  const proArr = arr.filter(e => e.peTypeList.includes(CodeEnum.PE_PROFESSIONAL.key) && !e.peTypeList.includes(CodeEnum.PE_RADIATION.key))
  const filterRadArr = getMoreCrptProg(radArr || [])
  return [...proArr, ...filterRadArr]
}

// 包含同一个在岗状态数量最多的
// const getWorkStates = arr => {
//   const idCounts = {}
//   let maxCount = 0
//   // 统计每个 workState 出现的次数
//   arr.forEach(item => {
//     if (item.workState !== undefined) {
//       idCounts[item.workState] = (idCounts[item.workState] || 0) + 1
//       if (idCounts[item.workState] > maxCount) {
//         maxCount = idCounts[item.workState]
//       }
//     }
//   })
//   // 找到出现次数最多的 workState 的对象
//   return arr.filter(item => item.workState !== undefined && idCounts[item.workState] === maxCount)
// }

// 找出多个套餐中（职业+放射）优先企业套餐 ifCrptProg 包含同一个在岗状态数量最多的
const getMoreCrptProg = arr => {
  const crptArr = arr.filter(e => e.ifCrptProg)
  const nonCrptArr = arr.filter(e => !e.ifCrptProg)
  const newCrptArr = getWorkStates(crptArr || [])
  let newAonCrptArr = []
  if (!newCrptArr.length) {
    newAonCrptArr = getWorkStates(nonCrptArr || [])
  } else {
    newAonCrptArr = arr.filter(e => e.workState === newCrptArr[0].workState)
  }
  return newAonCrptArr
}

// 找出数组中包含在岗状态最多的
const getWorkStates = arr => {
  if (!arr.length) return arr
  const countObj = {}
  for (const item of arr) {
    if (countObj[item.workState]) {
      countObj[item.workState]++
    } else {
      countObj[item.workState] = 1
    }
  }
  let maxCount = 0
  let mostFrequentId = null
  for (const workState in countObj) {
    if (countObj[workState] > maxCount) {
      maxCount = countObj[workState]
      mostFrequentId = workState
    }
  }
  const countValues = Object.values(countObj)
  if (countValues.every(count => count === maxCount)) {
    const randomIndex = Math.floor(Math.random() * arr.length)
    mostFrequentId = arr[randomIndex].workState
  }
  return arr.filter(e => e.workState === mostFrequentId)
}

const deduplicateByKey = (arr, key = 'peType') => {
  const map = new Map(arr.map(item => [item[key], item]))
  return Array.from(map.values())
}
