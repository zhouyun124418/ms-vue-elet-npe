import { CodeEnum } from '@/assets/js/enum.js'
const defaultImg = 'https://lmg.jj20.com/up/allimg/1114/040221103339/210402103339-8-1200.jpg'

// 比较新旧数据
const compareDate = (that, itemList, itemListOld) => {
  let newItemList = [],
    oldItemListOld = []
  newItemList = handlerList(JSON.parse(JSON.stringify(itemList)))
  oldItemListOld = handlerList(JSON.parse(JSON.stringify(itemListOld)))
  // 比较
  return that.$msSm.md5(JSON.stringify(newItemList)) !== that.$msSm.md5(JSON.stringify(oldItemListOld))
}

// 启用工具栏按钮
const resetToolbar = (that, enableButton) => {
  if (that.flwcnt.ifComplete) {
    enableButton.push('dy')
    enableButton.push('pdfdc')
  }
  enableButton.push('cx')
  enableButton.push('mbpz')
  enableButton.push('chal')
  that.layoutActionList.forEach(item => {
    if (item.name === 'wz') {
      that.$set(item, 'disabled', that.specialButton.enableWZ && enableButton.indexOf(item.name) >= 0 ? false : true)
    } else if (item.name === 'zl') {
      that.$set(item, 'disabled', that.specialButton.enableZL && enableButton.indexOf(item.name) >= 0 ? false : true)
    } else if (item.name === 'ls') {
      that.$set(item, 'disabled', that.specialButton.enableLS && enableButton.indexOf(item.name) >= 0 ? false : true)
    } else if (item.name === 'hq' && !that.bhk?.ifExve) {
      that.$set(item, 'disabled', false)
    } else {
      that.$set(item, 'disabled', enableButton.indexOf(item.name) >= 0 ? false : true)
    }
  })
  // 设置清除按钮（保存 | 提交）
  if ((enableButton.indexOf('tj') !== -1 || enableButton.indexOf('bc') !== -1) && that.layoutList.indexOf(1) === -1) {
    that.layoutList.unshift(1)
  }
  if (enableButton.indexOf('tj') === -1 && enableButton.indexOf('bc') === -1) {
    const index = that.layoutList.findIndex(e => e === 1)
    if (index !== -1) {
      that.layoutList.splice(index, 1)
    }
  }
}

// 图片处理每行4个
const listToArrayList = (imgList, num) => {
  const iconArr = []
  imgList.forEach((item, index) => {
    const page = Math.floor(index / num)
    if (!iconArr[page]) {
      iconArr[page] = []
    }
    iconArr[page].push(item)
  })
  return iconArr
}

// 排序
const compare = (key1, key2) => {
  return function(a, b) {
    let value1 = a[key1] ? 1 : 0
    let value2 = b[key1] ? 1 : 0
    if (value1 === value2) {
      value1 = a[key2]
      value2 = b[key2]
      const c = value1 > value2
      return c ? 1 : -1
    }
    const c = value1 > value2
    return c ? -1 : 1
  }
}

// 初始化数据
const initData = (that, flag) => {
  that.msForm = {
    rid: '',
    bhksubId: '',
    bhkitmId: '',
    bhkitmName: '',
    mark: true,
    ifQualified: false,
    ifDelay: false,
    ifMissItem: false,
    ifFollow: false,
    ifBLevel: false,
    ifALevel: false,
    rslt: '',
    rsltHtml: '',
    sicknessList: [],
    proSummary: '',
    proSummaryHtml: '',
    picList: [],
    picArrList: []
  }
  that.fileList = []
  that.ifEditing = false
  that.bhkitmPeTypeList = []
  that.getIndex = null
  that.getIndexList = []
  that.tab = ''
  // that.$refs.sicknessRef && that.$refs.sicknessRef.setEchoCheckDataCodeList([])
  if (!flag) {
    that.msForm.recordList = []
    that.msForm.itmrsltempList = []
    that.itemList = []
    that.itemListOld = []
  } else {
    const initForm = {
      delayDate: '',
      ifQualified: false,
      ifDelay: false,
      ifMissItem: false,
      ifFollow: false,
      ifBLevel: false,
      ifALevel: false,
      rslt: '',
      rsltHtml: '',
      sicknessList: [],
      picList: [],
      proSummary: '',
      proSummaryHtml: ''
    }
    that.itemList.map(e => {
      return Object.assign(e, initForm)
    })
    that.tabFulClear(that.itemList[0])
  }
}

// 初始化科室选项
const initDeptOption = that => {
  that.$msSystem.get(
    that.api + '/npe/getSelectDeptList-1',
    { ifPower: true, ifOnlyGraphicDept: true, ifContainSpec: true },
    true,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        that.deptList = data.deptList.filter(item => {
          return item.deptSpecFunc === CodeEnum.GRAPHICDEPT.key
        })
        // 对下拉列表赋值
        that.dropdown[0].list = that.deptList.map(item => {
          const menuname = item.deptName
          that.$set(item, 'menuname', menuname)
          return item
        })
        // 默认选中第一个科室
        if (that.deptList.length > 0) {
          that.dept = that.deptList[0]
          that.$set(that.dropdown[0], 'reportName', that.deptList[0].deptName)
          getDoctorList(that)
        } else {
          that.enableToolbar([])
        }
        // 左侧人员方法
        that.$refs['deptSearchIndex'].setSearch()
      } else if (data.type === '99') {
        that.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        that.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    that.error
  )
}

const getDoctorList = that => {
  that.$msSystem.get(that.api + '/npe/getDeptDoctors-1', { uid: that.dept.uid }, true, true, async data => {
    that.doctorList = data.data
  })
}

// 获取图文详情
const getBhkitmList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getBhkitmListByDeptIdAndBhkId-1', { deptId: that.dept.rid, bhkId: that.bhk.rid }, true, true, getBhkitmListSuccess, that.error, that)
}

// 获取历史记录
const getHistoryBhkSub = (that, bhkId, itmId) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getHistoryBhkSub-1', { rid: bhkId, itmId: itmId, deptId: that.dept.rid }, true, true, getHistoryBhkSubSuccess, that.error, that)
}

// 撤销
const revoke = that => {
  const params = { deptId: that.dept.rid, bhkId: that.bhk.rid, revokeType: 2, ifClean: that.tipRes == 1 ? true : false }
  that.$msSystem.postJson(that.api + '/npe/revokeUnified-1', params, true, true, revokeBhksubByDeptIdSuccess, that.error, that)
}

// 预览打印
const pdfPreview = (that, type) => {
  const res = that.itemList.find(item => !item.ifDelay && !item.ifMissItem)
  if (!res) return that.$msSystem.message(type === 1 ? `无可打印数据` : `无可导出数据`, 'error')
  // 打印、预览
  const params = { rid: that.bhk.rid, deptId: that.dept.rid, ifPrint: type === 1 ? false : true, printTag: type === 1 ? 2 : 3 }
  const printList = {
    reportType: CodeEnum.REPORT_TYPE_27.key,
    requestmode: 'get',
    api: '/npe/bhksubReport-1',
    dataList: [{ params, fileName: `${that.bhk.bhkCode}_${that.bhk.personName}_${that.bhk.deptName}` }]
  }
  if (type === 1) {
    // 预览
    that.$refs[that.frprint].showpreview(printList)
  } else {
    // 直接导出
    that.$refs[that.frprint].exportpdf(printList)
  }
}

// 获取UUID
const generateBase64ImageUid = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_8.key }, true, true, generateBase64ImageUidSuccess, that.error, that)
}

// 提交验证
const submitValidate = that => {
  that.$refs.graphicIndex &&
    that.$refs.graphicIndex.validateData(val => {
      if (!val) return commitBhksub(that, true)
      that.$msSystem.message(`${val}`, 'error')
    })
}

// 提交接口
const commitBhksub = (that, ifSubmit) => {
  // 处理提交数据
  const params = handlerSubmitData(that, ifSubmit)
  // 提交
  submitApi(that, params, ifSubmit)
}

// 项目小结去重
const unduplicateRemove = (sicknessList, proSummary) => {
  const sicknessNameList = sicknessList.map(e => e.sicknesName)
  const str = proSummary ? proSummary.split('：')[1] : ''
  const proSummaryArr = str ? str.split('、') : []
  const unqueArr = Array.from(new Set([...proSummaryArr, ...sicknessNameList]))
  return unqueArr.join('、')
}

// 所有按钮禁用
const btnAllDisabled = that => {
  that.layoutActionList.forEach(act => {
    if (act.name === 'cx' || act.name === 'chal') {
      act.disabled = false
    } else {
      act.disabled = true
    }
  })
}

export default { compareDate, resetToolbar, listToArrayList, compare, initData, initDeptOption, getBhkitmList, revoke, getHistoryBhkSub, pdfPreview, commitBhksub, generateBase64ImageUid, submitValidate, unduplicateRemove, btnAllDisabled, getDoctorList }

// 处理数据
const handlerList = arr => {
  const newArr = []
  // 新的
  arr.map(item => {
    newArr.push({
      ifQualified: item.ifQualified,
      ifDelay: item.ifDelay,
      delayDate: item.delayDate,
      ifMissItem: item.ifMissItem,
      ifFollow: item.ifFollow,
      ifALevel: item.ifALevel,
      ifBLevel: item.ifBLevel,
      rsltHtml: item.rsltHtml,
      proSummary: item.proSummary,
      sicknessList: listIsEqual(item.sicknessList || []),
      picList: imgListIsEqual(item.picList || [])
    })
  })
  return newArr
}

// 疾病数据处理
const listIsEqual = arr => {
  const newArr = []
  arr.map(item => {
    newArr.push({
      rid: item.rid || '',
      sicknesCode: item.sicknesCode,
      sicknesCodeName: item.sicknesCodeName || item.sicknesName || '',
      fkByBhkId: {
        rid: (item.fkByBhkId && item.fkByBhkId.rid) || ''
      },
      fkByBhkitmId: {
        rid: (item.fkByBhkitmId && item.fkByBhkitmId.rid) || ''
      },
      fkByDeptId: {
        rid: (item.fkByDeptId && item.fkByDeptId.rid) || ''
      }
    })
  })
  return newArr
}

// 图片数据处理
const imgListIsEqual = arr => {
  const newArr = []
  arr.map(item => {
    newArr.push({
      rid: item.rid || '',
      ifReport: item.ifReport,
      picPath: item.picPath || '',
      picName: item.picName || '',
      fkByBhkId: {
        rid: (item.fkByBhkId && item.fkByBhkId.rid) || ''
      },
      fkByBhkitmId: {
        rid: (item.fkByBhkitmId && item.fkByBhkitmId.rid) || ''
      },
      fkByDeptId: {
        rid: (item.fkByDeptId && item.fkByDeptId.rid) || ''
      }
    })
  })
  return newArr
}

// 获取图文详情
const getBhkitmListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.flwcnt = data.flwcnt
    that.specialButton = data.enableButton
    that.bhkitmPeTypeList = data.bhkitmPeTypeList || []
    const arr = []
    const items = data.itmList || []
    const newItemList = items.filter(item => {
      return item.mark === true
    })
    let ifSett = false
    newItemList.sort(compare('mark', 'rid'))
    newItemList.forEach(itm => {
      const bhksub = itm.bhksub
      ifSett = itm.ifSett || (!itm.ifSett && itm.settMethod === CodeEnum.PAY_AFTER.key) ? true : false
      const params = {
        rid: itm.rid,
        bhksubId: (bhksub && bhksub.rid) || '',
        bhkitm: { bhkitmName: itm.bhkitmName, rid: itm.rid },
        bhkitmId: itm.rid,
        bhkitmName: itm.bhkitmName,
        ifSett: itm.ifSett || (!itm.ifSett && itm.settMethod === CodeEnum.PAY_AFTER.key) ? true : false,
        ifQualified: (bhksub && bhksub.ifQualified) || false,
        ifMissItem: (bhksub && bhksub.ifMissItem) || false,
        ifDelay: (bhksub && bhksub.ifDelay) || false,
        delayDate: (bhksub && bhksub.delayDate) || '',
        ifFollow: (bhksub && bhksub.ifFollow) || false,
        ifALevel: (bhksub && bhksub.ifALevel) || false,
        ifBLevel: (bhksub && bhksub.ifBLevel) || false,
        ifSummary: itm && itm.ifSummary,
        rslt: (bhksub && bhksub.rslt) || '',
        rsltHtml: (bhksub && bhksub.rsltHtml) || '',
        sicknessList: itm.bhksicknesExpList || [],
        proSummary: (bhksub && bhksub.proSummary) || '',
        proSummaryHtml: (bhksub && bhksub.proSummaryHtml) || '',
        picList: (itm.bhksubpicList && itm.bhksubpicList) || [],
        recordList: itm.bhksubRecordList,
        itmrsltempList: itm.itmrsltempList || [],
        ifRsltSummary: itm.ifRsltSummary
      }
      arr.push(params)
    })
    const res = arr.find(e => e.ifSett === false)
    that.ifEdit = res || that.bhk.ifExve ? false : true
    that.$nextTick(() => {
      that.$refs['graphicIndex'].setGraphicData(arr, that.bhk, that.dept, that.flwcnt)
    })
    if (that.bhk.ifExve) {
      that.enableToolbar(['chex', 'lc', 'zl', 'wz', 'ls', 'wjck'])
    } else if (!ifSett) {
      that.enableToolbar(['lc', 'zl', 'wz', 'ls', 'wjck'])
    } else {
      that.enableToolbar(['tj', 'bc', 'lc', 'zl', 'wz', 'ls', 'wjck'])
    }

    //流程闪烁
    that.layoutActionList.forEach(act => {
      if (act.name === 'lc') {
        act.istwinkle = data.ifFlash
      }
    })
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 撤销
const revokeBhksubByDeptIdSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$msSystem.message(data.mess, 'success')
    that.tipVisible = false
    that.$set(that.bhk, 'ifExve', false)
    that.enableToolbar(['tj', 'bc', 'lc', 'zl', 'wz', 'ls'])
    that.$refs['deptSearchIndex'].setIfState(false)
    that.ifEditing = that.$refs.graphicIndex && that.$refs.graphicIndex.hasChange()
    that.$refs['deptSearchIndex'].setSearch()
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 获取历史记录
const getHistoryBhkSubSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.msForm.recordList = data.bhksubList || []
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 上传图片
const generateBase64ImageUidSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    const uploadBase64List = []
    uploadBase64List.push(defaultImg)
    that.$msSystem.postJson(that.file + '/files/uploadBase64Image?uid=' + data.uid, uploadBase64List, false, false, uploadBase64ImageSuccess, that.error, that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// Base64图片上传成功
const uploadBase64ImageSuccess = (data, that) => {
  if (data.type !== '00') return that.error()
  const imagePathList = data.imagePathList
  for (let i = 0; i < imagePathList.length; i++) {
    const pic = {
      fkByBhkId: { rid: that.bhk.rid },
      fkByBhkitmId: { rid: that.tab },
      fkByDeptId: { rid: that.dept.rid },
      picName: imagePathList[i],
      picPath: imagePathList[i],
      ifReport: false
    }
    that.msForm.picList.push(pic)
  }
}

// 处理提交数据
const handlerSubmitData = (that, ifSubmit) => {
  const itemList = that.$refs.graphicIndex.getItemList()
  const params = {
    bhkId: that.bhk.rid,
    deptId: that.dept.rid,
    ifSubmit: ifSubmit
  }
  const bhksubList = []
  const bhksicknesList = []
  const flwcntConcDetailMap = {}
  let bhksubpicList = []
  for (const key in itemList) {
    const item = itemList[key]
    const bhksub = {
      rid: item.bhksubId,
      bhkitmName: item.bhkitmName,
      rslt: item.rslt,
      rsltHtml: item.rsltHtml,
      proSummary: item.proSummary,
      proSummaryHtml: item.proSummaryHtml,
      bhkitm: {
        rid: item.rid,
        bhkitmName: item.bhkitmName
      },
      ifQualified: item.ifQualified,
      ifMissItem: item.ifMissItem,
      ifDelay: item.ifDelay,
      ifFollow: item.ifFollow,
      ifBLevel: item.ifBLevel,
      ifALevel: item.ifALevel,
      delayDate: item.delayDate,
      ifRsltSummary: item.ifRsltSummary
    }
    bhksubList.push(bhksub)
    // 非缺项、延期
    if (!item.ifDelay && !item.ifMissItem) {
      // 图像
      bhksubpicList = bhksubpicList.concat(item.picList)
      // 疾病
      const sicknessList = item.sicknessList || []
      sicknessList.forEach(sickness => {
        bhksicknesList.push({ fkByBhkitmId: { rid: item.rid }, sicknesCode: sickness.sicknesCode })
      })
    }
    // 科室结论明细
    const bhkitmPeType = that.bhkitmPeTypeList.find(pe => {
      return pe.rid === item.rid
    })
    if (bhkitmPeType) {
      const peTypeStr = bhkitmPeType.peTypeStr.split('@$@')
      peTypeStr.forEach(peType => {
        const arr = flwcntConcDetailMap[peType] ? flwcntConcDetailMap[peType] : []
        arr.push(bhksub)
        flwcntConcDetailMap[peType] = arr
      })
    }
  }
  // 科室结论
  const flwcntConcDetailList = []
  for (const key in flwcntConcDetailMap) {
    const flwcntConcDetail = { peType: key }
    const arr = flwcntConcDetailMap[key]
    const arrOne = arr.filter(it => it.ifRsltSummary)
    flwcntConcDetail.organSummary = getOrganSummary(that, arrOne)
    flwcntConcDetailList.push(flwcntConcDetail)
  }
  params.flwcntConcDetailList = flwcntConcDetailList
  params.bhksubList = bhksubList
  params.bhksicknesList = bhksicknesList
  params.bhksubpicList = bhksubpicList
  return params
}

// 处理延期、缺项提交数据
const getOrganSummary = (that, arr) => {
  let index = arr.findIndex(item => {
    return !item.ifDelay
  })
  if (index < 0) {
    return that.dept.deptName + '：延期未检'
  }
  index = arr.findIndex(item => {
    return !item.ifMissItem
  })
  if (index < 0) {
    return that.dept.deptName + '：缺项未检'
  }
  const strArr = []
  arr.forEach(item => {
    strArr.push(item.proSummary)
  })
  return strArr.join(';')
}

// 提交Api
const submitApi = (that, params, ifSubmit) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(
    that.api + '/npe/submitBhksubByDeptId-1',
    params,
    true,
    true,
    data => {
      if (data.type === '00') {
        that.$msSystem.message(data.mess, 'success')
        if (!ifSubmit) {
          that.$set(that.bhk, 'ifExve', false)
          that.enableToolbar(['tj', 'bc', 'lc', 'zl', 'wz', 'ls'])
          that.$refs['deptSearchIndex'].setIfState(false)
          that.ifEditing = false
          // 重置itemListOld
          that.$refs['graphicIndex'] && that.$refs['graphicIndex'].setItemListOld()
        } else {
          // 弹框组件数据初始化
          that.$refs['graphicIndex'] && that.$refs['graphicIndex'].setInitData()
          that.bhk = { rid: '', fkByEmpId: { rid: '' }, ifSpecialPeType: false, ifFinishExmitmblas: false }
          that.$nextTick(() => {
            that.ifEditing = false
            that.$refs['deptSearchIndex'].setSearch()
          })
        }
      } else if (data.type === '99') {
        that.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        that.$msSystem.message(`${data.mess}`, 'error')
      }
      that.$store.commit('ROUTER_LOADING', false)
    },
    that.error
  )
}
