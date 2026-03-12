<template>
  <!-- 上传数据处理 -->
  <div class="statis-upload-data-processing-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @cl="cl" @ckrz="ckrz" @sc="sc" @eventExit="eventExit"></action-index>
    <div class="statis-upload-data-processing-index-content">
      <div class="statis-upload-data-processing-index-content-left">
        <div>
          <ms-headline title="查询条件"></ms-headline>
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" label-width="70px">
            <!-- 对接平台 -->
            <el-form-item label="对接平台" prop="">
              <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.dockpfUid" placeholder="请选择" @change="getBusTypeList()">
                <el-option v-for="item in dockpfList" :key="item.rid" :label="item.dockpfName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <!-- 业务类别 -->
            <el-form-item label="业务类别">
              <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.busType" placeholder="请选择">
                <el-option v-for="item in busTypeList" :key="item.busType" :label="item.busTypeName" :value="item.busType"></el-option>
              </el-select>
            </el-form-item>
            <!-- 状态 -->
            <el-form-item label="状态">
              <el-radio-group v-model="msForm.queueState">
                <el-radio v-for="obj in statusList" :key="obj.queueState" class="ms-radio" :label="obj.queueState">{{ obj.queueStateName }}</el-radio>
              </el-radio-group>
            </el-form-item>
            <!-- 姓名 -->
            <el-form-item label="姓名" v-if="~~msForm.busType == 4 || ~~msForm.busType == 3 || ~~msForm.busType == 9 || ~~msForm.busType == 2 || ~~msForm.busType == 6 || ~~msForm.busType == 30 || ~~msForm.busType == 998 || ~~msForm.busType == 51 || ~~msForm.busType == 36">
              <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.personName" placeholder="" clearable></el-input>
            </el-form-item>
            <!-- 套餐名称 -->
            <el-form-item label="套餐名称" v-if="~~msForm.busType == 4 || ~~msForm.busType == 6 || ~~msForm.busType == 30 || ~~msForm.busType == 51 || ~~msForm.busType == 36">
              <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.progNames" placeholder="" clearable></el-input>
            </el-form-item>
            <!-- 企业名称 -->
            <el-form-item label="企业名称" prop="" v-if="~~msForm.busType !== 10">
              <unit-index ref="crptRef" :innerWidth="256" @eventCrptChange="eventCrptChange"></unit-index>
            </el-form-item>
            <!-- 体检机构 -->
            <el-form-item label="检查机构" v-if="msForm.busType == 998">
              <el-select class="ms-select" style="width:256px !important" v-model="msForm.unitUid" placeholder="请选择" popper-class="ms-select-popper" clearable>
                <el-option v-for="item in checkUnitList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <!-- 上传日期 -->
            <el-form-item label="上传日期" v-if="msForm.queueState === '2' || msForm.queueState === '3'">
              <ms-date-range ref="uploadDateRef" @eventDateChange="eventUploadDateChange"></ms-date-range>
            </el-form-item>
            <!-- 失败原因 -->
            <el-form-item label="失败原因" v-if="msForm.queueState === '3'">
              <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.failureReason" placeholder="" clearable></el-input>
            </el-form-item>
            <!-- 企业状态 -->
            <el-form-item label="企业状态" v-if="msForm.busType == 5 || msForm.busType == 50">
              <el-radio-group v-model="msForm.perCrptIfEnable">
                <el-radio class="ms-radio" :label="1">全部</el-radio>
                <el-radio class="ms-radio" :label="2">启用</el-radio>
                <el-radio class="ms-radio" :label="3">停用</el-radio>
              </el-radio-group>
            </el-form-item>
            <!-- 体检编号 -->
            <el-form-item label="体检编号" v-if="msForm.busType == 1 || msForm.busType == 4 || msForm.busType == 6 || msForm.busType == 30 || msForm.busType == 998 || msForm.busType == 51 || msForm.busType == 36">
              <el-input class="ms-input" v-model="msForm.bhkCodeStart" placeholder="请输入" style="width:120px !important" clearable></el-input>
              <div class="ms-date-range-line"></div>
              <el-input class="ms-input" v-model="msForm.bhkCodeEnd" placeholder="请输入" style="width:120px !important" clearable></el-input>
            </el-form-item>
            <!-- 登记日期 -->
            <el-form-item label="登记日期" v-if="msForm.busType == 1 || msForm.busType == 4 || msForm.busType == 6 || msForm.busType == 30 || msForm.busType == 51 || msForm.busType == 36">
              <ms-date-range ref="rcdDateRef" @eventDateChange="eventRcdDateChange"></ms-date-range>
            </el-form-item>
            <!-- 体检日期 -->
            <el-form-item label="体检日期" v-if="msForm.busType == 1 || msForm.busType == 4 || msForm.busType == 6 || msForm.busType == 30 || msForm.busType == 51 || msForm.busType == 36">
              <ms-date-range ref="peDateRef" @eventDateChange="eventPeDateChange"></ms-date-range>
            </el-form-item>
            <el-button class="ms-button ms-button-text-icon-28 searchbtn" @click="cx">
              <i class="iconfont icon_op-Search-F"></i>
              <span style="color:#000;">
                检索
              </span>
            </el-button>
          </el-form>
        </div>
        <UploadStatistics ref="uploadstatisticsref" v-show="isShowTj"></UploadStatistics>
      </div>
      <div class="statis-upload-data-processing-index-content-right">
        <ms-headline title="查询结果"></ms-headline>
        <div class="statis-upload-data-processing-index-content-right-table">
          <UploadDataProcessingTable ref="tableref" :params="msForm" @getcheckArr="getcheckArr" @getcheckrid="getcheckrid"></UploadDataProcessingTable>
        </div>
      </div>
    </div>
    <el-dialog v-el-drag-dialog top="5vh" custom-class="ms-dialog standard-dialog" title="查看报文" width="80%" :close-on-click-modal="false" :visible.sync="dialogVisible" @close="closedialog">
      <div class="dialoginputcontainer">
        <div class="table">
          <el-table ref="dialogtableref" class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="dataList" @row-click="rowclick" highlight-current-row border stripe>
            <el-table-column prop="recordTime" label="上传日期" header-align="center" align="left">
              <template slot-scope="scope">
                <span>{{ scope.row.recordTime.substring(0, 10) }}</span>
                <ms-sign style="margin-left:5px;line-height: 16px" innerBgColor="#1F83FB" v-if="scope.row.queueState === 1">待上传</ms-sign>
                <ms-sign style="margin-left:5px;line-height: 16px" innerBgColor="#41b678" v-if="scope.row.queueState === 2">成功</ms-sign>
                <ms-sign style="margin-left:5px;line-height: 16px" innerBgColor="#e75d55" v-if="scope.row.queueState === 3">失败</ms-sign>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="content">
          <ms-headline title="报文内容"></ms-headline>
          <div>
            <div v-html="recordRes"></div>
            <div v-if="recordResOne" style="font-weight: 700; color: #000;">响应报文：</div>
            <div v-if="recordResOne" v-text="recordResOne"></div>
            <div v-if="recordResTwo" style="font-weight: 700; color: #000;">解析报文：</div>
            <div v-if="recordResTwo" v-text="recordResTwo"></div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import UploadDataProcessingTable from './components/uploadProcessingTable.vue'
import UploadStatistics from './components/uploadStatistics.vue'
import { JsonFormat, isJSON } from './index.js'

export default {
  name: 'StatisUploadDataProcessing',
  components: { UploadDataProcessingTable, UploadStatistics },
  data() {
    return {
      menuCode: 'f9fc733f559f82d3',
      api: this.$store.state.api,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'cl', disabled: true },
        { name: 'ckrz', disabled: true },
        { name: 'sc', disabled: true }
      ],
      msForm: {
        dockpfUid: null,
        busType: null,
        queueState: '3',
        queryDateStart: null,
        queryDateEnd: null,
        failureReason: null,
        perCrptId: null,
        bhkCodeStart: null,
        bhkCodeEnd: null,
        rcdDateStart: null,
        rcdDateEnd: null,
        peDateStart: null,
        peDateEnd: null,
        perCrptIfEnable: 1,
        personName: '',
        progNames: '',
        unitUid: ''
      },
      checkUnitList: [],
      msFormSource: {},
      rules: {},
      dockpfList: [],
      busTypeList: [],
      statusList: [],
      oriStatusList: [],
      dialogVisible: false,
      recordRes: '',
      recordResOne: '',
      recordResTwo: '',
      checkedrid: null,
      checkedObj: {
        dockpfUid: '',
        busType: '',
        busUnq: '',
        rid: ''
      },
      dataList: [],
      isShowTj: true,
      selectArr: [],
      unUploadBusTypeList: []
    }
  },
  computed: {},
  // 监控data中的数据变化
  watch: {
    'msForm.busType': {
      handler(newV) {
        this.getFilterUploadList()
        if (newV == 3) {
          this.msForm.queueState = '2'
        } else {
          this.msForm.queueState = '3'
        }
        if (![2, 3, 4, 6, 9, 30, 51, 36].includes(newV)) {
          this.msForm.personName = ''
        }
        if (![4, 6, 30, 51, 36].includes(newV)) {
          this.msForm.progNames = ''
        }
        if (this.msForm.busType != 1 && this.msForm.busType != 2) {
          this.isShowTj = true
          this.$nextTick(() => {
            this.$refs.uploadstatisticsref.getPrintcount({
              dockpfUid: this.msForm.dockpfUid,
              busType: this.msForm.busType,
              queryDateStart: this.msForm.queryDateStart,
              queryDateEnd: this.msForm.queryDateEnd
            })
          })
        } else {
          this.isShowTj = false
        }
      }
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  async mounted() {
    // 退出
    window['eventTabsWillRemove'] = this.eventExit
    try {
      // 获取对接平台列表
      await this.getDockpfList()
      await this.getBusTypeList()
      // 对接日志下拉选项查询
      await this.getDockpfListnpe()
      // 获取支持展示待上传数据的业务类型
      await this.getToBeUploadedBusTypeList()
    } catch (mess) {
      this.$msSystem.message(mess, 'error')
    }
    this.getCheckUnit()
  },
  // 方法集合
  methods: {
    // 获取对接平台列表
    async getDockpfList() {
      this.$store.commit('ROUTER_LOADING', true)
      return new Promise((resolve, reject) => {
        this.$msSystem.get(
          this.api + '/systematic/getDockpfList1-1',
          {},
          true,
          true,
          data => {
            if (data.type === '00') {
              data.dockpfList.forEach(obj => {
                obj.pyxName = this.$msBases.pyCamelChars(obj.dockpfName)
              })
              // 对接平台集合
              this.dockpfList = data.dockpfList || []
              this.msForm.dockpfUid = this.dockpfList.length > 0 ? this.dockpfList[0].uid : ''
              resolve()
              // this.getBusTypeList(fun)
            } else {
              this.$store.commit('ROUTER_LOADING', false)
              reject(data.mess)
              // this.$msSystem.message(data.mess, 'error')
            }
          },
          this.onError
        )
      })
    },
    async getBusTypeList() {
      return new Promise((resolve, reject) => {
        const obj = this.dockpfList.find(item => item.uid == this.msForm.dockpfUid)
        this.$msSystem.get(
          this.api + '/npe/getBusTypeList-1',
          { rid: obj?.rid },
          true,
          true,
          data => {
            if (data.type === '00') {
              // 业务类型集合
              this.busTypeList = data.busTypeList || []
              this.msForm.busType = this.busTypeList.length > 0 ? this.busTypeList[0].busType : ''
              resolve()
            } else {
              this.$store.commit('ROUTER_LOADING', false)
              reject(data.mess)
              // this.$msSystem.message(data.mess, 'error')
            }
          },
          this.onError
        )
      })
    },
    // 对接日志下拉选项查询
    async getDockpfListnpe() {
      return new Promise((resolve, reject) => {
        this.$msSystem.get(
          this.api + '/npe/getDockpfList-1',
          {},
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type === '00') {
              this.oriStatusList = data.queueStateList
              resolve()
            } else {
              this.$store.commit('ROUTER_LOADING', false)
              reject(data.mess)
              // this.$msSystem.message(data.mess, 'error')
            }
          },
          this.onError
        )
      })
    },
    // 获取支持展示待上传数据的业务类型
    async getToBeUploadedBusTypeList() {
      return new Promise((resolve, reject) => {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.get(
          this.api + '/npe/getToBeUploadedBusTypeList-1',
          {},
          true,
          true,
          data => {
            if (data.type === '00') {
              this.unUploadBusTypeList = data.unUploadBusTypeList || []
              this.getFilterUploadList()
              this.$store.commit('ROUTER_LOADING', false)
              // this.cx(1)
              this.$refs.tableref.updatetable()
              resolve()
            } else {
              this.$store.commit('ROUTER_LOADING', false)
              reject(data.mess)
              // this.$msSystem.message(data.mess, 'error')
            }
          },
          this.onError
        )
      })
    },
    // 过滤待上传
    getFilterUploadList() {
      // 过滤是否有待上传
      if (!this.unUploadBusTypeList.includes(this.msForm.busType)) {
        this.statusList = this.oriStatusList.filter(e => e.queueStateName !== '待上传')
        this.$refs.uploadstatisticsref && this.$refs.uploadstatisticsref.setUploadReview(false)
      } else {
        this.statusList = this.oriStatusList || []
        this.$refs.uploadstatisticsref && this.$refs.uploadstatisticsref.setUploadReview(true)
      }
      const arr = this.statusList.filter(e => e.queueStateName === '失败')
      if (arr.length) {
        this.msForm.queueState = arr[0]?.queueState
      }
    },
    // 获取检查机构列表
    getCheckUnit() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, result => {
        this.checkUnitList = result.unitList
      })
    },
    // 操作栏按钮初始化
    initBtn() {
      this.layoutActionList.forEach(e => {
        if (e.name === 'cx') {
          e.disabled = false
        } else if (e.name === 'cl' || e.name === 'sc' || e.name === 'ckrz') {
          e.disabled = true
        }
      })
    },
    // 操作栏按钮动态修改
    handlerBtnList(list) {
      this.layoutActionList.forEach(e => {
        const res = list.find(e1 => e1 === e.name)
        if (res) {
          e.disabled = true
        } else {
          e.disabled = false
        }
      })
    },
    // 查询方法
    async cx() {
      this.msFormSource = JSON.parse(JSON.stringify(this.msForm))
      this.$nextTick(() => {
        if (this.msForm.queueState == 2 || this.msForm.queueState == 3) {
          this.$refs.tableref.isshowcheckbox = true
        } else {
          this.$refs.tableref.isshowcheckbox = false
        }
        this.$refs.tableref.searchTableList(1, true)
      })
    },
    // 处理
    cl() {
      this.$store.commit('ROUTER_LOADING', true)
      const arr = []
      this.selectArr.forEach(item => {
        arr.push({ rid: item.rid })
      })
      this.$msSystem.postJson(
        this.api + '/npe/dealWithAnomalous-1',
        {
          dockpfUid: this.msFormSource.dockpfUid,
          busType: this.msFormSource.busType,
          queueState: this.msFormSource.queueState,
          requestList: arr
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message(data.mess, 'success')
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    getcheckrid(row) {
      this.checkedObj = {
        dockpfUid: row.dockpfUid,
        busType: row.busType,
        rid: row.rid,
        busUnq: row.busUnq,
        opType: row.opType
      }
      this.checkedrid = row.rid
      this.handlerSelect(this.checkedrid)
    },
    handlerSelect(newV) {
      if (newV) {
        if (this.msForm.queueState === '1') {
          // 操作栏按钮初始化
          this.initBtn()
        } else if (this.msForm.queueState === '2' && (~~this.msForm.busType === 6 || ~~this.msForm.busType === 30 || ~~this.msForm.busType === 51 || ~~this.msForm.busType == 36) && this.checkedObj.opType !== 3) {
          this.layoutActionList[0].disabled = false
          this.layoutActionList[2].disabled = false
          this.layoutActionList[3].disabled = false
          if (this.selectArr.length > 0) {
            this.layoutActionList[1].disabled = false
          } else {
            this.layoutActionList[1].disabled = true
          }
        } else {
          if (this.selectArr.length > 0) {
            this.handlerBtnList(['sc'])
          } else {
            this.handlerBtnList(['sc', 'cl'])
          }
        }
      } else {
        this.initBtn()
        if (this.selectArr.length > 0) {
          this.layoutActionList[1].disabled = false
        } else {
          this.layoutActionList[1].disabled = true
        }
      }
    },
    getcheckArr(arr) {
      this.selectArr = arr
      if (this.selectArr.length > 0) {
        this.layoutActionList[1].disabled = false
      } else {
        this.layoutActionList[1].disabled = true
      }
    },
    // 查看日志
    ckrz() {
      this.dialogVisible = true
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDockingRecord-1',
        this.checkedObj,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.dataList = data.tsDockpfRecordExpList || []
            if (this.dataList.length > 0) {
              this.getText(this.dataList[0])
              this.$nextTick(() => {
                this.$refs.dialogtableref.setCurrentRow(this.dataList[0])
              })
            }
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    // 删除
    async sc() {
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('是否删除？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .catch(err => err)
      if (res !== 'confirm') return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.post(this.api + '/npe/deleteDocking-1', this.checkedObj, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type == '00') {
          this.$msSystem.message(res.mess, 'success')
          this.cx(1)
        } else {
          this.$msSystem.message(res.mess, 'error')
        }
      })
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 获取指定页码的数据集合
    currentChange(currentPage) {
      this.searchTableList(currentPage, false)
    },
    // 企业名称
    eventCrptChange() {
      this.msForm.perCrptId = this.$refs.crptRef.getCrpt()?.rid || ''
    },
    // 上传日期
    eventUploadDateChange() {
      this.msForm.queryDateStart = this.$refs.uploadDateRef.getDateStart()
      this.msForm.queryDateEnd = this.$refs.uploadDateRef.getDateEnd()
    },
    // 登记日期
    eventRcdDateChange() {
      this.msForm.rcdDateStart = this.$refs.rcdDateRef.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.rcdDateRef.getDateEnd()
    },
    // 体检日期
    eventPeDateChange() {
      this.msForm.peDateStart = this.$refs.peDateRef.getDateStart()
      this.msForm.peDateEnd = this.$refs.peDateRef.getDateEnd()
    },
    // 关闭弹窗
    closedialog() {
      this.recordResOne = ''
      this.recordResTwo = ''
      this.recordRes = ''
      this.$refs.dialogtableref.setCurrentRow(-1)
    },
    getText(row) {
      if (isJSON(row.recordRes)) {
        const transformStr = row.transformStr ? '<br><span style="font-weight: 700; color: #000;">解析报文：</span><br>' + JsonFormat(row.transformStr) : ''
        this.recordRes = '<span style="font-weight: 700; color: #000;">请求报文：</span><br>' + JsonFormat(row.recordReq) + '<br><span style="font-weight: 700; color: #000;">响应报文：</span><br>' + JsonFormat(row.recordRes) + transformStr
        this.recordResOne = ''
        this.recordResTwo = ''
      } else {
        this.recordRes = '<span style="font-weight: 700; color: #000;">请求报文：</span><br>' + JsonFormat(row.recordReq)
        this.recordResOne = JsonFormat(row.recordRes)
        this.recordResTwo = row.transformStr ? JsonFormat(row.transformStr) : ''
      }
    },
    rowclick(row) {
      this.recordResOne = ''
      this.recordResTwo = ''
      this.recordRes = ''
      //JSON数据格式化
      this.getText(row)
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
.dialoginputcontainer {
  display: flex;
  justify-content: center;
  width: 100%;
  height: 100%;
  .table {
    width: 175px;
  }
  .content {
    flex: 1;
    > div {
      height: calc(100% - 50px);
      padding: 0 30px;
      overflow: auto;
    }
  }
}
.statis-upload-data-processing-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-content {
    display: flex;
    width: 100%;
    height: calc(100% - 54px);
    &-left {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      width: 344px;
      height: 100%;
      border-right: 4px solid #d1d6df;
      .formstyle {
        margin-top: 8px;
        .searchbtn {
          width: 307px;
          margin-left: 19px;
        }
      }
    }
    &-right {
      display: flex;
      flex-direction: column;
      width: calc(100% - 344px);
      height: 100%;
      &-table {
        height: calc(100% - 60px);
      }
    }
  }
}
</style>
