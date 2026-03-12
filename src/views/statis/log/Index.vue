<template>
  <div class="statis-Log-index" @click="eventPageClick">
    <div class="statis-Log-index-tool">
      <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @cx="eventSearch" @eventExit="eventExit"></action-index>
    </div>
    <div class="statis-Log-index-main">
      <ms-headline title="查询条件"></ms-headline>
      <div class="form-box">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
          <el-row>
            <el-col :span="15">
              <el-row>
                <el-col :span="6">
                  <el-form-item label-width="58px" label="索引号">
                    <el-input class="ms-input" v-model="msForm.bhkCode" clearable placeholder="请输入"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="10">
                  <el-form-item label-width="58px" label="操作日期">
                    <ms-date-range ref="dateRangeRef" @eventDateChange="eventDateChange"></ms-date-range>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label-width="58px" label="日志模块" style="width: 100%;">
                    <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.logType" placeholder="请选择" style="width: 100%!important" clearable>
                      <el-option v-for="item in logTypeList" :key="item.value" :label="item.label" :value="item.value"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="15">
              <el-row>
                <el-row>
                  <el-col :span="6">
                    <el-form-item label-width="58px" label="操作人">
                      <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.operUserUid" placeholder="请选择" clearable>
                        <el-option v-for="item in userList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="18">
                    <el-form-item label-width="58px" label="操作内容" style="width: 100%;">
                      <el-input class="ms-input" v-model="msForm.operContentLike" clearable placeholder="请输入" style="width: 100%!important"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-row>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <ms-headline title="查询结果"></ms-headline>
      <div class="table-box">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row height="100%" @row-dblclick="eventDbClick">
          <template slot="empty">
            <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
            <template slot-scope="scope">
              <template v-if="header.prop === 'logType'">
                {{ getLogTypeList(scope.row.logType) }}
              </template>
              <!-- <template v-else-if="header.prop === 'operContent'">
                <div style="width:100%;overflow: hidden;text-overflow: ellipsis;white-space: nowrap">
                  {{ scope.row.operContent }}
                </div>
              </template> -->
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        <transition name="move">
          <div class="info-aside" v-show="isShow" @click.stop="isShow = true">
            <div class="info-aside-tip">
              <div>日志详情</div>
              <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-close" @click.stop="isShow = false"></el-button>
            </div>
            <div class="info-aside-content">
              <ms-scrollbar-y style="height:100%">
                <div style="padding: 0 10px;">
                  <div>
                    <span>索引号:</span>
                    {{ infoList.bhkCode }}
                  </div>
                  <div>
                    <span>操作人:</span>
                    {{ infoList.operUser }}
                  </div>
                  <div>
                    <span>操作时间:</span>
                    {{ infoList.operTime }}
                  </div>
                  <div><span>操作内容:</span></div>
                  <div v-html="infoList.operContent"></div>
                </div>
              </ms-scrollbar-y>
            </div>
          </div>
        </transition>
      </div>
      <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'StatisLogIndex',
  data() {
    return {
      menuCode: '5c98717459318f47',
      api: this.$store.state.api,
      layoutActionList: [{ name: 'cx' }],
      msForm: {
        bhkCode: '',
        logType: '',
        operTimeStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
        operTimeEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
        currentPage: 1,
        operUserUid: '',
        operContentLike: ''
      },
      rules: {},
      logTypeList: CodeEnum.LOG_TYPE_LIST,
      pageSize: 18,
      total: 0,
      dataList: [],
      userList: [],
      isShow: false,
      infoList: {},
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      tableHeaderList: [
        { prop: 'bhkCode', label: '索引号', width: '140', minWidth: '140', headerAlign: 'center', align: 'left', resizable: true, ifSourceShow: true },
        { prop: 'operUser', label: '操作人', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'operTime', label: '操作时间', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'logType', label: '日志模块', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true }
        // { prop: 'operContent', label: '操作内容', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true }
      ]
    }
  },
  created() {},
  mounted() {
    this.$refs.dateRangeRef && this.$refs.dateRangeRef.setDate(this.msForm.operTimeStart, this.msForm.operTimeEnd)

    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.getPersonList()
    // this.eventSearch()
  },
  methods: {
    getLogTypeList(type) {
      const obj = this.logTypeList.find(it => it.value == type)
      return obj ? obj.label : ''
    },
    //获取操作人列表
    getPersonList() {
      this.$msSystem.get(this.api + '/systematic/getUnitAllUserInfoListByUserTypes-1', { userTypes: 1 }, true, true, res => {
        this.userList = res.userInfoList
      })
    },
    //查询
    eventSearch(clear = true) {
      this.$store.commit('ROUTER_LOADING', true)
      if (clear) {
        this.msForm.currentPage = 1
      }
      this.$msSystem.get(this.api + '/npe/getCtlLogList-1', this.msForm, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.total = res.ctlLogCount
        this.dataList = res.ctlLogList
      })
    },
    //表格行被双击
    eventDbClick(row) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCtlLog-1',
        {
          rid: row.rid
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.infoList = res.ctlLog || {}
          if (this.infoList.operContent) {
            this.infoList.operContent = this.infoList.operContent.replaceAll('\n', '<br/>')
          }
          this.isShow = true
        }
      )
    },
    eventPageClick() {
      this.isShow = false
    },
    eventDateChange() {
      this.msForm.operTimeStart = this.$refs.dateRangeRef.getDateStart()
      this.msForm.operTimeEnd = this.$refs.dateRangeRef.getDateEnd()
    },
    currentChange(val) {
      this.msForm.currentPage = val
      this.eventSearch(false)
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.statis-Log-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 0;
    .form-box {
      padding-top: 10px;
      padding-left: 8px;
    }
    .table-box {
      position: relative;
      flex: 1;
      flex-direction: column;
      height: 0;
      /deep/ .ms-table {
        .el-table__body tr:last-child td {
          // border-bottom: 1px solid #c6cfde !important;
        }
      }
      .info-aside {
        position: absolute;
        top: 0;
        right: 0;
        display: flex;
        flex-direction: column;
        width: 18%;
        height: 100%;
        background: #fff;
        box-shadow: -2px 0 12px 0 rgba(0, 0, 0, 0.1);
        &-tip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 38px;
          padding: 0 10px;
          font-size: 12px;
          color: rgba(54, 68, 79, 1);
          border-bottom: 1px solid rgba(198, 207, 222, 1);
        }
        &-content {
          box-sizing: border-box;
          flex: 1;
          height: 0;
          font-size: 12px;
          line-height: 35px;
          span {
            margin-right: 3px;
          }
        }
      }
    }
  }
}
.move-enter-active,
.move-leave-active {
  transition: all 0.25s;
}
.move-enter,
.move-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
