/**
 * 可标记点频率过滤
 * */
const frequencyFilterList = (frequencyList, frequencyFilterList, xList) => {
  const xFrequencySet = new Set(xList.map(item => item.frequency))
  frequencyList.forEach(frequency => {
    if (xFrequencySet.has(frequency)) {
      frequencyFilterList.push(frequency)
    }
  })
}

/**
 * 气导、骨导List数据过滤转换
 * */
const frequencyFilter = (xList, yList, frequencyFilterList, list, tableY1Height) => {
  const filteredList = list.filter(item => {
    if (frequencyFilterList.indexOf(item.frequency) !== -1) {
      item.x = frequencyToLocation(xList, item.frequency)
      item.y = decibelToLocation(yList, item.decibel, tableY1Height)
      return item.x !== null && item.y !== null // 只保留有效项
    }
    return false // 过滤掉不在 frequencyFilterList 的项
  })
  // 更新原始 list
  Object.assign(list, filteredList)
}

/**
 * 判断鼠标是否在频率线上
 * */
const checkMouseOnYList = (ifPreciseDecibelLine, offsetX, offsetY, xList, yList, tableYSpaceHeight, tableY1Height, penLineWidth) => {
  const halfTableSpaceWithLine = tableYSpaceHeight / 2 + penLineWidth
  for (let i = 0; i < xList.length; i++) {
    const { location, frequency } = xList[i]
    if (offsetX >= location - halfTableSpaceWithLine && offsetX <= location + halfTableSpaceWithLine) {
      const decibel = mouseDecibel(ifPreciseDecibelLine, offsetY, yList, tableYSpaceHeight, tableY1Height)
      return { on: true, frequency, decibel }
    }
  }
  return { on: false, frequency: 0, decibel: 0 }
}

/**
 * 判断鼠标是否在气导或骨导的节点上，并获取分贝
 * */
const checkMouseDecibel = (offsetY, yList, tableYSpaceHeight, tableY1Height, penLineWidth, boneGuideList, airConductionList, mouseOn) => {
  const halfTableSpaceWithLine = tableYSpaceHeight / 2 + penLineWidth
  // 提取重复的频率和分贝检查逻辑
  const findDecibel = list => {
    for (let i = 0; i < list.length; i++) {
      const { frequency, decibel } = list[i]
      if (frequency === mouseOn.frequency) {
        if (mouseOn.decibel < decibel - 3 || mouseOn.decibel > decibel + 3) break

        const decibelLocation = decibelToLocation(yList, decibel, tableY1Height)
        if (offsetY >= decibelLocation - halfTableSpaceWithLine && offsetY <= decibelLocation + halfTableSpaceWithLine) {
          return decibel
        }
        break
      }
    }
    return null
  }
  // 优先检查 boneGuideList，再检查 airConductionList
  return findDecibel(boneGuideList) ?? findDecibel(airConductionList) ?? mouseOn.decibel
}

/**
 * 信号过滤
 * */
const signFilter = (frequencyFilterList, yList, sign) => {
  const resetSign = () => {
    sign.show = false
    sign.frequency = 0
    sign.decibel = 0
    sign.type = 0
  }
  // 数据格式不对
  if (!sign.show || sign.frequency == null || sign.decibel == null || sign.type == null) {
    resetSign()
    return
  }
  // 频率范围不对
  if (!frequencyFilterList.includes(sign.frequency)) {
    sign.show = true
    return
  }
  // 分贝范围不对
  const [minDecibel, maxDecibel] = [yList[0].decibel - 4, yList[yList.length - 1].decibel + 4]
  if (sign.decibel < minDecibel || sign.decibel > maxDecibel) {
    resetSign()
    return
  }
  // 类型不对
  if (![0, 1].includes(sign.type)) {
    resetSign()
  }
}

/**
 * 设置信号的location
 * */
const signLocation = (xList, yList, sign, tableY1Height) => {
  if (!sign.show) return
  const { frequency, decibel } = sign
  sign.x = frequencyToLocation(xList, frequency)
  sign.y = decibelToLocation(yList, decibel, tableY1Height)
}

/**
 * 设置信号的节点
 * */
const signList = (sign, airConductionList, boneGuideList, frequencyFilterList) => {
  if (!sign.show || !frequencyFilterList.includes(sign.frequency)) return
  const targetList = sign.type === 0 ? airConductionList : boneGuideList
  for (let i = 0; i < targetList.length; i++) {
    if (targetList[i].frequency === sign.frequency) {
      Object.assign(targetList[i], { decibel: sign.decibel, shield: sign.shield })
      break
    }
  }
}

export default { frequencyFilterList, frequencyFilter, checkMouseOnYList, checkMouseDecibel, signFilter, signLocation, signList }

/**
 * 频率转location
 * */
const frequencyToLocation = (xList, frequency) => {
  const item = xList.find(item => item.frequency === frequency)
  return item ? item.location : null
}

/**
 * 分贝转location
 * */
const decibelToLocation = (yList, decibel, tableY1Height) => {
  // 设置默认值
  if (decibel == null || decibel === '-' || decibel.toString().trim() === '') {
    decibel = 0
  }
  // 计算基础分贝
  let basicsDecibel = Math.floor(decibel / 5) * 5
  const minDecibel = yList[0].decibel
  const maxDecibel = yList[yList.length - 1].decibel
  // 限制基础分贝范围
  basicsDecibel = Math.max(minDecibel, Math.min(basicsDecibel, maxDecibel))
  // 查找对应位置
  const item = yList.find(item => item.decibel === basicsDecibel)
  return item ? item.location + (decibel - basicsDecibel) * tableY1Height : null
}

/**
 * 获取鼠标选取的分贝
 * */
const mouseDecibel = (ifPreciseDecibelLine, offsetY, yList, tableYSpaceHeight, tableY1Height) => {
  const getDecibel = (line, offset) => {
    const { decibel, location } = line
    if (!ifPreciseDecibelLine) {
      if (location - tableY1Height * 1.5 > offset) return decibel - 2
      if (location - tableY1Height / 2 > offset) return decibel - 1
      if (location + tableY1Height / 2 <= offset) return decibel + 1
      if (location + tableY1Height * 1.5 <= offset) return decibel + 2
    }
    return decibel
  }
  // 处理第一条线
  if (yList[0].location + tableYSpaceHeight / 2 > offsetY) {
    return getDecibel(yList[0], offsetY)
  }
  // 处理最后一条线
  if (yList[yList.length - 1].location - tableYSpaceHeight / 2 <= offsetY) {
    return getDecibel(yList[yList.length - 1], offsetY)
  }
  // 处理中间的线
  for (let i = 1; i < yList.length - 1; i++) {
    const line = yList[i]
    if (line.location - tableYSpaceHeight / 2 <= offsetY && line.location + tableYSpaceHeight / 2 > offsetY) {
      return getDecibel(line, offsetY)
    }
  }
  return null
}
