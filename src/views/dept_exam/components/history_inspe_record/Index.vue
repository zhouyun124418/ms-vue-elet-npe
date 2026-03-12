<template>
  <!-- 历史主检 -->
  <div class="history-inspe-record-index">
    <div class="history-inspe-record-index-aside">
      <el-table ref="msTable" class="ms-table" style="width: 100%" height="100%" row-key="bhkCode" :data="dgnList" border stripe @row-click="rowClick" :header-cell-class-name="headerCellClassName" :cell-style="selectedHighlight" highlight-current-row>
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <el-table-column prop="rcdDate" header-align="left" align="left">
          <template slot="header">
            <div style="display:flex; align-items: center; justify-content: center;">
              <span class="table-head">主检记录</span>
            </div>
          </template>
          <template slot-scope="scope">
            <div style="display:flex;align-items: center;">
              <span>{{ getDate(scope.row.peDate) + '(' + getPeType(scope.row.peType) + ')' }}</span>
              <template v-if="scope.row.ifQualified !== undefined && !scope.row.ifQualified">
                <i v-if="scope.row.peType !== 3 && scope.row.peType !== 4" class="history-inspe-record-index-content-img" :style="smallFollowIconSvg" />
                <i v-else-if="(scope.row.peType !== 3 || scope.row.peType !== 4) && scope.row.ifErr" class="history-inspe-record-index-content-img" :style="bigFollowIconSvg" />
                <!-- ="(scope.row.peType !== 3 || scope.row.peType !== 4) && !scope.row.ifErr"  -->
                <i v-else class="history-inspe-record-index-content-img" :style="smallFollowIconSvg" />
              </template>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="history-inspe-record-index-content">
      <template v-if="dgnList.length == 0">
        <empty-index style="min-height: 300px !important;" :type="2"></empty-index>
      </template>
      <template v-else>
        <ms-scrollbar-y style="height: 100%">
          <template v-if="!showData.ifOld">
            <template v-if="showData.peType == 3 || showData.peType == 4">
              <div v-for="(item, index) in showData.dgnadvList" :key="index">
                <div class="history-inspe-record-index-content-header" style="border-top: unset">
                  <div class="history-inspe-record-index-content-header-text">{{ getPeType(showData.peType) + '(' + item.wrkstaName + ')' }}</div>
                </div>
                <div class="history-inspe-record-index-content-cont">
                  <div class="title">科室结果：</div>
                  <div class="content">
                    {{ showData.chkcsion }}
                  </div>
                </div>
                <div class="history-inspe-record-index-content-cont">
                  <div class="title">主检结论：</div>
                  <div class="content">
                    {{ item.mhkadv }}
                  </div>
                </div>
                <div class="history-inspe-record-index-content-cont">
                  <div class="title">处理建议：</div>
                  <div class="content">
                    {{ item.dgnadv }}
                  </div>
                </div>
              </div>
            </template>
            <template v-if="showData.peType == 6">
              <div class="history-inspe-record-index-content-header" style="border-top: unset">
                <div class="history-inspe-record-index-content-header-text">福利体检</div>
              </div>
              <div class="history-inspe-record-index-content-cont">
                <div class="title">科室结果：</div>
                <div class="content">
                  {{ showData.chkcsion }}
                </div>
              </div>
              <div class="history-inspe-record-index-content-cont">
                <div class="title">健康建议：</div>
                <div class="content">
                  {{ showData.advice }}
                </div>
              </div>
              <div class="history-inspe-record-index-content-cont">
                <div class="title">异常指标：</div>
                <div class="content">
                  {{ showData.sickness }}
                </div>
              </div>
            </template>

            <template v-if="showData.peType == 1 || showData.peType == 2">
              <div class="history-inspe-record-index-content-header" style="border-top: unset">
                <div class="history-inspe-record-index-content-header-text">{{ showData.peType == 1 ? '从业体检' : '招工体检' }}</div>
              </div>
              <div class="history-inspe-record-index-content-cont">
                <div class="title">检查结果：</div>
                <div class="content">
                  {{ showData.chkcsion }}
                </div>
              </div>
              <div class="history-inspe-record-index-content-cont">
                <div class="title">主检结论：</div>
                <div class="content">
                  {{ showData.mhkadv }}
                </div>
              </div>
            </template>
            <template v-if="showData.peType == 5">
              <div class="history-inspe-record-index-content-header" style="border-top: unset">
                <div class="history-inspe-record-index-content-header-text">公卫体检</div>
              </div>
              <div class="history-inspe-record-index-content-cont">
                <div class="title">健康评价：</div>
                <div class="content">
                  {{ showData.ifErr ? '有异常' : '无异常' }}
                </div>
              </div>
              <div class="history-inspe-record-index-content-cont">
                <div class="title">健康建议：</div>
                <div class="content">
                  {{ showData.advice }}
                </div>
              </div>
            </template>
          </template>
          <template v-else>
            <div class="history-inspe-record-index-content-header" style="border-top: unset">
              <div class="history-inspe-record-index-content-header-text">
                {{ getPeType(showData.peType) + (showData.wrkstaName ? '(' + showData.wrkstaName + ')' : '') }}
              </div>
            </div>
            <div class="history-inspe-record-index-content-cont">
              <div class="title">科室结果：</div>
              <div class="content">
                {{ showData.chkcsion }}
              </div>
            </div>
            <div class="history-inspe-record-index-content-cont">
              <div class="title">主检结论：</div>
              <div class="content">
                {{ showData.mhkadv }}
              </div>
            </div>
            <div class="history-inspe-record-index-content-cont">
              <div class="title">处理建议：</div>
              <div class="content">
                {{ showData.dgnadv }}
              </div>
            </div>
          </template>
        </ms-scrollbar-y>
      </template>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
export default {
  name: 'HistoryInspeRecordIndex',
  components: {},
  props: {
    empId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      dgnList: [],
      peTypeList: [],
      getIndex: 0,
      showData: {}
    }
  },
  watch: {
    empId: {
      handler(val) {
        if (val) {
          this.getInspeRecord(val)
        }
      },
      immediate: true
    }
  },
  created() {},
  mounted() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
  },
  computed: {
    smallFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_normaldanger.svg')}) center center no-repeat`
    },
    bigFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_danger.png')}) center center no-repeat`
    },
    packIconSvg() {
      return require('@/assets/ico/ic_wenjianjia.svg')
    }
  },
  methods: {
    // 点击事件
    rowClick(row) {
      this.showData = { ...row }
      this.getIndex = row.bhkCode
    },
    headerCellClassName: function(row, column, rowIndex, columnIndex) {
      return 'table-head'
    },
    getDate(time) {
      return time ? time.split(' ')[0] : ''
    },
    // 选中数据样式
    selectedHighlight({ row, rowIndex }) {
      if (this.getIndex == row.bhkCode) {
        return { backgroundColor: '#ffd479 !important' }
      }
    },
    //获取体检类型
    getPeType(val) {
      const obj = this.peTypeList.find(item => item.key == val)
      return obj?.value
    },
    getInspeRecord(empId) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getDgnHistoryList-1', { empId: empId }, true, true, this.getDgnHistoryList)
    },
    getDgnHistoryList(data) {
      if (data.type === '00') {
        this.dgnList = data.dgnList || []
        if (this.dgnList.length > 0) {
          this.rowClick(this.dgnList[0])
        }
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .ms-table {
  thead tr:first-child th {
    border-top: 1px solid #e3e7ed !important;
  }
}
.history-inspe-record-index {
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
    }
    &-cont {
      display: flex;
      margin: 0 15px 15px 26px;
      font-size: 12px;
      line-height: 20px;
      .title {
        flex-shrink: 0;
        margin-right: 5px;
        color: #606266;
      }
      .content {
        flex: 1;
        width: 0;
        white-space: pre-line;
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
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 30%;
}
</style>
