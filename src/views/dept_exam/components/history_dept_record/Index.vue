<template>
  <!-- 历史检查 -->
  <div class="history-dept-record-index">
    <div class="history-dept-record-index-aside">
      <el-table ref="msTable" class="ms-table" style="width: 100%" height="100%" row-key="deptId" :data="deptList" border stripe @row-click="rowClick" :header-cell-class-name="headerCellClassName" :cell-style="selectedHighlight" highlight-current-row>
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <el-table-column prop="rcdDate" header-align="left" align="left">
          <template slot="header">
            <div style="display:flex; align-items: center; justify-content: center;">
              <span class="table-head">检查科室</span>
            </div>
          </template>
          <template slot-scope="scope">
            <div style="display:flex;align-items: center;">
              <span>{{ scope.row.deptName + '(' + scope.row.deptNum + ')' }}</span>
              <i v-if="!scope.row.ifFollow && !scope.row.ifQualified" class="history-dept-record-index-content-img" :style="smallFollowIconSvg" />
              <i v-if="scope.row.ifFollow" class="history-dept-record-index-content-img" :style="bigFollowIconSvg" />
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="history-dept-record-index-content">
      <template v-if="deptList.length == 0">
        <empty-index style="min-height: 300px !important;" :type="2"></empty-index>
      </template>
      <template v-else>
        <ms-scrollbar-y style="height: 100%">
          <div class="history-dept-record-index-content-header" style="border-top: unset">
            <div class="history-dept-record-index-content-header-text">检查小结</div>
          </div>
          <el-descriptions :column="6" size="mini" :colon="false" v-if="flwcntConcList.length === 0">
            <el-descriptions-item :span="6">暂无数据</el-descriptions-item>
          </el-descriptions>
          <el-descriptions :column="6" size="mini" :colon="false" v-for="(item, index) in flwcntConcList" v-bind:key="'item' + '_' + index" v-else>
            <el-descriptions-item :span="6">
              {{ formatDate(item.examTime) + ':' }}
              <template v-if="item.fileList && item.fileList.length > 0">
                <el-image style="width: 15px; height: 15px; margin: 0 6px;cursor: pointer" :src="packIconSvg"></el-image>
                <span style=" font-size: 12px; line-height: 12px;color: #0045f9">{{ getFiles(item.fileList).length }}</span>
                <el-button style="margin-left:5px;font-size:12px" type="text" @click="eventChange(item)">{{ !item.isOpen ? '展开' : '收起' }}</el-button>
              </template>
            </el-descriptions-item>
            <el-descriptions-item :span="24" v-if="item.isOpen">
              <div class="image-box">
                <img class="image-box-item" :src="it" v-for="(it, idx) in getFiles(item.fileList)" :key="idx" @click="getImgList(item.fileList)" />
              </div>
            </el-descriptions-item>
            <template v-for="(detail, index) in item.flwcntConcDetailList">
              <el-descriptions-item :span="6" :key="'detail' + '_' + index">
                <div>
                  <span style=" margin-left: -6px;font-weight: bold">{{ '【' + tools.peTypeFormatter(detail.peType) + '】' }}</span>
                  {{ detail.organSummary }}
                </div>
              </el-descriptions-item>
            </template>
          </el-descriptions>
          <!-- 图片展示 -->
          <!-- <div class="history-dept-record-index-content-header" style="border-top: unset">
            <div class="history-dept-record-index-content-header-text">图像</div>
          </div> -->
          <div class="history-dept-record-index-content-header" style="border-top: unset">
            <div class="history-dept-record-index-content-header-text">检查结果</div>
            <div class="history-dept-record-index-content-header-mess" v-if="isEdit && getIndex == deptCheck.rid && !isReview">
              <div class="icon"></div>
              <div style="color:#004bc7">双击列导入历史结果</div>
            </div>
          </div>
          <el-table class="ms-table" row-key="bhkitmName" :data="bhksubList" border stripe>
            <el-table-column prop="bhkitmName" header-align="center" align="left" label="项目名称" width="200" :resizable="false" show-overflow-tooltip></el-table-column>
            <el-table-column :prop="timeStr" min-width="100" header-align="center" align="left" :label="formatDate(timeStr)" :resizable="false" show-overflow-tooltip v-for="(timeStr, index) in timeTable" v-bind:key="'column' + '_' + index">
              <div slot="header" @dblclick="headerCick(timeStr)">
                {{ formatDate(timeStr) }}
              </div>

              <template slot-scope="scope">
                <div class="table-item" :class="{ 'warning-follow': followClass(scope.row[timeStr]), 'danger-follow': dangerClass(scope.row[timeStr]) }">
                  <span v-if="scope.row[timeStr]">{{ scope.row[timeStr].rslt && scope.row[timeStr].symbolMark ? scope.row[timeStr].symbolMark : '' }}</span>
                  {{ ((scope.row[timeStr] && scope.row[timeStr].rslt) || '') + getStandard(scope.row[timeStr]) }}
                  <span v-if="scope.row[timeStr] && scope.row[timeStr].rslt && scope.row[timeStr].hlFlag" style="margin-left:3px;color:red">{{ scope.row[timeStr].hlFlag == 1 ? '↑' : '↓' }}</span>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </ms-scrollbar-y>
      </template>
    </div>
    <ms-preview ref="msPreview"></ms-preview>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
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
    },
    deptCheck: {
      type: Object,
      default: () => {
        return {}
      }
    },
    isEdit: {
      type: Boolean,
      default: true
    },
    // 是否是复核
    isReview: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      tools: Tools,
      getIndex: 0,
      deptList: [],
      flwcntConcList: [],
      bhksubList: [],
      timeTable: [],
      url: '/assets/ico/ic_warning.svg',
      timer: null
    }
  },
  watch: {
    empId(newVal) {
      if (!newVal) return
      this.getFlwcntRecordList(newVal)
    }
  },
  created() {
    if (!this.empId) return
    this.getFlwcntRecordList(this.empId)
  },
  mounted() {},
  computed: {
    smallFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_normaldanger.svg')}) center center no-repeat`
    },
    bigFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_danger.png')}) center center no-repeat`
    },
    packIconSvg() {
      return require('@/assets/ico/ic_wenjianjia.svg')
    },
    skin() {
      return this.$store.state.skin
    }
  },
  methods: {
    headerCick(column) {
      if (this.isEdit && this.getIndex == this.deptCheck.rid && !this.isReview) {
        const arr = []
        this.bhksubList.forEach(it => {
          it[column] && arr.push(it[column])
        })
        this.$msSystem.message('导入成功!', 'success')
        this.$emit('setClose')
        this.$emit('setHistoryData', arr)
      }
    },
    eventChange(item) {
      this.$set(item, 'isOpen', !item.isOpen)
    },
    getFiles(imgList) {
      const arr = []
      imgList.forEach(it => {
        if (it.split(',').length > 1) {
          it.split(',').forEach(i => {
            arr.push(`${process.env.VUE_APP_FILE}${i}`)
          })
        } else {
          arr.push(`${process.env.VUE_APP_FILE}${it}`)
        }
      })
      return arr
    },
    clearSelect() {
      // this.$refs.msTable.setCurrentRow()
      // this.deptList.length && this.rowClick(this.deptList[0])
    },
    getStandard(row) {
      if (!row?.rslt) {
        return ''
      }
      if (row?.ifMissItem || row?.ifDelay) {
        return ''
      } else {
        return row.unitMeasure ? ' ' + row.unitMeasure : ''
      }
    },
    tableCellStyle({ row }) {
      if (row.ifFollow !== undefined && row.ifFollow) {
        return 'background:rgb(249,193,206) !important;'
      }
    },
    followClass(data) {
      return data?.ifQualified !== undefined && !data.ifQualified
    },
    dangerClass(data) {
      return data?.ifFollow !== undefined && data.ifFollow
    },
    getImgList(imgList) {
      const arr = imgList.map(item => {
        if (item.split(',').length > 1) {
          return item
            .split(',')
            .map(it => `${process.env.VUE_APP_FILE}${it}`)
            .join(',')
        }
        return `${process.env.VUE_APP_FILE}${item}`
      })

      this.$nextTick(() => {
        this.$refs['msPreview'] && this.$refs['msPreview'].setDialogData(arr, 0)
      })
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
          const idx = this.deptList.findIndex(it => it.deptId == this.deptCheck.rid)
          if (idx !== -1) {
            this.rowClick(this.deptList[idx])
            // 滚动条滚到顶部
            this.$refs.msTable.bodyWrapper.scrollTop = 0
          } else {
            this.rowClick(this.deptList[0])
          }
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
      this.flwcntConcList.forEach(it => {
        this.$set(it, 'isOpen', false)
      })
      const bhksubMap = data.bhksubMap || []
      const bhksubList = []
      for (const key in bhksubMap) {
        const map = { bhkitmName: key }
        bhksubMap[key].forEach(item => {
          const time = item.examTime
          if (item.ifFollow) {
            map['ifFollow'] = item.ifFollow
          }
          map[time] = item
          if (this.timeTable.indexOf(time) < 0) {
            this.timeTable.push(time)
          }
        })
        bhksubList.push(map)
      }
      this.bhksubList = bhksubList
      this.timeTable = this.timeTable.sort()
    },
    headerCellClassName: function(row, column, rowIndex, columnIndex) {
      return 'table-head'
    },
    // 选中数据样式
    selectedHighlight({ row, rowIndex }) {
      if (this.getIndex == row.deptId) {
        return { backgroundColor: '#ffd479 !important' }
      }
    }
  },

  beforeDestroy() {
    // 清空数组
    this.deptList && this.deptList.splice(0, this.deptList.length)
    this.flwcntConcList && this.flwcntConcList.splice(0, this.flwcntConcList.length)
    this.bhksubList && this.bhksubList.splice(0, this.bhksubList.length)
    this.timeTable && this.timeTable.splice(0, this.timeTable.length)
  }
}
</script>

<style lang="less" scoped>
/deep/ .ms-table {
  thead tr:first-child th {
    border-top: 1px solid #e3e7ed !important;
  }
}
.history-dept-record-index {
  display: flex;
  width: 100%;
  height: 100%;
  &-aside {
    width: 200px;
    height: 100%;
    border-right: 1px solid #c6cfde;
  }
  &-content {
    box-sizing: border-box;
    flex: 1;
    width: 0;
    height: 100%;
    padding-top: 20px;
    background: var(--pageBackGroundColor) !important ;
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
      &-mess {
        display: flex;
        align-items: center;
        font-size: 12px;
        .icon {
          width: 14px;
          height: 14px;
          margin-right: 6px;
          margin-left: 10px;
          content: url('../../../../assets/images/inspection/info.svg');
        }
      }
    }
    &-img {
      display: inline-block;
      width: 14px;
      height: 14px;
      margin-left: 8px;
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
/deep/ .el-descriptions__body {
  background-color: unset !important;
}
/deep/ .el-descriptions-item__label:not(.is-bordered-label) {
  margin-right: 5px !important;
}
.el-aside {
  width: 250px !important;
  border-right: 3px solid #c6cfde;
}
.warning-follow {
  color: #ff404f;
}
.danger-follow {
  background: rgb(249, 193, 206) !important;
}
.table-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  padding: 0 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.image-box {
  display: flex;
  width: 100%;
  // background: #fff;
  padding: 0 10px;
  &-item {
    max-height: 450px;
    margin-bottom: 10px;
    cursor: pointer;
  }
  &-item:nth-child(n + 1) {
    margin-left: 10px;
  }
}
.history-dept-record-index-content-img {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin: 0 5px;
  background-size: 100% 100% !important;
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 30%;
}
</style>
