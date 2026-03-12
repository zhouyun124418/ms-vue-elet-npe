<template>
  <div class="management-send-index">
    <!-- 身份证自动读卡 -->
    <ms-ipc style="height:170px!important" :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndexRef" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @dk="dk" @ff="openSendDailog()" @chex="undoSend()" @qddc="sendReportExport()" @eventExit="eventExit"></action-index>
    <div class="management-send-index-content">
      <!-- 左侧信息 -->
      <div class="management-send-index-content-left">
        <ms-headline title="检索条件" class="ms-headline"></ms-headline>
        <send-searchconditions-index ref="sendSearchconditionsIndex" @eventSearch="eventSearch"></send-searchconditions-index>
        <!-- 待发放 -->
        <ms-headline title="待发放" class="ms-headline"></ms-headline>
        <send-waitprint-index ref="sendWaitprintIndex"></send-waitprint-index>
      </div>
      <!-- 右侧信息 -->
      <div class="management-send-index-content-right">
        <ms-headline title="检索结果" class="ms-headline"></ms-headline>
        <send-searchresult-index ref="sendSearchresultIndex" @eventChecked="eventChecked"></send-searchresult-index>
      </div>
      <el-dialog custom-class="ms-dialog" :title="ifIssueFlag ? '报告发放' : '撤销报告发放'" width="600px" :visible.sync="sendDialogShow" :close-on-click-modal="false">
        <el-form class="ms-form" :inline="true" key="dialogSearch" ref="dialogSearch" :model="dialogSearch" :rules="rules">
          <div style="padding:10px 10px 15px">
            <el-form-item label-width="70px" label="发放模式" prop="grantMode">
              <el-select class="ms-select ms-select-grant" popper-class="ms-select-popper" v-model="dialogSearch.grantMode" placeholder="请选择" clearable>
                <el-option v-for="item in grantModesList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="70px" label="领取日期" prop="receiveDate">
              <el-date-picker class="ms-date-picker" :innerWidth="200" popper-class="ms-date-picker-popper" v-model="dialogSearch.receiveDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noOverToday()"></el-date-picker>
            </el-form-item>
            <el-form-item label-width="70px" label="领取人" prop="ifSelfReceive">
              <el-radio-group class="ms-radio-group" v-model="dialogSearch.ifSelfReceive">
                <el-radio class="ms-radio" :label="true">本人</el-radio>
                <el-radio class="ms-radio" :label="false">非本人</el-radio>
              </el-radio-group>
            </el-form-item>
            <template v-if="!dialogSearch.ifSelfReceive">
              <el-form-item label-width="0px" prop="receiveUserName">
                <el-input style="width:120px !important;" class="ms-input" v-model.trim="dialogSearch.receiveUserName" placeholder="请输入内容" clearable></el-input>
              </el-form-item>
              <el-form-item label-width="70px" label="联系方式" prop="receiveMobileTel" :rules="[{ required: true, validator: $msValidate.mobilePhone, trigger: ['change', 'blur'] }]">
                <el-input style="width:160px !important;" class="ms-input" v-model.trim="dialogSearch.receiveMobileTel" placeholder="请输入内容" clearable></el-input>
              </el-form-item>
            </template>
            <el-form-item label-width="70px" label="备注">
              <el-input style="width:482px !important;" class="ms-textarea ms-textarea-y" type="textarea" v-model="dialogSearch.grantRmk" :autosize="{ minRows: 1, maxRows: 5 }" placeholder="请输入内容" :maxlength="250" clearable></el-input>
            </el-form-item>
          </div>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button class="ms-button ms-button-secondary-28" @click="eventDialogCancel">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventDialogSure">确认</el-button>
        </span>
      </el-dialog>
      <!-- 处理进度弹框 -->
      <com-pregress-index ref="comProgress"></com-pregress-index>
    </div>
  </div>
</template>

<script>
import SendSearchconditionsIndex from './components/searchconditions/index'
import SendWaitprintIndex from './components/waitprint/index'
import SendSearchresultIndex from './components/searchresult/index'
import ComPregressIndex from './components/progress/Index.vue'
export default {
  name: 'ManagementSendIndex',
  components: {
    SendSearchconditionsIndex,
    SendWaitprintIndex,
    SendSearchresultIndex,
    ComPregressIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      menuCode: '8b068309fe63e6c1',
      setSearchData: {
        currentPage: 1
      },
      checkList: [],
      ridList: [],
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dk', disabled: false },
        { name: 'ff', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'qddc', disabled: true, btncode: 'cb0cd0cd27f426b3' }
      ],
      // 发放撤销标志
      ifIssueFlag: true,
      sendDialogShow: false,
      grantModesList: [
        { key: '1', value: '邮寄' },
        { key: '2', value: '领取' }
      ],
      dialogSearch: {
        grantMode: '',
        receiveDate: '',
        ifSelfReceive: true,
        receiveUserName: '',
        receiveMobileTel: '',
        grantRmk: ''
      },
      rules: {
        grantMode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择发放模式')
            },
            trigger: ['change', 'blur']
          }
        ],
        receiveDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择发放日期')
            },
            trigger: ['change', 'blur']
          }
        ],
        receiveUserName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入发放人人员姓名')
            },
            trigger: ['change', 'blur']
          }
        ],
        receiveMobileTel: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入联系方式')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      idc: '',
      isAutoSend: false
    }
  },
  created() {},
  mounted() {
    this.eventSearch()
    this.getIdSendAuto()
  },
  watch: {
    checkList: {
      handler(newList) {
        if (newList.length === 0) {
          this.layoutActionList.map(el => {
            if (el.name !== 'cx' && el.name !== 'dk') this.$set(el, 'disabled', true)
            return el
          })
        } else {
          let GrantCount = 0
          newList.map(el => {
            if (el.ifGrant === true) {
              GrantCount = GrantCount + 1
            }
            return GrantCount
          })
          if (GrantCount == 0 && newList.length > 0) {
            // 选中未发放的
            this.layoutActionList.map((el, index) => {
              if (index == 3) {
                this.$set(el, 'disabled', true)
                return el
              } else {
                this.$set(el, 'disabled', false)
                return el
              }
            })
          } else if (GrantCount > 0 && newList.length > 0 && GrantCount === newList.length) {
            // 选中已发放的
            this.layoutActionList.map((el, index) => {
              if (index == 2) {
                this.$set(el, 'disabled', true)
                return el
              } else {
                this.$set(el, 'disabled', false)
                return el
              }
            })
          } else if (GrantCount > 0 && newList.length > 0 && GrantCount < newList.length) {
            //选中已发放和未发放的
            this.layoutActionList.map((el, index) => {
              if (index == 4) {
                this.$set(el, 'disabled', false)
                return el
              } else {
                this.$set(el, 'disabled', true)
                return el
              }
            })
          }
        }
      },
      deep: true
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  methods: {
    getIdSendAuto() {
      this.$msSystem.get(
        this.$store.state.api + '/systematic/getParameterListByParameterKeys-0',
        { parameterKeys: 'REPORT_AUTO_PUBLISH' },
        false,
        true,
        data => {
          const parameterList = data.parameterList
          if (parameterList.length === 0) {
            this.isAutoSend = false
          } else {
            this.isAutoSend = parameterList[0].parameterValue == 1 ? true : false
          }
        },
        error => {
          this.isAutoSend = false
        }
      )
    },
    dk() {
      this.$refs[`${this.wsAutoDllIdcRef}`] &&
        this.$refs[`${this.wsAutoDllIdcRef}`].send({
          apuType: 'IDC',
          operate: 'readIDC',
          port: '1001'
        })
    },
    idcReadInfo(result) {
      if (result['state'] !== undefined || result['content'] === undefined) return
      const data = result['content']
      if (data.success != '1') return
      this.idc = data.IDCard
      this.$refs.sendSearchconditionsIndex.searchObj.idc = this.idc
      this.cx()
    },
    cx() {
      this.$refs.sendSearchconditionsIndex.gotoSearch()
    },
    // 打开发放弹框
    openSendDailog() {
      this.ifIssue = true
      if (this.isAutoSend) {
        this.dialogSearch = {
          grantMode: '2',
          receiveDate: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
          ifSelfReceive: true,
          receiveUserName: '',
          receiveMobileTel: '',
          grantRmk: ''
        }
        this.eventSend()
      } else {
        this.sendDialogShow = true
        this.dialogSearch = {
          grantMode: '',
          receiveDate: '',
          ifSelfReceive: true,
          receiveUserName: '',
          receiveMobileTel: '',
          grantRmk: ''
        }
        // 重置
        this.$refs['dialogSearch'] && this.$refs['dialogSearch'].resetFields()
      }
    },
    // 发放弹框取消
    eventDialogCancel() {
      this.sendDialogShow = false
    },
    // 发放弹框确认
    eventDialogSure() {
      this.$refs.dialogSearch.validate(valid => {
        if (valid) {
          this.eventSend()
          this.sendDialogShow = false
        }
      })
    },
    // 撤销发放
    undoSend() {
      this.ifIssue = false
      this.$refs.comProgress.setShow(false, this.ridList)
      this.eventSend()
    },
    // 报告发放/撤销
    eventSend() {
      const { grantMode, receiveDate, ifSelfReceive, receiveUserName, receiveMobileTel, grantRmk } = this.dialogSearch
      const param = {
        ridList: this.ridList && this.ridList.length > 0 ? this.ridList.join(',') : '',
        ifIssue: this.ifIssue
      }
      // 发放
      if (this.ifIssue) {
        param.grantMode = grantMode
        param.receiveDate = receiveDate
        param.ifSelfReceive = ifSelfReceive
        param.receiveUserName = receiveUserName
        param.receiveMobileTel = receiveMobileTel
        param.grantRmk = grantRmk
      }
      this.$msSystem.post(
        this.api + '/npe/modifyBhkrptState-1',
        param,
        true,
        true,
        data => {
          if (data.type === '00') {
            // 显示批量处理弹框
            if (this.ifIssue) {
              this.$refs.comProgress.setShow(this.ifIssue, this.ridList)
            }
            // 设置批量处理成功
            this.$refs.comProgress.setMsForm('3')
            this.$refs.comProgress.setError(false)
            // 刷新列表
            this.eventSearch()
            // 刷新左侧待发放数据
            this.$refs.sendWaitprintIndex.getPrintcount()
          } else if (data.type === '99') {
            this.$refs.comProgress.setError(true)
            this.$msSystem.message(`${data.mess}`, 'error')
          } else {
            this.$refs.comProgress.setError(true)
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    eventSearch() {
      this.setSearchData = this.$refs.sendSearchconditionsIndex.getSearchData()
      this.setdata()
    },
    setdata() {
      this.$refs.sendSearchresultIndex.setSearchData(this.setSearchData)
    },
    // 选择
    eventChecked(data) {
      this.checkList = data
      this.ridList = []
      data.map(el => {
        this.ridList.push(el.rid)
      })
    },
    // 报告发放清单导出
    sendReportExport() {
      this.$msSystem.postJson(this.api + '/npe/getBhkrptIssueExoprtUid-1', { ridList: this.ridList }, true, true, data => {
        if (data.type == '00') {
          this.$msSystem.downloadUrlFile(`报告发放清单${this.$msSystem.formatDate(new Date(), 'MMDD')}.xls`, this.api + '/npe/getBhkrptIssueExoprt-0?uid=' + data.uid)
        }
      })
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    error(data) {
      this.$msSystem.message(`${data.mess}`, 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.management-send-index {
  height: 100%;
  /deep/.ms-select-grant {
    width: 242px !important;
  }
  &-top {
    display: flex;
    align-items: center;
    height: 60px !important;
    padding-left: 12px !important;
    background: rgba(242, 247, 249, 1) !important;
    box-shadow: inset 0 -1px 0 rgba(219, 224, 226, 1), 0 1px 12px rgba(0, 0, 0, 0.15) !important;
    /deep/.ms-button.ms-button-updown {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
    }
  }
  &-content {
    display: flex;
    width: 100%;
    height: calc(100% - 60px);
    background: var(--pageBackGroundColor) !important;
    &-left {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: 346px !important;
      height: 100%;
      padding-bottom: 20px;
      border-right: 4px solid #d1d6df;
    }
    &-right {
      width: calc(100% - 346px);
    }
  }
  /deep/.ms-textarea-y .el-textarea__inner {
    overflow-y: auto !important;
  }
}
</style>

<style lang="less"></style>
