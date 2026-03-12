<template>
  <el-dialog custom-class="ms-dialog" title="制卡" width="820px" :visible.sync="visible" :close-on-click-modal="false" v-el-drag top="5vh">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-width="auto" label-position="right" :inline="true" :rules="msRules">
      <div>
        <el-form-item label="卡号：" prop="genType">
          <el-radio-group v-model="msForm.genType" @input="handleGenTypeChange">
            <el-radio class="ms-radio" :label="1">系统生成</el-radio>
            <el-radio class="ms-radio" :label="2">手动录入</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="录入方式：" prop="entryMethod" v-if="msForm.genType === 2">
          <el-radio-group v-model="msForm.entryMethod" @input="handleEntryMethodChange">
            <el-radio class="ms-radio" :label="1">输入号段</el-radio>
            <el-radio class="ms-radio" :label="2">上传文件</el-radio>
            <el-radio class="ms-radio" :label="3">批量扫码</el-radio>
          </el-radio-group>
        </el-form-item>
      </div>
      <div v-if="msForm.genType === 1">
        <el-form-item label="卡号规则：" prop="idCode" key="idCode">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.idCode" placeholder="请选择" clearable>
            <el-option v-for="item in cardRuleList" :key="item.idcode" :label="item.ruleDesc" :value="item.idcode"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="数量：" prop="num" key="num">
          <el-input class="ms-input" @input="$msValidate.positiveInteger($data['msForm'], 'num')" v-model.trim="msForm.num" placeholder="请输入" clearable></el-input>
          <span style="margin-left: 5px;">张</span>
        </el-form-item>
      </div>
      <div v-if="msForm.genType === 2 && msForm.entryMethod === 1">
        <el-form-item label="卡号范围：">
          <el-form-item prop="cardNoStart" key="cardNoStart">
            <el-input class="ms-input" @input="$msValidate.positiveInteger($data['msForm'], 'cardNoStart')" v-model.trim="msForm.cardNoStart" :maxlength="50" placeholder="请输入" clearable></el-input>
          </el-form-item>
          <div class="ms-date-range-line"></div>
          <el-form-item prop="cardNoEnd" key="cardNoEnd">
            <el-input class="ms-input" @input="$msValidate.positiveInteger($data['msForm'], 'cardNoEnd')" v-model.trim="msForm.cardNoEnd" :maxlength="50" placeholder="请输入" clearable></el-input>
          </el-form-item>
        </el-form-item>
        <el-form-item label="数量：" prop="num">
          <div style="font-size: 12px;">
            <span>{{ msForm.num }}</span>
            <span style="margin-left: 5px;">张</span>
          </div>
        </el-form-item>
      </div>
      <div>
        <el-form-item label="卡类型：" prop="cardType" key="cardType">
          <el-radio-group v-model="msForm.cardType">
            <el-radio class="ms-radio" v-for="item in cardTypeOptions" :key="item.value" :label="item.value">{{ item.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
      </div>
      <div>
        <el-form-item label="卡面金额：" prop="cardAmount" key="cardAmount">
          <el-input class="ms-input" @input="$msValidate.positiveInteger($data['msForm'], 'cardAmount')" v-model.trim="msForm.cardAmount" placeholder="请输入" :maxlength="7" clearable></el-input>
        </el-form-item>
        <el-form-item label="购买金额：" prop="buyAmount" key="buyAmount">
          <el-input class="ms-input" @input="$msValidate.nonnegativeDouble($data['msForm'], 'buyAmount', 9, 2)" v-model="msForm.buyAmount" placeholder="请输入" clearable></el-input>
        </el-form-item>
        <el-form-item label="有效日期：" prop="validDate" key="validDate">
          <el-date-picker class="ms-date-picker" v-model="msForm.validDate" type="date" :picker-options="validDatePickerOptions" format="yyyy-MM-dd" value-format="yyyy-MM-dd" placeholder="请选择" clearable></el-date-picker>
        </el-form-item>
      </div>
      <div v-if="msForm.genType === 2 && msForm.entryMethod === 2">
        <el-form-item class="span-row">
          <el-upload class="ms-upload" ref="msUpload" action="" :http-request="httpRequest" accept=".xlsx,.xls" :file-list="fileList" :multiple="false" drag :on-change="handleFileChange" :on-remove="handleFileRemove">
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">
              将文件拖到此处，或
              <em>点击上传</em>
            </div>
          </el-upload>
        </el-form-item>
      </div>
      <div v-if="msForm.genType === 2 && [2, 3].includes(msForm.entryMethod)">
        <el-form-item class="span-row" prop="cardNoStr" key="cardNoStr">
          <!--  @input="handleCardNoStr" -->
          <el-input class="ms-textarea" ref="msTextarea" v-model="msForm.cardNoStr" type="textarea" placeholder="请输入" resize="none" clearable :disabled="msForm.entryMethod === 2"></el-input>
        </el-form-item>
      </div>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
export default {
  name: 'ProductIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      visible: false,
      msForm: {
        genType: 1,
        entryMethod: 1,
        idCode: null,
        cardNoStart: null,
        cardNoEnd: null,
        num: null,
        cardType: 1,
        cardAmount: null,
        buyAmount: null,
        validDate: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', -1, 'years'),
        cardNoStr: ''
      },
      msRules: {
        genType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择卡号生成方式')
            },
            trigger: ['change', 'blur']
          }
        ],
        entryMethod: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择卡号生成方式')
            },
            trigger: ['change', 'blur']
          }
        ],
        idCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择卡号规则')
            },
            trigger: ['change', 'blur']
          }
        ],
        cardNoStart: [
          {
            required: true,
            validator: (rule, value, callback) => {
              this.$refs.msForm?.validateField('cardNoEnd')
              this.computeNum()
              return this.$msValidate.message(rule, value, callback, '请输入卡号起始值')
            },
            trigger: ['change', 'blur']
          }
        ],
        cardNoEnd: [
          {
            required: true,
            validator: (rule, value, callback) => {
              if (rule.required && (value === undefined || value === null || value.toString().length === 0)) {
                callback(new Error('请输入卡号终止值'))
              } else if (Number(value) < Number(this.msForm.cardNoStart)) {
                callback(new Error('卡号终止值不能小于起始值'))
              } else {
                this.computeNum()
                callback()
              }
            },
            trigger: ['change', 'blur']
          }
        ],
        num: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入数量')
            },
            trigger: ['change', 'blur']
          }
        ],
        cardType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择卡类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        cardAmount: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入卡面金额')
            },
            trigger: ['change', 'blur']
          }
        ],
        buyAmount: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入购买金额')
            },
            trigger: ['change', 'blur']
          }
        ],
        validDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入有效日期')
            },
            trigger: ['change', 'blur']
          }
        ],
        cardNoStr: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入卡号文本')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      cardRuleList: [],
      cardTypeOptions: CodeEnum.PECARD_TYPE_LIST,
      validDatePickerOptions: {
        disabledDate: time => {
          return time.getTime() < Date.now()
        }
      },
      fileList: []
    }
  },
  watch: {},
  computed: {},
  created() {
    this.getCardRuleList()
  },
  mounted() {},
  methods: {
    // 获取卡号规则列表
    getCardRuleList() {
      this.$msSystem.get(this.api + '/code/getRuleList-1', { paramType: '25' }, true, true, res => {
        this.cardRuleList = res.ruleList || []
      })
    },
    // 父组件调用
    setShow() {
      this.visible = true
      this.msForm = {
        genType: 1,
        entryMethod: 1,
        idCode: null,
        cardNoStart: null,
        cardNoEnd: null,
        num: null,
        cardType: 1,
        cardAmount: null,
        buyAmount: null,
        validDate: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', -1, 'years'),
        cardNoStr: ''
      }
      this.$nextTick(() => {
        this.$refs.msForm?.clearValidate()
      })
    },
    // 卡号生成方式变更回调
    handleGenTypeChange() {
      this.msForm.num = null
      if (this.msForm.genType === 1) {
        this.msForm.validDate = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', -1, 'years')
        document.removeEventListener('keydown', this.keydown)
      } else {
        this.msForm.validDate = ''
        if (this.msForm.entryMethod === 3) {
          document.addEventListener('keydown', this.keydown)
          this.$nextTick(() => {
            this.$refs.msTextarea?.focus()
          })
        }
      }
      this.$nextTick(() => {
        this.$refs.msForm?.clearValidate()
      })
    },
    // 录入方式变更回调
    handleEntryMethodChange() {
      if (this.msForm.entryMethod === 1) {
        document.removeEventListener('keydown', this.keydown)
      } else if (this.msForm.entryMethod === 2) {
        document.removeEventListener('keydown', this.keydown)
      } else {
        document.addEventListener('keydown', this.keydown)
        this.$nextTick(() => {
          this.$refs.msTextarea?.focus()
        })
      }
      this.$nextTick(() => {
        this.$refs.msForm?.clearValidate()
      })
    },
    // 计算数量赋值
    computeNum() {
      let num = BigNumber(this.msForm.cardNoEnd)
        .minus(BigNumber(this.msForm.cardNoStart))
        .plus(1)
        .toFixed(0)
      if (isNaN(num)) {
        num = '0'
      }
      this.msForm.num = num
    },
    // 文件上传
    httpRequest() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/generateExcelAnalysisUid-1',
        { fields: '' },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type === '00') {
            this.analyseFile(res.uid)
          } else {
            this.$msSystem.message(`${res.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 文件解析
    analyseFile(uid) {
      const fileData = new FormData()
      fileData.append('file', this.fileList[0]?.raw)
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.uploadFile(
        this.file + '/files/excelAnalysis?uid=' + uid,
        fileData,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type === '00') {
            // 解析excel表格返回值
            const cardNoList = []
            if (res.excelList.length) {
              const sheet1 = res.excelList[0]
              if (sheet1.length) {
                const targetKeys = []
                Object.entries(sheet1[0]).forEach(([key, value]) => {
                  if (value === '卡号') {
                    targetKeys.push(key)
                  }
                })
                if (targetKeys.length) {
                  const sheet1Data = sheet1.slice(1)
                  sheet1Data.forEach(d => {
                    targetKeys.forEach(key => {
                      if (d[key]) {
                        cardNoList.push(d[key])
                      }
                    })
                  })
                }
              }
            }
            this.msForm.cardNoStr = cardNoList.join('、')
          } else {
            this.$msSystem.message(`${res.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 处理文件状态变化（新增/移除文件时）
    handleFileChange(file, fileList) {
      // 始终只保留最新的一个文件（覆盖原有文件）
      // 当用户拖拽多个文件时，fileList 可能包含多个，这里截取只留最后一个
      this.fileList = fileList.slice(-1)
    },
    // 删除文件
    handleFileRemove(file, fileList) {
      this.fileList = fileList
      // 清空卡号
      this.msForm.cardNoStr = ''
    },
    // 扫码回调（键盘回车）
    keydown(e) {
      if (['Tab', 'Enter'].includes(e.key)) {
        e.preventDefault()
        const str = this.msForm.cardNoStr
        this.msForm.cardNoStr = !str ? '' : typeof str === 'string' && str.endsWith('、') ? str : str + '、'
      }
    },
    // 输入框禁止输入空格
    // handleCardNoStr(value) {
    //   this.msForm.cardNoStr = value.replace(/\s/g, '')
    // },
    // 确认提交
    confirm() {
      this.$refs.msForm.validate(val => {
        if (val) {
          const { genType, entryMethod, idCode, cardNoStart, num, cardType, cardAmount, buyAmount, validDate, cardNoStr } = this.msForm
          let data = {}
          if (genType === 1) {
            data = {
              genType,
              entryMethod: 1,
              idCode,
              num,
              cardType,
              cardAmount,
              buyAmount,
              validDate
            }
          } else {
            if (entryMethod === 1) {
              data = {
                genType,
                entryMethod,
                cardNoStart,
                num,
                cardType,
                cardAmount,
                buyAmount,
                validDate
              }
            } else {
              const cardNoList = cardNoStr
                .split('、')
                .map(e => e.trim())
                .filter(e => e)
              if (cardNoList.some(e => !/^[a-zA-Z0-9]*$/.test(e))) return this.$msSystem.message('请输入正确的卡号', 'error')
              data = {
                genType,
                entryMethod,
                cardType,
                cardAmount,
                buyAmount,
                validDate,
                cardNoList
              }
            }
          }
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/addOrModifyTjExamCard-1',
            data,
            true,
            true,
            res => {
              this.$store.commit('ROUTER_LOADING', false)
              if (res.type === '00') {
                if (res.returnList?.length) {
                  this.$emit('fail', res.returnList)
                } else {
                  this.$emit('refresh')
                }
              } else {
                this.$msSystem.message(res.mess, 'error')
              }
              this.visible = false
            },
            this.error
          )
        }
      })
    },
    // 取消
    cancel() {
      this.visible = false
      document.removeEventListener('keydown', this.keydown)
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {
    document.removeEventListener('keydown', this.keydown)
  }
}
</script>

<style lang="less" scoped>
.ms-form {
  padding: 10px;
  .span-row {
    display: block !important;
    /deep/ .el-form-item__content {
      display: block;
      .ms-textarea {
        width: 100% !important;
        .el-textarea__inner {
          height: 80px;
          overflow-y: auto !important;
        }
      }
      .ms-upload {
        .el-upload {
          width: 100%;
          .el-upload-dragger {
            width: 100%;
          }
        }
      }
    }
  }
}
</style>
