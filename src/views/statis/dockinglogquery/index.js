const JsonFormat = str => {
  if (isJSON(str)) {
    const jsonstr = JSON.stringify(JsonFormatres(JSON.parse(str)), null, '\t')
      .replace(/\n/g, '<br>')
      .replace(/\t/g, '&nbsp;&nbsp;')
    return jsonstr
  } else {
    return str
  }
}
const JsonFormat2 = str => {
  const jsonstr = str.replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return jsonstr
}
const isJSON = str => {
  if (typeof str == 'string') {
    try {
      const obj = JSON.parse(str)
      if (typeof obj == 'object' && obj) {
        return true
      } else {
        return false
      }
    } catch (e) {
      return false
    }
  }
}
const JsonFormatres = jsonObj => {
  for (const key in jsonObj) {
    //如果对象类型为object类型且数组长度大于0 或者 是对象 ，继续递归解析
    let element = jsonObj[key]
    if (isJSON(element)) {
      jsonObj[key] = JSON.parse(element)
      element = jsonObj[key]
    }
    if ((element.length > 0 && typeof element == 'object') || typeof element == 'object') {
      JsonFormatres(element)
    } else {
      //不是对象或数组、直接输出
      if (isJSON(element)) {
        jsonObj[key] = JSON.parse(element)
      }
    }
  }
  return jsonObj
}
export { JsonFormat, JsonFormat2 }
