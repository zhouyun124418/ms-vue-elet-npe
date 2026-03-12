<template>
  <!-- 历史检查 -->
  <div class="history-dept-record-index">
    <div class="history-dept-record-box" ref="box">
      <el-container>
        <el-aside>
          <div class="history-dept-record-box-table">
            <ms-scrollbar-y style="width: 100%; height: calc(100vh - 56px)">
              <el-table class="ms-table" style="width: 100%" row-key="deptId" :data="deptList" border stripe @row-click="rowClick" :header-cell-class-name="headerCellClassName" :row-style="selectedHighlight" highlight-current-row>
                <el-table-column prop="rcdDate" header-align="left" align="left">
                  <template slot="header">
                    <span class="table-head">检查科室</span>
                  </template>
                  <template slot-scope="scope">
                    {{ scope.row.deptName + '(' + scope.row.deptNum + ')' }}
                    <i class="history-dept-record-box-img" :style="followIconSvg" v-if="scope.row.ifFollow" />
                  </template>
                </el-table-column>
              </el-table>
            </ms-scrollbar-y>
          </div>
        </el-aside>
        <el-main>
          <div class="history-dept-record-box-header" style="border-top: unset">
            <div class="history-dept-record-box-header-text">检查小结</div>
          </div>
          <el-descriptions :column="6" size="mini" :colon="false" v-if="flwcntConcList.length === 0">
            <el-descriptions-item :span="6">暂无数据</el-descriptions-item>
          </el-descriptions>
          <el-descriptions :column="6" size="mini" :colon="false" v-for="(item, index) in flwcntConcList" v-bind:key="'item' + '_' + index" v-else>
            <el-descriptions-item :span="6">
              {{ formatDate(item.examTime) + ':' }}
              <template v-if="item.bhksubpicList && item.bhksubpicList.length > 0">
                <el-image style="width: 15px; height: 15px; margin: 0 6px" :src="packIconSvg" @click="getImgList(item.bhksubpicList)"></el-image>
                <span style=" font-size: 12px; line-height: 12px;color: #0045f9">{{ item.bhksubpicList.length }}</span>
              </template>
            </el-descriptions-item>
            <template v-for="(detail, index) in item.flwcntConcDetailList">
              <el-descriptions-item :span="6" v-bind:key="'detail' + '_' + index">
                <div>
                  <span style=" margin-left: -6px;font-weight: bold">{{ '【' + peTypeName[detail.peType] + '】' }}</span>
                  {{ detail.organSummary }}
                </div>
              </el-descriptions-item>
            </template>
          </el-descriptions>
          <div class="history-dept-record-box-header" style="border-top: unset">
            <div class="history-dept-record-box-header-text">检查结果</div>
          </div>
          <el-table class="ms-table" style="border-bottom: 1px solid #c6cfde !important" row-key="bhkitmName" :data="bhksubList" border stripe>
            <el-table-column prop="bhkitmName" header-align="center" align="left" label="项目名称" :resizable="false"></el-table-column>
            <el-table-column :prop="timeStr" max-width="300" header-align="center" align="center" :label="timeStr" :resizable="false" show-overflow-tooltip v-for="(timeStr, index) in timeTable" v-bind:key="'column' + '_' + index">
              <template slot-scope="scope">
                <span :class="followClass(scope.row[timeStr])">{{ (scope.row[timeStr] && scope.row[timeStr].rslt) + ((scope.row[timeStr] && scope.row[timeStr].rslt && scope.row[timeStr].unitMeasure) || '') }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-main>
      </el-container>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HistoryDeptRecordIndex',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    empId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      getIndex: 0,
      deptList: [],
      flwcntConcList: [],
      bhksubList: [],
      timeTable: [],
      url: '/assets/ico/ic_warning.svg',
      peTypeName: {
        1: '从业体检',
        2: '招工体检',
        3: '职业体检',
        4: '放射体检',
        5: '公卫体检',
        6: '福利体检'
      }
    }
  },
  watch: {
    empId(newVal) {
      if (!newVal) return
      this.getFlwcntRecordList(newVal)
    }
  },
  created() {
    if (!this.newVal) return
    this.getFlwcntRecordList(this.empId)
  },
  mounted() {},
  computed: {
    followIconSvg() {
      return `background: url(${require('@/assets/ico/ic_warning.svg')}) center center no-repeat`
    },
    packIconSvg() {
      return require('@/assets/ico/ic_wenjianjia.svg')
    },
    skin() {
      return this.$store.state.skin
    }
  },
  methods: {
    followClass(data) {
      return data && data.ifFollow ? 'warning-follow' : ''
    },
    getImgList(imgList) {
      // const arr = []
      // imgList.forEach(item => {
      //   arr.push(this.file + item.picPath)
      // })

      const arr = imgList.map(item => {
        if (item.picPath.split(',').length > 1) {
          return item.picPath
            .split(',')
            .map(it => `${process.env.VUE_APP_FILE}${it}`)
            .join(',')
        }
        return `${process.env.VUE_APP_FILE}${item.picPath}`
      })

      this.$msSystem.windowTop()['imagePreview'](arr, 0)
    },
    formatDate(date) {
      if (date) {
        return this.$msSystem.formatDate(date, 'YYYY-MM-DD')
      }
    },
    getFlwcntRecordList(empId) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getFlwcntRecordList-1', { empId: empId }, true, true, this.getFlwcntRecordListSuccess, this.error)
    },
    getFlwcntRecordListSuccess(data) {
      if (data.type === '00') {
        this.deptList = data.deptList || []
        if (this.deptList.length > 0) {
          this.rowClick(this.deptList[0])
        }
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 点击时间
    rowClick(row) {
      this.flwcntConcList = []
      this.bhksubList = []
      this.timeTable = []
      this.getIndex = row.deptId
      this.getFlwcntConcRecordList(row)
    },
    getFlwcntConcRecordList(data) {
      this.flwcntConcList = data.flwcntConcList || []
      const bhksubMap = data.bhksubMap || []
      const bhksubList = []
      for (const key in bhksubMap) {
        this.timeTable = []
        const map = { bhkitmName: key }
        bhksubMap[key].forEach(item => {
          const time = this.formatDate(item.examTime)
          map[time] = item
          if (this.timeTable.indexOf(time) < 0) {
            this.timeTable.push(time)
          }
        })
        bhksubList.push(map)
      }
      this.bhksubList = bhksubList
    },
    headerCellClassName: function(row, column, rowIndex, columnIndex) {
      return 'table-head'
    },
    // 选中数据样式
    selectedHighlight({ row, rowIndex }) {
      if (this.getIndex === row.deptId) {
        return { 'background-color': '#ffd479 !important' }
      }
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.history-dept-record-index {
  .history-dept-record-box {
    span {
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
    }
    &-table {
      /deep/ .ms-table {
        .el-table__body tr td {
          border-bottom: 1px solid #e3e7ed !important;
        }
      }
    }
    &-header {
      display: flex;
      align-items: center;
      width: 100%;
      height: 36px;
      border-top: 1px solid #c6cfde;
      &-text {
        position: relative;
        padding-left: 26px;
        font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
        font-size: 12px;
        font-weight: bold;
        line-height: 12px;
        color: #191919;
        text-align: left;
      }
      &-text::before {
        position: absolute;
        top: 0;
        left: 15px;
        width: 3px;
        height: 11px;
        content: '';
        background: #f29542;
      }
    }
    &-img {
      display: inline-block;
      width: 11px;
      height: 11px;
      margin-right: 8px;
      background-size: 100% 100% !important;
    }
  }
  /deep/ .heard-class {
    background: linear-gradient(180deg, #fff, #f2f7f9) !important;
    box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset !important;
  }
  .table-head {
    width: 48px;
    height: 12px;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    font-weight: 500;
    line-height: 12px;
    color: #3953b3;
    text-align: left;
  }
}
.el-container {
  height: 100%;
}
.el-main {
  padding: unset;
  background: #f1fafe;
}
.el-descriptions {
  padding: 0 25px;
}
/deep/.el-descriptions__body {
  background-color: unset !important;
}
/deep/.el-descriptions-item__label:not(.is-bordered-label) {
  margin-right: 5px !important;
}
.el-aside {
  width: 250px !important;
  border-right: 3px solid #c6cfde;
}
.warning-follow {
  color: #ff404f;
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 30%;
}
</style>
