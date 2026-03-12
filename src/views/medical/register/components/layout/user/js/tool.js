import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'
import ToolsR from '../../../../js/tool'

// 监听键盘enter键
const addEnterListener = () => {
  if (window.__completeEnterBind__) return
  window.addEventListener('keydown', enterCallback)
  window.__completeEnterBind__ = true
}

// 移除键盘监听事件
const removeEnterListener = () => {
  window.removeEventListener('keydown', enterCallback)
  window.__completeEnterBind__ = false
}

// Enter键实现Tab键功能,回车键实现tab功能
const enterCallback = e => {
  if (e.keyCode === 13) {
    const ele = document.getElementsByClassName('el-popper')
    Array.from(ele).forEach(ele => {
      ele.style.display = 'none'
    })
    const container = findFormItem(document.activeElement)
    if (!container) return
    // 当前元素如果是textarea，有值换行，无值查找下一个元素
    const containerTextarea = container.querySelector('textarea')
    if (containerTextarea && containerTextarea.value) return
    e.preventDefault()
    // 查找下一个元素
    findInput(container)
  }
}

// 日期Enter事件特殊处理
const changeDateFocus = that => {
  const ele = document.querySelector('.el-picker-panel')
  ele.style.display = 'none'
  const date = that.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
  const domValue = that.msForm.generalInfo.birthday
  if (!domValue) {
    that.msForm.generalInfo.birthday = date
  }
  const container = findFormItem(document.activeElement)
  if (!container) return
  findInput(container)
}

// 历史人员信息
let empInfo = {}

// 清除校验
const msFormClearValidate = that => {
  that.$nextTick(() => {
    that.$refs.msForm.clearValidate()
  })
}

/**
 * 证件类型校验规则
 * 身份证
 * 护照
 * 港澳台居民通行证 /^830000(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dX]$/
 * 军官证
 */
const validatorTypeIdc = (rule, value, callback, type, that) => {
  if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
  if (value === undefined || value === null || value.length === 0) return callback(new Error('请输入证件号码'))
  // that.$msValidate.idcCode(rule, value, callback)
  // 身份证
  if (type === CodeEnum.CODE_TYPE_IDC.key && !CommonJs.ifIdcCode(value)) return callback(new Error('请输入正确的身份证号'))
  // 护照
  if (type === CodeEnum.CODE_TYPE_PASSPORT.key && !/^([A-Z]|[0-9]){5,17}$/g.test(value)) return callback(new Error('请输入正确的护照'))
  // 港澳台居民通行证
  const patt4 = /^[HM]{1}\d{8}$/
  const patt5 = /^[HM]{1}\d{10}$/
  const patt = /^(?:\d{8}|\d{10}|\d{18})$/
  if (type === CodeEnum.CODE_TYPE_PASS.key) return callback()
  // 军官证
  if (type === CodeEnum.CODE_TYPE_COME.key && !/^[\u4E00-\u9FA5](字第)([0-9A-Z]{4,8})(号?)$/g.test(value)) return callback(new Error('请输入正确的军官证'))
  return callback()
}

// 接触危害因素校验
const validateExpoHazards = (rule, value, callback, flag) => {
  // 去除开头的空格
  const str = (value && value.trimStart()) || null
  const message = flag === 1 ? '接触' : '放射'
  if (str === undefined || str === null || str === '') return callback(new Error(`请输入${message}危害因素`))
  return callback()
}

// 照射种类校验
const validatorprfraysrtList = (rule, value, callback, that) => {
  if (that.PeTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1 && (!value || !value.length) && !that.ifTransfer) return callback(new Error('请选择照射种类'))
  return callback()
}

// 判断业务字段在不同的体检类型选择中显示
const accordPeType = (PeTypeList, peTypeList) => {
  const accordPeTypeList = PeTypeList.filter(item => peTypeList.indexOf(item) !== -1)
  return accordPeTypeList.length ? true : false
}

// 职业、放射危害因素赋值
const expoHazards = that => {
  that.msForm.businessInfo.badrsnList.value.length = 0
  const badrsnList = (that.$refs.hazardIndex && that.$refs.hazardIndex.getCheckDataList()) || []
  // 原始数据赋值
  that.msForm.businessInfo.badrsnList.value.push(...ToolsR.hazardsHandler(badrsnList || []))
  // 接触危害因素赋值
  ToolsR.expoHazardInfo(that.msForm.businessInfo.badrsnList.value)
}

// 获取岗位信息
const getWorkInfoList = that => {
  const workInfoList = []
  that.PeTypeList.map(item => {
    const obj = {}
    obj.peType = item
    // if (item !== CodeEnum.PE_PUBLIC.key) {
    obj.orgName = that.msForm.businessInfo.orgName.value || null
    obj.workNum = that.msForm.businessInfo.workNum.value || null
    // }
    if (item === CodeEnum.PE_PROFESSIONAL.key || item === CodeEnum.PE_RADIATION.key) {
      obj.workType = that.msForm.businessInfo.workType.value || null
      obj.workOther = that.msForm.businessInfo.workOther.value || null
      obj.workState = that.msForm.businessInfo.workState.value || null
    }
    if (item === CodeEnum.PE_PROFESSIONAL.key) {
      obj.expoHazards = that.msForm.businessInfo.expoHazards.value || null
      obj.badrsnList = that.msForm.businessInfo.badrsnList.value.filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
    }
    if (item === CodeEnum.PE_RADIATION.key) {
      obj.expoRaHazards = that.msForm.businessInfo.expoRaHazards.value || null
      obj.badrsnList = that.msForm.businessInfo.badrsnList.value.filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
      obj.prfraysrtList = that.msForm.businessInfo.prfraysrtList.value || []
    }
    workInfoList.push(obj)
  })
  return workInfoList
}

// 判断是否有对应的体检类型的信息要清除
const ifClearPeTypeInfo = (that, peType, mutexPeTypeList, ifTransfer) => {
  let flag = false
  for (const i in that.msForm.businessInfo) {
    // 是否转岗切换
    // 切换体检类型是否有职业、放射
    if (~~peType !== 7) {
      const intersectionArr = that.msForm.businessInfo[i].key.filter(v => mutexPeTypeList.includes(v))
      if (intersectionArr.length && ((i !== 'badrsnList' && i !== 'prfraysrtList' && that.msForm.businessInfo[i].value) || (that.msForm.businessInfo[i].value && that.msForm.businessInfo[i].value.length))) {
        // 取消勾选
        if (mutexPeTypeList.length && mutexPeTypeList.indexOf(peType) !== -1) {
          const newarr = that.msForm.businessInfo[i].key.filter(v => that.PeTypeList.includes(v))
          if (that.msForm.businessInfo[i].key.indexOf(peType) !== -1 && newarr.length === 1) {
            // 监测类型为默认值不显示提示弹框
            if (i === 'moniType' && that.msForm.businessInfo[i].value === CodeEnum.MON_CONVENTIONAL.key) {
              continue
            } else {
              flag = true
              break
            }
          }
        } else if (that.msForm.businessInfo[i].key.indexOf(peType) === -1) {
          // 监测类型为默认值不显示提示弹框
          if (i === 'moniType' && that.msForm.businessInfo[i].value === CodeEnum.MON_CONVENTIONAL.key) {
            continue
          } else {
            flag = true
            break
          }
        }
      }
    } else if (~~peType === 7 && !mutexPeTypeList.length) {
      // 判断体检类型是职业的字段是否有信息CodeEnum.PE_PROFESSIONAL.key;
      if (i !== 'perCrpt' && i !== 'workCrpt' && i !== 'moniType' && i !== 'position' && that.msForm.businessInfo[i].key.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && ((i !== 'badrsnList' && i !== 'prfraysrtList' && that.msForm.businessInfo[i].value) || (that.msForm.businessInfo[i].value && that.msForm.businessInfo[i].value.length))) {
        flag = true
        break
      }
    }
  }
  return flag
}

// 提交必填验证
const userInfoValidate = that => {
  let flag = false
  that.$refs.msForm.validate(valid => {
    if (valid) {
      flag = valid
    }
  })
  // 职业、放射体检登记年龄限制
  if (flag) {
    flag = CommonJs.ageLimitNoticeMessage(that, that.PeTypeList, that.msForm.generalInfo.age, that.fsAgeLimit, that.zyAgeLimit)
  }
  // 非转岗、职业、放射危害因素必选（职业放射混合体检）
  if (!that.ifTransfer && flag && that.PeTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1 && that.PeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1) {
    const workInfoList = getWorkInfoList(that)
    flag = CommonJs.verifyHazards(that, workInfoList)
  }
  return flag
}

// 根据读卡器获取民族转成codeNo、组件显示
const unationalCodeNo = (that, value) => {
  let result = {}
  if (that.unationalList.length && value) {
    result = that.unationalList.find(item => item.codeName === value)
  }
  // 民族赋值
  that.msForm.generalInfo.userNation = (result && result.codeNo) || ''
  // 组件回显
  that.$nextTick(() => {
    that.$refs.userNation.setEchoCodeNo(that.msForm.generalInfo.userNation)
  })
}

// 根据身份证号获取历史人员信息
const empInfoAndBhkInfo = (that, flag, idcPhotoPath) => {
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    cardType: that.msForm.generalInfo.cardType,
    idc: that.msForm.generalInfo.idc
  }
  // 职业|放射
  if (that.PeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 || that.PeTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    const peArr = that.PeTypeList.filter(e => e === CodeEnum.PE_PROFESSIONAL.key || e === CodeEnum.PE_RADIATION.key)
    data.peTypeStr = peArr.join(',')
  }
  that.$msSystem.get(that.api + '/npe/getEmpInfoAndBhkInfo-1', data, true, true, empInfoAndBhkInfoSuccess, that.error, { that, flag, idcPhotoPath: idcPhotoPath })
}

// 信息初始化
const initMsForm = that => {
  const obj = Object.assign({}, that.originalMsForm, that.msForm.generalInfo)
  const obj1 = {
    perCrpt: { rid: that.msForm.businessInfo.perCrpt.value || null },
    workCrpt: { rid: that.msForm.businessInfo.workCrpt.value || null },
    certType: that.msForm.businessInfo.certType.value,
    peCode: that.msForm.businessInfo.peCode.value,
    degreeEdu: that.msForm.businessInfo.degreeEdu.value,
    moniType: that.msForm.businessInfo.moniType.value,
    position: that.msForm.businessInfo.position.value
  }
  obj.workInfoList = that.getWorkInfoList(that)
  that.oldMsForm = Object.assign(obj, obj1)
}

// 历史人员信息赋值
const setHistoryInfo = that => {
  that.msForm.generalInfo = Object.assign(that.msForm.generalInfo, empInfo)
  that.msForm.generalInfo.idc = that.$msSm.sm4JsDecrypt(empInfo.idc)
  that.msForm.generalInfo.mobileTel = that.$msSm.sm4JsDecrypt(empInfo.mobileTel)
  that.msForm.businessInfo.peCode.value = that.$msSm.sm4JsDecrypt(empInfo.peCode)
  that.msForm.businessInfo.degreeEdu.value = empInfo.degreeEdu
  // 通用码表赋值
  defaultGeneralSimpleCode(that, empInfo)
  // 文化程度码表赋值
  that.$refs.degreeEdu && that.$refs.degreeEdu.setEchoCodeNo(that.msForm.businessInfo.degreeEdu.value)
  // 恢复是否读卡的默认值
  that.ifIdcReadInfo = false
  // 获取企业组件接口 (公卫排除)
  if (that.PeTypeList.length === 1 && that.PeTypeList.includes(CodeEnum.PE_PUBLIC.key)) return
  // 获取历史登记企业
  that.$refs.perCrpt && that.$refs.perCrpt.setHistoryEmpId(empInfo?.empId)
}

// 历史人员信息赋值
const setEmpInfo = empInfoOld => {
  empInfo = Object.assign({}, empInfoOld)
}

// 人员信息赋值
const setEmplyInfo = (that, emplyInfo, businessInfo, workInfoList, ifCopy) => {
  if (ifCopy) {
    delete emplyInfo.rid
  }
  if (that.differenceType === 1 && that.ifIdcReadInfo) {
    // 原始数据
    that.oldMsForm.idc = that.msForm.generalInfo.idc
    that.oldMsForm.sex = that.msForm.generalInfo.sex
    that.oldMsForm.birthday = that.msForm.generalInfo.birthday
    that.oldMsForm.personName = that.msForm.generalInfo.personName
  } else {
    that.oldMsForm.idc = that.$msSm.sm4JsDecrypt(emplyInfo.idc)
    that.oldMsForm.birthday = that.$msSystem.formatDate(emplyInfo.birthday, 'YYYY-MM-DD')
  }
  // 原始数据
  that.oldMsForm = Object.assign(that.oldMsForm, emplyInfo, businessInfo)
  that.oldMsForm.workInfoList = CommonJs.hanlderWorkInfoList(workInfoList)
  that.oldMsForm.mobileTel = that.$msSm.sm4JsDecrypt(emplyInfo.mobileTel)
  that.oldMsForm.peCode = that.$msSm.sm4JsDecrypt(businessInfo.peCode)
  // 数据回显默认赋值
  that.originalMsForm = Object.assign(that.originalMsForm, emplyInfo)
  if (!ifCopy) {
    // 人员信息展示数据
    if (that.differenceType === 1 && that.ifIdcReadInfo) {
      const newEmplyInfo = JSON.parse(JSON.stringify(emplyInfo))
      newEmplyInfo.idc = empInfo.idc
      newEmplyInfo.sex = empInfo.sex
      newEmplyInfo.personName = empInfo.personName
      newEmplyInfo.birthday = empInfo.birthday
      newEmplyInfo.age = empInfo.age
      that.msForm.generalInfo = Object.assign(that.msForm.generalInfo, newEmplyInfo)
    } else {
      that.msForm.generalInfo = Object.assign(that.msForm.generalInfo, emplyInfo)
      // 身份证号解密
      that.msForm.generalInfo.idc = that.$msSm.sm4JsDecrypt(emplyInfo.idc)
    }
    // 手机号解密
    that.msForm.generalInfo.mobileTel = that.$msSm.sm4JsDecrypt(emplyInfo.mobileTel)
    // 国籍、民族默认赋值 || CodeEnum.CODE_TYPE_COUNTRY.key || CodeEnum.CODE_TYPE_USER_NATION.key
    that.msForm.generalInfo.country = emplyInfo.country
    that.msForm.generalInfo.userNation = emplyInfo.userNation
  }
  // 业务信息
  that.msForm.businessInfo.perCrpt = Object.assign(that.msForm.businessInfo.perCrpt, businessInfo.perCrpt)
  that.msForm.businessInfo.workCrpt = Object.assign(that.msForm.businessInfo.workCrpt, businessInfo.workCrpt)
  that.msForm.businessInfo.perCrpt.value = businessInfo.perCrpt && businessInfo.perCrpt.rid
  that.msForm.businessInfo.workCrpt.value = businessInfo.workCrpt && businessInfo.workCrpt.rid
  that.msForm.businessInfo.certType.value = businessInfo.certType
  that.msForm.businessInfo.peCode.value = that.$msSm.sm4JsDecrypt(businessInfo.peCode)
  if (!ifCopy) that.msForm.businessInfo.degreeEdu.value = businessInfo.degreeEdu
  that.msForm.businessInfo.moniType.value = businessInfo.moniType ? businessInfo.moniType.toString() : CodeEnum.MON_CONVENTIONAL.key
  that.msForm.businessInfo.position.value = businessInfo.position
  that.canClearDepartmentOrder = false // 清除部门和工号标志位
  setTimeout(() => {
    // 保证详情（今日，复检，预约等）接口的部门和工号字段能回显上去
    that.canClearDepartmentOrder = true
  }, 500)

  if (ifCopy) {
    Object.assign(that.msForm.generalInfo, that.copyForm.generalInfo)
  }

  const arr = []
  let workState = ''
  if (!that.ifTransfer && workInfoList && workInfoList.length) {
    that.msForm.businessInfo.orgName.value = workInfoList[0].orgName
    that.msForm.businessInfo.workNum.value = workInfoList[0].workNum
    workInfoList.map(item => {
      if (item.workState) {
        workState = item.workState
      }
      if (item.peType === CodeEnum.PE_PROFESSIONAL.key) {
        // 工种
        that.msForm.businessInfo.workType.value = item.workType
        that.msForm.businessInfo.workOther.value = item.workOther || ''
        // 接触危害因素
        if (~~that.differenceType === 2) {
          // 复检
          that.msForm.businessInfo.expoHazards.value = (item.badrsnList && item.badrsnList.map(e => e.badrsnName).join('、')) || ''
        } else {
          that.msForm.businessInfo.expoHazards.value = item.expoHazards
        }
        arr.push(...(item.badrsnList || []))
      } else if (item.peType === CodeEnum.PE_RADIATION.key) {
        // 工种
        that.msForm.businessInfo.workType.value = item.workType
        that.msForm.businessInfo.workOther.value = item.workOther || ''
        // 放射接触危害因素
        if (~~that.differenceType === 2) {
          // 复检
          that.msForm.businessInfo.expoRaHazards.value = (item.badrsnList && item.badrsnList.map(e => e.badrsnName).join('、')) || ''
        } else {
          that.msForm.businessInfo.expoRaHazards.value = item.expoRaHazards
        }
        // 照射种类
        that.msForm.businessInfo.prfraysrtList.value = item.prfraysrtList || []
        arr.push(...(item.badrsnList || []))
      }
    })
  }

  // 设置vuex中的性别、岗位信息、危害因素
  that.$store.commit('REGISTER_USER_INFO', {
    sex: that.msForm.generalInfo.sex,
    workState: workState,
    expoHazardsList: arr
  })
  // 通用组件码表回显
  defaultGeneralSimpleCode(that, that.msForm.generalInfo)
  // 业务组件字段回显
  that.$nextTick(() => {
    defaultBusinessCode(that, that.msForm.businessInfo)
    that.disabledPerCrpt = CommonJs.perCrptDisabled(that)
    if (ifCopy) that.simpleCodeChangeSex(ifCopy)
  })
  // 恢复是否读卡的默认值
  that.ifIdcReadInfo = false
  if (that.disabledPerCrpt) return
  // 今日登记详情 获取历史企业
  that.$refs.perCrpt && that.$refs.perCrpt.setHistoryEmpId(emplyInfo?.empId)
}

// 清空人员基本信息
const clearUserInfo = that => {
  // 清除原始数据
  initOriginalMsForm(that)
  // 旧证件号
  that.idcOld = ''
  // 通用信息清除
  for (const i in that.msForm.generalInfo) {
    // 证件类型、国籍、民族、人员标签不清空，保持默认值
    if ((that.differenceType !== 1 || !that.ifIdcReadInfo) && i !== 'cardType' && i !== 'country' && i !== 'userNation' && i !== 'labelList' && i !== 'examinePurpose') {
      that.msForm.generalInfo[i] = ''
    } else if (that.differenceType === 1 && that.ifIdcReadInfo && i !== 'cardType' && i !== 'country' && i !== 'userNation' && i !== 'labelList' && i !== 'sex' && i !== 'idc' && i !== 'personName' && i !== 'birthday' && i !== 'examinePurpose') {
      // 身份证读卡调取预约信息时以身份证信息为准 姓名、身份证号、出生日期、年龄、性别
      that.msForm.generalInfo[i] = ''
    } else {
      switch (i) {
        case 'cardType':
          that.msForm.generalInfo[i] = CodeEnum.CODE_TYPE_IDC.key
          break
        case 'country':
          that.msForm.generalInfo[i] = CodeEnum.CODE_TYPE_COUNTRY.key
          break
        case 'userNation':
          that.msForm.generalInfo[i] = CodeEnum.CODE_TYPE_USER_NATION.key
          break
        case 'examinePurpose':
          that.msForm.generalInfo[i] = that.PeTypeList.indexOf(CodeEnum.PE_RADIATION.key) > -1 || that.PeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) > -1 ? 1 : ''
          break
        // case 'labelList':
        //   that.msForm.generalInfo[i] = []
        //   break
      }
    }
  }
  // 业务数据 文化程度/社保账号清除
  that.msForm.businessInfo.degreeEdu.value = ''
  that.msForm.businessInfo.peCode.value = ''
  // 通用组件回显
  defaultGeneralSimpleCode(that, that.msForm.generalInfo)
  // 文化程度组件回显
  that.$refs.degreeEdu && that.$refs.degreeEdu.setEchoCodeNo(that.msForm.businessInfo.degreeEdu.value)
  // 企业信息组件还原
  that.disabledPerCrpt = false
  // 清除人员信息
  that.$refs.perCrpt && that.$refs.perCrpt.setHistoryEmpId(null)
}

// 清空业务信息
const clearBusiniessInfo = that => {
  for (const i in that.msForm.businessInfo) {
    // 监测类型不清空，保持默认值
    if (i === 'moniType') {
      that.msForm.businessInfo[i].value = CodeEnum.MON_CONVENTIONAL.key
    } else if (i !== 'badrsnList' && i !== 'prfraysrtList') {
      that.msForm.businessInfo[i].value = ''
      // 企业和用工单位
      if (i === 'perCrpt' || i === 'workCrpt') {
        removeRid(that, i)
      }
    } else {
      that.msForm.businessInfo[i].value = []
    }
  }
  // 在岗状态
  that.$refs.wrksta && that.$refs.wrksta.setEchoWrkstaCode('')
  // 通用组件回显
  that.$nextTick(() => {
    defaultBusinessCode(that, that.msForm.businessInfo)
    that.disabledPerCrpt = CommonJs.perCrptDisabled(that)
  })
  // 清除form表单校验
  msFormClearValidate(that)
}

// 清空企业、用工单位rid
const removeRid = (that, i) => {
  if (that.msForm.businessInfo[i].rid) {
    that.msForm.businessInfo[i].rid = ''
  }
  if (that.msForm.businessInfo[i].crptName) {
    that.msForm.businessInfo[i].crptName = ''
  }
  that.$emit('eventChangePerCrptRid', {
    perCrptRid: that.msForm.businessInfo.perCrpt.value,
    workCrptRid: that.msForm.businessInfo.workCrpt.value
  })
}

// 获取体检健康证的接口
const healthCertificate = that => {
  const data = {
    cardType: that.msForm.generalInfo.cardType,
    idc: that.msForm.generalInfo.idc,
    certType: that.msForm.businessInfo.certType.value
  }
  that.$msSystem.get(that.api + '/npe/getBhkjkzByIdc-1', data, true, true, healthCertificateSuccess, that.error, that)
}

// 切换性别弹框提示
const messageSexPromptInfo = (that, newSex, oldSex, ifCopy = false) => {
  that.$msSystem
    .windowTop()
    .vm.$msgbox({
      customClass: 'ms-message-box',
      iconClass: 'iconfont icon_td-Reconfirm-F',
      confirmButtonClass: 'ms-button ms-button-primary-28',
      cancelButtonClass: 'ms-button ms-button-secondary-28',
      title: '信息提示',
      message: '切换性别会清空与性别相关的套餐信息、项目信息，请确认是否切换？',
      confirmButtonText: '确认',
      showCancelButton: !ifCopy,
      cancelButtonText: '取消',
      showClose: !ifCopy,
      closeOnClickModal: false,
      type: 'warning'
    })
    .then(() => {
      // 清除vuex中对应的性别套餐、项目组合
      ToolsR.removeSexBhkschList(that, newSex)
      that.msForm.generalInfo.sex = (that.$refs.sex && that.$refs.sex.getSimpleCode() && that.$refs.sex.getSimpleCode().codeNo) || ''
    })
    .catch(() => {
      that.$refs.sex && that.$refs.sex.setEchoCodeNo(oldSex)
      that.$store.commit('REGISTER_USER_INFO', { sex: oldSex })
    })
}

// 切换企业弹框提示
const messageCompanyPromptInfo = (that, oldValue, index) => {
  that.$msSystem
    .windowTop()
    .vm.$msgbox({
      customClass: 'ms-message-box',
      iconClass: 'iconfont icon_td-Reconfirm-F',
      confirmButtonClass: 'ms-button ms-button-primary-28',
      cancelButtonClass: 'ms-button ms-button-secondary-28',
      title: '信息提示',
      message: '切换企业会清空企业套餐信息，请确认是否切换？',
      confirmButtonText: '确认',
      showCancelButton: true,
      cancelButtonText: '取消',
      closeOnClickModal: false,
      type: 'warning'
    })
    .then(() => {
      // 清除vuex中对应的企业套餐、项目组合
      ToolsR.removePerCrptBhkschList(that)
      if (index === 1) return eventChangeCrpt(that)
      eventChageWorkPt(that)
    })
    .catch(() => {
      that.$nextTick(() => {
        // 企业
        if (index === 1) {
          that.$refs.perCrpt && that.$refs.perCrpt.setEchoCrptId(oldValue)
          eventChangeCrpt(that)
        } else {
          // 用工单位显示
          const ifActive = that.msForm.businessInfo.moniType.value !== CodeEnum.MON_INITIATIVE.key ? false : true
          that.$refs.workCrpt && that.$refs.workCrpt.setCrpt(that.msForm.businessInfo.perCrpt, ifActive)
          that.$nextTick(() => {
            that.$refs.workCrpt && that.$refs.workCrpt.setEchoCrptId(oldValue)
          })
          eventChageWorkPt(that)
        }
      })
    })
}

// 清空部门和工号
const clearDepartmentOrder = that => {
  if (!that.canClearDepartmentOrder) return
  const perCrpt = that.$refs.perCrpt && that.$refs.perCrpt.getCrpt()
  const isSameCrpt = that.msForm.businessInfo.perCrpt.value === that.msForm.businessInfo.workCrpt.value
  // 人资企业
  if (perCrpt && perCrpt.ifHuman && !isSameCrpt) {
    that.$refs.afterOrgan && that.$refs.afterOrgan.setCrptId('')
    that.$refs.afterOrgan && that.$refs.afterOrgan.setInput('')
    that.msForm.businessInfo.workNum.value = ''
  } else {
    // 变化清空部门和工号
    that.$refs.afterOrgan && that.$refs.afterOrgan.setCrptId('')
    that.$refs.afterOrgan && that.$refs.afterOrgan.setInput('')
    that.msForm.businessInfo.workNum.value = ''
  }
}

// 企业改变
const eventChangeCrpt = that => {
  const perCrpt = that.$refs.perCrpt && that.$refs.perCrpt.getCrpt()
  that.msForm.businessInfo.perCrpt.value = perCrpt && perCrpt.rid
  that.msForm.businessInfo.perCrpt.rid = perCrpt && perCrpt.rid
  that.msForm.businessInfo.perCrpt.crptName = perCrpt && perCrpt.crptName
  that.msForm.businessInfo.perCrpt.ifHuman = perCrpt && perCrpt.ifHuman
  const ifActive = that.msForm.businessInfo.moniType.value !== CodeEnum.MON_INITIATIVE.key ? false : true
  that.$refs.workCrpt && that.$refs.workCrpt.setCrpt(that.msForm.businessInfo.perCrpt, ifActive)
  if (that.msForm.businessInfo.perCrpt.value) {
    that.$nextTick(() => {
      that.$refs.msForm.clearValidate([`businessInfo.perCrpt.value`])
    })
  }
  // 人资企业
  if (perCrpt && perCrpt.ifHuman) {
    that.msForm.businessInfo.workCrpt.value = ''
    that.$nextTick(() => {
      that.$refs.msForm.clearValidate([`businessInfo.workCrpt.value`])
    })
  }
  // 设置部门下拉选择、企业rid传参
  that.setParameters()
}

const eventChageWorkPt = that => {
  that.msForm.businessInfo.workCrpt.value = that.$refs.workCrpt && that.$refs.workCrpt.getCrpt() && that.$refs.workCrpt.getCrpt().rid
  if (that.msForm.businessInfo.workCrpt.value) {
    that.$nextTick(() => {
      that.$refs.msForm.clearValidate([`businessInfo.workCrpt.value`])
    })
  }
  // if (workCrptRid === that.msForm.businessInfo.workCrpt.value || that.ifTransfer) return
  // that.msForm.businessInfo.workCrpt.value = workCrptRid
  // 设置部门下拉选择、企业rid传参
  that.setParameters()
  that.$nextTick(() => {
    // 主动监测 && 用工单位rid 获取主动监测工种
    const ifActive = that.msForm.businessInfo.moniType.value !== CodeEnum.MON_INITIATIVE.key ? false : true
    that.$refs.workType && that.$refs.workType.setActiveMonCodeList(ifActive, that.msForm.businessInfo.workCrpt.value, that.msForm.businessInfo.workType.value, that.msForm.businessInfo.workOther.value)
  })
}

// 获取危害因素（判断危害因素是否可更改）
const getEventHazards = (that, checkDataList) => {
  if (!checkDataList.length) return []
  const hazards = []
  const radiationList = checkDataList.filter(e => e.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
  const professionList = checkDataList.filter(e => e.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
  if (radiationList.length) {
    hazards.push({
      workState: that.msForm.businessInfo.workState.value,
      badrsnList: radiationList.map(e => e.badrsnCode)
    })
  }
  if (professionList.length) {
    hazards.push({
      workState: that.msForm.businessInfo.workState.value,
      badrsnList: professionList.map(e => e.badrsnCode)
    })
  }
  return hazards
}

// 清空在岗状态、危害因素等信息
const clearClearHzards = that => {
  for (const i in that.msForm.businessInfo) {
    // 监测类型不清空，保持默认值
    if (i === 'badrsnList' || i === 'prfraysrtList') {
      that.msForm.businessInfo[i].value = []
    } else if (i === 'workState') {
      that.msForm.businessInfo[i].value = ''
    }
  }
  // 在岗状态
  that.$refs.wrksta && that.$refs.wrksta.setEchoWrkstaCode('')
  // 危害因素回显
  that.setHazards()
  // 放射照射种类回显
  const codeNos = that.msForm.businessInfo.prfraysrtList.value.map(item => item.codeNo)
  that.$refs.exposureIndex && that.$refs.exposureIndex.setEchoCheckDataCodeList(codeNos)
  that.disabledPerCrpt = CommonJs.perCrptDisabled(that)
  // 清除form表单校验
  msFormClearValidate(that)
}

export default {
  addEnterListener,
  removeEnterListener,
  changeDateFocus,
  msFormClearValidate,
  validatorTypeIdc,
  validateExpoHazards,
  validatorprfraysrtList,
  accordPeType,
  expoHazards,
  getWorkInfoList,
  ifClearPeTypeInfo,
  userInfoValidate,
  unationalCodeNo,
  empInfoAndBhkInfo,
  initMsForm,
  setEmpInfo,
  setHistoryInfo,
  setEmplyInfo,
  clearUserInfo,
  clearBusiniessInfo,
  removeRid,
  healthCertificate,
  messageSexPromptInfo,
  messageCompanyPromptInfo,
  eventChangeCrpt,
  eventChageWorkPt,
  getEventHazards,
  clearDepartmentOrder,
  clearClearHzards
}

// 初始化原始数据originalMsForm
const initOriginalMsForm = that => {
  that.originalMsForm = {
    rid: '',
    empId: '',
    lastBhkCode: '',
    settMethod: '',
    peMode: 1,
    ifOut: false,
    ifAppo: false,
    bebhkId: '',
    ifRhk: false,
    rhkIdList: [],
    ifDelayBhk: false,
    delayId: '',
    settStats: 0
  }
}

// 元素
const findFormItem = el => {
  const parent = el.parentElement
  if (!parent) return
  if (parent.className.split(' ').includes('el-form-item')) {
    return parent
  }
  return findFormItem(parent)
}

// input
const findInput = container => {
  let input = ''
  let textarea = ''
  let nextEl = container.nextElementSibling
  if (!nextEl) {
    nextEl = container.parentElement.parentElement.nextElementSibling
    if (!nextEl) {
      nextEl = container.parentElement.nextElementSibling
      if (!nextEl) return
    }
  }
  if (nextEl.querySelector('input[disabled]')) {
    nextEl = nextEl.nextElementSibling
    if (!nextEl) {
      nextEl = container.parentElement.parentElement.nextElementSibling
    }
  }

  if (nextEl.querySelector('div[role="tooltip"]')) {
    input = nextEl.querySelector('.el-popover__reference-wrapper input')
  } else if (nextEl.querySelector('textarea')) {
    textarea = nextEl.querySelector('textarea')
  } else {
    input = nextEl.querySelector('input')
  }
  if (input && input.className.split(' ').includes('el-input__inner')) input.focus()
  if (textarea && textarea.className.split(' ').includes('el-textarea__inner')) textarea.focus()
}

// 通用组件码表回显
const defaultGeneralSimpleCode = (that, empInfo) => {
  // 证件类型
  that.$refs.cardType.setEchoCodeNo(empInfo.cardType)
  // 性别
  that.$refs.sex.setEchoCodeNo(empInfo.sex)
  // 国籍
  that.$refs.country.setEchoCodeNo(empInfo.country)
  // 民族
  that.$refs.userNation.setEchoCodeNo(empInfo.userNation)
  // 现住址
  that.$refs.zoneCodeArea && that.$refs.zoneCodeArea.initSearch(empInfo.curAddrZoneCode)
  // 婚姻状况
  that.$refs.maritalStatus && that.$refs.maritalStatus.setEchoCodeNo(empInfo.maritalStatus)
  // 人员标签
  that.$refs.registerTagIndex && that.$refs.registerTagIndex.setEchoCheckDataCodeList(empInfo.labelList || [])
}

// 业务组件字段回显
const defaultBusinessCode = (that, businessInfo) => {
  // 文化程度
  that.$refs.degreeEdu && that.$refs.degreeEdu.setEchoCodeNo(businessInfo.degreeEdu.value)
  // 发证类别
  that.$refs.certType && that.$refs.certType.setEchoCodeNo(businessInfo.certType.value)
  // 监测类型
  that.$refs.monitor && that.$refs.monitor.setKey(businessInfo.moniType.value)
  // 在岗状态
  // that.$refs.wrksta && that.$refs.wrksta.setEchoWrkstaCode(businessInfo.workState.value)
  // 工种
  if (businessInfo.moniType.value != CodeEnum.MON_INITIATIVE.key) {
    that.$refs.workType && that.$refs.workType.setActiveMonCodeList(false, that.msForm.businessInfo.workCrpt.value, that.msForm.businessInfo.workType.value, that.msForm.businessInfo.workOther.value)
    that.$refs.workType && that.$refs.workType.setEchoCodeNo(businessInfo.workType?.value, businessInfo.workOther?.value)
  }
  // 企业名称
  that.$refs.perCrpt && that.$refs.perCrpt.setEchoCrptId(businessInfo.perCrpt.value)
  // 设置用工单位组件显示
  const ifActive = businessInfo.moniType.value !== CodeEnum.MON_INITIATIVE.key ? false : true
  that.$refs.workCrpt && that.$refs.workCrpt.setCrpt(businessInfo.perCrpt, ifActive)
  // 用工单位
  that.$refs.workCrpt && that.$refs.workCrpt.setEchoCrptId(businessInfo.workCrpt.value)
  // 部门
  // 设置部门下拉选择
  const rid = businessInfo.workCrpt.value ? businessInfo.workCrpt.value : businessInfo.perCrpt.value
  // 设置部门下拉选择、企业rid传参
  setParametersInfo(that)
  that.$refs.afterOrgan && that.$refs.afterOrgan.setCrptId(rid)
  // 设置部门输入框中的值
  that.$refs.afterOrgan && that.$refs.afterOrgan.setInput(businessInfo.orgName.value)
  // 危害因素回显
  that.setHazards()
  // 放射照射种类回显
  const codeNos = that.msForm.businessInfo.prfraysrtList.value.map(item => item.codeNo)
  that.$refs.exposureIndex && that.$refs.exposureIndex.setEchoCheckDataCodeList(codeNos)
}

// 详情——设置部门下拉选择
const setParametersInfo = that => {
  const rid = that.msForm.businessInfo.workCrpt.value ? that.msForm.businessInfo.workCrpt.value : that.msForm.businessInfo.perCrpt.value
  // 部门下拉框的选择(根据企业rid或用工单位rid)
  that.$refs.afterOrgan && that.$refs.afterOrgan.setCrptId(rid)
  // 设置企业rid
  that.$emit('eventChangePerCrptRid', {
    perCrptRid: that.msForm.businessInfo.perCrpt.value,
    workCrptRid: that.msForm.businessInfo.workCrpt.value
  })
}

// 历史人员信息获取成功
const empInfoAndBhkInfoSuccess = (data, { that, flag, idcPhotoPath }) => {
  that.$store.commit('ROUTER_LOADING', false)
  that.ifIdcReadInfo = flag
  if (data.type === '00') {
    that.idcOld = that.msForm.generalInfo.idc
    const newEmpInfo = JSON.parse(JSON.stringify(data.emp))
    if (flag) {
      // 身份证读卡调取预约信息时以身份证信息为准 姓名、身份证号、出生日期、年龄、性别、家庭住址
      newEmpInfo.idc = that.msForm.generalInfo.idc
      newEmpInfo.personName = that.msForm.generalInfo.personName
      newEmpInfo.sex = that.msForm.generalInfo.sex
      newEmpInfo.birthday = that.msForm.generalInfo.birthday
      newEmpInfo.age = that.msForm.generalInfo.age
      newEmpInfo.familyAddr = newEmpInfo.familyAddr || that.msForm.generalInfo.familyAddr
    }
    empInfo = Object.assign({}, newEmpInfo)
    // 赋值人员rid
    empInfo.empId = empInfo.rid
    // 删除人员rid
    delete empInfo.rid
    if (!flag && data.emp && data.emp.photo) {
      // 图片回显
      that.$emit('eventRegisterPortrait', data.emp.photo, false)
    }
    // 预约&复检信息弹框显示
    that.$emit('eventDialogRecheck', {
      flag: flag,
      remindMess: data.remindMess || '',
      empInfo: newEmpInfo || {},
      rhkList: data.rhkList || [],
      beBhkList: data.bebhkList || [],
      idcPhotoPath: idcPhotoPath,
      delayList: data.delayList || []
    })
    // 消息提醒
    that.$emit('eventMessageRemind', data.remindMessList || [])
  } else {
    that.$refs.perCrpt && that.$refs.perCrpt.setHistoryEmpId(null)
    if (that.configClear == 2) {
      that.simpleCodeChangeSex()
    }
    // 清空消息提示
    that.$emit('eventMessageRemind', [])
    // 新增人员状态
    that.$emit('addPersonStatus')
  }
}

// 健康证
const healthCertificateSuccess = (data, that) => {
  if (data.type === '00') {
    if (!data.bhkjkz) return
    // 判断健康证是否在有效期内 data.bhkjkz.effeDate ['该人员健康证在有效期内，可补发健康证']
    if (!ifIndate(that, data.bhkjkz.effeDate)) return
    const date = that.$msSystem.formatDate(data.bhkjkz.effeDate, 'YYYY-MM-DD')
    const message = [`健康证还在有效内，到${date}失效，请确认`]
    // 消息提醒
    that.$emit('eventMessageRemind', message || [], true)
  } else if (data.type === '99') {
    // 清空消息提示
    that.$emit('eventMessageRemind', [], true)
  } else {
    // 清空消息提示
    that.$emit('eventMessageRemind', [], true)
  }
}

// 判断健康证日期是否在有效期内
const ifIndate = (that, effeDate) => {
  // 获取健康证的日期
  const indate = that.$msSystem.formatDate(effeDate, 'YYYY-MM-DD')
  // 获取当前日期
  const date = new Date()
  const currentDate = that.$msSystem.formatDate(date, 'YYYY-MM-DD')
  // 比较大小
  return indate > currentDate
}
