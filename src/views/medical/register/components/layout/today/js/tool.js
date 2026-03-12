// 获取今日登记数据
const toDayBhkList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  let data = {
    currentPage: that.currentPage,
    pageSize: 18,
    enterpriseLike: that.msForm.enterpriseLike || null,
    bhkCodeLike: that.msForm.bhkCodeLike || null,
    examinerNameLike: that.msForm.examinerNameLike || null,
  }
  that.$msSystem.get(that.api + '/npe/getToDayBhkList-1', data, true, true, toDayBhkListSuccess, that.error, that)
}

// 列选项
const tableHeaderTodayList = () => {
  return [
    { prop: 'bhkCode', label: '体检编号', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, showTooltip: false },
    { prop: 'personName', label: '人员姓名', width: '80', minWidth: '80', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'workInfoList', label: '体检类型', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'bhkschNames', label: '套餐名称', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'crptName', label: '企业名称', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, showTooltip: true },
  ]
}

export default { toDayBhkList, tableHeaderTodayList }

// 获取今日登记数据成功
const toDayBhkListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.dataList = data.empList
    that.total = data.empCount
    that.pageSize = data.pageSize
    that.times = new Date().valueOf()
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
