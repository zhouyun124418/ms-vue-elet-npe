<template>
  <div class="report-compile-transfer">
    <div class="report-compile-transfer-left">
      <div class="report-compile-transfer-tip">
        <ms-subtitle title="查询结果" :innerHeight="34"></ms-subtitle>
      </div>
      <div class="report-compile-transfer-cont">
        <div class="tablebox">
          <el-table class="ms-table" style="width: 100%;" height="100%" border row-key="rid" :data="tableLeftData" stripe>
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
            <el-table-column prop="perCrptName" label="企业名称" header-align="center" align="center"></el-table-column>
            <el-table-column prop="orgName" label="部门" header-align="center" align="center"></el-table-column>
            <el-table-column prop="progName" label="套餐名称" header-align="center" align="center"></el-table-column>
            <el-table-column prop="personName" label="人员姓名" header-align="center" align="center"></el-table-column>
            <el-table-column prop="sex" label="性别" header-align="center" align="center">
              <template slot-scope="scope">
                {{ getSex(scope.row.sex) }}
              </template>
            </el-table-column>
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
        <ms-subtitle title="已选人员" :innerHeight="34"></ms-subtitle>
      </div>
      <div class="report-compile-transfer-cont">
        <div class="tablebox">
          <!-- <ms-scrollbar-y style=" height: 100%;"> -->
          <el-table class="ms-table" style="width: 100%;" height="100%" border row-key="rid" :data="tableRightData" stripe>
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
            <el-table-column prop="perCrptName" label="企业名称" header-align="center" align="center"></el-table-column>
            <el-table-column prop="orgName" label="部门" header-align="center" align="center"></el-table-column>
            <el-table-column prop="progName" label="套餐名称" header-align="center" align="center"></el-table-column>
            <el-table-column prop="personName" label="人员姓名" header-align="center" align="center"></el-table-column>
            <el-table-column prop="sex" label="性别" header-align="center" align="center">
              <template slot-scope="scope">
                {{ getSex(scope.row.sex) }}
              </template>
            </el-table-column>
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
        const arr = this.filterLeftChecked()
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
        const arr = newList.filter(item => {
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
        const arr = this.splitArr(this.leftDataList)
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
        const arr = this.splitArr(this.rightDataList)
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
    getSex(sex) {
      if (!sex) return ''
      if (sex == CodeEnum.CODE_SEX_MAN.key) {
        return '男'
      } else {
        return '女'
      }
    },
    splitArr(data) {
      let index = 0
      const array = []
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
      const leftArr = this.filterLeftChecked()
      const rightArr = this.filterRightChecked()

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
    flex-direction: column;
    flex: 1;
    width: 0;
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
          left: 5px;
          top: 2px;
        }
      }
      /deep/ .is-checked .el-checkbox__inner,
      /deep/ .is-indeterminate .el-checkbox__inner {
        background: #2683eb !important;
      }
    }
  }
  &-tip {
    // height: 34px;
    // line-height: 34px;
    // padding-left: 12px;
    // font-size: 12px;
    border-top: 1px solid #c2d0df;
  }
  &-center {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 70px;
    border-right: 1px solid #c2d0df;
    border-left: 1px solid #c2d0df;
    border-top: 1px solid #c2d0df;
    .el-button {
      width: 40px;
      height: 40px !important;
      box-sizing: border-box;
      margin: 5px 0 !important;
    }
  }
}
</style>
