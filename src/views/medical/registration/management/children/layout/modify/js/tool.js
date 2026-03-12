import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'

// 设置_this
let _this
const setThat = that => {
  _this = that
}

// 监测类型
const monitors = [CodeEnum.MON_CONVENTIONAL, CodeEnum.MON_INITIATIVE, CodeEnum.MON_OTHER]

const monitorStr = type => {
  if (!type) return
  return monitors.find(item => item.key === type).value
}
/**
 * 证件类型校验规则
 * 身份证
 * 护照
 * 港澳台居民通行证
 * 军官证
 */
const validatorTypeIdc = (rule, value, callback, type, that) => {
  if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
  if (value === undefined || value === null || value.length === 0) return callback(new Error('请输入证件号码'))
  // 身份证
  if (type === CodeEnum.CODE_TYPE_IDC.key) return that.$msValidate.idcCode(rule, value, callback)
  // 护照
  if (type === CodeEnum.CODE_TYPE_PASSPORT.key && !/^([A-Z]|[0-9]){5,17}$/g.test(value)) return callback(new Error('请输入正确的护照'))
  // 港澳台居民通行证
  if (type === CodeEnum.CODE_TYPE_PASS.key) return callback()
  // 军官证
  if (type === CodeEnum.CODE_TYPE_COME.key && !/^[\u4E00-\u9FA5](字第)([0-9A-Z]{4,8})(号?)$/g.test(value)) return callback(new Error('请输入正确的军官证'))
  return callback()
}

// 出生日期
const birthday = (rule, value, callback) => {
  if (value === undefined || value === null || value === '') return callback(new Error('请选择出生日期'))
  if (_this.msForm.birthdayStr.error) return callback(new Error(_this.msForm.birthdayStr.error))
  return callback()
}

const sex = (rule, value, callback) => {
  if (value === undefined || value === null || value === '') return callback(new Error('请选择性别'))
  if (_this.msForm.sexName.error) return callback(new Error(_this.msForm.sexName.error))
  return callback()
}

const age = (rule, value, callback) => {
  if (value === undefined || value === null || value === '') return callback(new Error('请输入年龄'))
  if (_this.msForm.ageStr.error) return callback(new Error(_this.msForm.ageStr.error))
  return callback()
}

// 工种校验
const validatorWorkType = (rule, value, callback, that, workTypeName) => {
  if (value === undefined || value === null || value === '') return callback(new Error('请选择工种'))
  if (value && that.msForm[workTypeName].value && that.msForm[workTypeName].value.includes('其他') && !that.msForm[workTypeName].workOther) return callback(new Error('请选择工种'))
  return callback()
}

// 总工龄（年）要小于等于当前人员年龄
const workYear = (rule, value, callback) => {
  if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
  if (value === undefined || value === null || value === '') return callback(new Error('请输入总工龄（年）'))
  if (/[\u4E00-\u9FA5]+/g.test(value)) return callback(new Error('总工龄（年）格式错误'))
  if (_this.msForm.ageStr.value !== undefined && _this.msForm.ageStr.value !== null && _this.msForm.ageStr.value !== '' && eval(value) > eval(_this.msForm.ageStr.value)) return callback(new Error('总工龄（年）要小于等于当前人员年龄'))
  return callback()
}

// 总工龄（月）要小于等于11
const workMonth = (rule, value, callback) => {
  if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
  if (value === undefined || value === null || value === '') return callback(new Error('请输入总工龄（月）'))
  if (/[\u4E00-\u9FA5]+/g.test(value)) return callback(new Error('总工龄（月）格式错误'))
  if (eval(value) > 11) return callback(new Error('总工龄（月）要小于等于11'))
  return callback()
}

// 接害工龄（年）要小于等于当前人员年龄
// 接害工龄（年）要小于等于总工龄（年）
const touchBadWorkYear = (rule, value, callback) => {
  if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
  if (value === undefined || value === null || value === '') return callback(new Error('请输入接害工龄（年）'))
  if (/[\u4E00-\u9FA5]+/g.test(value)) return callback(new Error('接害工龄格式错误'))
  if (_this.msForm.ageStr.value !== undefined && _this.msForm.ageStr.value !== null && _this.msForm.ageStr.value !== '' && eval(value) > eval(_this.msForm.ageStr.value)) return callback(new Error('接害工龄（年）要小于等于当前人员年龄'))
  if (_this.msForm.workYearStr.value !== undefined && _this.msForm.workYearStr.value !== null && _this.msForm.workYearStr.value !== '' && eval(value) > eval(_this.msForm.workYearStr.value)) return callback(new Error('接害工龄（年）要小于等于总工龄（年）'))
  return callback()
}

// 接害工龄（月）要小于等于11
// 接害工龄（年）等于总工龄（年）时，接害工龄（月）要小于等于总工龄（月）
const touchBadWorkMonth = (rule, value, callback) => {
  if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
  if (value === undefined || value === null || value === '') return callback(new Error('请输入接害工龄（月）'))
  if (/[\u4E00-\u9FA5]+/g.test(value)) return callback(new Error('接害工龄格式错误'))
  if (eval(value) > 11) return callback(new Error('接害工龄（月）要小于等于11'))
  if (_this.msForm.touchBadWorkYearStr.value === undefined || _this.msForm.touchBadWorkYearStr.value === null || _this.msForm.touchBadWorkYearStr.value === '') return callback()
  if (_this.msForm.workYearStr.value === undefined || _this.msForm.workYearStr.value === null || _this.msForm.workYearStr.value === '') return callback()
  if (_this.msForm.workMonthStr.value === undefined || _this.msForm.workMonthStr.value === null || _this.msForm.workMonthStr.value === '') return callback()
  if (eval(_this.msForm.touchBadWorkYearStr.value) === eval(_this.msForm.workYearStr.value) && eval(value) > eval(_this.msForm.workMonthStr.value)) return callback(new Error('接害工龄（月）要小于等于总工龄（月）'))
  return callback()
}

// 通用组件码表回显
const defaultSimpleCode = (that, msForm) => {
  // 体检类型组件下拉数据渲染
  that.$refs[that.peTypeRef] && that.$refs[that.peTypeRef].setDataList(that.peTypeList)
  // 体检类型
  that.$nextTick(() => {
    that.$refs[that.peTypeRef] && that.$refs[that.peTypeRef].setEchoDataKeyList([])
    that.$refs[that.peTypeRef] && that.$refs[that.peTypeRef].setEchoDataKeyList(that.peType)
  })
  // 证件类型
  that.$refs.cardType.setEchoCodeNo(msForm.cardTypeName.other)
  // 性别
  that.$refs.sex.setEchoCodeNo(msForm.sexName.other)
  // 国籍
  that.$refs.country.setEchoCodeNo(msForm.countryName.other)
  // 民族
  that.$refs.userNation.setEchoCodeNo(msForm.userNationName.other)
  // 现住址
  if (!msForm.curAddrZoneCode.error && msForm.curAddrZoneCode.other) {
    that.$refs.zoneCodeArea && that.$refs.zoneCodeArea.initSearch(msForm.curAddrZoneCode.other)
  } else if (!msForm.curAddrZoneCode.error && !msForm.curAddrZoneCode.other) {
    // 获取当前登录人的地区编码-市
    const subZoneCode12 = CommonJs.subZoneCode(that, that.users)
    that.$refs.zoneCodeArea && that.$refs.zoneCodeArea.initSearch(subZoneCode12)
  } else {
    that.$refs.zoneCodeArea && that.$refs.zoneCodeArea.initSearch()
  }
  // 人员标签
  const labes = that.msForm.labelNames.other && that.msForm.labelNames.other.split('、')
  that.$refs.managerTagIndex && that.$refs.managerTagIndex.setEchoCheckDataCodeList(labes || [])
  // 业务
  // 婚姻状况
  that.$refs.maritalStatus && that.$refs.maritalStatus.setEchoCodeNo(msForm.maritalStatusName.other)
  // 文化程度
  that.$refs.degreeEdu && that.$refs.degreeEdu.setEchoCodeNo(msForm.degreeEduName.other)
  // 发证类别
  that.$refs.certType && that.$refs.certType.setEchoCodeNo(msForm.certTypeName.other)
  // 监测类型
  that.$refs.monitor && that.$refs.monitor.setKey(msForm.moniTypeStr.other)
  // 工种
  that.setWorkTypeCom()
  // 部门
  // 设置部门下拉选择
  that.setParameters()
  // 设置部门输入框中的值
  that.$refs.organRef && that.$refs.organRef.setInput(msForm.orgName.value)
  // 放射照射种类回显
  const codeNos = msForm.prfraysrtName.other && msForm.prfraysrtName.other.split('、')
  that.$refs.exposureIndex && that.$refs.exposureIndex.setEchoCheckDataCodeList(codeNos)
  // 剂量检测单位
  that.$refs.meterCodeRef && that.$refs.meterCodeRef.setEchoCodeNo(msForm.emitchkunit.other)
  // 知识培训单位
  that.$refs.knowledgeCodeRef && that.$refs.knowledgeCodeRef.setEchoCodeNo(msForm.trainunit.other)
  if (!that.ifTransfer) return
  // 转岗（部门、工种）回显
  defaultTransferSimpleCode(that, msForm)
}

const defaultTransferSimpleCode = (that, msForm) => {
  // 转岗前
  // 部门下拉选择
  that.setParameters()
  // 设置部门输入框中的值
  that.$refs.preOrg && that.$refs.preOrg.setInput(msForm.preOrgName.value)
  // 工种
  // that.$refs.preWorkType && that.$refs.preWorkType.setEchoCodeNo(msForm.preWorkTypeName.other, msForm.preWorkTypeName.workOther)
  // 转岗后
  // 设置部门输入框中的值
  that.$refs.afterOrg && that.$refs.afterOrg.setInput(msForm.afterOrgName.value)
  // 工种
  // that.$refs.afterWorkType && that.$refs.afterWorkType.setEchoCodeNo(msForm.afterWorkTypeName.other, msForm.afterWorkTypeName.workOther)
}

// 提交必填验证
const userInfoValidate = async (that, ifValid) => {
  let flag = false
  that.$refs.msForm.validate(valid => {
    if (valid) {
      flag = valid
    }
  })

  // 主动监测工种选择 | 企业rid
  if (that.msForm.moniTypeStr.other === CodeEnum.MON_INITIATIVE.key && ((!that.ifTransfer && !that.msForm.workTypeName.other) || (!flag && that.ifTransfer && !that.msForm.preWorkTypeName.other && !that.msForm.afterWorkTypeName.other))) {
    const ifInitiative = await CommonJs.ifActiveCrpt(that, that.registrationPerCrpt?.rid)
    const message = !that.registrationPerCrpt?.rid ? '请先选择企业' : that.registrationPerCrpt?.rid && !ifInitiative ? '当前企业不是主动监测企业，请确认监测类型是否正确？' : ''
    if (message) {
      that.$msSystem.message(`${message}`, 'error')
      flag = false
    }
  }
  // 职业、放射体检登记年龄限制
  if (flag && ifValid) {
    flag = CommonJs.ageLimitNoticeMessage(that, that.peType, that.msForm.ageStr.value, that.fsAgeLimit, that.zyAgeLimit)
  }
  return flag
}

// 清除校验
const msFormClearValidate = that => {
  that.$nextTick(() => {
    that.$refs.msForm && that.$refs.msForm.clearValidate()
  })
}

// 清除单个校验
const msFormItemClearValidate = (that, value) => {
  if (that.msForm[value].other) {
    that.msForm[value].error = null
    that.$refs.msForm && that.$refs.msForm.clearValidate([`${value}.other`])
  }
}

// 获取校验导入的接口
const importVerification = that => {
  that.$store.commit('ROUTER_LOADING', true)
  const dataList = []
  dataList.push(handlerMsForm(that))
  that.$msSystem.postJson(that.api + '/npe/batchVerInformation-1', { crptId: that.registrationPerCrpt?.rid || '', combiChoose: that.ifPortfolio, bhkExpList: dataList }, true, true, importVerificationSuccess, that.error, that)
}

// 处理弹框中的数据显示
const handlerDialogData = that => {
  initFormData(that)
  if (that.originRow && that.originRow.verList && that.originRow.verList.length) {
    const newOriginRow = JSON.parse(JSON.stringify(that.originRow))
    newOriginRow.verList.map(item => {
      for (const i in that.msForm) {
        if (item.key === i) {
          that.msForm[i] = Object.assign(that.msForm[i], item)
        }
        if (item.key === 'labelList' && i === 'labelNames') {
          that.msForm[i] = Object.assign(that.msForm[i], item)
        }
        if (item.key === 'startTouchBadDateStr' && i === 'startTouchBadDateStr' && item.error) {
          that.msForm[i].value = ''
        }
      }
    })
  }
  // 默认回显
  that.$nextTick(() => {
    defaultSimpleCode(that, that.msForm)
    userInfoValidate(that, false)
  })
}

// 初始化form表单中的数据
const initFormData = that => {
  for (const i in that.msForm) {
    // 工种 其他清除
    if (i === 'workTypeName' || i === 'preWorkTypeName' || i === 'afterWorkTypeName') {
      that.msForm[i].workOther = ''
    }
    if (that.msForm[i].other) {
      that.msForm[i].other = ''
    }
    if (that.msForm[i].value) {
      that.msForm[i].value = ''
    }
    if (that.msForm[i].error) {
      that.msForm[i].error = null
    }
  }
}
// 在岗状态组件过滤（职业、放射）
const filterWrkstaList = that => {
  // 职业：上岗前、在岗期间、离岗时、离岗后、应急检查
  // 放射：上岗前、在岗期间、离岗时、应急照射、事故照射
  let wrkstaExcludeList = []
  if (that.peType.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && that.peType.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    wrkstaExcludeList = [CodeEnum.WORK_ACCIDENT.key, CodeEnum.WORK_EMERGENCY.key]
  } else if (that.peType.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && that.peType.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    wrkstaExcludeList = [CodeEnum.WORK_AFTER.key, CodeEnum.WORK_HEALTH.key]
  } else if (that.peType.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && that.peType.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    wrkstaExcludeList = [CodeEnum.WORK_AFTER.key, CodeEnum.WORK_ACCIDENT.key, CodeEnum.WORK_EMERGENCY.key, CodeEnum.WORK_HEALTH.key]
  }
  that.$nextTick(() => {
    that.$refs.wrksta && that.$refs.wrksta.setExcludeWrkstaCodeList(wrkstaExcludeList)
  })
}

export default { setThat, monitorStr, validatorTypeIdc, birthday, sex, age, validatorWorkType, workYear, workMonth, touchBadWorkYear, touchBadWorkMonth, userInfoValidate, msFormClearValidate, msFormItemClearValidate, defaultSimpleCode, handlerMsForm, importVerification, handlerDialogData, initFormData, filterWrkstaList }

// 处理弹框提交修改的数据
const handlerMsForm = that => {
  const newForm = {}
  let workOther = '',
    preWorkOther = '',
    afterWorkOther = ''
  for (const i in that.msForm) {
    newForm[i] = that.msForm[i].value
    if (!that.ifTransfer && i === 'workTypeName') {
      // 工种-其他说明
      workOther = that.msForm[i].workOther
    }

    // 转岗前
    if (that.ifTransfer && i === 'preWorkTypeName') {
      preWorkOther = that.msForm[i].workOther
    }
    // 转岗后工种
    if (that.ifTransfer && i === 'afterWorkTypeName') {
      afterWorkOther = that.msForm[i].workOther
    }
  }
  // 工种其他
  newForm.workOther = workOther
  newForm.preWorkOther = preWorkOther
  newForm.afterWorkOther = afterWorkOther
  newForm.peTypes = that.peType.join(',')
  newForm.ifTransfer = that.ifTransfer || false
  return newForm
}

// 批量校验导入
const importVerificationSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // 校验通过
    if (data.batchVerList && data.batchVerList.length && !data.batchVerList[0].hasError) {
      that.dialogVisible = false
      that.$emit('updataList', handlerVer(data.batchVerList[0]))
      return
    }
    // 校验未通过
    that.originRow = (data.batchVerList && data.batchVerList.length && data.batchVerList[0]) || null
    handlerDialogData(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 处理校验后的数据
const handlerVer = res => {
  const obj = res.verList.find(e => e.key === 'workTypeName')
  const workOther = obj && obj.workOther
  res.verList.push({
    key: 'workOther',
    value: workOther
  })
  return res
}
