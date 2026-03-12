import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'

// 设置本地磁盘缓存，存储上一次勾选的体检类型（不包含转岗）
const setDefaultPeType = async that => {
  // 设置磁盘缓存
  await that.$msJsStore.addJsStore([{ key: CodeEnum.BATCH_PE_CONFIG.key, value: JSON.stringify(that.msForm.peType) }])
}

// 获取public中的下载模板  '接触危害因素', 'expoHazards',
const peTypeLocalTemplate = that => {
  that.peTypeTemplate = {
    key: [],
    name: '批量导入模板-混合',
    path: `${that.baseUrl}files/REGISTER_T_MIX.xlsx`,
    fieldsName: ['序号', '人员姓名', '证件类型', '证件号码', '职业禁忌证', '疑似职业病', '性别', '年龄', '出生日期', '婚姻状况', '国籍', '民族', '吸烟情况', '吸烟量（支/天）', '烟龄（年）', '烟龄（月）', '饮酒情况', '饮酒量（ml/天）', '酒龄（年）', '在岗状态', '接触危害因素', '家庭地址', '现住址', '联系电话', '预约日期', '社保编号', '人员标签', '套餐名称', '发证类别', '部门', '工号', '工种', '其他工种具体说明', '监测类型', '职务', '文化程度', '总工龄（年）', '总工龄（月）', '接害工龄（年）', '接害工龄（月）', '开始接害日期', '照射种类', '剂量检测单位', '知识培训单位', '转岗前工号', '转岗前部门', '转岗前工种', '转岗前其他工种说明', '转岗前接触危害因素', '转岗后工号', '转岗后部门', '转岗后工种', '转岗后其他工种说明', '转岗后接触危害因素', '检查目的', '备注', '备注2', '备注3', '备注4', '备注5'],
    fields: ['numStr', 'personName', 'cardTypeName', 'idc', 'jjzStr', 'zybStr', 'sexName', 'ageStr', 'birthdayStr', 'maritalStatusName', 'countryName', 'userNationName', 'smkstaStr', 'smkdaybleStr', 'smkyerqtyStr', 'smkmonthStr', 'winstaStr', 'windaymlxStr', 'winyerqtyStr', 'workStateName', 'badrsnNames', 'familyAddr', 'curAddrZoneCode', 'mobileTel', 'appoPeDateStr', 'peCode', 'labelNames', 'signTypeName', 'certTypeName', 'orgName', 'workNum', 'workTypeName', 'workOther', 'moniTypeStr', 'positionName', 'degreeEduName', 'workYearStr', 'workMonthStr', 'touchBadWorkYearStr', 'touchBadWorkMonthStr', 'startTouchBadDateStr', 'prfraysrtName', 'emitchkunit', 'trainunit', 'preWorkNum', 'preOrgName', 'preWorkTypeName', 'preWorkOther', 'preExpoHazards', 'afterWorkNum', 'afterOrgName', 'afterWorkTypeName', 'afterWorkOther', 'afterExpoHazards', 'examinePurposeName', 'rmk', 'rmk2', 'rmk3', 'rmk4', 'rmk5']
  }
}

// 生成Excel解析UID
const generateUid = that => {
  that.$store.commit('ROUTER_LOADING', true)
  if (!that.msForm.peType || (that.msForm.peType && !that.msForm.peType.length)) return
  const data = { fields: '' }
  that.$msSystem.get(that.api + '/npe/generateExcelAnalysisUid-1', data, true, true, generateUidSuccess, that.error, that)
}

// Excel解析
const excelAnalytical = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.uploadFile(that.file + '/files/excelAnalysis?uid=' + that.excelUid, that.fileData, excelAnalyticalSuccess, that.error, that)
}

// 批量校验导入(分批提交)
const importVerificationRequestApi = that => {
  if (!that.submitDataList || (that.submitDataList && !that.submitDataList[that.progressIndex])) return
  that.$store.commit('ROUTER_LOADING', true)
  return new Promise((resolve, reject) => {
    that.$msSystem.postJson(
      that.api + '/npe/batchVerBebhkInformation-1',
      {
        crptId: that.msForm.workCrpt?.rid || '',
        combiChoose: that.msForm.ifPortfolio,
        bhkExpList: that.submitDataList[that.progressIndex]
      },
      true,
      true,
      res => {
        that.$store.commit('ROUTER_LOADING', false)
        if (res.type === '00') {
          // 处理返回的数据
          const batchVerList = handlerBatchVerList(res.batchVerList || [], that) || []
          // 返回数据
          resolve(batchVerList)
        } else {
          reject(res.mess)
        }
      }
    )
  })
}

// 切换体检类型，清除列表数据
const clearData = async (that, flag) => {
  if (flag) {
    that.excelList = []
    that.submitDataList = []
  }
  that.currentTableList = []
  that.batchVerList = []
  that.dataList = []
  that.errorList = []
  that.currentPage = 1
  that.totalNum = 0
  that.progressNum = 0
  that.progressIndex = 0
  that.isError = false
  // 企业
  if (that.msForm.peType.indexOf(CodeEnum.PE_PUBLIC.key) !== -1 && that.msForm.peType.length === 1) {
    that.msForm.perCrpt = null
    await that.$nextTick()
    that.$refs.workCrpt && that.$refs.workCrpt.setCrpt(that.msForm.perCrpt)
  }
  // 用工
  if (that.msForm.peType.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && that.msForm.peType.indexOf(CodeEnum.PE_RADIATION.key) === -1 && that.msForm.peType.length) {
    that.msForm.workCrpt = null
    await that.$nextTick()
    that.$refs.workCrpt && that.$refs.workCrpt.setEchoCrptId(null)
  }
  // 设置vuex中企业单位
  if (!that.msForm.perCrpt) {
    that.$store.commit('RESERVATION_PER_CRPT', null)
  }
}

// 错误文件导出excel表格
const exportErrorFile = that => {
  // 获取导出文件名称
  const exportArr = []
  // 表格头排除
  const arr = [...that.peTypeTemplate.fieldsName]
  arr.push('错误原因')
  exportArr.push(arr)
  that.errorList.map(item => {
    const obj = {}
    const messageError = []
    item.verList.map(item1 => {
      obj[item1.key] = item1.value || '无'
      // 错误原因
      if (item1.error) {
        messageError.push(item1.error)
      }
    })
    const arr1 = that.peTypeTemplate.fields.map(e => {
      return obj[e] || '无'
    })
    // 错误原因'、'拼接
    arr1.push(messageError.join('、'))
    exportArr.push(arr1)
  })
  // 导出错误文件
  that.$msSystem.excelAoaTo(`${that.peTypeTemplate.name}错误文件${that.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, 'sheetName', exportArr, [], [], true)
}

// 获取人群分类在岗状态、接触危害因素
const asignByWorkSateList = that => {
  const arr = that.batchVerList.filter(e => !e.hasError).map(item => item.verList)
  if (!arr || !arr.length) return []
  const newArr = arr.map(item => {
    const obj = {}
    item.forEach(e => {
      if (e.key === 'workStateName') {
        obj.wrksta = e.other
      }
      if (e.key === 'badrsnNames') {
        obj.badrsn = e.value.trim()
      }
      if (e.key === 'signTypeName') {
        obj.progName = e.value.trim()
      }
    })
    return obj
  })
  return newArr
}

// 获取人群分类编码、名称、性别
const asignList = that => {
  const arr = that.batchVerList.filter(e => !e.hasError).map(item => item.verList)
  const sexArr = []
  if (!arr || !arr.length) return []
  const newArr = []
  arr.map(item => {
    const obj = {}
    item.map(e => {
      if (e.key === 'signTypeName') {
        obj.signTypeName = e.value.trim()
        obj.signType = e.value.trim()
      }
      if (e.key === 'sexName') {
        obj.sex = e.other
      }
    })
    newArr.push(obj)
    sexArr.push(obj)
  })
  // 去重
  const uniqueArr = [...new Set(newArr.map(e => e.signType))]
  const list = []
  uniqueArr.forEach(e => {
    list.push(newArr.filter(t => t.signType === e))
  })
  // 统计重复项
  const mlist = []
  list.forEach((i, index) => {
    mlist.push({
      signTypeName: (i.length && i[0].signTypeName) || '',
      signType: uniqueArr[index],
      num: i.length
    })
  })
  return signTypeSex(mlist, sexArr)
}

// 人群分类中的性别
const signTypeSex = (mlist, sexArr) => {
  const newMlist = []
  if (!mlist.length) return newMlist
  for (let i = 0, length = mlist.length; i < length; i++) {
    const fiterMlist = sexArr.filter(e => e.signType === mlist[i].signType)
    const sexList = fiterMlist.map(e => e.sex || '')
    // 统计性别男|女|不分性别各多少  CodeEnum.CODE_SEX_MAN.key CodeEnum.CODE_SEX_WOMAN.key
    const sexManNum = sexList.filter(e => e == CodeEnum.CODE_SEX_MAN.key).length
    const sexWomanNum = sexList.filter(e => e == CodeEnum.CODE_SEX_WOMAN.key).length
    const sexMixNum = sexList.filter(e => e == '').length
    if (sexManNum !== 0) {
      mlist[i].sex = CodeEnum.CODE_SEX_MAN.key
      mlist[i].num = sexManNum
      newMlist.push(JSON.parse(JSON.stringify(mlist[i])))
    }
    if (sexWomanNum !== 0) {
      mlist[i].sex = CodeEnum.CODE_SEX_WOMAN.key
      mlist[i].num = sexWomanNum
      newMlist.push(JSON.parse(JSON.stringify(mlist[i])))
    }
    if (sexMixNum !== 0) {
      mlist[i].sex = null
      mlist[i].num = sexMixNum
      newMlist.push(JSON.parse(JSON.stringify(mlist[i])))
    }
  }
  return newMlist
}

// 处理返回的批量导入的excel模板数据
const handlerDataList = that => {
  if (!that.excelList.length) return
  return matchObj(that)
}

export default {
  setDefaultPeType,
  peTypeLocalTemplate,
  generateUid,
  excelAnalytical,
  importVerificationRequestApi,
  clearData,
  exportErrorFile,
  asignList,
  handlerDataList,
  asignByWorkSateList
}

// 成功获取uid
const generateUidSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.excelUid = data.uid
    that.submit()
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 成功返回excel解析文件
const excelAnalyticalSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  // 清除上传文件file-list
  that.$refs.msUpload && that.$refs.msUpload.clearFiles()
  if (data.type === '00') {
    that.uploadFiles.splice(0, that.uploadFiles.length)
    that.excelList = (data.excelList && data.excelList[0]) || []
    that.submitDataList.splice(0, that.submitDataList.length)
    // 处理返回的批量导入的数据
    that.submitDataList = handlerDataList(that)
    // 进度条弹框
    that.$refs.reservationBatchProgress && that.$refs.reservationBatchProgress.setShow(that.totalNum)
    that.batchVerList.splice(0, that.batchVerList.length)
    // 批量校验导入
    that.importVerification()
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 对象属性、值匹配
const matchObj = that => {
  // 获取对应体检类型的表头文字
  const fieldsName = that.peTypeTemplate && that.peTypeTemplate.fieldsName
  // 获取对应体检类型的字段
  const fields = that.peTypeTemplate && that.peTypeTemplate.fields
  // 返回的数据去掉表头行/同时过滤为空的对象
  const dataList = (that.excelList && that.excelList.slice(1)).filter(item => JSON.stringify(item) !== '{}')
  // 获取返回的文件和对应体检类型的表头匹配项
  const newObj = {}
  // 获取导入的表头
  const values = Object.values(that.excelList[0])
  fieldsName.map((item, idx) => {
    const index = values.findIndex(e => e === item)
    for (const i in that.excelList[0]) {
      if (item === that.excelList[0][i]) {
        newObj[i] = item
      } else if (index === -1) {
        newObj[`cell00${idx}`] = item
      }
    }
  })
  const arr = []
  // 返回的文件按照适配的表头进行过滤
  dataList.map(e => {
    const obj = {}
    for (const i in newObj) {
      obj[i] = e[i] === undefined || e[i] === null ? '' : e[i]
    }
    arr.push(obj)
  })
  // 处理返回值和对应的字段
  const newDataList = []
  arr.map(e => {
    const obj1 = {}
    const list = Object.values(e)
    fields.map((value, index) => {
      obj1[value] = list[index]
    })
    obj1.settStats = 0
    obj1.peTypes = that.msForm.peType.join(',')
    obj1.ifTransfer = that.ifTransfer
    delete obj1.jjzStr
    delete obj1.zybStr
    newDataList.push(obj1)
  })
  that.totalNum = newDataList.length
  // 数组按照500长度分割成若干数组
  return CommonJs.group(newDataList, 500)
}

// 处理返回的数据、国籍、民族默认赋值
const handlerBatchVerList = (data, that) => {
  if (!data.length) return
  return data.map(e => {
    let workOther = '',
      preWorkOther = '',
      afterWorkOther = ''
    e.verList.map(e1 => {
      if (e1.key === 'userNationName' && !e1.value && !e1.other) {
        e1.value = '汉族'
        e1.other = CodeEnum.CODE_TYPE_USER_NATION.key
      }
      if (e1.key === 'countryName' && !e1.value && !e1.other) {
        e1.value = '中国'
        e1.other = CodeEnum.CODE_TYPE_COUNTRY.key
      }
      // 工种-其他说明
      if (!that.ifTransfer && e1.key === 'workTypeName') {
        workOther = e1.workOther || ''
      }
      // 转岗前
      if (that.ifTransfer && e1.key === 'preWorkTypeName') {
        preWorkOther = e1.workOther
      }
      // 转岗后工种
      if (that.ifTransfer && e1.key === 'afterWorkTypeName') {
        afterWorkOther = e1.workOther
      }
      return e1
    })
    // 工种其他说明导入
    if (!that.ifTransfer) {
      // 非转岗
      e.verList.push({
        key: 'workOther',
        value: workOther
      })
    } else {
      // 转岗
      e.verList.push(
        {
          key: 'preWorkOther',
          value: preWorkOther
        },
        {
          key: 'afterWorkOther',
          value: afterWorkOther
        }
      )
    }

    return e
  })
}
