import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'

// 获取public中的下载模板
const peTypeLocalTemplate = that => {
  that.peTypeTemplate = [
    {
      key: CodeEnum.PE_EMPLOYED.key,
      name: '标准配置导入',
      path: `${that.baseUrl}files/REGISTER_T_EMP.xlsx`,
      fieldsName: ['编号', '项目编码', '项目名称', '符号', '项目结果', '计量单位', '最大值', '最小值', '参考值', '合格标记', '重大异常标记', '检查医生', '检查时间', '审核医生', '审核日期'],
      fields: ['exportCode', 'bhkitmCode', 'bhkitmName', 'exportSymbol', 'rslt', 'unitMeasure', 'maxValue', 'minValue', 'stnd', 'exportQualified', 'exportFollow', 'examDoctor', 'exportExamTime', 'exveDoctor', 'exportExveTime']
    },
    {
      key: CodeEnum.PE_HIRE.key,
      name: '批量导入模板-招工',
      path: `${that.baseUrl}files/REGISTER_T_HIRE.xlsx`,
      fieldsName: ['人员姓名', '证件类型', '证件号码', '性别', '年龄', '出生日期', '婚姻状况', '国籍', '民族', '家庭地址', '联系电话', '人群分类', '部门', '工号', '备注'],
      fields: ['personName', 'cardTypeName', 'idc', 'sexName', 'ageStr', 'birthdayStr', 'maritalStatusName', 'countryName', 'userNationName', 'familyAddr', 'mobileTel', 'signTypeName', 'orgName', 'workNum', 'rmk']
    },
    {
      key: CodeEnum.PE_PROFESSIONAL.key,
      name: '批量导入模板-职业',
      path: `${that.baseUrl}files/REGISTER_T_PRO.xlsx`,
      fieldsName: ['人员姓名', '证件类型', '证件号码', '性别', '年龄', '出生日期', '婚姻状况', '国籍', '民族', '家庭地址', '联系电话', '人群分类', '部门', '工号', '工种', '其他工种具体说明', '接触危害因素', '监测类型', '总工龄（年）', '总工龄（月）', '接害工龄（年）', '接害工龄（月）', '备注'],
      fields: ['personName', 'cardTypeName', 'idc', 'sexName', 'ageStr', 'birthdayStr', 'maritalStatusName', 'countryName', 'userNationName', 'familyAddr', 'mobileTel', 'signTypeName', 'orgName', 'workNum', 'workTypeName', 'workOther', 'expoHazards', 'moniTypeStr', 'workYearStr', 'workMonthStr', 'touchBadWorkYearStr', 'touchBadWorkMonthStr', 'rmk']
    },
    {
      key: CodeEnum.PE_RADIATION.key,
      name: '批量导入模板-放射',
      path: `${that.baseUrl}files/REGISTER_T_RAD.xlsx`,
      fieldsName: ['人员姓名', '证件类型', '证件号码', '性别', '年龄', '出生日期', '婚姻状况', '国籍', '民族', '家庭地址', '联系电话', '人群分类', '部门', '工号', '工种', '其他工种具体说明', '接触危害因素', '照射种类', '监测类型', '职务', '文化程度', '总工龄（年）', '总工龄（月）', '接害工龄（年）', '接害工龄（月）', '剂量检测单位', '知识培训单位', '备注'],
      fields: ['personName', 'cardTypeName', 'idc', 'sexName', 'ageStr', 'birthdayStr', 'maritalStatusName', 'countryName', 'userNationName', 'familyAddr', 'mobileTel', 'signTypeName', 'orgName', 'workNum', 'workTypeName', 'workOther', 'expoHazards', 'prfraysrtName', 'moniTypeStr', 'positionName', 'degreeEduName', 'workYearStr', 'workMonthStr', 'touchBadWorkYearStr', 'touchBadWorkMonthStr', 'emitchkunit', 'trainunit', 'rmk']
    },
    {
      key: CodeEnum.PE_PUBLIC.key,
      name: '批量导入模板-公卫',
      path: `${that.baseUrl}files/REGISTER_T_PUB.xlsx`,
      fieldsName: ['人员姓名', '证件类型', '证件号码', '性别', '年龄', '出生日期', '婚姻状况', '国籍', '民族', '家庭地址', '现住址', '联系电话', '社保编号', '人群分类', '备注'],
      fields: ['personName', 'cardTypeName', 'idc', 'sexName', 'ageStr', 'birthdayStr', 'maritalStatusName', 'countryName', 'userNationName', 'familyAddr', 'curAddrZoneCode', 'mobileTel', 'peCode', 'signTypeName', 'rmk']
    },
    {
      key: CodeEnum.PE_WELFARE.key,
      name: '批量导入模板-福利',
      path: `${that.baseUrl}files/REGISTER_T_WEL.xlsx`,
      fieldsName: ['人员姓名', '证件类型', '证件号码', '性别', '年龄', '出生日期', '婚姻状况', '国籍', '民族', '家庭地址', '联系电话', '人群分类', '部门', '工号', '备注'],
      fields: ['personName', 'cardTypeName', 'idc', 'sexName', 'ageStr', 'birthdayStr', 'maritalStatusName', 'countryName', 'userNationName', 'familyAddr', 'mobileTel', 'signTypeName', 'orgName', 'workNum', 'rmk']
    }
  ]
}

// 生成Excel解析UID
const generateUid = that => {
  that.$store.commit('ROUTER_LOADING', true)
  const file = that.peTypeTemplate[0]
  if (!file) return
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
  if (!that.submitDataList.length || !that.submitDataList[that.progressIndex] || (that.submitDataList[that.progressIndex] && !that.submitDataList[that.progressIndex].length)) return
  that.$store.commit('ROUTER_LOADING', true)
  return new Promise((resolve, reject) => {
    that.$msSystem.postJson(
      that.api + '/npe/batchBhksubCheck-1',
      {
        dockpfUid: that.uid,
        bhksubList: that.submitDataList[that.progressIndex]
      },
      true,
      true,
      res => {
        that.$store.commit('ROUTER_LOADING', false)
        if (res.type === '00') {
          // 处理返回的数据
          const batchVerList = handlerBatchVerList(res.batchVerList || []) || []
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
const clearData = that => {
  that.excelList = []
  that.batchVerList = []
  that.currentTableList = []
  that.dataList = []
  that.errorList = []
  that.submitDataList = []
  that.totalNum = 0
  that.currentPage = 1
  that.progressNum = 0
  that.progressIndex = 0
  that.isError = false
  that.msForm.ifOut = false
}

// 错误文件导出excel表格
const exportErrorFile = that => {
  // 获取导出文件名称
  const file = that.peTypeTemplate[0]
  if (!file) return
  const exportArr = []
  // 表格头排除
  const arr = [...file.fieldsName]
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
    const arr1 = file.fields.map(e => {
      return obj[e]
    })
    // 错误原因'、'拼接
    arr1.push(messageError.join('、'))
    exportArr.push(arr1)
  })
  // 导出错误文件
  that.$msSystem.excelAoaTo(`${file.name}错误文件${that.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, 'sheetName', exportArr, [], [], true)
}

// 处理返回的批量导入的excel模板数据
const handlerDataList = that => {
  if (!that.excelList.length) return
  return matchObj(that)
}

export default { handlerDataList, peTypeLocalTemplate, generateUid, excelAnalytical, importVerificationRequestApi, clearData, exportErrorFile }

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
    that.batchVerList.splice(0, that.batchVerList.length)
    // 处理返回的批量导入的数据
    that.submitDataList = handlerDataList(that)
    if (!that.submitDataList.length) return
    // 进度条弹框
    that.$refs.registerBatchProgress && that.$refs.registerBatchProgress.setShow(that.totalNum)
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
  const file = that.peTypeTemplate[0]
  // 获取对应体检类型的表头文字
  const fieldsName = file && file.fieldsName
  // 获取对应体检类型的字段
  const fields = file && file.fields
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
    newDataList.push(obj1)
  })
  that.totalNum = newDataList.length
  // 数组按照500长度分割成若干数组
  return CommonJs.group(newDataList, 500)
}

// 处理返回的数据、国籍、民族默认赋值
const handlerBatchVerList = data => {
  if (!data.length) return
  return data.map(e => {
    let workOther = ''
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
      if (e1.key === 'workTypeName') {
        workOther = e1.workOther || ''
      }
      return e1
    })
    // 工种其他说明导入
    e.verList.push({
      key: 'workOther',
      value: workOther
    })
    return e
  })
}
