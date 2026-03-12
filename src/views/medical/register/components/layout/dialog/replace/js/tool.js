import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '../../../../../../js/common.js'
import ToolsR from '../../../../../js/tool.js'

// 列选项
const tableHeaderRepalceList = () => {
  return [
    { prop: 'bhkitmcombiName', label: '项目组合', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'peType', label: '体检类型', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'settMethod', label: '收费方式', width: '140', minWidth: '140', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'amouMoney', label: '单价', width: '81', minWidth: '81', headerAlign: 'center', align: 'center', resizable: true, showTooltip: true }
  ]
}

// 获取项目组合列表
const bhkitmAndChgitmList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msApiCache.currencyCacheValue(that, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList', data => bhkitmAndChgitmListSuccess(data, that))
}

// 返回所有项目组合列表
const bhkitmAndChgitmListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  that.houAllList = ToolsR.filterSexBhkitmList(data).filter(e => e.upBhkitmcombiCode && e.bhkitmcombiCode != e.upBhkitmcombiCode)
  that.houList = ToolsR.filterSexBhkitmList(data)
    .filter(e => e.upBhkitmcombiCode && e.bhkitmcombiCode != e.upBhkitmcombiCode)
    .filter(
      e =>
        that.basicBhkitmcombiList
          .filter(e1 => !e1.ifReplace)
          .map(e1 => e1.rid)
          .indexOf(e.rid) == -1
    )
    .map(e => {
      that.$set(e, 'type', 1)
      that.$set(e, 'checked', false)
      that.basicBhkitmcombiList
        .filter(e1 => e1.ifReplace)
        .map(el => {
          if (e.bhkitmcombiCode == el.bhkitmcombiCode) {
            that.$set(e, 'checked', true)
          }
        })
      return e
    })
  const replaceList = that.basicBhkitmcombiList.filter(e1 => e1.ifReplace)
  replaceList.map(item => {
    item.peType = item.workInfoList.length ? item.workInfoList.map(val => `${val.peType}-${val.workState || ''}`) : []
  })
  that.checkedPortfolioList = that.checkedPortfolioList.concat(replaceList)
}

// 获取体检类型的选择
// 职业、放射、从业、招工、公卫、福利优先级最低
// 转岗（职业） 上岗前、在岗期间、离岗时
// 获取体检类型的选择
// 职业、放射、从业、招工、公卫、福利优先级最低
// 转岗（职业） 上岗前、在岗期间、离岗时
const getSelectTypeList = that => {
  // 获取排序好的体检类型
  const peTypeArray = [CodeEnum.PE_PROFESSIONAL, CodeEnum.PE_RADIATION, CodeEnum.PE_EMPLOYED, CodeEnum.PE_HIRE, CodeEnum.PE_PUBLIC, CodeEnum.PE_WELFARE]
  // 获取选择的体检类型
  const newPeTypeList = peTypeArray.filter(parameter => {
    return that.peTypeList.indexOf(parameter.key) !== -1
  })
  const arr = []
  if (!that.workInfoList.length || (that.workInfoList.length === 1 && that.workInfoList.findIndex(item => item.peType === CodeEnum.PE_WELFARE) !== -1)) {
    newPeTypeList.map((item, index) => {
      // 非转岗
      if (!that.ifTransfer) {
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
      that.workInfoList.map(val => {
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
        label: item.workState ? `${CommonJS.peTypeFormatter(item.peType)}（${CommonJS.workStateFormatter(item.workState)}）` : CommonJS.peTypeFormatter(item.peType)
      })
    })
  }
  return arr
}

// 取消等价项目的禁选功能
const removeDisabledEquivalent = (that, data) => {
  // 找出同类型中优先级低的项目组合列表
  const minArr = CommonJS.minEquGroupList(that, data)
  if (!minArr.length) return
  // 优先级低的取消禁止选择
  minArr.map(e => {
    that.houList.map(value => {
      if (value.rid === e.bhkitmcombiId) {
        // 取消禁选
        value.disabled = false
        that.$set(value, 'checked', false)
        that.$set(value, 'disabled', false)
        that.times1 = new Date().valueOf()
      }
    })
  })
}

// 等价项目组合处理
const handlerEquivalent = (that, data) => {
  // 找出同类型中优先级低的项目组合列表
  const minArr = CommonJS.minEquGroupList(that, data)
  if (!minArr.length) return
  // 优先级低的禁止选择/删除
  minArr.map(e => {
    const index = that.checkedPortfolioList.findIndex(item => item.rid === e.bhkitmcombiId)
    const obj = that.houList.find(item => item.rid === e.bhkitmcombiId)
    if (obj) {
      obj.disabled = true
      that.$set(obj, 'disabled', true)
      that.times1 = new Date().valueOf()
    }
    if (index !== -1) {
      that.$set(obj, 'checked', false)
      that.checkedPortfolioList.splice(index, 1)
      that.times1 = new Date().valueOf()
    }
  })
}

export default { tableHeaderRepalceList, bhkitmAndChgitmList, getSelectTypeList, removeDisabledEquivalent, handlerEquivalent }
