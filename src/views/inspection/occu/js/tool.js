// 修改组件宽度style样式
import { CodeEnum } from '@/assets/js/enum'
import Tools from '@/assets/js/tools'

// 判断修改后的数据和修改前的数据是否一致
const compareParameterModify = that => {
  // 原先的
  const obj1 = {
    advice: (that.cacheMsForm && that.cacheMsForm.advice) || null,
    bhkId: (that.cacheMsForm && that.cacheMsForm.bhkId) || null,
    chkcsion: (that.cacheMsForm && that.cacheMsForm.chkcsion) || null,
    comTag: (that.cacheMsForm && that.cacheMsForm.comTag) || null,
    dgnId: (that.cacheMsForm && that.cacheMsForm.dgnId) || null,
    empId: (that.cacheMsForm && that.cacheMsForm.empId) || null,
    exveRmk: (that.cacheMsForm && that.cacheMsForm.exveRmk) || null,
    ifReview: that.cacheMsForm && that.cacheMsForm.ifReview,
    ifRhk: that.cacheMsForm && that.cacheMsForm.ifRhk,
    peType: that.cacheMsForm && that.cacheMsForm.peType,
    ifEdit: that.cacheMsForm && that.cacheMsForm.ifEdit,
    dgnadvList: dealDgnadvList((that.cacheMsForm && that.cacheMsForm.dgnadvList) || []),
    flwcntConcDetailList: (that.cacheMsForm && that.cacheMsForm.flwcntConcDetailList) || [],
    personHazardCodes: (that.cacheMsForm && that.cacheMsForm.personHazardCodes) || [],
    sickBhkcombiCodeList: (that.cacheMsForm && that.cacheMsForm.sickBhkcombiCodeList) || [],
    sicknesList: (that.cacheMsForm && that.cacheMsForm.sicknesList) || [],
    dgndoctorList: dealDgndoctorList((that.cacheMsForm && that.cacheMsForm.dgndoctorList) || [], that)
  }
  // 修改后的
  const obj2 = {
    advice: that.inspectionOccuForm.advice || null,
    bhkId: that.inspectionOccuForm.bhkId || null,
    chkcsion: that.inspectionOccuForm.chkcsion || null,
    comTag: that.inspectionOccuForm.comTag || null,
    dgnId: that.inspectionOccuForm.dgnId || null,
    empId: that.inspectionOccuForm.empId || null,
    exveRmk: that.inspectionOccuForm.exveRmk || null,
    ifReview: that.inspectionOccuForm.ifReview,
    ifRhk: that.inspectionOccuForm.ifRhk,
    peType: that.inspectionOccuForm.peType,
    ifEdit: that.inspectionOccuForm.ifEdit,
    dgnadvList: dealDgnadvList(that.inspectionOccuForm.dgnadvList || []),
    flwcntConcDetailList: that.inspectionOccuForm.flwcntConcDetailList || [],
    personHazardCodes: that.inspectionOccuForm.personHazardCodes || [],
    sickBhkcombiCodeList: that.inspectionOccuForm.sickBhkcombiCodeList || [],
    sicknesList: that.inspectionOccuForm.sicknesList || [],
    dgndoctorList: dealDgndoctorList(that.inspectionOccuForm.dgndoctorList || [], that)
  }
  return that.$msSm.md5(JSON.stringify(obj2)) !== that.$msSm.md5(JSON.stringify(obj1))
}
// 初始化历史缓存数据
const initCacheMsForm = that => {
  that.cacheMsForm = {
    advice: '',
    dgnId: '',
    bhkId: '',
    empId: '',
    peType: null,
    // 是否复检登记
    ifRhk: false,
    chkcsion: '',
    // 是否需要复核
    ifReview: true,
    // 完成标记
    comTag: '',
    // 是否可编辑 完成标记为1 4 可以编辑
    ifEdit: false,
    // 审核退回意见
    exveRmk: '',
    // 人员涉及危害因素
    personHazardCodes: [],
    // 科室结论-集合
    flwcntConcDetailList: [],
    // 疾病集合
    sicknesList: [],
    // 在岗状态集合
    dgnadvList: []
  }
}

const changeStyle = that => {
  that.$nextTick(() => {
    const selectComplexChangeStyleList = document.getElementsByClassName('select-complex-change-style')
    for (let i = 0, length = selectComplexChangeStyleList.length; i < length; i++) {
      selectComplexChangeStyleList[i].style.cssText = 'width: 100% !important;'
      if (selectComplexChangeStyleList[i].getElementsByClassName('ms-complex')[0]) {
        selectComplexChangeStyleList[i].getElementsByClassName('ms-complex')[0].style.cssText = 'width: 100% !important;'
        selectComplexChangeStyleList[i].getElementsByClassName('.ms-complex-table')[0].style.cssText = 'width: 100% !important;'
      }
      if (selectComplexChangeStyleList[i].getElementsByClassName('ms-complex-table')[0]) {
        selectComplexChangeStyleList[i].getElementsByClassName('ms-complex-table')[0].style.cssText = 'width: 100% !important;'
      }
      selectComplexChangeStyleList[i].getElementsByClassName('el-popover__reference-wrapper')[0].getElementsByClassName('el-input')[0].style.cssText = 'width: 100% !important;'
    }
  })
}
// 清除多选下拉
const clearMultipSelect = that => {
  that.$nextTick(() => {
    const selectComplexChangeStyleList = document.getElementsByClassName('multiple-select')
    for (let i = 0, length = selectComplexChangeStyleList.length; i < length; i++) {
      selectComplexChangeStyleList[i].click()
    }
  })
}

// 获取项目组合列表
const bhkitmAndChgitmList = (that, callback) => {
  that.$msApiCache.currencyCacheValue(that, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList', data => callback(data))
}

const getMhkadvTipStyle = (that, mhkAdvType, callback) => {
  const data = {}
  if (CodeEnum.BASIC_CONCLUSION_WJYC.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_WJYC.value
    data.mhkadvTypeStyle = 'border: 0.5px solid rgba(125, 198, 250, 1);background: rgba(223, 244, 253, 1);color: rgba(36, 100, 204, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_FC.key === mhkAdvType || CodeEnum.BASIC_CONCLUSION_FSFC.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_FC.value
    data.mhkadvTypeStyle = 'background: rgba(248, 238, 254, 1);border: 0.5px solid rgba(205, 164, 244, 1);color: rgba(107, 64, 177, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_JJZ.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_JJZ.value
    data.mhkadvTypeStyle = 'background: rgba(255, 245, 235, 1);border: 0.5px solid rgba(255, 141, 26, 1);color:  rgba(255, 128, 0, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_ZYB.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_ZYB.value
    data.mhkadvTypeStyle = 'background: rgba(255, 234, 237, 1);border: 0.5px solid rgba(255, 199, 207, 1);;color:rgba(244, 29, 57, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_OTHER.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_OTHER.value
    data.mhkadvTypeStyle = 'background: rgba(245, 255, 235, 1);border: 0.5px solid rgba(154, 209, 117, 1);color:rgba(53, 149, 29, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_KCS.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_KCS.value
    data.mhkadvTypeStyle = 'border: 0.5px solid rgba(125, 198, 250, 1);background: rgba(223, 244, 253, 1);color: rgba(36, 100, 204, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_XZCS.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_XZCS.value
    data.mhkadvTypeStyle = 'background: rgba(245, 255, 235, 1);border: 0.5px solid rgba(154, 209, 117, 1);color:rgba(53, 149, 29, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_BYCS.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_BYCS.value
    data.mhkadvTypeStyle = 'background: rgba(255, 234, 237, 1);border: 0.5px solid rgba(255, 199, 207, 1);color:rgba(244, 29, 57, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_ZSTL.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_ZSTL.value
    data.mhkadvTypeStyle = 'background: rgba(255, 245, 235, 1);border: 0.5px solid rgba(255, 141, 26, 1);color:  rgba(255, 128, 0, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_KYLG.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_KYLG.value
    data.mhkadvTypeStyle = 'border: 0.5px solid rgba(125, 198, 250, 1);background: rgba(223, 244, 253, 1);color: rgba(36, 100, 204, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_ZYLJG.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_ZYLJG.value
    data.mhkadvTypeStyle = 'background: rgba(248, 238, 254, 1);border: 0.5px solid rgba(205, 164, 244, 1);color: rgba(107, 64, 177, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_N0NOEVA.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_N0NOEVA.value
    data.mhkadvTypeStyle = 'background: rgba(255, 234, 237, 1);border: 0.5px solid rgba(255, 199, 207, 1);color:rgba(244, 29, 57, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_FSNOEVA.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_FSNOEVA.value
    data.mhkadvTypeStyle = 'background: rgba(255, 234, 237, 1);border: 0.5px solid rgba(255, 199, 207, 1);color:rgba(244, 29, 57, 1);'
  }
  callback(data)
}

// 获取职业、放射处理建议
const getDgnrecpraList = that => {
  that.$msSystem.get(
    that.api + '/npe/findParameterDgnrecpraList-1',
    {
      peTypeStr: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key, CodeEnum.PE_PUBLIC.key, CodeEnum.PE_WELFARE.key].join(',') // 职业、放射、公卫、福利
    },
    true,
    true,
    res => {
      if (res.type !== '00') {
        return that.$msSystem.message(res.mess, 'error')
      }
      // 过滤职业、放射、通用模板
      const list = res.parameterDgnrecpraList.filter(item => item.mhktpe == CodeEnum.PE_PROFESSIONAL.key || item.mhktpe == CodeEnum.PE_RADIATION.key || item.mhktpe == CodeEnum.MAININSPECTION_TYPE_CURRENCY.key)
      that.proposalList = list
      // 过滤公卫主检结论建议模板和通用模板
      const list2 = res.parameterDgnrecpraList.filter(item => item.mhktpe == CodeEnum.PE_PUBLIC.key || item.mhktpe == CodeEnum.MAININSPECTION_TYPE_CURRENCY.key)
      that.proposalHealthList = list2
      // 过滤职业、放射、通用模板
      const list3 = res.parameterDgnrecpraList.filter(item => item.mhktpe == CodeEnum.PE_PROFESSIONAL.key || item.mhktpe == CodeEnum.PE_RADIATION.key || item.mhktpe == CodeEnum.MAININSPECTION_TYPE_CURRENCY.key)
      that.proposalList = list3
      // 过滤福利主检结论建议模板和通用模板
      const arr = res.parameterDgnrecpraList.filter(item => item.mhktpe === CodeEnum.PE_WELFARE.key || item.mhktpe === CodeEnum.MAININSPECTION_TYPE_CURRENCY.key)
      that.commonWords = arr
    }
  )
}

// 主检提交
const saveInspection = (that, data) => {
  that.$store.commit('ROUTER_LOADING', true)
  data.ifFirstReview = that.ifFirstReview
  return new Promise((resolve, reject) => {
    that.$msSystem.postJson(
      that.api + '/npe/addOrModifyDgn-1',
      data,
      true,
      true,
      data => {
        that.$store.commit('ROUTER_LOADING', false)
        if (data.type === '00') {
          resolve(data)
        } else {
          reject(data)
        }
      },
      that.error
    )
  })
}

// 主检pdf文件提交 (isSpecial ---- 是否是主检组件，isReview---是否是主检审核)
const uploadPdfFile = async (that, uploadUrl, isSpecial, isReview) => {
  // 获取提交数据
  const params = {}
  params.fileUrl = uploadUrl
  params.bhkId = that.exportPdfList[that.batchSubmitDialog.pdfSuccessSize].bhkId
  params.workInfoId = that.exportPdfList[that.batchSubmitDialog.pdfSuccessSize].workInfoId
  params.printId = that.exportPdfList[that.batchSubmitDialog.pdfSuccessSize].printId
  try {
    // pdf上传-保存成功
    const res = await Tools.uploadFastreportPdf(that, params)
    that.batchSubmitDialog.pdfSuccessSize++
    that.workStateIndex++
    // 单个提交
    if (!that.ifBatch && that.workStateCount === that.workStateIndex) {
      if (!isReview) {
        that.$msSystem.message(res.mess, 'success')
      }

      that.$nextTick(() => {
        that.editingMark = false
        // 提交完成-查询
        if (isSpecial) {
          if (isReview) {
            that.pass()
          } else {
            that.$emit('changeEditingMark', false)
            that.query()
          }
        } else {
          that.$refs['deptSearchIndex'].getListByTab()
        }
      })
    }
    // 批量提交
    if (that.ifBatch && that.workStateCount === that.workStateIndex) {
      that.batchSubmitDialog.finishSize++
      that.batchSubmitDialog.successSize++
      if (that.batchSubmitDialog.finishSize < that.batchSubmitDialog.dataSize) {
        that.saveBatchAction()
      }
    }
  } catch (err) {
    // 生成pdf失败
    that.$msSystem.message(err.mess, 'error')
    that.workStateIndex++
    // 批量提交
    if (that.ifBatch && that.workStateCount === that.workStateIndex) {
      that.batchSubmitDialog.finishSize++
      if (that.batchSubmitDialog.finishSize < that.batchSubmitDialog.dataSize) {
        that.saveBatchAction()
      }
    }
  }
}

// dgnadvList 数据处理
const dealDgnadvList = dgnadvList => {
  const dgnadvs = []
  dgnadvList.forEach(item => {
    const dgnAdv = {}
    dgnAdv.rid = item.rid
    dgnAdv.workState = item.workState
    dgnAdv.mhkadv = item.mhkadv
    dgnAdv.dgnadv = item.dgnadv
    dgnAdv.ifFocus = item.ifFocus || false
    const dgnmhkadvList = []
    const dgnmhkadvArr = item.dgnmhkadvList
    if (dgnmhkadvArr) {
      dgnmhkadvArr.forEach(mhkadv => {
        if (mhkadv.dgnadvCode) {
          const item = {}
          item.rid = mhkadv.rid
          item.mhkadvType = mhkadv.mhkadvType
          item.dgnadvCode = mhkadv.dgnadvInfo ? mhkadv.dgnadvInfo.dgnadvCode : mhkadv.dgnadvCode || ''
          item.rhkDate = mhkadv.rhkDate || ''
          item.rhkNum = mhkadv.rhkNum || ''
          item.rhkIntDay = mhkadv.rhkIntDay || ''
          // 危害因素
          item.dgnbadrsnList = []
          if (mhkadv.hazardCodes && mhkadv.hazardCodes.length > 0) {
            mhkadv.hazardCodes.forEach(code => {
              item.dgnbadrsnList.push({
                hazards: code
              })
            })
            item.dgnbadrsnList = item.dgnbadrsnList.sort(Tools.dichotomySort('hazards'))
          }
          // 异常项目组合
          item.dgnerritmcombiList = []
          if (mhkadv.abnormalItem && mhkadv.abnormalItem.length > 0) {
            mhkadv.abnormalItem.forEach(code => {
              item.dgnerritmcombiList.push({
                bhkitmcombiCode: code
              })
            })
            item.dgnerritmcombiList = item.dgnerritmcombiList.sort(Tools.dichotomySort('bhkitmcombiCode'))
          }
          // 复检项目组合
          item.rhkitmcombiList = []
          if (mhkadv.rhkItems && mhkadv.rhkItems.length > 0) {
            mhkadv.rhkItems.forEach(code => {
              item.rhkitmcombiList.push({
                bhkitmcombiCode: code
              })
            })
            item.rhkitmcombiList = item.rhkitmcombiList.sort(Tools.dichotomySort('bhkitmcombiCode'))
          }
          // 禁忌证集合
          item.contraindicationList = []
          if (mhkadv.tabooSymptoms) {
            mhkadv.tabooSymptoms.forEach(arr => {
              item.contraindicationList.push({
                contraindication: arr
              })
            })
            item.contraindicationList = item.contraindicationList.sort(Tools.dichotomySort('contraindication'))
          }
          // 疑似职业病集合
          item.aimpathermaList = []
          if (mhkadv.occDiseases) {
            mhkadv.occDiseases.forEach(arr => {
              item.aimpathermaList.push({
                aimpatherma: arr
              })
            })
            item.aimpathermaList = item.aimpathermaList.sort(Tools.dichotomySort('aimpatherma'))
          }
          // 其他疾病集合
          item.othdisabnList = []
          if (mhkadv.sicknessNames) {
            // mhkadv.sicknesArr.forEach(sick => {
            item.othdisabnList.push({
              hstName: mhkadv.sicknessNames
            })
            // })
            item.othdisabnList = item.othdisabnList.sort(Tools.dichotomySort('hst'))
          } else if (mhkadv.hstNames) {
            item.othdisabnList.push({
              hstName: mhkadv.hstNames
            })
            item.othdisabnList = item.othdisabnList.sort(Tools.dichotomySort('hst'))
          }
          // 限制模板集合-放射
          item.tempselecList = []
          if (mhkadv.contemArr && mhkadv.contemArr.length > 0) {
            mhkadv.contemArr.forEach(contem => {
              item.tempselecList.push({ fkByContemId: { rid: contem } })
            })
          }
          dgnmhkadvList.push(item)
        }
      })
      dgnAdv.dgnmhkadvList = dgnmhkadvList
      dgnadvs.push(dgnAdv)
    } else {
      const obj = {
        workState: item.workState,
        mhkadv: '',
        dgnadv: '',
        ifFocus: false,
        rid: undefined,
        dgnmhkadvList: []
      }
      dgnadvs.push(obj)
    }
  })
  return dgnadvs
}

// 主检医生数据处理
const dealDgndoctorList = (dgndoctorList, that) => {
  const doctiorList = []
  if (!dgndoctorList.length) return doctiorList
  // 联合主检医生
  if (that.dgndoctorList && that.dgndoctorList.length) {
    that.dgndoctorList.forEach(doc => {
      doctiorList.push({
        examDoctorUid: doc.examDoctorUid,
        examDoctor: doc.examDoctor
      })
    })
  }
}

// 弹框确认
const comfirmChangeDeptResults = (that, message, callback, errCallback) => {
  that.$msSystem
    .windowTop()
    .vm.$confirm(`${message}`, '信息提示', {
      customClass: 'ms-message-box',
      iconClass: 'iconfont icon_td-Reconfirm-F',
      confirmButtonClass: 'ms-button ms-button-primary-28',
      cancelButtonClass: 'ms-button ms-button-secondary-28',
      confirmButtonText: '确认',
      showCancelButton: true,
      cancelButtonText: '取消',
      closeOnClickModal: false,
      type: 'warning'
    })
    .then(() => {
      callback()
    })
    .catch(() => {
      errCallback()
    })
}

export default { compareParameterModify, initCacheMsForm, changeStyle, clearMultipSelect, bhkitmAndChgitmList, getMhkadvTipStyle, getDgnrecpraList, saveInspection, uploadPdfFile, comfirmChangeDeptResults }
