const that = null
const getRules = that => {
  that = that
  return {
    mustAnswerNum: [
      {
        validator: (rule, value, callback) => {
          if (!value) callback()
          if (that.msForm.answerNoMoreNum && Number(value) > Number(that.msForm.answerNoMoreNum)) {
            return callback(new Error('不能大于至多'))
          }
          callback()
        },
        trigger: ['change', 'blur']
      }
    ],
    rowOptionNum: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请输入')
        },
        trigger: ['change', 'blur']
      }
    ],
    answerNoMoreNum: [
      {
        validator: (rule, value, callback) => {
          if (!value) callback()
          if (that.msForm.mustAnswerNum && Number(value) < Number(that.msForm.mustAnswerNum)) {
            return callback(new Error('不能小于至少'))
          }
          callback()
        },
        trigger: ['change', 'blur']
      }
    ],
    dateDefaultValue: [
      {
        validator: (rule, value, callback) => {
          if (!value) return callback(new Error('请输入'))
          const valueDate = new Date(value)
          if (that.msForm.tdSubjectFillRangeExp.subjectMin !== '') {
            if (valueDate < new Date(that.msForm.tdSubjectFillRangeExp.subjectMin)) {
              return callback(new Error('不能小于最小日期'))
            }
          }
          if (that.msForm.tdSubjectFillRangeExp.subjectMax !== '') {
            if (valueDate > new Date(that.msForm.tdSubjectFillRangeExp.subjectMax)) {
              return callback(new Error('不能大于最大日期'))
            }
          }
          callback()
        },
        trigger: ['change', 'blur']
      }
    ],
    numDefaultValue: [
      {
        validator: (rule, value, callback) => {
          if (value == '') return callback(new Error('请输入'))
          if (that.msForm.tdSubjectFillRangeExp.subjectMin !== '') {
            if (Number(value) < Number(that.msForm.tdSubjectFillRangeExp.subjectMin)) {
              return callback(new Error('不能小于最小值'))
            }
          }
          if (that.msForm.tdSubjectFillRangeExp.subjectMax !== '') {
            if (Number(value) > Number(that.msForm.tdSubjectFillRangeExp.subjectMax)) {
              return callback(new Error('不能大于最大值'))
            }
          }
          callback()
        },
        trigger: ['change', 'blur']
      }
    ],
    defaultValue: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请输入')
        },
        trigger: ['change', 'blur']
      }
    ],
    upTdSubjectCode: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请选择')
        },
        trigger: ['change', 'blur']
      }
    ],
    num: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请输入')
        },
        trigger: ['change', 'blur']
      }
    ],
    showQuestionNum: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请输入题号')
        },
        trigger: ['change', 'blur']
      }
    ],
    subjectType: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请选择题目类型')
        },
        trigger: ['change', 'blur']
      }
    ],
    subjectName: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请输入题目名称')
        },
        trigger: ['change', 'blur']
      }
    ],
    tdSubjectOptionExpObj: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请选择')
        },
        trigger: ['change', 'blur']
      }
    ],
    relyOptionIdList: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请选择')
        },
        trigger: ['change', 'blur']
      }
    ],
    dateType: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请选择')
        },
        trigger: ['change', 'blur']
      }
    ]
  }
}

const getOptionObjectRules = that => {
  that = that
  return {
    numDefaultValue: [
      {
        validator: (rule, value, callback) => {
          if (value == '') callback()
          if (that.optionObject?.tdOptionFillRangeExp?.fillMinValue !== '') {
            if (Number(value) < Number(that.optionObject?.tdOptionFillRangeExp?.fillMinValue)) {
              return callback(new Error('不能小于最小值'))
            }
          }
          if (that.optionObject?.tdOptionFillRangeExp?.fillMaxValue !== '') {
            if (Number(value) > Number(that.optionObject?.tdOptionFillRangeExp?.fillMaxValue)) {
              return callback(new Error('不能大于最大值'))
            }
          }
          callback()
        },
        trigger: ['change', 'blur']
      }
    ],
    dateDefaultValue: [
      {
        validator: (rule, value, callback) => {
          if (!value) callback()
          const valueDate = new Date(value)
          if (that.optionObject?.tdOptionFillRangeExp?.fillMinValue !== '') {
            if (valueDate < new Date(that.optionObject?.tdOptionFillRangeExp?.fillMinValue)) {
              return callback(new Error('不能小于最小日期'))
            }
          }
          if (that.optionObject?.tdOptionFillRangeExp?.fillMaxValue !== '') {
            if (valueDate > new Date(that.optionObject?.tdOptionFillRangeExp?.fillMaxValue)) {
              return callback(new Error('不能大于最大日期'))
            }
          }
          callback()
        },
        trigger: ['change', 'blur']
      }
    ],
    ifMutex: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请输入')
        },
        trigger: ['change', 'blur']
      }
    ],
    num: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请输入')
        },
        trigger: ['change', 'blur']
      }
    ],
    optionText: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请输入')
        },
        trigger: ['change', 'blur']
      }
    ],
    optionValue: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, that.optionObject.ifImg ? '请上传' : '请输入')
        },
        trigger: ['change', 'blur']
      }
    ],
    optionFillType: [
      {
        required: true,
        validator: (rule, value, callback) => {
          return that.$msValidate.message(rule, value, callback, '请选择')
        },
        trigger: ['change', 'blur']
      }
    ]
  }
}
export default { getRules, getOptionObjectRules }
