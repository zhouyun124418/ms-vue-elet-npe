// 修改组件宽度style样式
import { CodeEnum } from '@/assets/js/enum'
import Tools from '@/assets/js/tools.js'

const changeStyle = that => {
  that.$nextTick(() => {
    const selectComplexChangeStyleList = document.getElementsByClassName('select-complex-change-style')
    for (let i = 0, length = selectComplexChangeStyleList.length; i < length; i++) {
      selectComplexChangeStyleList[i].style.cssText = 'width: 100% !important;'
      if (selectComplexChangeStyleList[i].getElementsByClassName('ms-complex')[0]) {
        selectComplexChangeStyleList[i].getElementsByClassName('ms-complex')[0].style.cssText = 'width: 100% !important;'
      }
      selectComplexChangeStyleList[i].getElementsByClassName('el-popover__reference-wrapper')[0].getElementsByClassName('el-input')[0].style.cssText = 'width: 100% !important;'
    }
  })
}

// 获取项目组合列表
const bhkitmAndChgitmList = (that, callback) => {
  that.$msApiCache.currencyCacheValue(that, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList', data => callback(data))
}

// 主检pdf文件提交
const uploadPdfFile = async (that, uploadUrl, flag) => {
  // 获取提交数据
  const params = {}
  params.fileUrl = uploadUrl
  if (that.ifBatch) {
    params.bhkId = that.personList[that.batchSubmitDialog.finishSize].rid
    params.workInfoId = that.exportPdfList[that.batchSubmitDialog.successSize].workInfoId
    params.printId = that.exportPdfList[that.batchSubmitDialog.successSize].printId
  } else {
    params.bhkId = that.bhkId
    params.workInfoId = that.exportPdfList[0]?.workInfoId
    params.printId = that.exportPdfList[0]?.printId
  }

  try {
    // pdf上传-保存成功
    const res = await Tools.uploadFastreportPdf(that, params)
    // 单个提交
    if (!that.ifBatch) {
      if (!flag) {
        that.$msSystem.message(res.mess, 'success')
        that.cacheOldFormData()
        // 提交完成走查询
        that.$refs['deptSearchIndex'].getListByTab()
      } else {
        that.cacheOldFormData()
        if (that.isWho) {
          that.reviewDgnWelfareComTagOne(1)
        } else {
          that.batchSubmit(1)
        }
      }
    }
    // 批量提交
    if (that.ifBatch) {
      that.batchSubmitDialog.finishSize++
      that.batchSubmitDialog.successSize++
      if (that.batchSubmitDialog.finishSize < that.batchSubmitDialog.dataSize) {
        that.saveBatchAction()
      }
    }
  } catch (err) {
    // 生成pdf失败
    that.$msSystem.message(err.mess, 'error')
    // 批量提交
    if (that.ifBatch) {
      that.batchSubmitDialog.finishSize++
      if (that.batchSubmitDialog.finishSize < that.batchSubmitDialog.dataSize) {
        that.saveBatchAction()
      }
    }
  }
}
export default { changeStyle, bhkitmAndChgitmList, uploadPdfFile }
