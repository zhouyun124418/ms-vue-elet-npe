<template>
  <div>
    <!-- 收费项目 -->
    <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" title="选择收费项目" width="960px" :visible.sync="chgItemVisible" :close-on-click-modal="false" top="5vh" v-el-drag>
      <div class="container">
        <div class="aside" style="width:50%">
          <ms-headline title="待选项目"></ms-headline>
          <div style="margin: 8px 8px 8px 12px">
            <el-input class="ms-input ms-input-append-button" style="width: 100% !important" v-model="chgItemNameSearch" clearable>
              <el-button slot="append" icon="el-icon-search"></el-button>
            </el-input>
          </div>
          <div class="aside-wrap">
            <div style="flex:1;height:0;">
              <el-table class="ms-table" height="100%" ref="chgBhkItmTable" style="width: 100%" row-key="rid" :data="currentData" border stripe @select="chgBhkItmTableChange">
                <template slot="empty">
                  <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
                </template>
                <el-table-column type="selection" label-class-name="DisabledSelection" width="45" :reserve-selection="true"></el-table-column>
                <el-table-column prop="deptName" label="行政科室" width="90" header-align="center" align="left" show-overflow-tooltip>
                  <template slot-scope="scope">
                    {{ scope.row.fkByAdminDeptId.deptName }}
                  </template>
                </el-table-column>
                <el-table-column prop="chgitmName" label="收费项目" header-align="center" align="left" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <span :style="{ color: scope.row.ifEnable ? '' : '#E76969' }">
                      {{ scope.row.chgitmName }}
                      <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i>
                    </span>
                  </template>
                </el-table-column>
                <el-table-column prop="amouMoney" label="金额" width="80" header-align="center" align="center" show-overflow-tooltip>
                  <template slot-scope="scope">
                    {{ Number(scope.row.amouMoney) || '--' }}
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <el-pagination small class="ms-pagination ms-small-pagination" @current-change="chgItemCurrentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="chgItemPageSize" :current-page.sync="chgItemCurrentPage" :total="chgItemTotal">
              <span>查询到 {{ chgItemTotal }} 条记录</span>
            </el-pagination>
          </div>
        </div>
        <div class="main">
          <ms-headline :title="'已选项目（' + undeterminedChgItemList.length + '个）'"></ms-headline>
          <div style="flex:1;height:0;background:rgba(242,247,249)">
            <el-table class="ms-table" height="100%" style="width: 100%" row-key="rid" :data="undeterminedChgItemList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
              </template>
              <el-table-column prop="deptName" label="行政科室" width="90" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  {{ scope.row.fkByAdminDeptId.deptName }}
                </template>
              </el-table-column>
              <el-table-column prop="chgitmName" label="收费项目" min-width="60" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <span :style="{ color: scope.row.ifEnable ? '' : '#E76969' }">
                    {{ scope.row.chgitmName }}
                    <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i>
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="amouMoney" label="金额" width="75" header-align="center" align="center" show-overflow-tooltip>
                <template slot-scope="scope">
                  {{ Number(scope.row.amouMoney) || '--' }}
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="20" align="center">
                <template slot-scope="scope">
                  <el-button @click="deleteChgBhkItmRow(scope.$index)" type="text" size="small">
                    <div style="padding-left: 5px"><i class="el-icon-delete" style="color: #000000"></i></div>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="chgBhkItmCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click.prevent="chgBhkItmConfirm">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'ChargeDialog',
  components: {},
  props: ['chgItemList'],
  data() {
    return {
      // 收费项目弹框标记
      chgItemVisible: false,
      // 收费项目过滤
      chgItemNameSearch: '',
      // 收费项目列表（检索）
      searchChgItemList: [],
      // 最终的收费项目列表
      finalChgItemList: [],
      // 未经确认的收费项目列表
      undeterminedChgItemList: [],
      chgItemPageSize: 18,
      chgItemCurrentPage: 1,
      chgItemTotal: 0,
      sourceData: [],
      currentData: []
    }
  },
  watch: {
    chgItemNameSearch: {
      handler(val) {
        this.chgItemCurrentPage = 1
        if (val == '') {
          this.sourceData = [...this.chgItemList]
          this.chgItemTotal = this.sourceData.length
          this.chgItemCurrentChange(1)
        } else {
          this.sourceData = this.chgItemList.filter(item => {
            return item.chgitmName.indexOf(val) >= 0 || item.pyxName.toUpperCase().indexOf(val.toUpperCase()) >= 0
          })
          this.chgItemTotal = this.sourceData.length
          this.chgItemCurrentChange(1)
        }
      }
    },
    chgItemList: {
      handler(val) {
        this.sourceData = [...val]
        this.chgItemTotal = this.sourceData.length
        this.chgItemCurrentChange(1)
      },
      deep: true
    }
  },

  methods: {
    open(arr) {
      this.chgItemVisible = true
      this.undeterminedChgItemList = JSON.parse(JSON.stringify(arr))
      if (this.undeterminedChgItemList.length !== 0) {
        this.$nextTick(() => {
          this.undeterminedChgItemList.forEach(row => {
            // 防止勾选不上的问题
            let find = this.chgItemList.filter(e => e.rid == row.rid)
            if (find.length) this.$refs.chgBhkItmTable.toggleRowSelection(find[0], true)
          })
        })
      }
    },
    deleteChgBhkItmRow(idx) {
      this.undeterminedChgItemList.splice(idx, 1)
      this.$refs.chgBhkItmTable.clearSelection()
      this.undeterminedChgItemList.forEach(row => {
        // 防止勾选不上的问题
        let find = this.chgItemList.filter(e => e.rid == row.rid)
        if (find.length) this.$refs.chgBhkItmTable.toggleRowSelection(find[0], true)
      })
    },

    /**
     * 收费项目复选框选中事件
     */
    chgBhkItmTableChange(row) {
      this.undeterminedChgItemList = row.sort((a, b) => {
        let index = a.fkByAdminDeptId.rid - b.fkByAdminDeptId.rid
        if (index != 0) return index
        return a.rid - b.rid
      })
    },

    /**
     * 收费项目弹框取消事件
     */
    chgBhkItmCancel() {
      this.chgItemVisible = false
      this.chgItemNameSearch = ''
    },
    /**
     * 收费项目弹框确认事件
     */
    chgBhkItmConfirm() {
      this.chgItemVisible = false
      this.chgItemNameSearch = ''
      this.$refs.chgBhkItmTable.clearSelection()
      // 如果确定则把未确认的值赋给选中的值
      this.$emit('setFinalChgItemList', this.undeterminedChgItemList)
    },
    chgItemCurrentChange(val) {
      this.currentData = this.sourceData.slice((val - 1) * this.chgItemPageSize, val * this.chgItemPageSize)
    }
  }
}
</script>

<style lang="less" scoped>
.el-table /deep/.DisabledSelection .cell .el-checkbox__inner {
  display: none;
  position: relative;
}
.aside-wrap {
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 0;
}
/deep/.el-table {
  thead tr:first-child th {
    border-top: 1px solid #e3e7ed !important;
  }
}
.el-table /deep/.DisabledSelection .cell:before {
  content: '选择';
  position: absolute;
  right: 11px;
}
</style>
