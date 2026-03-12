<template>
  <div class="credit-management-project-index">
    <div class="credit-management-project-index-top">
      <!-- 驳回原因 -->
      <div class="wake" v-if="msForm2.backReason">
        <i class="el-icon-info"></i>
        <div>驳回原因:{{ msForm2.backReason }}</div>
      </div>
      <!-- 表单 -->
      <el-form class="ms-form" key="msForm2" style="margin-top:10px" ref="msForm2" :model="msForm2" :rules="rules" label-position="right" @submit.native.prevent>
        <div>
          <!-- 减免类别 -->
          <el-form-item label-width="70px" label="减免类别" prop="drtsrt">
            <ms-select-simple ref="msSelectSimple" codeTypeCode="1029" @eventSimpleCodeChange="eventSimpleCodeChange" :innerWidth="200" :disabled="isUse"></ms-select-simple>
            <el-input style="display:none" v-model="msForm2.drtsrt" placeholder=""></el-input>
          </el-form-item>
          <!-- 减免方式 -->
          <el-form-item label-width="58px" label="减免方式">
            <el-radio-group class="ms-radio-group" v-model="msForm2.drtall" :disabled="isUse" @change="typeChange">
              <el-radio class="ms-radio" :label="0" border>金额减免</el-radio>
              <el-radio class="ms-radio" :label="1" border>折扣减免</el-radio>
              <el-radio class="ms-radio" :label="2" border>应收减免</el-radio>
              <el-radio class="ms-radio" :label="3" border>单项减免</el-radio>
              <el-radio class="ms-radio" :label="4" border>全免</el-radio>
            </el-radio-group>
          </el-form-item>
        </div>
        <div>
          <!-- 折扣率 -->
          <el-form-item label-width="70px" label="折扣率" prop="discountRate">
            <el-input class="ms-input ms-input-composite composite-select--prepend" style="width:100px !important" v-model="msForm2.discountRate" @input="eventCalculation" onkeyup="this.value=this.value.replace(/[^0-9.]/g,'').match(/^\d+(?:\.\d{0,2})?/);" :disabled="msForm2.drtall !== 1 || msForm2.drtall === 3 || isUse" placeholder="" @blur="fBlur(1)">
              <template slot="append">%</template>
            </el-input>
          </el-form-item>
          <!-- 减免金额 -->
          <el-form-item label-width="58px" label="减免金额">
            <el-input class="ms-input ms-input-composite composite-select--prepend" style="width:110px !important" onkeyup="this.value=this.value.replace(/[^0-9.]/g,'').match(/^\d+(?:\.\d{0,2})?/);" @input="eventCalculation" v-model="msForm2.jmAmount" :disabled="msForm2.drtall !== 0 || msForm2.drtall === 3 || isUse" placeholder="" @blur="fBlur(2)">
              <template slot="append">元</template>
            </el-input>
          </el-form-item>
          <!-- 应收金额 -->
          <el-form-item label-width="58px" label="应收金额">
            <el-input class="ms-input ms-input-composite composite-select--prepend" style="width:110px !important" v-model="msForm2.ysAmount" @input="eventCalculation" onkeyup="this.value=this.value.replace(/[^0-9.]/g,'').match(/^\d+(?:\.\d{0,2})?/);" :disabled="msForm2.drtall !== 2 || msForm2.drtall === 3 || isUse" placeholder="" @blur="fBlur(3)">
              <template slot="append">元</template>
            </el-input>
          </el-form-item>
        </div>
        <div>
          <!-- 备注 -->
          <el-form-item label-width="70px" label="备注">
            <el-input style="width: 769px !important" class="ms-textarea" :disabled="isUse" type="textarea" :rows="2" resize="none" v-model="msForm2.rmk" placeholder="" maxlength="100" clearable></el-input>
          </el-form-item>
        </div>
      </el-form>
      <!-- 显示的三项金额 -->
      <div class="show-amount-row">
        <span class="tip">协议金额</span>
        <span class="label">¥ {{ msForm2.xyAmount }}</span>
        <el-divider direction="vertical"></el-divider>
        <span class="tip">减免金额</span>
        <span class="label">¥ {{ msForm2.jmAmount }}</span>
        <el-divider direction="vertical"></el-divider>
        <span class="tip">应收金额</span>
        <span class="label">¥ {{ msForm2.ysAmount }}</span>
      </div>
    </div>
    <!-- 显示待减免项目表格 -->
    <div class="ms-assembly">
      <ms-subtitle title="待减免项目"></ms-subtitle>
    </div>
    <div class="credit-management-project-index-table">
      <el-form class="ms-form table-form" key="msForm" ref="tableForm" :model="tableForm" :rules="tableFormRules">
        <el-table ref="msTableRef" class="ms-table project-table" row-key="rid" height="100%" :data="showChgsubList" border stripe :cell-class-name="tableCellClassName" :row-class-name="setTableRowClassName" :cell-style="setCellStyle" @row-click="eventSelectionChange" highlight-current-row>
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
          </template>
          <el-table-column prop="chgitmName" header-align="center" align="left" label="收费项目"></el-table-column>
          <el-table-column prop="benchPrice" width="100" header-align="center" align="center" label="单价"></el-table-column>
          <el-table-column prop="cnum" width="100" header-align="center" align="center" label="数量"></el-table-column>
          <el-table-column prop="progAgreeAmount" width="100" header-align="center" align="center" label="协议金额"></el-table-column>
          <!-- 折扣率 -->
          <el-table-column prop="reduDiscnt" width="100" header-align="center" align="center" label="折扣率(%)">
            <template slot-scope="scope">
              <div class="ms-content">{{ scope.row.reduDiscnt }}</div>
              <el-form-item style="display:none !important" :prop="'showChgsubList.' + scope.$index + '.reduDiscnt'" :rules="tableFormRules.reduDiscnt" label-width="0">
                <el-input style="width:50px !important" class="ms-input cell-input" placeholder="请输入" v-model.trim="scope.row.reduDiscnt" @blur="eventInputBlur(scope.row, 1, $event)" @input="EventInputChange(scope.row, 1)" @keyup.enter="eventInputBlur(scope.row, 1, $event)"></el-input>
              </el-form-item>
            </template>
          </el-table-column>
          <!-- 减免金额 -->
          <el-table-column prop="reduAmount" width="100" header-align="center" align="center" label="减免金额">
            <template slot-scope="scope">
              <div class="ms-content">{{ scope.row.reduAmount }}</div>
              <el-form-item style="display:none !important" :prop="'showChgsubList.' + scope.$index + '.reduAmount'" :rules="tableFormRules.reduAmount" label-width="0">
                <el-input style="width:50px !important" class="ms-input cell-input" placeholder="请输入" v-model.trim="scope.row.reduAmount" @input="EventInputChange(scope.row, 2)" @blur="eventInputBlur(scope.row, 2, $event)" @keyup.enter="eventInputBlur(scope.row, 2, $event)"></el-input>
              </el-form-item>
            </template>
          </el-table-column>
          <!-- 应收金额 -->
          <el-table-column prop="amoutReceivable" width="100" header-align="center" align="center" label="应收金额">
            <template slot-scope="scope">
              <div class="ms-content">{{ scope.row.amoutReceivable }}</div>
              <el-form-item style="display:none !important" :prop="'showChgsubList.' + scope.$index + '.amoutReceivable'" :rules="tableFormRules.amoutReceivable" label-width="0">
                <el-input style="width:50px !important" class="ms-input cell-input" placeholder="请输入" v-model.trim="scope.row.amoutReceivable" @blur="eventInputBlur(scope.row, 3, $event)" @input="EventInputChange(scope.row, 3)" @keyup.enter="eventInputBlur(scope.row, 3, $event)"></el-input>
              </el-form-item>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
    </div>
  </div>
</template>

<script>
import BigNumber from 'bignumber.js'
export default {
  name: 'CreditManagementProjectIndex',
  props: {
    checklist: { type: Array, defaul: () => [] }, //项目列表
    tabType: { type: String, value: '' },
    settMethod: { type: Number, value: '' } //减免方式
  },
  data() {
    return {
      api: this.$store.state.api,
      msForm2: {
        chgdhxId: '',
        bhkId: '',
        rid: '',
        bhkList: [],
        drtsrt: '',
        drtall: 0,
        discountRate: '100',
        rmk: '',
        xyAmount: '0.00',
        jmAmount: '0.00',
        ysAmount: '0.00',
        backReason: '',
        crpdrt: 0
      },
      tableForm: {
        showChgsubList: []
      },
      bhkObj: {},
      isUse: false,
      showChgsubList: [],
      rules: {
        drtsrt: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择类别')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      selectRow: {},
      tableFormRules: {
        reduDiscnt: [
          // {
          //   validator: (rule, value, callback) => {
          //     if (parseFloat(value) < 0 || parseFloat(value) > 100) {
          //       return callback(new Error('折扣率大于0小于100'))
          //     }
          //     callback()
          //   },
          //   trigger: ['blur', 'change'],
          // },
        ],
        reduAmount: [
          // {
          //   validator: (rule, value, callback) => {
          //     if (parseFloat(value) < 0) {
          //       return callback(new Error('减免金额大于0'))
          //     }
          //     callback()
          //   },
          //   trigger: ['blur', 'change'],
          // },
        ],
        amoutReceivable: [
          {
            validator: (rule, value, callback) => {
              if (parseFloat(value) < 0) {
                return callback(new Error('应收金额大于0'))
              }
              callback()
            },
            trigger: ['blur', 'change']
          }
        ]
      },
      changeData: {} //记住上一次改变的状态
    }
  },
  watch: {
    checklist: {
      handler(newVal) {
        this.selectRow = {}
        this.showChg(newVal)
      },
      deep: true
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  mounted() {
    document.addEventListener('keydown', this.keyDown)
  },
  methods: {
    // 监听esc按键按下
    keyDown(event) {
      if (event.keyCode !== 27) return
      this.$refs.tableForm &&
        this.$refs.tableForm.validate(val => {
          if (!val) {
            const index = this.showChgsubList.findIndex(item => {
              return item.rid === this.changeData.rid
            })
            this.showChgsubList.splice(index, 1, this.changeData)
          }
        })
    },
    //提交减免信息
    submitForm() {
      if (this.msForm2.jmAmount === '0.00') {
        return this.$msSystem
          .windowTop()
          .vm.$confirm('总减免金额不能为0!', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: false, cancelButtonText: '', closeOnClickModal: false, type: 'warning' })
          .then(() => {})
      }
      this.$refs.tableForm.validate(val => {
        if (!val) return
        if (this.routerLoading) return
        this.$store.commit('ROUTER_LOADING', true)
        const arr = []
        this.showChgsubList.forEach(item => {
          arr.push({
            ...item,
            reduDiscnt: new BigNumber(item.reduDiscnt).div(100).toFixed(2)
          })
        })
        const params = {
          rid: this.msForm2.rid,
          bhkId: this.msForm2.bhkId,
          chgdhxId: this.msForm2.chgdhxId,
          drtsrt: this.msForm2.drtsrt,
          crpdrt: this.msForm2.crpdrt,
          drtall: this.msForm2.drtall,
          rmk: this.msForm2.rmk,
          reduceTjBhkchgList: arr
        }
        this.$msSystem.postJson(
          this.api + '/npe/submitReduceItems-1',
          params,
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') {
              return this.$msSystem.message(data.mess, 'error')
            }
            this.$msSystem.message(data.mess, 'success')
            this.$parent.setLayoutActionList({ tj: true, chex: true })
            this.$parent.personalList([])
            this.$emit('reLoad', data.rid)
          },
          err => {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(err.mess, 'error')
          }
        )
      })
    },
    //撤销

    revoke() {
      this.$msSystem.post(
        this.api + '/npe/revokeSubmitRelief-1',
        {
          rid: this.msForm2.rid,
          bhkId: this.msForm2.bhkId,
          chgdhxId: this.msForm2.chgdhxId
        },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message(data.mess, 'success')
            this.isUse = false
            this.$parent.setLayoutActionList({ tj: false, chex: true })
            // this.$parent.layoutActionList = [
            //   { name: 'xz', disabled: false },
            //   { name: 'tj', disabled: false },
            //   { name: 'chex', disabled: true },
            // ]
            this.$parent.personalList([])
            this.$emit('reLoad')
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        }
      )
    },
    // 过滤出更改的项目
    filterSelectProject() {
      let selectArr = []
      this.showChgsubList.forEach(item => {
        this.bhkObj.reduceTjBhkchgList.forEach(it => {
          if (item.rid === it.rid) {
            if (item.amoutReceivable !== it.amoutReceivable || item.reduAmount !== it.reduAmount || item.reduDiscnt !== it.reduDiscnt) {
              selectArr.push(item)
            }
          }
        })
      })
      selectArr = JSON.parse(JSON.stringify(selectArr))
      selectArr.forEach(item => {
        item.reduDiscnt = new BigNumber(item.reduDiscnt).div(100).toFixed(2)
      })
      return selectArr
    },
    // 计算
    eventCalculation() {
      //  协议金额（合计）*折扣率=应收金额
      if (this.showChgsubList.length === 0) {
        return
      }
      if (this.msForm2.drtall === 1) {
        this.msForm2.discountRate = isNaN(this.msForm2.discountRate) ? '0.00' : this.msForm2.discountRate
        // if (this.msForm2.discountRate !== '' && parseFloat(this.msForm2.discountRate) > 100) {
        //   this.msForm2.discountRate = 100
        // }
        this.msForm2.ysAmount = new BigNumber(this.msForm2.xyAmount).times(new BigNumber(this.msForm2.discountRate || 0).div(100)).toFixed(2)
        this.msForm2.jmAmount = new BigNumber(this.msForm2.xyAmount).minus(this.msForm2.ysAmount).toFixed(2)
      }
      if (this.msForm2.drtall === 0) {
        this.msForm2.jmAmount = isNaN(this.msForm2.jmAmount) ? '' : this.msForm2.jmAmount

        // if (this.msForm2.jmAmount !== '' && parseFloat(this.msForm2.jmAmount) > this.msForm2.xyAmount) {
        //   this.msForm2.jmAmount = this.msForm2.xyAmount
        // }
        this.msForm2.ysAmount = new BigNumber(this.msForm2.xyAmount).minus(this.msForm2.jmAmount || 0).toFixed(2)
        if (parseFloat(this.msForm2.ysAmount) < 0) {
          this.msForm2.ysAmount = '0.00'
          this.msForm2.jmAmount = this.msForm2.xyAmount
        }

        const a = new BigNumber(this.msForm2.jmAmount || 0).div(this.msForm2.xyAmount)
        const b = new BigNumber(1).minus(a)
        this.msForm2.discountRate = b.times(100).toFixed(2)
      }

      if (this.msForm2.drtall === 2) {
        this.msForm2.ysAmount = isNaN(this.msForm2.ysAmount) ? '' : this.msForm2.ysAmount

        // if (this.msForm2.ysAmount !== '' && parseFloat(this.msForm2.ysAmount) > this.msForm2.xyAmount) {
        //   this.msForm2.ysAmount = this.msForm2.xyAmount
        // }

        this.msForm2.discountRate = new BigNumber(this.msForm2.ysAmount || 0)
          .div(this.msForm2.xyAmount)
          .times(100)
          .toFixed(2)

        this.msForm2.jmAmount = new BigNumber(this.msForm2.xyAmount).minus(this.msForm2.ysAmount || 0).toFixed(2)
      }
      this.tableEventCalculation()
    },
    // 表格计算
    tableEventCalculation() {
      if (this.showChgsubList.length === 1) {
        this.showChgsubList[0].amoutReceivable = this.msForm2.ysAmount
        this.showChgsubList[0].reduAmount = this.msForm2.jmAmount
        this.showChgsubList[0].reduDiscnt = this.msForm2.discountRate
        return
      }
      this.showChgsubList.forEach(item => {
        item.amoutReceivable = new BigNumber(+item.progAgreeAmount || 0).times(new BigNumber(this.msForm2.discountRate || 0).div(100)).toFixed(2)
        item.reduAmount = new BigNumber(+item.progAgreeAmount || 0).minus(item.amoutReceivable || 0).toFixed(2)
        item.reduDiscnt = +item.progAgreeAmount == 0 ? '0.00' : this.msForm2.discountRate ? new BigNumber(this.msForm2.discountRate).toFixed(2) : '0.00'
      })
      if (this.showChgsubList.length > 1) {
        let totalAmoutReceivable = 0
        this.showChgsubList.forEach((item, index) => {
          totalAmoutReceivable = new BigNumber(totalAmoutReceivable || 0).plus(+item.amoutReceivable || 0).toFixed(2)
        })
        const totalReduAmount = new BigNumber(+this.msForm2.ysAmount || 0).minus(+totalAmoutReceivable || 0).toFixed(2)
        // 有小数位补位
        const lastObj = this.showChgsubList.find(e => +e.progAgreeAmount != 0)
        lastObj.amoutReceivable = new BigNumber(+lastObj.amoutReceivable || 0).plus(+totalReduAmount || 0).toFixed(2)
        lastObj.reduAmount = new BigNumber(+lastObj.progAgreeAmount || 0).minus(lastObj.amoutReceivable || 0).toFixed(2)
        lastObj.reduDiscnt = new BigNumber(lastObj.amoutReceivable || 0)
          .div(lastObj.progAgreeAmount || 0)
          .times(100)
          .toFixed(2)
        if (isNaN(lastObj.reduDiscnt)) {
          lastObj.reduDiscnt = 0.0
        }
      }
    },
    // 个人收费
    showChg(chgList) {
      this.msForm2.drtsrt = ''
      this.$refs.msSelectSimple.setEchoCodeNo(null)
      this.msForm2.drtall = 0
      this.msForm2.rmk = ''
      this.msForm2.discountRate = '100.00'
      this.msForm2.xyAmount = '0.00'
      this.msForm2.jmAmount = '0.00'
      this.msForm2.ysAmount = '0.00'
      this.msForm2.bhkId = ''
      this.msForm2.chgdhxId = ''
      this.msForm2.backReason = ''
      this.msForm2.rid = ''
      this.showChgsubList = []
      this.bhkObj = {}
      this.$nextTick(() => {
        this.$refs.msForm2.clearValidate()
      })
      this.msForm2.bhkList = JSON.parse(JSON.stringify(chgList))
      if (this.msForm2.bhkList.length > 0) {
        this.bhkObj = this.msForm2.bhkList[0]
        this.isUse = this.bhkObj.drtctg == 1 || this.bhkObj.drtctg == 0 ? true : false
        if (this.bhkObj.drtsrt) {
          this.$refs.msSelectSimple.setEchoCodeNo(this.bhkObj.drtsrt)
          this.msForm2.drtsrt = this.bhkObj.drtsrt
        }
        if (this.bhkObj.drtall) {
          this.msForm2.drtall = this.bhkObj.drtall
        }
        this.msForm2.crpdrt = this.bhkObj.crpdrt
        if (this.bhkObj.rmk) {
          this.msForm2.rmk = this.bhkObj.rmk
        }
        if (this.bhkObj.backReason) {
          this.msForm2.backReason = this.bhkObj.backReason
        }
        if (this.bhkObj.rid) {
          this.msForm2.rid = this.bhkObj.rid
        }
        if (this.bhkObj.bhkId) {
          this.msForm2.bhkId = this.bhkObj.bhkId
        }
        if (this.bhkObj.chgdhxId) {
          this.msForm2.chgdhxId = this.bhkObj.chgdhxId
        }
        this.bhkObj.reduceTjBhkchgList &&
          this.bhkObj.reduceTjBhkchgList.forEach(item => {
            this.msForm2.xyAmount = new BigNumber(this.msForm2.xyAmount).plus(item.progAgreeAmount || 0).toFixed(2)

            this.msForm2.jmAmount = new BigNumber(this.msForm2.jmAmount).plus(item.reduAmount || 0).toFixed(2)

            this.msForm2.ysAmount = new BigNumber(this.msForm2.ysAmount).plus(item.amoutReceivable || 0).toFixed(2)

            item.reduDiscnt = new BigNumber(item.reduDiscnt).times(100).toFixed(2)
          })
        this.msForm2.discountRate = this.bhkObj.reduceTjBhkchgList
          ? new BigNumber(this.msForm2.ysAmount)
              .div(this.msForm2.xyAmount)
              .times(100)
              .toFixed(2)
          : '100.00'
        this.msForm2.discountRate = isNaN(this.msForm2.discountRate) ? '0.00' : this.msForm2.discountRate
        this.showChgsubList = this.bhkObj.reduceTjBhkchgList && JSON.parse(JSON.stringify(this.bhkObj.reduceTjBhkchgList))
        this.tableForm.showChgsubList = this.showChgsubList
      }
    },
    // 输入框隐藏
    eventInputBlur(row, type, event) {
      switch (type) {
        case 1:
          row.reduDiscnt = row.reduDiscnt ? new BigNumber(row.reduDiscnt).toFormat(2) : '0.00'
          break
        case 2:
          row.reduAmount = row.reduAmount ? new BigNumber(row.reduAmount).toFormat(2) : '0.00'
          break
        case 3:
          row.amoutReceivable = row.amoutReceivable ? new BigNumber(row.amoutReceivable).toFormat(2) : '0.00'
          break
      }
      // event.currentTarget.parentElement.style.display = 'none'
      // event.currentTarget.parentElement.previousElementSibling.style.display = 'block'
    },
    // 表格单元格输入事件
    EventInputChange(row, type) {
      switch (type) {
        case 1:
          row.reduDiscnt = isNaN(parseFloat(row.reduDiscnt)) ? '' : row.reduDiscnt.match(/^\d+(?:\.\d{0,2})?/).toString()
          row.amoutReceivable = new BigNumber(row.progAgreeAmount).times(new BigNumber(row.reduDiscnt || 0).div(100)).toFixed(2)
          row.reduAmount = new BigNumber(row.progAgreeAmount).minus(row.amoutReceivable).toFixed(2)
          break
        case 2:
          row.reduAmount = isNaN(parseFloat(row.reduAmount)) ? '' : row.reduAmount.match(/^\d+(?:\.\d{0,2})?/).toString()
          row.amoutReceivable = new BigNumber(row.progAgreeAmount).minus(row.reduAmount || 0).toFixed(2)
          row.reduDiscnt = new BigNumber(1)
            .minus(new BigNumber(row.reduAmount || 0).div(row.progAgreeAmount))
            .times(100)
            .toFixed(2)
          break
        case 3:
          row.amoutReceivable = isNaN(parseFloat(row.amoutReceivable)) ? '' : row.amoutReceivable.match(/^\d+(?:\.\d{0,2})?/).toString()
          row.reduDiscnt = new BigNumber(row.amoutReceivable || 0)
            .div(row.progAgreeAmount)
            .times(100)
            .toFixed(2)

          row.reduAmount = new BigNumber(row.progAgreeAmount).minus(row.amoutReceivable || 0).toFixed(2)
          break
      }
      this.msForm2.xyAmount = '0.00'
      this.msForm2.jmAmount = '0.00'
      this.msForm2.ysAmount = '0.00'
      this.showChgsubList.forEach(it => {
        this.msForm2.xyAmount = new BigNumber(this.msForm2.xyAmount).plus(it.progAgreeAmount || 0).toFixed(2)

        this.msForm2.jmAmount = new BigNumber(this.msForm2.jmAmount).plus(it.reduAmount || 0).toFixed(2)

        this.msForm2.ysAmount = new BigNumber(this.msForm2.ysAmount).plus(it.amoutReceivable || 0).toFixed(2)
        this.msForm2.discountRate = new BigNumber(this.msForm2.ysAmount)
          .div(this.msForm2.xyAmount)
          .times(100)
          .toFixed(2)
      })
      this.msForm2.discountRate = isNaN(this.msForm2.discountRate) ? '0.00' : this.msForm2.discountRate
      this.$refs.tableForm.validate(val => {
        if (!val) return
        this.changeData = JSON.parse(JSON.stringify(row))
      })
    },
    tableCellClassName({ row, column, rowIndex, columnIndex }) {
      row.index = rowIndex
      column.index = columnIndex
    },
    //失去焦点
    fBlur(type) {
      switch (type) {
        case 1:
          this.msForm2.discountRate = this.msForm2.discountRate ? new BigNumber(this.msForm2.discountRate).toFixed(2) : '0.00'
          break
        case 2:
          this.msForm2.jmAmount = this.msForm2.jmAmount ? new BigNumber(this.msForm2.jmAmount).toFixed(2) : '0.00'
          break
        case 3:
          this.msForm2.ysAmount = this.msForm2.ysAmount ? new BigNumber(this.msForm2.ysAmount).toFixed(2) : '0.00'
          break
      }
    },
    // 获取减免类别----码表
    eventSimpleCodeChange() {
      this.msForm2.drtsrt = this.$refs.msSelectSimple.getSimpleCode() ? this.$refs.msSelectSimple.getSimpleCode().codeNo : ''
    },
    // 设置表格斑马格样式和添加下标属性
    setTableRowClassName({ row, rowIndex }) {
      row.index = rowIndex
    },
    // 设置选中行的样式
    setCellStyle({ rowIndex }) {
      if (rowIndex === this.selectRow.index) {
        return { background: 'rgba(255, 212, 121, 1) !important' }
      }
    },
    // 获取选中行的数据
    eventSelectionChange(row, column, event) {
      if (this.msForm2.drtall !== 3 || this.isUse) {
        this.selectRow = {}
        return
      }
      if (this.selectRow && this.selectRow.index === row.index) {
        return
      }

      this.$refs.tableForm.validate(val => {
        if (!val) return
        const contentElemt = document.getElementsByClassName('project-table')[0].querySelectorAll('.ms-content')
        const inputElemt = document.getElementsByClassName('project-table')[0].querySelectorAll('.el-form-item')
        contentElemt.forEach(item => {
          item.style.display = 'block'
        })
        inputElemt.forEach(item => {
          item.style.cssText = 'display:none !important'
        })

        const box = event.currentTarget
        const div = box.querySelectorAll('.ms-content')
        const input = box.querySelectorAll('.el-form-item')
        div.forEach(item => {
          item.style.display = 'none'
        })
        input.forEach(item => {
          item.style.cssText = 'display:block !important'
        })
        input[0].querySelector('input').focus()
        this.selectRow = row
      })
    },
    // 减免方式切换
    typeChange(val) {
      // 切换减免方式的时候，判断一下是否有单项减免验证不通过的，有则不允许切换
      if (val !== 3) {
        this.$refs.tableForm &&
          this.$refs.tableForm.validate(val => {
            if (!val) {
              this.msForm2.drtall = 3 //定住减免单项减免
              return
            }
            this.selectRow = {} //清除选中行，取消所有表单显示
            const contentElemt = document.getElementsByClassName('project-table')[0].querySelectorAll('.ms-content')
            const inputElemt = document.getElementsByClassName('project-table')[0].querySelectorAll('.el-form-item')
            contentElemt.forEach(item => {
              item.style.display = 'block'
            })
            inputElemt.forEach(item => {
              item.style.cssText = 'display:none !important'
            })
          })
      }
      if (val === 4) {
        this.msForm2.jmAmount = this.msForm2.xyAmount
        this.msForm2.ysAmount = '0.00'
        this.msForm2.discountRate = '0.00'
        this.tableEventCalculation()
      }
    }
  },
  beforeDestroy() {
    document.removeEventListener('keydown', this.keyDown)
  }
}
</script>

<style lang="less" scoped>
.credit-management-project-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-top {
    padding: 0 0 8px;
    background: var(--pageBackGroundColor);
    border-bottom: 1px solid #c6cfde;
    .wake {
      display: flex;
      align-items: center;
      padding: 7px 12px;
      background: #f4f9ff;
      box-shadow: 0 1px 8px 0 rgba(195, 212, 231, 0.7);
      i {
        font-size: 16px;
        color: #0060ff;
      }
      div {
        margin-left: 6px;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
        font-size: 12px;
        font-weight: 400;
        line-height: 16px;
        color: #004bc7;
      }
    }
    &-fee {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 16px;
      font-weight: 500;
      line-height: 12px;
      color: #5068a1;
    }
    &-unit {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: 600;
      line-height: 12px;
      color: #22548c;
      text-align: left;
    }
    &-normal {
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      line-height: 12px;
      text-align: left;
    }
    .el-divider el-divider--vertical {
      margin: 0 12px;
    }
  }
  &-title {
    height: 30px;
    padding: 0 12px;
    font-size: 12px;
    line-height: 30px;
    background: #fff;
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1), 0 -1px 0 0 #d3dce6 inset;
    &-span {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-weight: 500;
      color: #3953b3;
    }
  }
  &-table {
    flex: 1;
    height: 0;
    .table-form {
      width: 100%;
      height: 100%;
      /deep/ .el-form-item__error {
        width: auto !important;
        min-width: 0 !important;
      }
    }
  }
}
.show-amount-row {
  padding-left: 20px;
  .tip {
    margin-right: 6px;
    color: #22548c;
  }
  .label {
    color: #de4b4b;
  }
}
.select-crpt-select {
  width: 374px !important;
  &-popper {
    min-width: 340px !important;
    .select-crpt-select-list-no {
      font-weight: 400;
      line-height: 30px;
      color: #999;
      text-align: center !important;
      text-align: left;
      .el-icon-warning {
        color: #faad14;
      }
    }
    .el-select-dropdown__list .el-select-dropdown__item.hover {
      color: #3953b3 !important;
      background: #e9f3ff !important;
    }
  }
}
.select-payType-select {
  width: 123px !important;
  &-popper {
    min-width: 123px !important;
    .el-select-dropdown__list .el-select-dropdown__item.hover {
      color: #3953b3 !important;
      background: #e9f3ff !important;
    }
  }
}
/deep/ .cell-input {
  .el-input__inner {
    height: 20px !important;
  }
}
</style>

<style lang="less">
.el-input-group__append .el-button span {
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
  font-size: 12px;
  color: #202937;
}
.calculator-amount {
  width: 32px;
  height: 12px;
  font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
  font-size: 16px;
  font-weight: 500;
  line-height: 12px;
  color: #5068a1;
  text-align: right;
}
.el-divider--vertical {
  margin: 0 12px;
}
.ms-button-operation-32 {
  height: 28px !important;
  margin-left: 3px;
}
</style>
