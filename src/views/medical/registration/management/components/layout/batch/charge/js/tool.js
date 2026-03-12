import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import ToolA from '../../../../../js/tool'

// 获取收费项目列表
const chgitmAllList = that => {
  // 收费项目列表缓存
  that.$msApiCache.currencyCacheValue(that, '/npe/getChgitmAllList-1', true, CodeEnum.CHARGE_PROJECT.key, 'chgitmList', data => chgitmAllListSuccess(data, that))
}

/**
 * 批量增加收费项目
 * @param bhkIdList 体检信息ID集合
 * @param chgitmList 收费项目集合
 * @param rid 收费项目chgitmId settMethod 收费方式
 */
const batchAddBhkChgitList = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const params = {
    bhkIdList: that.bhkIdList,
    chgitmList: that.chgitmList,
  }
  that.$msSystem.postJson(that.api + '/npe/addBhkChgitmByBhkIdList-1', params, true, true, batchAddBhkChgitListSuccess, that.error, that)
}

/**
 * 批量删除收费项目
 * @param bhkIdList 体检信息ID集合
 * @param chgitmList 收费项目集合
 * @param rid 收费项目rid settMethod 收费方式
 */
const batchDelBhkChgitList = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const params = {
    bhkIdList: that.bhkIdList,
    chgitmIdList: that.chgitmList.map(item => item.chgitmId),
  }
  that.$msSystem.postJson(that.api + '/npe/delBhkChgitmListByBhkIdList-1', params, true, true, batchDelBhkChgitListSuccess, that.error, that)
}

// 获取选中的收费项目rid、settMethod集合
const getBhkitmChargeList = that => {
  that.chgitmList = []
  that.msForm.checkList.map(item => {
    that.chgitmList.push({
      chgitmId: item.rid,
      settMethod: item.settMethod,
      cnum: ~~item.cnum,
    })
  })
}

export default { chgitmAllList, batchAddBhkChgitList, batchDelBhkChgitList, getBhkitmChargeList }

// 获取的收费项目数据处理
const handleTree = (that, arr) => {
  let array = []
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
        list.push(arr[i])
      }
    }
    e.children = list
    array2.push(e)
  })
  return array
}

// 成功获取收费项目
const chgitmAllListSuccess = (data, that) => {
  const arr = data.map(e => {
    e.settMethod = CodeEnum.PAY_PREPAID.key
    e.agreeAmount = Number(e.amouMoney || 0)
    e.cnum = 1
    return e
  })
  if (that.chargeIndex === 0) {
    that.chargeList = handleTree(that, arr)
  }
  that.timeStamp = new Date().valueOf()
  // 删除
  if (that.chargeIndex === 1) return maxChgitmList(that, arr)
}

// 获取所选人员的所有收费项目最大集合-体检信息ID集合
const maxChgitmList = (that, arr) => {
  that.$store.commit('ROUTER_LOADING', true)
  const params = that.bhkIdList
  that.$msSystem.postJson(that.api + '/npe/maxChgitmListByBhkIdList-1', params, true, true, maxChgitmListSuccess, that.error, { that, arr })
}

// 选择人员最大收费项目集合
const maxChgitmListSuccess = (data, { that, arr }) => {
  if (data.type == '00') {
    that.$store.commit('ROUTER_LOADING', false)
    // 所选项目组合和所有项目组合匹配过滤
    const chargeList = handleTree(that, arr)
    that.chargeList = ToolA.matchDataList(chargeList, data.chgitmList)
  } else if (data.type == '99') {
    that.$store.commit('ROUTER_LOADING', false)
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 新增收费项目批量增加
const batchAddBhkChgitListSuccess = (data, that) => {
  if (data.type == '00') {
    that.chargeVisible = false
    that.$msSystem.message(`${data.mess}`, 'success')
  } else if (data.type == '99') {
    that.$store.commit('ROUTER_LOADING', false)
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 收费项目批量删除
const batchDelBhkChgitListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type == '00') {
    that.combVisible = false
    if (!data.failList || !data.failList.length) {
      that.$msSystem.message(`${data.mess}`, 'success')
    } else {
      that.$refs.layoutBatchFailure.setShow(2, data.failList)
    }
  } else if (data.type == '99') {
    that.combVisible = false
    that.$store.commit('ROUTER_LOADING', false)
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.combVisible = false
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
