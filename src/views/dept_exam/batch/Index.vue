<template>
  <!-- 批量结果录入 -->
  <div
    class="review-batch-index"
    v-shortkey="sbkeys"
    @shortkey="
      $msSystem.throttle(() => {
        sbkeys.length > 0 ? submit() : ''
      }, 2000)
    "
  >
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" @jgdr="jgdr" @ksxz="deptAdd" @cx="query" @tj="$msSystem.throttle(submit, 2000)" @pltj="plSubmit" @bc="save" @chex="revoke" @hf="recover" @yq="lacuna" @plhg="batchQualified" @eventExit="eventExit" @wz="historyBar(0)" @ls="historyBar(1)" @resetPrinter="resetPrinter" :layoutList="[2]"></action-index>
    <dept-search-index-16 ref="deptSearchIndex" :editing="editingMark" @eventTableCurrent="deptSearchTableCurrent" @eventTableMultipleChoice="multipleChoice" @beforeSaveCurrent="beforeSaveRowCurrent" :deptSearchModule="16" :department-list="departmentList">
      <template slot="rightSlot">
        <el-container class="dept-exam-layout">
          <el-main v-show="loadingOver">
            <div v-if="showFlag" style="height: 100%">
              <ms-tab-more :contentList="contentList" @eventActive="eventActive" :active="tabactive" ref="deptTab"></ms-tab-more>
              <div
                class="scrollbarRef"
                style="
                  width: 100%;
                  height: calc(100% - 30px);
                  overflow-x: hidden;
                  overflow-y: auto;
                "
                v-show="!currentIsGraphic"
              >
                <!-- <ms-subtitle v-if="!currentIsGraphic" :title="bhkitmDataList && bhkitmDataList.length > 0 ? bhkitmDataList[tabactive].deptInfo.deptName : ''" /> -->
                <single-branch-index :isShowCommon="false" @changeBhkitmCellclick="changeBhkitmCellclick" @changeEdit="getEditMark" :ref="singleBranchIndex" :if-current-row="bhkitmDataList && bhkitmDataList.length > 0 ? bhkitmDataList[tabactive].ifCurrentRow : false" @save="jbpp" :isBatch="true"></single-branch-index>
                <!-- <div v-for="(dept, index) in bhkitmDataList" :key="'singleBranchIndex_' + dept.deptInfo.deptCode + '_' + bhkId"> -->
                <!-- <ms-subtitle :title="dept.deptInfo.deptName" :style="index === 0 ? 'margin-top: -1px' : ''" /> -->
                <!--体检项目组件-->
                <!-- <single-branch-index @changeBhkitmCellclick="changeBhkitmCellclick" @changeEdit="getEditMark" :if-current-row="dept.ifCurrentRow" :ref="'singleBranchIndex_' + dept.deptInfo.deptCode + '_' + bhkId"></single-branch-index> -->
                <!-- </div> -->
              </div>
              <div
                style="
                  width: 100%;
                  height: calc(100% - 30px);
                  overflow-x: hidden;
                  overflow-y: auto;
                "
                v-show="currentIsGraphic"
                v-if="showFlag"
              >
                <GraphicResult ref="graphicIndex"></GraphicResult>
              </div>
            </div>
            <div v-if="!showFlag" style="height: 100%">
              <empty-index style="height: 100% !important" :type="2"></empty-index>
            </div>
          </el-main>
          <!-- 右侧检查描述侧边栏弹框 -->
          <el-aside width="auto" style="height: 100%" v-show="!currentIsGraphic && loadingOver">
            <bhkitm-desc-index ref="bhkitmDescIndex" :ifShow="rightCollapseShow" @change="changeBhkitmDesc" :isShowHis="false"></bhkitm-desc-index>
          </el-aside>
        </el-container>
      </template>
    </dept-search-index-16>
    <!--科室选中弹出框-->
    <select-department-index ref="selectDepartmentRef" :sourceDeptList="deptList" @setDept="setDept"></select-department-index>
    <!--批量操作弹出框-->
    <batch-progress-popup-index :progresspopup="batchSubmitDialog" @close="closeBatchSubmitDialog"></batch-progress-popup-index>
    <!-- 问诊、历史问诊弹出框 -->
    <history-index :ref="historyBatch"></history-index>
    <ImportDialog ref="importdialog" @importSuccess="importSuccess"></ImportDialog>
    <!-- 批量提交弹出框 -->
    <PlTjDia ref="plTjDia" @replaceCx="query"></PlTjDia>
  </div>
</template>

<script>
import selectDepartmentIndex from './components/SelectDepartmentIndex.vue'
import SingleBranchIndex from '../../dept_exam/components/single_branch/Index.vue'
import BhkitmDescIndex from '@/views/dept_exam/components/bhkitm_desc/Index.vue'
import GraphicResult from './components/graphicresult.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from './js/tool'
import Tools from '@/assets/js/tools.js'
import BatchProgressPopupIndex from '@/views/inspection/components/progress/Index.vue'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import ImportDialog from './components/importdialog.vue'
import sbkey from '@/mixins/sbkey.js'
import PlTjDia from './components/plTjDia.vue'

export default {
  name: 'ReviewBatchIndex',
  mixins: [sbkey],
  components: {
    selectDepartmentIndex,
    SingleBranchIndex,
    BhkitmDescIndex,
    BatchProgressPopupIndex,
    HistoryIndex,
    ImportDialog,
    GraphicResult,
    PlTjDia
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '1f20ba1258a6fa2f',
      codeEnum: CodeEnum,
      editingMark: false,
      contentList: [],
      contentList2: [], //保存获取的所有科室的详情
      tabactive: 0,
      singleBranchIndex: 'singleBranchIndex' + this.$msSystem.uuid(),
      historyBatch: 'historyBatch' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'ksxz', disabled: false },
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'chex', disabled: true },
        // {
        //   name: 'yq',
        //   reportName: '缺项',
        //   ico: require('@/assets/ico/ic_quexiang.svg'),
        //   disabled: true,
        //   list: [
        //     { menuname: '缺项', disabled: false, ico: require('@/assets/images/graphic_result/img_quexiang.png') },
        //     { menuname: '延期', disabled: false, ico: require('@/assets/ico/small/ic_yanqi.png') }
        //   ]
        // },
        // { name: 'hf', disabled: true },
        { name: 'yqxxxx', disabled: true }, //不改原逻辑-用来占位
        { name: 'hfxxxx', disabled: true }, //不改原逻辑-用来占位
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'plhg', disabled: true },
        { name: 'jgdr', disabled: false },
        { name: 'pltj', disabled: true }
      ],
      // 页面是否显示
      showFlag: false,
      // 是否显示问诊TAP
      ifShowWzTab: false,
      // 左侧面板是否折叠
      rightCollapseShow: '',
      // 体检项目行数据
      bhkitmRowData: {},
      // 当前点击的科室编码
      deptCode: null,
      bhkId: '',
      empId: '',
      personList: [],
      // 所有科室集合
      deptList: [],
      // 选中科室集合
      departmentList: [],
      // 右侧体检项目项目集合(一级为科室，二级为体检项目)
      bhkitmDataList: [],
      batchSubmitDialog: {
        visible: false,
        dialogType: 1,
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        dataSize: 0,
        failList: []
      },
      // 齿列
      dentitionArr: [],
      currentIsGraphic: false,
      bhk: '',
      loadingOver: false,
      jbppDept: {},
      isJbpp: false,
      ifBhkCodeSearch: false,
      ifSubmitPicDept: false,
      isDefault: true, //是否设置默认回显值
      missDelayDefaultDes: null
    }
  },
  watch: {},
  created() {
    // 获取齿列
    this.$msApiCache.parameterCacheValue(this, CodeEnum.DENTITION_ITEM.key, data => {
      if (data) {
        this.dentitionArr = JSON.parse(data)
      }
    })
    // 获取在线参数缺项、延期默认说明
    Tools.missDelayDefaultInstructions(this, res => {
      this.missDelayDefaultDes = res
    })
    this.getGraphicSubmit()
    this.departmentList = localStorage.getItem('pljglrSelectPersons') ? JSON.parse(localStorage.getItem('pljglrSelectPersons')) : []
  },
  mounted() {
    // 主窗口tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
    this.initDeptOption()
    // 修改style样式
    Tool.changeStyle(this)
  },
  computed: {},
  beforeDestroy() {},
  methods: {
    beforeSaveRowCurrent() {
      // 若之前高亮行是已检查的数据，则不调用预保存
      if (this.bhk?.ifExve) {
        return
      }
      this.save()
      setTimeout(() => {
        this.$refs['bhkitmDescIndex'] && this.$refs['bhkitmDescIndex'].openResultInt()
      }, 2500)
    },
    getGraphicSubmit() {
      this.$msSystem.get(
        this.$store.state.api + '/systematic/getParameterListByParameterKeys-0',
        { parameterKeys: 'IF_SUBMIT_BATCH_RESULT' },
        false,
        true,
        data => {
          const parameterList = data.parameterList
          if (parameterList.length === 0) {
            this.ifSubmitPicDept = false
          } else {
            this.ifSubmitPicDept = parameterList[0].parameterValue == 1 ? true : false
          }
        },
        error => {
          this.ifSubmitPicDept = false
        }
      )
    },
    formateExamDate(dateString) {
      // 获取当前日期和时间
      const now = new Date()

      // 将传入的日期字符串转为 Date 对象
      const inputDate = new Date(dateString)

      // 判断传入的日期是否是当天
      if (now.toDateString() === inputDate.toDateString()) {
        // 如果是当天，拼接当前的时分秒
        const hours = String(now.getHours()).padStart(2, '0')
        const minutes = String(now.getMinutes()).padStart(2, '0')
        const seconds = String(now.getSeconds()).padStart(2, '0')

        return `${dateString} ${hours}:${minutes}:${seconds}`
      } else {
        // 如果不是当天，拼接上 00:00:00
        return `${dateString} 00:00:00`
      }
    },
    //疾病匹配
    jbpp(dept) {
      this.jbppDept = dept
      this.isJbpp = true
      this.save()
    },
    jbppAction() {
      this.$msSystem.get(
        this.api + '/npe/matchSickByBhkIdAndDeptId-1',
        {
          bhkId: this.bhkId,
          deptId: this.jbppDept.rid
        },
        true,
        true,
        res => {
          if (res.type === '00') {
            this.deptSearchTableCurrent(this.bhk)
          } else {
            this.$msSystem.message(res.mess, 'error')
          }
        },
        err => {
          this.$msSystem.message('匹配失败', 'error')
        }
      )
    },
    eventActive(index) {
      if (this.currentIsGraphic) {
        this.stashGraphicData()
      }

      if (this.contentList2[index].ifOnlyGraphicDept) {
        this.currentIsGraphic = true
        this.setGraphicData(this.bhkitmDataList[index])
      } else {
        this.currentIsGraphic = false
        this.$refs[this.singleBranchIndex].setSingleBranchData(this.bhkitmDataList[index], this.bhkitmDataList, undefined, this.ifBhkCodeSearch)
      }
      this.tabactive = index
    },

    stashGraphicData() {
      const itemList = this.$refs.graphicIndex.getItemList()
      itemList.forEach((item, index) => {
        const { bhksub, rid, ...rest } = item
        this.bhkitmDataList[this.tabactive].itmList[index].bhksub = {
          ...this.bhkitmDataList[this.tabactive].itmList[index].bhksub,
          ...rest
        }
        if (this.bhkitmDataList[this.tabactive].itmList[index].bhksub.itmrsltempList) {
          delete this.bhkitmDataList[this.tabactive].itmList[index].bhksub.itmrsltempList
        }
        this.bhkitmDataList[this.tabactive].itmList[index].bhksicknesExpList = item.sicknessList
      })
    },

    // 导入成功-更新列表
    importSuccess() {
      this.getDockpfContList()
    },
    // 获取接口标准配置标准
    getDockpfContList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDockpfContList-1',
        {
          dockpfId: this.checkedRid,
          codeTypeName: this.codeTypeName,
          currentPage: this.currentPage
        },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.dataList = data.dockpfContList
            this.total = data.dockpfContCount
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 导入
    jgdr() {
      // this.$refs.importdialog.dialogVisible = true
      this.$refs.importdialog.setShow()
    },
    isSameDay(timestamp1, timestamp2) {
      const date1 = new Date(Number(timestamp1))
      const date2 = new Date(Number(timestamp2))
      return (
        date1.getDate() === date2.getDate() && // 比较日
        date1.getMonth() === date2.getMonth() && // 比较月
        date1.getFullYear() === date2.getFullYear()
      ) // 比较年
    },
    /**
     * 初始化科室选项
     */
    initDeptOption() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getSelectDeptList-1',
        { ifPower: false, ifContainSpec: true },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.deptList = data.deptList
            if (this.departmentList.length == 0) {
              this.deptAdd()
            }
            const timestamp1 = localStorage.getItem('lastOpenBatchTime') || ''
            if (!timestamp1) return this.deptAdd()
            const timestamp2 = new Date().getTime()
            if (timestamp1 && !this.isSameDay(timestamp1, timestamp2)) {
              this.deptAdd()
            }
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    /**
     * 添加科室
     */
    deptAdd() {
      this.$refs.selectDepartmentRef.dialogVisible = true
    },
    //获取选中的科室
    setDept(list) {
      this.departmentList = list
      this.editingMark = false
      this.query()
    },

    compare(key1, key2) {
      return function(a, b) {
        let value1 = a[key1] ? 1 : 0
        let value2 = b[key1] ? 1 : 0
        if (value1 === value2) {
          value1 = a[key2]
          value2 = b[key2]
          const c = value1 > value2
          return c ? 1 : -1
        }
        const c = value1 > value2
        return c ? -1 : 1
      }
    },

    setGraphicData(data) {
      const that = this
      //   that.flwcnt = data.flwcnt
      // that.specialButton = data.enableButton
      // that.bhkitmPeTypeList = data.bhkitmPeTypeList || []
      const arr = []
      const items = data.itmList || []
      const newItemList = items.filter(item => {
        return item.mark === true
      })
      let ifSett = false
      newItemList.sort(this.compare('mark', 'rid'))
      newItemList.forEach(itm => {
        const bhksub = itm.bhksub
        ifSett = itm.ifSett || (!itm.ifSett && itm.settMethod === CodeEnum.PAY_AFTER.key) ? true : false
        const params = {
          rid: itm.rid,
          bhksub: bhksub,
          bhksubId: (bhksub && bhksub.rid) || '',
          bhkitm: { bhkitmName: itm.bhkitmName, rid: itm.rid },
          bhkitmId: itm.rid,
          bhkitmName: itm.bhkitmName,
          ifSett: itm.ifSett || (!itm.ifSett && itm.settMethod === CodeEnum.PAY_AFTER.key) ? true : false,
          ifQualified: (bhksub && bhksub.ifQualified) || false,
          ifMissItem: (bhksub && bhksub.ifMissItem) || false,
          ifDelay: (bhksub && bhksub.ifDelay) || false,
          delayDate: (bhksub && bhksub.delayDate) || '',
          ifFollow: (bhksub && bhksub.ifFollow) || false,
          ifSummary: itm && itm.ifSummary,
          rslt: (bhksub && bhksub.rslt) || '',
          rsltHtml: (bhksub && bhksub.rsltHtml) || '',
          sicknessList: itm.bhksicknesExpList || [],
          proSummary: (bhksub && bhksub.proSummary) || '',
          proSummaryHtml: (bhksub && bhksub.proSummaryHtml) || '',
          picList: (itm.bhksubpicList && itm.bhksubpicList) || [],
          recordList: itm.bhksubRecordList,
          itmrsltempList: itm.itmrsltempList || [],
          ifRsltSummary: itm.ifRsltSummary,
          ifALevel: (bhksub && bhksub.ifALevel) || false,
          ifBLevel: (bhksub && bhksub.ifBLevel) || false
        }
        arr.push(params)
      })
      that.$nextTick(() => {
        that.$refs['graphicIndex'].setGraphicData(arr, that.bhk, data.deptExp, data.flwcnt)
      })
    },

    initBhkSubInfo(resultList) {
      resultList.forEach(item => {
        this.$set(item, 'rmk', item.rmk || '')
        // 前置科室完成，非缺项，非延期初始化项目结果
        if (!item.ifMissItem && !item.ifDelay) {
          // 项目结果为空，默认回显默认值
          if (!item.rslt && this.isDefault) {
            // 项目结果为空，已收费且 未完成的给默认值
            if (item.ifSett) {
              // 定量项目
              if (item.bhkitm.judgMode === 2) {
                // 判断项目结果是否包含检测单位
                if (item.bhkitm.defaultValue) {
                  if (item.bhkitm.defaultValue.indexOf('≤') !== -1) {
                    this.$set(item, 'symbol', 2)
                    this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
                  } else if (item.bhkitm.defaultValue.indexOf('≥') !== -1) {
                    this.$set(item, 'symbol', 3)
                    this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
                  } else if (item.bhkitm.defaultValue.indexOf('<') !== -1) {
                    this.$set(item, 'symbol', 5)
                    this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
                  } else if (item.bhkitm.defaultValue.indexOf('>') !== -1) {
                    this.$set(item, 'symbol', 4)
                    this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
                  } else {
                    this.$set(item, 'symbol', '')
                    this.$set(item, 'rslt', item.bhkitm.defaultValue)
                  }
                } else {
                  this.$set(item, 'rslt', '')
                }
              }
              // 定性项目
              else if (item.bhkitm.judgMode === 1) {
                this.initQualitativeItmValue(item)
              }
              this.$set(item, 'ifQualified', true)
            }
            this.$set(item, 'ifMissItem', false)
            this.$set(item, 'ifDelay', false)
            this.$set(item, 'ifFollow', false)
            this.$set(item, 'ifALevel', false)
            this.$set(item, 'ifBLevel', false)
          } else {
            // 定性项目（单选多选项目）特殊处理
            if (item.bhkitm.judgMode === 1 && item.bhkitm.ifCin) {
              const split = item.rslt.split('##&##')
              // 单选
              if (item.bhkitm.ifSingle) {
                this.$set(item, 'radioValue', split.length > 0 ? split[0] : '')
              } else {
                // 多选
                this.$set(item, 'checkValues', split.length > 0 ? split[0].split('@@&@@') : [])
              }
              this.$set(item, 'rsltOther', split.length > 1 ? split[1] : '')
              this.$set(item, 'ifShowRmk', split.length > 1)
            }
            this.$set(item, 'ifMissItem', item.ifMissItem || false)
            this.$set(item, 'ifDelay', item.ifDelay || false)
            this.$set(item, 'ifFollow', item.ifFollow || false)
            this.$set(item, 'ifALevel', item.ifALevel || false)
            this.$set(item, 'ifBLevel', item.ifBLevel || false)
          }
        } else if (item.ifMissItem || item.ifDelay) {
          if (!item.rslt) {
            const defaultRslt = item.ifMissItem ? (this.missDelayDefaultDes && this.missDelayDefaultDes.missItemDescribe) || '' : item.ifDelay ? (this.missDelayDefaultDes && this.missDelayDefaultDes.delayDescribe) || '' : ''
            this.$set(item, 'rslt', defaultRslt)
          }
          // 缺项、延期
          this.$set(item, 'disabled', false)
        } else {
          // 前置科室未完成、录入节目全部禁用
          this.$set(item, 'disabled', true)
        }
      })
    },

    initQualitativeItmValue(item) {
      const itmrsldscList = item.bhkitm.itmrsldscList
      if (itmrsldscList && itmrsldscList.length > 0) {
        const arrValue = []
        itmrsldscList.forEach(itm => {
          if (itm.ifDefault) {
            arrValue.push(itm.resultDesc)
          }
        })
        if (arrValue && arrValue.length > 0) {
          // 定量项目 单选多选
          if (item.bhkitm.ifCin) {
            if (item.bhkitm.ifSingle) {
              this.$set(item, 'radioValue', arrValue[0])
              this.$set(item, 'rslt', arrValue[0])
            } else {
              this.$set(item, 'checkValues', arrValue)
              this.$set(item, 'rslt', arrValue.join('，'))
            }
            this.$set(item, 'rsltOther', '')
            this.$set(item, 'ifShowRmk', false)
          }
          // 定量项目 输入框
          else {
            this.$set(item, 'rslt', arrValue.join('，'))
            this.$set(item, 'radioValue', '')
            this.$set(item, 'checkValues', [])
            this.$set(item, 'rsltOther', '')
            this.$set(item, 'ifShowRmk', false)
          }
        } else {
          this.setEmptyItemValue(item)
        }
      } else {
        this.setEmptyItemValue(item)
      }
    },

    setEmptyItemValue(item, flag = false) {
      const defaultRslt = item.ifMissItem ? (this.missDelayDefaultDes && this.missDelayDefaultDes.missItemDescribe) || '' : item.ifDelay ? (this.missDelayDefaultDes && this.missDelayDefaultDes.delayDescribe) || '' : ''
      this.$set(item, 'rslt', item.ifMissItem || item.ifDelay ? defaultRslt : flag ? '' : item.bhkitm.defaultValue)
      this.$set(item, 'rsltHtml', '')
      this.$set(item, 'symbol', '')
      this.$set(item, 'radioValue', '')
      this.$set(item, 'checkValues', [])
      this.$set(item, 'rsltOther', '')
      this.$set(item, 'ifShowRmk', false)
    },

    /**
     * 人员选择回调
     */
    deptSearchTableCurrent(row, indexx, ifBhkCodeSearch) {
      this.ifBhkCodeSearch = ifBhkCodeSearch
      const that = this
      this.currentIsGraphic = false
      that.showFlag = true
      if (!this.isJbpp) {
        this.tabactive = 0
      }

      this.loadingOver = false
      // 修改style样式
      Tool.changeStyle(that)
      if (!row) {
        that.bhkId = ''
        that.empId = ''
        that.bhk = ''
        that.bhkitmDataList = []
        that.btncontrolAllDisabled()
        that.rightCollapseShow = false
        that.$refs['bhkitmDescIndex'].setBhkitmDescData()
        return
      }
      that.bhk = row
      const deptIdList = that.departmentList.map(dept => dept.deptId)
      this.$refs['graphicIndex'] && this.$refs['graphicIndex'].setInitData()
      that.$store.commit('ROUTER_LOADING', true)
      const param = { bhkId: row.rid, deptIds: deptIdList.join(','), ifExve: row.ifExve }
      that.$msSystem.get(
        that.api + '/npe/getBatchBhkItmByDeptIdList-1',
        param,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.isJbpp = false
            that.bhkId = data.bhkInfo.rid
            that.empId = data.bhkInfo.fkByEmpId.rid
            // data.resultDataList.push(testData)
            const bhkitmDataList = []
            let ifCurrentRow = false
            // 是否存在未完成科室
            let ifExistNofinish = false
            // 是否全部未完成
            let ifAllNoFinish = true
            this.contentList = data.resultDataList.map(item => item.deptExp.deptName)
            this.contentList2 = data.resultDataList.map(item => item.deptExp)
            data.resultDataList.forEach(dept => {
              if (!dept.deptExp.ifOnlyGraphicDept) {
                const singleBhkData = {}
                // 性别 | 年龄 | 婚姻状况
                singleBhkData.sex = data.bhkInfo?.sex
                singleBhkData.age = data.bhkInfo?.age
                singleBhkData.maritalStatus = data.bhkInfo?.maritalStatus
                if (!ifCurrentRow && dept.bhksubList.length > 0) {
                  ifCurrentRow = true
                  singleBhkData.ifCurrentRow = true
                } else {
                  singleBhkData.ifCurrentRow = false
                }
                // 体检项目集合
                singleBhkData.bhksubList = dept.bhksubList
                // 科室结论
                singleBhkData.flwcntConcDetailList = dept.flwcntConcDetailList
                // 科室已选疾病
                singleBhkData.bhksicknesList = dept.bhksicknesList
                // 体检项目涉及到的疾病
                singleBhkData.basicSicknesList = dept.basicSicknesList
                // 科室项目检查图片
                // singleBhkData.fileList = []
                // 附件信息
                singleBhkData.annexList = dept.annexList
                // 齿列数据
                singleBhkData.cldataList = dept.cldataList
                // 科室图片信息
                singleBhkData.fileList = dept.fileList || []
                // 前置科室的检查项目
                singleBhkData.frontsubList = dept.bhkFrontsubList
                // 历史数据
                singleBhkData.hisBhksubMap = dept.bhkitmHistoryMap
                // 如果体检项目全部未结算，疾病选择和检查小结禁用
                const allNoSett = singleBhkData.bhksubList.every(item => !item.ifSett)
                // 是否可编辑
                singleBhkData.ifEdit = !dept.ifVisits && !allNoSett
                if (!dept.ifVisits) {
                  ifExistNofinish = true
                } else {
                  ifAllNoFinish = false
                }
                // 所选科室
                singleBhkData.deptInfo = dept.deptExp
                bhkitmDataList.push(singleBhkData)
              } else {
                if (!dept.ifVisits) {
                  ifExistNofinish = true
                } else {
                  ifAllNoFinish = false
                }
                dept.deptInfo = dept.deptExp
                bhkitmDataList.push(dept)
              }
            })
            // 不切换tab就可以直接赋默认值bhkitmDataList
            if (this.ifSubmitPicDept) {
              bhkitmDataList.forEach(item => {
                // 图文
                if (item.deptExp && item.deptExp.ifOnlyGraphicDept) {
                  item.itmList.forEach(itm => {
                    if (itm.mark === true) {
                      const bhksub = itm.bhksub
                      const params = {
                        rid: (bhksub && bhksub.rid) || '',
                        bhksub: bhksub,
                        bhksubId: (bhksub && bhksub.rid) || '',
                        bhkitm: { bhkitmName: itm.bhkitmName, rid: itm.rid },
                        bhkitmId: itm.rid,
                        bhkitmName: itm.bhkitmName,
                        ifSett: itm.ifSett || (!itm.ifSett && itm.settMethod === CodeEnum.PAY_AFTER.key) ? true : false,
                        ifQualified: (bhksub && bhksub.ifQualified) || false,
                        ifMissItem: (bhksub && bhksub.ifMissItem) || false,
                        ifDelay: (bhksub && bhksub.ifDelay) || false,
                        delayDate: (bhksub && bhksub.delayDate) || '',
                        ifFollow: (bhksub && bhksub.ifFollow) || false,
                        ifSummary: itm && itm.ifSummary,
                        rslt: (bhksub && bhksub.rslt) || '',
                        rsltHtml: (bhksub && bhksub.rsltHtml) || '',
                        sicknessList: itm.bhksicknesExpList || [],
                        proSummary: (bhksub && bhksub.proSummary) || '',
                        proSummaryHtml: (bhksub && bhksub.proSummaryHtml) || '',
                        picList: (itm.bhksubpicList && itm.bhksubpicList) || [],
                        recordList: itm.bhksubRecordList,
                        itmrsltempList: itm.itmrsltempList || [],
                        ifRsltSummary: itm.ifRsltSummary,
                        ifALevel: (bhksub && bhksub.ifALevel) || false,
                        ifBLevel: (bhksub && bhksub.ifBLevel) || false
                      }

                      // 缺项、延期默认赋值
                      if (params.ifSett && !params.rsltHtml && !params.rslt && (!params.ifDelay || !params.ifMissparams)) {
                        const rslt = params.ifDelay ? this.missDelayDefaultDes?.delayDescribe : params.ifMissparams ? this.missDelayDefaultDes?.missparamsDescribe : ''
                        params.rslt = rslt
                        params.rsltHtml = rslt
                      }
                      // 检查描述默认赋值
                      if (!params.rsltHtml && !params.rslt && !params.ifDelay && !params.ifMissparams && params.ifSett && !params.ifFollow) {
                        const defaultObj = itm.itmrsltempList.find(e => e.ifDefault)
                        if (!defaultObj) {
                          params.rslt = ''
                          params.rsltHtml = ''
                          params.proSummary = ''
                          params.proSummaryHtml = ''
                        } else {
                          params.ifQualified = defaultObj.ifQualified
                          params.rslt = defaultObj.itmrsltempDesc
                          params.rsltHtml = defaultObj.itmrsltempDesc
                          const bhkitmName = params.ifSummary ? params.bhkitmName + '：' : ''
                          params.proSummary = bhkitmName + defaultObj.concl
                          params.proSummaryHtml = bhkitmName + defaultObj.concl
                        }
                      }
                      itm.bhksub = params
                    }
                  })
                } else {
                  // 单科
                  this.initBhkSubInfo(item.bhksubList)
                  item.flwcntConcDetailList = item.flwcntConcDetailList || []
                  const peTypeArr = []
                  item.bhksubList.forEach(bhkitm => {
                    if (bhkitm.bhkitm.peTypeList) {
                      bhkitm.bhkitm.peTypeList.forEach(pe => {
                        if (peTypeArr.indexOf(pe) === -1) {
                          peTypeArr.push(pe)
                        }
                      })
                    }
                  })
                  // 排序
                  peTypeArr.sort()
                  // 体检类型
                  peTypeArr.forEach(peType => {
                    // 获取体检类型名称
                    const organ = item.flwcntConcDetailList.find(org => {
                      return org.peType === peType
                    })
                    const row = {
                      peType: peType,
                      organSummary: organ ? organ.organSummary : item.deptInfo.resultDesc
                    }
                    const concData = item.flwcntConcDetailList.find(conc => {
                      return conc.peType === row.peType
                    })
                    if (concData) {
                      concData.organSummary = row.organSummary
                    } else {
                      item.flwcntConcDetailList.push({
                        peType: row.peType,
                        organSummary: row.organSummary
                      })
                    }
                  })
                }
              })
            }

            that.bhkitmDataList = bhkitmDataList
            that.showFlag = true
            that.$nextTick(() => {
              setTimeout(() => {
                if (bhkitmDataList && bhkitmDataList.length > 0) {
                  // that.$refs[this.singleBranchIndex].setSingleBranchData(bhkitmDataList[0], bhkitmDataList)
                  this.$refs['deptTab'].setActiveIndex(this.tabactive)
                }
              }, 1000)
            })
            // 按钮权限
            that.btncontrol(ifExistNofinish, ifAllNoFinish)
            const enableButton = data.enableButton
            if (!enableButton.enableWZ) {
              that.layoutActionList[7].disabled = true
            }
            // 是否显示问诊TAP
            that.ifShowWzTab = enableButton.enableTable
            // 修改style样式
            Tool.changeStyle(that)
            this.loadingOver = true
            that.$store.commit('ROUTER_LOADING', false)
          } else if (data.type === '99') {
            that.$router.push({ name: 'MsError', params: { mess: data.mess } })
            that.$store.commit('ROUTER_LOADING', false)
          } else {
            that.$msSystem.message(`${data.mess}`, 'error')
            that.$store.commit('ROUTER_LOADING', false)
          }
        },
        (a, b) => {
          console.log(a, b)
        }
      )
    },

    /**
     * 多选
     */
    multipleChoice(rowList, deptSearchState) {
      if (deptSearchState === '2') {
        if (!rowList || rowList.length === 0) {
          this.layoutActionList[9].disabled = true
          this.layoutActionList[11].disabled = true
        } else {
          this.layoutActionList[9].disabled = false
          this.layoutActionList[11].disabled = false
        }
      } else {
        this.layoutActionList[9].disabled = true
        this.layoutActionList[11].disabled = true
      }
      this.personList = rowList
    },

    /**
     * 按钮控制
     * ifExistNofinish:是否存在未完成科室 true:存在未完成的，false：全部已完成
     * ifAllNoFinish：是否全部未完成  true：全部未完成，false：部分已完成
     */
    btncontrol(ifExistNofinish, ifAllNoFinish) {
      this.layoutActionList[2].disabled = !ifExistNofinish
      this.layoutActionList[3].disabled = !ifExistNofinish
      this.layoutActionList[4].disabled = ifAllNoFinish
      this.layoutActionList[5].disabled = !ifExistNofinish
      this.layoutActionList[6].disabled = !ifExistNofinish
      this.layoutActionList[7].disabled = false
      this.layoutActionList[8].disabled = false
    },
    /**
     * 按钮全部禁用
     */
    btncontrolAllDisabled() {
      this.layoutActionList[2].disabled = true
      this.layoutActionList[3].disabled = true
      this.layoutActionList[4].disabled = true
      this.layoutActionList[5].disabled = true
      this.layoutActionList[6].disabled = true
      this.layoutActionList[7].disabled = true
      this.layoutActionList[8].disabled = true
    },

    /**
     * 选中体检项目行数据回调
     */
    changeBhkitmCellclick(data, ifShow) {
      this.rightCollapseShow = ifShow
      if (data) {
        data.rsltHtml = data.rslt
        this.bhkitmRowData = data
        this.$nextTick(() => {
          this.$refs['bhkitmDescIndex'].setBhkitmDescData(data, ifShow)
          const deptCode = data.deptCode
          this.bhkitmDataList.forEach(item => {
            if (item.deptInfo && item.deptInfo.deptCode !== deptCode) {
              this.$refs[this.singleBranchIndex].clearCurrentRow()
            }
          })
        })
      }
    },

    /**
     * 右侧边栏改变事件
     */
    changeBhkitmDesc(data, ifShow) {
      if (data) {
        this.$set(this.bhkitmRowData, 'rslt', data.rslt)
        this.$set(this.bhkitmRowData, 'rsltHtml', data.rsltHtml)
        this.$set(this.bhkitmRowData, 'ifQualified', data.ifQualified)
        this.$set(this.bhkitmRowData, 'ifMissItem', data.ifMissItem)
        this.$set(this.bhkitmRowData, 'ifDelay', data.ifDelay)
        this.$set(this.bhkitmRowData, 'ifFollow', data.ifFollow)
        this.$set(this.bhkitmRowData, 'ifBLevel', data.ifBLevel)
        this.$set(this.bhkitmRowData, 'ifALevel', data.ifALevel)
        const deptCode = this.bhkitmRowData.deptCode
        // 齿列（合格 清除齿列数据）
        if (this.dentitionArr.indexOf(data.bhkitm.bhkitmCode) !== -1 && data.ifQualified) {
          this.$nextTick(() => {
            this.$refs[this.singleBranchIndex].resetDentition()
          })
        }
        const sicknessList = data.sicknesCodeList || []
        // 设置疾病
        if (sicknessList.length) {
          this.$nextTick(() => {
            this.$refs[this.singleBranchIndex].resetSickIndex(sicknessList)
          })
        }
      }
      if (ifShow) {
        this.rightCollapseShow = ifShow
      }
    },

    /**
     * 当前页面数据是否改变
     */
    getEditMark(mark) {
      this.editingMark = mark
      this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
    },
    /**
     * 查询
     */
    query() {
      this.$refs['deptSearchIndex'].setSearch()
    },

    /**
     * 保存
     */
    save() {
      if (this.currentIsGraphic) {
        this.stashGraphicData()
      }
      this.uploadLensAnnex(false)
    },

    /**
     * 校验数据并提交
     */
    submit() {
      if (this.currentIsGraphic) {
        this.stashGraphicData()
      }
      setTimeout(() => {
        this.validateDeptForm()
      }, 500)
    },
    /**
     * 批量提交
     */
    plSubmit() {
      const params = {
        bhkIdList: this.personList.map(item => item.rid) || [],
        flwcntList:
          this.departmentList.map(dept => ({
            deptId: dept.deptId,
            examTime: dept.checkDate,
            examDoctorUid: dept.personId,
            examDoctor: dept.personName
          })) || []
      }
      this.$refs['plTjDia'].setShow(params)
    },
    /**
     * 校验数据
     * dept:科室；data:数据集
     */
    validateSingleData(dept) {
      // 是否校验成功
      let ifSuccess = true
      // 体检项目集合
      const bhksubList = dept.bhksubList
      const bhksub = bhksubList.find(sub => {
        if ((!sub.rslt && sub.rslt !== 0 && !sub.ifDelay && !sub.ifMissItem) || (sub.ifDelay && !sub.delayDate)) {
          return true
        } else {
          // 定量项目
          if (sub.bhkitm.judgMode === 2) {
            const inputMaxValue = sub.bhkitm.inputMaxValue
            const inputMinValue = sub.bhkitm.inputMinValue
            if (Number(sub.rslt) < inputMinValue) {
              return true
            } else if (Number(sub.rslt) > inputMaxValue) {
              return true
            } else {
              return false
            }
          } else {
            return false
          }
        }
      })
      if (bhksub) {
        ifSuccess = false
      }
      if (ifSuccess) {
        // 科室结论
        const flwcntConcDetailList = dept.flwcntConcDetailList
        const flowcnt = flwcntConcDetailList.find(conc => {
          return !conc.organSummary
        })
        if (flowcnt) {
          ifSuccess = false
        }
      }
      return ifSuccess
    },
    /**
     * 校验表单
     */
    validateDeptForm() {
      // if (this.currentIsGraphic) {
      //   this.stashGraphicData()
      // }
      for (const i in this.bhkitmDataList) {
        //判断是否是图文科室
        if (this.bhkitmDataList[i].deptExp && this.bhkitmDataList[i].deptExp.ifOnlyGraphicDept) {
          const ifGraphicSuccess = this.validateGraphicData(this.bhkitmDataList[i])
          if (!ifGraphicSuccess) {
            this.$refs['deptTab'].setActiveIndex(Number(i))
            this.$msSystem.message(this.bhkitmDataList[i].deptExp.deptName + '未完成录入', 'error')
            return
          }
        } else {
          const ifSuccess = this.validateSingleData(this.bhkitmDataList[i])
          if (!ifSuccess) {
            // this.$refs[this.singleBranchIndex].setSingleBranchData(this.bhkitmDataList[i], this.bhkitmDataList)
            // this.tabactive = Number(i)
            this.$refs['deptTab'].setActiveIndex(Number(i))
            this.$nextTick(() => {
              this.$refs[this.singleBranchIndex].validateData(
                function() {},
                function() {}
              )
            })
            this.$msSystem.message(this.bhkitmDataList[i].deptInfo.deptName + '未完成录入或内容错误', 'error')
            return
          }
        }
      }
      //提交
      this.uploadLensAnnex(true)
    },

    validateGraphicData(deptData) {
      for (const i in deptData.itmList) {
        const item = deptData.itmList[i].bhksub
        if (!item || !item.proSummary || !item.proSummaryHtml || !item.rslt || !item.rsltHtml) {
          return false
        }
      }
      return true
    },

    /**
     * 上传晶状体附件
     */
    uploadLensAnnex(ifSubmit) {
      this.$store.commit('ROUTER_LOADING', true)
      const base64List = []
      this.bhkitmDataList.forEach(dept => {
        if (dept.ifEdit) {
          dept.annexList.forEach(annex => {
            if ((annex.annexType === 4 || annex.annexType === 5) && annex.base64Data && annex.base64DataOther) {
              base64List.push(annex.base64Data)
              base64List.push(annex.base64DataOther)
            }
          })
        }
      })
      if (base64List.length > 0) {
        this.$msSystem.get(
          this.api + '/npe/generateUploadFileUid-1',
          { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_8.key },
          true,
          true,
          data => {
            if (data.type === '00') {
              this.uploadBase64Image(base64List, data.uid, ifSubmit)
            } else if (data.type === '99') {
              this.$store.commit('ROUTER_LOADING', false)
              this.$router.push({ name: 'MsError', params: { mess: data.mess } })
            } else {
              this.$store.commit('ROUTER_LOADING', false)
              this.$msSystem.message(`${data.mess}`, 'error')
            }
          },
          this.error
        )
      } else {
        this.saveResult(ifSubmit)
      }
    },

    /**
     * 图片上传
     */
    uploadBase64Image(list, uid, ifSubmit) {
      this.$msSystem.postJson(
        this.file + '/files/uploadBase64Image?uid=' + uid,
        list,
        false,
        false,
        data => {
          if (data.type === '00') {
            const imagePathList = data.imagePathList
            let count = 0
            this.bhkitmDataList.forEach(dept => {
              if (dept.ifEdit) {
                dept.annexList.forEach(annex => {
                  if ((annex.annexType === 4 || annex.annexType === 5) && annex.base64Data && annex.base64DataOther) {
                    annex.annexPath = imagePathList[count]
                    count++
                    annex.annexOtherPath = imagePathList[count]
                    count++
                  }
                })
              }
            })
            this.saveResult(ifSubmit)
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },

    // 图文科室结论
    getOrganSummary(deptName, arr) {
      let index = arr.findIndex(item => {
        return !item.ifDelay
      })
      if (index < 0) {
        return deptName + '：延期未检'
      }
      index = arr.findIndex(item => {
        return !item.ifMissItem
      })
      if (index < 0) {
        return deptName + '：缺项未检'
      }
      const strArr = []
      arr.forEach(item => {
        strArr.push(item.proSummary)
      })
      return strArr.join(';')
    },

    /**
     * 保存或提交检查信息
     */
    saveResult(ifSubmit) {
      const deptSubList = []
      // const bhksubList = []
      for (let i = 0; i < this.bhkitmDataList.length; i++) {
        const dept = this.bhkitmDataList[i]
        // bhksubList.push(...dept.bhksubList)
        //判断是否图文科室
        if (dept.deptExp && dept.deptExp.ifOnlyGraphicDept) {
          const graphicCheckInfo = this.departmentList.find(item => {
            return item.deptId === dept.deptExp.rid
          })
          const bhksicknesList = []
          const bhksubpicList = []
          const bhksubList = []
          const flwcntConcDetailMap = {}
          const flwcntConcDetailList = [] //科室结论
          let flag = false
          dept.itmList.forEach(itmx => {
            if (!itmx.bhksub) {
              flag = true
            }
          })
          if (flag) continue
          dept.itmList.forEach(itm => {
            if (!itm.bhksub.bhkitm) {
              itm.bhksub.bhkitm = {
                rid: itm.bhksub.fkByBhkitmId.rid
              }
            }

            // if (itm.bhksub && itm.bhksub.rid) {
            //   itm.bhksub.rid = itm.bhksub.rid
            // } else {
            //   itm.bhksub.rid = ''
            // }

            bhksubList.push(itm.bhksub)
            const sicknessList = itm.bhksub.sicknessList || []
            //疾病
            sicknessList.forEach(sickness => {
              bhksicknesList.push({
                fkByBhkitmId: { rid: itm.rid },
                sicknesCode: sickness.sicknesCode
              })
            })
            //图片
            const picList = itm.bhksubpicList || []
            picList.forEach(pic => {
              bhksubpicList.push(pic)
            })

            //科室结论
            const bhkitmPeType = dept.bhksubList.find(pe => {
              return pe.bhkitm.rid === itm.rid
            })
            if (bhkitmPeType) {
              const peTypeStr = bhkitmPeType.bhkitm.peTypeList
              peTypeStr.forEach(peType => {
                const arr = flwcntConcDetailMap[peType] ? flwcntConcDetailMap[peType] : []
                arr.push(itm.bhksub)
                flwcntConcDetailMap[peType] = arr
              })
            }
          })
          for (const key in flwcntConcDetailMap) {
            const flwcntConcDetail = { peType: key }
            const arr = flwcntConcDetailMap[key]
            const arrOne = arr.filter(it => it.ifRsltSummary)
            flwcntConcDetail.organSummary = this.getOrganSummary(dept.deptExp.deptName, arrOne)
            flwcntConcDetailList.push(flwcntConcDetail)
          }

          const index = dept.bhksubList.findIndex(e => !e.ifSett)
          const obj = {
            deptId: dept.deptExp.rid,
            examDoctorUid: graphicCheckInfo ? graphicCheckInfo.personId : '',
            examDoctor: graphicCheckInfo ? graphicCheckInfo.personName : '',
            examTime: graphicCheckInfo ? this.formateExamDate(graphicCheckInfo.checkDate) : '',
            bhksubList: bhksubList,
            bhksubpicList: bhksubpicList,
            // bhksubList2: dept.bhksubList,
            // bhksicknesList: bhksicknesList,
            bhksicknesList: [],
            flwcntConcDetailList: flwcntConcDetailList
          }
          if (!ifSubmit) {
            // 保存
            deptSubList.push(obj)
          }
          if (index === -1 && ifSubmit) {
            // 提交
            deptSubList.push(obj)
          }
        } else {
          if (dept.ifEdit) {
            const checkInfo = this.departmentList.find(item => {
              return item.deptId === dept.deptInfo.rid
            })
            // 存在体检项目未收费（整个科室项目不提交、可以保存）
            const index = dept.bhksubList.findIndex(e => !e.ifSett)
            const obj = {
              deptId: dept.deptInfo.rid,
              examDoctorUid: checkInfo ? checkInfo.personId : '',
              examDoctor: checkInfo ? checkInfo.personName : '',
              examTime: checkInfo ? this.formateExamDate(checkInfo.checkDate) : '',
              bhksubList: dept.bhksubList,
              // bhksicknesList: dept.bhksicknesList,
              bhksicknesList: [],
              flwcntConcDetailList: dept.flwcntConcDetailList,
              cldataList: dept.cldataList,
              bhksubpicList: dept.bhksubpicList,
              dctdataList: dept.dctdataList,
              annexList: dept.annexList,
              fileList: dept.fileList
            }
            if (!ifSubmit) {
              // 保存
              deptSubList.push(obj)
            }
            if (index === -1 && ifSubmit) {
              // 提交
              deptSubList.push(obj)
            }
          }
        }
      }
      // if (!bhksubList.length === 0) {
      //   this.$store.commit('ROUTER_LOADING', false)
      //   return this.$msSystem.message('该人员当前科室下不存在体检项目信息，无法保存', 'error')
      // }
      // if (bhksubList.length && !deptSubList.length) {
      //   this.$store.commit('ROUTER_LOADING', false)
      //   return this.$msSystem.message(`存在体检项目未收费，不能提交`, 'error')
      // }
      const param = {
        bhkId: this.bhkId,
        ifModifyFlwcnt: ifSubmit,
        ifValid: ifSubmit,
        bhksubList: deptSubList
      }
      // console.log(param, 'param')
      // this.$store.commit('ROUTER_LOADING', false)
      // return
      // 解决首次点击查询，会走beforeSaveCurrent事件问题
      if (!param.bhkId || !param.bhksubList.length) return
      this.$msSystem.postJson(
        this.api + '/npe/batchModfiyBhksub-1',
        param,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.editingMark = false
            if (ifSubmit) {
              // 查询列表
              this.query()
            }
            if (this.isJbpp) {
              this.jbppAction()
            } else {
              this.$msSystem.message(ifSubmit ? '提交成功' : '保存成功', 'success')
            }

            this.$store.commit('ROUTER_LOADING', false)
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
            this.$store.commit('ROUTER_LOADING', false)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.error
      )
    },

    /**
     * 批量合格
     */
    batchQualified() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('批量合格操作将把所选人员的项目结果置为默认合格结果，请确认是否处理？', '信息提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          if (this.personList.length > 0) {
            this.beforeBatchHandle(1)
          }
        })
        .catch(() => {})
    },

    /**
     * 批量合格提交
     */
    saveBatchAction() {
      const that = this
      const person = that.personList[that.batchSubmitDialog.finishSize]
      if (person) {
        const deptList = []
        this.departmentList.forEach(dept => {
          deptList.push({
            deptId: dept.deptId,
            examDoctorUid: dept.personId,
            examDoctor: dept.personName,
            examTime: this.formateExamDate(dept.checkDate)
          })
        })
        const data = {
          bhkId: person.rid,
          bhksubList: deptList
        }
        that.$msSystem.postJson(
          that.api + '/npe/batchSubmitBhksubByDeptIdList-1',
          data,
          true,
          true,
          data => {
            that.batchSubmitDialog.finishSize++
            if (data.type === '00') {
              const bhk = data.tdTjBhk
              if (data.errorMess) {
                that.batchSubmitDialog.failList.push({
                  bhkCode: bhk.bhkCode,
                  personName: bhk.personName,
                  failureReason: data.errorMess
                })
              } else {
                that.batchSubmitDialog.successSize++
              }
            } else {
              that.batchSubmitDialog.failList.push({
                bhkCode: person.bhkCode,
                personName: person.personName,
                failureReason: data.mess
              })
            }
            if (that.batchSubmitDialog.finishSize <= that.batchSubmitDialog.dataSize) {
              that.saveBatchAction()
            }
          },
          that.error
        )
      }
    },

    /**
     * 撤销
     */
    revoke() {
      // 批量撤销
      if (this.personList.length > 0) {
        this.beforeBatchHandle(2)
      } else {
        // 单个人员撤销
        this.revokeSingleData()
      }
    },

    /**
     * 批量操作
     * type=1批量合格 type=2批量撤销
     */
    beforeBatchHandle(type) {
      const that = this
      that.batchSubmitDialog.visible = true
      that.batchSubmitDialog.dataSize = this.personList.length || 0
      that.batchSubmitDialog.successSize = 0
      that.batchSubmitDialog.finishSize = 0
      that.batchSubmitDialog.failList = []
      if (that.batchSubmitDialog.dataSize > 0) {
        if (type === 2) {
          this.batchRevoke()
        } else {
          this.saveBatchAction()
        }
      }
    },

    /**
     * 批量撤销提交
     */
    batchRevoke() {
      const that = this
      const person = that.personList[that.batchSubmitDialog.finishSize]
      if (person) {
        const deptIdList = this.departmentList.map(dept => dept.deptId)
        const data = {
          bhkId: person.rid,
          deptIdList: deptIdList
        }
        that.$msSystem.postJson(
          that.api + '/npe/batchRevokeBhksubByDeptIds-1',
          data,
          true,
          true,
          data => {
            that.batchSubmitDialog.finishSize++
            if (data.type === '00') {
              that.batchSubmitDialog.successSize++
            } else {
              that.batchSubmitDialog.failList.push({
                bhkCode: person.bhkCode,
                personName: person.personName,
                failureReason: data.mess
              })
            }
            if (that.batchSubmitDialog.finishSize <= that.batchSubmitDialog.dataSize) {
              that.batchRevoke()
            }
          },
          that.error
        )
      }
    },

    /**
     * 关闭批量合格进度弹出框回调
     */
    closeBatchSubmitDialog() {
      this.batchSubmitDialog.visible = false
      setTimeout(() => {
        this.editingMark = false
        this.$refs['deptSearchIndex'].setSearch()
      }, 0)
    },

    /**
     * 撤销
     */
    revokeSingleData() {
      const deptIdList = []
      this.bhkitmDataList.forEach(dept => {
        if (!dept.ifEdit) {
          deptIdList.push(dept.deptInfo.rid)
        }
      })
      const data = {
        bhkId: this.bhkId,
        deptIdList: deptIdList
      }
      this.$msSystem.postJson(
        this.api + '/npe/batchRevokeBhksubByDeptIds-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.editingMark = false
            this.query()
            this.$msSystem.message(data.mess, 'success')
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.error
      )
    },

    /**
     * 恢复默认值
     */
    recover() {
      this.bhkitmDataList.forEach(item => {
        if (item.ifEdit) {
          this.$refs[this.singleBranchIndex].recover()
        }
      })
      this.rightCollapseShow = false
    },

    /**
     * 延期/缺项
     */
    lacuna(type) {
      // 修改文字显示
      type === 0 ? this.$set(this.layoutActionList[5], 'reportName', '缺项') : this.$set(this.layoutActionList[5], 'reportName', '延期')
      // this.bhkitmDataList.forEach(item => {

      // })
      if (this.bhkitmDataList[this.tabactive].ifEdit) {
        this.$refs[this.singleBranchIndex].setDelayOrMiss(type)
      }
      this.bhkitmRowData.rightCollapseEdit = false
    },

    /**
     * 顶部历史记录弹框
     */
    historyBar(data) {
      if (!this.empId) return
      this.$nextTick(() => {
        this.$refs[this.historyBatch] && this.$refs[this.historyBatch].setShow(data, this.empId)
      })
    },
    // tab关闭
    eventExit() {
      const that = this
      if (that.editingMark) {
        that.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', {
            customClass: 'ms-message-box',
            iconClass: 'iconfont icon_td-Reconfirm-F',
            confirmButtonClass: 'ms-button ms-button-primary-28',
            cancelButtonClass: 'ms-button ms-button-secondary-28',
            confirmButtonText: '确认',
            showCancelButton: true,
            cancelButtonText: '取消',
            closeOnClickModal: false,
            type: 'warning'
          })
          .then(() => {
            that.$msSystem.windowTop()['tabsRemove'](that.menuCode)
          })
          .catch(() => {})
      } else {
        that.$msSystem.windowTop()['tabsRemove'](that.menuCode)
      }
    },
    // 重新设置打印机
    resetPrinter() {
      this.$refs.actionIndex.setreportTypeList([CodeEnum.REPORT_TYPE_29.key])
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.review-batch-index {
  height: 100%;
}
.dept-exam-layout {
  height: 100%;
  /deep/ .el-main {
    height: 100% !important;
    padding: 0;
    border-left: 1px #c6cfde solid;
  }
  /deep/ .el-aside {
    height: 100% !important;
  }
}
</style>

<style lang="less"></style>
