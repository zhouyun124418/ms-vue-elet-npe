<template>
  <div class="statis-recheck-index">
    <div class="statis-recheck-index-tool">
      <action-index :layoutActionList="layoutActionList" @qj="eventBack" @qjfjwj="eventQjfjwj" @qddc="eventExport" :layoutList="[2]" @cx="eventSearch" @eventExit="eventModelOut" @chex="eventChex"></action-index>
    </div>
    <div class="statis-recheck-index-main">
      <div class="statis-recheck-index-main-left">
        <ms-headline title="检索条件" slotLayout="right" v-if="ifPanelShow">
          <div class="statis-recheck-index-main-left-btnbox" @click="ifPanelShow = false">
            <i :class="ifShowIcon" />
          </div>
        </ms-headline>
        <div class="statis-recheck-index-main-left-search" v-show="ifPanelShow">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="80px" label-position="right">
            <!-- 人员姓名 -->
            <el-form-item label="人员姓名" prop="personNameLike">
              <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.personNameLike"></el-input>
            </el-form-item>
            <!-- 体检编号 -->
            <el-form-item label="体检编号" prop="bhkCode">
              <el-input class="ms-input" placeholder="请输入" style="width:256px!important;" clearable v-model="msForm.bhkCode" @keyup.enter="eventSearch"></el-input>
            </el-form-item>
            <!-- 企业名称 -->
            <!-- <el-form-item label="用人单位" prop="crptId">
              <unit-index :innerWidth="256" ref="unitindex" @eventCrptChange="eventCrptChange" placeholder="请选择" clearable></unit-index>
            </el-form-item> -->
            <el-form-item label="用人单位" prop="perCrptIdList">
              <export-company-index :innerWidth="256" ref="companySelect" @eventConfirm="eventCompanySelect" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>
            <!-- 用人单位 -->
            <!-- <el-form-item label="用工单位" prop="workCrptId" v-if="msForm.peTypeList.includes(codeEnum.PE_PROFESSIONAL.key) || msForm.peTypeList.includes(codeEnum.PE_RADIATION.key)">
              <unit-index :innerWidth="256" ref="workCrptIdRef" @eventCrptChange="eventWorkChange" placeholder="请选择" clearable></unit-index>
            </el-form-item> -->
            <el-form-item label="用工单位" prop="workCrptIdList">
              <export-company-index :innerWidth="256" ref="workCrptIdRef" @eventConfirm="eventWorkChange" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
            </el-form-item>
            <el-form-item label="在岗状态" v-if="getZgstate">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.workStateCodeList" multiple collapse-tags placeholder="请选择" clearable style="width:256px!important;">
                <el-option v-for="item in workStateList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>
            <!-- 体检类型 -->
            <el-form-item label="体检类型" prop="peTypes">
              <ms-select-business-multiple ref="selectMedicalType" dataPyxNameFiled="pyxName" dataKeyField="key" dataLabelField="value" :innerWidth="256" clearable @eventChange="eventPetypeChange()"></ms-select-business-multiple>
            </el-form-item>
            <!-- 体检日期 -->
            <el-form-item label="初检体检日期">
              <ms-date-range ref="ftPeDateRef" @eventDateChange="ftPeDateChange"></ms-date-range>
            </el-form-item>
            <!-- 主检日期 -->
            <el-form-item label="初检主检日期">
              <ms-date-range ref="ftInspectDateRef" @eventDateChange="ftInspectDateChange"></ms-date-range>
            </el-form-item>
            <template v-if="msForm.ifRhk">
              <!-- 体检日期 -->
              <el-form-item label="复检体检日期">
                <ms-date-range ref="peDateRef" @eventDateChange="peDateChange"></ms-date-range>
              </el-form-item>
              <!-- 主检日期 -->
              <el-form-item label="复检主检日期">
                <ms-date-range ref="inspectDateRef" @eventDateChange="inspectDateChange"></ms-date-range>
              </el-form-item>
            </template>
            <!-- 复检状态 -->
            <el-form-item label="复检登记">
              <el-radio class="ms-radio" v-model="msForm.ifRhk" :label="false">未登记</el-radio>
              <el-radio class="ms-radio" v-model="msForm.ifRhk" :label="true">已登记</el-radio>
            </el-form-item>
            <div>
              <!-- 复检类型 -->
              <el-form-item label="复检类型">
                <el-checkbox-group v-model="msForm.rhkTypeList">
                  <el-checkbox class="ms-checkbox" :label="1">期间复检</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="2">末次复检</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>

            <div v-if="msForm.ifRhk">
              <el-form-item label="体检状态">
                <el-checkbox-group v-model="msForm.bhkTypeList">
                  <el-checkbox class="ms-checkbox" :label="3">科室完成</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="2">科室未完成</el-checkbox>
                  <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="1">未体检</el-checkbox>
                  <br />
                  <el-checkbox class="ms-checkbox" :label="5">已主检</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>

            <!-- 是否超期 -->
            <div v-if="showDay">
              <el-form-item label="是否超期">
                <el-checkbox-group v-model="msForm.ifOver">
                  <el-checkbox class="ms-checkbox" :label="true">是</el-checkbox>
                  <el-checkbox class="ms-checkbox" :label="false">否</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>

            <!-- 是否超时 -->
            <el-form-item label="超期天数" v-if="showDay && msForm.ifOver.includes(true)">
              <el-input class="ms-input" v-model="msForm.overDay" placeholder="请输入" style="width:256px!important;" clearable @input="$msValidate.positiveInteger(msForm, 'overDay')"></el-input>
            </el-form-item>

            <el-button class="ms-button ms-button-text-icon-28 searchbtn" @click="eventSearch">
              <i class="iconfont icon_op-Search-F"></i>
              <span style="color:#000;">
                检索
              </span>
            </el-button>
          </el-form>
        </div>
        <!-- 展开查询条件 -->
        <div class="statis-recheck-index-main-left-lefthide" v-show="!ifPanelShow">
          <div class="statis-recheck-index-main-left-lefthide-btnbox" @click="ifPanelShow = true">
            <i :class="ifShowIcon" />
          </div>
          <div class="statis-recheck-index-main-left-lefthide-textbox">
            展开查询条件
          </div>
        </div>
      </div>
      <div class="statis-recheck-index-main-right">
        <ms-headline title="检索结果">
          <span class="tip-info">
            复检超期：
            <span style="color:rgba(212, 48, 48, 1)">{{ statistics.overNum || '--' }}</span>
            人
          </span>
          <span class="tip-info" style="margin-left:15px">
            未复检：
            <span style="color:rgba(34, 84, 140, 1)">{{ statistics.rhkNum || '--' }}</span>
            人
          </span>
        </ms-headline>
        <div class="table-box">
          <el-table class="ms-table" ref="msTable" style="width: 100%;" row-key="rid" height="100%" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }" highlight-current-row @row-click="eventTableSelect">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column width="54" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="bhkCode" label="体检编号" width="180" header-align="center" align="left">
              <template slot-scope="scope">
                <div style="text-align:center">
                  {{ scope.row.bhkCode }}
                  <ms-sign v-if="isOverTime(scope.row.rhkDate, scope.row.rhkBhkId)" innerBgColor="#e75d55" style="margin-left:5px">超期</ms-sign>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="personName" width="100" label="人员姓名" header-align="center" align="center"></el-table-column>
            <el-table-column prop="crptName" min-width="300" label="用人单位" header-align="center" align="left" show-overflow-tooltip></el-table-column>
            <el-table-column prop="workCrptName" min-width="300" label="用工单位" header-align="center" align="left" show-overflow-tooltip></el-table-column>
            <el-table-column width="160" prop="idc" label="证件号码" header-align="center" align="left">
              <template slot-scope="scope">
                <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top-start" :disabled="false">
                  <span>{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.idc)) }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="mobileTel" width="110" label="联系方式" header-align="center" align="left">
              <template slot-scope="scope">
                <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top-start" :disabled="false">
                  <span>{{ tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="needRhkDate" width="120" label="复检要求日期" header-align="center" align="left">
              <template slot-scope="scope">
                {{ scope.row.needRhkDate ? getDateFormat(scope.row.needRhkDate) : '' }}
              </template>
            </el-table-column>
            <el-table-column width="120" prop="peDate" label="复检体检日期" header-align="center" align="left">
              <template slot-scope="scope">
                {{ scope.row.peDate ? getDateFormat(scope.row.peDate) : '' }}
              </template>
            </el-table-column>
            <el-table-column width="120" prop="jdgdat" label="复检主检日期" header-align="center" align="left">
              <template slot-scope="scope">
                {{ scope.row.jdgdat ? getDateFormat(scope.row.jdgdat) : '' }}
              </template>
            </el-table-column>
            <el-table-column prop="peType" label="体检类型" header-align="center" align="left">
              <template slot-scope="scope">
                {{ scope.row.peType ? getPeType(scope.row.peType) : '' }}
              </template>
            </el-table-column>
            <el-table-column prop="bhkType" label="体检状态" header-align="center" align="left">
              <template slot-scope="scope">
                {{ scope.row.peType ? getBhkType(scope.row.bhkType) : '' }}
              </template>
            </el-table-column>
            <el-table-column prop="rhkType" label="复检类型" header-align="center" align="left">
              <template slot-scope="scope">
                {{ scope.row.peType ? getRhkType(scope.row.rhkType) : '' }}
              </template>
            </el-table-column>
            <el-table-column prop="bhkschNames" label="体检套餐" header-align="center" align="left" show-overflow-tooltip></el-table-column>
            <el-table-column width="120" prop="ftPeDate" label="初检体检日期" header-align="center" align="left">
              <template slot-scope="scope">
                {{ scope.row.ftPeDate ? getDateFormat(scope.row.ftPeDate) : '' }}
              </template>
            </el-table-column>
            <el-table-column width="120" prop="ftJdgdat" label="初检主检日期" header-align="center" align="left">
              <template slot-scope="scope">
                {{ scope.row.ftJdgdat ? getDateFormat(scope.row.ftJdgdat) : '' }}
              </template>
            </el-table-column>
            <el-table-column prop="mhkadv" min-width="300" label="主检结论" header-align="center" align="left">
              <template slot-scope="scope">
                <el-tooltip :content="scope.row.mhkadv" placement="top-start" :disabled="false">
                  <div style="width:100%;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;">
                    {{ scope.row.mhkadv }}
                  </div>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="dgnadv" min-width="300" label="处理建议" header-align="center" align="left">
              <template slot-scope="scope">
                <el-tooltip :content="scope.row.dgnadv" placement="top-start" :disabled="false">
                  <div style="width:100%;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;">
                    {{ scope.row.dgnadv }}
                  </div>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="bhkitmcombiNames" min-width="300" label="复检项目" header-align="center" align="left">
              <template slot-scope="scope">
                <el-tooltip :content="scope.row.bhkitmcombiNames" placement="top-start" :disabled="false">
                  <div style="width:100%;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;">
                    {{ scope.row.bhkitmcombiNames }}
                  </div>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- <div class="page-box"> -->
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
        <!-- </div> -->
        <el-dialog custom-class="ms-dialog" title="弃检原因" width="600px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="reasondialogClose" top="5vh" v-el-drag @open="reasondialogOpen">
          <el-form class="ms-form" ref="reasonForm" :model="reasonForm" :rules="reasonFormRules">
            <div style="padding:13px 13px 5px">
              <el-form-item prop="backReason" style="width:100%">
                <el-input style="width:100% !important" class="ms-textarea" type="textarea" v-model="reasonForm.backReason" placeholder="请填写..." maxlength="500" :rows="4" resize="none" ref="backReasonRef"></el-input>
              </el-form-item>
            </div>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventDialogSure">确认</el-button>
          </span>
        </el-dialog>
        <el-dialog custom-class="ms-dialog" title="期间复检处理" width="600px" :visible.sync="revheckDialogVisible" :close-on-click-modal="false" @close="revheckdialogClose" top="5vh" v-el-drag @open="revheckdialogOpen">
          <el-form class="ms-form" ref="reasonForm" :model="reasonForm" :rules="reasonFormRules">
            <div style="padding-top:8px;padding-left:15px">
              <el-form-item style="width:100%">本次复检是第{{ curRhkNum }}次复查，还需复查{{ remainRhkNum }}次，请体检人按照初检要求继续复检。</el-form-item>
            </div>
            <div style="padding-left:15px">
              <el-form-item prop="rhkDate" style="width:100%" label="下次复检时间" :rules="reasonFormRules.rhkDate">
                <el-date-picker ref="datePicker" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="reasonForm.rhkDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
              </el-form-item>
            </div>
            <div style="padding-left:15px">
              <el-form-item style="width:100%">复检项目组合：{{ combiNameList }}</el-form-item>
            </div>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <div style="text-align:center">
              <el-button class="ms-button ms-button-secondary-28" @click="revheckDialogVisible = false">取消</el-button>
              <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventRevheckDialogSure">确认</el-button>
            </div>
          </span>
        </el-dialog>
      </div>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'StatisRecheckIndex',
  data() {
    return {
      menuCode: '08c34729f6317841',
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      api: this.$store.state.api,
      tools: Tools,
      codeEnum: CodeEnum,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'qj', disabled: true },
        { name: 'qddc', disabled: true, btncode: 'd3677fdd0ac4db9c' },
        { name: 'qjfjwj', disabled: true },
        { name: 'chex', disabled: true }
      ],
      ifPanelShow: true,
      dialogVisible: false,
      revheckDialogVisible: false,
      msForm: {
        personNameLike: '',
        bhkCode: '',
        // crptId: '', //企业id
        // workCrptId: '',
        perCrptIdList: [], //企业id
        workCrptIdList: [],
        ifRhk: true, //状态
        peTypeList: [], //体检类型
        overDay: '', //超期天数
        peDateStart: '', //体检开始日期
        peDateEnd: '', //体检结束日期
        jdgdatStart: '', //主检开始日期
        jdgdatEnd: '', //主检结束时间
        currentPage: 1,
        ifOver: [true],
        rhkTypeList: [],
        bhkTypeList: [],
        workStateCodeList: [],
        ftPeDateStart: '',
        ftPeDateEnd: '',
        ftJdgdatStart: '',
        ftJdgdatEnd: ''
      },
      workStateList: [],
      flag: true, //标记当前的复检状态
      rules: {},
      showDay: false,
      dataList: [],
      peTypeList: [], // 体检类型
      pageSize: 18,
      total: 0,
      selectRowList: [],
      statistics: {},
      reasonForm: {
        backReason: '',
        rhkDate: ''
      },
      reasonFormRules: {
        backReason: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ],
        rhkDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      selectRow: {},
      curRhkNum: 0,
      remainRhkNum: 0,
      combiNameList: '', // 项目组合名称
      combildList: '' // 项目组合id
    }
  },
  computed: {
    ifShowIcon() {
      return this.ifPanelShow ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    },
    getZgstate() {
      return [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key].some(it => {
        return this.msForm.peTypeList.includes(it)
      })
    }
  },
  watch: {
    'msForm.ifRhk': {
      handler(val) {
        if (!val) {
          this.showDay = true
          this.msForm.ifOver = [true]
          this.msForm.peDateStart = ''
          this.msForm.peDateEnd = ''
          this.msForm.jdgdatStart = ''
          this.msForm.jdgdatEnd = ''
          this.msForm.bhkTypeList = []
        } else {
          this.showDay = false
          this.msForm.ifOver = []
          this.msForm.overDay = ''
        }
      },
      immediate: true
    },
    'msForm.ifOver': {
      handler(val) {
        if (!val.includes(true)) {
          this.msForm.overDay = ''
        }
      }
    },
    selectRowList: {
      handler(val) {
        if (val.length > 0) {
          this.setLayoutActionList({ qj: false, qddc: false })
          if (!this.flag) {
            this.setLayoutActionList({ qj: false })
          } else {
            this.setLayoutActionList({ qj: true })
          }
        } else {
          this.setLayoutActionList({ qj: true, qddc: true })
        }
      },
      deep: true
    },
    selectRow: {
      handler(val) {
        this.setLayoutActionList({ qjfjwj: true, chex: true })
        if (val.rhkType == 1 && val.bhkType == 3) {
          this.setLayoutActionList({ qjfjwj: false })
        } else if (val.rhkType == 1 && val.bhkType == 5) {
          this.setLayoutActionList({ chex: false })
        }
      },
      deep: true
    },
    'msForm.peTypeList': {
      handler(val) {
        if (!val.includes(CodeEnum.PE_PROFESSIONAL.key) && !val.includes(CodeEnum.PE_RADIATION.key)) {
          this.msForm.workCrptIdList = []
        }
      },
      deep: true
    }
  },
  mounted() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
      this.$refs.selectMedicalType && this.$refs.selectMedicalType.setDataList(data)
    })
    this.eventSearch()
  },
  methods: {
    async eventChex() {
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('确认是否撤销？', '信息提示', {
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
        .catch(err => err)
      if (res !== 'confirm') {
        return
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/cancelRhkDgn-1',
        {
          rhkId: this.selectRow.rhkId
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type == '00') {
            this.$msSystem.message(data.mess, 'success')
            this.eventSearch()
            this.selectRow = {}
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        }
      )
    },
    eventQjfjwj() {
      this.revheckDialogVisible = true
    },
    revheckdialogOpen() {
      this.reasonForm.rhkDate = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/detailRhkDgn-1',
        {
          rhkId: this.selectRow.rhkId
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type == '00') {
            this.curRhkNum = data.curRhkNum
            this.remainRhkNum = data.remainRhkNum
            this.combiNameList = data.combiNameList
            this.combiIdList = data.combiIdList
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        }
      )
    },
    revheckdialogClose() {
      this.reasonForm.rhkDate = ''
      this.$nextTick(() => {
        this.$refs['reasonForm'].clearValidate(['rhkDate'])
      })
    },
    eventRevheckDialogSure() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/completeRhkDgn-1',
        {
          rhkId: this.selectRow.rhkId,
          rhkDate: this.reasonForm.rhkDate,
          bhkitmCombiIdList: this.combiIdList
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type == '00') {
            this.$msSystem.message(data.mess, 'success')
            this.revheckDialogVisible = false
            this.eventSearch()
            this.selectRow = {}
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        }
      )
    },
    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.selectMedicalType && this.$refs.selectMedicalType.getDataList()
      this.msForm.peTypeList = arr.map(e => ~~e.key)
      this.workStateList = Tools.filterWrkstaListbj(this.msForm.peTypeList)
      this.msForm.workStateCodeList = this.msForm.workStateCodeList.filter(it => this.workStateList.findIndex(i => i.key == it) !== -1)
    },
    setLayoutActionList(obj) {
      Object.keys(obj).forEach(it => {
        this.layoutActionList.find(item => item.name == it).disabled = obj[it]
      })
    },
    reasondialogOpen() {
      this.$nextTick(() => {
        this.$refs.backReasonRef.focus()
      })
    },
    // 弹窗关闭
    reasondialogClose() {
      this.reasonForm.backReason = ''
      this.$nextTick(() => {
        this.$refs['reasonForm'].clearValidate(['backReason'])
      })
    },
    //确认
    eventDialogSure() {
      this.$refs.reasonForm.validate(val => {
        if (!val) return
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/revokeRhkDgn-1',
          {
            rhkIdList: this.selectRowList.map(it => it.rhkId),
            rmk: this.reasonForm.backReason
          },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
            this.$msSystem.message(res.mess, 'success')
            this.dialogVisible = false
            this.eventSearch()
          }
        )
      })
    },
    eventExport() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/getRhkBhkExportUid-1',
        {
          rhkIdList: this.selectRowList.map(it => it.rhkId),
          ifRhk: this.flag
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type == '00') {
            this.$msSystem.downloadUrlFile('复检人员清单' + this.$msSystem.formatDate(Date.now(), 'MMDD') + '.xls', this.api + '/npe/getRhkBhkExport-0?uid=' + data.uid)
          }
        }
      )
    },

    eventTableSelect(row) {
      this.selectRow = row
    },

    //退回
    eventBack() {
      this.dialogVisible = true
    },
    //是否超期
    isOverTime(date, id) {
      if (!date || id) return false
      const day = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      if (new Date(day) - new Date(date) > 0) {
        return true
      }
      return false
    },
    //获取体检类型
    getPeType(val) {
      const obj = this.peTypeList.find(item => item.key == val)
      return obj?.value
    },

    getBhkType(val) {
      let str = ''
      switch (val) {
        case 1:
          str = '未体检'
          break
        case 2:
          str = '科室未完成'
          break
        case 3:
          str = '科室完成'
          break
        case 4:
          str = '已主检'
          break
      }
      return str
    },
    getRhkType(val) {
      return val == 1 ? '期间' : '末次'
    },
    //获取时间格式
    getDateFormat(val) {
      return val.split(' ')[0]
    },
    //获取选中的项
    getCheckDataList() {
      this.selectRowList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, checkType)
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
      const params = {
        ...this.msForm,
        ifOver: this.msForm.ifOver.length == 1 ? this.msForm.ifOver[0] : null
      }
      for (const key in params) {
        if (key === 'currentPage') {
          delete params[key]
        }
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getNewRhkBhkList-1', params, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkList)
      }
    },

    eventSearch(clear = true) {
      if (clear) {
        this.msForm.currentPage = 1
        this.$refs.msTable.setCurrentRow(null)
      }
      const params = {
        ...this.msForm,
        ifOver: this.msForm.ifOver.length == 1 ? this.msForm.ifOver[0] : null
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getNewRhkBhkList-1', params, true, true, this.getTableList, this.onError, { clear })
    },

    getTableList(data, { clear }) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkList, data.count, clear)

      this.total = data.count
      this.pageSize = data.pageSize - 0
      this.statistics = data.statistics
      this.flag = this.msForm.ifRhk
    },

    // //企业选中
    // eventCrptChange() {
    //   const crpt = this.$refs.unitindex.getCrpt()
    //   this.msForm.crptId = crpt ? crpt.rid : ''
    // },
    // 用人单位
    eventCompanySelect() {
      const list = this.$refs.companySelect.getCheckDataList() || []
      this.msForm.perCrptIdList = list.map(e => e.rid)
    },
    // 用工单位
    eventWorkChange() {
      // const workCrpt = this.$refs.workCrptIdRef.getCrpt()
      // this.msForm.workCrptId = workCrpt ? workCrpt.rid : ''
      const list = this.$refs.workCrptIdRef.getCheckDataList() || []
      this.msForm.workCrptIdList = list.map(it => it.rid)
    },
    //复检体检日期
    peDateChange() {
      this.msForm.peDateStart = this.$refs.peDateRef.getDateStart()
      this.msForm.peDateEnd = this.$refs.peDateRef.getDateEnd()
    },
    //复检主检日期
    inspectDateChange() {
      this.msForm.jdgdatStart = this.$refs.inspectDateRef.getDateStart()
      this.msForm.jdgdatEnd = this.$refs.inspectDateRef.getDateEnd()
    },
    //初检体检日期
    ftPeDateChange() {
      this.msForm.ftPeDateStart = this.$refs.ftPeDateRef.getDateStart()
      this.msForm.ftPeDateEnd = this.$refs.ftPeDateRef.getDateEnd()
    },
    //初检主检日期
    ftInspectDateChange() {
      this.msForm.ftJdgdatStart = this.$refs.ftInspectDateRef.getDateStart()
      this.msForm.ftJdgdatEnd = this.$refs.ftInspectDateRef.getDateEnd()
    },
    currentChange(value) {
      this.msForm.currentPage = value
      this.eventSearch(false)
    },
    // 退出当前模块
    eventModelOut() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.statis-recheck-index {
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
          margin-top: 20px;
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
      .tip-info {
        font-size: 12px;
      }
      .table-box {
        flex: 1;
        height: 0;
        /deep/ .ms-sign {
          line-height: 16px;
        }
        /deep/ .el-table__body tr:last-child td {
          // border-bottom: 1px solid #d1d6df !important;
        }
      }
      .page-box {
        background: #fff;
        border-top: 1px solid #d1d6df;
      }
    }
  }
}
</style>
<style scoped lang="less">
.el-tooltip__popper {
  max-width: 30%;
}
</style>
