import CommonJs from '@/views/medical/js/common'
import { CodeEnum } from '@/assets/js/enum.js'

// 列选项
const tableHeaderDiaPlanList1 = () => {
  return [
    { prop: 'progName', label: '套餐名称', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'peType', label: '体检类型', width: '310', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'agreeAmount', label: '协议金额', width: '88', minWidth: '88', headerAlign: 'center', align: 'center', resizable: true, showTooltip: true }
  ]
}

// 列选项
const tableHeaderDiaPlanList2 = () => {
  return [
    { prop: 'bhkitmcombiName', label: '体检项目组合', minWidth: '400', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false },
    { prop: 'peType', label: '体检类型', minWidth: '209', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true }
  ]
}

// 获取通用套餐和企业套餐列表
const crptAndCurrencyBhkSchList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + `/npe/getCrptAndCurrencyBhkSchList-1`, { ...that.msForm, ifPrecisionPeType: true }, true, true, crptAndCurrencyBhkSchListSuccess, that.error, that)
}

// 获取项目组合和收费明细
const basicBhksch = (that, rid) => {
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    rid
  }
  that.$msSystem.get(that.api + `/npe/getBasicBhksch-1`, data, true, true, basicBhkschSuccess, that.error, { that, rid })
}
// 获取选中的
const handlerCheckDataList = that => {
  that.checkDataList = []
  that.dataList.map(item => {
    if (item.checked) {
      that.checkDataList.push(item)
    }
  })
  that.timeStamp = new Date().valueOf()
  that.timeStamp1 = new Date().valueOf()
}

// 勾选控制
const checkedControl = (that, row) => {
  // 勾选
  const checkedList = that.dataList.filter(item => item.checked)
  const checkedRidList = []
  const checkedPeTypeList = []
  checkedList.map(item => {
    checkedRidList.push(item.rid)
    checkedPeTypeList.push(...item.peTypeList)
  })
  const index = that.dataList.findIndex(item => item.rid === row.rid)
  // 勾选
  if (!checkedList.length) {
    that.$set(row, 'checked', true)
    that.dataList[index].checked = true
    return
  }
  // 取消勾选
  if (checkedList.length && checkedRidList.indexOf(row.rid) !== -1) {
    that.$set(row, 'checked', false)
    that.dataList[index].checked = false
    handlerCheckDataList(that)
    return
  }
  // 体检类型
  const peTypeList = (that.msForm.peTypeList && that.msForm.peTypeList.split(',')) || []
  // 非转岗 职业+放射 要判断在岗状态是否一致
  if (!that.ifTransfer) return CommonJs.accordingPlanNon(that, row, peTypeList, checkedList, checkedPeTypeList)
  // 转岗 职业体检根据在岗状态选择（每个在岗状态只能选择一种）福利体检、放射体检除外
  CommonJs.accordingPlan(that, row, peTypeList, checkedList, checkedPeTypeList)
}

// 套餐展示
const tabShowDataList = (that, dataList) => {
  that.showDataList = []
  if (!dataList.length) return []
  dataList.map(item => {
    if (that.tabIndex === '1' && item.ifCrptProg) {
      // 企业套餐
      that.showDataList.push(item)
    } else if (that.tabIndex === '2' && !item.ifCrptProg) {
      // 通用套餐
      that.showDataList.push(item)
    }
  })
}

// 根据选中的套餐获取套餐的默认付费方式
const planDefaultSettMethod = v => {
  // 默认后付费/根据套餐设置的付费方式确定登记时套餐的付费方式
  let settMethod = CodeEnum.PAY_AFTER.key
  // 收费方式数组
  for (let i = 0, len = v.length; i < len; i++) {
    if (v[i].bhksch && v[i].bhksch.settMethod && v[i].bhksch.settMethod === ~~CodeEnum.PAY_AFTER.key) {
      // 多个套餐，同时包含后付费、预付费，按照后付费来
      settMethod = CodeEnum.PAY_AFTER.key
      break
    } else if (v[i].bhksch && v[i].bhksch.settMethod && v[i].bhksch.settMethod === ~~CodeEnum.PAY_PREPAID.key) {
      settMethod = CodeEnum.PAY_PREPAID.key
    }
  }
  return settMethod
}

export default { tableHeaderDiaPlanList1, tableHeaderDiaPlanList2, crptAndCurrencyBhkSchList, basicBhksch, tabShowDataList, checkedControl, handlerCheckDataList, planDefaultSettMethod }

// 成功获取通用套餐和企业套餐
const crptAndCurrencyBhkSchListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.tabIndex = data.crpSchList.length ? '1' : '2'
    // 根据体检类型 职业+放射同时存在 需要过滤除（上岗前，在岗期间，离岗时）之外的套餐
    CommonJs.filterProBhkSchList(data.currencySchList, data.crpSchList, that.dataList, that.msForm.peTypeList, that.ifTransfer)
    // 勾选
    checkDataList(that)
    // 展示
    tabShowDataList(that, that.dataList)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 成功获取项目组合和收费项目明细
const basicBhkschSuccess = (data, { that, rid }) => {
  if (data.type === '00') {
    that.dataList.map(item => {
      if (item.rid === rid) {
        item.bhksch = data.bhksch
      }
    })
    handlerCheckDataList(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`填写错误，${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 当前套餐是否选中
const checkDataList = that => {
  that.checkDataList = []
  if (!that.echoList.length) return
  that.dataList.map(item => {
    item.checked = false
    that.echoList.map(val => {
      if (item.rid === val.rid) {
        item.checked = true
        item.bhksch = val.bhksch
        that.checkDataList.push(item)
      }
    })
    return item
  })
}
