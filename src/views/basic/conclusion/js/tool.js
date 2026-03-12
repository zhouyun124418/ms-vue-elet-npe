import { CodeEnum } from '@/assets/js/enum.js'

// 判断当前模板结论和左侧模板结论是否一致
const compareParameterConfig = that => {
  const obj = {
    concType: that.conclusion.concType,
    concName: that.conclusion.concName,
    concJb: that.conclusion.concJb,
    ifEnable: that.conclusion.ifEnable,
    hazardsCodeList: that.conclusion.hazardsCodeList || []
  }
  const obj2 = JSON.parse(JSON.stringify(that.msForm))
  delete obj2.fkByDeptId
  return that.$msSm.md5(JSON.stringify(obj2)) === that.$msSm.md5(JSON.stringify(obj))
}

// 获取左侧结论模板树形结构数据
const getParameterConfigList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getParameterConcConfigList-1', {}, true, true, getParameterConfigListSuccess, that.error, that)
}

// 根据科室特殊职能获取体检项目列表(右侧电测听列表数据) 肺功能LUNG_FUNC 总结报告 BASIC_REPORT
const bhkitmListByDeptSpec = (that, index) => {
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    concType: ~~index
  }
  if (index == 4 && that.msForm.fkByDeptId.rid) {
    data.deptId = that.msForm.fkByDeptId.rid
  }
  that.$msSystem.get(that.api + '/npe/getBhkitmListByConcType-1', data, true, true, bhkitmListByDeptSpecSuccess, that.error, { that, index })
}

// 新增/修改结论模板
const addParameterConfig = that => {
  // 阻止重复多次点击提交
  if (that.routerLoading) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    rid: that.isAdd ? null : that.conclusion.rid || null,
    ...that.msForm
  }
  that.$msSystem.postJson(that.api + `/npe/addOrModifyParameterConc-1`, data, true, true, addParameterConfigSuccess, that.error, that)
}

// 左侧模板切换赋值
const switchSetData = (that, data) => {
  // 确认删除新增模板信息
  if (that.isAdd) {
    that.conclusionList.splice(0, 1)
    // 设置数选中
    that.$nextTick(() => {
      that.$refs.configSearch.setDataList(that.conclusionList)
      that.$refs.configSearch.setCurrentNode(data.rid)
    })
  }
  that.rowIndex = null
  that.isAdd = false
  that.isEdit = true
  that.conclusion = JSON.parse(JSON.stringify(data))
  if (data.fkByDeptId && data.fkByDeptId.rid) {
    that.msForm.fkByDeptId = data.fkByDeptId
  }
  that.msForm.concType = data.concType
  that.msForm.concName = data.concName
  that.msForm.concJb = data.concJb
  that.msForm.ifEnable = data.ifEnable
  that.msForm.hazardsCodeList = data?.hazardsCodeList || []
  // 危害因素回显
  that.$nextTick(() => {
    that.$refs.hazardIndex && that.$refs.hazardIndex.setEchoCheckDataCodeList(that.msForm.hazardsCodeList)
  })
}

// 新增模板
const addConfigInfo = that => {
  that.isAdd = true
  that.isEdit = false
  that.msForm.concType = CodeEnum.BASIC_ELECTRIC.key
  that.msForm.concName = ''
  that.msForm.concJb = ''
  that.msForm.ifEnable = true
  that.msForm.hazardsCodeList = []
  // 清除校验
  that.$nextTick(() => {
    that.$refs.msForm.clearValidate()
  })
  // 保存新增之前的数据
  that.conclusionBack = JSON.parse(JSON.stringify(that.conclusion))
  // 左侧模板数据添加“新增模板”
  addLeftTreeData(that)
}

// 弹框提示
const bouncedPromptInfo = (that, data, index) => {
  const message = index === 1 ? '当前结论模板未保存，请确认是否切换？' : index === 2 ? '确认删除模板结论吗？' : index === 3 ? '当前有尚未保存的结论模板信息，确认新增吗？' : index === 4 ? '请确认是否退出？' : ''
  that.$msSystem
    .windowTop()
    .vm.$confirm(`${message}`, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      // 确认切换赋值
      if (index === 1) return switchSetData(that, data)
      // 确认删除
      if (index === 2) return deleteParameterConfig(that)
      // 确认新增模板信息
      if (index === 3) return addConfigInfo(that)
      // 退出当前模块
      if (index === 4) return that.$msSystem.windowTop()['tabsRemove'](that.menuCode)
    })
    .catch(() => {
      if (index === 1) return that.$refs.configSearch.setCurrentNode(that.conclusion.rid)
    })
}

// 在指定光标位置插入内容
const insertContentHanle = (that, text) => {
  const index = that.blurIndex
  const str = that.msForm.concJb
  that.msForm.concJb = str.slice(0, index) + text + str.slice(index)
}

// 脚本替换处理
const handlerScriptReplace = that => {
  const scriptStr = that.msForm.concJb
  if (!scriptStr) return ''
  // 对脚本进行正则匹配得到包含「」的数组
  const formulaMatch = scriptStr.replace(/「.*?」/g, item => {
    let item1 = ''
    if (item) {
      item1 = item.replace('「', '').replace('」', '')
      if (item1.indexOf('「') !== -1) {
        item1 = '--'
      } else if (item1.indexOf(':') >= 0 && item1.split(':').length > 1 && item1.split(':')[1].trim() !== '') {
        item1 = 1
      } else {
        if (['骨导', '气导'].includes(item1)) {
          item1 = 1
        } else {
          item1 = '--'
        }
      }
    }
    return item1
  })
  // 此时得到的脚本为没有特殊符号的脚本，如果有则代表有不完全匹配的情况。
  if (formulaMatch.indexOf('「') != -1 || formulaMatch.indexOf('」') != -1 || formulaMatch.indexOf('--') != -1) return ''
  return formulaMatch
}

export default { compareParameterConfig, getParameterConfigList, bhkitmListByDeptSpec, addParameterConfig, switchSetData, addConfigInfo, bouncedPromptInfo, insertContentHanle, handlerScriptReplace }

// 成功获取左侧结论模板数据内容
const getParameterConfigListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.isAdd = false
    // 处理返回的模板数据
    handlerConfitList(that, data.parameterConcList || [])
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 处理左侧结论模板数据
const handlerConfitList = (that, dataList) => {
  that.conclusionList = []
  that.conclusionList = dataList.map(item => {
    item.ifFinish = true
    item.ifNoStandard = false
    item.ifStd = false
    item.ifChoose = false
    item.ifEnable = true
    item.ifWarn = false
    item.children = item.children.map(item => {
      item.name = item.concName
      item.ifNoStandard = false
      item.ifStd = false
      item.ifChoose = true
      item.ifFinish = true
      item.ifWarn = false
      return item
    })
    return item
  })
  // 设置数组件页面渲染数据
  that.$refs.configSearch.setDataList(that.conclusionList)
  const concType = (that.conclusion && that.conclusion.concType) || null
  if (!concType) {
    // 默认展示第一个(过滤掉停用的)
    if (that.conclusionList[0].children && that.conclusionList[0].children.length > 0) {
      const index = that.conclusionList[0].children.findIndex(e => e.ifEnable)
      handlerLeftShow(that, index, 0)
    }
  } else {
    const index = that.conclusionList[concType - 1].children.findIndex(e => e.concName === that.conclusion.concName)
    if (index === -1) return
    handlerLeftShow(that, index, concType - 1)
  }
}

// 左侧列表选中展示
const handlerLeftShow = (that, index, concTypeIndex) => {
  that.$nextTick(() => {
    that.$refs.configSearch.setCurrentNode(that.conclusionList[concTypeIndex].children[index].rid)
    that.selectChange(that.conclusionList[concTypeIndex].children[index], true)
    that.isEdit = true
  })
}

// 获取
const bhkitmListByDeptSpecSuccess = (data, { that, index }) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // 处理返回的模板数据
    if (~~index === CodeEnum.BASIC_ELECTRIC.key) {
      // 电测听
      that.electricList = data.bhkitemList || []
    } else if (~~index === CodeEnum.BASIC_LUNG.key) {
      // 肺功能
      that.lungFuncList = data.bhkitemList || []
    } else if (~~index === CodeEnum.BASIC_REPORT.key) {
      // 总结报告
      that.summaryReportList = data.bhkitemList || []
    }
    that.sameList = data.bhkitemList || []
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 新增、修改模板提交
const addParameterConfigSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$msSystem.message(`${data.mess}`, 'success')
    that.isEdit = true
    that.conclusion = Object.assign(that.conclusion, that.msForm)
    // 清除结论脚本维护缓存
    that.$msApiCache.currencyCacheClear(that, CodeEnum.PARAMETER_CONC.key)
    // 更新左侧结论模板
    getParameterConfigList(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 删除体检配置结论模板
const deleteParameterConfig = that => {
  // 阻止重复多次点击提交
  if (that.routerLoading || !that.conclusion.rid) return
  that.$store.commit('ROUTER_LOADING', true)
  const data = {
    rid: ~~that.conclusion.rid
  }
  that.$msSystem.post(that.api + `/npe/deleteParameterConc-1`, data, true, true, deleteParameterConfigSuccess, that.error, that)
}

// 成功删除体检配置结论模板
const deleteParameterConfigSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    // 更新左侧结论模板
    getParameterConfigList(that)
  } else if (data.type === '99') {
    that.$router.push({ name: 'MsError', params: { mess: data.mess } })
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 左侧模板数据新增“新增模板”
const addLeftTreeData = that => {
  const obj = {
    name: '新增模板',
    rid: '0000',
    pyxName: '',
    ifEnable: true,
    children: []
  }
  that.conclusionList.unshift(obj)
  // 设置左侧列表数据
  that.$refs.configSearch.setDataList(that.conclusionList)
  that.$nextTick(() => {
    // 设置被选中的数据
    that.$refs.configSearch.setCurrentNode(obj.rid)
    that.conclusion = { ...obj }
    // 光标定位模板名称输入框
    that.$refs.concName.focus()
  })
}
