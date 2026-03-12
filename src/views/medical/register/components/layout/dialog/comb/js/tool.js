import { CodeEnum } from '@/assets/js/enum.js'
import CommonJS from '@/views/medical/js/common.js'
import ToolsR from '@/views/medical/register/js/tool.js'

// 必检项目组合
const tableMustHeaderList = () => {
  return [{ prop: 'bhkitmcombiName', label: '必检项目组合', minWidth: '270', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false }]
}

// 选检项目组合
const tableSelectHeaderList = () => {
  return [{ prop: 'bhkitmcombiName', label: '选检项目组合', minWidth: '270', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false }]
}

// 列选项
const tableHeaderDiaCombList = () => {
  return [
    { prop: 'bhkitmcombiName', label: '项目组合', width: '300', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false },
    { prop: 'settMethod', label: '收费方式', width: '105', minWidth: '105', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false },
    { prop: 'peType', label: '体检类型', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true }
  ]
}

// 获取项目组合列表
const bhkitmAndChgitmList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msApiCache.currencyCacheValue(that, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList', data => bhkitmAndChgitmListSuccess(data, that))
}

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
  if (!that.workInfoList.length) {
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

// 获取非套餐内的项目组合
const portfolioList = that => {
  const arr = []
  const tempCheckList = that.allSeclectList.filter(item => item.ifAfter)
  // 后加的项目组合是否是套餐中的项目组合
  const checkList = CommonJS.addPackageBhkids(that, that.bhkschList, tempCheckList, that.$store.state.Register.registerChgitm.bhkchgList, that.$store.state.Register.registerChgitm.nonMiffeList, 'REGISTER_BHKITMCOMBI', 'REGISTER_CHGITM')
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
      ifSchDel: false,
      ifAfter: item.ifAfter,
      ifSett: item.ifSett,
      ifChgdhx: item.ifChgdhx,
      ifExve: item.ifExve,
      ifCollection: item.ifCollection,
      ifMust: item.ifMust,
      ifImportant: item.ifImportant,
      ifBeReplaced: false,
      ifEqu: item.ifEqu,
      ifBeEqu: false
    }
    arr.push(obj)
  })
  // 判断数据与vuex中的是否相同
  if (!CommonJS.bhkSchListSame(that, that.afterList, arr)) {
    // 设置veux中后加项目组合
    that.$store.commit('REGISTER_BHKITMCOMBI', {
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
    that.$store.commit('REGISTER_BHKITMCOMBI', {
      hazardsList: newHazardList
    })
  }
}

// 处理复检的项目组合
const editRhkList = that => {
  if (!that.rhkList.length) return
  // 处理删除的危害因素项目组合
  const rhkList = that.originalList.filter(item => !item.ifAfter)
  // 处理收费方式的改变
  const newArr = JSON.parse(JSON.stringify(that.allSeclectList))
  rhkList.map(item => {
    const obj = newArr.find(e => e.bhkitmcombiCode === item.bhkitmcombiCode)
    if (obj) {
      item.settMethod = obj.settMethod
    }
  })
  // 判断数据与vuex中的是否相同
  if (!CommonJS.bhkSchListSame(that, that.rhkList, rhkList)) {
    // 设置vuex中通过危害因素和在岗状态获取的项目组合
    that.$store.commit('REGISTER_BHKITMCOMBI', {
      rhkList: rhkList
    })
  }
}

export default { tableMustHeaderList, tableSelectHeaderList, tableHeaderDiaCombList, bhkitmAndChgitmList, getSelectTypeList, portfolioList, editHazardsList, editRhkList }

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

// 获取的已选套餐中的项目组合、危害因素项目组合、替换的项目组合、新添加的项目组合默认勾选
const defaultCheckKeys = that => {
  that.defaultCheckedKeysP = []
  that.defaultCheckedKeys = []
  const array = [],
    array1 = []
  that.duplicateList.map(item => {
    // 编辑的项目组合(非结算、合成通知单、单科录入、前置完成)、危害因素中带出的项目组合非必检的也可以删除
    // (item.ifAfter || (item.ifHazard && !item.ifMust)) && !item.ifSett && !item.ifChgdhx && !item.ifExve && !item.ifCollection
    if (!item.ifReplace && !item.ifSett && !item.ifChgdhx && !item.ifExve && !item.ifCollection && !that.registerIfDgn) {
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
    e.settMethod = that.registerAddSettMethod
    e.workInfoList = []
  })
  // 处理选择的所有项目组合展示
  handlerDuplicateList(that)
  // 左侧已选中的项目组合默认勾选
  defaultCheckKeys(that)
  // 所有项目组合层级处理
  that.portfolioList = handleTree(that, ToolsR.filterSexBhkitmList(data), '')
  // 等价项目组合处理
  CommonJS.disabledPlanCombList(that, that.duplicateList, that.portfolioList)
  // 更新列表
  that.timeStamp = new Date().valueOf()
}

// 处理选择的所有项目组合展示
const handlerDuplicateList = that => {
  that.originalList = []
  that.checkList = []
  if (!that.duplicateList.length) return
  that.duplicateList.map(item => {
    // 后加的项目组合处理自定义选择的体检类型
    if (item.ifAfter) {
      item.peType = item.workInfoList.length ? item.workInfoList.map(val => `${val.peType}-${val.workState || ''}`) : []
      that.checkList.push(JSON.parse(JSON.stringify(item)))
    } else if (!item.ifSchDel) {
      that.originalList.push(JSON.parse(JSON.stringify(item)))
    }
  })
  // 更新列表
  that.timeStamp = new Date().valueOf()
}
