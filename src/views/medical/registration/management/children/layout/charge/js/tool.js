import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import CommonJS from '@/views/medical/js/common.js'
// 收费项目去重合并
const mergeBbhkchgList = that => {
  const arr = []
  // 后加的收费项目
  arr.push(...that.afterVuexList)
  // 处理套餐中被替换的等价项目组合
  if (CommonJS.ifBeEquivalent(that.duplicateList)) {
    CommonJS.equivalentChgList(that, that.bhkschCombList, that.duplicateList, that.bhkchgLists, 'REGISTRATION_CHGITM')
  }
  // 套餐中的收费项目
  if (that.bhkchgLists.length) {
    // 早餐收费项目根据早餐级别去重
    const newBhkChgList = CommonJS.filterBreakChgitmList(that.bhkchgLists, that.registrationBhkschList)
    arr.push(...newBhkChgList)
  }
  // 处理危害因素项目组合中的等价项目组合
  const hazardsList = CommonJS.equivalentHazardsChgList(that.hazardsList, that.duplicateList)
  // 危害因素项目组合
  arr.push(...mergeChgitmList(that, CommonJS.chargeSettmethods(hazardsList)))
  // 后加的项目组合收费项目
  arr.push(...mergeChgitmList(that, CommonJS.chargeSettmethods(that.afterList)))
  const sortArr = arr.sort(CommonJS.dichotomySort('num'))
  that.portfolioNums = repeatCnum(that, sortArr)
  const newArr = CommonJS.uniqueChg(sortArr, that, 'REGISTRATION_CHGITM')
  // that.timeStamp = new Date().valueOf()
  return newArr
}

// 合计金额
const totalAmount = (arr, that) => {
  that.totalAmount = 0
  if (!arr || !arr.length) return that.totalAmount
  let total = 0
  arr.map(item => {
    total = new BigNumber(total).plus(new BigNumber(item.ifMefee ? item.amoutReceivable || 0 : item.averageReceivable || 0).times(new BigNumber(item.cnum || 0))).toFormat(2)
  })
  that.totalAmount = total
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
  const arr = [],
    newArr = JSON.parse(JSON.stringify(that.msForm.bhkchgList))
  newArr.map(item => {
    if (!item.ifMefee) {
      const obj = that.nonBhkchgList.find(e => e.rid === item.rid)
      const obj1 = !obj ? item : Object.assign(item, obj)
      obj1.agreeAmount = new BigNumber(obj1.averageAgreeAmount).times(new BigNumber(obj1.cnum || 1)).toFormat(2)
      obj1.amoutReceivable = new BigNumber(obj1.averageReceivable).times(new BigNumber(obj1.cnum || 1)).toFormat(2)
      obj1.reduAmount = new BigNumber(obj1.averageReduAmount || 0).times(new BigNumber(obj1.cnum || 1)).toFormat(2)
      arr.push(obj1)
    } else {
      arr.push(item)
    }
  })
  return arr
}

export default { mergeBbhkchgList, totalAmount, validatorNum, submitBhkschgList }

// 合并项目组合中的收费项目
const mergeChgitmList = (that, chgitmList) => {
  if (!chgitmList.length) return []
  const arr = []
  chgitmList.map(item => {
    if (item.chgitmList && item.chgitmList.length) {
      item.chgitmList.map(item1 => {
        item1.bhkitmcombiId = item.rid
        item1.cnum = 1
        item1.agreeAmount = item1.agreeAmount || item1.amouMoney
        item1.averageAgreeAmount = item1.agreeAmount
        item1.amoutReceivable = item1.amoutReceivable || item1.agreeAmount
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
        repartTemp[index].cnum = ~~repartTemp[index].cnum + ~~arr[i].cnum
      }
    }
  }
  return repartTemp
}
