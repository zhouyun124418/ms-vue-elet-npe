// ear：0左耳、1右耳; type：0气导、1骨导; frequency：频率; decibel：分贝; shield：屏蔽; show：是否显示信号; set：是否确定
// 初始化：左耳 1000hz 20db
const defaultSign = { ear: 0, frequency: 1000, decibel: 20 }
const sign = {}

let timeId = null

// 适配仪器类型和型号
const inst = { instType: '10370004', instModel: 'AD104' }

// 串口初始化
// 返回状态：-1 0 1
const init = that => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1

  signReset()
  interval(that)

  sign.show = true
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// 循环发送指令
const interval = that => {
  timeId = setInterval(() => {
    if (!that.inst) return intervalClear()

    that.$refs[that.wsSerialRef] && that.$refs[that.wsSerialRef].send({ apuType: 'COM', operate: 'send', comName: that.inst.serialInfo.serialCom, cmd: 'FF 03 15 34 00 00 00 00 00 00 00 00 00 00 00 00 4B 01' })
  }, 300)
}
// 释放循环
const intervalClear = () => {
  if (timeId === null) return
  clearInterval(timeId)
  timeId = null
}

// 串口解析
const serial = (that, str) => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1
  if (str === undefined || str === null || str.length === 0) return 1

  intervalClear()
  const strList = str.split(' ')
  listSerial(that, strList)

  return 1
}

// 自定义index.js的指令
// 新建测试人员
const custom = that => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1

  // signReset()
  // setTimeout(() => {
  //   interval(that)
  // }, 2000)
  return 1
}

export default { init, serial, custom }

// 解析
const listSerial = (that, strList) => {
  // 分贝
  sign.decibel = Number.parseInt(strList[22], 16)

  // 频率
  sign.frequency = strList[21] === '7D' ? 125 : (Number.parseInt(strList[20], 16) + 1) * 250

  // 左右耳
  sign.ear = strList[18] === '00' ? 0 : 1

  // 气导骨导
  sign.type = strList[17] === '00' ? 0 : 1

  // 屏蔽信号
  sign.shield = strList[19] !== 'EC'

  sign.show = true

  // 保存
  sign.set = strList[23] === '01'

  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))
  if (sign.set) that.$refs[that.wsSerialRef] && that.$refs[that.wsSerialRef].send({ apuType: 'COM', operate: 'send', comName: that.inst.serialInfo.serialCom, cmd: 'FF 03 15 34 01 01 00 00 00 00 00 00 00 00 00 00 4D 01' })
  interval(that)

  return 1
}

// 初始化信号点
const signReset = () => {
  sign.ear = defaultSign.ear
  sign.type = 0
  sign.frequency = defaultSign.frequency
  sign.decibel = defaultSign.decibel
  sign.shield = false
  sign.show = false
  sign.set = false
}
