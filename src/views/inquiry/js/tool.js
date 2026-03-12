import { CodeEnum } from '@/assets/js/enum.js'
// md5计算器，用来辅助判断msForm有没有修改，需要去除额外添加的动态字段
const msFormMd5 = that => {
  const msFormCopy = JSON.parse(JSON.stringify(that.msForm))
  // 职业史
  prfhstClearList(msFormCopy.prfhstList)
  // 放射职业史
  emitprfhstClearList(msFormCopy.emitprfhstList)
  // 既往病史
  exmhstClearList(msFormCopy.exmhstList)
  // 职业病史
  exmhstJobClearList(msFormCopy.exmhstJobList)
  // 症状/自觉症状
  ptnsymrcdClearList(msFormCopy.ptnsymrcdList)
  // 婚姻史
  marriageClearList(msFormCopy.marriageList)
  // 返回md5
  return that.$msSm.md5(JSON.stringify(msFormCopy))
}

// 职业史清除多余参数
const prfhstClearList = prfhstList => {
  for (let i = 0, length = prfhstList.length; i < length; i++) {
    delete prfhstList[i].uid
    delete prfhstList[i].workTypeRef
    delete prfhstList[i].expoHazardsRef
    delete prfhstList[i].fhcsRef
  }
}

// 放射职业史清除多余参数
const emitprfhstClearList = emitprfhstList => {
  for (let i = 0, length = emitprfhstList.length; i < length; i++) {
    delete emitprfhstList[i].uid
    delete emitprfhstList[i].workTypeRef
    delete emitprfhstList[i].prfraysrtRef
    delete emitprfhstList[i].fhcsRef
  }
}

// 既往病史清除多余参数
const exmhstClearList = exmhstList => {
  for (let i = 0, length = exmhstList.length; i < length; i++) {
    delete exmhstList[i].uid
    delete exmhstList[i].hstRef
    delete exmhstList[i].hstlpsRef
  }
}

// 职业病史清除多余参数
const exmhstJobClearList = exmhstJobList => {
  for (let i = 0, length = exmhstJobList.length; i < length; i++) {
    delete exmhstJobList[i].uid
    delete exmhstJobList[i].hstRef
    delete exmhstJobList[i].hstlpsRef
  }
}

// 症状/自觉症状清除多余参数
const ptnsymrcdClearList = ptnsymrcdList => {
  for (let i = 0, length = ptnsymrcdList.length; i < length; i++) {
    delete ptnsymrcdList[i].symptomName
  }
}

// 婚姻史清除多余参数
const marriageClearList = marriageList => {
  for (let i = 0, length = marriageList.length; i < length; i++) {
    delete marriageList[i].uid
  }
}

// tab关闭确认对话框
const tabCloseMessageBox = (that, uid) => {
  that.$msSystem
    .windowTop()
    .vm.$confirm('当前人员未提交，请确认是否关闭', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      that.$msSystem.windowTop()['tabsRemove'](uid)
    })
    .catch(() => {})
}

// 搜索
const searchBhkId = (that, bhkId) => {
  // 如果没有选中行，则隐藏并清空主体内容
  if (bhkId === undefined || bhkId === null) return that.hideShow()
  // 显示
  that.$store.commit('ROUTER_LOADING', true)
  // 查询条件
  const enterData = {
    bhkId: bhkId
  }
  // 获取问诊重点症状列表
  that.$msSystem.get(that.api + '/npe/getSignSymptomList-1', enterData, true, true, signSymptomListSuccess, error, { that, bhkId, enterData })
}

// 获取问诊重点症状列表成功
const signSymptomListSuccess = (data, { that, bhkId, enterData }) => {
  if (data.type === '00') {
    // 获取列表
    const symptomList = data.symptomList
    // 获取职业/放射问诊详情
    that.$msSystem.get(that.api + '/npe/getExmitmblas-1', enterData, true, true, exmitmblasSuccess, error, { that, bhkId, symptomList })
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
    that.$store.commit('ROUTER_LOADING', false)
  } else {
    that.hideShow()
    that.$msSystem.message(data.mess, 'error')
    that.$store.commit('ROUTER_LOADING', false)
  }
}

// 初始化职业史数据
const initPrfhst = that => {
  that.msForm.prfhstList.splice(0, that.msForm.prfhstList.length)
}

// 新的一条职业史数据
const prfhst = (that, ifCurrentUnit, index = undefined) => {
  const obj = { workStartDate: undefined, workEndDate: undefined, workCrptName: '', deptName: '', workType: '', workOther: '', expoHazards: '', fhcs: '' }
  if (that.msForm.prfhstList.length == 0 && ifCurrentUnit) {
    obj.workEndDate = that.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
  } else {
    if (ifCurrentUnit) {
      obj.workStartDate = that.msForm.prfhstList[that.msForm.prfhstList.length - 1].workEndDate
    } else {
      if (index !== undefined) {
        if (index == 0) {
          obj.workEndDate = that.msForm.prfhstList[index].workStartDate
        } else {
          obj.workStartDate = that.msForm.prfhstList[index - 1].workEndDate
        }
      }
    }
  }
  const prfhst = JSON.parse(JSON.stringify(obj))
  supplePrfhst(that, prfhst)
  return prfhst
}

// 职业史补充ref
const supplePrfhst = (that, prfhst) => {
  prfhst.uid = 'uid_' + that.$msSystem.uuid()
  prfhst.workTypeRef = 'workTypeRef_' + that.$msSystem.uuid()
  prfhst.expoHazardsRef = 'expoHazardsRef_' + that.$msSystem.uuid()
  prfhst.fhcsRef = 'fhcsRef_' + that.$msSystem.uuid()
  prfhst.expoHazards = prfhst.expoHazards ?? ''
}

// 初始化放射职业史数据
const initEmitprfhst = that => {
  that.msForm.emitprfhstList.splice(0, that.msForm.emitprfhstList.length)
}

// 新的一条放射职业史数据
const emitprfhst = (that, ifCurrentUnit, index = undefined) => {
  const obj = { workStartDate: undefined, workEndDate: undefined, workCrptName: '', deptName: '', workType: '', workOther: '', prfraysrt: '', prfwrkday: '', prfwrkdayunit: 1, prfwrknum: '', prfwrknumunit: 2, prfshnvluday: '', prfshnvludayunit: 1, prfshnvlumonth: '', prfexcshn: '', fhcs: '' }
  if (that.msForm.emitprfhstList.length == 0 && ifCurrentUnit) {
    obj.workEndDate = that.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
  } else {
    if (ifCurrentUnit) {
      obj.workStartDate = that.msForm.emitprfhstList[that.msForm.emitprfhstList.length - 1].workEndDate
    } else {
      if (index !== undefined) {
        if (index == 0) {
          obj.workEndDate = that.msForm.emitprfhstList[index].workStartDate
        } else {
          obj.workStartDate = that.msForm.emitprfhstList[index - 1].workEndDate
        }
      }
    }
  }

  const emitprfhst = JSON.parse(JSON.stringify(obj))
  suppleEmitprfhst(that, emitprfhst)
  return emitprfhst
}

// 放射职业史补充ref
const suppleEmitprfhst = (that, emitprfhst) => {
  emitprfhst.uid = 'uid_' + that.$msSystem.uuid()
  emitprfhst.workTypeRef = 'workTypeRef_' + that.$msSystem.uuid()
  emitprfhst.prfraysrtRef = 'prfraysrtRef_' + that.$msSystem.uuid()
  emitprfhst.fhcsRef = 'fhcsRef_' + that.$msSystem.uuid()
}

// 初始化既往病史数据
const initExmhst = that => {
  that.msForm.exmhstList.splice(0, that.msForm.exmhstList.length)
}

// 新的一条既往病史数据
const exmhst = that => {
  const exmhst = JSON.parse(JSON.stringify({ hst: '', hstDate: undefined, hstCrptName: '', hstcruprc: '', hstlps: '' }))
  suppleExmhst(that, exmhst)
  return exmhst
}

// 既往病史补充ref
const suppleExmhst = (that, exmhst) => {
  exmhst.uid = 'uid_' + that.$msSystem.uuid()
  exmhst.hstRef = 'hstRef_' + that.$msSystem.uuid()
  exmhst.hstlpsRef = 'hstlpsRef_' + that.$msSystem.uuid()
}

// 初始化职业病史数据
const initExmhstJob = that => {
  that.msForm.exmhstJobList.splice(0, that.msForm.exmhstJobList.length)
}

// 新的一条职业病史数据
const exmhstJob = that => {
  const exmhstJob = JSON.parse(JSON.stringify({ hst: '', hstDate: undefined, hstCrptName: '', hstcruprc: '', hstlps: '' }))
  suppleExmhstJob(that, exmhstJob)
  return exmhstJob
}

// 职业病史补充ref
const suppleExmhstJob = (that, exmhstJob) => {
  exmhstJob.uid = 'uid_' + that.$msSystem.uuid()
  exmhstJob.hstRef = 'hstRef_' + that.$msSystem.uuid()
  exmhstJob.hstlpsRef = 'hstlpsRef_' + that.$msSystem.uuid()
  exmhstJob.expoHazardsRef = 'expoHazardsRef_' + that.$msSystem.uuid()
  exmhstJob.expoHazards = exmhstJob.expoHazards ?? ''
}

// 症状名称拼接
const symptomNames = that => {
  const symptomNameList = []
  for (let i = 0, length = that.msForm.ptnsymrcdList.length; i < length; i++) {
    if (that.msForm.ptnsymrcdList[i].sym === undefined || that.msForm.ptnsymrcdList[i].sym === null || that.msForm.ptnsymrcdList[i].sym === '') {
      that.msForm.ptnsymrcdList[i].symptomName = that.msForm.ptnsymrcdList[i].othsym
      symptomNameList.push(that.msForm.ptnsymrcdList[i].symptomName)
      continue
    }
    const symptom = that.symptomList.find(item => item.upSymptomCode !== undefined && item.upSymptomCode !== null && item.upSymptomCode !== '' && item.symptomCode === that.msForm.ptnsymrcdList[i].sym)
    if (symptom) {
      that.msForm.ptnsymrcdList[i].symptomName = symptom.symptomName
      symptomNameList.push(symptom.symptomName)
      continue
    }
    that.msForm.ptnsymrcdList.splice(i, 1)
    length--
    i--
  }
  that.msForm.symptomNames = symptomNameList.join('、') || '无症状'
}

// 初始化婚姻史数据
const initMarriage = that => {
  that.msForm.marriageList.splice(0, that.msForm.marriageList.length)
}

// 新的一条婚姻史数据
const marriage = that => {
  const marriage = JSON.parse(JSON.stringify({ mardate: undefined, cplrdtcnd: '', cplprfhthcnd: '' }))
  suppleMarriage(that, marriage)
  return marriage
}

// 婚姻史补充ref
const suppleMarriage = (that, marriage) => {
  marriage.uid = 'uid_' + that.$msSystem.uuid()
}

// 撤销
const revoke = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(that.api + '/npe/revokeUnified-1', { revokeType: 5, bhkId: that.bhkId }, true, true, revokeUnifiedSuccess, error, { that })
}

// 导入历史问诊数据
const importHistory = that => {
  // 导入历史数据对话框
  if (that.editing) return importHistoryMessageBox(that)
  // 获取上次问诊项目记录职业放射详情
  lastExmitmblas(that)
}

// 获取base64图片上传uid
const uploadUid = (that, exmitmblas, ifSign, type) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_9.key }, true, true, uploadUidSuccess, error, { that, exmitmblas, ifSign, type })
}
const uploadUidSuccess = (data, { that, exmitmblas, ifSign, type }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type !== '00') return error()
  const fileList = that.scanFiles.map(item => item.url)
  uploadBase64Image(that, fileList, data.uid, exmitmblas, ifSign, type)
}
// Base64图片上传
const uploadBase64Image = (that, fileList, uid, exmitmblas, ifSign, type) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(that.file + '/files/uploadBase64Image?uid=' + uid, fileList, false, false, uploadBase64ImageSuccess, error, { that, exmitmblas, ifSign, type })
}
// 成功上传Base64图片
const uploadBase64ImageSuccess = (data, { that, exmitmblas, ifSign, type }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.fileList = []
    data.imagePathList.map(item => {
      that.fileList.push({
        annexPath: item
      })
    })
    // 提交
    commit(that, exmitmblas, ifSign, type, false, true)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
// 提交
const commit = (that, exmitmblas, ifSign, type, isPtSignCallback, isGpySave) => {
  // 显示
  that.$store.commit('ROUTER_LOADING', true)
  exmitmblas.annexList = [...that.fileList, ...that.annexList]
  // 新增/修改问诊项目记录职业放射
  that.$msSystem.postJson(that.api + '/npe/addOrModifyExmitmblas-1', exmitmblas, true, true, addOrModifyExmitmblasSuccess, error, { that, exmitmblas, ifSign, type, isPtSignCallback, isGpySave })
}

// 通过fastreport获取pdf并上传
const savePdfFile = (that, params, val) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(
    that.api + '/npe/saveConsultationorFormPdf-1',
    params,
    true,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return that.$msSystem.message(data.mess, 'error')
      // 判断二次签名未问诊 | 已问诊
      const type = val?.list[0]?.params?.type
      if (~~type == 2) return
      const filePath = val?.list[0]?.filepath || ''
      that.$msSystem.postJson(
        that.api + '/files/formatConversion',
        {
          folder: '/tmp/',
          sourceFilePath: filePath,
          type: 2,
          ifDelete: 0
        },
        false,
        false,
        data => {
          const filePathListA = []
          data.filePathList.map(item => {
            filePathListA.push(`${that.api}${item}`)
          })
          that.$refs['wsSerialRef'] && that.$refs['wsSerialRef'].send({ apuType: 'EXM', operate: 'signPc', pdfURL: filePathListA, rid: val?.list[0]?.params?.rid, peType: val?.list[0]?.params?.peType })
        }
      )
    },
    error,
    { that }
  )
}

export default { msFormMd5, prfhstClearList, emitprfhstClearList, exmhstClearList, exmhstJobClearList, ptnsymrcdClearList, marriageClearList, tabCloseMessageBox, searchBhkId, initPrfhst, prfhst, supplePrfhst, initEmitprfhst, emitprfhst, suppleEmitprfhst, initExmhst, exmhst, suppleExmhst, initExmhstJob, exmhstJob, suppleExmhstJob, symptomNames, initMarriage, marriage, suppleMarriage, revoke, importHistory, commit, savePdfFile, uploadUid }

// 获取职业/放射问诊详情成功
const exmitmblasSuccess = (data, { that, bhkId, symptomList }) => {
  if (data.type === '00') {
    if (!data.ifSett) {
      that.$msSystem.message('该人员未缴费，请完成缴费后录入', 'error')
    }
    // 获取职业/放射问诊详情成功00
    exmitmblasSuccess00(that, data.exmitmblas, bhkId, symptomList)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.hideShow()
    that.$msSystem.message(data.mess, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 获取职业/放射问诊详情成功00
const exmitmblasSuccess00 = (that, exmitmblas, bhkId, symptomList) => {
  that.symptomList.splice(0, that.symptomList.length)
  for (let i = 0, length = symptomList.length; i < length; i++) {
    that.symptomList.push(symptomList[i])
  }
  that.exmitmblasSuccess00Set(exmitmblas)
  that.bhkId = bhkId
  that.show = true
}

// 撤销成功
const revokeUnifiedSuccess = (data, { that }) => {
  if (data.type === '00') {
    that.ifExve = false
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(data.mess, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 导入历史数据对话框
const importHistoryMessageBox = that => {
  that.$msSystem
    .windowTop()
    .vm.$confirm('当前人员正在编辑，请确认是否导入历史问诊数据', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      lastExmitmblas(that)
    })
    .catch(() => {})
}

// 获取上次问诊项目记录职业放射详情
const lastExmitmblas = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getLastExmitmblas-1', { bhkId: that.bhkId }, true, true, lastExmitmblasSuccess, error, { that })
}

// 获取上次问诊项目记录职业放射详情成功
const lastExmitmblasSuccess = (data, { that }) => {
  if (data.type === '00') {
    if (data.exmitmblas === undefined) {
      that.$msSystem.message('当前人员没有历史问诊记录', 'error')
    } else {
      that.exmitmblasSuccess00SetBusiness(data.exmitmblas)
    }
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(data.mess, 'error')
  }
  that.$store.commit('ROUTER_LOADING', false)
}

// 新增/修改问诊项目记录职业放射成功
const addOrModifyExmitmblasSuccess = (data, { that, exmitmblas, ifSign, type, isPtSignCallback, isGpySave }) => {
  if (data.type === '00') {
    that.scanFiles = []
    that.fileList = []
    that.initMd5 = msFormMd5(that)
    that.editing = false
    if (exmitmblas.ifSubmit) {
      that.ifExve = true
    }
    if (isPtSignCallback) {
      that.isPtSignCallbackEmit()
    }
    // 签名-不走自动打印
    that.commitDy(ifSign, type)
    that.$msSystem.message(exmitmblas.ifSubmit ? '提交成功' : '保存成功', 'success')
    that.$store.commit('ROUTER_LOADING', false)
    // 高拍仪保存
    if (isGpySave) {
      searchBhkId(that, that.bhkId)
    }
    if (exmitmblas.ifSubmit) {
      that.$nextTick(() => that.cx())
    }
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
    that.$store.commit('ROUTER_LOADING', false)
  } else {
    that.$msSystem.message(data.mess, 'error')
    that.$store.commit('ROUTER_LOADING', false)
  }
}

const error = ({ that }) => {
  that.hideShow()
  that.$msSystem.message('网络连接失败', 'error')
  that.$store.commit('ROUTER_LOADING', false)
}
