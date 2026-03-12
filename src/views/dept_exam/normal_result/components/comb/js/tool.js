import { CodeEnum } from '@/assets/js/enum.js'
// 获取项目组合列表
const bhkitmAndChgitmList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(
    `${that.api}/npe/getDeptAddBhkitmcombiList-1`,
    { bhkId: that.bhkIdList[0], deptId: that.deptId },
    true,
    true,
    data => {
      if (data.type == '00') {
        that.$store.commit('ROUTER_LOADING', false)
        that.portfolioList = data.bhkitmcombiList
        that.portfolioList.forEach(item => {
          if (item.children && item.children.length > 0) {
            item.children.forEach(child => {
              child.settMethod = CodeEnum.PAY_PREPAID.key
            })
          }
        })
        that.timeStamp = new Date().valueOf()
      } else if (data.type == '99') {
        that.$store.commit('ROUTER_LOADING', false)
        that.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        that.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    () => {
      that.$store.commit('ROUTER_LOADING', false)
    },
    that
  )
}
/**
 * 批量增加项目组合
 * @param bhkIdList 体检信息ID集合
 * @param bhkitmcombiList 项目组合集合
 * @param rid 项目组合rid settMethod 收费方式
 */
const batchAddCombiList = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const params = {
    bhkIdList: that.bhkIdList,
    bhkcombiList: that.bhkitmcombiList,
    newBarCode: that.newBarCode,
    ifChangeTotal: true,
    ifSubject: true
  }
  that.$msSystem.postJson(`${that.api}/npe/addBhkBhkitmcombiListByBhkIdList-1`, params, true, true, batchAddCombiListSuccess, that.error, that)
}
/**
 * 批量删除项目组合
 * @param bhkIdList 体检信息ID集合
 * @param bhkitmcombiList 项目组合集合
 * @param rid 项目组合rid settMethod 收费方式
 */
const batchDelCombiList = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const params = {
    bhkIdList: that.bhkIdList,
    bhkitmcombiIdList: that.bhkitmcombiList.map(item => item.bhkitmcombiId),
    ifChangeTotal: that.ifChangeTotal
  }
  that.$msSystem.postJson(`${that.api}/npe/delBhkBhkitmcombiListByBhkIdList-1`, params, true, true, batchDelCombiListSuccess, that.error, that)
}
// 获取选中的项目组合rid、settMethod集合
const getBhkitmcombiList = that => {
  that.bhkitmcombiList = []
  that.checkList.map(item => {
    that.bhkitmcombiList.push({
      bhkitmcombiId: item.rid,
      settMethod: item.settMethod
    })
  })
}
export default { bhkitmAndChgitmList, batchAddCombiList, batchDelCombiList, getBhkitmcombiList }
// 获取的项目组合数据处理
const handleTree = (that, arr) => {
  return arr
    .filter(e => e.upBhkitmcombiCode == e.bhkitmcombiCode || !e.upBhkitmcombiCode)
    .map(e => {
      const list = arr
        .filter(e => e.upBhkitmcombiCode !== e.bhkitmcombiCode)
        .filter(item => e.bhkitmcombiCode == item.upBhkitmcombiCode)
        .map(item => {
          that.$set(item, 'disabled', false)
          return item
        })
      e.children = list
      return e
    })
}
// 获取所选人员的所有项目组合最大集合-体检信息ID集合
const maxBhkitmcombiList = (that, bhkimList) => {
  that.$store.commit('ROUTER_LOADING', true)
  const params = that.bhkIdList
  that.$msSystem.postJson(that.api + '/npe/maxBhkitmcombiListByBhkIdList-1', params, true, true, maxBhkitmcombiListSuccess, that.error, { that, bhkimList })
}
// 选择人员最大项目组合集合
const maxBhkitmcombiListSuccess = (data, { that, bhkimList }) => {
  if (data.type == '00') {
    that.$store.commit('ROUTER_LOADING', false)
    // 所选项目组合和所有项目组合匹配过滤
    // const portfolioList = handleTree(that, bhkimList)
    that.portfolioList = bhkimList
    // 更新列表
    that.timeStamp = new Date().valueOf()
  } else if (data.type == '99') {
    that.$store.commit('ROUTER_LOADING', false)
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}
// 返回项目组合列表
const bhkitmAndChgitmListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  that.originalList = data
  // 新增
  if (that.combIndex === 0) {
    data.some(e => {
      e.settMethod = CodeEnum.PAY_PREPAID.key
    })
    // 所有项目组合层级处理
    that.portfolioList = handleTree(that, data)
  }
  // 更新列表
  that.timeStamp = new Date().valueOf()
  // 删除
  if (that.combIndex === 1) return maxBhkitmcombiList(that, data)
}
// 新增项目组合批量增加
const batchAddCombiListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  that.combVisible = false
  if (data.type == '00') {
    if (!data.failList || !data.failList.length) {
      that.$msSystem.message(`${data.mess}`, 'success')
      return
    } else {
      // that.$refs.layoutBatchFailure.setShow(1, data.failList)
    }
  } else if (data.type == '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
// 项目组合批量删除
const batchDelCombiListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  that.combVisible = false
  if (data.type == '00') {
    if (!data.failList || !data.failList.length) {
      that.$msSystem.message(`${data.mess}`, 'success')
      return
    } else {
      // that.$refs.layoutBatchFailure.setShow(0, data.failList)
    }
  } else if (data.type == '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
