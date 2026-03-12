<template>
  <!-- 报告编制穿梭框 -->
  <div class="container">
    <div class="left">
      <div style="border-right:1px solid rgba(211, 220, 230, 1);">
        <div class="head">危害因素</div>
        <div v-for="(reportHazardsInd, index) in reportHazardsIndList" :key="index">
          <el-tooltip :content="`${reportHazardsInd.wrksta}-${reportHazardsInd.badrsnName}(${reportHazardsInd.hazardsPersonNum})人`" placement="top-start" :disabled="isShowTooltip">
            <div class="setpointer" :class="{ clickstyle: showhazardfactors == index }" @mouseover="onMouseOver(index)" @click="getHazardfactors(index, reportHazardsInd)">
              <span :ref="`ellipsis${index}`">{{ reportHazardsInd.wrksta + '-' + reportHazardsInd.badrsnName }}({{ reportHazardsInd.hazardsPersonNum }}人)</span>
            </div>
          </el-tooltip>
        </div>
      </div>
      <div style="border-right:1px solid rgba(211, 220, 230, 1);">
        <div class="head">异常科室</div>
        <div v-for="(dgnerritmcombi, index) in dgnerritmcombiList" :key="index">
          <el-tooltip :content="`${dgnerritmcombi.deptName}-${dgnerritmcombi.totalPeoNum}`" placement="top-start" :disabled="true">
            <div class="setpointer" :class="{ clickstyle: showabnormaldepartment == index && showdgnerritmcombi }" @click="getAbnormaldepartment(index, dgnerritmcombi)">{{ dgnerritmcombi.deptName }}({{ dgnerritmcombi.totalPeoNum }}人)</div>
          </el-tooltip>
        </div>
      </div>
      <div>
        <div class="head">检查项目</div>
        <div v-for="(bhkitmcombi, index) in bhkitmcombiList" :key="index">
          <el-tooltip :content="`${bhkitmcombi.bhkitmcombiName}`" placement="top-start" :disabled="true">
            <div class="setpointer" :class="{ clickstyle: showinspectionitems == index && showbhkitmcombi }" @click="getInspectionitems(index, bhkitmcombi)">{{ bhkitmcombi.bhkitmcombiName }}</div>
          </el-tooltip>
        </div>
      </div>
    </div>
    <div class="icon_arrow">
      <el-button class="icon_style" icon="el-icon-arrow-right" @click="clickRight"></el-button>
      <el-button class="icon_style" icon="el-icon-arrow-left" @click="clickLeft" :disabled="isleftbtndisabled"></el-button>
    </div>
    <div class="right_table clearBorder">
      <el-table :data="tableData" class="ms-table" height="100%" highlight-current-row style="width:100%" @row-click="rowclick" :header-cell-style="cellstyle">
        <template v-if="tableData.length == 0" slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column prop="hazardfactor" label="危害因素" header-align="center" align="left" :show-overflow-tooltip="true"></el-table-column>
        <el-table-column prop="bhkitmcombiName" width="200" label="独立统计项目" header-align="center" align="left" :show-overflow-tooltip="true"></el-table-column>
        <el-table-column prop="totalPeoNum" width="80" header-align="center" align="center" label="总人数"></el-table-column>
        <el-table-column prop="abnPeoNum" width="80" header-align="center" align="center" label="异常人数"></el-table-column>
        <el-table-column prop="rhkPeoNum" width="80" header-align="center" align="center" label="复检人数"></el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Transfer',
  computed: {},
  data() {
    return {
      showinspectionitems: -1,
      showhazardfactors: -1,
      showdgnerritmcombi: false,
      showbhkitmcombi: false,
      showabnormaldepartment: -1,
      // 危害因素
      reportHazardsIndList: [],
      // 异常科室
      dgnerritmcombiList: [],
      //检查项目
      bhkitmcombiList: [],
      bhkitmcombiitems: {},
      tableData: [],
      // 需要移除的独立统计项
      currentindex: 0,
      isleftbtndisabled: true,
      isShowTooltip: true,
    }
  },
  methods: {
    onMouseOver(index) {
      let parentWidth = this.$refs[`ellipsis${index}`][0]?.parentNode.offsetWidth // 获取元素父级可视宽度
      let contentWidth = this.$refs[`ellipsis${index}`][0]?.offsetWidth + 10 // 获取元素可视宽度
      this.isShowTooltip = contentWidth <= parentWidth
    },
    resetData() {
      Object.assign(this.$data, this.$options.data.call(this))
    },
    // 设置回显
    setDataList(dataListSource) {
      this.reportHazardsIndList = dataListSource
    },
    settableData(data) {
      data.forEach(obj => {
        obj.bhkitmcombiId = obj.fkByBhkitmcombiId.rid
        obj.hazardfactor = obj.wrksta + '-' + obj.badrsnName + '(' + obj.totalPeoNum + '人)'
      })
      this.tableData = data
    },
    // 获取选中的危害因素
    getHazardfactors(index, obj) {
      this.bhkitmcombiList = []
      this.showhazardfactors = index
      this.showdgnerritmcombi = false
      this.showbhkitmcombi = false
      this.hazardfactor = obj.wrksta + '-' + obj.badrsnName + '(' + obj.hazardsPersonNum + ')'
      this.workState = obj.workState
      this.wrksta = obj.wrksta
      this.hazards = obj.hazards
      this.badrsnName = obj.badrsnName
      this.dgnerritmcombiList = obj.dgnerritmcombiList
      this.bhkitmcombiitems = {}
    },
    // 获取选中的异常科室
    getAbnormaldepartment(index, obj) {
      this.showabnormaldepartment = index
      this.showdgnerritmcombi = true
      this.showbhkitmcombi = false
      this.bhkitmcombiList = obj.bhkitmcombiList
      this.bhkitmcombiitems = {}
    },
    // 获取选中的检查项目
    getInspectionitems(index, obj) {
      this.showbhkitmcombi = true
      this.showinspectionitems = index
      obj.hazardfactor = this.hazardfactor
      obj.workState = this.workState
      obj.wrksta = this.wrksta
      obj.hazards = this.hazards
      obj.badrsnName = this.badrsnName
      this.bhkitmcombiitems = obj
    },
    // 点击向右按钮
    clickRight() {
      if (JSON.stringify(this.bhkitmcombiitems) == '{}') return
      if (this.tableData.length == 0) {
        this.tableData.push(this.bhkitmcombiitems)
      } else {
        let bool = this.tableData.some(obj => {
          if (obj.bhkitmcombiId == this.bhkitmcombiitems?.bhkitmcombiId && obj.hazards == this.hazards) {
            return true
          }
        })
        if (!bool) {
          this.tableData.push(this.bhkitmcombiitems)
        }
      }
      this.$emit('reportList', this.tableData)
    },
    //点击向左按钮
    clickLeft() {
      this.tableData.splice(this.currentindex, 1)
      this.$emit('reportList', this.tableData)
      this.isleftbtndisabled = true
    },
    rowclick(row) {
      this.currentindex = this.tableData.findIndex(obj => {
        return obj.bhkitmcombiId == row.bhkitmcombiId
      })
      this.isleftbtndisabled = false
    },
    cellstyle() {
      return 'font-size:14px;'
    },
    // 清除数据
    cleardata() {
      this.showhazardfactors = -1
      this.dgnerritmcombiList = []
      this.bhkitmcombiList = []
      this.tableData = []
    },
  },
  watch: {},
  created() {},
  mounted() {},
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.container {
  width: 100%;
  display: flex;
  border: 1px solid rgba(211, 220, 230, 1);
  min-height: 120px;
  .left {
    width: 48%;
    border-right: 1px solid rgba(211, 220, 230, 1);
    display: flex;
    > div {
      flex: 1;
      width: 33.3%;
    }
    .head {
      // width: 200px;
      padding: 7px 0px 7px 12px;
      border-bottom: 1px solid rgba(211, 220, 230, 1);
    }
    div:nth-of-type(2) .head {
      // border-left: 1px solid rgba(211, 220, 230, 1);
      // border-right: 1px solid rgba(211, 220, 230, 1);
    }
  }
  .icon_arrow {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    .icon_style {
      width: 40px;
      height: 40px;
      margin: 5px;
      padding: 5px;
      border: 1px solid rgba(118, 133, 159, 0.5);
      color: rgba(118, 133, 159, 1);
    }
  }
  .right_table {
    width: 48%;
    border-left: 1px solid rgb(211, 220, 230, 1);
  }
  /deep/.clearBorder {
    .ms-table .el-table__body tr td,
    .ms-table thead tr th {
      // border-right: none !important;
      border-bottom: 1px solid rgba(211, 220, 230, 1) !important;
    }
  }
  .setpointer {
    padding: 7px 0px 7px 12px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    &:hover {
      cursor: pointer;
    }
  }
  .clickstyle {
    background: rgba(255, 212, 121, 1);
  }
}
</style>
