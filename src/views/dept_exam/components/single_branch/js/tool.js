import { CodeEnum } from '@/assets/js/enum.js'

// 列选项
const tableHeaderList = () => {
  return [
    { prop: 'bhkitmName', label: '项目名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, show: true },
    { prop: 'rslt', label: '项目结果', width: '260', minWidth: '220', headerAlign: 'center', align: 'left', resizable: true, show: false },
    { prop: 'stnd', label: '参考值', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
    { prop: 'ifQualified', label: '合格', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: false },
    { prop: 'ifMissItem', label: '缺项', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: false },
    { prop: 'ifDelay', label: '延期', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: false },
    { prop: 'ifALevel', label: 'A类', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: false },
    { prop: 'ifBLevel', label: 'B类', width: '60', minWidth: '60', headerAlign: 'center', align: 'center', resizable: false },
    { prop: 'ifFollow', label: '其他重大异常', width: '110', minWidth: '110', headerAlign: 'center', align: 'center', resizable: false },
    { prop: 'rmk', label: '备注', width: '220', minWidth: '220', headerAlign: 'center', align: 'left', resizable: false }
  ]
}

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

// 匹配返回的项目组合名称
const matchBhkitmCodeName = formulaMatch => {
  let arr = []
  arr = formulaMatch.map(e => {
    let str = ''
    str = e.replace('「', '').replace('」', '')
    str = str.indexOf(':') >= 0 ? str.split(':')[0] : str
    return str
  })
  // 去重、拼接
  return [...new Set(arr)].join('、')
}

// 计算公式截取项目编码
const matchBhkitmCode = formulaMatchItem => {
  let str = ''
  str = formulaMatchItem.replace('「', '').replace('」', '')
  str = str.indexOf(':') >= 0 ? str.split(':')[1] : str
  return str
}

// 根据计算公式 判断关联的项目是否是缺项或是延期
const ifMissDelay = (obj, bhksubList, calcFormula = '') => {
  let ifDelay = false,
    ifMissItem = false,
    delayList = []
  // if (obj.ifMissItem || obj.ifDelay) return { ifMissItem: obj.ifMissItem, ifDelay: obj.ifDelay }
  // 对计算公式进行正则匹配得到包含「」的数组
  const formulaMatch = (calcFormula && calcFormula.match(/「.*?」/g)) || []
  if (!formulaMatch.length) return ''
  // 计算公式进行匹配计算
  for (let i = 0, formulaMatchLen = formulaMatch.length; i < formulaMatchLen; i++) {
    // 替换特殊字符后找到数据中对应的bhkItmCode
    const item = matchBhkitmCode(formulaMatch[i])
    // 首先匹配当前科室计算公式所需的项目组合
    const matchBhk = bhksubList.find(e => e.bhkitm.bhkitmCode == item)
    // 匹配到(当前科室) 排除缺项、延期
    if (matchBhk && matchBhk.ifMissItem) {
      ifMissItem = true
      break
    }
    if (matchBhk && !matchBhk.ifMissItem && !matchBhk.ifQualified) {
      delayList.push(matchBhk.ifDelay)
    }
  }
  // 判断是否为延期
  const delay = delayList.every(e => e)
  if (!ifMissItem && delayList.length && delay) {
    ifDelay = true
  }
  return { ifMissItem, ifDelay }
}

// 批量计算跨科室项目
const computeInterdepartmental = (that, row, flag) => {
  // 项目是否和跨科室计算项目结果有关(批量结果录入)
  const bhkitmCode = row.bhkitm && row.bhkitm.bhkitmCode
  // 当前科室
  for (let k = 0, len = that.bhkitmDataList.length; k < len; k++) {
    if (that.bhkitmDataList[k].bhksubList && that.bhkitmDataList[k].bhksubList.length) {
      for (let i = 0, length = that.bhkitmDataList[k].bhksubList.length; i < length; i++) {
        if (that.bhkitmDataList[k].bhksubList[i].bhkitm.calcFormula) {
          const obj = that.bhkitmDataList[k].bhksubList[i]
          // 对计算公式进行正则匹配得到包含「」的数组
          const formulaMatch = (obj.bhkitm.calcFormula && obj.bhkitm.calcFormula.match(/「.*?」/g)) || []
          if (!formulaMatch.length) return ''
          const res = formulaMatch.find(e => e.indexOf(bhkitmCode) !== -1)
          if (res) {
            // 先判断计算公式关联的项目是否有缺项、延期
            const { ifMissItem, ifDelay } = ifMissDelay(obj, that.bhkitmDataList[k].bhksubList || [], obj.bhkitm.calcFormula)
            let rslt = ''
            // 有关联的项目缺项/延期
            if (ifMissItem || ifDelay) {
              rslt = ifMissItem ? (that.missDelayDefaultDes && that.missDelayDefaultDes.missItemDescribe) || '' : ifDelay ? (that.missDelayDefaultDes && that.missDelayDefaultDes.delayDescribe) || '' : ''
            } else {
              const dataList = that.bhkitmDataList[k].bhksubList.map(item => {
                return { rslt: item.rslt || null, bhkItmCode: item.bhkitm.bhkitmCode, bhkitmName: item.bhkitm.bhkitmName }
              })
              const newObj = {
                dataList: dataList,
                formula: obj.bhkitm.calcFormula,
                item: obj
              }
              // 计算结果
              rslt = that.formulaAnalysis(newObj, flag)
            }
            // 判断计算结果是否为空，不为空则赋值
            if (rslt) {
              that.$set(obj, 'rslt', rslt)
              // 是否缺项、延期
              if (ifMissItem || ifDelay) {
                that.$set(obj, 'ifMissItem', ifMissItem)
                that.$set(obj, 'ifDelay', ifDelay)
                that.$set(obj, 'ifQualified', false)
                that.$set(obj, 'delayDate', ifDelay ? new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000) : '')
              } else {
                // 校验结果是否为超标
                that.judgeBhkitm(obj)
              }
            } else {
              that.$set(obj, 'rslt', '')
            }
            if (obj.ifMissItem || obj.ifDelay || obj.ifQualified || obj.ifFollow) {
              that.$set(obj, 'ifALevel', false)
              that.$set(obj, 'ifBLevel', false)
            } else {
              if (obj.bhkitm.rid == row.bhkitm.rid) {
                if (obj.bhkitm.seveScriptA) {
                  const res = that.seveScriptAction(row, obj, obj.bhkitm.seveScriptA)
                  that.$set(obj, 'ifALevel', Boolean(res))
                  if (obj.ifALevel) {
                    that.$set(obj, 'ifMissItem', false)
                    that.$set(obj, 'ifDelay', false)
                    that.$set(obj, 'ifQualified', false)
                    that.$set(obj, 'ifBLevel', false)
                    that.$set(obj, 'ifFollow', false)
                  }
                }
                if (obj.bhkitm.seveScriptB && !obj.ifALevel) {
                  const res = that.seveScriptAction(row, obj, obj.bhkitm.seveScriptB)
                  that.$set(obj, 'ifBLevel', Boolean(res))
                  if (obj.ifBLevel) {
                    that.$set(obj, 'ifMissItem', false)
                    that.$set(obj, 'ifDelay', false)
                    that.$set(obj, 'ifQualified', false)
                    that.$set(obj, 'ifALevel', false)
                    that.$set(obj, 'ifFollow', false)
                  }
                }
              }
            }
          }
        } else {
          const obj = that.bhkitmDataList[k].bhksubList[i]
          if (obj.bhkitm.rid == row.bhkitm.rid) {
            if (obj.bhkitm.seveScriptA) {
              const res = that.seveScriptAction(row, obj, obj.bhkitm.seveScriptA)
              that.$set(obj, 'ifALevel', Boolean(res))
              if (obj.ifALevel) {
                that.$set(obj, 'ifMissItem', false)
                that.$set(obj, 'ifDelay', false)
                that.$set(obj, 'ifQualified', false)
                that.$set(obj, 'ifBLevel', false)
                that.$set(obj, 'ifFollow', false)
              }
            }
            if (obj.bhkitm.seveScriptB && !obj.ifALevel) {
              const res = that.seveScriptAction(row, obj, obj.bhkitm.seveScriptB)
              that.$set(obj, 'ifBLevel', Boolean(res))
              if (obj.ifBLevel) {
                that.$set(obj, 'ifMissItem', false)
                that.$set(obj, 'ifDelay', false)
                that.$set(obj, 'ifQualified', false)
                that.$set(obj, 'ifALevel', false)
                that.$set(obj, 'ifFollow', false)
              }
            }
          }
        }
      }
    }
  }
}

// 计算齿列项目结果 左上： 1-8 右上：9-16 左下：17-24 右下：25-32
const calculatDdentitionResult = cldataList => {
  let result = ''
  if (!cldataList.length) return result
  // 先区分左上 再计算
  const MissNum = [],
    cariesNum = [],
    dentureNum = []
  for (let i = 0, len = cldataList.length; i < len; i++) {
    if (cldataList[i].problemType === CodeEnum.PROBLEM_MISS.key) {
      // 缺齿
      MissNum.push(cldataList[i])
    } else if (cldataList[i].problemType === CodeEnum.PROBLEM_DECA.key) {
      // 龋齿
      cariesNum.push(cldataList[i])
    } else if (cldataList[i].problemType === CodeEnum.PROBLEM_DENT.key) {
      // 义齿
      dentureNum.push(cldataList[i])
    }
  }
  result = calculatNum(MissNum, cariesNum, dentureNum)
  return result
}

// 判断字符串是否为有效数字
const checkNumber = num => {
  return (typeof num === 'number' || (typeof num === 'string' && num.trim() !== '')) && !isNaN(num)
}

// 排序
const compare = val => {
  return (a, b) => {
    const value1 = a[val]
    const value2 = b[val]
    return value1 - value2
  }
}

/**
 *  图片处理每行4个
 */
const listToArrayList = (imgList, num) => {
  const iconArr = []
  if (imgList.length > 0) {
    imgList.forEach((item, index) => {
      const page = Math.floor(index / num)
      if (!iconArr[page]) {
        iconArr[page] = []
      }
      iconArr[page].push(item)
    })
  }
  return iconArr
}

export default { tableHeaderList, changeStyle, matchBhkitmCodeName, matchBhkitmCode, ifMissDelay, computeInterdepartmental, calculatDdentitionResult, checkNumber, compare, listToArrayList }

// 计算计算缺齿、龋齿、义齿数量
// 计算齿列项目结果 左上： 1-8 右上：9-16 左下：17-24 右下：25-32
// 生成规则：缺齿，左上第1、3、4、5颗；龋齿，左上第4颗，左下第1、3颗；义齿，右下第1、3颗
const calculatNum = (MissNum, cariesNum, dentureNum) => {
  let resultStr = ''
  // 计算结果:缺齿
  const str1 = calculatResult(MissNum)
  // 计算结果:龋齿
  const str2 = calculatResult(cariesNum)
  // 计算结果:义齿
  const str3 = calculatResult(dentureNum)
  if (str1) {
    resultStr += '缺齿：' + str1 + '；'
  }
  if (str2) {
    resultStr += '龋齿：' + str2 + '；'
  }
  if (str3) {
    resultStr += '义齿：' + str3 + '；'
  }
  return resultStr
}

// 计算结果
const calculatResult = arr => {
  if (!arr.length) return
  const result = []
  const leftUp = [],
    leftDown = [],
    rightUp = [],
    rightDown = [],
    leftArr = [8, 7, 6, 5, 4, 3, 2, 1],
    rightArr = [1, 2, 3, 4, 5, 6, 7, 8]
  arr.map(e => {
    if (e.toothFlag < 9) {
      const index = leftArr.findIndex(e1 => e1 === e.toothFlag)
      leftUp.push(index + 1)
    } else if (e.toothFlag > 8 && e.toothFlag < 17) {
      const index = rightArr.findIndex(e1 => e1 === e.toothFlag - 8)
      rightUp.push(index + 1)
    } else if (e.toothFlag > 16 && e.toothFlag < 25) {
      const index = leftArr.findIndex(e1 => e1 === e.toothFlag - 16)
      leftDown.push(index + 1)
    } else if (e.toothFlag > 24 && e.toothFlag <= 32) {
      const index = rightArr.findIndex(e1 => e1 === e.toothFlag - 24)
      rightDown.push(index + 1)
    }
  })
  if (leftUp.length) {
    result.push(`左上第${[...leftUp].reverse().join('、')}颗`)
  }
  if (rightUp.length) {
    result.push(`右上第${rightUp.join('、')}颗`)
  }
  if (leftDown.length) {
    result.push(`左下第${[...leftDown].reverse().join('、')}颗`)
  }
  if (rightDown.length) {
    result.push(`右下第${rightDown.join('、')}颗`)
  }
  return result.join('，')
}

// 计算齿列项目结果 左上： 1-8 右上：9-16 左下：17-24 右下：25-32
const calculatDdentitionResultOld = cldataList => {
  let result = ''
  if (!cldataList.length) return result
  // 先区分左上 再计算
  const leftUp = [],
    leftDown = [],
    rightUp = [],
    rightDown = []
  cldataList.map(e => {
    if (e.toothFlag < 9) {
      leftUp.push(e)
    } else if (e.toothFlag > 8 && e.toothFlag < 17) {
      rightUp.push(e)
    } else if (e.toothFlag > 16 && e.toothFlag < 25) {
      leftDown.push(e)
    } else if (e.toothFlag > 24 && e.toothFlag < 32) {
      rightDown.push(e)
    }
  })

  result = calculatNumOld(leftUp, '左上') + '；' + calculatNumOld(rightUp, '右上') + '；' + calculatNumOld(leftDown, '左下') + '；' + calculatNumOld(rightDown, '右下')
  return result
}

// 计算缺齿、龋齿、义齿数量
// 生成规则：左上缺齿N颗，龋齿N颗，义齿N颗，右上...，左下...，右下...
const calculatNumOld = (arr, value) => {
  const resultStr = `${value}缺齿0颗，龋齿0颗，义齿0颗`
  if (!arr.length) return resultStr
  let MissNum = 0,
    cariesNum = 0,
    dentureNum = 0
  for (let i = 0, len = arr.length; i < len; i++) {
    if (arr[i].problemType === CodeEnum.PROBLEM_MISS.key) {
      // 缺齿
      MissNum += 1
    } else if (arr[i].problemType === CodeEnum.PROBLEM_DECA.key) {
      // 龋齿
      cariesNum += 1
    } else if (arr[i].problemType === CodeEnum.PROBLEM_DENT.key) {
      // 义齿
      dentureNum += 1
    }
  }
  return `${value}${CodeEnum.PROBLEM_MISS.value + MissNum}颗，${CodeEnum.PROBLEM_DECA.value + cariesNum}颗，${CodeEnum.PROBLEM_DENT.value + dentureNum}颗`
}
