<template>
  <!-- 对接日志查询 -->
  <div class="statis-dockinglog-query-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="eventSearch" @cl="cl" @sc="eventDelete" @eventExit="eventExit"></action-index>
    <div class="statis-dockinglog-query-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-row style="width:90%;">
          <!-- 对接平台 -->
          <el-col style="width:362px!important;">
            <el-form-item label="对接平台" style="width:100%!important;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.dockpfUid" placeholder="请选择" @change="getBusTypeList()" filterable>
                <el-option v-for="item in dockpfList" :key="item.rid" :label="item.dockpfName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 业务类别 -->
          <el-col style="width:362px!important;">
            <el-form-item label="业务类别" style="width:100%!important;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.busType" placeholder="请选择" @change="busTypeChange">
                <el-option v-for="item in busTypeList" :key="item.busType" :label="item.busTypeName" :value="item.busType"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 操作类别 -->
          <el-col style="width:362px!important;" v-show="!cjhFlag">
            <el-form-item label="操作类别" style="width:100%!important;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.opTypeList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in queTypeList" :key="item.queType" :label="item.queTypeName" :value="item.queType"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 状态 -->
          <el-col style="width:362px!important;">
            <el-form-item label="状态" style="width:100%!important;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.queueState" placeholder="请选择" clearable>
                <el-option v-for="item in queueStateList" :key="item.queueState" :label="item.queueStateName" :value="item.queueState" :disabled="item.queueState == 1 && cjhFlag"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- UID -->
          <el-col style="width:362px!important;" v-show="cjhFlag">
            <el-form-item label="UID" style="width:100%!important;">
              <el-input class="ms-input" v-model="msForm.uid" clearable placeholder="请输入UID"></el-input>
            </el-form-item>
          </el-col>
          <!-- 索引号 -->
          <el-col style="width:362px!important;">
            <el-form-item label="编号" style="width:100%!important;">
              <el-input class="ms-input" v-model="msForm.busUnq" clearable placeholder="请输入索引号或体检编号"></el-input>
            </el-form-item>
          </el-col>
          <!-- 发送时间 -->
          <el-col style="width:362px!important;">
            <el-form-item label="发送时间" style="width:100%!important;">
              <ms-date-range ref="queryDateChange" innerWidth="138" @eventDateChange="handleQueryDateChange" :clearable="false"></ms-date-range>
            </el-form-item>
          </el-col>
          <!-- 失败原因 -->
          <el-col style="width:362px!important;" v-if="!cjhFlag">
            <el-form-item label="失败原因" style="width:100%!important;">
              <el-input class="ms-input" v-model="msForm.failureReason" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </el-col>

          <!-- 套餐 -->
          <!-- <el-col style="width:362px!important;">
            <el-form-item label="套餐" style="width:100%!important;">
              <el-input class="ms-input" v-model="msForm.failureReason" placeholder="" clearable></el-input>
            </el-form-item>
          </el-col> -->
          <!-- 企业名称 -->
          <el-col style="width:362px!important;" v-if="!cjhFlag">
            <el-form-item label="企业名称" style="width:100%!important;">
              <el-input class="ms-input" v-model="msForm.crptName" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </el-col>
          <!-- 姓名 -->
          <el-col v-if="!busTypeObj.ifCrpt && !cjhFlag" style="width:362px!important;">
            <el-form-item label="姓名" style="width:100%!important;">
              <el-input class="ms-input" v-model="msForm.personName" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </el-col>
          <!-- 登记日期 -->
          <el-col v-if="!busTypeObj.ifCrpt && !cjhFlag" style="width:362px!important;">
            <el-form-item label="登记日期" style="width:100%!important;">
              <ms-date-range ref="registerDateChange" innerWidth="138" @eventDateChange="registerDateChange" :editable="false"></ms-date-range>
            </el-form-item>
          </el-col>
          <!-- 体检日期 -->
          <el-col v-if="!busTypeObj.ifCrpt && !cjhFlag" style="width:362px!important;">
            <el-form-item label="体检日期" style="width:100%!important;">
              <ms-date-range ref="peDateChange" innerWidth="138" @eventDateChange="peDateChange" :editable="false"></ms-date-range>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="statis-dockinglog-query-index-result">
      <ms-headline title="查询结果"></ms-headline>
      <div class="statis-dockinglog-query-index-result-table">
        <TableBox ref="tableBoxRef" v-if="!busTypeObj.ifCrpt" @setSelectArr="setSelectArr" :tableHeaderList="cjhFlag ? tableHeaderListCjh : tableHeaderList" :busTypeList="busTypeList" :queTypeList="queTypeList" :dockpfList="dockpfList" :queueStateList="queueStateList"></TableBox>
        <TableBox2 ref="tableBoxRefOne" v-if="busTypeObj.ifCrpt" @setSelectArr="setSelectArr" :tableHeaderListOne="tableHeaderListOne" :busTypeList="busTypeList" :queTypeList="queTypeList" :dockpfList="dockpfList" :queueStateList="queueStateList"></TableBox2>
      </div>
      <el-dialog v-el-drag-dialog top="5vh" custom-class="ms-dialog standard-dialog" title="查看报文" width="80%" :close-on-click-modal="false" :visible.sync="dialogVisible" @close="closedialog">
        <div class="dialoginputcontainer" v-html="recordRes"></div>
      </el-dialog>
      <el-dialog v-el-drag-dialog top="5vh" destroy-on-close custom-class="ms-dialog standard-dialog" title="查看报文" width="80%" :close-on-click-modal="false" :visible.sync="cjhLogDialogVisible" @close="closeCjhDialog">
        <MessageDialog :requestParams="cjhLogMessage.requestParams" :recordList="cjhLogMessage.recordList" :showVisible="cjhLogDialogVisible" />
      </el-dialog>
    </div>
  </div>
</template>

<script>
import { JsonFormat, JsonFormat2 } from './index.js'
import TableBox from '@/views/statis/dockinglogquery/components/tablebox.vue'
import TableBox2 from '@/views/statis/dockinglogquery/components/tablebox2.vue'
import MessageDialog from './components/messageDialog.vue'
export default {
  name: 'StatisDockinglogQuery',
  components: {
    TableBox,
    TableBox2,
    MessageDialog
  },
  // 定义属性
  data() {
    return {
      menuCode: '803e6cce647487dd',
      api: this.$store.state.api,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'cl', disabled: false },
        { name: 'sc', disabled: false }
      ],
      dockpfList: [],
      busTypeList: [],
      queTypeList: [],
      queueStateList: [],
      msForm: {
        dockpfUid: '',
        busType: '',
        opTypeList: [],
        queueState: '',
        uid: '',
        busUnq: '',
        queryDateStart: '',
        queryDateEnd: '',
        failureReason: '',
        crptName: '',
        personName: '',
        rcdDateStart: '',
        rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: ''
      },
      rules: {},
      id: '',

      // 列选项数组
      tableHeaderList: [
        { prop: 'busUnq', label: '索引号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkCode', label: '体检编号', width: '100', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dockpfUid', label: '对接平台', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'busType', label: '业务类别', width: '180', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'opType', label: '操作类别', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'recordTime', label: '请求时间', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'queueState', label: '状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'failureReason', label: '失败原因', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 列选项数组
      tableHeaderListOne: [
        { prop: 'busUnq', label: '索引号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'crptCode', label: '企业编号', width: '100', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'crptName', label: '企业名称', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dockpfUid', label: '对接平台', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'busType', label: '业务类别', width: '180', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'opType', label: '操作类别', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'recordTime', label: '请求时间', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'queueState', label: '状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'failureReason', label: '失败原因', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      //持久化日志列选项数组
      tableHeaderListCjh: [
        { prop: 'uid', label: 'UID', width: '300', minWidth: '300', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'busUnq', label: '编号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'busType', label: '业务类别', width: '180', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'recordTime', label: '请求时间', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'status', label: '状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'operation', label: '操作', minWidth: '100', headerAlign: 'left', align: 'left', resizable: true }
      ],

      dialogVisible: false,
      recordRes: '',
      isDockpfId: '',
      isBusType: '',
      selectArr: [],
      selectRow: {},
      busTypeObj: {},
      cjhFlag: false, //是否是持久化日志，对应uid为BDFBA32B3A6D4D89B8AF5BADB40CA542
      cjhLogDialogVisible: false,
      cjhLogMessage: {
        requestParams: '', //请求参数
        recordList: [] //请求记录
      } //持久化报文日志内容
    }
  },

  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    selectArr: {
      handler(val) {
        if (val.length > 0) {
          this.layoutActionList = [
            { name: 'cx', disabled: false },
            { name: 'cl', disabled: false },
            { name: 'sc', disabled: false }
          ]
        } else {
          this.layoutActionList = [
            { name: 'cx', disabled: false },
            { name: 'cl', disabled: true },
            { name: 'sc', disabled: true }
          ]
        }
      },
      immediate: true
    },
    // selectRow: {
    //   handler(obj) {
    //     if (obj.rid) {
    //       this.layoutActionList[2].disabled = false
    //     } else {
    //       this.layoutActionList[2].disabled = true
    //     }
    //   },
    //   immediate: true
    // }
    busTypeObj: {
      handler(obj) {
        if (obj.ifCrpt) {
          this.msForm.personName = ''
          this.msForm.rcdDateStart = ''
          this.msForm.rcdDateEnd = ''
          this.msForm.peDateStart = ''
          this.msForm.peDateEnd = ''
          this.$refs.registerDateChange && this.$refs.registerDateChange.setDate(null, null)
          this.$refs.peDateChange && this.$refs.peDateChange.setDate(null, null)
        }
        // this.eventSearch()
      },
      immediate: true
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    this.msForm.queryDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days')
    this.msForm.queryDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
    this.$refs.queryDateChange?.setDate(this.msForm.queryDateStart, this.msForm.queryDateEnd)
    this.getDockpfList()
    this.getDockpfListnpe()
  },
  // 方法集合
  methods: {
    setSelectArr(arr) {
      this.selectArr = arr
    },
    eventSearch(flage = true) {
      this.isDockpfId = this.msForm.dockpfUid
      this.isBusType = this.msForm.busType
      this.selectArr = []
      this.$nextTick(() => {
        if (this.busTypeObj.ifCrpt) {
          this.$refs.tableBoxRefOne.search(JSON.parse(JSON.stringify(this.msForm)), flage)
        } else {
          this.$refs.tableBoxRef.search(JSON.parse(JSON.stringify(this.msForm)), flage, this.cjhFlag)
        }
      })
    },
    busTypeChange() {
      this.busTypeObj = this.busTypeList.find(it => it.busType == this.msForm.busType) || {}
      this.selectArr = []
      this.eventSearch()
    },

    cl() {
      if (this.cjhFlag) {
        return this.handleClCjh()
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/dealDockingLogData-1',
        {
          dockpfUid: this.isDockpfId,
          busType: this.isBusType,
          requestList: this.selectArr
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.selectArr = []
          this.eventSearch(true)
        },
        this.onError
      )
    },
    handleClCjh() {
      this.$store.commit('ROUTER_LOADING', true)
      const idList = this.selectArr.map(i => i.rid)
      this.$msSystem.postJson(
        this.api + '/abutmentnpe/realTimeHandle-1',
        {
          idList
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.selectArr = []
          this.eventSearch(true)
        },
        this.onError
      )
    },
    eventDelete() {
      if (this.cjhFlag) {
        return this.deleteCjhLog()
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/deleteDockingLogData-1',
        {
          requestList: this.selectArr
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.selectArr = []
          this.eventSearch(false)
        },
        this.onError
      )
    },
    //删除持久化日志
    deleteCjhLog() {
      this.$store.commit('ROUTER_LOADING', true)
      const idList = this.selectArr.map(i => i.rid)
      this.$msSystem.postJson(
        this.api + '/abutmentnpe/deleteTdTjDockrealtime-1',
        {
          idList: idList
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.selectArr = []
          this.eventSearch(false)
        },
        this.onError
      )
    },

    // 导出
    dc() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/systematic/dockpfRecordExportUid-1', { ...this.msForm }, true, true, this.dockpfRecordExportUidSuccess)
    },
    dockpfRecordExportUidSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
        this.$msSystem.downloadUrlFile(`对接日志查询${time}.xls`, this.api + '/systematic/dockpfRecordExport-0?uid=' + data.uid)
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 发送时间
    handleQueryDateChange() {
      this.msForm.queryDateStart = this.$refs.queryDateChange?.getDateStart()
      this.msForm.queryDateEnd = this.$refs.queryDateChange?.getDateEnd()
    },
    // 登记时间
    registerDateChange() {
      this.msForm.rcdDateStart = this.$refs.registerDateChange?.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.registerDateChange?.getDateEnd()
    },
    // 体检时间
    peDateChange() {
      this.msForm.peDateStart = this.$refs.peDateChange?.getDateStart()
      this.msForm.peDateEnd = this.$refs.peDateChange?.getDateEnd()
    },
    detail(row) {
      if (this.cjhFlag) {
        return this.getCjhDetail(row)
      }
      this.dialogVisible = true
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDockingLogRecord-1',
        {
          rid: row.rid,
          recordUid: row.recordUid
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.recordRes = '请求报文：<br>' + JsonFormat(data.dockpfRecord.recordReq) + '<br>响应报文：<br>' + JsonFormat(data.dockpfRecord.recordRes) + '<br>对接日志：<br>' + JsonFormat2(data.dockpfRecord.dockContent)
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    //获取持久化日志详情
    getCjhDetail(row) {
      this.cjhLogDialogVisible = true
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/abutmentnpe/getTdTjDockrealtime-1',
        {
          rid: row.rid
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.cjhLogMessage = {
              requestParams: data.messageContent,
              recordList: data.tdTjDockrealtimeSubExps
            }
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    closedialog() {
      this.recordRes = ''
    },
    //关你持久化报文详情弹窗
    closeCjhDialog() {
      this.cjhLogDialogVisible = false
      this.cjhLogMessage = {
        requestParams: '',
        recordList: []
      }
    },

    // 获取对接平台列表
    getDockpfList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/systematic/getDockpfList1-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            data.dockpfList.forEach(obj => {
              obj.pyxName = this.$msBases.pyCamelChars(obj.dockpfName)
            })
            // 对接平台集合
            this.dockpfList = data.dockpfList
            this.msForm.dockpfUid = this.dockpfList[0] ? this.dockpfList[0].uid : ''
            this.getBusTypeList()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    // 获取业务类别
    getBusTypeList() {
      //实时标准 特别处理
      if (this.msForm.dockpfUid == 'BDFBA32B3A6D4D89B8AF5BADB40CA542') {
        const tsDockpfBustypeList = this.dockpfList.find(i => i.uid == this.msForm.dockpfUid)?.tsDockpfBustypeList
        const busTypes = tsDockpfBustypeList?.map(i => {
          return { ...i, busTypeName: i.busDesc, ifCrpt: false }
        })
        this.busTypeList = busTypes || []
        this.msForm.busType = this.busTypeList.length > 0 ? this.busTypeList[0].busType : ''
        this.busTypeObj = this.busTypeList.find(it => it.busType == this.msForm.busType)
        this.cjhFlag = true
        this.eventSearch()
        return
      }
      const dockpfRid = this.dockpfList.find(it => it.uid == this.msForm.dockpfUid)?.rid
      this.$msSystem.get(
        this.api + '/npe/getBusTypeList-1',
        { rid: dockpfRid },
        true,
        true,
        data => {
          if (data.type === '00') {
            // 业务类型集合
            this.busTypeList = data.busTypeList || []
            this.msForm.busType = this.busTypeList.length > 0 ? this.busTypeList[0].busType : ''
            this.busTypeObj = this.busTypeList.find(it => it.busType == this.msForm.busType)
            this.eventSearch()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
      this.cjhFlag = false
    },
    // 对接日志下拉选项查询
    getDockpfListnpe() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDockpfList-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            // 操作类别集合
            this.queTypeList = data.queTypeList
            // 记录状态集合
            this.queueStateList = data.queueStateList
            // this.cx(1)
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },

    onError() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.statis-dockinglog-query-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-search {
    .formstyle {
      padding-top: 10px;
      .ms-input {
        width: 100% !important;
      }
      .ms-date-picker {
        width: 100% !important;
      }
      .ms-select {
        width: 100% !important;
      }
    }
  }
  &-result {
    display: flex !important;
    flex: 1;
    flex-direction: column !important;
    height: 0;
    &-table {
      position: relative;
      flex: 1;
      height: 0;
    }
  }
  /deep/.ms-textarea .el-textarea__inner {
    overflow-y: auto !important;
    resize: none;
  }
  .dialoginputcontainer {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    padding: 20px 30px;
    overflow: auto;
    // div {
    //   width: 95% !important;
    //   padding: 0 30px;
    //   overflow: hidden;
    // }
  }
}
</style>
