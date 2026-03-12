import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import * as _ from 'lodash'
let _this

const setThat = that => {
  _this = that
}

// 判断当前模板结论和左侧模板结论是否一致
const compareParameterConfig = that => {
  // 原先的
  const arr1 = [],
    arr2 = []
  that.menuInfo.parameterList.map(e => {
    arr1.push({
      menuCode: that.menuInfo.menuCode,
      parameterKey: e.parameterKey,
      parameterValue: e.parameterValue,
      parameterType: e.parameterType,
      parameterDescription: e.parameterDescription
    })
  })
  // 修改后的
  that.msForm.parameterList.map(e => {
    arr2.push({
      menuCode: that.menuInfo.menuCode,
      parameterKey: e.parameterKey,
      parameterValue: e.parameterValue,
      parameterType: e.parameterType,
      parameterDescription: e.parameterDescription
    })
  })
  return that.$msSm.md5(JSON.stringify(arr1)) === that.$msSm.md5(JSON.stringify(arr2))
}

// 获取左侧权限菜单列表
const paramterMenuList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    ifEnable: true
  }
  that.$msSystem.get(that.api + '/systematic/getAllMenuList-1', data, true, true, paramterMenuListSuccess, that.error, that)
}

// 获取有配置的菜单编码列表
const paramterConfigMenuList = that => {
  that.menuInfo.menuNotice = ''
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getParameterMenuList-1', {}, true, true, paramterConfigMenuListSuccess, that.error, that)
}

// 获取科室列表
const deptList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getAllDeptList-1', {}, true, true, deptListSuccess, that.error, that)
}

// 获取收费项目列表
const getChgitmList = that => {
  that.$msApiCache.currencyCacheValue(that, '/npe/getAllChgitmList-0', false, CodeEnum.CHARGE_PROJECT_NO_DETAIL.key, 'chgitmList', data => getChgitmListSuccess(data, that))
}

// 获取项目组合
const getBhkitmList = that => {
  that.$msApiCache.currencyCacheValue(that, '/npe/getDeptList-1', true, CodeEnum.BHKITM_DEPT_LIST.key, 'deptList', data => getBhkitmListSuccess(data, that))
}

// 获取症状列表
const getSignSymptomList = that => {
  that.$msSystem.get(that.api + '/npe/getSignSymptomList-0', {}, true, true, res => {
    that.symptomList = (res.symptomList && res.symptomList.length && res.symptomList.filter(e => e.upSymptomCode)) || []
  })
}

// 体检项目列表缓存
const getQualitativeExamList = that => {
  that.$msApiCache.currencyCacheValue(that, '/npe/getAllBhkitmList-0', false, CodeEnum.BHKITM_LIST.key, 'bhkitmList', res => {
    that.qualitativeExamList = res.filter(item => item.judgMode == 1)
  })
}

// 获取行业类别
const getIndustryList = that => {
  that.$msApiCache.simpleCodeCacheValue(that, CodeEnum.CODE_CATEGORY.key, data => {
    // 特殊行业类别选择——只保留顶层类别（多选）
    that.specicalIndustryOptions = data.filter(e => e.codeLevelNo === e.codeNo)
    // 行业类别-保留子级（单选）
    that.IndustryOptions = getIndustryOptions(data || [])
  })
}

//获取所有用户
const getAllUser = that => {
  that.$msSystem.get(that.api + '/npe/getUserInfoListByUnitUid-1', { ifContSubUnit: true }, true, true, res => {
    that.userList = res.userInfoList
  })
}

//获取行政科室
const getAdminDeptList = that => {
  that.$msSystem.get(that.api + '/npe/queryAllOrganList-1', {}, true, true, res => {
    that.adminDeptList = res.organList
  })
}

// 左侧模板切换赋值
const switchSetData = (that, data) => {
  that.rowIndex = null
  that.isEdit = true
  that.menuInfo = data
  // 获取右侧菜单参数数据详情
  parameterMenuInfo(that)
}

// 保存
const addParameterTemplate = that => {
  // 阻止重复多次点击提交
  if (that.routerLoading) return
  // 提交数据处理
  const DEPT_SHORTCUT_KEY_VALUE = _.find(that.msForm.parameterList, ['parameterKey', 'DEPT_SHORTCUT_KEY'])?.parameterValue
  const IMAGE_TEXT_SHORTCUT_KEY_VALUE = _.find(that.msForm.parameterList, ['parameterKey', 'IMAGE_TEXT_SHORTCUT_KEY'])?.parameterValue
  if (DEPT_SHORTCUT_KEY_VALUE && IMAGE_TEXT_SHORTCUT_KEY_VALUE && DEPT_SHORTCUT_KEY_VALUE == IMAGE_TEXT_SHORTCUT_KEY_VALUE) {
    return that.$msSystem.message(`快捷键不可重复！`, 'error')
  }
  that.$store.commit('ROUTER_LOADING', true)
  const data = handlerForm(that)
  that.$msSystem.postJson(that.api + `/npe/addOrModifyParameterList-1`, data, true, true, addParameterTemplateSuccess, that.error, that)
}

// 体检项目组合/收费项目赋值
const portfolio = (that, index, refName, codeNo, codeName, flag) => {
  let parameterBhkitmcombiIdList = []
  if (refName === 'specialIndustryRef' || refName === 'registerUserRef') {
    parameterBhkitmcombiIdList = (that.$refs[`${refName + index}`] && that.$refs[`${refName + index}`].getDataList()) || []
  } else if (refName === 'instrumentRef') {
    parameterBhkitmcombiIdList = (that.$refs[`${refName + index}`] && that.$refs[`${refName + index}`].getSimpleCodeList()) || []
  } else if (refName === 'hazardRef') {
    that.$refs[`${refName + index}`] && that.$refs[`${refName + index}`].finalConfirm()
    parameterBhkitmcombiIdList = (that.$refs[`${refName + index}`] && that.$refs[`${refName + index}`].getCheckDataList()) || []
  } else {
    parameterBhkitmcombiIdList = (that.$refs[`${refName + index}`] && that.$refs[`${refName + index}`].getCheckDataList()) || []
  }
  // 原始数据赋值
  if (!flag) {
    that.msForm.parameterList[index].parameterValue = parameterBhkitmcombiIdList.map(e => e[`${codeNo}`]).join(',')
  }
  // 项目组合名称赋值
  const bhkits = parameterBhkitmcombiIdList && parameterBhkitmcombiIdList.map(item => item[`${codeName}`]).join('、')
  that.$set(that.msForm.parameterList[index], 'bhkits', bhkits)
}

// 体检科室赋值(单选)
const deptInfo = (that, index, flag) => {
  const obj = (that.$refs[`deptRef${index}`] && that.$refs[`deptRef${index}`].getData()) || []
  // 原始数据赋值
  if (!flag) {
    that.msForm.parameterList[index].parameterValue = obj && obj.deptCode
  }
  // 项目组合名称赋值
  const bhkits = obj && obj.deptName
  that.$set(that.msForm.parameterList[index], 'bhkits', bhkits)
}

// 职业放射问诊中无症状列表赋值（单选）
const signSymptom = (that, index, flag) => {
  const obj = (that.$refs[`symptomRef${index}`] && that.$refs[`symptomRef${index}`].getData()) || []
  // 原始数据赋值
  if (!flag) {
    that.msForm.parameterList[index].parameterValue = obj && obj.symptomCode
  }
  // 项目组合名称赋值
  const bhkits = obj && obj.symptomName
  that.$set(that.msForm.parameterList[index], 'bhkits', bhkits)
}

// 行业类别列表赋值（单选）
const industryInfo = (that, index, flag) => {
  that.$nextTick(() => {
    const obj = (that.$refs[`IndustryRef${index}`] && that.$refs[`IndustryRef${index}`].getCheckedNodes()) || []
    const labels = (obj && obj.length && obj[0] !== null && obj[0].pathLabels.join('/')) || ''
    if (obj) {
      // 原始数据赋值
      if (!flag) {
        that.msForm.parameterList[index].parameterValue = obj && obj.length && obj[0] !== null && obj[0].value
      }
      // 行业分类名称赋值
      that.$set(that.msForm.parameterList[index], 'bhkits', labels)
    }
  })
}

// 特殊行业类别列表赋值（多选）
const specialIndustryInfo = (that, index, bhkitmcombiCodes) => {
  const arr = bhkitmcombiCodes.split(',')
  // 项目组合
  that.$nextTick(() => {
    that.$refs[`specialIndustryRef${index}`] && that.$refs[`specialIndustryRef${index}`].setDataList(that.specicalIndustryOptions)
    that.showTimeout2 = setTimeout(() => {
      that.$refs[`specialIndustryRef${index}`] && that.$refs[`specialIndustryRef${index}`].setEchoDataKeyList(arr)
      portfolio(that, index, 'specialIndustryRef', 'codeNo', 'codeName', true)
    }, 0)
  })
}

// 登记可打折用户（多选）
const setSelectedUsers = (that, index, bhkitmcombiCodes) => {
  const arr = bhkitmcombiCodes.split(',')
  // 项目组合
  that.$nextTick(() => {
    that.$refs[`registerUserRef${index}`] && that.$refs[`registerUserRef${index}`].setDataList(that.userList)
    that.showTimeout2 = setTimeout(() => {
      that.$refs[`registerUserRef${index}`] && that.$refs[`registerUserRef${index}`].setEchoDataKeyList(arr)
      portfolio(that, index, 'registerUserRef', 'rid', 'userName', true)
    }, 0)
  })
}

// 仪器类型多选
const InstrumentInfo = (that, index, bhkitmcombiCodes) => {
  const arr = bhkitmcombiCodes.split(',')
  // 项目组合
  that.$nextTick(() => {
    that.$refs[`instrumentRef${index}`] && that.$refs[`instrumentRef${index}`].setEchoCodeNoList(arr)
    that.showTimeout2 = setTimeout(() => {
      portfolio(that, index, 'instrumentRef', 'codeNo', 'codeName', true)
    }, 500)
  })
}

// 列表中体检项目组合赋值
const setPortfolioName = (that, index, bhkitmcombiCodes) => {
  const arr = bhkitmcombiCodes.split(',')
  // 项目组合
  that.$nextTick(() => {
    that.$refs[`combRef${index}`] && that.$refs[`combRef${index}`].setBhkitmList(that.bhkitmList)
    that.$refs[`combRef${index}`] && that.$refs[`combRef${index}`].setEchoCheckDataCodeList(arr)
    that.showTimeout2 = setTimeout(() => {
      portfolio(that, index, 'combRef', 'rid', 'name', true)
    }, 500)
  })
}

// 列表中体检收费项目赋值
const setChargeName = (that, index, bhkitmcombiCodes) => {
  const arr = bhkitmcombiCodes.split(',')
  // 收费项目
  that.$nextTick(() => {
    that.$refs[`chargRef${index}`] && that.$refs[`chargRef${index}`].setChgitmList(that.chagitmList)
    that.$refs[`chargRef${index}`] && that.$refs[`chargRef${index}`].setEchoCheckDataCodeList(arr)
    that.showTimeout3 = setTimeout(() => {
      portfolio(that, index, 'chargRef', 'rid', 'chgitmName', true)
    }, 500)
  })
}

// 列表中科室项目赋值
const setDeptName = (that, index, bhkitmcombiCodes) => {
  const arr = bhkitmcombiCodes.split(',')
  // 项目组合
  that.$nextTick(() => {
    // 设置体检科室下拉数据
    that.$refs[`deptRef${index}`] && that.$refs[`deptRef${index}`].setDataList(that.deptList)
    that.$refs[`deptRef${index}`] && that.$refs[`deptRef${index}`].setEchoDataKey(arr)
    that.showTimeout1 = setTimeout(() => {
      deptInfo(that, index, true)
    }, 500)
  })
}

// 科室选一起类型
const setInstrumentName = (that, index, bhkitmcombiCodes) => {}

// 列表中无证状编码赋值
const setSignSymptomName = (that, index, bhkitmcombiCodes) => {
  const arr = bhkitmcombiCodes.split(',')
  // 项目组合
  that.$nextTick(() => {
    // 设置体检科室下拉数据
    that.$refs[`symptomRef${index}`] && that.$refs[`symptomRef${index}`].setDataList(that.symptomList)
    that.$refs[`symptomRef${index}`] && that.$refs[`symptomRef${index}`].setEchoDataKey(arr)
    signSymptom(that, index, true)
  })
}

// 列表中噪声危害因素赋值
const setHazardName = (that, index, bhkitmcombiCodes) => {
  const arr = bhkitmcombiCodes.split(',')
  // 项目组合
  that.$nextTick(() => {
    // 设置噪声危害因素数据
    that.$refs[`hazardRef${index}`] && that.$refs[`hazardRef${index}`].setEchoCheckDataCodeList(arr)
    setTimeout(() => {
      // 危害因素名称赋值
      portfolio(that, index, 'hazardRef', 'badrsnCode', 'badrsnName')
    }, 2000)
  })
}

// 列表校验参数设置内容提示
const validateParameterValue1 = (rule, value, callback) => {
  if (value === null || value === undefined || value === '' || (typeof value === 'object' && !value.length)) {
    const index = rule.field && rule.field.split('.') && rule.field.split('.').length && rule.field.split('.')[1]
    const message = _this.msForm.parameterList[index].parameterType === 1 ? '请输入参数内容' : '请选择参数内容'
    return callback(new Error(`${message}`))
  }
  callback()
}

// 校验参数名称不能重复
const validateParameterKey = (rule, value, callback) => {
  if (value === null || value === undefined || value === '') return callback(new Error('请输入参数名称'))
  if (value !== null && value !== undefined && value !== '' && _this.msForm.parameterList.findIndex(e => e.parameterKey === value) !== -1) return callback(new Error('参数名称不能重复'))
  callback()
}

// 参数设置内容提示
const validateParameterValue = (rule, value, callback) => {
  if (value === null || value === undefined || value === '') {
    const message = _this.addForm.parameterType === 1 ? '请输入参数内容' : '请选择参数内容'
    return callback(new Error(`${message}`))
  }
  callback()
}

// 弹框提示
const bouncedPromptInfo = (that, data) => {
  const message = '当前配置参数未保存，请确认是否切换？'
  that.$msSystem
    .windowTop()
    .vm.$confirm(`${message}`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      // 确认切换赋值
      switchSetData(that, data)
    })
    .catch(() => {
      that.$refs.configSearch.setCurrentNode(that.menuInfo.rid)
    })
}

// 清除定时器
const setClearTimeout1 = that => {
  if (that.showTimeout1 === null) return
  clearTimeout(that.showTimeout1)
  that.showTimeout1 = null
}

const setClearTimeout2 = that => {
  if (that.showTimeout2 === null) return
  clearTimeout(that.showTimeout2)
  that.showTimeout2 = null
}

const setClearTimeout3 = that => {
  if (that.showTimeout3 === null) return
  clearTimeout(that.showTimeout3)
  that.showTimeout3 = null
}

// 获取关键词搜索结果
const getValueSearch = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.menuInfo.menuNotice = ''
  that.$msSystem.get(that.api + '/npe/getParameterMenuList-1', { keyWord: that.keyWords }, true, true, paramterConfigMenuListSuccess, that.error, that)
}

export default { getAllUser, getQualitativeExamList, setThat, compareParameterConfig, paramterMenuList, paramterConfigMenuList, deptList, getChgitmList, getBhkitmList, getSignSymptomList, getIndustryList, switchSetData, addParameterTemplate, portfolio, deptInfo, signSymptom, industryInfo, setPortfolioName, setChargeName, setDeptName, validateParameterValue1, validateParameterKey, validateParameterValue, bouncedPromptInfo, setClearTimeout1, setClearTimeout2, setClearTimeout3, getValueSearch, getAdminDeptList }

// 获取所有菜单列表
const paramterMenuListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.menuAllList = data.menuList || []
    paramterConfigMenuList(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 获取有配置的菜单列表
const paramterConfigMenuListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // 处理有配置的菜单列表
    const newArr = handlerConfigMenuList(data.menuCodeList || [], that.menuAllList) || []
    // 处理菜单列表层级
    that.menuList = handlerTreeMenuList(newArr) || []
    // 设置菜单列表默认选中、获取参数详情
    setParamterMenuListSelect(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 处理有配置的菜单列表
const handlerConfigMenuList = (menuCodeList, menuList) => {
  if (!menuCodeList.length) return
  const arr = []
  menuCodeList.map(item => {
    const obj = menuList.find(e => e.menuCode === item)
    if (obj) {
      arr.push(obj)
    }
    // 判断是否是子级菜单，找出对应的父级菜单
    if (obj && obj.menuType === 1) {
      const obj1 = menuList.find(e => e.menuType === 0 && e.menuNotice === obj.menuNotice.split('.')[0])
      // 去重
      const index = arr.findIndex(e => e.menuCode === (obj1 && obj1.menuCode))
      if (obj1 && index === -1) {
        arr.push(obj1)
      }
    }
  })
  return arr.sort(compare('menuType'))
}

// 获取科室列表
const deptListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.deptList = data.deptList || []
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 获取收费项目列表
const getChgitmListSuccess = (bhkitmList, that) => {
  // 收费项目处理
  that.chagitmList = handlerChaitList(bhkitmList, that) || []
}

// 处理收费项目
const handlerChaitList = arr => {
  if (!arr.length) return
  arr.map(e => {
    e.upRid = (e.chgSimpleCode && e.chgSimpleCode.rid) || e.rid
    return e
  })
  const temp = []
  for (let i = 0, len = arr.length; i < len; i++) {
    const index = temp.findIndex(item => item.chgCode === (arr[i].chgSimpleCode && arr[i].chgSimpleCode.codeLevelNo))
    if (index === -1 && arr[i].chgSimpleCode) {
      temp.push({
        chgitmName: arr[i].chgSimpleCode && arr[i].chgSimpleCode.codeName,
        chgCode: arr[i].chgSimpleCode && arr[i].chgSimpleCode.codeLevelNo,
        ifDelete: arr[i].chgSimpleCode && arr[i].chgSimpleCode.ifDelete,
        ifEnable: arr[i].chgSimpleCode && arr[i].chgSimpleCode.ifEnable,
        num: arr[i].chgSimpleCode && arr[i].chgSimpleCode.num,
        rid: arr[i].chgSimpleCode && arr[i].chgSimpleCode.rid,
        upRid: arr[i].chgSimpleCode && arr[i].chgSimpleCode.rid,
        pyxName: _this.$msBases.pyCamelChars(arr[i].chgSimpleCode && arr[i].chgSimpleCode.codeName)
      })
      continue
    } else {
      if (arr[i].chgSimpleCode && temp[index].chgCode && temp[index].chgCode !== (arr[i].chgSimpleCode && arr[i].chgSimpleCode.codeLevelNo)) {
        temp.push({
          chgitmName: arr[i].chgSimpleCode && arr[i].chgSimpleCode.codeName,
          chgCode: arr[i].chgSimpleCode && arr[i].chgSimpleCode.codeLevelNo,
          ifDelete: arr[i].chgSimpleCode && arr[i].chgSimpleCode.ifDelete,
          ifEnable: arr[i].chgSimpleCode && arr[i].chgSimpleCode.ifEnable,
          num: arr[i].chgSimpleCode && arr[i].chgSimpleCode.num,
          rid: arr[i].chgSimpleCode && arr[i].chgSimpleCode.rid,
          upRid: arr[i].chgSimpleCode && arr[i].chgSimpleCode.rid,
          pyxName: _this.$msBases.pyCamelChars(arr[i].chgSimpleCode && arr[i].chgSimpleCode.codeName)
        })
      }
    }
  }

  return temp.concat(arr)
}

// 获取项目组合列表
const getBhkitmListSuccess = (bhkitmList, that) => {
  that.bhkitmList = []
  bhkitmList.map(item => {
    that.bhkitmList.push({
      ifEnable: item.ifEnable,
      name: item.name,
      pyxName: item.pyxName,
      rid: `${item.name}-${item.rid}`,
      upRid: `${item.name}-${item.rid}`
    })
    if (item.children && item.children.length) {
      item.children.map(e => {
        that.bhkitmList.push({
          deptId: e.deptId,
          deptName: e.deptName,
          ifEnable: e.ifEnable,
          name: e.name,
          pyxName: e.pyxName,
          rid: e.bhkitmCode,
          upRid: `${item.name}-${item.rid}`
        })
      })
    }
  })
}

// 处理码表数据为children格式
const getIndustryOptions = params => {
  const result = []
  for (const i in params) {
    //判断是否为顶层节点
    if (params[i].codeNo == params[i].codeLevelNo) {
      //转换成el-Cascader可以识别的数据结构
      const parent = {
        label: params[i].codeName,
        value: params[i].codeNo,
        disabled: params[i].disabled
      }
      //获取子节点
      const childrens = getSimpleCodeChilds(params[i].codeLevelNo, params)
      if (childrens && childrens.length) {
        parent.children = childrens
      }
      result.push(parent)
    }
  }
  return result
}

// 获取码表CodeLevelNo下面的子数据
const getSimpleCodeChilds = (parentCodeLevelNo, array) => {
  const childs = new Array()
  //循环获取子节点
  for (const i in array) {
    const codeLevelNo = parentCodeLevelNo + '.' + array[i].codeNo
    if (array[i].codeLevelNo == codeLevelNo) {
      childs.push({
        label: array[i].codeName,
        value: array[i].codeNo,
        disabled: array[i].disabled
      })
    }
  }
  //获取子节点的子节点
  for (const i in childs) {
    //递归获取子节点
    const newParentCodeLevelNo = parentCodeLevelNo + '.' + childs[i].value
    const childscopy = getSimpleCodeChilds(newParentCodeLevelNo, array)
    if (childscopy.length > 0) {
      childs[i].children = childscopy
    }
  }
  return childs
}

// 获取右侧参数数据详情
const parameterMenuInfo = that => {
  if (!that.menuInfo.menuCode) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    menuCode: that.menuInfo.menuCode,
    keyWord: that.keyWords || null
  }
  that.$msSystem.get(that.api + '/npe/getParameterListByMenuCode-1', data, true, true, parameterMenuInfoSuccess, that.error, that)
}

// 右侧参数详情
const parameterMenuInfoSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // 体检项目、收费项目多选返回数据处理
    let parameterList = handlerView(data.parameterList || [])
    // 处理返回的参数设置数据
    that.menuInfo.parameterList = JSON.parse(JSON.stringify(parameterList || []))
    parameterList = parameterList.map(item => {
      //给定性转定量的体检项目设置tooltip
      if (item.parameterType == 11) {
        const tempArray = []
        if (item.parameterValue.length > 0) {
          that.qualitativeExamList.forEach(item2 => {
            if (item.parameterValue.includes(item2.bhkitmCode)) {
              tempArray.push(item2.bhkitmName)
            }
          })
          item.bhkits = tempArray.join('，')
        }
        return item
      } else {
        return item
      }
    })
    that.msForm.parameterList = parameterList || []
    // 体检项目、收费项目、体检科室组件回显
    setReview(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 体检项目、收费项目 多选返回数据处理
const handlerView = parameterList => {
  if (!parameterList.length) return
  const arr = []
  parameterList.map(e => {
    const obj = Object.assign({}, e)
    obj.uid = obj.rid
    if (e.parameterType === 5 || e.parameterType === 7) {
      const arr = JSON.parse(e.parameterValue)
      obj.parameterValue = arr.join(',')
    }
    if (e.parameterType === 11) {
      const arr = e.parameterValue ? JSON.parse(e.parameterValue) : []
      obj.parameterValue = arr
    }
    arr.push(obj)
  })
  return arr
}

// 体检项目、收费项目、体检科室、职业放射问诊无症状编码组件回显
const setReview = that => {
  if (!that.msForm.parameterList.length) return
  for (let i = 0; i < that.msForm.parameterList.length; i++) {
    const e = that.msForm.parameterList[i]
    if ((e.parameterType === 4 || e.parameterType === 5) && e.parameterKey !== 'SPECIAL_INDUSTRIES' && e.parameterKey !== 'GRAPHIC_INSTRUMENTS_TYPE') {
      // 体检项目
      setPortfolioName(that, i, e.parameterValue)
    } else if (e.parameterType === 4 && e.parameterKey == 'GRAPHIC_INSTRUMENTS_TYPE') {
      // 科室仪器选择
      InstrumentInfo(that, i, e.parameterValue)
    } else if (e.parameterType === 5 && e.parameterKey === 'SPECIAL_INDUSTRIES') {
      // 特殊行业
      specialIndustryInfo(that, i, e.parameterValue)
    } else if (e.parameterType === 6 || e.parameterType === 7) {
      // 收费项目
      setChargeName(that, i, e.parameterValue)
    } else if (e.parameterType === 8) {
      // 体检科室
      setDeptName(that, i, e.parameterValue)
    } else if (e.parameterType === 9) {
      // 无证状科室编码
      setSignSymptomName(that, i, e.parameterValue)
    } else if (e.parameterType === 10) {
      // 人资行业
      industryInfo(that, i, e.parameterValue)
    } else if (e.parameterType === 13 && (e.parameterKey === 'REGISTRATION_USER' || e.parameterKey === 'WX_DEFAULT_REJECT_USER')) {
      setSelectedUsers(that, i, e.parameterValue)
    } else if (e.parameterType === 15) {
      e.parameterValue = e.parameterValue ? e.parameterValue.split(',').map(item => Number(item)) : []
    } else if (e.parameterType === 17) {
      // 噪声危害因素
      setHazardName(that, i, e.parameterValue)
    }
  }
}

// 获取到的权限数组进行排序
const compare = property => {
  return (a, b) => {
    const value1 = a[property]
    const value2 = b[property]
    return value1 - value2
  }
}

// 递归处理菜单层级
const handlerTreeMenuList = menuList => {
  if (!menuList.length) return
  const result = []
  for (let i = 0, len = menuList.length; i < len; i++) {
    if (menuList[i].menuType === 0) {
      menuList[i].ifFinish = true
      menuList[i].ifNoStandard = false
      menuList[i].ifStd = false
      menuList[i].ifChoose = true
      menuList[i].ifWarn = false
      menuList[i].children = []
      result.push(menuList[i])
    } else if (menuList[i].menuType === 1) {
      const index = result.findIndex(e => e.menuNotice === menuList[i].menuNotice.split('.')[0])
      if (index !== -1 && index !== undefined) {
        menuList[i].ifFinish = true
        menuList[i].ifNoStandard = false
        menuList[i].ifStd = false
        menuList[i].ifChoose = true
        menuList[i].ifWarn = false
        result[index].children.push(menuList[i])
      }
    }
  }
  return result
}

// 设置左侧菜单列表默认选中
const setParamterMenuListSelect = that => {
  // 设置数组件页面渲染数据
  that.$refs.configSearch.setDataList(that.menuList)
  const menuNotice = (that.menuInfo && that.menuInfo.menuNotice) || null
  if (!menuNotice) {
    // 默认展示第一个(过滤掉停用的)
    if (that.menuList && that.menuList.length > 0) {
      let index = 0
      for (let i = 0, len = that.menuList.length; i < len; i++) {
        index = that.menuList.findIndex(e => e.ifEnable)
        if (index !== -1) {
          index = i
          break
        }
      }
      if (index === -1) return
      that.$nextTick(() => {
        that.$refs.configSearch.setCurrentNode(that.menuList[index].rid)
        that.selectChange(that.menuList[index], true)
        that.isEdit = true
        // 获取右侧配置参数
        // parameterMenuInfo(that)
      })
    } else {
      that.msForm.parameterList = []
    }
  }
}

// 处理提交数据
const handlerForm = that => {
  const data = []
  that.msForm.parameterList.map(e => {
    data.push({
      menuCode: that.menuInfo.menuCode,
      parameterKey: e.parameterKey,
      parameterValue: handlerValue(e.parameterValue, e.parameterType),
      parameterType: e.parameterType,
      parameterDescription: e.parameterDescription
    })
  })
  return data
}

const handlerValue = (value, type) => {
  if (~~type === 5 || ~~type === 7) {
    value = JSON.stringify(value.split(','))
  }
  if (~~type === 10) {
    // 行业分类提交处理
    value = typeof value === 'object' ? value[value.length - 1] : value
  }
  if (~~type === 11) {
    // 定性转定量的体检项目提交处理
    value = JSON.stringify(value)
  }
  if (~~type === 15) {
    value = value && value.length > 0 ? value.join(',') : ''
  }
  return value
}

// 新增、修改配置参数提交
const addParameterTemplateSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$msSystem.message(`${data.mess}`, 'success')
    that.isEdit = true
    // 在线参数批量缓存清除
    Tools.parametersCacheClear(that)
    // 获取右侧配置参数详情
    parameterMenuInfo(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}
