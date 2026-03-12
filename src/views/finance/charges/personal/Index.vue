<template>
  <div class="finance-charges-personal-index">
    <div class="finance-charges-personal-index-search">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" submit.native.prevent>
        <el-form-item label-width="70px" label="付费方式">
          <el-radio-group class="ms-radio-group" v-model="msForm.settMethod" @change="clear">
            <el-radio class="ms-radio" label="2">预付费</el-radio>
            <el-radio class="ms-radio" label="1">后付费</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label-width="70px" label="体检编号" prop="bhkCode">
          <el-input style="width: 256px !important" class="ms-input" v-model="msForm.bhkCode" placeholder="" maxlength="50" clearable @keyup.enter.native="getList"></el-input>
        </el-form-item>
        <el-form-item label-width="70px" label="体检类型" prop="peType">
          <ms-select-business-multiple ref="peTypeRef" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="256" clearable @eventChange="eventPetypeChange()"></ms-select-business-multiple>
        </el-form-item>
        <el-form-item label-width="70px" label="企业名称" prop="crptId">
          <unit-index ref="crptRef" @eventCrptChange="eventCrptChange" :inner-width="256"></unit-index>
        </el-form-item>
        <el-form-item label-width="70px" label="体检套餐" prop="bhkschIdList">
          <!-- <select-medical-plan-index ref="planRef" v-model="msForm.bhkschIdList" :ginsengInfo="ginsengInfo"></select-medical-plan-index> -->
          <HealthPackageChooseIndex :innerWidth="252" :crptIdList="[msForm.crptId]" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
        </el-form-item>
        <el-form-item label-width="70px" label="登记日期">
          <select-medical-date-index v-model="msForm.rcdDateArr" :reduceDay="reduceDay"></select-medical-date-index>
        </el-form-item>
      </el-form>
      <div class="ms-assembly finance-charges-personal-index-search-button">
        <el-button class="ms-button ms-button-operation-32" @click="getList">
          <i class="el-icon-search"></i>
          检索
        </el-button>
      </div>
    </div>
    <div class="finance-charges-personal-index-table" :style="tableHeight">
      <el-table class="ms-table" style="width: 100%" height="100%" row-key="rid" :data="newTableList" border stripe @row-click="rowClick" highlight-current-row>
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
        </template>
        <el-table-column prop="rid" width="39" align="center" :resizable="false">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="checked" @change="addPerson(scope.row)" :label="scope.row.rid">{{ scope.row.bhkCode }}</el-checkbox>
          </template>
        </el-table-column>
        <el-table-column prop="bhkCode" width="135" header-align="center" align="center" label="体检编号" show-overflow-tooltip></el-table-column>
        <el-table-column prop="emp.personName" header-align="center" align="center" label="人员姓名" show-overflow-tooltip></el-table-column>
      </el-table>
      <el-pagination class="ms-pagination" v-if="allPersonList.length" @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>共 {{ total }} 条</span>
        <!--   -->
      </el-pagination>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import UnitIndex from '../../../../components/system/unit/Index'
export default {
  name: 'FinanceChargesPersonalIndex',
  props: {
    boxTabHeight: {
      type: Number,
      value: 0
    }
  },
  components: { UnitIndex },
  data() {
    return {
      api: this.$store.state.api,
      infoKey: 1,
      msForm: {
        settMethod: '2',
        bhkCode: '',
        bhkschIdList: [],
        peType: [],
        crptId: '',
        rcdDateArr: {
          dateStart: '',
          dateEnd: ''
        }
      },
      reduceDay: -1,
      ginsengInfo: {
        peType: [],
        crptId: ''
      },
      checked: [],
      checkList: [],
      personList: [],
      searchHeight: 0,
      allPersonList: [],
      pageSize: 30,
      currentPage: 1,
      total: 0,
      selectRow: null,
      minday: {
        '1': 0,
        '2': 7,
        '3': 30
      },
      ifUsePecard: false
    }
  },
  watch: {
    'msForm.settMethod'(newVal) {
      this.$emit('getSettMethod', newVal)
    },
    'msForm.peType'(newVal) {
      this.ginsengInfo.peType = newVal
    },
    'msForm.crptId'(newVal) {
      this.ginsengInfo.crptId = newVal
    }
  },

  created() {
    new Promise((res, rej) => {
      this.$msApiCache.parameterCacheValue(this, 'CHARGE_DEFAULT_RCD_DATE', parameterValue => {
        if (parameterValue) {
          this.reduceDay = this.minday[parameterValue + '']
        }
        res(true)
      })
    }).then(() => {
      this.getChargesPerson()
    })
  },
  computed: {
    tableHeight() {
      return `height: calc(100% - ${this.searchHeight + this.boxTabHeight + 1}px )`
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    newTableList() {
      const newPersonList = []
      this.personList.map(e => {
        const index = this.checkList.findIndex(e1 => e1.rid === e.rid)
        if (index === -1) {
          newPersonList.push(e)
        }
      })
      return newPersonList.concat(this.checkList).sort(this.compare('selected', 'bhkCode'))
    }
  },
  mounted() {
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('finance-charges-personal-index-search'), (offsetWidth, offsetHeight) => (this.searchHeight = offsetHeight))

    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.$refs.peTypeRef && this.$refs.peTypeRef.setDataList(data)
    })
    // 是否是用体检卡
    this.$msApiCache.parameterCacheValue(this, 'IF_NEED_USE_TJK', data => {
      this.ifUsePecard = data == '1'
    })
  },
  methods: {
    //选择体检套餐点击确认回调事件
    chooseHealthPackage(checkData) {
      this.msForm.bhkschIdList = checkData.map(i => i.rid)
    },
    eventCrptChange() {
      const crpt = this.$refs.crptRef.getCrpt()
      this.msForm.crptId = crpt ? crpt.rid : ''
    },
    // 清空
    clear() {
      this.currentPage = 1
      this.checked = []
      this.checkList = []
      this.personList = []
      this.allPersonList = []
      this.$set(this.msForm, 'bhkCode', '')
      // this.$set(this.msForm, 'crptId', '')
      // this.$refs.crptRef.setEchoCrptId('')
      // this.$set(this.msForm, 'bhkschIdList', [])
      // this.$refs.planRef.setPackageRid([])
      // this.$set(this.msForm, 'peType', [])
      // this.$refs.peTypeRef.setEchoDataKeyList([])
      // this.msForm.rcdDateArr.dateStart = ''
      // this.msForm.rcdDateArr.dateEnd = ''
      this.$emit('personalList', this.checkList)
    },
    // 点击时间
    rowClick(row) {
      this.selectRow = row
      this.$emit('currentSelect', row)
    },
    getList() {
      this.currentPage = 1
      this.getChargesPerson()
    },
    getCurrentPageData(currentPage) {
      if (this.routerLoading) return
      this.currentPage = currentPage
      this.getChargesPerson()
    },
    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.peTypeRef && this.$refs.peTypeRef.getDataList()
      this.msForm.peType = arr.map(e => e.key)
    },
    // 列表查询
    getChargesPerson() {
      let data = {}
      if (this.msForm.bhkCode) {
        data.bhkCode = this.msForm.bhkCode
        data.settMethod = this.msForm.settMethod
      } else {
        data = JSON.parse(JSON.stringify(this.msForm))
        data.peTypeList = data.peType
        delete data.peType
        if (data.rcdDateArr.dateStart) {
          data.rcdDateStart = data.rcdDateArr.dateStart
        }
        if (data.rcdDateArr.dateEnd) {
          data.rcdDateEnd = data.rcdDateArr.dateEnd
        }
        delete data.rcdDateArr
        if (this.verifyIsBlank(data.bhkCode)) {
          delete data.bhkCode
        }
      }
      data.currentPage = this.currentPage
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getMainBhkList-1', data, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.allPersonList = data.bhkList || []
        this.total = data.count
        this.pageSize = data.pageSize
        this.personList = this.allPersonList.slice(0, this.pageSize)
        if (JSON.stringify(this.selectRow) !== 'null') {
          const res = data.bhkList.find(e => e.rid === this.selectRow.rid)
          if (!res) {
            this.selectRow = null
            this.$emit('currentSelect', null)
          }
        }
        if (!this.verifyIsBlank(this.msForm.bhkCode) && data.bhkList.length === 0) {
          this.isclearchgdhxcod = false
          this.$msSystem.message('未查询到人员信息', 'warning')
        } else {
          this.isclearchgdhxcod = true
        }
        this.allPersonList.forEach(item => {
          item.selected = '1'
        })
        // 数组合并
        if (!this.verifyIsBlank(this.checkList)) {
          this.checkList.forEach(check => {
            const index = this.personList.findIndex(item => {
              return item.rid === check.rid
            })
            if (index < 0) {
              check.selected = '2'
              this.personList.push(check)
            } else {
              this.personList[index].selected = '2'
            }
          })
        }
        if (!this.verifyIsBlank(this.msForm.bhkCode) && !this.verifyIsBlank(this.personList)) {
          const index = this.personList.findIndex(item => {
            return item.bhkCode === this.msForm.bhkCode
          })
          // 添加到选中列表
          if (index >= 0 && this.personList[index].selected === '1') {
            this.personList[index].selected = '2'
            if (this.checked.indexOf(this.personList[index].rid) < 0) {
              this.checked.push(this.personList[index].rid)
            }
            const index2 = this.checkList.findIndex(item => {
              return item.bhkCode === this.msForm.bhkCode
            })
            if (index2 < 0) {
              this.getChargesPersonDetail(this.personList[index], true)
            } else {
              if (!this.verifyIsBlank(this.msForm.bhkCode) && this.isclearchgdhxcod) {
                this.msForm.bhkCode = ''
              }
            }
          } else {
            if (!this.verifyIsBlank(this.msForm.bhkCode) && this.isclearchgdhxcod) {
              this.msForm.bhkCode = ''
            }
          }
        } else {
          if (!this.verifyIsBlank(this.msForm.bhkCode) && this.isclearchgdhxcod) {
            this.msForm.bhkCode = ''
          }
        }
        // 排序
        this.infoKey++
        // this.personList.sort(this.compare('selected', 'bhkCode'))
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    reloadGetInfo() {
      if (this.checkList.length > 0) {
        this.$emit('personalList', [...this.checkList])
      }
    },
    // 详情
    getChargesPersonDetail(person, ifClear) {
      const params = { bhkRid: person.rid, settMethod: this.msForm.settMethod }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getMainBhk-1',
        params,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$set(person, 'chgsubList', this.dealDetail(data.bhkchgList, person.peType))
            if (this.ifUsePecard && this.msForm.settMethod == '2') {
              this.$set(person, 'examCardExpList', data.examCardExpList || [])
            }
            this.checkList.push(person)
            this.$emit('personalList', this.checkList)
            if (ifClear && !this.verifyIsBlank(this.msForm.bhkCode)) {
              this.msForm.bhkCode = ''
            }
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 数据处理
    dealDetail(bhkchgList, peType) {
      const chgsubList = []
      if (this.verifyIsBlank(bhkchgList)) return chgsubList
      bhkchgList.forEach(item => {
        chgsubList.push({
          chgitmId: item.basicChgitm.rid,
          bhkchgId: item.rid,
          chgitmName: item.basicChgitm.chgitmName,
          benchPrice: item.benchPrice, //原价
          cnum: item.cnum, // 数量
          amoutReceivable: item.amoutReceivable, // 应收金额
          reduAmount: item.reduAmount, // 减免金额
          agreeAmount: item.progAgreeAmount, //套餐协议金额
          reduDiscnt: item.reduDiscnt, //  减免折扣率
          peType: peType
        })
      })
      return chgsubList
    },
    // 选中or取消选中
    addPerson(row) {
      if (this.routerLoading) return
      const index = this.checkList.findIndex(item => item.rid === row.rid)
      if (index < 0) {
        row.selected = '2'
        this.getChargesPersonDetail(row, false)
      } else {
        row.selected = '1'
        this.checkList.splice(index, 1)
        this.$emit('personalList', this.checkList)
      }
      // this.personList.sort(this.compare('selected', 'bhkCode'))
      this.infoKey++
    },
    // 验证值是否为空
    verifyIsBlank: function(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    },
    // 排序
    compare(key1, key2) {
      return function(a, b) {
        let value1 = a[key1]
        let value2 = b[key1]
        if (value1 && value2 && value1 === value2) {
          value1 = a[key2]
          value2 = b[key2]
          const c = value1 > value2
          return c ? 1 : -1
        }
        const c = value1 > value2
        return c ? -1 : 1
      }
    }
  }
}
</script>

<style lang="less" scoped>
.finance-charges-personal-index {
  height: 100%;
  &-search {
    padding: 8px 0;
    &-button {
      padding: 0 18px;
      /deep/.ms-button-operation-32 {
        width: 100%;
        height: 28px !important;
        .el-icon-search {
          padding: 0 4px;
          font-weight: 600;
          line-height: 25px;
          color: #2683eb;
        }
        span {
          justify-content: center !important;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-size: 12px;
          font-weight: 400;
          line-height: 28px;
          color: #202937;
          text-align: left;
        }
      }
    }
  }
  &-table {
    /deep/ .ms-table {
      thead tr:first-child th {
        border-top: 1px solid #e3e7ed !important;
      }
    }
    .ms-pagination {
      background: #fff;
    }
  }
}
</style>

<style lang="less"></style>
