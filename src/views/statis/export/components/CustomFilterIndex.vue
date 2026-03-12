<template>
  <div class="custom-filter-index">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
      <el-table class="ms-table" style="width: 100% !important;" :data="msForm.dataList" border stripe highlight-current-row>
        <el-table-column label="操作" width="55" header-align="center" align="center">
          <template slot-scope="scope">
            <el-button class="ms-button ms-button-sign-plus-20" icon="el-icon-circle-plus-outline" @click="plus(scope.$index)"></el-button>
            <el-button class="ms-button ms-button-sign-remove-20" icon="el-icon-remove-outline" style="margin-left:5px !important" @click="reduce(scope.$index)"></el-button>
          </template>
        </el-table-column>
        <el-table-column label="与/或" header-align="center" align="center" width="60">
          <template slot-scope="scope">
            <el-form-item label-width="0px" :prop="`dataList.${scope.$index}.type`" style="width:100% !important">
              <el-select class="ms-select" v-model="scope.row.type" placeholder="" clearable popper-class="ms-select-popper" style="width:100% !important">
                <el-option label="与" value="1"></el-option>
                <el-option label="或" value="2"></el-option>
              </el-select>
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column label="体检项目" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item label-width="0px" :prop="`dataList.${scope.$index}.project`" style="width:100% !important">
              <el-select class="ms-select" v-model="scope.row.project" placeholder="" filterable clearable popper-class="ms-select-popper" style="width:100% !important" :filter-method="bhkitmFilter" @change="val => bhkitmChange(scope.$index, val)">
                <el-option v-for="(item, index) in bhkitmList" :key="item.rid" :label="item.bhkitmName" :value="item.bhkitmName"></el-option>
              </el-select>
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column prop="requestIp" label="异常" header-align="center" align="center" width="55">
          <template slot-scope="scope">
            <el-form-item label-width="0px" label="" :prop="`dataList.${scope.$index}.unusual`" style="width:100% !important">
              <el-checkbox class="ms-checkbox" v-model="scope.row.unusual"></el-checkbox>
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column prop="requestIp" label="项目结果" header-align="center" align="center" width="95">
          <template slot-scope="scope">
            <el-form-item label-width="0px" :prop="`dataList.${scope.$index}.result`" style="width:100% !important">
              <el-input class="ms-input ms-input-composite composite-select--prepend" v-model="scope.row.result" placeholder="" style="width:100% !important" :disabled="isDisable(scope.row)">
                <el-select class="ms-select my-select" popper-class="ms-select-popper" slot="prepend" v-model="scope.row.symbol" placeholder="" :disabled="isDisable(scope.row)">
                  <el-option v-for="item in symbolList" :key="item.value" :label="item.label" :value="item.value"></el-option>
                </el-select>
              </el-input>
            </el-form-item>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'CustomFilterIndex',
  components: {},
  data() {
    return {
      msForm: {
        dataList: [{ type: '1', bhkitmId: '', project: '', unusual: false, symbol: '', result: '' }]
      },
      //type:与、活 project:项目， unusual：异常，symbol：符号，result：结果
      symbolList: [
        //符号集合
        { label: '>', value: '1' },
        { label: '≥', value: '2' },
        { label: '<', value: '3' },
        { label: '≤', value: '4' },
        { label: '=', value: '5' },
        { label: 'like', value: '6' }
      ],
      bhkitmList: [],
      sourceBhkitmList: [],
      rules: {}
    }
  },
  mounted() {
    // 体检项目列表缓存
    this.$msApiCache.currencyCacheValue(this, '/npe/getAllBhkitmList-0', false, CodeEnum.BHKITM_LIST.key, 'bhkitmList', res => {
      this.sourceBhkitmList = res
      this.bhkitmList = res
    })
  },
  methods: {
    //体检项目搜索
    bhkitmFilter(val) {
      if (val !== '') {
        this.bhkitmList = this.sourceBhkitmList.filter(item => {
          if (item.bhkitmName.indexOf(val) !== -1 || item.pyxName.toUpperCase().indexOf(val.toUpperCase()) !== -1) {
            return item
          }
        })
      } else {
        this.bhkitmList = JSON.parse(JSON.stringify(this.sourceBhkitmList))
      }
    },
    plus(index) {
      this.msForm.dataList.splice(index + 1, 0, { type: '', bhkitmId: '', project: '', unusual: false, symbol: '', result: '' })
    },
    reduce(index) {
      if (this.msForm.dataList.length === 1) return this.$msSystem.message('最后一项不可删除!', 'warning')
      this.msForm.dataList.splice(index, 1)
    },
    bhkitmChange(index, val) {
      const obj = this.bhkitmList.find(it => it.bhkitmName == val)
      const selectProject = obj || {}
      if (obj !== undefined) {
        this.msForm.dataList[index].bhkitmId = obj.rid
        if (selectProject.judgMode == 1) {
          this.msForm.dataList[index].symbol = ''
          this.msForm.dataList[index].result = ''
        }
      } else {
        this.msForm.dataList[index].symbol = ''
        this.msForm.dataList[index].result = ''
      }

      this.bhkitmFilter('')
    },
    isDisable(item) {
      // const obj = this.bhkitmList.find(it => it.bhkitmName == item.project)
      // return obj ? obj.judgMode == 1 : false
      return false
    },
    getFilterData() {
      let data = [...this.msForm.dataList]
      data = data.filter(item => item.bhkitmId !== '' && item.type !== '' && item.project !== '')
      data = data.filter(item => {
        if (!item.unusual) {
          return item
        } else {
          if ((item.symbol !== '' && item.result !== '') || (item.symbol == '' && item.result == '')) {
            return item
          }
        }
      })
      // if (data.length == 0) {
      //   data = [{ type: '1', bhkitmId: '', project: '', unusual: false, symbol: '', result: '' }]
      // }
      return data
    },
    setDataList(arr) {
      this.msForm.dataList = arr.length > 0 ? arr : [{ type: '1', bhkitmId: '', project: '', unusual: false, symbol: '', result: '' }]
    }
  }
}
</script>

<style lang="less" scoped>
/deep/.ms-table {
  .el-table__body tr td .cell {
    padding: 3px 0 !important;
  }
  thead tr:first-child th {
    border-top: 1px solid #e3e7ed !important;
  }
  .my-select {
    margin: -1px -20px;
  }
}
</style>
