// 引入指令
import order from './order.js'
// ear：0左耳、1右耳; type：0气导、1骨导; frequency：频率; decibel：分贝; shield：屏蔽; show：是否显示信号; set：是否确定
// 固定频率 500，1000，2000，3000，4000，6000
let frequencyCount = 1
let frequencyList = []
// 初始化：左耳 1000hz 30db 30db
const defaultSign = { ear: 1, decibel: 30, shieldDecibel: 30 }

const sign = {}

// 适配仪器类型和型号
const inst = { instType: '10370004', instModel: 'AD226' }

// 按钮状态初始化
const list_x = Array(17).fill(false)
list_x[2] = true
list_x[4] = true
list_x[10] = true

// USB 初始化
// 返回状态：-1 0 1
const init = that => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1
  frequencyList = that.frequencyList
  frequencyCount = frequencyList.findIndex(item => Object.keys(item)[0] === '1000')
  defaultSign.frequency = Number(Object.keys(frequencyList[frequencyCount])[0])
  signReset()
  sendOrder(that, order.initOrder(controlOrder()))
  sign.show = true
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))
  return 1
}

// 断开连接状态初始化
const closeInit = () => {
  frequencyCount = frequencyList.findIndex(item => Object.keys(item)[0] === '1000')
  defaultSign.ear = 1
  defaultSign.frequency = Number(Object.keys(frequencyList[frequencyCount])[0])
  defaultSign.decibel = 30
  defaultSign.shieldDecibel = 30
  for (let i = 0, length = list_x.length; i < length; i++) list_x[i] = false
  list_x[2] = true
  list_x[4] = true
  list_x[10] = true
}

// USB解析
const usb = (that, str) => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1
  if (str === undefined || str === null || str.length === 0) return 1

  parse(that, str.trim())

  return 1
}

// 自定义index.js的指令
// 新建测试人员
const custom = that => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1

  closeInit()
  signReset()

  changeIdb(that)
  changeFhz(that)
  changeShieldOrder(that)
  sendOrder(that, order.sigOrder(controlOrder()))

  sign.show = true
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// USB关闭
const close = that => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1

  sendOrder(that, order.closeOrder)

  closeInit()
  // 仪器对象清空
  that.inst = undefined
  return 1
}

export default { init, usb, custom, close }

// 数字转16进制
const intTo16String = num => {
  return num.toString(16)
}

// 按钮状态
const controlOrder = () => {
  let value = ''
  for (let i = 2; i < 16; i++) {
    if (list_x[i]) {
      value += ' 01'
    } else {
      value += ' 00'
    }
  }
  value = '00 04' + value
  if (list_x[16]) {
    value += ' 02'
  } else {
    value += ' 00'
  }
  return value
}
// send 指令
const sendOrder = (that, orderList) => {
  orderList.forEach(item => {
    that.$refs[that.wsUsbRef] && that.$refs[that.wsUsbRef].send({ apuType: 'USB', operate: 'send', cmd: item })
  })
}
//
// 解析
const parse = (that, str) => {
  // 分贝调整 1:增加 0:减小
  if (str === order.volumeAdd) return idb(that, 1)
  if (str === order.volumeAbate) return idb(that, 0)

  // 频率调整 1:增加 0:减小
  if (str === order.frequencyAdd) return fhz(that, 1)
  if (str === order.frequencyAbate) return fhz(that, 0)

  // 屏蔽干扰音调整 1:增加 0:减小
  if (list_x[14]) {
    if (str === order.shieldAdd) return shieldOrder(that, 1)
    if (str === order.shieldAbate) return shieldOrder(that, 0)
  }

  // 对讲 1:按下 0:松开
  if (str === order.talkDown) return talkdOrder(that, 1)
  if (str === order.talkUp) return talkdOrder(that, 0)

  // 给声键 1:按下 0:松开
  if (str === order.soundDown) return soundOrder(that, 1)
  if (str === order.soundUp) return soundOrder(that, 0)

  // 纯音-啭音
  if (str === order.pureSound) return pureSoundOrder(that)

  // 扩展强度
  // if (str === order.expand) return expandOrder(that)

  // 左右耳切换 1:右耳 0:左耳
  if (str === order.sigRight) return sigOrder(that, 1)
  if (str === order.sigLeft) return sigOrder(that, 0)

  // 气导骨导信号切换
  if (str === order.tra) return tra(that)

  // 屏蔽信号切换
  if (str === order.int) return int(that, 0)

  // 保存
  if (str === order.sto) return sto(that)

  // 手动-反转
  if (str === order.hand) return hand(that)

  // 单次-多次
  if (str === order.single) return single(that)

  // 同步
  if (str === order.sync) return sync(that)
}

// 分贝调整命令
const idb = (that, tag) => {
  if (tag === 1) {
    if (defaultSign.decibel >= 100) return
    defaultSign.decibel += 5
  } else {
    if (defaultSign.decibel <= -10) return
    defaultSign.decibel -= 5
  }
  changeIdb(that)
  // 同步
  if (list_x[15]) shieldOrder(that, tag)

  sign.decibel = defaultSign.decibel
  sign.show = true
  sign.set = false
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}
// 分贝调整指令
const changeIdb = that => {
  const value = defaultSign.decibel < 0 ? intTo16String(256 + defaultSign.decibel) + ' ff' : intTo16String(defaultSign.decibel) + ' 00'
  sendOrder(that, order.volumeOrder(value))
}

// 频率调整命令
const fhz = (that, tag) => {
  if (tag === 1) {
    frequencyCount++
    if (frequencyCount === frequencyList.length) frequencyCount = 0
  } else {
    frequencyCount--
    if (frequencyCount === -1) frequencyCount = frequencyList.length - 1
  }
  changeFhz(that)

  sign.frequency = Number(Object.keys(frequencyList[frequencyCount])[0])
  sign.show = true
  sign.set = false
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}
// 频率调整指令
const changeFhz = that => {
  const value = Object.values(frequencyList[frequencyCount])[0]
  sendOrder(that, order.frequencyOrder(value))
}

// 屏蔽干扰音调整命令
const shieldOrder = (that, tag) => {
  if (tag === 1) {
    if (defaultSign.shieldDecibel >= 85) return
    defaultSign.shieldDecibel += 5
  } else {
    if (defaultSign.shieldDecibel <= -10) return
    defaultSign.shieldDecibel -= 5
  }
  changeShieldOrder(that)

  return 1
}
// 屏蔽干扰音调整指令
const changeShieldOrder = that => {
  const value = defaultSign.shieldDecibel < 0 ? intTo16String(256 + defaultSign.shieldDecibel) + ' ff' : intTo16String(defaultSign.shieldDecibel) + ' 00'
  sendOrder(that, order.shieldOrder(value))
}

// 对讲命令
const talkdOrder = (that, tag) => {
  if (tag === 1) {
    sendOrder(that, order.talkOpen)
  } else {
    sendOrder(that, order.talkClose(controlOrder()))
  }

  return 1
}

// 给声键命令
const soundOrder = (that, tag) => {
  if (tag === 1) {
    sendOrder(that, order.soundOpen)
  } else {
    sendOrder(that, order.soundClose)
  }

  return 1
}

// 纯音-啭音命令
const pureSoundOrder = that => {
  list_x[2] = !list_x[2]
  list_x[3] = !list_x[3]
  if (list_x[2]) {
    sendOrder(that, order.pureSoundChang('01', controlOrder()))
  } else {
    sendOrder(that, order.pureSoundChang('02', controlOrder()))
  }

  return 1
}

// 扩展强度命令
const expandOrder = that => {
  sendOrder(that, order.expandOrder)

  return 1
}

// 右耳切换命令
const sigOrder = (that, tag) => {
  let sig = '00'
  if (tag === 1) {
    list_x[4] = true
    list_x[6] = false
    list_x[8] = false
    list_x[9] = false
    list_x[16] = false
    sign.ear = 1
    sig = '00'
  } else {
    list_x[4] = false
    list_x[6] = true
    list_x[8] = false
    list_x[9] = false
    list_x[16] = false
    sign.ear = 0
    sig = '01'
  }
  changeIdb(that)
  changeFhz(that)
  if (list_x[14]) int(that, 1)
  sendOrder(that, order.sigOrder(controlOrder(), sig))

  sign.type = 0
  sign.show = true
  sign.set = false
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// 气导骨导信号切换命令
const tra = that => {
  list_x[4] = false
  list_x[6] = false

  if (list_x[8] === list_x[9]) {
    list_x[8] = true
  } else {
    list_x[8] = !list_x[8]
    list_x[9] = !list_x[9]
  }
  if (list_x[8]) {
    sign.ear = 1
  } else {
    sign.ear = 0
  }

  if (list_x[14]) int(that, 1)

  sendOrder(that, order.traOrder(controlOrder()))

  sign.type = 1
  sign.show = true
  sign.set = false
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// 屏蔽信号切换命令
const int = (that, type) => {
  if (!type) list_x[14] = !list_x[14]
  if (list_x[14]) {
    let lr = '01'
    if (list_x[4] || list_x[8]) lr = '01'
    if (list_x[6] || list_x[9]) lr = '00'
    changeShieldOrder(that)
    sendOrder(that, order.intOpen(controlOrder(), lr))
    sign.shield = true
  } else {
    sendOrder(that, order.intClose(controlOrder()))
    sign.shield = false
  }

  sign.show = true
  sign.set = false
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// 保存命令
const sto = that => {
  // 如果没有显示，则不打点
  if (!sign.show) return 1
  sign.set = true
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))
  // 打点后移到下一个频率
  fhz(that, 1)

  return 1
}

// 手动反转切换命令
const hand = that => {
  list_x[10] = !list_x[10]
  list_x[11] = !list_x[11]
  if (list_x[10]) {
    sendOrder(that, order.handOrder('00', controlOrder()))
  } else {
    sendOrder(that, order.handOrder('01', controlOrder()))
  }

  return 1
}

// 单次多次切换命令
const single = that => {
  if (list_x[12] === false && list_x[13] === false) {
    list_x[12] = true
    sendOrder(that, order.singleOrder('01', controlOrder()))
  } else if (list_x[12]) {
    list_x[12] = false
    list_x[13] = true
    sendOrder(that, order.singleOrder('02', controlOrder()))
  } else {
    list_x[12] = false
    list_x[13] = false
    sendOrder(that, order.singleOrder('00', controlOrder()))
  }

  return 1
}

// 同步命令
const sync = that => {
  list_x[15] = !list_x[15]
  sendOrder(that, order.syncOrder(controlOrder()))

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
