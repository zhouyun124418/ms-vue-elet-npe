import { CodeEnum } from '@/assets/js/enum.js'
import ToolsR from '../../../../../js/tool.js'
import CommonJS from '../../../../../../js/common'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })

// 列选项
const tableHeaderChargeList = () => {
  return [
    { prop: 'chgitmName', label: '收费项目', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'settMethod', label: '收费方式', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false },
    { prop: 'amouMoney', label: '单价', width: '70', minWidth: '70', headerAlign: 'center', align: 'center', resizable: true, showTooltip: false },
    { prop: 'cnum', label: '数量', width: '70', minWidth: '70', headerAlign: 'center', align: 'center', resizable: true, showTooltip: false },
    { prop: '', label: '金额', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true, showTooltip: false }
  ]
}

// 获取收费项目列表
const chgitmAllList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  // 收费项目列表缓存
  that.$msApiCache.currencyCacheValue(that, '/npe/getChgitmAllList-1', true, CodeEnum.CHARGE_PROJECT.key, 'chgitmList', data => chgitmAllListSuccess(data, that))
}

// 判断后加的收费项目与vuex中的收费项目是否相同
const afterListChgSame = that => {
  const afterList = that.$store.state.RegisterDialog.registerChgitm.afterList
  let flag = false
  // 判断长度
  if (afterList.length !== that.checkList.length) return flag
  // 排序后，比较md5
  const sortBhkschList = [...afterList]
  const sortRegisterBhkschList = [...that.checkList]
  if (that.$msSm.md5(JSON.stringify(sortBhkschList.sort(CommonJS.compare('rid')))) === that.$msSm.md5(JSON.stringify(sortRegisterBhkschList.sort(CommonJS.compare('rid'))))) {
    flag = true
  }
  return flag
}

export default { tableHeaderChargeList, chgitmAllList, afterListChgSame }

// 获取的收费项目数据处理
const handleTree = (that, arr) => {
  const array = []
  arr.map(e => {
    if (e.chgSimpleCode) {
      const array1 = array.filter(q => q.codeNo === e.chgSimpleCode.codeNo)
      if (!array1.length) {
        e.chgSimpleCode.chgitmName = e.chgSimpleCode.codeName
        array.push(e.chgSimpleCode)
      }
    } else {
      array.push(e)
    }
  })
  const array2 = []
  array.map(e => {
    const list = []
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].chgCode === e.codeNo) {
        list.push({
          amouMoney: arr[i].amouMoney,
          agreeAmount: arr[i].agreeAmount,
          averageAgreeAmount: new BigNumber(arr[i].agreeAmount).div(new BigNumber(arr[i].cnum || 1)).toFormat(2),
          amoutReceivable: arr[i].amoutReceivable || arr[i].agreeAmount,
          averageReceivable: new BigNumber(arr[i].amoutReceivable).div(new BigNumber(arr[i].cnum || 1)).toFormat(2),
          reduDiscnt: arr[i].reduDiscnt || 0,
          averageReduAmount: new BigNumber(arr[i].reduAmount || 0).div(new BigNumber(arr[i].cnum)).toFormat(2),
          reduAmount: arr[i].reduAmount || 0,
          chgCode: arr[i].chgCode,
          chgitmName: arr[i].chgitmName,
          num: arr[i].num,
          cnum: arr[i].cnum,
          ifAfter: arr[i].ifAfter,
          ifEnable: arr[i].ifEnable,
          ifMefee: arr[i].ifMefee,
          originalPrice: arr[i].originalPrice,
          pyxName: arr[i].pyxName,
          rid: arr[i].rid,
          settMethod: arr[i].settMethod
        })
      }
    }
    list.map(item => {
      // 套餐中的项目组合选中且禁选
      if (that.defaultCheckedKeysP.indexOf(item.rid) !== -1) {
        item.disabled = true
      } else {
        item.disabled = false
      }
      return item
    })
    e.children = list
    array2.push(e)
  })
  return array
}
// 判断父级是否被禁选
// 获取的已选套餐中的收费项目、新添加的收费项目默认勾选
const defaultCheckKeys = that => {
  that.originalList = []
  that.checkList = []
  const array = [],
    array1 = []
  that.bhkchgList.map(item => {
    if (!item.ifAfter) {
      array.push(item.rid)
      that.originalList.push(JSON.parse(JSON.stringify(item)))
    } else {
      if (item.ifSett || item.ifChgdhx) {
        array.push(item.rid)
      }
      that.checkList.push(JSON.parse(JSON.stringify(item)))
    }
    array1.push(item.rid)
  })
  // 禁止选择
  that.defaultCheckedKeysP = [...new Set(array)]
  that.defaultCheckedKeys = [...new Set(array1)]
}
// 成功获取收费项目
const chgitmAllListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  that.chgitmAllList = data.map(e => {
    e.settMethod = that.registerAddSettMethod
    e.agreeAmount = Number(e.amouMoney || 0)
    e.averageAgreeAmount = Number(e.amouMoney || 0)
    e.amoutReceivable = Number(e.amouMoney || 0)
    e.averageReceivable = Number(e.amouMoney || 0)
    e.reduDiscnt = 0
    e.reduAmount = 0
    e.ifAfter = true
    e.cnum = 1
    return e
  })
  defaultCheckKeys(that)
  that.chargeList = handleTree(that, ToolsR.filterSexBhkitmList(that.chgitmAllList, ''))
}
