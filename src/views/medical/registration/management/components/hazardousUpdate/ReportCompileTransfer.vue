<template>
  <div class="report-compile-transfer">
    <div class="report-compile-transfer-left">
      <div class="report-compile-transfer-tip">
        <ms-subtitle title="删除危害因素" :innerHeight="34"></ms-subtitle>
      </div>
      <div class="report-compile-transfer-cont">
        <div class="tablebox">
          <el-table ref="tableLeftRef" class="ms-table" style="width: 100%;" height="100%" border row-key="rid" :data="tableLeftData" stripe :cell-style="cellStyle">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column width="54" header-align="center" align="center">
              <template #header>
                <el-checkbox class="all-checkbox" v-model="leftAllChecked" :indeterminate="leftIndeterminate" @change="leftHandleCheckAllChange"></el-checkbox>
              </template>
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.checked"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="workState" label="在岗状态" header-align="center" align="center"></el-table-column>
            <el-table-column prop="badrsnName" label="危害因素" header-align="center" align="center"></el-table-column>
            <el-table-column prop="mhkadvStr" label="主检结论" header-align="center" align="center"></el-table-column>
          </el-table>
        </div>
      </div>
      <div class="pagebox">
        <el-pagination class="ms-pagination" @current-change="leftCurrentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="leftPage.currentPage" :total="leftPage.total">
          <span>查询到 {{ leftPage.total }} 条记录，共 {{ parseInt((leftPage.total + pageSize - 1) / pageSize) }} 页</span>
        </el-pagination>
      </div>
    </div>
    <div class="report-compile-transfer-center">
      <el-button class="ms-button ms-button-icon-28" icon="iconfont icon_fr-DoubleRight-L" @click="eventMoveClick(0)"></el-button>
      <el-button class="ms-button ms-button-icon-28" icon="iconfont icon_fr-Right-L" @click="eventMoveClick(1)"></el-button>
      <el-button class="ms-button ms-button-icon-28" icon="iconfont icon_fr-Left-L" @click="eventMoveClick(2)"></el-button>
      <el-button class="ms-button ms-button-icon-28" icon="iconfont icon_fr-DoubleLeft-L" @click="eventMoveClick(3)"></el-button>
    </div>
    <div class="report-compile-transfer-right">
      <div class="report-compile-transfer-tip">
        <ms-subtitle title="保留危害因素" :innerHeight="34"></ms-subtitle>
      </div>
      <div class="report-compile-transfer-cont">
        <div class="tablebox">
          <!-- <ms-scrollbar-y style=" height: 100%;"> -->
          <el-table class="ms-table" ref="tableRightRef" style="width: 100%;" height="100%" border row-key="rid" :data="tableRightData" stripe :cell-style="cellStyle">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column width="54" header-align="center" align="center">
              <template #header>
                <el-checkbox class="all-checkbox" v-model="rightAllChecked" @change="rightHandleCheckAllChange" :indeterminate="rightIndeterminate"></el-checkbox>
              </template>
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.checked"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="workState" label="在岗状态" header-align="center" align="center"></el-table-column>
            <el-table-column prop="badrsnName" label="危害因素" header-align="center" align="center"></el-table-column>
            <el-table-column prop="mhkadvStr" label="主检结论" header-align="center" align="center"></el-table-column>
          </el-table>
          <!-- </ms-scrollbar-y> -->
        </div>
      </div>
      <div class="pagebox">
        <el-pagination class="ms-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="rightPage.currentPage" :total="rightPage.total">
          <span>{{ rightPage.total }} 条记录，共 {{ parseInt((rightPage.total + pageSize - 1) / pageSize) }} 页</span>
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'ReportCompileTransfer',
  data() {
    return {
      leftDataList: [],
      rightDataList: [],
      leftAllChecked: false,
      rightAllChecked: false,
      leftIndeterminate: false,
      rightIndeterminate: false,
      pageSize: 18,
      leftPage: {
        total: 0,
        currentPage: 1
      },
      rightPage: {
        total: 0,
        currentPage: 1
      }
    }
  },
  watch: {
    leftDataList: {
      handler: function(newList) {
        this.leftPage.total = newList.length
        let arr = this.filterLeftChecked()
        if (arr.length > 0 && arr.length < newList.length) {
          this.leftIndeterminate = true
        }
        if (arr.length === 0) {
          this.leftAllChecked = false
          this.leftIndeterminate = false
        }
        if (arr.length !== 0 && arr.length === newList.length) {
          this.leftAllChecked = true
          this.leftIndeterminate = false
        }
      },
      deep: true
    },
    rightDataList: {
      handler: function(newList) {
        let arr = newList.filter(item => {
          if (item.checked) {
            return item
          }
        })
        if (arr.length > 0 && arr.length < newList.length) {
          this.rightIndeterminate = true
        }
        if (arr.length === 0) {
          this.rightAllChecked = false
          this.rightIndeterminate = false
        }
        if (arr.length !== 0 && arr.length === newList.length) {
          this.rightIndeterminate = false
          this.rightAllChecked = true
        }
      },
      deep: true
    }
  },
  created() {},
  computed: {
    tableLeftData: {
      get() {
        let arr = this.splitArr(this.leftDataList)
        return arr[this.leftPage.currentPage - 1]
      },
      set(newData) {
        newData.forEach(item => {
          this.leftDataList.forEach((it, index) => {
            if (it.num === item.num) {
              this.leftDataList.splice(index, 1, item)
            }
          })
        })
      }
    },
    tableRightData: {
      get() {
        let arr = this.splitArr(this.rightDataList)
        return arr[this.rightPage.currentPage - 1]
      },
      set(newData) {
        newData.forEach(item => {
          this.rightDataList.forEach((it, index) => {
            if (it.num === item.num) {
              this.rightDataList.splice(index, 1, item)
            }
          })
        })
      }
    }
  },
  methods: {
    cellStyle({ row }) {
      if (row.mhkadv == CodeEnum.BASIC_CONCLUSION_FC.key || row.mhkadv == CodeEnum.BASIC_CONCLUSION_OTHER.key) {
        return 'color:#ff404f !important;'
      }
      if (row.mhkadv == CodeEnum.BASIC_CONCLUSION_JJZ.key || row.mhkadv == CodeEnum.BASIC_CONCLUSION_ZYB.key) {
        return 'color:#ff404f !important;background:rgb(249,193,206) !important;'
      }
    },
    splitArr(data) {
      let index = 0
      let array = []
      while (index < data.length) {
        array.push(data.slice(index, (index += this.pageSize)))
      }
      return array
    },
    filterLeftChecked() {
      return this.leftDataList.filter(item => {
        if (item.checked) {
          return item
        }
      })
    },
    filterRightChecked() {
      return this.rightDataList.filter(item => {
        if (item.checked) {
          return item
        }
      })
    },
    leftHandleCheckAllChange(val) {
      this.leftDataList.forEach(element => {
        element.checked = val
      })
    },
    rightHandleCheckAllChange(val) {
      this.rightDataList.forEach(element => {
        this.$set(element, 'checked', val)
      })
    },
    eventMoveClick(type) {
      let leftArr = this.filterLeftChecked()
      let rightArr = this.filterRightChecked()

      switch (type) {
        case 0:
          this.rightDataList = this.rightDataList.concat(this.leftDataList)
          this.leftDataList = []
          break
        case 1:
          if (leftArr.length === 0) return
          this.rightDataList = this.rightDataList.concat(leftArr)
          this.leftDataList = this.leftDataList.filter(item => {
            if (!item.checked) {
              return item
            }
          })
          break
        case 2:
          if (rightArr.length === 0) return
          this.leftDataList = this.leftDataList.concat(rightArr)
          this.rightDataList = this.rightDataList.filter(item => {
            if (!item.checked) {
              return item
            }
          })
          break
        case 3:
          this.leftDataList = this.leftDataList.concat(this.rightDataList)
          this.rightDataList = []
          break
      }
      this.rightPage.total = this.rightDataList.length
      this.leftPage.total = this.leftDataList.length
    },
    currentChange(currentPage) {
      this.rightPage.currentPage = currentPage
    },
    leftCurrentChange(currentPage) {
      this.leftPage.currentPage = currentPage
    }
  },
  activated() {
    this.$nextTick(() => {
      this.$refs.tableLeftRef.doLayout()
      this.$refs.tableRightRef.doLayout()
    })
  }
}
</script>

<style lang="less" scoped>
.report-compile-transfer {
  display: flex;
  width: 100%;
  height: 100%;
  &-left,
  &-right {
    display: flex;
    flex: 1;
    flex-direction: column;
    width: 0;
  }
  &-pernum {
    display: flex;
    align-items: center;
    font-size: 12px;
    color: #202937;
    &-box {
      margin-right: 12px;
      &:nth-of-type(2) {
        margin-right: 0;
      }
      &:last-of-type {
        margin-right: 0;
      }
    }
    &-today {
      font-weight: bold;
    }
    &-remark {
      font-size: 12px;
      font-weight: bold;
      color: #22548c;
    }
  }
  &-cont {
    flex: 1;
    height: 0;
    .tablebox {
      width: 100%;
      height: 100%;
      background: rgba(242, 247, 249);
    }
    .ms-table {
      /deep/.el-table__body tr:last-of-type td {
        border-bottom: 1px solid #e3e7ed !important;
      }
    }
    .all-checkbox {
      /deep/.el-checkbox__input .el-checkbox__inner {
        width: 16px;
        height: 16px;
        border: 1px solid #2683eb !important;
        &::after {
          top: 2px;
          left: 5px;
        }
      }
      /deep/ .is-checked .el-checkbox__inner,
      /deep/ .is-indeterminate .el-checkbox__inner {
        background: #2683eb !important;
      }
    }
  }
  &-tip {
    border-top: 1px solid #c2d0df;
    justify-content: ;
  }
  &-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 70px;
    border-top: 1px solid #c2d0df;
    border-right: 1px solid #c2d0df;
    border-left: 1px solid #c2d0df;

    .el-button {
      box-sizing: border-box;
      width: 40px;
      height: 40px !important;
      margin: 5px 0 !important;
    }
  }
}
</style>
