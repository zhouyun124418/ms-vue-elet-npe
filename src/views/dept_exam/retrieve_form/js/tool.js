import { CodeEnum } from '@/assets/js/enum.js'

// 列选项
const tableHeaderList = () => {
  return [
    { prop: 'deptName', label: '体检科室', width: '150', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, show: true },
    { prop: 'zuhe', label: '项目组合', width: '280', minWidth: '280', headerAlign: 'center', align: 'left', resizable: true, show: true },
    { prop: 'quexiang', label: '操作', width: '110', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'examTime', label: '检查日期', width: '160', minWidth: '160', headerAlign: 'center', align: 'center', resizable: true, show: true },
    { prop: 'yuanyin', label: '备注', width: '280', minWidth: '280', headerAlign: 'center', align: 'left', resizable: true, show: true }
  ]
}

// 比较新旧数据
const compareDate = (that, itemListOld, newV) => {
  let newItemList = [],
    oldItemListOld = []
  const dataList = newV.dataList.map(item => {
    return { ifMissItem: item.ifMissItem, ifDelay: item.ifDelay, delayDate: item.delayDate, ifExve: item.ifExve, rmk: item.rmk }
  })
  dataList.push(that.msForm.mobileTel)
  newItemList = handlerList(JSON.parse(JSON.stringify(dataList)))
  oldItemListOld = handlerList(JSON.parse(JSON.stringify(itemListOld)))
  // 比较
  return that.$msSm.md5(JSON.stringify(newItemList)) !== that.$msSm.md5(JSON.stringify(oldItemListOld))
}

// 获取日期（比当前日期延期一周）
const delayWeekDate = that => {
  const date = new Date()
  // 过去一周的
  date.setDate(date.getDate() + 7)
  return that.$msSystem.formatDate(date, 'YYYY-MM-DD')
}

// 获取日期-转化成xxxx年xx月xx日
const formateDate = str => {
  if (!str) return
  const date = new Date(str)
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}年${month}月${day}日`
}

// 操作栏按钮控制
const btncontrol = (that, mark) => {
  that.layoutActionList[1].disabled = mark
  that.layoutActionList[2].disabled = !mark
  that.layoutActionList[3].disabled = mark
}

// 检索
const deptSearch = (that, row) => {
  // 如果正在加载，则return
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  that.showMark = true
  that.bhkId = row.rid
  // 检索api接口
  that.$msSystem.get(that.api + '/npe/getCloseTable-1', { rid: row.rid }, true, true, deptSearchSuccess, that.error, that)
}

// 获取等价项目组合列表
const equBhkitmcombiList = that => {
  // 等价项目组合列表缓存
  that.$msApiCache.currencyCacheValue(that, '/npe/getAllEquBhkitmcombiList-0', true, CodeEnum.EQU_BHKITMCOMBI.key, 'equBhkitmcombiList', data => {
    that.equBhkList = data
  })
}

// 获取base64图片上传uid
const uploadUid = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_9.key }, true, true, uploadUidSuccess, that.error, that)
}

// 图片预览
const reviewImgList = (that, index, flag) => {
  const reviewIndex = flag ? index : that.scanFiles.length + index
  const arr = that.scanFiles.map(item => item.url)
  const arr1 = that.annexList.map(item => that.api + item.annexPath)
  const reviewList = [...arr, ...arr1]
  that.$msSystem.windowTop()['imagePreview'](reviewList, reviewIndex)
}

// 收表提交-数据处理
const preSubmit = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  // 数据封装
  const data = {
    rid: that.bhkId,
    mobileTel: that.msForm.mobileTel,
    flwcntList: handlerSubmitData(that),
    annexList: [...that.fileList, ...that.annexList]
  }
  // api接口提交
  that.$msSystem.postJson(that.api + '/npe/addOrModifyCloseTable-1', data, true, true, submitApiSuccess, that.error, that)
}

// 收表撤销
const undo = that => {
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = { bhkId: that.bhkId, revokeType: 3 }
  // 撤销收表信息
  that.$msSystem.postJson(that.api + '/npe/revokeUnified-1', data, true, true, undoSuccess, that.error, {
    that,
    rid: that.bhkId
  })
}

export default { tableHeaderList, compareDate, formateDate, delayWeekDate, btncontrol, deptSearch, equBhkitmcombiList, uploadUid, reviewImgList, preSubmit, undo }

// 成功检索信息
const deptSearchSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$set(that.msForm, 'mobileTel', data.bhk.mobileTel ? that.$msSm.sm4JsDecrypt(data.bhk.mobileTel) : '')
    // 等价项目组合比较标识ifMust处理
    hanlerEquBhkList(that, data.bhk.workInfoList || [], data.bhk.flwcntList || [])
    // 设置列表
    that.$set(that.msForm, 'dataList', data.bhk.flwcntList)
    that.personInfo = data.bhk
    // 默认不赋值
    data.bhk.flwcntList.forEach(item => {
      if (item.ifMissItem === true) {
        that.$set(item, 'quexiang', '缺项')
      }
      if (item.ifDelay === true) {
        that.$set(item, 'quexiang', '延期')
      }
    })
    that.exveMark = data.bhk.ifReceipt
    // 联系电话职业、放射必填
    let flag = false
    if (!that.exveMark && ifPeTypePro(data.bhk.workInfoList || [])) {
      flag = true
    }
    that.ifRequired = flag
    // 清除校验
    that.$nextTick(() => {
      that.$refs['msForm'].clearValidate(['mobileTel'])
    })
    // 按钮控制
    btncontrol(that, that.exveMark)
    that.initBhkInfo = data.bhk.flwcntList.map(item => {
      return { ifMissItem: item.ifMissItem, ifDelay: item.ifDelay, delayDate: item.delayDate, ifExve: item.ifExve, rmk: item.rmk }
    })
    that.initBhkInfo.push(that.msForm.mobileTel)
    that.$refs['deptSearchIndex'].setIfState(that.exveMark)
    // 清空当前扫描文件
    that.fileList = []
    that.scanFiles = []
    that.annexList = (data.bhk && data.bhk.annexList) || []
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 职业/放射体检处理等价项目组合替换*ifMust
const hanlerEquBhkList = (that, workInfoList, flwcntList) => {
  if (!workInfoList.length || !flwcntList.length) return
  // 非职业/放射体检
  if (!ifPeTypePro(workInfoList)) return
  // 无等价项目组合替换
  if (!ifEquBhkList(flwcntList)) return
  // 获取被替换等价项目组合的ifMust*标记
  getEquBhkIfMust(that, workInfoList, flwcntList)
}

// 判断是否是职业/放射体检
const ifPeTypePro = workInfoList => {
  let flag = false
  workInfoList.map(e => {
    if (e.peType === CodeEnum.PE_PROFESSIONAL.key || e.peType === CodeEnum.PE_RADIATION.key) {
      flag = true
    }
  })
  return flag
}

// 判断是否有等价项目组合替换
const ifEquBhkList = flwcntList => {
  let flag = false
  for (let i = 0; i < flwcntList.length; i++) {
    if (flwcntList[i].bhkcombiList[0].ifEqu === true) {
      flag = true
      break
    }
  }
  return flag
}

// 获取被替换等价项目组合的ifMust*标记
const getEquBhkIfMust = (that, workInfoList, flwcntList) => {
  // 根据体检危害因素编码获取体检项目组合列表
  Promise.all(
    workInfoList.map(item => {
      return new Promise((resolve, reject) => {
        if (item.peType !== CodeEnum.PE_PROFESSIONAL.key && item.peType !== CodeEnum.PE_RADIATION.key) return
        badrsnCodeList(that, item, resolve)
      })
    })
  ).then(res => {
    const hazardsBhkSchList = []
    res.map(e => {
      hazardsBhkSchList.push(...e)
    })
    // 处理等价项目组合替换继承
    dealEquBhkList(that, flwcntList, hazardsBhkSchList)
  })
}

// 处理等价项目组合替换继承
const dealEquBhkList = (that, flwcntList, hazardsBhkSchList) => {
  // 被替换的等价项目组合 equGroup
  const newHazardsBhkSchList = []
  that.equBhkList.map(e => {
    const obj = hazardsBhkSchList.find(item => item.rid === e.bhkitmcombiId)
    if (obj) {
      newHazardsBhkSchList.push(obj)
    }
  })
  // 替换的等价项目组合
  for (let i = 0; i < flwcntList.length; i++) {
    let arr = []
    const obj = that.equBhkList.find(e => e.bhkitmcombiId === flwcntList[i].bhkcombiList[0].bhkitmcombi.rid)
    if (obj) {
      // 找出优先级比当前选择低的项目组合
      arr = that.equBhkList.filter(e => e.equGroup === obj.equGroup).filter(e => e.equLevel < obj.equLevel)
      arr.map(val => {
        const objE = newHazardsBhkSchList.find(e1 => e1.rid === val.bhkitmcombiId)
        if (objE) {
          flwcntList[i].bhkcombiList[0].ifMust = objE.ifMust
          flwcntList[i].bhkcombiList[0].ifImportant = objE.ifImportant
        }
      })
    }
  }
}

// 提交收表数据处理
const handlerSubmitData = that => {
  const flwcntList = []
  that.msForm.dataList.map(item => {
    if (item.ifComplete || item.ifCollection) {
      that.$set(item, 'ifDelay', false)
      that.$set(item, 'ifMissItem', false)
    } else if (item.quexiang === '延期' && !item.ifExve) {
      that.$set(item, 'ifDelay', true)
      that.$set(item, 'ifMissItem', false)
    } else if (item.quexiang === '缺项' && !item.ifExve) {
      that.$set(item, 'ifDelay', false)
      that.$set(item, 'ifMissItem', true)
    } else {
      that.$set(item, 'ifDelay', false)
      that.$set(item, 'ifMissItem', false)
    }
    const data = {}
    item.bhkcombiList.map(() => {
      if (item.ifComplete || item.ifCollection) {
        data.ifDelay = false
        data.ifMissItem = false
      } else if (item.quexiang === '延期') {
        data.ifDelay = true
        data.ifMissItem = false
      } else if (item.quexiang === '缺项') {
        data.ifDelay = false
        data.ifMissItem = true
      }
      data.deptId = (item.fkByDeptId && item.fkByDeptId.rid) || null
      data.rid = item.rid
      data.delayDate = data.ifDelay ? item.delayDate : null
      data.rmk = item.rmk
      data.ifExve = item.ifExve
    })
    data.ifCollection = item.ifCollection
    flwcntList.push(data)
  })
  return flwcntList
}

// 获取base64图片上传uid
const uploadUidSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type !== '00') return that.error()
  const fileList = that.scanFiles.map(item => item.url)
  uploadBase64Image(that, fileList, data.uid)
}

// Base64图片上传
const uploadBase64Image = (that, fileList, uid) => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(that.file + '/files/uploadBase64Image?uid=' + uid, fileList, false, false, uploadBase64ImageSuccess, that.error, that)
}

// 成功上传Base64图片
const uploadBase64ImageSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.fileList = []
    data.imagePathList.map(item => {
      that.fileList.push({
        annexPath: item
      })
    })
    // 提交
    preSubmit(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 成功提交收表接口
const submitApiSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$msSystem.message(data.mess, 'success')
    that.exveMark = true
    // 操作栏按钮控制
    // btncontrol(that, that.exveMark)
    that.editingMark = false
    // 提交完成后在修改回当前值为了能让数据回显
    // that.$refs['deptSearchIndex'].setIfState(true)
    // 显示提交后的扫描文件
    // that.annexList = [...that.fileList, ...that.annexList]
    // that.scanFiles = []
    // that.fileList = []
    // 更新左侧列表
    that.deptSearch()
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 收表撤销
const undoSuccess = (data, { that, rid }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$msSystem.message(data.mess, 'success')
    that.exveMark = false
    // 按钮控制
    // btncontrol(that, that.exveMark)
    that.editingMark = false
    // that.$refs['deptSearchIndex'].setIfState(false)
    // 获取详情
    // deptSearch(that, { rid })
    // 更新左侧列表
    that.deptSearch()
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 根据体检危害因素编码获取体检项目组合列表
const badrsnCodeList = (that, item, resolve) => {
  const badrsnCodes = item.expoHazardCodes.split(',')
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.postJson(
    that.api + '/npe/getbhkitmcombiByBadrsnCode-0',
    { badrsnCodeList: badrsnCodes, wrksta: item.workState },
    false,
    true,
    data => {
      that.$store.commit('ROUTER_LOADING', false)
      resolve(data.basicBhkitmcombiList || [])
    },
    that.error
  )
}

// 处理体检收表数据（比较）
const handlerList = itemListOld => {
  const arr = []
  itemListOld.map(item => {
    arr.push({
      ifMissItem: item.ifMissItem,
      ifDelay: item.ifDelay,
      delayDate: item.delayDate || '',
      ifExve: item.ifExve,
      rmk: item.rmk || ''
    })
  })
  return arr
}
