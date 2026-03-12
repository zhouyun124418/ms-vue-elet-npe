import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import CommonJS from '@/views/medical/js/common'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })

const peTypeKesList = Tools.parameterList

// 校验微信预约时间段
const checkTime = (rule, value, callback, that) => {
  const dateAr = []
  that.wxtimeArr.forEach(item => {
    const time = item.split('-')
    dateAr.push({ s: time[0], e: time[1] })
  })
  const flag = timePeriod(dateAr)
  if (!flag) {
    callback(new Error('该时间段已经重复!'))
  } else {
    callback()
  }
}

// 按钮初始化
const initBtn = that => {
  that.layoutActionList.map(e => {
    if (e.name === 'xz' || e.name === 'zcwh' || e.name === 'plzd') {
      e.disabled = false
    } else {
      e.disabled = true
    }
  })
}

// 按钮控制
const controlBtn = (that, noDisableList) => {
  const disabledList = [...noDisableList]
  if (that.checkBhkList.length) {
    disabledList.push(...['dy', 'pdfdc'])
  }
  that.layoutActionList.map(e => {
    const res = disabledList.find(e1 => e1 === e.name)
    if (res) {
      e.disabled = false
    } else {
      e.disabled = true
    }
  })
}

// 清空表单数据
const clearData = that => {
  that.hazardsNames = ''
  that.$refs.uploadRef && that.$refs.uploadRef.setInitFilePathList([])
  that.$refs.unitindex && that.$refs.unitindex.setEchoCrptId()
  that.$refs[that.selectBusinessRef] && that.$refs[that.selectBusinessRef].setEchoDataKey()
  that.$refs.selectsimple && that.$refs.selectsimple.setEchoCodeNo()
  that.afterList = []
  that.checkedbhkschchgitmList = []
  that.msForm.bhkschchgitmList = []
  that.msForm.rid = ''
  that.msForm.bhkschCode = ''
  that.msForm.ifUsed = false
  that.msForm.fkByQueId = { rid: '' }
  that.breakfastfees = undefined
  that.fileList = []
  Object.assign(that.msForm, that.$options.data.call(that).msForm)
  that.$nextTick(() => {
    that.$refs.msForm.clearValidate()
  })
}

const isModify = that => {
  if (that.checkedRid == '1111') {
    return false
  }
  if (that.oldData !== undefined) {
    return that.$msSm.md5(JSON.stringify(that.msForm)) === that.oldData
  } else {
    return true
  }
}

// 过滤在岗状态
const filterWrkstaindex = that => {
  let wrkstaExcludeList = []
  if (that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) === -1) {
    wrkstaExcludeList = [CodeEnum.WORK_ACCIDENT.key, CodeEnum.WORK_EMERGENCY.key]
    // 清除放射因素类别
    that.msForm.expoRaHazards = ''
  } else if (that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) === -1 && that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    wrkstaExcludeList = [CodeEnum.WORK_AFTER.key, CodeEnum.WORK_HEALTH.key]
    // 清除职业危害类别
    that.msForm.expoHazards = ''
  } else if (that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 && that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
    wrkstaExcludeList = [CodeEnum.WORK_AFTER.key, CodeEnum.WORK_ACCIDENT.key, CodeEnum.WORK_EMERGENCY.key, CodeEnum.WORK_HEALTH.key]
  }
  if (wrkstaExcludeList.includes(that.msForm.workState)) {
    // 清除不符合条件的在岗状态
    that.msForm.workState = ''
  }
  that.$nextTick(() => {
    that.$refs.wrkstaindex && that.$refs.wrkstaindex.setExcludeWrkstaCodeList(wrkstaExcludeList)
  })
}

// 删除套餐
const delet = async that => {
  const res = await that.$msSystem
    .windowTop()
    .vm.$confirm('是否删除？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
    .then(() => {
      that.$store.commit('ROUTER_LOADING', true)
      that.$msSystem.post(
        that.api + '/npe/deleteBasicTjBhksch-1',
        { rid: that.msForm.rid },
        true,
        true,
        data => {
          if (data.type === '00') {
            that.$store.commit('ROUTER_LOADING', false)
            that.alldisabled = true
            that.eventActive(that.mstabkey)
            clearData(that)
          } else {
            that.$msSystem.message(data.mess, 'error')
            that.$store.commit('ROUTER_LOADING', false)
          }
        },
        that.error
      )
    })
    .catch(() => {})
  if (res !== 'confirm') return
}

// 退出当前模板
const eventExit = that => {
  if (that.alldisabled || isModify(that)) {
    that.$msSystem.windowTop()['tabsRemove'](that.menuCode)
  } else {
    that.$msSystem
      .windowTop()
      .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
      .then(() => {
        that.$msSystem.windowTop()['tabsRemove'](that.menuCode)
      })
      .catch(() => {})
  }
}

// 获取早餐列表
const getBreakfastList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/getAllBreakfastList-1', { ifEnable: true }, true, true, breakfastListSuccess, that.error, that)
}

// 获取体检套餐标签-微信小程序配置
const getLabelparameterByType = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(
    that.api + '/npe/getAllLabelparameterList-1',
    {},
    true,
    true,
    res => {
      that.$store.commit('ROUTER_LOADING', false)
      if (res.type == '00') {
        that.labelparameterList = res.labelparameterList
        that.$refs.bhkschComplexRef && that.$refs.bhkschComplexRef.setLinearDataList(that.labelparameterList)
      }
    },
    that.error
  )
}

// 获取套餐渠道-微信小程序配置
const getBhkschDitchList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(
    that.api + '/npe/getBhkschDitchList-1',
    {},
    true,
    true,
    res => {
      that.$store.commit('ROUTER_LOADING', false)
      if (res.type == '00') {
        // 根据是否包含微信权限 过滤微信小程序选项
        if (!that.ifWechat) return (that.ditchList = res.ditchList.filter(e => e.bhkschditch !== 2))
        that.ditchList = res.ditchList
      }
    },
    that.error
  )
}

// 获取套餐类别-微信小程序图片配置
const getBhkschtypeList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(
    that.api + '/npe/getBhkschtypeList-1',
    { currentPage: 1 },
    true,
    true,
    res => {
      that.$store.commit('ROUTER_LOADING', false)
      if (res.type == '00') {
        that.bhkschtypeList = res.bhkschtypeList
      }
    },
    (other, response) => {
      that.$msSystem.message(response?.data?.mess ?? '网络连接失败', 'error')
    }
  )
}

// 获取套餐关联问卷-微信小程序配置
const getQuestionnaireList = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(
    that.api + '/que/getTdQuestionnaireNewRel-1',
    { beInspectFlag: true },
    true,
    true,
    res => {
      that.$store.commit('ROUTER_LOADING', false)
      if (res.type == '00') {
        that.questionnaireList = res.tdQuestionnaireNewExpList || []
      }
    },
    that.error
  )
}

// tab切换（企业 | 通用）
const tabActiveChange = async (that, index, bool) => {
  if (bool && that.mstabkey === index) return
  if (!that.alldisabled && !isModify(that)) {
    const res = await that.$msSystem
      .windowTop()
      .vm.$confirm('当前套餐未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
      .then(() => {
        that.mstabkey = index
        that.alldisabled = true
        that.oldData = undefined
        // 操作栏按钮初始化
        initBtn(that)
        if (index == 0) {
          that.isDiscrptNameLike = false
          // 企业套餐
          that.getDataList(1)
          that.msForm.ifCrptProg = true
          that.rules.crptNameLike[0].required = true
        } else {
          that.isDiscrptNameLike = true
          // 通用套餐
          that.getDataList(0)
          that.msForm.ifCrptProg = false
          that.rules.crptNameLike[0].required = false
        }
        that.$nextTick(() => {
          that.checkedRid = ''
          that.$refs.configSearchIndex.setCurrentNode()
        })
        clearData(that)
      })
      .catch(() => {
        that.$refs.mstabmore.setActiveIndex(that.mstabkey)
        that.$refs.configSearchIndex.setCurrentNode(that.checkedRid)
      })
    if (res !== 'confirm') {
      return
    }
  } else {
    that.mstabkey = index
    that.oldData = undefined
    // 操作栏按钮初始化
    initBtn(that)
    if (index == 0) {
      that.isDiscrptNameLike = false
      // 企业套餐
      that.getDataList(1)
      that.msForm.ifCrptProg = true
      that.rules.crptNameLike[0].required = true
    } else {
      that.isDiscrptNameLike = true
      // 通用套餐
      that.getDataList(0)
      that.msForm.ifCrptProg = false
      that.rules.crptNameLike[0].required = false
    }
    that.$nextTick(() => {
      that.checkedRid = ''
      that.$refs.configSearchIndex.setCurrentNode()
    })
    clearData(that)
  }
}

// 根据在岗状态,体检危害因素编码获取体检项目组合列表
const getBadrsnCodeList = async that => {
  if (that.msForm.bhkschbadrsnList.length > 0) {
    const hazardsBhkSchList = []
    await getHazardCombList(that, that.msForm.workState, that.msForm.bhkschbadrsnList)
      .then(data => {
        // that.newBasicBhkitmcombiList = data
        data.map(val => {
          const temp = CommonJS.uniqueHazards(val || [], 'rid')
          hazardsBhkSchList.push(...temp)
        })
        // 职业、放射项目组合合并去重
        const newTemp = unique(hazardsBhkSchList)
        // 过滤必检项目组合
        that.msForm.basicBhkitmcombiList = newTemp.filter(e => e.ifMust)
        // 过滤性别
        that.msForm.basicBhkitmcombiList = CommonJS.filterSexBhkitmList(that.msForm.basicBhkitmcombiList, that.msForm.sex)
        //在岗状态,危害因素带出来的项目组合
        that.basicBhkitmcombiList = that.msForm.basicBhkitmcombiList
        // 合并后选中的项目组合
        const resetAfterList = []
        that.msForm.basicBhkitmcombiList.forEach(obj => {
          resetAfterList.push(obj.rid)
        })
        const resetAfterArr = that.afterList.filter(obj => {
          return resetAfterList.indexOf(obj.rid) == -1
        })
        that.msForm.basicBhkitmcombiList = that.msForm.basicBhkitmcombiList.concat(resetAfterArr).sort((a, b) => a.num - b.num)
        // 收费项目去重
        that.setBhkschchgitmList(that.msForm.basicBhkitmcombiList, that.breakfastfees)
        // 合并后选中的收费项目
        const resetList = []
        that.msForm.bhkschchgitmList.forEach(obj => {
          resetList.push(obj.rid)
        })
        const resetArr = that.checkedbhkschchgitmList.filter(obj => {
          return resetList.indexOf(obj.rid) == -1
        })
        that.msForm.bhkschchgitmList = that.msForm.bhkschchgitmList.concat(resetArr).sort((a, b) => a.num - b.num)
      })
      .catch(err => {
        that.$store.commit('ROUTER_LOADING', false)
      })
  } else {
    if (that.afterList.length > 0) {
      that.msForm.basicBhkitmcombiList = that.afterList
    }
  }
  return []
}

// 判断项目组合是否发生变化
const portfolioSame = (that, newValue, oldValue) => {
  let flag = false
  // 判断长度
  if (newValue.length !== oldValue.length) return flag
  // 处理项目组合、排序后，比较md5
  const sortBhkschList = [...handlerBhkitmcombiList(newValue)]
  const sortRegisterBhkschList = [...handlerBhkitmcombiList(oldValue)]
  if (that.$msSm.md5(JSON.stringify(sortBhkschList.sort(CommonJS.compare('rid')))) === that.$msSm.md5(JSON.stringify(sortRegisterBhkschList.sort(CommonJS.compare('rid'))))) {
    flag = true
  }
  return flag
}

// 获取报告模板列表
const getReportTemplateList = that => {
  return new Promise(resolve => {
    that.$store.commit('ROUTER_LOADING', true)
    that.$msSystem.get(that.api + '/npe/getParameterPrintList-1', {}, true, true, data => {
      if (data.type !== '00') return that.$msSystem.message(`${data.mess}`, 'error')
      that.modeList = data.parameterPrintList.map(item => {
        if (item.ifPrint) {
          return item
        }
      })
      that.$store.commit('ROUTER_LOADING', false)
      resolve()
    })
  })
}

// 套餐收费项目折扣金额显示
const setDiscountChgitmList = that => {
  let agreeAmountCount = 0
  that.msForm.bhkschchgitmList.forEach((obj, index) => {
    if (index == that.msForm.bhkschchgitmList.length - 1) {
      obj.agreeAmount1 = new BigNumber(that.msForm.agreeAmount)
        .minus(agreeAmountCount)
        .div(obj.cnum)
        .toFormat(2)
        .replace(',', '')
      obj.agreeAmount = new BigNumber(obj.agreeAmount1)
        .times(obj.cnum)
        .toFormat(2)
        .replace(',', '')
      obj.discAmount = new BigNumber(new BigNumber(obj.originalPrice).minus(obj.agreeAmount1))
        .times(obj.cnum)
        .toFormat(2)
        .replace(',', '')
      return
    }
    // 设置协议单价
    obj.agreeAmount1 = !obj.agreeAmount ? new BigNumber((that.msForm.agreeAmount / that.msForm.amoutReceivable) * obj.originalPrice).toFormat(2).replace(',', '') : new BigNumber(obj.agreeAmount / obj.cnum).toFormat(2)
    obj.agreeAmount = new BigNumber(obj.agreeAmount1)
      .times(obj.cnum)
      .toFormat(2)
      .replace(',', '')
    // 设置折扣金额
    obj.discAmount = new BigNumber(new BigNumber(obj.originalPrice).minus(obj.agreeAmount1).toFormat(2))
      .times(obj.cnum)
      .toFormat(2)
      .replace(',', '')
    agreeAmountCount = +agreeAmountCount + +obj.agreeAmount1 * obj.cnum
  })
}

// 协议金额变化-重新设置套餐收费金额（按照折扣平均分配）
const setAverageDiscountChgitmList = (that, value) => {
  let agreeAmountCount = 0
  that.msForm.bhkschchgitmList.forEach((obj, index) => {
    if (index == that.msForm.bhkschchgitmList.length - 1 && +obj.originalPrice !== 0) {
      obj.agreeAmount1 = new BigNumber(value || 0)
        .minus(agreeAmountCount)
        .div(obj.cnum)
        .toFormat(2)
        .replace(',', '')
      obj.agreeAmount = new BigNumber(obj.agreeAmount1)
        .times(obj.cnum)
        .toFormat(2)
        .replace(',', '')
      obj.discAmount = new BigNumber(new BigNumber(obj.originalPrice).minus(obj.agreeAmount1))
        .times(obj.cnum)
        .toFormat(2)
        .replace(',', '')
      return
    }
    if (index !== 0 && index == that.msForm.bhkschchgitmList.length - 1 && +obj.originalPrice === 0) {
      obj.agreeAmount1 = '0.00'
      obj.agreeAmount = '0.00'
      obj.discAmount = '0.00'
      // 按顺序找出原价不为0
      const idx = that.msForm.bhkschchgitmList.findIndex(e => +e.originalPrice !== 0)
      const newValue = new BigNumber(value || 0)
        .minus(agreeAmountCount)
        .div(that.msForm.bhkschchgitmList[idx].cnum)
        .toFormat(2)
        .replace(',', '')
      that.msForm.bhkschchgitmList[idx].agreeAmount1 = new BigNumber(that.msForm.bhkschchgitmList[idx].agreeAmount1).plus(newValue).toFormat(2)
      that.msForm.bhkschchgitmList[idx].agreeAmount = new BigNumber(that.msForm.bhkschchgitmList[idx].agreeAmount1)
        .times(that.msForm.bhkschchgitmList[idx].cnum)
        .toFormat(2)
        .replace(',', '')
      that.msForm.bhkschchgitmList[idx].discAmount = new BigNumber(new BigNumber(that.msForm.bhkschchgitmList[idx].originalPrice).minus(that.msForm.bhkschchgitmList[idx].agreeAmount1))
        .times(that.msForm.bhkschchgitmList[idx].cnum)
        .toFormat(2)
        .replace(',', '')
      return
    }
    obj.agreeAmount1 = new BigNumber(value || 0)
      .div(that.msForm.amoutReceivable)
      .times(obj.originalPrice)
      .toFormat(2)
      .replace(',', '')
    obj.agreeAmount = new BigNumber(obj.agreeAmount1)
      .times(obj.cnum)
      .toFormat(2)
      .replace(',', '')
    obj.discAmount = new BigNumber(new BigNumber(obj.originalPrice).minus(obj.agreeAmount1))
      .times(obj.cnum)
      .toFormat(2)
      .replace(',', '')
    agreeAmountCount = +agreeAmountCount + +obj.agreeAmount1 * obj.cnum
  })
}

// 职业、放射体检类型根据在岗状态+危害因素获取项目组合（去重）
const getHazardCombList = (that, workState, bhkschbadrsnList) => {
  // 获取危害因素和在岗状态
  const hazardBadList = handerHazards(workState, bhkschbadrsnList)
  that.$store.commit('ROUTER_LOADING', true)
  // 根据在岗状态+危害因素获取项目组合（新增）
  return Promise.all(
    hazardBadList.map(item => {
      return new Promise((resolve, reject) => {
        const params = {
          badrsnCodeList: item.badrsnList,
          wrksta: item.workState
        }
        that.$msSystem.postJson(
          that.api + '/npe/getbhkitmcombiByBadrsnCode-0',
          params,
          false,
          true,
          data => {
            if (data.type === '00') {
              that.$store.commit('ROUTER_LOADING', false)
              resolve(handlerHazardsApi(data.basicBhkitmcombiList || [], item))
            } else {
              that.$store.commit('ROUTER_LOADING', false)
              reject(data)
            }
          },
          that.error
        )
      })
    })
  )
}

// 获取项目组合
const getDeptList = (that, msForm) => {
  that.$store.commit('ROUTER_LOADING', true)
  return new Promise((resolve, reject) => {
    that.$msApiCache.currencyCacheValue(that, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList', data => {
      that.$store.commit('ROUTER_LOADING', false)
      data.forEach(item => {
        if (item.upBhkitmcombiCode) {
          item.disabled = false
        }
        // that.equBhkitmcombiList.forEach(obj => {
        //   if (item.rid == obj.bhkitmcombiId) {
        //     item.equGroup = obj.equGroup
        //     item.equLevel = obj.equLevel
        //   }
        // })
      })
      const arr = handleTree(data, msForm.sex, msForm.basicBhkitmcombiList || [])
      // 默认选中
      const defaultchecked = []
      // 禁用的项目组合
      const ifEnableList = []
      msForm.basicBhkitmcombiList.forEach(obj => {
        defaultchecked.push(obj.rid)
        if (!obj.ifEnable) {
          ifEnableList.push(obj)
        }
      })
      arr.defaultchecked = defaultchecked
      arr.ifEnableList = ifEnableList
      resolve(arr)
    }),
      that.error
  })
}

// 危害因素识别功能
const hazardsNamesRecognize = that => {
  that.$store.commit('ROUTER_LOADING', true)
  that.$msSystem.get(that.api + '/npe/recognitionBadrsnList-1', { name: that.hazardsNames }, true, true, hazardsNamesRecognizeSuccess, that.error, that)
}

// 在岗状态+危害因素修改 是否更新项目组合
const updataBasicCombInfo = that => {
  that.$msSystem
    .windowTop()
    .vm.$msgbox({
      customClass: 'ms-message-box',
      iconClass: 'iconfont icon_td-Reconfirm-F',
      confirmButtonClass: 'ms-button ms-button-primary-28',
      cancelButtonClass: 'ms-button ms-button-secondary-28',
      title: '信息提示',
      message: '是否重新生成项目组合？',
      confirmButtonText: '确认',
      showCancelButton: true,
      cancelButtonText: '取消',
      closeOnClickModal: false,
      type: 'warning'
    })
    .then(() => {
      // 更新项目组合
      getBadrsnCodeList(that)
    })
    .catch(() => {})
}

// 判断危害因素是否发生变化
const ifChangeHazards = (that, oldArr, newArr) => {
  const arr1 = oldArr.map(e => ({ hazards: e.hazards }))
  const arr2 = newArr.map(e => ({ hazards: e.hazards }))
  const sortOldArr = arr1.sort(CommonJS.dichotomySort('hazards'))
  const sortNewArr = arr2.sort(CommonJS.dichotomySort('hazards'))
  return that.$msSm.md5(JSON.stringify(sortOldArr)) === that.$msSm.md5(JSON.stringify(sortNewArr))
}

// 处理危害因素编码赋值
const handlerExpoHazards = (that, arr) => {
  that.msForm.bhkschbadrsnList = []
  if (!arr.length) return
  arr.forEach(e => {
    that.msForm.bhkschbadrsnList.push({
      badrsnCode: e.badrsnCode || e.hazards,
      upBadrsnCode: e.upBadrsnCode,
      rid: e.rid,
      hazards: e.badrsnCode || e.hazards
    })
  })
}

// 职业、放射危害因素类别赋值
const expoHazardInfo = (that, badrsnList) => {
  // 职业
  const expoHazards = badrsnList
    .filter(item => item.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
    .map(item => item.badrsnName)
    .join('、')
  // 放射
  const expoRaHazards = badrsnList
    .filter(item => item.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
    .map(item => item.badrsnName)
    .join('、')
  // 设置职业、放射危害因素文本
  that.$set(that.msForm, 'expoHazards', expoHazards)
  that.$set(that.msForm, 'expoRaHazards', expoRaHazards)
}

// 清除对应的体检类型信息
const eventClearRelatedTypeInfo = (that, flag) => {
  // 基本信息
  setClearRelatedPeTypeInfo(that, flag)
  // 清除对应的体检类型的项目组合
  removePeTypeList(that)
}

// 获取体检类型的选择
// 职业、放射、从业、招工、公卫、福利优先级最低
const getSelectTypeList = that => {
  // 获取排序好的体检类型
  const peTypeArray = [CodeEnum.PE_PROFESSIONAL, CodeEnum.PE_RADIATION, CodeEnum.PE_EMPLOYED, CodeEnum.PE_HIRE, CodeEnum.PE_PUBLIC, CodeEnum.PE_WELFARE]
  // 获取选择的体检类型
  const newPeTypeList = peTypeArray.filter(parameter => {
    return that.peTypes.indexOf(parameter.key) !== -1
  })
  return newPeTypeList
}

// 体检类型显示
const peTypeFormatter = peTypes => {
  const arr = []
  for (let i = 0, len = peTypes?.length || 0; i < len; i++) {
    const res = peTypeKesList.find(e => e.key == peTypes[i])
    if (res) {
      arr.push(res.value)
    }
  }
  return arr.join('、')
}

// 模板label显示+循环
const changeTemplateLabel = that => {
  // 报告模板过滤
  const arr = []
  const exceptArr = [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key]
  const flag = exceptArr.every(value => that.msForm.bhkschPeTypeList.includes(value))
  that.msForm.bhkschPeTypeList.map(e => {
    if (!flag || (flag && e !== CodeEnum.PE_PROFESSIONAL.key && e !== CodeEnum.PE_RADIATION.key)) {
      const res = that.peTypeList.find(e1 => e1.key == e)
      const printRes = that.templateLabel.find(e1 => e1.businessType === e)
      arr.push({
        label: res?.value.slice(0, 2),
        parameterPrintId: printRes?.parameterPrintId || '',
        businessType: e,
        modelList: that.modeList.filter(e1 => e1.peType === e && !e1.ifRecheck)
      })
    } else {
      const idx = arr.findIndex(e => e.label === '职业+放射')
      const printRes = that.templateLabel.find(e1 => e1.businessType == 44 || e1.businessType === CodeEnum.PE_PROFESSIONAL.key || e1.businessType === CodeEnum.PE_RADIATION.key)
      if (idx !== -1) return
      arr.push({
        label: '职业+放射',
        parameterPrintId: printRes?.parameterPrintId || '',
        businessType: 44,
        modelList: that.modeList.filter(e1 => !e1.ifRecheck && (e1.peType === exceptArr[0] || e1.peType === exceptArr[1] || e1.reportType === 44))
      })
    }
  })
  that.templateLabel = [...arr]
}

// 项目组合对应体检类型的选择校验
const BhkitmcombiValidate = that => {
  const temp = []
  let flag = false
  for (let i = 0, len = that.msForm.basicBhkitmcombiList.length; i < len; i++) {
    if (that.msForm.basicBhkitmcombiList[i].peTypes && !that.msForm.basicBhkitmcombiList[i].peTypes.length) {
      flag = true
      that.$msSystem.message(`${that.msForm.basicBhkitmcombiList[i].bhkitmcombiName}缺少体检类型`, 'error')
      continue
    }
    if (that.msForm.basicBhkitmcombiList[i].peTypes && that.msForm.basicBhkitmcombiList[i].peTypes.length) {
      that.msForm.basicBhkitmcombiList[i].peTypes.map(item => {
        const index = temp.findIndex(e => e === item)
        if (index === -1) {
          temp.push(item)
        }
      })
    }
  }
  const newTemp = []
  that.msForm.bhkschPeTypeList.map(item => {
    if (temp.indexOf(item) === -1) {
      newTemp.push(item)
    }
  })
  // 根据体检类型，xx体检请至少选择1个项目组合
  if (newTemp.length) {
    flag = true
    newTemp.map(e => {
      const res = peTypeKesList.find(e1 => e1.key == e)
      that.$msSystem.message(`${res?.value}请至少选择1个项目组合`, 'error')
    })
  }
  return flag
}

// 校验职业、放射危害因素必填
const verifyHazards = that => {
  let flag = true
  const exceptArr = [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key]
  flag = exceptArr.every(value => that.msForm.bhkschPeTypeList.includes(value))
  if (!flag) {
    flag = true
  } else {
    const arr1 = that.msForm.bhkschbadrsnList.filter(e => e.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
    const arr2 = that.msForm.bhkschbadrsnList.filter(e => e.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
    if (!arr1.length) {
      that.$msSystem.message(`未选择放射危害因素`, 'error')
      flag = false
    }
    if (!arr2.length) {
      that.$msSystem.message(`未选择职业危害因素`, 'error')
      flag = false
    }
  }
  return flag
}

export default { checkTime, initBtn, controlBtn, clearData, isModify, filterWrkstaindex, delet, eventExit, getBreakfastList, getLabelparameterByType, getBhkschDitchList, getBhkschtypeList, tabActiveChange, getBadrsnCodeList, portfolioSame, getReportTemplateList, setDiscountChgitmList, setAverageDiscountChgitmList, getHazardCombList, getDeptList, hazardsNamesRecognize, updataBasicCombInfo, ifChangeHazards, handlerExpoHazards, expoHazardInfo, eventClearRelatedTypeInfo, getSelectTypeList, peTypeFormatter, changeTemplateLabel, BhkitmcombiValidate, verifyHazards, getQuestionnaireList }

// 获取早餐列表
const breakfastListSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    that.$refs[that.selectBusinessRef].setDataList(data.breakfastList)
    const obj = that.$refs[that.selectBusinessRef].getData()
    that.msForm.breakfast = obj?.breakfast || null
    if (!obj && that.breakfastrid) {
      // 早餐停用删除之前套餐带出来的收费项目
      that.$refs[that.selectBusinessRef] && that.$refs[that.selectBusinessRef].setEchoDataKey()
      const ind = that.msForm.bhkschchgitmList.findIndex(item => {
        return item.fkByChgitmId?.rid == that.breakfastrid || item.rid == that.breakfastrid
      })
      if (ind >= 0) {
        that.msForm.bhkschchgitmList.splice(ind, 1)
      }
    }
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

const handlerBhkitmcombiList = list => {
  const newList = []
  if (!list.length) return newList
  list.forEach(item => {
    newList.push({
      rid: item.rid,
      pyxName: item.pyxName,
      num: item.num,
      bhkitmcombiName: item.bhkitmcombiName,
      bhkitmcombiCode: item.bhkitmcombiCode,
      upBhkitmcombiCode: item.upBhkitmcombiCode,
      sex: item.sex || '',
      ifEnable: item.ifEnable,
      ifMust: item.ifMust,
      ifImportant: item.ifImportant,
      ifStd: item.ifStd
    })
  })
  return list
}

// 获取的项目组合数据处理
const handleTree = (arr, sex, basicBhkitmcombiList) => {
  let array = []
  if (sex == '') {
    array = [...arr]
  } else {
    array = arr.filter(e => !e.sex || e.sex == sex)
  }
  basicBhkitmcombiList.map(e => {
    // 设置套餐中的项目组合禁选
    const res = array.find(obj => obj.rid === e.rid)
    if (res && e.ifMust) {
      // res.disabled = true
      res.ifMust = true
    }
    if (res) {
      res.ifImportant = (res && e.ifImportant) || false
    }
  })
  return array
    .filter(e => e.upBhkitmcombiCode == e.bhkitmcombiCode || !e.upBhkitmcombiCode)
    .map(e => {
      const list = array.filter(e => e.upBhkitmcombiCode !== e.bhkitmcombiCode).filter(item => e.bhkitmcombiCode == item.upBhkitmcombiCode)
      e.children = list
      return e
    })
    .filter(obj => {
      return obj.children.length > 0
    })
}

// 获取危害因素文本识别结果
const hazardsNamesRecognizeSuccess = (data, that) => {
  that.$store.commit('ROUTER_LOADING', false)
  if (data.type === '00') {
    const arr = data.badrsnList.map(obj => obj.badrsnCode)
    const arrNames = data.badrsnList.map(obj => obj.badrsnName)
    // 匹配结束后的危害因素对比
    matchStrHazards(that, arrNames)
    that.$refs.hazardindex && that.$refs.hazardindex.setEchoCheckDataCodeList(arr)
    that.eventConfirm()
  } else {
    that.$msSystem.message(`${data.mess}`, 'error')
  }
}

// 找出危害因素文本和匹配的危害因素
const matchStrHazards = (that, arrNames) => {
  if (!arrNames.length) return
  const arr = that.hazardsNames.split(/[;；]+/)
  const tempArr = [],
    exceptArr = []
  arr.map(e => {
    if (arrNames.includes(e)) {
      tempArr.push(e)
    } else {
      exceptArr.push(e)
    }
  })
  that.hazardsNames = exceptArr.length ? tempArr.join('；') + '\n未匹配：' + exceptArr.join('；').replace(/[\n\r]+/g, '') : tempArr.join('；')
}

// 清除对应的体检类型的信息
const setClearRelatedPeTypeInfo = (that, flag) => {
  // 是否显示在岗状态,危害因素类别
  if (that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) == -1 && that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) == -1) {
    that.msForm.workState = ''
    that.msForm.expoHazards = ''
    that.msForm.expoRaHazards = ''
    that.msForm.bhkschbadrsnList = []
    that.basicBhkitmcombiList = []
  }
  // 是否显示接触放射危害因素
  if (that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) == -1 && that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) != -1) {
    that.msForm.expoHazards = ''
    that.msForm.bhkschbadrsnList = that.msForm.bhkschbadrsnList.filter(e => e.upBadrsnCode == CodeEnum.HAZARD_RADIATION.key)
  }
  // 是否显示接触放射危害因素
  if (that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) != -1 && that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) == -1) {
    that.msForm.expoRaHazards = ''
    that.msForm.bhkschbadrsnList = that.msForm.bhkschbadrsnList.filter(e => e.upBadrsnCode != CodeEnum.HAZARD_RADIATION.key)
  }
  // 是否显示健康证是否免费,发证类别
  if (that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_EMPLOYED.key) == -1) {
    that.msForm.certType = ''
    that.msForm.ifHealthFree = false
  }
  // 是否显示公卫码表
  if (that.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_PUBLIC.key) == -1) {
    that.msForm.gwType = ''
  }
  // 清除校验
  that.$nextTick(() => {
    that.$refs.msForm && that.$refs.msForm.clearValidate()
  })
  // 根据危害因素获取项目组合
  if (!flag || that.isFirst) return
  // getBadrsnCodeList(that)
}

// 过滤对应的体检类型的项目组合
const removePeTypeList = that => {
  if (!that.msForm.basicBhkitmcombiList || (that.msForm.basicBhkitmcombiList && !that.msForm.basicBhkitmcombiList.length)) return
  that.msForm.basicBhkitmcombiList = removeCombPeTypeList(that.msForm.basicBhkitmcombiList, that.msForm.bhkschPeTypeList)
  that.afterList = removeCombPeTypeList(that.afterList, that.msForm.bhkschPeTypeList)
  that.setBhkschchgitmList(that.msForm.basicBhkitmcombiList, that.breakfastfees)
}

// 过滤项目组合
const removeCombPeTypeList = (arr, peTypes) => {
  const newArr = []
  for (let i = 0, len = arr.length; i < len; i++) {
    const peTypeList = []
    arr[i].peTypes.map(e => {
      if (peTypes && peTypes.indexOf(e) !== -1) {
        peTypeList.push(e)
      }
    })
    arr[i].peTypes = peTypeList
    if (peTypeList.length) {
      newArr.push(arr[i])
    }
  }
  return newArr
}

// 处理危害因素
const handerHazards = (workState, bhkschbadrsnList) => {
  if (!bhkschbadrsnList.length) return []
  const hazards = []
  const radiationList = bhkschbadrsnList.filter(e => e.upBadrsnCode === CodeEnum.HAZARD_RADIATION.key)
  const professionList = bhkschbadrsnList.filter(e => e.upBadrsnCode !== CodeEnum.HAZARD_RADIATION.key)
  if (radiationList.length) {
    hazards.push({
      workState: workState,
      peType: CodeEnum.PE_RADIATION.key,
      badrsnList: radiationList.map(e => e.badrsnCode)
    })
  }
  if (professionList.length) {
    hazards.push({
      workState: workState,
      peType: CodeEnum.PE_PROFESSIONAL.key,
      badrsnList: professionList.map(e => e.badrsnCode)
    })
  }
  return hazards
}

// 接口获取的危害因素处理
const handlerHazardsApi = (basicBhkitmcombiList, item) => {
  if (!basicBhkitmcombiList.length) return
  basicBhkitmcombiList.map(e => {
    e.peTypes = Array.of(item.peType)
  })
  return basicBhkitmcombiList
}

const unique = arr => {
  const temp = []
  for (let i = 0, len = arr.length; i < len; i++) {
    // 根据项目组合编码bhkitmcombiCode去重
    const index = temp.findIndex(item => item.bhkitmcombiCode === arr[i].bhkitmcombiCode)
    if (index === -1) {
      temp.push(arr[i])
      continue
    } else {
      // 项目组合去重，岗位信息合并(岗位信息要去重)
      temp[index].peTypes = [...new Set([...arr[i].peTypes, ...temp[index].peTypes])]
      // 其他状态合并（必检、重点）
      temp[index].ifMust = arr[i].ifMust ? arr[i].ifMust : temp[index].ifMust
      temp[index].ifImportant = arr[i].ifImportant ? arr[i].ifImportant : temp[index].ifImportant
    }
  }
  return temp
}

const judege = (idx, dateAr) => {
  for (const k in dateAr) {
    if (idx !== k) {
      if (dateAr[k].s < dateAr[idx].s && dateAr[k].e > dateAr[idx].s) {
        return false
      }
      if (dateAr[k].s < dateAr[idx].e && dateAr[k].e > dateAr[idx].e) {
        return false
      }
    }
  }
  return true
}
const timePeriod = dateAr => {
  for (const k in dateAr) {
    if (!judege(k, dateAr)) {
      return false
    }
  }
  return true
}
