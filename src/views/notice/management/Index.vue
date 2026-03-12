<template>
  <div class="notice-management-index">
    <div class="notice-management-box">
      <action-index ref="actionindex" :layoutActionList="layoutActionList" @cx="eventSearch" @hc="addChgdhx" @chex="revokeChgdhx" @mbpz="dyTempaltePz" @dy="printBhkdhx" @eventClear="eventClear" @eventExit="eventExit" @resetPrinter="resetPrinter">
        <div slot="btn-right">
          <el-checkbox-group v-model="checkList" class="ms-checkbox-group" v-if="tab === 0">
            <el-checkbox class="ms-checkbox" label="0">合成后立即打印</el-checkbox>
            <el-checkbox class="ms-checkbox" label="1" :disabled="checkList.indexOf('0') < 0">打印前预览</el-checkbox>
          </el-checkbox-group>
        </div>
      </action-index>
      <div class="notice-management-box-tab">
        <div class="notice-management-box-tab-li" :class="{ active: tab === 0 }" @click="tabFul(0)">通知单合成</div>
        <div class="notice-management-box-tab-li" :class="{ active: tab === 1 }" @click="tabFul(1)">通知单查询</div>
      </div>
      <div class="notice-management-box-content" ref="box">
        <div class="notice-management-box-content-left">
          <!-- 通知单合成-->
          <keep-alive>
            <notice-management-synthetic-index ref="syntheticRef" :boxTabHeight="boxTabHeight" @selectCheckList="selectCheckList" @currentSelect="currentChangeRow" v-if="tab === 0"></notice-management-synthetic-index>
          </keep-alive>
          <!-- 通知单查询-->
          <keep-alive>
            <notice-management-search-index ref="searchRef" :boxTabHeight="boxTabHeight" @chgdhx="selectChgdhx" :addChgdhxcod="chgdhxcod" v-if="tab === 1" @currentSelect="currentChangeRow"></notice-management-search-index>
          </keep-alive>
        </div>
        <div class="notice-management-box-content-right">
          <!--右侧详情-->
          <notice-management-detail-index ref="detailRef" @personRid="getDeletePersonRid" :detailIndex="detailIndex" :chargeNames="chargeNames" :tabType="tab" @commitChgdhx="commitChgdhx"></notice-management-detail-index>
        </div>
      </div>
    </div>
    <!-- fastreport 打印、预览-->
    <frprint :ref="frprint"></frprint>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
  </div>
</template>

<script>
import NoticeManagementSyntheticIndex from './synthetic/Index.vue'
import NoticeManagementDetailIndex from './detail/Index.vue'
import NoticeManagementSearchIndex from './search/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import Tool from './js/tool'
export default {
  name: 'NoticeManagementIndex',
  components: {
    NoticeManagementSyntheticIndex,
    NoticeManagementDetailIndex,
    NoticeManagementSearchIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '09230eb2ca7366c3',
      contentList: ['通知单合成', '通知单查询'],
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      frprint: 'frprint' + this.$msSystem.uuid(),
      innerHeight: 100,
      divHeight: 50,
      clientHeight: 0,
      tab: 0,
      detailIndex: {
        checkList: [], //合成数据
        chgdhx: {} //查询数据
      },
      chargeNames: {},
      chgdhxcod: '',
      checkList: [],
      selectRow: null,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'hc', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'dy', disabled: true },
        { name: 'mbpz', disabled: true }
      ],
      boxTabHeight: 0
    }
  },
  watch: {
    checkList: {
      async handler(newValue, oldValue) {
        if (newValue.length > 0 && newValue.indexOf('0') < 0) {
          this.checkList = []
        }
        await this.$msJsStore.addJsStore([{ key: CodeEnum.NOTICE_PRINT.key, value: this.checkList.join(',') }])
      },
      deep: true
    },
    selectRow: {
      handler(v) {
        const index = this.layoutActionList.findIndex(e => e.name === 'mbpz')
        if (!v) {
          this.layoutActionList[index].disabled = true
        } else {
          this.layoutActionList[index].disabled = false
        }
      },
      immediate: true
    },
    tab(newV) {
      this.$nextTick(() => {
        this.eventSearch()
      })
    }
  },
  created() {
    // 页面初始化清空体检类型
    this.getParameterListByParameterKeys()
  },
  async mounted() {
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('notice-management-box-tab'), (offsetWidth, offsetHeight) => (this.boxTabHeight = offsetHeight))
    const checkStr = await this.$msJsStore.getJsStore(CodeEnum.NOTICE_PRINT.key)
    if (checkStr) {
      this.checkList = checkStr.split(',')
    }
  },
  computed: {
    submiIconSvg() {
      return `background: url(${require('@/assets/ico/ic_cz-submit.svg')}) center center no-repeat`
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    // 通知单打印模板配置
    dyTempaltePz() {
      const data = {
        requestmode: 'get',
        api: '/npe/printBhkdhx-1',
        params: { rid: this.selectRow.rid }
      }
      Tools.setFsPrintContTemplate(this, this.msFastreport, data)
    },
    // 通知单打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 查询
    eventSearch() {
      // 通知单合成
      if (this.tab === 0) return this.$refs.syntheticRef && this.$refs.syntheticRef.getNoticeBhkList()
      // 通知单查询
      if (this.tab === 1) return this.$refs.searchRef && this.$refs.searchRef.currentChange(1)
    },
    // 打印机设置
    resetPrinter() {
      this.$refs.actionindex.setreportTypeList([CodeEnum.REPORT_TYPE_22.key])
    },
    // tab关闭
    eventExit() {
      // 此处编写阻止菜单关闭方法
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 清除主体内容事件
    eventClear() {
      if (this.tab === 0) {
        this.$refs.syntheticRef.clear()
      } else {
        this.$refs.searchRef.clear()
      }
    },
    tabFul(val) {
      if (this.tab === val) {
        return
      }
      this.selectRow = null
      this.tab = val
      this.chgdhxcod = ''
      this.detailIndex = { checkList: [], chgdhx: {} }
      // 工具栏按钮控制
      Tool.controlBtn(this)
    },
    // 获取右侧删除体检rid
    getDeletePersonRid(newValue) {
      this.$refs.syntheticRef.deletePersonRid(newValue)
    },
    currentChangeRow(row) {
      this.selectRow = row
    },
    // 获取选中体检列表(通知单人员)
    selectCheckList(newValue) {
      this.detailIndex.checkList = JSON.parse(JSON.stringify(newValue))
      this.detailIndex.chgdhx = {}
      // 工具栏按钮控制
      Tool.controlBtn(this)
    },
    // 获取选中通知单
    selectChgdhx(newValue) {
      this.detailIndex.chgdhx = JSON.parse(JSON.stringify(newValue))
      this.detailIndex.checkList = []
      // 工具栏按钮控制
      Tool.controlBtn(this)
    },
    // 通知单合成提交
    addChgdhx() {
      this.$refs.detailRef.submitForm()
    },
    commitChgdhx(newVal) {
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      // 不需要打印
      newVal.ifPrint = this.checkList.indexOf('0') < 0 ? false : true
      this.$msSystem.postJson(this.api + '/npe/addOrModifyChgdhx-1', newVal, true, true, this.addChgdhxSuccess, this.error)
    },
    addChgdhxSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.$msSystem.message(`${data.mess}`, 'success')
        // 清空左侧筛选条件
        if (this.checkList.indexOf('0') < 0) {
          // this.chgdhxcod = data.chgdhxcod
          this.tab = 1
        } else {
          this.$refs.syntheticRef.clear()
          this.$refs.detailRef.msForm2.rmk = ''
          const dataList = data.printList
          // fastreport
          if (!dataList?.length) {
            const info = data.report || {}
            info.RptDataRefs = data.RptDataRefs
            info.rptDatas = data.rptDatas
            const type = this.checkList.indexOf('1') >= 0 ? 2 : 1
            this.$refs[`${this.frprint}`].printFr(info, CodeEnum.REPORT_TYPE_22.key, type)
            return
          }
        }
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },

    // 撤销通知单
    revokeChgdhx() {
      if (this.routerLoading) return
      this.$msSystem
        .windowTop()
        .vm.$msgbox({ customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', title: '信息提示', message: '您确定要进行该操作吗？', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.post(this.api + '/npe/revokeChgdhx-1', { rid: this.detailIndex.chgdhx.rid }, true, true, this.revokeChgdhxSuccess, this.error)
        })
        .catch(() => {})
    },
    revokeChgdhxSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message(`${data.mess}`, 'success')
        // 清空左侧筛选条件
        this.$refs.searchRef.clear()
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    // 打印信息
    async printBhkdhx() {
      await this.noticePrintFastreport()
    },
    // fastreport-打印/预览
    noticePrintFastreport() {
      const sheetPrintList = {
        reportType: CodeEnum.REPORT_TYPE_22.key,
        requestmode: 'get',
        api: '/npe/printBhkdhx-1',
        dataList: [{ params: { rid: this.detailIndex.chgdhx.rid } }]
      }
      this.$refs[`${this.frprint}`].showpreview(sheetPrintList)
    },
    // 验证值是否为空
    verifyIsBlank: function(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    },
    // 退出当前模块
    exit() {},
    // 获取收费项目名称
    getParameterListByParameterKeys() {
      const data = {
        parameterKeys: 'CHARGING_PROJECTS_1,CHARGING_PROJECTS_2,CHARGING_PROJECTS_3,CHARGING_PROJECTS_4,CHARGING_PROJECTS_5,CHARGING_PROJECTS_6'
      }
      this.$msSystem.get(this.api + '/systematic/getParameterListByParameterKeys-1', data, true, true, this.getParameterListByParameterKeysSuccess, this.error)
    },
    getParameterListByParameterKeysSuccess(data) {
      if (data.type === '00') {
        const list = data.parameterList || []
        list.forEach(item => {
          this.chargeNames[item.parameterKey.split('CHARGING_PROJECTS_')[1]] = { chgitmName: item.parameterDescription, rid: item.parameterValue }
        })

        /*chargeNames.forEach(item => {
          this.chargeNames[item.key] = { chgitmName: item.value, rid: item.rid }
        })*/
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.notice-management-index {
  height: 100%;
  background: var(--pageBackGroundColor);
  .notice-management-box {
    height: 100%;
    &-top {
      display: flex;
      align-items: center;
      &-btn-img {
        display: inline-block;
        width: 15.49px;
        height: 15.49px;
        margin-right: 8px;
        background-size: 100% 100% !important;
      }
      &-print {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        padding-left: 12px;
      }
    }
    &-tab {
      display: flex;
      align-items: center;
      height: 30px;
      background: linear-gradient(180deg, #fff, #f2f7f9);
      box-shadow: 0 4px 13px -9px #c2d0df, 0 0 0 0 #c6cfde inset, 0 -1px 0 0 #c6cfde inset;
      &-li {
        width: 88px;
        height: 30px;
        font-size: 12px;
        line-height: 30px;
        text-align: center;
        cursor: pointer;
        background: #eef2f7;
        border-right: 1px solid #c6cfde;
        border-bottom: 1px solid #c6cfde;
      }
      .active {
        font-weight: 600;
        color: #3953b3;
        background: linear-gradient(180deg, #fff, #f2f7f9);
      }
    }
    &-content {
      display: flex;
      align-items: flex-start;
      justify-content: flex-start;
      height: calc(100% - 49px);
      &-left {
        position: relative;
        width: 348px;
        height: 100%;
        border-right: 4px solid #d1d6df;
      }
      &-right {
        width: calc(100% - 348px);
        height: 100%;
      }
    }
  }
}
.ms-checkbox-group {
  margin: 15px 0 0 20px;
}
</style>

<style lang="less"></style>
