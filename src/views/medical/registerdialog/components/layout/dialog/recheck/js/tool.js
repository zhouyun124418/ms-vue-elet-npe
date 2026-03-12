// 预约列选项
const tableHeaderBeBhkList = () => {
  return [
    { prop: 'appoPeDate', label: '预约体检日期', width: '105', minWidth: '105', headerAlign: 'center', align: 'center', resizable: true, showTooltip: false },
    { prop: 'peType', label: '体检类型', minWidth: '80', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'workCrptName', label: '企业名称', width: '110', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'bhkschList', label: '体检套餐', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true }
  ]
}

// 复检列选项
const tableHeaderBhkList = () => {
  return [
    { prop: 'peDate', label: '上次体检日期', width: '105', minWidth: '105', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false },
    { prop: 'peType', label: '体检类型', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true, showTooltip: true },
    { prop: 'workCrptName', label: '企业名称', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true },
    { prop: 'bhkitmcombiList', label: '复检项目', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true }
  ]
}
// 延期列选项
const tableHeaderDelayList = () => {
  return [
    { prop: 'peDate', label: '上次体检日期', width: '105', minWidth: '105', headerAlign: 'center', align: 'left', resizable: true, showTooltip: false },
    { prop: 'peType', label: '体检类型', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true, showTooltip: true },
    { prop: 'bhkitmcombiList', label: '延期项目', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true, showTooltip: true }
  ]
}

// 复检项目显示
const bhkitmcombiList = bhkitmcombiList => {
  if (!bhkitmcombiList || (bhkitmcombiList && !bhkitmcombiList.length)) return ''
  return bhkitmcombiList.map(e => e.bhkitmcombiName).join('、')
}

// 复检信息列表多选（勾选控制）
const checkedControl = (that, row) => {
  // 勾选
  const checkedList = that.rhkList.filter(item => item.checked)
  const checkedRidList = []
  const rhkCheckedList = []
  checkedList.map(item => {
    checkedRidList.push(item.rhkId)
    rhkCheckedList.push(item.ftBhkId)
  })
  const index = that.rhkList.findIndex(item => item.rhkId === row.rhkId)
  if (!checkedList.length) {
    that.$set(row, 'checked', true)
    that.rhkList[index].checked = true
    // 延期信息和复检信息互斥
    // accordingDelayListNon(that)
    return
  }
  // 取消勾选
  if (checkedList.length && checkedRidList.indexOf(row.rhkId) !== -1) {
    that.$set(row, 'checked', false)
    that.rhkList[index].checked = false
    return
  }
  // 同一条初检记录（复检记录-控制勾选）
  accordingRhkListNon(that, row, checkedList, rhkCheckedList)
  // 延期信息和复检信息互斥
  // accordingDelayListNon(that)
}

// 延期信息和复检信息互斥
const checkedDelayControl = (that, row) => {
  const checkedList = that.rhkList.filter(item => item.checked)
  if (!checkedList.length) return
  // 同一条初检记录、体检类型一致（控制勾选）
  const idx = checkedList.findIndex(e => e.ftBhkId === row.ftBhkId && e.peType === row.peType)
  if (idx === -1) {
    checkedList.map(e => {
      that.$set(e, 'checked', false)
    })
  } else {
    checkedList.map((e, index) => {
      if (index === idx) return
      that.$set(e, 'checked', false)
    })
  }
}

// 获取选中的
const handlerCheckDataList = that => {
  that.rhkCheckedList = []
  that.rhkList.map(item => {
    if (item.checked) {
      that.rhkCheckedList.push(item)
    }
  })
}

export default { tableHeaderBeBhkList, tableHeaderBhkList, tableHeaderDelayList, bhkitmcombiList, checkedControl, checkedDelayControl, handlerCheckDataList }

// 是否是同一条初检记录（复检）
const accordingRhkListNon = (that, row, checkedList, rhkCheckedList) => {
  for (let i = 0; i < checkedList.length; i++) {
    if (rhkCheckedList.indexOf(row.ftBhkId) === -1) {
      that.$set(row, 'checked', true)
      that.$set(checkedList[i], 'checked', false)
    } else if (rhkCheckedList.indexOf(row.ftBhkId) !== -1) {
      that.$set(row, 'checked', true)
    }
  }
}

// 复检+延期 延期记录不能与预约记录同时选择，可以与同一条初检的复检记录同时选择（体检类型一致）
const accordingDelayListNon = that => {
  const checkedList = that.rhkList.filter(item => item.checked)
  if (!that.delayList.length) return
  const res = that.delayList.find(e => e.delayId === that.selectDelayRid)
  if (!res) return
  const idx = checkedList.findIndex(e => e.ftBhkId === res.ftBhkId && e.peType === res.peType)
  if (idx === -1) {
    that.selectDelayRid = ''
    that.selectDelayRow = {}
  }
}
