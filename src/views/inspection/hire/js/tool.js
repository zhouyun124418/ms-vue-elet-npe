// 修改组件宽度style样式
import { CodeEnum } from '@/assets/js/enum'
import Tools from '@/assets/js/tools.js'
import BigNumber from 'bignumber.js'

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
    data.mhkadvTypeStyle = 'background: rgba(255, 234, 237, 1);border: 0.5px solid rgba(255, 199, 207, 1);;color:rgba(244, 29, 57, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_ZSTL.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_ZSTL.value
    data.mhkadvTypeStyle = 'background: rgba(255, 245, 235, 1);border: 0.5px solid rgba(255, 141, 26, 1);color:  rgba(255, 128, 0, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_KYLG.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_KYLG.value
    data.mhkadvTypeStyle = 'border: 0.5px solid rgba(125, 198, 250, 1);background: rgba(223, 244, 253, 1);color: rgba(36, 100, 204, 1);'
  } else if (CodeEnum.BASIC_CONCLUSION_ZYLJG.key === mhkAdvType) {
    data.mhkadvTypeName = CodeEnum.BASIC_CONCLUSION_ZYLJG.value
    data.mhkadvTypeStyle = 'background: rgba(248, 238, 254, 1);border: 0.5px solid rgba(205, 164, 244, 1);color: rgba(107, 64, 177, 1);'
  }
  callback(data)
}

// 主检pdf文件提交
const uploadPdfFile = async (that, uploadUrl) => {
  // 获取提交数据
  const params = {}
  params.fileUrl = uploadUrl
  if (that.ifBatch) {
    params.bhkId = that.checkedArr[that.progressIndex].rid
    params.workInfoId = that.exportPdfList[that.progressSuccessNum].workInfoId
    params.printId = that.exportPdfList[that.progressSuccessNum].printId
  } else {
    params.bhkId = that.selectRow.rid
    params.workInfoId = that.exportPdfList[0]?.workInfoId
    params.printId = that.exportPdfList[0]?.printId
  }
  try {
    // pdf上传-保存成功
    const res = await Tools.uploadFastreportPdf(that, params)
    // 单个提交
    if (!that.ifBatch) {
      that.$msSystem.message(res.mess, 'success')
      that.cacheOldFormData()
      // 提交完成走查询
      that.$refs['deptSearchIndex'].setSearch()
    }
    // 批量提交
    if (that.ifBatch) {
      that.progressSuccessNum += 1
      // 获取进度条
      getProgress(that)
      if (that.progressIndex < that.checkDataSize) return that.request()
    }
  } catch (err) {
    // 生成pdf失败
    that.$msSystem.message(err.mess, 'error')
    // 批量提交
    if (that.ifBatch) {
      // 获取进度条
      getProgress(that)
      if (that.progressIndex < that.checkDataSize) return that.request()
    }
  }
}

// 获取进度条
const getProgress = that => {
  that.progressIndex += 1
  if (that.progressIndex === that.checkDataSize) {
    that.progressType = 1
  }
  that.percentage = Number(
    new BigNumber(that.progressIndex)
      .div(that.checkDataSize)
      .times(100)
      .toFixed()
  )
}

// 被锁定的 所有的按钮不能点击
const actionButtonDisabled = (that, comTag, dgnLock) => {
  if (dgnLock !== undefined && dgnLock !== null && dgnLock) {
    that.isEdit = true
    that.layoutActionList.map((item, index) => {
      if (index !== 0) {
        item.disabled = true
        return item
      }
    })
    return
  }
  // 待主检、主检退回
  if (comTag === CodeEnum.DGN_DZJ.key || comTag === CodeEnum.DGN_ZJTH.key) {
    that.isEdit = false
    for (let i = 0, len = that.layoutActionList.length; i < len; i++) {
      if (that.layoutActionList[i].name === 'tj' || that.layoutActionList[i].name === 'bc' || that.layoutActionList[i].name === 'ls') {
        that.layoutActionList[i].disabled = false
      }
      if (that.$refs.deptSearchIndex.deptSearchState == 1 && that.checkedArr.length && comTag === CodeEnum.DGN_DZJ.key && that.layoutActionList[i].name === 'plhg') {
        that.layoutActionList[i].disabled = false
      }
    }
  } else if (comTag === CodeEnum.DGN_HGDFH.key || comTag === CodeEnum.DGN_QTDFH.key || comTag === CodeEnum.DGN_QTZJWC.key || comTag === CodeEnum.DGN_HGZJWC.key) {
    // 合格待复核、其他待复核
    that.isEdit = true
    for (let i = 0, len = that.layoutActionList.length; i < len; i++) {
      if (that.layoutActionList[i].name === 'tj' || that.layoutActionList[i].name === 'bc') {
        that.layoutActionList[i].disabled = true
      }
      if (that.layoutActionList[i].name === 'ls') {
        that.layoutActionList[i].disabled = false
      }
    }
    actionBtnPl(that)
  } else {
    that.isEdit = true
    that.layoutActionList.map((item, index) => {
      if (index !== 0) {
        item.disabled = true
        return item
      }
    })
  }
}

// 批量撤销、合格按钮控制
const actionBtnPl = that => {
  // 批量撤销、合格
  for (let i = 0, len = that.layoutActionList.length; i < len; i++) {
    if (that.layoutActionList[i].name === 'chex' || that.layoutActionList[i].name === 'plhg') {
      if (!that.checkedArr || that.checkedArr.length === 0) {
        that.layoutActionList[i].disabled = true
      } else {
        const filterComTag = [CodeEnum.DGN_HGDFH.key, CodeEnum.DGN_QTDFH.key, CodeEnum.DGN_QTZJWC.key, CodeEnum.DGN_HGZJWC.key]
        const comTagArr = that.checkedArr.map(e => e.dgnComTag)
        const foundElements = comTagArr.filter(element => filterComTag.includes(element))
        const flag = !foundElements.length ? false : true
        // 已主检的批量撤销、禁选批量合格
        if (that.layoutActionList[i].name === 'chex' && flag) {
          that.layoutActionList[i].disabled = false
        } else if (that.layoutActionList[i].name === 'plhg' && flag) {
          that.layoutActionList[i].disabled = true
        } else if (that.$refs.deptSearchIndex.deptSearchState == 1 && that.layoutActionList[i].name === 'plhg' && !flag && comTagArr.includes(CodeEnum.DGN_DZJ.key)) {
          that.layoutActionList[i].disabled = false
        }
      }
    }
  }
}

// 刷新左侧列表数据
const refreshLeftList = that => {
  that.$refs.deptSearchIndex && that.$refs.deptSearchIndex.getListByTab()
}
export default { clearMultipSelect, bhkitmAndChgitmList, getMhkadvTipStyle, uploadPdfFile, getProgress, actionButtonDisabled, actionBtnPl, refreshLeftList }
