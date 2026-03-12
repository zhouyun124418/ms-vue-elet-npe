// ear：0左耳、1右耳; type：0气导、1骨导; frequency：频率; decibel：分贝; shield：屏蔽; show：是否显示信号; set：是否确定
// 初始化：左耳 1000hz 20db
const defaultSign = { ear: 0, frequency: 1000, decibel: 20 }
const sign = {}

// 适配仪器类型和型号
const inst = { instType: '10370004', instModel: 'XETA000' }

// 串口初始化
// 返回状态：-1 0 1
const init = that => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1

  signReset()
  that.$refs[that.wsSerialRef] && that.$refs[that.wsSerialRef].send({ apuType: 'COM', operate: 'send', comName: that.inst.serialInfo.serialCom, cmd: 'XMIT; NEP; GCC; LOC1;' })

  return 1
}

// 串口解析
const serial = (that, str) => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1
  if (str === undefined || str === null || str.length === 0) return 1

  const strList = str.split(';')
  for (let i = 0, length = strList.length; i < length; i++) {
    if (strList[i].trim() === '') continue
    listSerial(that, strList[i].trim().toUpperCase())
  }

  return 1
}

// 自定义index.js的指令
// 新建测试人员
const custom = that => {
  if (that.inst.instType !== inst.instType || that.inst.instModel !== inst.instModel) return -1

  that.$refs[that.wsSerialRef] && that.$refs[that.wsSerialRef].send({ apuType: 'COM', operate: 'send', comName: that.inst.serialInfo.serialCom, cmd: 'NEP;' })

  return 1
}

export default { init, serial, custom }

// 解析
const listSerial = (that, str) => {
  // 分贝调整命令
  if (str.indexOf('IDB ') === 0) return idb(that, str)

  // 频率调整命令
  if (str.indexOf('FHZ ') === 0) return fhz(that, str)

  // 左右耳切换命令
  if (str.indexOf('SIG ') === 0) return sig(that, str)

  // 气导骨导信号切换命令
  if (str.indexOf('TRA ') === 0) return tra(that, str)

  // 屏蔽信号切换命令
  if (str.indexOf('INT ') === 0) return int(that, str)

  // 保存测定值命令
  if (str.indexOf('STO 1') === 0) return sto(that)
}

// 分贝调整命令
// 命令解析：IDB 左耳分贝 右耳分贝; -10000表示不设置音量 所得音量要除以100
// IDB 1500 -10000; 左耳分贝
// IDB -10000 1500; 右耳分贝
const idb = (that, str) => {
  const prefix = 'IDB '

  let command = JSON.parse(JSON.stringify(str))
  command = command.substring(prefix.length, command.length)

  const decibel = command.split(' ')[sign.ear]

  // -10000表示不设置音量
  if (decibel === '-10000') {
    sign.decibel = defaultSign.decibel
    sign.show = false
  } else {
    sign.decibel = Number(decibel) / 100
    sign.show = true
  }

  sign.set = false
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// 频率调整命令
// 命令解析：FHZ 频率;
// FHZ 1000;
const fhz = (that, str) => {
  const prefix = 'FHZ '

  let command = JSON.parse(JSON.stringify(str))
  command = command.substring(prefix.length, command.length)

  const frequency = command

  sign.frequency = Number(frequency)
  sign.show = true

  sign.set = false
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// 左右耳切换命令
// 命令解析：SIG 左耳信号 右耳信号; 0表示当前测定的耳朵
// SIG 0 20; 左耳
// SIG 20 0; 右耳
const sig = (that, str) => {
  const prefix = 'SIG '

  let command = JSON.parse(JSON.stringify(str))
  command = command.substring(prefix.length, command.length)

  const ear = command.split(' ')[0] == '0' ? 0 : 1

  sign.ear = ear
  sign.show = true

  sign.set = false
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// 气导骨导信号切换命令
// 命令解析：TRA 左耳气骨导 右耳气骨导; 0、无信号、1表示气导、2表示骨导
// TRA 1 0; 左耳气导
// TRA 2 0; 左耳骨导
// TRA 0 1; 右耳气导
// TRA 0 2; 右耳骨导
const tra = (that, str) => {
  const prefix = 'TRA '

  let command = JSON.parse(JSON.stringify(str))
  command = command.substring(prefix.length, command.length)

  const type = command.split(' ')[sign.ear]

  sign.type = type == '2' ? 1 : 0
  sign.show = true

  sign.set = false
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// 屏蔽信号切换命令
// 命令解析：INT 左耳屏蔽 右耳屏蔽; 0表示无屏蔽、1表示屏蔽
// INT 0 0; 无屏蔽
// INT 0 1; 右耳屏蔽
// INT 1 0; 左耳屏蔽
const int = (that, str) => {
  const prefix = 'INT '

  let command = JSON.parse(JSON.stringify(str))
  command = command.substring(prefix.length, command.length)

  const shield = command.split(' ')[sign.ear == 0 ? 1 : 0]

  sign.shield = shield == 1
  sign.show = true

  sign.set = false
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

  return 1
}

// 保存测定值命令
// STO 1;
const sto = that => {
  // 如果没有显示，则不打点
  if (!sign.show) return 1

  sign.set = true
  that.$emit('resultCallback', JSON.parse(JSON.stringify(sign)))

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
