import { CodeEnum } from '@/assets/js/enum.js'
// 连接类型
const conTypeList = [
  { label: '串口', value: 1 },
  { label: '文件', value: 2 },
  { label: '数据库（客户端）', value: 3 },
  { label: '数据库（服务器端）', value: 4 },
  { label: '服务', value: 5 },
  { label: 'USB', value: 6 },
  { label: '无需连接', value: 7 }
]

// 解析方式
const parTypeList = [
  { label: '定时', value: 1 },
  { label: '实时', value: 2 }
]

// 波特率
const serialButerateList = [
  { label: '110', value: 0 },
  { label: '300', value: 1 },
  { label: '600', value: 2 },
  { label: '1200', value: 3 },
  { label: '2400', value: 4 },
  { label: '4800', value: 5 },
  { label: '9600', value: 6 },
  { label: '14400', value: 7 },
  { label: '19200', value: 8 },
  { label: '38400', value: 9 },
  { label: '56000', value: 10 },
  { label: '57600', value: 11 },
  { label: '115200', value: 12 }
]

// 数据位
const serialByteList = [
  { label: '5', value: 0 },
  { label: '6', value: 1 },
  { label: '7', value: 2 },
  { label: '8', value: 3 }
]

// 停止位
const serialStopList = [
  { label: '1', value: 0 },
  { label: '1.5', value: 1 },
  { label: '2', value: 2 }
]

// 校验方式
const serialParityList = [
  { label: 'None', value: 0 },
  { label: 'Odd', value: 1 },
  { label: 'Even', value: 2 },
  { label: 'Mark', value: 3 },
  { label: 'Space', value: 4 }
]

// RTS
const rtsList = [
  { label: 'RtsEnable', value: 0 },
  { label: 'RtsDisable', value: 1 },
  { label: 'RtsHandshake', value: 2 },
  { label: 'RtsTransmissionAvailable', value: 3 }
]

// 指令触发类型
const orderTypeList = [
  { label: '握手指令', value: 1 },
  { label: '注销指令', value: 2 },
  { label: '开始指令', value: 3 },
  { label: '停止指令', value: 4 },
  { label: '查询指令', value: 5 }
]

// 数据库类型
const databaseTypeList = [
  { label: 'MySQL', value: 1 },
  { label: 'Oracle', value: 2 },
  { label: 'SqlServer', value: 3 },
  { label: 'ACCESS', value: 4 }
]

// 数据类型
const dataTypeList = [
  { label: '字符串', value: 1 },
  { label: '数字', value: 2 },
  { label: '图片', value: 3 },
  { label: '文件', value: 4 }
]

// 起始值类型
const startIdxBitList = [
  { label: '起始取值索引位', value: 1 },
  { label: '定位串', value: 2 }
]

// 串口名称
const comArr = () => {
  const arr = []
  for (let i = 1; i < 33; i++) {
    arr.push(`COM${i}`)
  }
  return arr
}

// 校验项目信息中系数>0
const validateCoefficient = (rule, value, callback) => {
  if (!value === null || value === undefined || value === '') return callback(new Error('请输入系数'))
  if (value !== null && value !== undefined && value !== '' && value == 0) return callback(new Error('系数要大于0'))
  callback()
}

// 判断当前仪器配置数据和左侧仪器配置数据是否一致
const compareParameterConfig = that => {
  // 原先的
  const obj1 = {
    insUnitUid: that.instrumentInfo.insUnitUid,
    insUnitName: that.instrumentInfo.insUnitName,
    rid: that.instrumentInfo.rid,
    instCode: that.instrumentInfo.instCode,
    instName: that.instrumentInfo.instName,
    instType: that.instrumentInfo.instType,
    instModel: that.instrumentInfo.instModel || null,
    millName: that.instrumentInfo.millName,
    conType: that.instrumentInfo.conType,
    parType: that.instrumentInfo.parType,
    parCron: that.instrumentInfo.parCron || '',
    regCode: that.instrumentInfo.regCode,
    ifEnable: that.instrumentInfo.ifEnable,
    rmk: that.instrumentInfo.rmk,
    instbhkitmList: handlerInstbhkitmList(that.instrumentInfo.instbhkitmList || [])
  }
  // 处理不同连接类型的数据
  diffConType(that, obj1, that.instrumentInfo)
  // 修改后的
  const obj2 = {
    insUnitUid: that.msForm.insUnitUid,
    insUnitName: that.msForm.insUnitName,
    rid: that.msForm.rid,
    instCode: that.msForm.instCode,
    instName: that.msForm.instName,
    instType: that.msForm.instType,
    instModel: that.msForm.instModel || null,
    millName: that.msForm.millName,
    conType: that.msForm.conType,
    parType: that.msForm.parType,
    parCron: that.msForm.parCron || '',
    regCode: that.msForm.regCode,
    ifEnable: that.msForm.ifEnable,
    rmk: that.msForm.rmk,
    instbhkitmList: handlerInstbhkitmList(that.msForm.instbhkitmList || [])
  }
  // 处理不同连接类型的数据
  diffConType(that, obj2, that.msForm)
  // 比较
  return that.$msSm.md5(JSON.stringify(obj2)) === that.$msSm.md5(JSON.stringify(obj1))
}

// 获取左侧仪器类型
const getInstList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getInstList-1', {}, true, true, getInstListSuccess, that.error, that)
}

// 仪器配置详情
const getInstInfo = that => {
  if (that.instrumentInfo.rid === '0000') return handlerConfitList(that, that.instList || [])
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    rid: that.instrumentInfo.rid
  }
  that.$msSystem.get(that.api + '/npe/getInst-1', data, true, true, getInstInfoSuccess, that.error, that)
}

// 获取所有机构列表
const getUnitList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/systematic/getAllUnitList-1', {}, true, true, getUnitListSuccess, that.error, that)
}

// 新增/修改仪器配置保存
const addOrModifyInfo = that => {
  // 阻止重复多次点击提交
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  // 提交数据处理
  const data = handlerForm(that)
  that.$msSystem.postJson(that.api + `/npe/addOrModifyInst-1`, data, true, true, addOrModifyInfoSuccess, that.error, that)
}

// 指令类型数据过滤
const setOrderExcludeKeyList = that => {
  const arr = []
  that.msForm.serialInfo.serialOrderList.map(item => {
    if (item.orderType) arr.push(item.orderType)
  })
  that.filterOrderTypeList = that.orderTypeList.filter(e => {
    return arr.indexOf(e.value) == -1
  })
}

// 左侧模板切换赋值
const switchSetData = (that, data) => {
  if (JSON.stringify(data) === '{}') {
    // 初始化form
    initMsForm(that)
    // 仪器类型
    that.$refs.instType && that.$refs.instType.setEchoCodeNo(that.msForm.instType)
    // 清除校验
    that.$nextTick(() => {
      that.$refs.msForm.clearValidate()
    })
    if (that.isAdd) {
      that.instList.splice(0, 1)
      hanlderLeftTree(that)
    }
    return
  }
  // 确认删除新增模板信息
  if (that.isAdd && data.rid) {
    that.instList.splice(0, 1)
    // 设置数选中
    that.$nextTick(() => {
      that.$refs.configSearch.setDataList(that.instList)
      if (data.rid !== '0000') that.$refs.configSearch.setCurrentNode(data.customRid)
    })
  }
  that.rowIndex = null
  that.isAdd = false
  that.isEdit = true
  that.ifSublevel = true
  that.instrumentInfo = JSON.parse(JSON.stringify(data))
  // 重新设置体检项目下拉列表数据
  that.filterOrderTypeList = [...that.orderTypeList]
  // 获取右侧仪器配置详情
  getInstInfo(that)
}

// 新增模板
const addConfigInfo = that => {
  that.ifSublevel = true
  that.isAdd = true
  that.isEdit = false
  // 按钮初始化
  that.layoutActionList[2].disabled = false
  that.layoutActionList[3].disabled = false
  // 初始化form
  initMsForm(that)
  // 设置机构列表组件展示
  that.$nextTick(() => {
    that.$refs.selectUnitRef && that.$refs.selectUnitRef.setDataList(that.unitList)
    // 机构名称
    that.$refs.selectUnitRef && that.$refs.selectUnitRef.setEchoDataKey(that.msForm.insUnitUid)
    // 仪器类型
    that.$refs.instType && that.$refs.instType.setEchoCodeNo(that.msForm.instType)
  })
  // 清除校验
  that.$nextTick(() => {
    that.$refs.msForm.clearValidate()
  })
  // 保存新增之前的数据
  that.instrumentInfoBack = Object.assign({}, that.instrumentInfo)
  // 左侧模板数据添加“新增模板”
  addLeftTreeData(that)
}

// 仪器配置信息初始值
const initMsForm = that => {
  that.msForm = {
    instLength: '',
    instHeight: '',
    insUnitRid: null,
    insUnitUid: null,
    insUnitName: null,
    rid: null,
    instCode: '',
    instName: '',
    instType: '',
    instModel: '',
    millName: '',
    conType: 1,
    parType: '',
    parCron: '',
    regCode: '',
    ifEnable: true,
    rmk: '',
    serialInfo: {
      serialCom: '',
      serialButerate: 9600,
      serialByte: 3,
      serialStop: 0,
      serialParity: 0,
      rts: 0,
      outx: true,
      inx: true,
      startChar: '',
      endChar: '',
      sepaChar: '',
      ifHex: false,
      ifOrder: false,
      serialOrderList: []
    },
    fileInfo: {
      filePath: '',
      createFileSuffix: '',
      createFilePath: ''
    },
    databaseInfo: {
      databaseType: '',
      databaseHost: '',
      databaseRoot: '',
      databasePwd: '',
      databaseQuery: ''
    },
    serviceInfo: {
      serviceUrl: ''
    },
    instusb: {
      friendname: '',
      namesymbolic: ''
    },
    instbhkitmList: []
  }
  // 清除校验
  that.$nextTick(() => that.$refs['msForm'] && that.$refs['msForm'].clearValidate())
}

// 串口指令初始值
const initSerialPortInfo = that => {
  const serialPortInfo = {
    serialOrder: '',
    orderType: ''
  }
  serialPortInfo.uid = 'uid_' + that.$msSystem.uuid()
  return JSON.parse(JSON.stringify(serialPortInfo))
}

// 项目信息初始值
const initinstbhkitmInfo = that => {
  const instbhkitmInfo = {
    fkByBhkitmId: {
      rid: null
    },
    dataType: '',
    keepPlace: '',
    coefficient: '',
    idxNum: '',
    startType: '',
    startIdxBit: '',
    posStr: '',
    valLen: ''
  }
  instbhkitmInfo.uid = 'uid_' + that.$msSystem.uuid()
  return JSON.parse(JSON.stringify(instbhkitmInfo))
}

// 串口信息初始值
const initSserialInfo = () => {
  const obj = {
    serialCom: '',
    serialButerate: 9600,
    serialByte: 3,
    serialStop: 0,
    serialParity: 0,
    rts: 0,
    outx: true,
    inx: true,
    startChar: '',
    endChar: '',
    sepaChar: '',
    ifHex: false,
    ifOrder: false,
    serialOrderList: []
  }
  return JSON.parse(JSON.stringify(obj))
}

// 数据库初始值
const initDatabaseType = () => {
  const obj = {
    databaseType: '',
    databaseHost: '',
    databaseRoot: '',
    databasePwd: '',
    databaseQuery: ''
  }
  return JSON.parse(JSON.stringify(obj))
}

// USB初始值
const initInstusb = () => {
  const obj = {
    friendname: '',
    namesymbolic: ''
  }
  return JSON.parse(JSON.stringify(obj))
}

// 获取体检项目列表
const examDeptList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getDeptList-1', {}, true, true, examDeptListSuccess, that.error, that)
}

// 随机获取机器码
const randomMachineCode = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/systematic/getRandomMachineCode-0', {}, true, true, randomMachineCodeSuccess, that.error, that)
}

// 复制机器码
const copyMachCode = that => {
  const oInput = document.createElement('input')
  // 机器码
  oInput.value = that.machCode
  document.body.appendChild(oInput)
  // 选择对象
  oInput.select()
  // 执行浏览器复制命令
  document.execCommand('Copy')
  // 提示
  that.$msSystem.message(`复制成功`, 'success')
  // 移除
  oInput.remove()
}

// 弹框提示
const bouncedPromptInfo = (that, data, index) => {
  const message = index === 1 ? '当前仪器配置未保存，请确认是否切换？' : index === 2 ? '当前仪器配置未保存，请确认是否取消？' : index === 3 ? '当前有尚未保存的仪器配置信息，确认新增吗？' : index === 4 ? '请确认是否退出？' : ''
  that.$msSystem
    .windowTop()
    .vm.$confirm(`${message}`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      // 确认切换赋值
      if (index === 1) return switchSetData(that, data)
      // 确认取消
      // if (index === 2) return switchSetData(that, data)
      // 确认新增模板信息
      if (index === 3) return addConfigInfo(that)
      // 退出当前模块
      if (index === 4) return that.$msSystem.windowTop()['tabsRemove'](that.menuCode)
    })
    .catch(() => {
      if (index === 1) return that.$refs.configSearch.setCurrentNode(that.instrumentInfo.customRid)
    })
}

// 设置体检项目组件下拉列表数据展示
const setExamDataList = that => {
  if (!that.examDeptList.length || !that.msForm.instbhkitmList.length) return
  that.msForm.instbhkitmList.map((item, index) => {
    that.$nextTick(() => {
      that.$refs[`exam${index}`] && that.$refs[`exam${index}`].setDataList(that.examDeptList)
    })
  })
}

// 项目组合回显
const setExamEchoDataKey = that => {
  if (!that.examDeptList.length || !that.msForm.instbhkitmList.length) return
  that.msForm.instbhkitmList.map((item, index) => {
    that.$refs[`exam${index}`] && that.$refs[`exam${index}`].setEchoDataKey(item.fkByBhkitmId.rid)
  })
}

// 体检项目数据过滤
const setExamExcludeKeyList = that => {
  const arr = []
  that.msForm.instbhkitmList.map(item => {
    if (item.fkByBhkitmId && item.fkByBhkitmId.rid) arr.push(item.fkByBhkitmId.rid)
  })
  that.msForm.instbhkitmList.map((item, index) => {
    const filterExamDeptList = arr.filter(e => e != item.fkByBhkitmId.rid)
    that.$nextTick(() => {
      // 设置下拉列表
      that.$refs[`exam${index}`] && that.$refs[`exam${index}`].setDataList(that.examDeptList)
      // 设置回显
      if (item.fkByBhkitmId.rid) {
        that.$refs[`exam${index}`] && that.$refs[`exam${index}`].setEchoDataKey(item.fkByBhkitmId.rid)
      }
      // 设置过滤
      if (filterExamDeptList.length) that.$refs[`exam${index}`] && that.$refs[`exam${index}`].setExcludeKeyList(filterExamDeptList)
    })
  })
}

// 左侧树形组件渲染
const hanlderLeftTree = that => {
  // 设置数组件页面渲染数据
  that.$nextTick(() => {
    that.$refs.configSearch && that.$refs.configSearch.setDataList(that.instList)
  })
  const insUnitRid = that.instrumentInfo && that.instrumentInfo.name && that.instrumentInfo.name.includes('新增') ? that.msForm.insUnitRid : that.instrumentInfo && that.instrumentInfo.insUnitRid ? that.instrumentInfo.insUnitRid : null
  if (!insUnitRid || !that.msForm.ifEnable) {
    // 默认展示第一个(过滤掉停用的)
    let index = null,
      index1 = 0,
      index2 = 0
    if (that.instList && that.instList.length) {
      for (let i = 0, len = that.instList.length; i < len; i++) {
        if (that.instList[i].children && that.instList[i].children.length) {
          for (let k = 0, length = that.instList[i].children.length; k < length; k++) {
            if (!that.switchFlag) {
              // 不包括停用
              index = that.instList[i].children[k].children.findIndex(e => e.ifEnable)
              if (index !== -1) {
                index1 = i
                index2 = k
                break
              }
            } else {
              // 包含停用
              index = that.instList[i].children[k].children.findIndex(e => e.rid)
              if (index !== -1) {
                index1 = i
                index2 = k
                break
              }
            }
          }
        }
        // 判断条件退出
        if (index !== -1) {
          break
        }
      }
    }
    // 没有子集
    if (index === -1 || index === null) {
      that.ifSublevel = false
      that.layoutActionList[0].disabled = false
      that.layoutActionList[1].disabled = true
      that.layoutActionList[2].disabled = true
      that.layoutActionList[3].disabled = true
      that.$refs.configSearch.setCurrentNode('')
      return
    }
    handlerLeftShow(that, index, index1, index2)
  } else {
    const instCodeType = that.msForm.instType ? that.msForm.instType : (that.msForm.instCode && that.msForm.instCode.substring(0, 8)) || ''
    let instType = ''
    if ((that.instrumentInfo && that.instrumentInfo.name && that.instrumentInfo.name.includes('新增')) || (that.instrumentInfo && that.instrumentInfo.instType && !instCodeType) || (that.instrumentInfo && that.instrumentInfo.instType && instCodeType && that.instrumentInfo.instType == instCodeType)) {
      instType = that.msForm.instType
    } else if (that.instrumentInfo && that.instrumentInfo.instType && instCodeType && that.instrumentInfo.instType != instCodeType) {
      instType = instCodeType
    }
    const idx1 = that.instList.findIndex(e => ~~e.unitRid === ~~insUnitRid)
    const idx2 = that.instList[idx1].children.findIndex(e => e.instType === instType)
    let index = null
    if (that.instrumentInfo && that.instrumentInfo.name && that.instrumentInfo.name.includes('新增')) {
      index = that.instList[idx1].children[idx2] && that.instList[idx1].children[idx2].children.findIndex(e => e.instName == that.msForm.instName)
    } else {
      if (idx2 === -1) return
      index = that.instList[idx1].children[idx2].children.findIndex(e => e.rid == that.instrumentInfo.rid)
    }
    if (index === undefined) return
    handlerLeftShow(that, index, idx1, idx2)
  }
}

export default { conTypeList, parTypeList, serialButerateList, serialByteList, serialStopList, serialParityList, rtsList, orderTypeList, databaseTypeList, dataTypeList, startIdxBitList, comArr, validateCoefficient, compareParameterConfig, getInstList, getInstInfo, getUnitList, addOrModifyInfo, setOrderExcludeKeyList, switchSetData, addConfigInfo, initSerialPortInfo, initinstbhkitmInfo, initSserialInfo, initDatabaseType, initInstusb, examDeptList, randomMachineCode, copyMachCode, bouncedPromptInfo, setExamDataList, setExamEchoDataKey, setExamExcludeKeyList, hanlderLeftTree }

// 仪器体检项目配置信息列表处理
const handlerInstbhkitmList = arr => {
  const list = []
  if (!arr.length) return list
  arr.map(e => {
    const obj = {
      fkByBhkitmId: {
        rid: e.fkByBhkitmId.rid || null
      },
      dataType: e.dataType,
      keepPlace: e.keepPlace && e.keepPlace.toString(),
      coefficient: e.coefficient,
      idxNum: e.idxNum,
      startType: e.startType,
      startIdxBit: e.startIdxBit,
      posStr: e.posStr,
      valLen: e.valLen
    }
    list.push(obj)
  })
  return list
}

// 获取左侧仪器类型
const getInstListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.isAdd = false
    that.ifSublevel = true
    // 左侧树形结构数据处理
    handlerConfitList(that, data.instUnitList || [])
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 处理返回的仪器配置数据
const handlerConfitList = (that, dataList) => {
  // 过滤没有子级仪器
  dataList.map(item => {
    if (item.instTypeList && item.instTypeList.length) {
      const newInstTypeList = []
      item.instTypeList.map(item1 => {
        // 没有子级仪器
        if (item1.instList && item1.instList.length) {
          newInstTypeList.push(item1)
        }
      })
      item.instTypeList = [...newInstTypeList]
    }
    return item
  })
  that.instList = []
  // 处理层级数据
  dataList.map(item => {
    const obj = {
      ifFinish: true,
      ifNoStandard: false,
      ifStd: false,
      ifChoose: false,
      ifEnable: true,
      ifWarn: false,
      unitName: item.unitName,
      unitRid: item.unitRid,
      name: item.unitName,
      rid: item.unitRid,
      customRid: item.unitRid,
      children: item.instTypeList.map(e => {
        const obj1 = {
          ifFinish: true,
          ifNoStandard: false,
          ifStd: false,
          ifChoose: false,
          ifEnable: e.ifEnable,
          ifWarn: false,
          instTypeName: e.instTypeName,
          instType: e.instType,
          name: e.instTypeName,
          rid: e.instType,
          customRid: e.instType + that.$msSystem.uuid(),
          children: e.instList.map(e1 => {
            const obj2 = {
              name: e1.instName,
              ifNoStandard: false,
              ifStd: false,
              ifChoose: true,
              ifFinish: true,
              ifWarn: false,
              conType: 1,
              ifDelete: false,
              ifEnable: e1.ifEnable,
              insUnitName: e1.insUnitName || item.unitName,
              insUnitUid: e1.insUnitUid || null,
              insUnitRid: item.unitRid || null,
              instCode: e1.instCode,
              instName: e1.instName,
              instType: e1.instType,
              millName: e1.millName,
              parType: e1.parType,
              regCode: e1.regCode,
              rid: e1.rid,
              customRid: e1.rid + that.$msSystem.uuid(),
              rmk: e1.rmk
            }
            return obj2
          })
        }
        return obj1
      })
    }
    that.instList.push(obj)
  })

  // 设置数组件页面渲染数据
  hanlderLeftTree(that)
}

// 左侧列表选中展示
const handlerLeftShow = (that, index, index1, index2) => {
  that.$nextTick(() => {
    that.$refs.configSearch && that.$refs.configSearch.setCurrentNode(that.instList[index1].children[index2].children[index]?.customRid)
    const data = Object.assign({}, that.instList[index1].children[index2].children[index])
    data.insUnitRid = that.instList[index1].unitRid
    data.insUnitName = that.instList[index1].unitName
    that.selectChange(data, true)
    that.isEdit = true
    // 获取右侧仪器设置参数
    getInstInfo(that)
  })
}

// 仪器配置详情
const getInstInfoSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // 处理返回的仪器设置数据
    handlerTmplateList(that, data.inst || null)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 处理返回的模板数据（右侧）
const handlerTmplateList = (that, parameterDes) => {
  if (!parameterDes) return
  // 初始化form
  initMsForm(that)
  // 右侧赋值
  that.msForm = Object.assign(that.msForm, parameterDes)
  // 仪器项目集合
  that.msForm.instbhkitmList = parameterDes.instbhkitmList.map(e => {
    e.fkByBhkitmId.rid = ~~e.fkByBhkitmId.rid
    e.uid = 'uid_' + that.$msSystem.uuid()
    return e
  })
  // 项目组合展示
  setExamDataList(that)
  that.instrumentInfo = JSON.parse(JSON.stringify(Object.assign(that.instrumentInfo, parameterDes)))
  that.instrumentInfo.instbhkitmList = JSON.parse(JSON.stringify(parameterDes.instbhkitmList))
  // 组件回显
  that.$nextTick(() => {
    // 机构名称展示
    that.$refs.selectUnitRef && that.$refs.selectUnitRef.setDataList(that.unitList)
    that.$refs.selectUnitRef && that.$refs.selectUnitRef.setEchoDataKey(that.msForm.insUnitUid)
    // 仪器类型
    that.$refs.instType && that.$refs.instType.setEchoCodeNo(that.msForm.instType)
    // 项目组合回显 setEchoDataKey
    setExamEchoDataKey(that)
  })
}

// 获取所有机构列表
const getUnitListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.unitList = []
    data.unitList.map(item => {
      // 手动添加拼音字母搜索
      item.pyxName = that.$msBases.pyCamelChars(item.unitName)
      that.unitList.push(item)
    })
    // 设置机构列表组件展示
    that.$nextTick(() => {
      that.$refs.selectUnitRef && that.$refs.selectUnitRef.setDataList(that.unitList)
    })
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 仪器配置保存成功
const addOrModifyInfoSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.msForm.instCode = data.instCode
    that.$msSystem.message(`${data.mess}`, 'success')
    that.isEdit = true
    // 更新左侧仪器数据
    getInstList(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 获取体检项目列表
const examDeptListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // 处理体检项目列表
    handlerExamDeptList(that, data.deptList || [])
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 随机获取一个机器码
const randomMachineCodeSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // 获取机器码
    that.machCode = data.machineCode
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 获取体检项目值处理（过滤停用的）
const handlerExamDeptList = (that, data) => {
  if (!data.length) return
  that.examDeptList = []
  that.filterExamDeptList = []
  data.map(e => {
    that.examDeptList.push(...e.children)
  })
  that.examDeptList.filter(e => e.ifEnable)
}

// 处理提交数据
const handlerForm = that => {
  // 仪器类型-电测听（非解析规则、项目信息）
  // conType 串口1、文件2、数据库（3/4）、服务5
  const data = {
    insUnitUid: that.msForm.insUnitUid || null,
    insUnitName: that.msForm.insUnitName || null,
    rid: that.msForm.rid || null,
    instLength: that.msForm.instLength || null,
    instHeight: that.msForm.instHeight || null,
    instCode: that.msForm.instCode,
    instName: that.msForm.instName,
    instType: that.msForm.instType,
    instModel: that.msForm.instModel || null,
    millName: that.msForm.millName,
    conType: that.msForm.conType,
    parType: CodeEnum.INSTRUMENT_ELECTRIC.key !== that.msForm.instType && CodeEnum.INSTRUMENT_SIGNTURE.key !== that.msForm.instType ? that.msForm.parType : null,
    parCron: CodeEnum.INSTRUMENT_ELECTRIC.key !== that.msForm.instType && CodeEnum.INSTRUMENT_SIGNTURE.key !== that.msForm.instType ? that.msForm.parCron || null : null,
    regCode: that.msForm.regCode,
    ifEnable: that.msForm.ifEnable,
    rmk: that.msForm.rmk || '',
    instbhkitmList: CodeEnum.INSTRUMENT_ELECTRIC.key !== that.msForm.instType && that.msForm.conType !== 7 ? that.msForm.instbhkitmList : []
  }

  // 处理不同连接类型的数据
  diffConType(that, data, that.msForm)
  // 返回处理好的数据
  return data
}

// 处理不同连接类型的传值
const diffConType = (that, data, msForm) => {
  if (msForm.conType === 1) {
    // 串口(非电测听)
    if (CodeEnum.INSTRUMENT_ELECTRIC.key !== that.msForm.instType) return (data.serialInfo = Object.assign({}, msForm.serialInfo))
    // 电测听
    data.serialInfo = {
      serialCom: msForm.serialInfo.serialCom,
      serialButerate: msForm.serialInfo.serialButerate,
      serialByte: msForm.serialInfo.serialByte,
      serialStop: msForm.serialInfo.serialStop,
      serialParity: msForm.serialInfo.serialParity,
      rts: msForm.serialInfo.rts,
      outx: msForm.serialInfo.outx,
      inx: msForm.serialInfo.inx
    }
  } else if (msForm.conType === 2) {
    // 文件
    data.fileInfo = Object.assign({}, msForm.fileInfo)
  } else if (msForm.conType === 3 || msForm.conType === 4) {
    // 数据库
    data.databaseInfo = Object.assign({}, msForm.databaseInfo)
  } else if (msForm.conType === 5) {
    // 服务
    data.serviceInfo = Object.assign({}, msForm.serviceInfo)
  } else if (msForm.conType === 6) {
    // USB
    data.instusb = Object.assign({}, msForm.instusb)
  }
}

// 左侧模板数据新增“新增模板”
const addLeftTreeData = that => {
  const obj = {
    name: '新增仪器',
    rid: '0000',
    pyxName: '',
    ifEnable: true,
    children: []
  }
  that.instList.unshift(obj)
  that.$nextTick(() => {
    // 设置左侧列表数据
    that.$refs.configSearch.setDataList(that.instList)
    // 设置被选中的数据
    that.$refs.configSearch.setCurrentNode(obj.customRid)
    that.instrumentInfo = JSON.parse(JSON.stringify(obj))
    // 光标定位模板名称输入框
    that.$refs.instCode.focus()
  })
}
