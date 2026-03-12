import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'

// 验证值是否为空
const verifyIsBlank = value => {
  if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
    return true
  }
  return false
}

// 排序
const compare = (key1, key2) => {
  return function(a, b) {
    let value1 = a[key1]
    let value2 = b[key1]
    if (value1 && value2 && value1 === value2) {
      value1 = a[key2]
      value2 = b[key2]
      const c = value1 > value2
      return c ? 1 : -1
    }
    const c = value1 > value2
    return c ? -1 : 1
  }
}

// 工具栏按钮控制
const controlBtn = that => {
  for (let i = 0, len = that.layoutActionList.length; i < len; i++) {
    if (that.layoutActionList[i].name === 'hc') {
      that.$set(that.layoutActionList[i], 'disabled', that.tab === 1 ? true : that.detailIndex.checkList && that.detailIndex.checkList.checkList && that.detailIndex.checkList.checkList.length === 0)
    }
    if (that.layoutActionList[i].name === 'chex') {
      if (that.detailIndex.chgdhx && that.detailIndex.chgdhx.ifSett) {
        that.$set(that.layoutActionList[i], 'disabled', true)
      } else {
        that.$set(that.layoutActionList[i], 'disabled', !that.detailIndex.chgdhx || !that.detailIndex.chgdhx.rid)
      }
    }
    if (that.layoutActionList[i].name === 'dy') {
      that.$set(that.layoutActionList[i], 'disabled', !that.detailIndex.chgdhx || !that.detailIndex.chgdhx.rid)
    }
  }
}

// 查询通知单人员列表
const searchNoticeBhkList = (that, currentPage, clear) => {
  if (that.routerLoading) return
  const data = {
    currentPage: currentPage,
    bhkCode: that.msForm.bhkCode || null,
    peType: that.msForm.peType,
    perCrptIds: that.msForm.perCrptIds || null,
    workCrptIds: that.msForm.workCrptIds || null,
    bhkschIdList: that.msForm.bhkschIdList,
    rcdDateStart: (that.msForm.rcdDateArr && that.msForm.rcdDateArr.dateStart) || null,
    rcdDateEnd: (that.msForm.rcdDateArr && that.msForm.rcdDateArr.dateEnd) || null,
    workState: that.msForm.peType !== CodeEnum.PE_PROFESSIONAL.key ? null : that.msForm.workState || null,
    orgName: that.msForm.orgName,
    rmk: that.msForm.rmk || null
  }
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(that.api + '/npe/getNoticeBhkList-1', data, true, true, searchNoticeBhkListSuccess, that.error, { that, clear })
}

// 列表全选查询
const noticeBhkList = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    currentPage: null,
    bhkCode: that.msForm.bhkCode || null,
    peType: that.msForm.peType || null,
    crptId: that.msForm.crptId || null,
    bhkschIdList: that.msForm.bhkschIdList,
    rcdDateStart: (that.msForm.rcdDateArr && that.msForm.rcdDateArr.dateStart) || null,
    rcdDateEnd: (that.msForm.rcdDateArr && that.msForm.rcdDateArr.dateEnd) || null,
    workState: that.msForm.peType !== CodeEnum.PE_PROFESSIONAL.key ? null : that.msForm.workState || null,
    orgName: that.msForm.orgName
  }
  that.$msSystem.postJson(that.api + '/npe/getNoticeBhkList-1', data, true, true, noticeBhkListSuccess, that.error, that)
}

// 获取全选信息详情查询
const noticeBhkListInfo = that => {
  const respose = {
    ridList: that.checkList.map(e => e.rid)
  }
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(that.api + '/npe/getNoticeBhkInfoNew-1', respose, true, true, noticeBhkListInfoSuccess, that.error, that)
}

// 获取选中数据集合
const getCheckDataList = that => {
  that.checkList = that.$refs[that.checkboxRef] && that.$refs[that.checkboxRef].getCheckDataList()
}

// 通知单详情
const getChgdhxInfo = (that, info) => {
  if (that.routerLoading) return
  that.msForm2.chgdhxcod = info.chgdhxcod || ''
  that.msForm2.agreeAmount = info.agreeAmount || 0
  that.msForm2.amoutReceivable = info.amoutReceivable || 0
  that.msForm2.payUnit = info.payUnit || ''
  that.msForm2.rmk = info.rmk || ''
  if (!info.rid) return
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getChgdhx-1', { rid: info.rid }, true, true, getChgdhxInfoSuccess, that.error, that)
}

// 详情数据初始化
const initDate = that => {
  that.infoKey++
  that.payCostUnitList = []
  that.showBhkchgList = []
  that.msForm2.payUnit = ''
  that.msForm2.agreeAmount = 0
  that.msForm2.amoutReceivable = 0
  that.msForm2.reduAmount = 0
  that.msForm2.benchPrice = 0
  that.msForm2.cnum = 0
  that.msForm2.chgdhxBhkList = []
  that.msForm2.chgdhxsubList = []
  that.msForm2.bhkchgIdList = []
  that.$nextTick(() => {
    that.$refs.selectBusinessInputRef.setDataList([])
    that.$refs.selectBusinessInputRef.setInput('')
    that.$refs.msForm2.clearValidate(['payUnit'])
  })
  const obj = that.detailIndex.checkList || []
  if (Array.isArray(obj) && !obj.length) return
  obj.checkList.map(item => {
    that.msForm2.chgdhxBhkList.push({
      fkByBhkId: { rid: item.rid }
    })
  })
  // 企业
  that.payCostUnitList = obj.payCostUnitList
  const chgList = obj.chgList.filter(e => e.ifDetail)
  chgList.forEach(item => {
    that.msForm2.bhkchgIdList.push(...item.bhkchgIdList)
    let agreeAmount = 0
    // 求和
    that.msForm2.cnum = parseInt(that.msForm2.cnum) + parseInt(item.cnum)
    that.msForm2.benchPrice = new BigNumber(that.msForm2.benchPrice).plus(new BigNumber(item.benchPrice)).toFixed(2)
    const oneAgreeAmount = new BigNumber(item.progAgreeAmount || 0)
    item.agreeAmount = oneAgreeAmount.toFixed(2)
    that.msForm2.agreeAmount = new BigNumber(that.msForm2.agreeAmount).plus(new BigNumber(oneAgreeAmount)).toFixed(2)
    that.msForm2.amoutReceivable = new BigNumber(that.msForm2.amoutReceivable).plus(new BigNumber(item.amoutReceivable)).toFixed(2)
    that.msForm2.reduAmount = new BigNumber(that.msForm2.reduAmount).plus(new BigNumber(item.reduAmount)).toFixed(2)
    agreeAmount = new BigNumber(agreeAmount).plus(new BigNumber(oneAgreeAmount)).toFixed(2)
    that.$set(item, 'agreeAmount', agreeAmount)
  })
  that.$nextTick(() => {
    that.$refs.selectBusinessInputRef.setDataList(that.payCostUnitList)
    if (that.payCostUnitList.length > 0) {
      that.msForm2.payUnit = that.payCostUnitList[0].crptName
      that.$refs.selectBusinessInputRef.setInput(that.payCostUnitList[0].crptName)
    }
    that.$refs.msForm2.clearValidate(['payUnit'])
  })
  // 通知单人员详情展示数据处理
  showDetailList(that, obj.chgList || [])
  // 展示合计/明细
  that.showSum()
}

export default { verifyIsBlank, compare, controlBtn, searchNoticeBhkList, noticeBhkList, noticeBhkListInfo, getCheckDataList, getChgdhxInfo, initDate }

// 列表查询
const searchNoticeBhkListSuccess = (data, { that, clear }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.total = data.count
    that.pageSize = data.pageSize
    if (!verifyIsBlank(that.msForm.bhkCode)) {
      if (noticeBhkList.length === 0) {
        that.$msSystem.message('未查询到人员信息  ', 'warning')
      }
    }
    // 清除体检编号
    if (that.msForm.bhkCode) {
      that.msForm.bhkCode = ''
      const dataList = data.noticeBhkList || []
      dataList.map(e => {
        e.selected = 1
        e.checked = true
      })
      // 去重
      that.noticeBhkList = handlerUnquie(
        [...that.noticeBhkList, ...dataList].filter(e => e.selected === 1),
        'rid'
      )
      that.noticeBhkList.sort(compare('selected', 'bhkCode'))
      that.checkboxChange(data.noticeBhkList[0], true)
      // 隐藏全选按钮
      that.setShow(false)
    } else {
      that.$refs[that.checkboxRef] && that.$refs[that.checkboxRef].setDataList(that.noticeBhkList, data.noticeBhkList, data.noticeBhkList, clear)
      // 显示全选按钮
      that.setShow(true)
    }
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 列表全选查询
const noticeBhkListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$refs[that.checkboxRef] && that.$refs[that.checkboxRef].setAllDataList(that.noticeBhkList, data.noticeBhkList)
    // 清除体检编号
    if (that.msForm.bhkCode) {
      that.msForm.bhkCode = ''
    }
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 成功获取详情
const noticeBhkListInfoSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.chgdhxDetail = {
      checkList: that.checkList,
      chgList: data.chgList,
      payCostUnitList: handlerUnquie(data.crptList || [], 'crptName') || []
    }
    that.$emit('selectCheckList', that.chgdhxDetail)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 处理缴费单位（去重）
const handlerUnquie = (list, key) => {
  if (!list.length) return
  const newTemp = []
  for (let i = 0; i < list.length; i++) {
    const index = newTemp.findIndex(item => item[key] === list[i][key])
    if (index === -1) {
      newTemp.push(list[i])
      continue
    }
  }
  return newTemp
}

// 通知单详情
const getChgdhxInfoSuccess = (data, that) => {
  if (data.type === '00') {
    const chgdhx = data.chgdhx
    that.msForm2.agreeAmount = chgdhx.agreeAmount
    that.msForm2.amoutReceivable = chgdhx.amoutReceivable
    that.msForm2.benchPrice = chgdhx.benchPrice
    const bhkList = chgdhx.bhkList
    that.personalList = []
    if (!verifyIsBlank(bhkList)) {
      bhkList.forEach(item => {
        let agreeAmount = 0
        item.bhkchgList.forEach(bhkchg => {
          const oneAgreeAmount = new BigNumber(bhkchg.progAgreeAmount || 0)
          agreeAmount = new BigNumber(agreeAmount).plus(oneAgreeAmount).toFixed(2)
        })
        that.personalList.push({
          bhkCode: item.bhkCode,
          empInfo: { personName: item.fkByEmpId.personName },
          rcdDate: item.rcdDate,
          bhkschList: item.bhkschList,
          bhkchgList: item.bhkchgList,
          agreeAmount: agreeAmount
        })
      })
    }
    that.showBhkchgList = chgdhx.chgdhxsubList
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 通知单人员详情展示
const showDetailList = (that, checkBhkchgList) => {
  that.showPrintDetailList = []
  that.notShowPrintDetailList = []
  checkBhkchgList.map(item => {
    if (item.ifDetail) {
      that.showPrintDetailList.push({
        fkByChgitmId: { rid: item.chgitmId, chgitmName: item.chgitmName },
        benchPrice: item.benchPrice,
        cnum: item.cnum,
        agreeAmount: item.agreeAmount || item.progAgreeAmount,
        amoutReceivable: item.amoutReceivable,
        reduDiscnt: 0,
        ifDetail: item.ifDetail,
        reduAmount: item.reduAmount,
        bhkchgIdList: item.bhkchgIdList
      })
    } else {
      that.notShowPrintDetailList.push({
        fkByChgitmId: { rid: item.chgitmId, chgitmName: item.chgitmName },
        benchPrice: item.benchPrice,
        cnum: item.cnum,
        agreeAmount: item.agreeAmount || item.progAgreeAmount,
        amoutReceivable: item.amoutReceivable,
        reduDiscnt: 0,
        ifDetail: item.ifDetail,
        reduAmount: item.reduAmount,
        bhkchgIdList: item.bhkchgIdList,
        peType: item.peType
      })
    }
  })
}

// 体检信息详情查询
const noticeBhkInfo = (that, row) => {
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    rid: row.rid
  }
  that.$msSystem.get(that.api + '/npe/getNoticeBhkInfo-1', data, true, true, noticeBhkInfoSuccess, that.error, { that, row })
}

// 体检信息详情查询
const noticeBhkInfoSuccess = (data, { that, row }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    row.bhkschList = data.bhk.bhkschList || []
    row.bhkchgList = data.bhk.bhkchgList || []
    row.bhkchgList.forEach(item => {
      item.peType = row.peType
    })
    const index = that.checkList.findIndex(e => e.rid === row.rid)
    that.checkList[index] = row
    // that.noticeBhkList.sort(that.compare('selected', 'bhkCode'))
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
