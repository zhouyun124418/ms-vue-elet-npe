import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
// 比较缓存数据和当前数据是否有变化
const compareParameterConfig = that => {
  if (!that.msFormBack) return true
  // 缓存
  const obj1 = handlerSubmitData(that, that.msFormBack)
  // 当前
  const obj2 = handlerSubmitData(that, that.msForm)
  // 比较
  return that.$msSm.md5(JSON.stringify(obj2)) === that.$msSm.md5(JSON.stringify(obj1))
}
// 被锁定的 所有的按钮不能点击
const actionButtonDisabled = (that, comTag) => {
  if (comTag == null) {
    that.ifEdit = false
    that.layoutActionList.map((item, index) => {
      if (index !== 0) {
        item.disabled = true
        return item
      }
    })
    return
  }
  // 待主检、主检退回
  if (that.$refs.deptSearchIndex.deptSearchState == '6') {
    that.ifEdit = false
  } else {
    if (that.gwzjIsEnable == 0) {
      that.ifEdit = false
    } else {
      that.ifEdit = true
    }
  }

  that.layoutActionList.forEach(act => {
    if (comTag === CodeEnum.DGN_HGDFH.key || comTag === CodeEnum.DGN_QTDFH.key) {
      if (act.name === 'chex') {
        act.disabled = true
      } else {
        act.disabled = false
      }
    } else if (comTag === CodeEnum.DGN_HGZJWC.key || comTag === CodeEnum.DGN_QTZJWC.key || comTag === CodeEnum.DGN_ZJTH.key) {
      if (act.name === 'tg' || act.name === 'th' || act.name === 'bc') {
        act.disabled = true
      } else {
        act.disabled = false
      }
    } else {
      if (act.name === 'cx') {
        act.disabled = false
      } else {
        act.disabled = true
      }
    }
  })
  if (that.selectRow?.rid) {
    that.layoutActionList.forEach(item => {
      if (item.name == 'bctj') {
        item.disabled = false
      }
    })
  }
}

// 切换人员，获取详情数据
const getBhkPerson = (that, row) => {
  that.selectRow = row ? { ...row } : {}
  // 初始化列表
  initMsForm(that)
  that.$nextTick(function() {
    that.$refs.msForm.clearValidate(['advice'])
  })
  that.msForm.dgnId = ''
  that.msForm.empId = ''
  if (!row) {
    actionButtonDisabled(that, null)
    return
  }

  that.bhkId = row.rid
  that.msForm.empId = row.fkByEmpId.rid
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    dgnId: row.dgnId
  }
  that.$msSystem.get(that.api + '/npe/getDgnexmitmph-1', data, true, true, getBhkPersonSuccess, that.error, { that, row })
}

// 新增/修改主检公卫
const addPublicTest = (that, flag) => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  that.ifBatch = false
  that.exportPdfList = []
  const data = handlerSubmitData(that, that.msForm, flag)
  data.ifReviewPage = true
  that.$msSystem.postJson(that.api + '/npe/addOrModifyDgnexmitmph-1', data, true, true, addPublicTestSuccess, that.error, { that, flag })
}

// 批量撤销主检
const batchUndoPublic = (that, type) => {
  initSubmitDialog(that)
  if (that.batchSubmitDialog.dataSize > 0) {
    // 批量撤销提交
    that.batchUndo(type)
  }
}

// 撤销主检
const undoPublic = (that, type) => {
  return new Promise((resolve, reject) => {
    const data = {
      dgnId: that.personList[that.batchSubmitDialog.finishSize].dgnId,
      ifReserveJdgDat: type == 1 ? true : false
    }
    that.$msSystem.post(that.api + '/npe/revokeDgnexmitmph-1', data, true, true, res => {
      that.$store.commit('ROUTER_LOADING', false)
      if (res.type === '00') {
        resolve(res)
      } else {
        reject(res.mess)
      }
    })
  })
}

// 批量合格
const batchSubmitAction = that => {
  // 弹框列表初始化
  initSubmitDialog(that)
  if (that.batchSubmitDialog.dataSize > 0) {
    // 批量合格提交
    batchSubmit(that)
  }
}

// 公卫主检建议结论模板
const getDgnrecpraList = that => {
  that.$msSystem.get(that.api + '/npe/findParameterDgnrecpraList-1', {}, true, true, res => {
    if (res.type !== '00') {
      return that.$msSystem.message(res.mess, 'error')
    }
    // 过滤公卫主检结论建议模板和通用模板
    const list = res.parameterDgnrecpraList.filter(item => item.mhktpe == CodeEnum.PE_PUBLIC.key || item.mhktpe == CodeEnum.MAININSPECTION_TYPE_CURRENCY.key)
    that.proposalList = list
  })
}

// 获取疾病列表
const sicknesList = that => {
  that.$msApiCache.currencyCacheValue(that, '/npe/getAllBasicSicknesList-0', false, CodeEnum.SICKNESSES.key, 'sicknesList', data => {
    that.diseaseList = data.filter(e => e.ifChronic)
  })
}

// 获取选择的建议语句
const selectPublicAdviceWords = (that, multipleSelection) => {
  if (!multipleSelection.length) return
  let words = ''
  let flag = false // 是否复检
  if (multipleSelection) {
    multipleSelection.forEach((row, index) => {
      if (that.msForm.advice.indexOf(row.mhkadv) === -1) {
        if (index === multipleSelection.length - 1) {
          words += row.mhkadv
        } else {
          words += row.mhkadv + '\r\n'
        }
        if (row.mhkadvType === 3) flag = true
      }
    })
  }
  if (that.msForm.advice !== '' && that.msForm.advice !== undefined && that.msForm.advice !== null) {
    that.msForm.advice = that.msForm.advice + '\r\n' + words
  } else {
    that.msForm.advice = words
  }
  if (flag && !that.msForm.ifRhk) {
    that.msForm.ifRhk = true
    that.checkIfRhkBtn()
  }
}

// 处理提交数据
const handlerSubmitData = (that, msForm, flag) => {
  const data = {
    dgnId: msForm.dgnId || null,
    ifErr: msForm.ifErr || false,
    ifCdp: msForm.ifCdp || false,
    ifReview: msForm.ifReview || false,
    ifRefer: msForm.ifRefer || false,
    ifQsmoke: msForm.ifQsmoke || false,
    ifQdrink: msForm.ifQdrink || false,
    ifQeat: msForm.ifQeat || false,
    ifQphy: msForm.ifQphy || false,
    ifWeight: msForm.ifWeight || false,
    loseWeight: Number(msForm.loseWeight || 0),
    ifWaistline: msForm.ifWaistline || false,
    loseWaistline: Number(msForm.loseWaistline || 0),
    ifVacc: msForm.ifVacc || false,
    vacc: msForm.vacc || null,
    ifOth: msForm.ifOth || false,
    oth: msForm.oth || null,
    advice: msForm.advice || '',
    ifSubmit: flag || false,
    chronicList: msForm.chronicList || [],
    ifNormal: msForm.ifNormal,
    dgnSicknesList: msForm.dgnSicknesList || [],
    chkcsion: msForm.chkcsion,
    rhkDate: msForm.rhkDate,
    gwCombiIdList: msForm.gwCombiIdList || []
  }
  data.dgnSicknesList.forEach((item, i) => {
    item.num = i
  })
  return data
}

// 弹框确认
const comfirmChangeDeptResults = (that, message, callback, errCallback) => {
  that.$msSystem
    .windowTop()
    .vm.$confirm(`${message}`, '信息提示', {
      customClass: 'ms-message-box',
      iconClass: 'iconfont icon_td-Reconfirm-F',
      confirmButtonClass: 'ms-button ms-button-primary-28',
      cancelButtonClass: 'ms-button ms-button-secondary-28',
      confirmButtonText: '确认',
      showCancelButton: true,
      cancelButtonText: '取消',
      closeOnClickModal: false,
      type: 'warning'
    })
    .then(() => {
      callback()
    })
    .catch(() => {
      errCallback && errCallback()
    })
}

export default { compareParameterConfig, actionButtonDisabled, getBhkPerson, addPublicTest, batchUndoPublic, undoPublic, batchSubmitAction, getDgnrecpraList, sicknesList, selectPublicAdviceWords, handlerSubmitData, comfirmChangeDeptResults }

// 初始化页面数据
const initMsForm = that => {
  that.msForm.dgnId = ''
  that.msForm.bhkId = ''
  that.msForm.comTag = ''
  that.msForm.ifErr = null
  that.msForm.ifCdp = false
  that.msForm.ifReview = false
  that.msForm.ifRefer = false
  that.msForm.ifQsmoke = false
  that.msForm.ifQdrink = false
  that.msForm.ifQeat = false
  that.msForm.ifQphy = false
  that.msForm.ifWeight = false
  that.msForm.loseWeight = ''
  that.msForm.ifWaistline = false
  that.msForm.loseWaistline = ''
  that.msForm.ifVacc = false
  that.msForm.vacc = ''
  that.msForm.ifOth = false
  that.msForm.oth = ''
  that.msForm.advice = ''
  that.msForm.chronicList = []
  that.msForm.dgnSicknesList = []
  that.msForm.chkcsion = ''
  that.msForm.rhkDate = ''
  that.msForm.gwCombiIdList = []
  that.msForm.noQualCombiCodeList = []
  that.msForm.ifRhk = false
  that.ifWatchMark = true
  that.sex = ''
  // 选中的疾病信息
  that.sickInfo = {}
  that.selectSicknes = {}
  // 选中疾病的index
  that.sickIndex = -1
  that.allConcDetailList = []
  that.chkcsionBackup = ''
  that.ifEdit = false
}

// 获取人员
const getBhkPersonSuccess = (data, { that, row }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    const dgn = data.dgnexmitmph || {}
    // 是否需要重新主检
    that.ifRefresh = data.ifRefresh
    that.msForm = Object.assign(that.msForm, dgn)
    that.msForm.ifRhk = !!dgn.rhkDate
    that.msForm.advice = dgn.advice || ''
    const bhkitmcombiCodeList = dgn.gwCombiCodeList || []
    that.msForm.noQualCombiCodeList = dgn.rhkCombiCodeList || []
    that.allConcDetailList = dgn.allConcDetailList || []
    that.chkcsionBackup = dgn.oldChkcsion
    // 设置疫苗接种数据回显
    that.$nextTick(() => {
      that.$refs['vaccinationSelectRef']?.setInput(dgn.vacc)
    })
    that.msForm.dgnSicknesList = !dgn.dgnSicknesList.length ? data.deptSickList : dgn.dgnSicknesList
    that.msForm.dgnSicknesList.forEach(item => {
      if (item.ifFocus === undefined) {
        that.$set(item, 'ifFocus', false)
      } else {
        that.$set(item, 'ifFocus', item.ifFocus)
      }
    })
    that.msForm.ifNormal = dgn.ifNormal !== undefined ? dgn.ifNormal : that.deptSearchState === 1 ? true : false
    actionButtonDisabled(that, dgn.comTag)
    // 缓存
    cacheOldFormData(that, that.ifEdit)
    that.$nextTick(() => {
      that.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList(bhkitmcombiCodeList)
      that.changeRhkItems()
      that.$refs.sicknessIndex.setEchoCheckDataCodeList(that.msForm.dgnSicknesList.map(item => item.sicknesCode))
      if (that.sortable) {
        that.sortable.getRectList()
      } else {
        that.initSortable()
      }
    })
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 提交成功
const addPublicTestSuccess = (data, { that, flag }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$msSystem.message('保存成功', 'success')
    that.editingMark = false
    if (flag && that.isTg) {
      that.reviewDgnWelfareComTagOne(1)
      that.isTg = false
    } else {
      that.eventSearch()
    }
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 批量合格
const batchSubmit = that => {
  const person = that.personList[that.batchSubmitDialog.finishSize]
  if (person) {
    const data = {
      dgnIdList: person.dgnId
    }
    that.$msSystem.post(that.api + '/npe/batchAddOrModifyDgnexmitmph-1', data, true, true, batchSubmitSuccess, that.error, { that, person })
  }
}

// 批量合格提交成功
const batchSubmitSuccess = (data, { that, person }) => {
  if (data.type === '00') {
    that.batchSubmitDialog.finishSize++
    that.batchSubmitDialog.successSize++
    if (that.batchSubmitDialog.finishSize < that.batchSubmitDialog.dataSize) {
      batchSubmit(that)
    }
  } else {
    that.batchSubmitDialog.finishSize++
    if (that.batchSubmitDialog.finishSize < that.batchSubmitDialog.dataSize) {
      batchSubmit(that)
    }
  }
}
// 缓存历史数据
const cacheOldFormData = (that, flag) => {
  that.msFormBack = JSON.parse(JSON.stringify(handlerSubmitData(that, that.msForm, flag)))
  that.editingMark = false
  // that.ifEdit = flag
}

// 弹框数据初始化
const initSubmitDialog = that => {
  that.batchSubmitDialog.visible = true
  that.batchSubmitDialog.dataSize = that.personList.length || 0
  that.batchSubmitDialog.finishSize = 0
  that.batchSubmitDialog.successSize = 0
  // 错误数据初始化
  that.errorList = []
}
