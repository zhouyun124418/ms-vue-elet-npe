import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common.js'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })

// 列选项
const tableHeaderChargeList = () => {
  return [
    { prop: 'chgitmName', label: '收费项目', width: '220', minWidth: '220', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'settMethod', label: '收费方式', width: '105', minWidth: '105', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false },
    { prop: 'amouMoney', label: '单价', width: '70', minWidth: '70', headerAlign: 'center', align: 'center', resizable: true, showTooltip: true },
    { prop: 'cnum', label: '数量', width: '70', minWidth: '70', headerAlign: 'center', align: 'center', resizable: true, showTooltip: true },
    { prop: '', label: '金额', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true, showTooltip: true }
  ]
}

// 收费项目去重合并
const mergeBbhkchgList = that => {
  const arr = []
  // 后加的收费项目
  arr.push(...that.afterVuexList)
  // 处理套餐中被替换的等价项目组合
  if (CommonJS.ifBeEquivalent(that.duplicateList) || that.equList.length) {
    CommonJS.equivalentChgList(that, that.bhkschCombList, that.duplicateList, that.bhkchgLists, 'REGISTER_CHGITM', that.equList.length)
  }
  // 套餐收费项目
  if (that.bhkchgLists.length) {
    // 早餐收费项目根据早餐级别去重
    const newBhkChgList = CommonJS.filterBreakChgitmList(
      that.bhkchgLists.filter(e => !e.ifSchDel),
      that.registerBhkschList
    )
    arr.push(...newBhkChgList)
  }
  // vuex中获取复检的项目组合集合 处理复检项目组合中的等价项目组合
  const rhkLists = CommonJS.equivalentHazardsChgList(that.rhkList, that.duplicateList)
  arr.push(...mergeChgitmList(CommonJS.chargeSettmethods(rhkLists), that.ifChgdrt))
  // 处理危害因素项目组合中的等价项目组合
  const hazardsList = CommonJS.equivalentHazardsChgList(that.hazardsList, that.duplicateList)
  arr.push(...mergeChgitmList(CommonJS.chargeSettmethods(hazardsList), that.ifChgdrt))
  // 后加的项目组合收费项目
  // afterList 去重
  const newAfterList = CommonJS.unique(that.afterList)
  arr.push(...mergeChgitmList(CommonJS.chargeSettmethods(newAfterList), that.ifChgdrt))
  const sortArr = arr.sort(CommonJS.dichotomySort('num'))
  that.portfolioNums = repeatCnum(that, sortArr)
  const newArr = CommonJS.uniqueChg(sortArr, that, 'REGISTER_CHGITM')
  that.timeStamp = new Date().valueOf()
  return newArr
}
// 合计金额
const totalAmount = (arr, that) => {
  that.totalAmount = '0.00'
  that.preTotalAmount = '0.00'
  that.postTotalAmount = '0.00'
  if (!arr || !arr.length) return
  const preArr = arr.filter(e => e.settMethod === CodeEnum.PAY_PREPAID.key || (e.settMethod === CodeEnum.PAY_PACKAGE.key && that.registerSettMethod === CodeEnum.PAY_PREPAID.key))
  const postArr = arr.filter(e => e.settMethod === CodeEnum.PAY_AFTER.key || (e.settMethod === CodeEnum.PAY_PACKAGE.key && that.registerSettMethod === CodeEnum.PAY_AFTER.key))
  that.totalAmount = getTotalAmount(arr)
  that.preTotalAmount = getTotalAmount(preArr)
  that.postTotalAmount = getTotalAmount(postArr)
}

// 非体检费数量填写校验
const validatorNum = (rule, value, callback, that) => {
  if (!value) callback(new Error('请输入数量'))
  // 校验提示文字位置优化
  that.$nextTick(() => {
    that.$msSystem.formErrorDiv(that, that.tableDom)
  })
  const index = rule.field && rule.field.split('.')[1]
  const rid = that.msForm.bhkchgList[index].rid
  // 获取套餐、项目组合原有数量，后加收费项目已结算
  const obj = that.portfolioNums.find(e => e.rid === rid)
  const origNum = obj && obj.cnum
  if (~~origNum > ~~value) callback(new Error('修改数量不能小于原有数量'))
  callback()
}

// 父组件调用，处理收费项目提交
const submitBhkschgList = that => {
  // 非体检费处理(已结算和未结算的分开提交)
  const arr = [],
    newArr = JSON.parse(JSON.stringify(that.msForm.bhkchgList))
  newArr.map(item => {
    if (!item.ifMefee) {
      const obj = that.nonBhkchgList.find(e => e.rid === item.rid)
      const obj1 = that.originalMiffeList.find(e => e.rid === item.rid)
      if (!obj && !obj1) {
        arr.push(item)
      } else if (!obj1 || (obj1 && obj.cnum === obj1.cnum) || (obj1 && !obj1.ifSett && !obj1.ifChgdhx)) {
        item.amoutReceivable = obj.amoutReceivable
        item.agreeAmount = obj.agreeAmount
        item.reduAmount = obj.reduAmount
        arr.push(item)
      } else if (obj1 && obj.cnum !== obj1.cnum && (obj1.ifSett || obj1.ifChgdhx)) {
        // 已收费
        arr.push(obj1)
        // 未收费
        obj.cnum = ~~obj.cnum - ~~obj1.cnum
        obj.ifEnable = item.ifEnable
        obj.ifSett = false
        obj.ifChgdhx = false
        obj.agreeAmount = new BigNumber(obj.averageAgreeAmount).times(new BigNumber(obj.cnum || 1)).toFormat(2)
        obj.amoutReceivable = new BigNumber(obj.averageReceivable).times(new BigNumber(obj.cnum || 1)).toFormat(2)
        obj.reduAmount = new BigNumber(obj.averageReduAmount).times(new BigNumber(obj.cnum || 1)).toFormat(2)
        arr.push(obj)
      }
    } else {
      arr.push(item)
    }
  })
  return arr
}

export default { tableHeaderChargeList, mergeBbhkchgList, totalAmount, validatorNum, submitBhkschgList }

// 合并项目组合中的收费项目
const mergeChgitmList = (chgitmList, ifChgdrt) => {
  if (!chgitmList.length) return []
  const arr = []
  chgitmList.map(item => {
    const ifRhkFree = CommonJS.ifRhkFreeCharge(item.workInfoList || [])
    if (item.chgitmList && item.chgitmList.length) {
      item.chgitmList.map(item1 => {
        item1.bhkitmcombiId = item.rid
        item1.cnum = 1
        item1.agreeAmount = item1.agreeAmount || item1.amouMoney
        item1.averageAgreeAmount = item1.agreeAmount
        item1.amoutReceivable = ifRhkFree || ifChgdrt ? item1.amoutReceivable : item1.amoutReceivable || item1.agreeAmount
        item1.averageReceivable = item1.amoutReceivable
        item1.reduDiscnt = item1.reduDiscnt || 0
        item1.reduAmount = item1.reduAmount || 0
        item1.averageReduAmount = item1.reduAmount || 0
        arr.push(item1)
      })
    }
  })
  return arr
}

// 计算出原有套餐和项目组合中的收费项目数量，后加的收费项目数量已结算
const repeatCnum = (that, arr1) => {
  const arr = JSON.parse(JSON.stringify(arr1))
  const repartTemp = []
  if (!arr.length) return repartTemp
  for (let i = 0, len = arr.length; i < len; i++) {
    const index = repartTemp.findIndex(e => e.rid === arr[i].rid)
    if (index === -1) {
      repartTemp.push(arr[i])
      continue
    } else {
      // 非体检费
      if (!arr[i].ifMefee) {
        if (!arr[i].ifSett && !arr[i].ifChgdhx) {
          // 未结算、未合成通知单
          repartTemp[index].cnum = ~~repartTemp[index].cnum + ~~arr[i].cnum
        } else if (arr[i].ifSett || arr[i].ifChgdhx) {
          // 收费项目已结算或已合成通知单
          const cnum = that.originalMiffeList.find(item => item.rid === arr[i].rid).cnum
          repartTemp[index].cnum = cnum
        }
      }
    }
  }
  return repartTemp
}

// 计算金额
const getTotalAmount = arr => {
  let total = '0.00'
  arr.map(item => {
    total = new BigNumber(total).plus(new BigNumber(item.resultMoney)).toFormat(2)
  })
  return total
}
