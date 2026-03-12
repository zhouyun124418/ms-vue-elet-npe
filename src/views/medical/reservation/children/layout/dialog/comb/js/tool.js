import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common'

// 获取项目组合列表
const bhkitmAndChgitmList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msApiCache.currencyCacheValue(that, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList', data => bhkitmAndChgitmListSuccess(data, that))
}

// 获取非套餐内的项目组合
const portfolioList = that => {
  const arr = []
  const checkList = that.allSeclectList.filter(item => item.ifAfter)
  checkList.map(item => {
    const obj = {
      rid: item.rid,
      workInfoList: item.workInfoList.map(e => {
        delete e.key
        delete e.label
        delete e.workInfo
        return e
      }),
      num: item.num,
      pyxName: item.pyxName,
      settMethod: item.settMethod,
      bhkitmcombiName: item.bhkitmcombiName,
      bhkitmcombiCode: item.bhkitmcombiCode,
      chgitmList: item.chgitmList,
      sex: item.sex,
      originalPrice: item.originalPrice,
      agreeAmount: item.originalPrice,
      ifEnable: item.ifEnable,
      ifIncludeNotEnableChgitm: item.ifIncludeNotEnableChgitm,
      ifAfter: true,
      ifSett: item.ifSett,
      ifChgdhx: item.ifChgdhx,
      ifExve: item.ifExve,
      ifCollection: item.ifCollection,
      ifMust: item.ifMust,
      ifImportant: item.ifImportant,
      ifBeReplaced: false,
      ifBeEqu: item.ifBeEqu,
      ifEqu: item.ifEqu
    }
    arr.push(obj)
  })
  // 判断数据与vuex中的是否相同
  if (!CommonJS.compareSame(that, that.afterList, arr)) {
    // 设置veux中后加项目组合 - 优化目前没看出问题，等复现在看
    that.$store.commit('RESERVATION_BHKITMCOMBI', {
      afterList: arr
    })
  }
}

// 处理修改后的危害因素项目
const editHazardsList = that => {
  if (!that.hazardsList.length) return
  // 处理后加的项目组合是否是危害因素项目组合 allHazardsList
  const addHazardList = that.allHazardsList.filter(item1 => that.checkList.some(item2 => item1.rid === item2.rid))
  // 处理删除的危害因素项目组合
  // const hazardList = that.originalList.filter(item => item.ifHazard)
  const hazardList = that.originalList.filter(item1 => that.hazardsList.some(item2 => item1.rid === item2.rid))
  const newHazardList = [...addHazardList, ...hazardList]
  // 处理收费方式的改变
  const newArr = JSON.parse(JSON.stringify(that.allSeclectList))
  newHazardList.map(item => {
    const obj = newArr.find(e => e.bhkitmcombiCode === item.bhkitmcombiCode)
    if (obj) {
      item.settMethod = obj.settMethod
    }
  })

  // 判断数据与vuex中的是否相同
  if (!CommonJS.bhkSchListSame(that, that.hazardsList, newHazardList)) {
    // 设置vuex中通过危害因素和在岗状态获取的项目组合
    that.$store.commit('RESERVATION_BHKITMCOMBI', {
      hazardsList: newHazardList
    })
  }
}

export default { bhkitmAndChgitmList, portfolioList, editHazardsList }

// 获取的项目组合数据处理
const handleTree = (that, arr) => {
  return arr
    .filter(e => e.upBhkitmcombiCode == e.bhkitmcombiCode || !e.upBhkitmcombiCode)
    .map(e => {
      const list = arr
        .filter(e => e.upBhkitmcombiCode !== e.bhkitmcombiCode)
        .filter(item => e.bhkitmcombiCode == item.upBhkitmcombiCode)
        .map(item => {
          // 套餐中的项目组合选中且禁选
          if (that.defaultCheckedKeysP.indexOf(item.bhkitmcombiCode) !== -1) {
            item.disabled = true
            item.ifAfter = false
          } else {
            item.disabled = false
          }
          return item
        })
      e.children = list
      return e
    })
}

// 获取的已选套餐中的项目组合、危害因素项目组合、新添加的项目组合默认勾选
const defaultCheckKeys = that => {
  that.defaultCheckedKeysP = []
  that.defaultCheckedKeys = []
  const array = [],
    array1 = []
  that.duplicateList.map(item => {
    // 编辑的项目组合(非结算、合成通知单、单科录入、前置完成)
    // 危害因素中的项目组合非必检
    if (item.ifAfter || (item.ifHazard && !item.ifMust)) {
      array1.push(item.bhkitmcombiCode)
    } else {
      array.push(item.bhkitmcombiCode)
    }
  })
  that.defaultCheckedKeysP = [...new Set(array)]
  that.defaultCheckedKeys = [...new Set([...array, ...array1])]
}

// 返回项目组合列表
const bhkitmAndChgitmListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  data.some(e => {
    e.ifAfter = true
    e.settMethod = that.reservationSettMethod
    e.workInfoList = []
  })
  // 处理选择的所有项目组合展示
  handlerDuplicateList(that)
  // 左侧已选中的项目组合默认勾选
  defaultCheckKeys(that)
  // 所有项目组合层级处理
  that.portfolioList = handleTree(that, CommonJS.filterSexBhkitmList(data, that.sex, true), '')
  // 等价项目组合处理
  CommonJS.disabledPlanCombList(that, that.duplicateList, that.portfolioList)
  // 更新列表
  that.timeStamp = new Date().valueOf()
}

// 处理选择的所有项目组合展示
const handlerDuplicateList = that => {
  that.hazardList = []
  that.originalList = []
  that.checkList = []
  if (!that.duplicateList.length) return
  that.duplicateList.map(item => {
    // 后加的项目组合处理自定义选择的体检类型
    if (item.ifAfter) {
      item.peType = item.workInfoList.length ? item.workInfoList.map(val => `${val.peType}-${val.workState || ''}`) : []
      that.checkList.push(JSON.parse(JSON.stringify(item)))
    } else {
      that.originalList.push(JSON.parse(JSON.stringify(item)))
      that.hazardList.push(JSON.parse(JSON.stringify(item)))
    }
  })
  // 更新列表
  that.timeStamp = new Date().valueOf()
}
