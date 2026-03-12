// 修改style样式
const changeStyle = that => {
  that.$nextTick(() => {
    // ms-complex
    const selectComplexChangeStyleList = document.getElementsByClassName('select-complex-change-style')
    for (let i = 0, length = selectComplexChangeStyleList.length; i < length; i++) {
      selectComplexChangeStyleList[i].style.cssText = 'width: 100% !important;'
      selectComplexChangeStyleList[i].getElementsByClassName('ms-complex-table')[0].style.cssText = 'width: 100% !important;'
      selectComplexChangeStyleList[i].getElementsByClassName('el-popover__reference-wrapper')[0].getElementsByClassName('el-input')[0].style.cssText = 'width: 100% !important;'
    }
  })
}
export default { changeStyle }
