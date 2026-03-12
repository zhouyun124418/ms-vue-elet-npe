<template>
  <!-- 缺项管理 -->
  <div class="inspection-lacuna-index">
    <div class="inspection-lacuna-index-tool">
      <action-index :layoutActionList="layoutActionList" @cx="eventQuery" :layoutList="[2]" @cl="eventHandle" @chex="eventCancel" @qddc="eventExport" @eventExit="eventExit" @hq="hq"></action-index>
    </div>
    <div class="inspection-lacuna-index-main">
      <div class="inspection-lacuna-index-main-left">
        <ms-headline title="检索条件" slotLayout="right" v-if="ifPanelShow">
          <div class="inspection-lacuna-index-main-left-btnbox" @click="ifPanelShow = false">
            <i :class="ifShowIcon" />
          </div>
        </ms-headline>
        <div class="inspection-lacuna-index-main-left-search" v-show="ifPanelShow">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
            <!-- 统计维度 -->
            <el-form-item label="统计维度">
              <el-radio style="margin-left:3px" class="ms-radio" v-model="msForm.groupType" label="1">按科室</el-radio>
              <el-radio class="ms-radio" v-model="msForm.groupType" label="2">按人员</el-radio>
            </el-form-item>
            <!-- 检查机构 -->
            <el-form-item label="检查机构">
              <el-select class="ms-select" style="width:256px!important;" v-model="msForm.insUnitUid" popper-class="ms-select-popper" placeholder="请选择" clearable filterable>
                <el-option v-for="item in insUnitList" :key="item.rid" :label="item.unitName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <!-- 体检科室 -->
            <el-form-item label="体检科室">
              <!-- <el-tooltip :content="deptIdStr" placement="top-start" :disabled="!deptIdStr"> -->
              <div :title="deptIdStr">
                <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.deptIdList" filterable placeholder="请选择" clearable multiple>
                  <el-option v-for="item in deptList" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
                </el-select>
              </div>
              <!-- </el-tooltip> -->
            </el-form-item>
            <!-- 体检编号 -->
            <el-form-item label="体检编号">
              <el-input class="ms-input" style="width:256px!important;" v-model.trim="msForm.bhkCode" placeholder="请输入" clearable @keyup.enter.native="eventQuery"></el-input>
            </el-form-item>
            <!-- 人员姓名 -->
            <el-form-item label="人员姓名">
              <el-input class="ms-input" style="width:256px!important;" v-model="msForm.personNameLike" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <!-- 企业名称 -->
            <!-- <el-form-item label="企业名称">
              <unit-index :innerWidth="256" ref="unitindex" @eventCrptChange="eventCrptChange" placeholder="请选择" clearable></unit-index>
            </el-form-item> -->
            <!-- 用人单位 -->
            <el-form-item label="用人单位">
              <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>
            <!-- 用工单位 -->
            <el-form-item label="用工单位">
              <export-company-index :innerWidth="256" ref="workCrptIdRef" @eventConfirm="eventWorkChange" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>
            <!-- 体检类型 -->
            <el-form-item label="体检类型">
              <ms-select-business-multiple ref="selectMedicalType" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="256" clearable @eventChange="eventPetypeChange()"></ms-select-business-multiple>
              <!-- <el-tooltip :content="peTypeStr ? peTypeStr : ''" placement="top-start" :disabled="!peTypeStr">
                <el-select class="ms-select" style="width:256px!important;" ref="" multiple popper-class="ms-select-popper" v-model="msForm.peTypeList" placeholder="请选择" clearable>
                  <el-option v-for="item in peTypeList" :key="item.key" :label="item.value" :value="item.key">
                    <span style="float: left">{{ item.value }}</span>
                  </el-option>
                </el-select>
              </el-tooltip> -->
            </el-form-item>
            <!-- 体检日期 -->
            <el-form-item label="体检日期">
              <ms-date-range ref="peDateRef" @eventDateChange="peDateChange"></ms-date-range>
            </el-form-item>

            <!-- 在岗状态 -->
            <el-form-item label="在岗状态">
              <!-- <el-tooltip :content="workStateStr" placement="top-start" :disabled="!workStateStr"> -->
              <div :title="workStateStr">
                <el-select class="ms-select" style="width:256px!important;" ref="" multiple popper-class="ms-select-popper" v-model="msForm.workStateList" placeholder="请选择" clearable>
                  <el-option v-for="item in workStateList" :key="item.wrkstaCode" :label="item.wrksta" :value="item.wrkstaCode">
                    <span style="float: left">{{ item.wrksta }}</span>
                  </el-option>
                </el-select>
              </div>
              <!-- </el-tooltip> -->
            </el-form-item>
            <!-- 登记人员 -->
            <el-form-item label="登记人员">
              <ms-select-business-multiple :innerWidth="256" @eventChange="eventRegisterPersonChange" :ref="selectBusinessListRef" dataKeyField="uid" dataLabelField="userName"></ms-select-business-multiple>
            </el-form-item>
            <!-- 状态 -->
            <el-form-item label="状态">
              <el-radio class="ms-radio" v-model="msForm.ifSpecial" :label="false">未处理</el-radio>
              <el-radio style="margin-left:3px" class="ms-radio" v-model="msForm.ifSpecial" :label="true">已处理</el-radio>
            </el-form-item>
            <el-button class="ms-button ms-button-text-icon-28 searchbtn" @click="eventQuery">
              <i class="iconfont icon_op-Search-F"></i>
              <span style="color:#000;">
                检索
              </span>
            </el-button>
          </el-form>
        </div>
        <!-- 展开查询条件 -->
        <div class="inspection-lacuna-index-main-left-lefthide" v-show="!ifPanelShow">
          <div class="inspection-lacuna-index-main-left-lefthide-btnbox" @click="ifPanelShow = true">
            <i :class="ifShowIcon" />
          </div>
          <div class="inspection-lacuna-index-main-left-lefthide-textbox">
            展开查询条件
          </div>
        </div>
      </div>
      <div class="inspection-lacuna-index-main-right">
        <ms-headline title="检索结果" slotLayout="right"></ms-headline>
        <div class="right-content">
          <div class="right-content-aside" v-show="msForm.groupType == 1">
            <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="deptDataList" border stripe height="100%" highlight-current-row @current-change="eventSelectRow" ref="deptDataRef">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column prop="deptName" label="缺项科室" header-align="center" align="left" show-overflow-tooltip stripe></el-table-column>
            </el-table>
          </div>
          <div class="right-content-section">
            <div class="table-box">
              <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="personDataList" border stripe height="100%" highlight-current-row @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
                <template slot="empty">
                  <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                </template>
                <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
                  <template slot-scope="scope">
                    <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
                  </template>
                </el-table-column>
                <el-table-column v-for="(header, index) in tableHeaderList" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip :key="tableKey + index">
                  <template slot-scope="scope">
                    <template v-if="header.prop == 'mobileTel'">
                      <!-- <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top-start" :disabled="false"> -->
                      <span :title="$msSm.sm4JsDecrypt(scope.row.mobileTel)">{{ tools.baseMobileDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) }}</span>
                      <!-- </el-tooltip> -->
                    </template>
                    <template v-else-if="header.prop == 'bhkitmNames'">
                      {{ scope.row.bhkitmNames }}
                    </template>
                    <template v-else>
                      {{ scope.row[header.prop] }}
                    </template>
                  </template>
                </el-table-column>
              </el-table>
              <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
            </div>
            <!-- <div class="page-box"> -->
            <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
              <span>查询到 {{ total }} 条记录</span>
            </el-pagination>
            <!-- </div> -->
          </div>
        </div>
      </div>
    </div>

    <el-dialog custom-class="ms-dialog" title="选择对接平台" width="250px" :visible.sync="platformDialogVisible" :close-on-click-modal="false" @close="platformCloseDialog" append-to-body>
      <div style="padding: 10px;">
        <el-select class="ms-select" popper-class="ms-select-popper" v-model="selectPlatformUid" placeholder="请选择" style="width: 100% !important;">
          <el-option v-for="item in platformList" :key="item.uid" :label="item.dockpfName" :value="item.uid"></el-option>
        </el-select>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="platformDialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmChoose">确认</el-button>
      </span>
    </el-dialog>

    <handle-index ref="handleIndexRef"></handle-index>
    <delete-fail ref="deleteFailRef" :selectRowList="selectRowList"></delete-fail>
    <!--批量获取进度弹出框-->
    <batch-progress-popup-index :progresspopup="batchSubmitDialog" @close="closeBatchSubmitDialog"></batch-progress-popup-index>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import HandleIndex from './components/HandleIndex.vue'
import DeleteFail from './components/DeleteFail.vue'
import BatchProgressPopupIndex from '@/views/inspection/components/progress/Index.vue'
export default {
  name: 'InspectionLacunaIndex',
  components: {
    HandleIndex,
    DeleteFail,
    BatchProgressPopupIndex
  },
  data() {
    return {
      menuCode: 'be343f83edfe64f3',
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      selectBusinessListRef: 'selectBusinessListRef' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      users: this.$store.state.users,
      api: this.$store.state.api,
      tools: Tools,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'cl', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'qddc', disabled: true, btncode: 'db0f93c6dceac28a' },
        { name: 'hq', disabled: true }
      ],
      ifPanelShow: true,
      msForm: {
        groupType: '1',
        insUnitUid: '',
        deptIdList: [],
        // crptId: '',
        perCrptIdList: [], //用人单位
        workCrptIdList: [], //用工单位
        bhkCode: '',
        personNameLike: '',
        peDateStart: '',
        peDateEnd: '',
        peTypeList: [],
        workStateList: [],
        ifSpecial: false,
        currentPage: 1,
        rcdUserUidList: [] // 登记人员
      },
      flag: false, //用于判断是否选中了哪个状态
      rules: {},
      insUnitList: [],
      deptList: [],
      workStateList: [],
      personDataList: [],
      total: 0,
      pageSize: 18,
      sourceDept: [],
      selectRow: {},
      selectRowList: [],
      deptDataList: [],
      errorList: [],
      registerPersonList: [], // 登记人员
      // 列选项数组
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', minWidth: '150', width: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'personName', label: '人员姓名', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, width: '100' },
        { prop: 'mobileTel', label: '联系电话', minWidth: '120', width: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workCrptName', label: '企业名称', minWidth: '160', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'orgName', label: '部门', minWidth: '110', width: '110', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'workNum', label: '工号', minWidth: '110', width: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDate', label: '体检日期', minWidth: '110', width: '110', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkitmNames', label: '未检项目', minWidth: '200', width: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'bhkCombiNames', label: '未检项目组合', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'rcdUser', label: '登记人', minWidth: '110', headerAlign: 'center', align: 'left', resizable: true }
      ],
      // 批量审核弹出框表单
      batchSubmitDialog: {
        visible: false,
        dialogType: 1,
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        dataSize: 0,
        failList: []
      },
      platformList: [],
      selectPlatformUid: '',
      platformDialogVisible: false
    }
  },
  created() {},
  computed: {
    ifShowIcon() {
      return this.ifPanelShow ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    },
    peTypeStr() {
      const arr = []
      this.msForm.peTypeList.forEach(item => {
        const obj = this.peTypeList.find(it => it.key == item)
        arr.push(obj.value)
      })
      return arr.length ? arr.join('、') : ''
    },
    workStateStr() {
      const arr = []
      this.msForm.workStateList.forEach(item => {
        const obj = this.workStateList.find(it => it.wrkstaCode == item)
        arr.push(obj.wrksta)
      })
      return arr.length ? arr.join('、') : ''
    },
    deptIdStr() {
      const arr = []
      this.msForm.deptIdList.forEach(item => {
        const obj = this.deptList.find(it => it.rid == item)
        arr.push(obj.deptName)
      })
      return arr.length ? arr.join('、') : ''
    }
    // deptDataList() {
    //   let arr = []
    //   if (this.msForm.deptIdList.length === 0 || this.msForm.groupType != 1) {
    //     return [...this.sourceDept]
    //   }
    //   this.sourceDept.forEach(item => {
    //     if (this.msForm.deptIdList.includes(item.rid)) {
    //       arr.push(item)
    //     }
    //   })
    //   return arr
    // },
  },
  watch: {
    'msForm.groupType'(val) {
      this.eventQuery()
    },
    'msForm.ifSpecial'(val) {
      this.eventQuery()
    },

    selectRow: {
      handler(val) {
        if (val.rid) {
          this.eventSearch()
        }
      },
      deep: true
    },
    selectRowList: {
      handler(list) {
        if (list.length) {
          // this.layoutActionList[2].disabled = false
          this.setLayoutActionList({ qddc: false })
          this.setLayoutActionList({ hq: this.msForm.ifSpecial })
          if (!this.flag) {
            this.setLayoutActionList({ cl: false, chex: true })
            // this.layoutActionList[0].disabled = false
            // this.layoutActionList[1].disabled = true
          } else {
            this.setLayoutActionList({ cl: true, chex: false })
            // this.layoutActionList[0].disabled = true
            // this.layoutActionList[1].disabled = false
          }
        } else {
          this.setLayoutActionList({ cl: true, chex: true, qddc: true, hq: true })
          // this.layoutActionList = [
          //   { name: 'cl', disabled: true },
          //   { name: 'chex', disabled: true },
          //   { name: 'qddc', disabled: true, btncode: 'db0f93c6dceac28a' },
          // ]
        }
      },
      deep: true
    }
  },
  mounted() {
    //获取监察机构
    this.getUnitList()
    //获取体检科室
    this.getDeptList()
    this.getAllWorkStatus()

    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.$refs.selectMedicalType && this.$refs.selectMedicalType.setDataList(data)
    })

    // 获取登记人员
    this.getRegisterPerson()

    //获取缺项科室
    this.getDeptByFlwcnt()
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    // 获取登记人员
    getRegisterPerson() {
      this.$msSystem.get(this.api + '/npe/getRcdUserList-1', {}, true, true, result => {
        this.registerPersonList = result.userInfoList
        this.$nextTick(() => this.$refs[this.selectBusinessListRef] && this.$refs[this.selectBusinessListRef].setDataList(this.registerPersonList))
      })
    },
    // 登记人员选择
    eventRegisterPersonChange() {
      const res = this.$refs[this.selectBusinessListRef] && this.$refs[this.selectBusinessListRef].getDataList()
      this.msForm.rcdUserUidList = (res && res.map(e => e.uid)) || []
    },
    confirmChoose() {
      if (!this.selectPlatformUid) return this.$msSystem.message(`请至少选择一个对接平台`, 'error')
      this.confirmHq()
      this.platformDialogVisible = false
    },
    platformCloseDialog() {},
    getPlatformList(deptId) {
      this.$msSystem.postJson(this.api + '/npe/getCurrentSupportDockpf-1', { deptId: deptId }, true, true, res => {
        this.platformList = res.dockpfExpList
      })
    },
    closeBatchSubmitDialog() {
      this.batchSubmitDialog.visible = false
    },
    // 获取
    hq() {
      // 按照科室
      if (this.msForm.groupType == 1) {
        if (!this.platformList || this.platformList.length == 0) return this.$msSystem.message(`该科室结果无需对接获取`, 'error')
        if (this.platformList && this.platformList.length == 1) {
          // this.platformDialogVisible = true
          this.selectPlatformUid = this.platformList[0].uid
          this.confirmHq()
        } else {
          this.selectPlatformUid = this.platformList[0].uid
          this.platformDialogVisible = true
        }
      } else {
        // 按人
        this.hqByPerson()
      }

      // console.log(this.selectRowList)
    },

    hqByPerson() {
      const bhkIdList = this.selectRowList.map(item => item.rid)
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getCurrentSupportDockpf-1',
        { bhkIdList: bhkIdList },
        true,
        true,
        res => {
          this.platformList = res.dockpfExpList
          this.$store.commit('ROUTER_LOADING', false)
          if (!this.platformList || this.platformList.length == 0) return this.$msSystem.message(`该人员无需对接获取`, 'error')
          if (this.platformList && this.platformList.length == 1) {
            this.selectPlatformUid = this.platformList[0].uid
            this.confirmHq()
          } else {
            this.platformDialogVisible = true
            this.selectPlatformUid = this.platformList[0].uid
          }
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },

    confirmHq() {
      this.batchSubmitDialog.visible = true
      this.batchSubmitDialog.dataSize = this.selectRowList.length || 0
      this.batchSubmitDialog.finishSize = 0
      this.batchSubmitDialog.successSize = 0
      this.batchSubmitDialog.failList = []
      if (this.batchSubmitDialog.dataSize > 0) {
        // 批量合格提交
        this.batchGetData()
      }
    },

    batchGetData() {
      const person = this.selectRowList[this.batchSubmitDialog.finishSize]
      if (person) {
        const param = {
          bhkId: person.rid,
          dockpfUid: this.selectPlatformUid,
          deptId: this.msForm.groupType == 1 ? this.selectRow.rid : ''
        }
        this.$msSystem.postJson(
          this.api + '/npe/realTimeUpdateBhkitmResultFromDockpf-1',
          param,
          true,
          true,
          data => {
            if (data.type === '00') {
              this.batchSubmitDialog.finishSize++
              this.batchSubmitDialog.successSize++
              if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                this.batchGetData()
              }
            } else {
              this.batchSubmitDialog.finishSize++
              // console.log(this.batchSubmitDialog, 'this.batchSubmitDialog')
              this.batchSubmitDialog.failList.push({
                bhkCode: person.bhkCode,
                personName: person.personName,
                failureReason: data.mess
              })
              if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                // 批量合格提交
                this.batchGetData()
              }
            }
          },
          this.error
        )
      }
    },

    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.selectMedicalType && this.$refs.selectMedicalType.getDataList()
      this.msForm.peTypeList = arr.map(e => e.key)
    },
    getAllWorkStatus() {
      this.$msSystem.get(this.api + '/npe/getAllWrkstaList-1', {}, true, true, res => {
        this.workStateList = res.wrkstaList
      })
    },
    setLayoutActionList(obj) {
      Object.keys(obj).forEach(it => {
        this.layoutActionList.find(item => item.name == it).disabled = obj[it]
      })
    },
    eventQuery() {
      this.personDataList = []
      if (this.msForm.groupType == 1) {
        if (this.msForm.deptIdList.length === 0) {
          this.deptDataList = [...this.sourceDept]
        } else {
          this.deptDataList = []
          this.sourceDept.forEach(item => {
            if (this.msForm.deptIdList.includes(item.rid)) {
              this.deptDataList.push(item)
            }
          })
        }
        this.$nextTick(() => {
          this.$refs.deptDataRef.setCurrentRow({})
          this.$refs.deptDataRef.setCurrentRow(this.deptDataList[0] || {})
        })
      } else {
        this.eventSearch()
      }
    },
    //处理
    eventHandle() {
      this.$refs.handleIndexRef.dialogVisible = true
    },
    //撤销
    eventCancel() {
      let deptIdList = []
      if (this.msForm.groupType != 1) {
        deptIdList = [...this.msForm.deptIdList]
      } else {
        deptIdList = [this.selectRow.rid]
      }
      const ridList = this.selectRowList.map(it => it.rid)
      this.$refs.deleteFailRef.deptIdList = JSON.parse(JSON.stringify(deptIdList))
      this.$refs.deleteFailRef.sourceRidList = JSON.parse(JSON.stringify(ridList))
      this.$refs.deleteFailRef.combVisible = true
    },
    //清单导出
    eventExport() {
      let deptIdList = []
      if (this.msForm.groupType != 1) {
        deptIdList = [...this.msForm.deptIdList]
      } else {
        deptIdList = [this.selectRow.rid]
      }
      const ridList = this.selectRowList.map(it => it.rid)
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getMissItemExportUid-1',
        {
          ridList: ridList,
          deptIdList: deptIdList,
          ifSpecial: this.flag,
          groupType: this.msForm.groupType
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type == '00') {
            this.$msSystem.downloadUrlFile('缺项人员清单' + this.$msSystem.formatDate(Date.now(), 'MMDD') + '.xls', this.api + '/npe/getMissItemExport-0?uid=' + data.uid)
          }
        }
      )
    },
    // 检索
    eventSearch(clear = true) {
      if (clear) {
        this.msForm.currentPage = 1
      }
      let deptIdList = []
      if (this.msForm.groupType == 1) {
        deptIdList = this.selectRow.rid ? [this.selectRow.rid] : null
      } else {
        deptIdList = [...this.msForm.deptIdList]
      }

      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/missItemBhkList-1',
        {
          ...this.msForm,
          deptIdList: deptIdList
        },
        true,
        true,
        this.getTableList,
        this.onError,
        { clear }
      )
    },

    getTableList(data, { clear }) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
      if (this.msForm.groupType == 1) {
        this.getPlatformList(this.msForm.groupType == 1 ? this.selectRow.rid : '')
      }

      data.bhkList.forEach(item => {
        item.peDate = item.peDate ? item.peDate.split(' ')[0] : ''

        const orgNameMap = []
        const workNumMap = []
        if (item.workInfoList && item.workInfoList.length > 0) {
          item.workInfoList.forEach(it => {
            if (it.orgName) {
              orgNameMap.push(it.orgName)
            }
            if (it.workNum) {
              workNumMap.push(it.workNum)
            }
          })
        }
        item.orgName = orgNameMap.length > 0 ? orgNameMap.join('、') : ''
        item.workNum = workNumMap.length > 0 ? workNumMap.join('、') : ''
      })
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.personDataList, data.bhkList, data.count, clear)

      this.total = data.count
      this.pageSize = data.pageSize - 0
      if (!this.msForm.ifSpecial) {
        this.flag = false //标记未处理
      } else {
        this.flag = true
      }
    },

    //获取选中的项
    getCheckDataList() {
      this.selectRowList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.personDataList, checkType)
      this.getCheckDataList()
    },

    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      let deptIdList = []
      if (this.msForm.groupType == 1) {
        deptIdList = this.selectRow.rid ? [this.selectRow.rid] : null
      } else {
        deptIdList = [...this.msForm.deptIdList]
      }
      const params = {
        ...this.msForm,
        deptIdList: deptIdList
      }
      for (const key in params) {
        if (key === 'currentPage') {
          delete params[key]
        }
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/missItemBhkList-1', params, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.personDataList, data.bhkList)
      }
    },
    //获取缺项科室
    getDeptByFlwcnt() {
      this.$msSystem.get(this.api + '/npe/getDeptByFlwcnt-1', {}, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.sourceDept = res.deptList
        // this.deptDataList = res.deptList
        this.eventQuery()
      })
    },
    //获取监察机构
    getUnitList() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, data => {
        if (data.type == '00') {
          this.insUnitList = data.unitList
          this.msForm.insUnitUid = this.users.fkByUnitId.uid
        }
      })
    },
    //获取体检科室
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/findDeptList-1', {}, true, true, data => {
        if (data.type === '00') {
          this.deptList = data.deptList
        }
      })
    },
    // 企业选择改变
    eventCrptChange() {
      const crpt = this.$refs.unitindex.getCrpt()
      this.msForm.crptId = crpt ? crpt.rid : ''
    },
    //企业选择
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList()
      if (list && list.length > 0) {
        const rids = list.map(e => e.rid)
        this.msForm.perCrptIdList = rids
      } else {
        this.msForm.perCrptIdList = []
      }
    },
    //用工改变
    eventWorkChange() {
      const list = this.$refs.workCrptIdRef.getCheckDataList() || []
      this.msForm.workCrptIdList = list.map(it => it.rid)
    },
    //体检日期
    peDateChange() {
      this.msForm.peDateStart = this.$refs.peDateRef.getDateStart()
      this.msForm.peDateEnd = this.$refs.peDateRef.getDateEnd()
    },
    //缺项科室选择
    eventSelectRow(row) {
      this.selectRow = row
      // this.eventSearch()
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    currentChange(value) {
      this.msForm.currentPage = value
      this.eventSearch(false)
    }
  }
}
</script>

<style lang="less" scoped>
.inspection-lacuna-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    height: 0;
    &-left {
      display: flex;
      flex-direction: column;
      height: 100%;
      &-search {
        width: 344px;
        margin-top: 8px;
        .searchbtn {
          width: 307px;
          margin-left: 19px;
        }
      }
      &-btnbox {
        color: #22548c !important;
      }
      &-lefthide {
        position: relative !important;
        width: 24px;
        height: 100% !important;
        background: #f2f7f9 !important;
        border-right: 1px solid #c6cfde;
        &-btnbox {
          display: flex !important;
          align-items: center;
          justify-content: center;
          width: 100% !important;
          height: 30px !important;
          color: #22548c !important;
          cursor: pointer !important;
        }
        &-textbox {
          display: flex !important;
          align-items: center;
          justify-content: center;
          height: calc(100% - 30px) !important;
          padding-left: 7px !important;
          font-size: 12px !important;
          color: #22548c !important;
        }
      }
    }
    &-right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      height: 100%;
      border-left: 4px solid #d1d6df;
      .right-content {
        display: flex;
        flex: 1;
        width: 100%;
        height: 0;
        &-aside {
          width: 170px;
          height: 100%;
          overflow: hidden;
          border-right: 1px solid #c6cfde;
        }
        &-section {
          display: flex;
          flex: 1;
          flex-direction: column;
          width: 0;
          height: 100%;
          .table-box {
            flex: 1;
            height: 0;
            /deep/.el-table__body {
              overflow: hidden;
            }
            /deep/.el-table__body tr td:last-child .cell {
              overflow: hidden !important;
              text-overflow: ellipsis !important;
              white-space: nowrap !important;
            }
          }
          .page-box {
            border-top: 1px solid #d1d6df;
          }
        }
      }
    }
  }
}
</style>
