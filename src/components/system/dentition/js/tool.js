import { CodeEnum } from '@/assets/js/enum.js'

// 牙齿问题类型枚举
const problemTypeList = [
  {
    icon: `background: url(${require('@/assets/ico/small/missing-teeth.svg')}) center center no-repeat`,
    problemName: CodeEnum.PROBLEM_MISS.value,
    problemType: CodeEnum.PROBLEM_MISS.key,
  },
  {
    icon: `background: url(${require('@/assets/ico/small/irregular-teeth.svg')}) center center no-repeat`,
    problemName: CodeEnum.PROBLEM_DECA.value,
    problemType: CodeEnum.PROBLEM_DECA.key,
  },
  {
    icon: `background: url(${require('@/assets/ico/small/denture-false-teeth.svg')}) center center no-repeat`,
    problemName: CodeEnum.PROBLEM_DENT.value,
    problemType: CodeEnum.PROBLEM_DENT.key,
  },
]

// 齿列标记
const toothFlagList = () => {
  const arr = [[], []]
  for (let i = 0; i < 32; i++) {
    const obj = { toothFlag: i + 1, problemType: null }
    if (i < 16) {
      arr[0].push(obj)
    } else {
      arr[1].push(obj)
    }
  }
  return arr
}

// 初始化处有问题的齿列数据显示
const setInitProblemTypeList = (that, arr) => {
  if (!arr.length) return
  arr.map(item => {
    // 上牙、下牙
    const index = item.toothFlag && item.toothFlag < 17 ? 0 : item.toothFlag && item.toothFlag > 16 ? 1 : null
    if (index === null) return
    const obj = that.toothFlagList[index].find(e => e.toothFlag === item.toothFlag)
    if (!obj) return
    that.$set(obj, 'problemType', item.problemType)
  })
}

// 返回有问题的齿列数据
const handlerProblemTypeList = that => {
  const problemTypeList = []
  that.toothFlagList.map(e => {
    e.map(e1 => {
      if (e1.problemType !== null && e1.problemType !== '' && e1.problemType !== undefined) {
        problemTypeList.push(e1)
      }
    })
  })
  return problemTypeList.sort(compare('toothFlag'))
}

export default { problemTypeList, toothFlagList, setInitProblemTypeList, handlerProblemTypeList }

// 排序
const compare = val => {
  return (a, b) => {
    const value1 = a[val]
    const value2 = b[val]
    return value1 - value2
  }
}
