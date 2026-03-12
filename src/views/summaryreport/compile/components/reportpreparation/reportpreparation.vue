<template>
  <!-- 报告编制 -->
  <div class="reportpreparation-index">
    <div class="reportpreparation-index-left" ref="scrollWrap">
      <el-form class="ms-form" ref="msForm" label-position="right" :model="msForm" :rules="rules" :inline="true">
        <div v-for="(item, index) in activities" :key="index">
          <!-- 基本信息 -->
          <template v-if="item.rid == '0'">
            <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll"></ms-headline>
            <div class="basicinformation block" style="margin-bottom:15px">
              <el-form-item label="报告编号" prop="reportCode">
                <el-input class="ms-input" style="width:250px !important" v-model="msForm.reportCode" disabled></el-input>
              </el-form-item>
              <el-form-item label="体检日期" label-width="60px">
                <div style="display:flex;">
                  <div style="flex:1;margin-right:13px;">
                    <el-tooltip :content="msForm.peDateStart" placement="top-start" :disabled="msForm.peDateStart == ''">
                      <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.peDateStart" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="top-start" disabled style="width:100%!important;"></el-date-picker>
                    </el-tooltip>
                  </div>
                  <div style="flex:1;">
                    <el-tooltip :content="msForm.peDateEnd" placement="top-start" :disabled="msForm.peDateEnd == ''">
                      <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.peDateEnd" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="top-start" disabled style="width:100%!important;"></el-date-picker>
                    </el-tooltip>
                  </div>
                </div>
              </el-form-item>
              <div style="display:flex;">
                <el-form-item label="受检单位" prop="accUnitName">
                  <el-tooltip :content="msForm.accUnitName" placement="top-start" :disabled="false">
                    <el-input ref="accunitnameref" class="ms-input report-compile-components-style" style="width:250px !important;overflow:hidden; text-overflow:ellipsis; white-space:nowrap" v-model="msForm.accUnitName" disabled></el-input>
                  </el-tooltip>
                </el-form-item>
                <el-form-item label="委托单位" prop="entUnitName">
                  <el-tooltip :content="msForm.entUnitName" placement="top-start" :disabled="false">
                    <el-input class="ms-input report-compile-components-style" style="width:352px !important" v-model="msForm.entUnitName" clearable></el-input>
                  </el-tooltip>
                </el-form-item>
              </div>
              <div style="display:flex;margin-bottom:12px;font-size:12px;color:#202937">
                <div>
                  <span>体检总人数：</span>
                  {{ msForm.totalPeNum ? msForm.totalPeNum : '0' }}人
                </div>
                <div style="margin-left:50px">
                  <span>男性人数： {{ msForm.maleNum ? msForm.maleNum : '0' }}人</span>
                </div>
                <div style="margin-left:50px">
                  <span>女性人数： {{ msForm.femaleNum ? msForm.femaleNum : '0' }}人</span>
                </div>
              </div>
              <div style="font-size:12px;color:#202937">主检医生：{{ msForm.dgnCheckMan ? msForm.dgnCheckMan : '--' }}</div>
            </div>
          </template>

          <template v-if="item.rid == '1'">
            <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll"></ms-headline>
            <div class="textarea block" style="margin-bottom:15px">
              <div>
                <span>
                  法律法规
                </span>
                <el-button class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-Edit-F" style="margin-top:-2px;margin-bottom:2px;" @click="opendialog">
                  选择
                </el-button>
                <el-form-item :key="1" label="" style="width:100%!important;" prop="insEvalBas">
                  <el-input class="ms-textarea" style="width:100%!important;" type="textarea" :rows="rows" v-model="msForm.insEvalBas"></el-input>
                </el-form-item>
              </div>
              <div>
                <span style="line-height:30px">
                  规范标准
                </span>
                <el-form-item :key="2" label="" style="width:100%!important;" prop="stndnam">
                  <el-input class="ms-textarea" style="width:100%!important; white-space: pre-line;" type="textarea" :rows="rows" v-model="msForm.stndnam"></el-input>
                </el-form-item>
              </div>
            </div>
          </template>

          <template v-if="item.rid == '7'">
            <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll" slotLayout="left">
              <el-button class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-AddLine-F" style="display: flex;align-items: center;margin-left:10px;background:transparent!important;" @click="addOrderRule">
                人员一览表排序
              </el-button>
              <el-button class="ms-button ms-button-text-icon-28" icon="iconfont icon_op-AddLine-F" style="display: flex;align-items: center;margin-left:10px;background:transparent!important;" @click="addReInspection">
                复检一览表配置
              </el-button>
            </ms-headline>
            <div style="padding: 15px 0 15px 20px;font-size:12px">
              <p>{{ msForm.empSort ? '人员一览表排序规则 【' + currentOrder + '】' : '人员一览表排序规则：暂无规则' }}</p>
              <p>{{ reInspectionRule }}</p>
            </div>
          </template>

          <template v-if="item.rid == '2'">
            <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll"></ms-headline>
            <div class="hazardous textarea  block" style="margin-bottom:15px">
              <div>
                <span>
                  总述
                </span>
                <el-button type="text" style="font-size:12px;color:#000;margin-left:8px" @click="recoverHazardous">
                  <i class="ms-subtitle-button-recovery" />
                  恢复
                </el-button>
                <el-form-item label="" style="width:100%!important;" prop="hazardDesc">
                  <el-input class="ms-textarea" style="width:100%!important;" type="textarea" :rows="5" v-model="msForm.hazardDesc" :validate-event="false"></el-input>
                </el-form-item>
              </div>
            </div>
          </template>

          <template v-if="item.rid == '3'">
            <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll"></ms-headline>
            <div class="hazardous textarea  block" style="margin-bottom:15px">
              <div>
                <span>
                  总述
                </span>
                <el-button type="text" style="font-size:12px;color:#000;margin-left:8px" @click="recoverCheckResult">
                  <i class="ms-subtitle-button-recovery" />
                  恢复
                </el-button>
                <el-form-item label="" style="width:100%!important;" prop="sumExamRes">
                  <el-input class="ms-textarea" style="width:100%!important;" type="textarea" :rows="5" v-model="msForm.sumExamRes" :validate-event="false"></el-input>
                </el-form-item>
              </div>
              <div v-if="msForm.peType === 3">
                <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="reportExpoHazardsList" border stripe>
                  <template slot="empty">
                    <empty-index :type="2"></empty-index>
                  </template>
                  <el-table-column v-for="(header, index) in occuHeaderList" :key="index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                    <template v-if="header.child">
                      <el-table-column v-for="(header1, index1) in header.child" :key="index1" :index="index1" :label="header1.label" :width="header1.width" :min-width="header1.minWidth" :header-align="header1.headerAlign" :align="header1.align" :resizable="header1.resizable" show-overflow-tooltip>
                        <template slot-scope="scope">
                          <template>{{ getpeoNum(header1.prop == 'bhkNum' ? 1 : 2, scope, header.label) }}</template>
                        </template>
                      </el-table-column>
                    </template>
                    <template slot-scope="scope">
                      <template>{{ scope.row[header.prop] }}</template>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
              <div v-if="msForm.peType === 4">
                <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="reportExpoHazardsList" border stripe>
                  <template slot="empty">
                    <empty-index :type="2"></empty-index>
                  </template>
                  <el-table-column v-for="(header, index) in radHeaderList" :key="tableKey5 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                    <template v-if="header.child">
                      <el-table-column v-for="(header1, index1) in header.child" :key="tableKey5 + index + index1" :index="index1" :label="header1.label" :width="header1.width" :min-width="header1.minWidth" :header-align="header1.headerAlign" :align="header1.align" :resizable="header1.resizable" show-overflow-tooltip>
                        <template slot-scope="scope">
                          <template>{{ getpeoNum(header1.prop == 'bhkNum' ? 1 : 2, scope, header.label) }}</template>
                        </template>
                      </el-table-column>
                    </template>
                    <template slot-scope="scope">
                      <template>{{ scope.row[header.prop] }}</template>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </template>
          <template v-if="item.rid == '4'">
            <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll"></ms-headline>
            <div class="block" style="margin-bottom:15px">
              <div v-for="(it, idx) in msForm.mhkadvList" :key="idx" class="summary-nox">
                <ms-subtitle :title="it.mhkadvTypeName" slotLayout="left">
                  <el-button type="text" style="font-size:12px;color:#000;margin-left:8px" @click="recoverSummary(idx)">
                    <i class="ms-subtitle-button-recovery" />
                    恢复
                  </el-button>
                </ms-subtitle>
                <div class="textarea" style="margin-top:5px">
                  <el-form-item label="" style="width:100%!important;" prop="mhkadvDesc">
                    <el-input class="ms-textarea" style="width:100%!important;" type="textarea" v-model="it.mhkadvDesc" :rows="5" :validate-event="false"></el-input>
                  </el-form-item>
                </div>
                <div v-if="it.summaryEmpList && it.summaryEmpList.length > 0" style="width:100%; overflow:auto ;">
                  <el-table class="ms-table disease-table" style="width: 100%;" row-key="rid" :data="it.summaryEmpList" border stripe max-height="600">
                    <template slot="empty">
                      <empty-index :type="2"></empty-index>
                    </template>
                    <el-table-column v-for="(header, index) in getCurrentHeader(it)" :key="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                      <template slot-scope="scope">
                        <template v-if="header.prop === 'idc'">
                          <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.idc)" placement="top-start" :disabled="false">
                            <span>{{ scope.row['idc'] ? tools.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row.idc)) : '--' }}</span>
                          </el-tooltip>
                        </template>
                        <template v-else-if="header.prop === 'ifRhk'">
                          {{ scope.row.ifRhk ? '是' : '否' }}
                        </template>
                        <template v-else>{{ scope.row[header.prop] || '--' }}</template>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </div>
            </div>
          </template>
          <template v-if="item.rid == '5'">
            <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll" slotLayout="left"></ms-headline>
            <div class="block" style="margin-bottom:15px">
              <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="msForm.summarySicknesList" border stripe>
                <template slot="empty">
                  <empty-index :type="2"></empty-index>
                </template>
                <el-table-column type="index" label="序号" width="60" header-align="center" align="center" :resizable="false"></el-table-column>
                <el-table-column prop="upSicknesName" label="疾病系统" width="150" min-width="100" header-align="center" align="center" :resizable="true" show-overflow-tooltip></el-table-column>
                <el-table-column prop="sicknesName" label="阳性指针" min-width="200" header-align="center" align="left" :resizable="true" show-overflow-tooltip></el-table-column>
                <el-table-column prop="maleNum" label="男" min-width="80" header-align="center" align="center" :resizable="true" show-overflow-tooltip></el-table-column>
                <el-table-column prop="maleRate" label="N%" min-width="80" header-align="center" align="center" :resizable="true" show-overflow-tooltip></el-table-column>
                <el-table-column prop="femaleNum" label="女" min-width="80" header-align="center" align="center" :resizable="true" show-overflow-tooltip></el-table-column>
                <el-table-column prop="femaleRate" label="N%" min-width="80" header-align="center" align="center" :resizable="true" show-overflow-tooltip></el-table-column>
                <el-table-column prop="totalNum" label="合计" min-width="80" header-align="center" align="center" :resizable="true" show-overflow-tooltip></el-table-column>
                <el-table-column prop="totalRate" label="N%" min-width="80" header-align="center" align="center" :resizable="true" show-overflow-tooltip></el-table-column>
                <el-table-column label="操作" width="180" min-width="180" header-align="center" align="center" :resizable="true">
                  <template slot-scope="scope">
                    <el-button class="ms-button ms-button-icon-20" :disabled="scope.$index == 0" @click="eventUp(scope.$index)">上移</el-button>
                    <el-button class="ms-button ms-button-icon-20" :disabled="scope.$index == msForm.summarySicknesList.length - 1 || msForm.summarySicknesList.length == 1" @click="eventDown(scope.$index)">下移</el-button>
                    <el-button class="ms-button ms-button-icon-20" @click="eventDelete(scope.$index)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </template>
          <template v-if="item.rid == '6'">
            <ms-headline :id="`anchor${item.rid}`" :title="item.label" class="ms-headline ms-headline-scroll" slotLayout="left">
              <el-button type="text" style="font-size:12px;color:#000;margin-left:8px" @click="recoverAdvice">
                <i class="ms-subtitle-button-recovery" />
                恢复
              </el-button>
            </ms-headline>
            <div class="block">
              <div class="textarea" style="margin-top:5px">
                <el-form-item label="" style="width:100%!important;" prop="handAdvice">
                  <el-input class="ms-textarea" style="width:100%!important;" type="textarea" v-model="msForm.handAdvice" :rows="5" :validate-event="false"></el-input>
                </el-form-item>
              </div>
            </div>
          </template>
        </div>
      </el-form>
    </div>
    <!-- 右侧步骤条 -->
    <div class="reportpreparation-index-right">
      <div class="reportpreparation-index-right-content">
        <div class="reportpreparation-index-right-content-line"></div>
        <div class="reportpreparation-index-right-content-item" v-for="(item, index) in activities" :key="index">
          <i class="circle" :class="{ 'circle-active': scrollIndex == index }"></i>
          <a :href="`#anchor${item.rid}`" @click.stop="tabScroll(item, index)">
            <span class="reportpreparation-index-right-content-item-title" :class="{ 'circle-title': scrollIndex === index }">
              {{ item.label }}
            </span>
          </a>
        </div>
      </div>
    </div>
    <el-dialog class="dialog" custom-class="ms-dialog" title="检查及评价依据" width="60%" :visible.sync="itemVisible" :close-on-click-modal="false" append-to-body>
      <el-container>
        <el-aside width="100%" style="border-right:1px solid #C6CFDE">
          <div>
            <el-table class="ms-table" style="width: 100%;" height="480" row-key="rid" :data="searchList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column label="选择" width="54" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.checked"></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column prop="codeName" label="名称" header-align="center" align="left" show-overflow-tooltip></el-table-column>
            </el-table>
          </div>
        </el-aside>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="bhkItmCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
      </span>
    </el-dialog>
    <!-- 人员一览表配置  -->
    <AddRule ref="addRule" @getData="getRule"></AddRule>
    <!-- 复检人员配置 -->
    <AddReInspectionSetting ref="addReInspectionSetting" @getData="getReInspectionSetting"></AddReInspectionSetting>
  </div>
</template>

<script>
import AddRule from './components/orderRule.vue'
import AddReInspectionSetting from './components/reInspectionSetting.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'SummaryReportCompileCpmponentsReportpreparation',
  components: { AddRule, AddReInspectionSetting },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      tools: Tools,
      msForm: {
        peType: '',
        stndnam: '',
        reportCode: '',
        peDateStart: '',
        peDateEnd: '',
        accUnitName: '',
        entUnitName: '',
        insEvalBas: '',
        handAdvice: '',
        hazardDesc: '',
        sumExamRes: '',
        mhkadvList: [],
        summarySicknesList: [],
        empSort: '',
        fcType: 2
      },
      reportId: '',
      rid: null,
      reportlist: [],
      dgnstndList: [], //职业病诊断标准
      occuHeaderList: [],
      radHeaderList: [],
      publicHeaderList: [
        { prop: 'workStateName', label: '在岗状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'badrsnName', label: '危害因素', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'bhkNum', label: '接触人次', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      reportExpoHazardsList: [], //危害因素接触情况
      rules: {
        reportCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入报告编号')
            },
            trigger: ['change', 'blur']
          }
        ],
        entUnitName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入委托单位')
            },
            trigger: ['change', 'blur']
          }
        ],
        insEvalBas: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入检查及评价依据')
            },
            trigger: ['change', 'blur']
          }
        ],
        accUnitName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入受检单位')
            },
            trigger: ['change', 'blur']
          }
        ],
        stndnam: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入规范标准')
            },
            trigger: ['change', 'blur']
          }
        ],
        sumExamRes: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入规范标准')
            },
            trigger: ['change', 'blur']
          }
        ],
        hazardDesc: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入规范标准')
            },
            trigger: ['change', 'blur']
          }
        ],
        handAdvice: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '建议不能为空')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      itemVisible: false,
      itemNameSearch: '',
      searchList: [],
      rows: 5,
      occupationHeaderList: ['疑似职业病', '职业禁忌证', '复查', '其他疾病或异常', '未见异常'],
      radiationHeaderList: ['可从事', '可以离岗', '复查', '暂时脱离', '限制条件下从事', '不宜从事'],
      evaluationbasiskey: CodeEnum.CODE_EVALUATION_BASIS.key,
      wrkstaList: [],
      //
      activities: [
        {
          label: '基本信息',
          rid: '0'
        },
        {
          label: '职业健康监护依据',
          rid: '1'
        },
        {
          label: '一览表配置 ',
          rid: '7'
        },
        {
          label: '职业危害因素',
          rid: '2'
        },
        {
          label: '职业健康检查结果',
          rid: '3'
        },
        {
          label: '结果分析及处理意见',
          rid: '4'
        },
        {
          label: '普通临床科室建议',
          rid: '5'
        },
        {
          label: '建议',
          rid: '6'
        }
      ],
      scrollIndex: 0,
      summaryEmpHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ifRhk', label: '是否复检', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rhkNum', label: '复检次数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'idc', label: '证件号码', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '人员姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'orgName', label: '部门', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workTypeName', label: '工种', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'workNum', label: '工号', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'badrsnName', label: '危害因素类别', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'expoHazards', label: '接触危害因素', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }
        // { prop: 'aimpathermaName', label: '疑似职业病名称', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
        // { prop: 'contraindicationName', label: '职业禁忌证名称', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
        // { prop: 'sicknesName', label: '其他疾病编码', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      ruleList: [
        {
          name: '体检编号',
          value: 'bhkCode'
        },
        {
          name: '身份证号',
          value: 'idc'
        },
        {
          name: '在岗状态',
          value: 'wrkstaNum'
        },
        {
          name: '主检结论',
          value: 'mhkadvNum'
        },
        {
          name: '部门',
          value: 'orgName'
        },
        {
          name: '工种',
          value: 'workTypeName'
        },
        {
          name: '工号',
          value: 'workNum'
        }
      ]
    }
  },
  watch: {
    msForm: {
      handler(newV) {
        this.$nextTick(() => {
          this.$msSystem.formErrorDiv(this, document.querySelector(`.reportpreparation-index-left`))
        })
      },
      deep: true
    },
    'msForm.peType': {
      handler(newV) {
        this.$emit('peType', newV)
      }
    }
  },
  mounted() {
    if (this.$parent.rid) this.setDataList(this.$parent.rid)
    // 监听滚动事件
    this.$nextTick(() => {
      this.$refs.scrollWrap.addEventListener('scroll', this.onScroll, true)
    })
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    getpeoNum() {
      return (type, scope, label) => {
        const arr = scope.row.mhkTypeList.filter(obj => {
          return obj.mhkTypeName == label
        })
        if (type == 1) {
          return arr[0]?.bhkNum
        }
        if (type == 2) {
          return arr[0]?.bhkRate
        }
      }
    },
    currentOrder() {
      let result = this.msForm.empSort
      if (result) {
        result = this.replaceIdentifiersWithNames(result, this.ruleList)
      }
      return result
    },
    reInspectionRule() {
      const val = this.msForm.fcType || 2
      const list = [
        {
          name: '全部复查记录',
          value: 1,
          content: '初次判断为复检的人员和历次复检体检记录'
        },
        {
          name: '仍需复查人员',
          value: 2,
          content: '最后一次主检结论仍需复检的人员'
        },
        {
          name: '初检复查人员',
          value: 3,
          content: '初检判断为复检的初检记录'
        }
      ]
      const result = list.find(obj => {
        return obj.value == val
      })
      return `复检一览表内容配置：${result.name}(${result.content})`
    }
  },
  methods: {
    eventDelete(idx) {
      this.msForm.summarySicknesList.splice(idx, 1)
    },
    replaceIdentifiersWithNames(str, mappingArray) {
      // 将字符串分割成数组
      const identifiers = str.split(',')

      // 遍历标识符数组并替换为对应的 `name` 属性值
      const replacedNames = identifiers.map(identifier => {
        const mapping = mappingArray.find(item => item.value === identifier.trim())
        return mapping ? mapping.name : identifier
      })

      // 将数组重新组合成字符串
      return replacedNames.join(',')
    },

    getRule(val) {
      this.msForm.empSort = val
      if (this.msForm.empSort == '') return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/updateSummaryFcEmpList-1', { rid: this.$parent.rid, empSort: this.msForm.empSort }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type == '00') {
          this.msForm.mhkadvList = data.mhkadvList
        }
      })
    },
    ClearOrderRule() {
      this.msForm.empSort = ''
    },
    addOrderRule() {
      let tableData = []
      if (this.msForm.empSort) {
        const data = this.msForm.empSort.split(',')
        tableData = data.map(item => {
          return {
            value: item
          }
        })
      }
      this.$refs.addRule.setShow(tableData)
    },
    getReInspectionSetting(val) {
      this.msForm.fcType = val
      if (this.msForm.fcType == '') return
      this.changeReInspection()
    },
    changeReInspection() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/updateSummaryFcEmpList-1', { rid: this.$parent.rid, fcType: this.msForm.fcType }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type == '00') {
          this.msForm.mhkadvList = data.mhkadvList
        }
      })
    },

    addReInspection() {
      this.$refs.addReInspectionSetting.setShow(this.msForm.fcType)
    },

    eventUp(index) {
      const currRow = this.msForm.summarySicknesList.splice(index, 1)[0]
      this.msForm.summarySicknesList.splice(index - 1, 0, currRow)
    },
    eventDown(index) {
      const currRow = this.msForm.summarySicknesList.splice(index, 1)[0]
      this.msForm.summarySicknesList.splice(index + 1, 0, currRow)
    },
    //恢复危害因素总述
    recoverHazardous() {
      this.msForm.hazardDesc = this.msForm.defHazardDesc
    },
    //恢复结果总述
    recoverCheckResult() {
      this.msForm.sumExamRes = this.msForm.defSumExamRes
    },

    recoverSummary(idx) {
      this.msForm.mhkadvList[idx].mhkadvDesc = this.msForm.mhkadvList[idx].defaultMess
    },

    recoverAdvice() {
      this.msForm.handAdvice = this.msForm.defHandAdvice
    },
    getCurrentHeader(it) {
      let arr = []
      switch (it.mhkadvType) {
        case 1:
          arr = [...this.summaryEmpHeaderList]
          break
        case 2:
          arr = [...this.summaryEmpHeaderList, { prop: 'bhkitmcombiName', label: '复查项目名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }, { prop: 'rhkDate', label: '复查日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }]
          break
        case 3:
          arr = [...this.summaryEmpHeaderList, { prop: 'contraindicationName', label: '职业禁忌证名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }]

          break
        case 4:
          arr = [...this.summaryEmpHeaderList, { prop: 'aimpathermaName', label: '疑似职业病名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }]
          break
        case 5:
          arr = [...this.summaryEmpHeaderList, { prop: 'sicknesName', label: '其他疾病名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }]
          break
      }

      if (arr.length > 0) {
        arr[arr.length - 1].width = ''
      }
      return arr
    },
    // 滚动监听器
    onScroll() {
      // 获取所有锚点元素
      const navContents = document.querySelectorAll('.ms-headline-scroll')
      // 所有锚点元素的 offsetTop
      const offsetTopArr = []
      navContents.forEach(item => {
        offsetTopArr.push(item.offsetTop - 134)
      })
      // 获取当前文档流的 scrollTop
      const scrollTop = this.$refs.scrollWrap.scrollTop || document.body.scrollTop
      // 定义当前点亮的导航下标
      let navIndex = 0
      for (let n = 0; n < offsetTopArr.length; n++) {
        if (scrollTop >= offsetTopArr[n]) {
          navIndex = n
        }
      }
      this.scrollIndex = navIndex
    },
    // 锚点 平滑滚动
    tabScroll(item, index) {
      this.scrollIndex = index
    },
    //数据回显
    setDataList(rid) {
      this.$refs.msForm.clearValidate()
      this.rid = rid
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getSummaryDetail-1', { rid: rid, ifInit: this.$parent.ifInit }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type == '00') {
          const report = data.summary
          report.expoHazardsList.forEach(obj => {
            this.wrkstaList.push(obj.workStateName)
          })
          this.wrkstaList = [...new Set(this.wrkstaList)]
          this.reportExpoHazardsList = report.expoHazardsList
          this.msForm = { ...this.msForm, ...report }
          this.msForm.peDateStart = this.msForm.peDateStart?.slice(0, 11)
          this.msForm.peDateEnd = this.msForm.peDateEnd?.slice(0, 11)
          this.dgnstndList = report.dgnstndList || []
          if (this.dgnstndList.length > this.rows) {
            this.rows = this.dgnstndList.length
          }
          if (!this.msForm.stndnam) {
            this.msForm.stndnam = this.stndnamOne()
          }
          this.setHeaderList2()
          this.evaluationbasiskey = this.msForm.peType === 3 ? CodeEnum.CODE_EVALUATION_BASIS.key : CodeEnum.CODE_EVALUATION_BASIS_FANGSHE.key
          if (!this.msForm.insEvalBas) {
            this.$msApiCache.simpleCodeCacheValue(this, this.evaluationbasiskey, success => {
              let insEvalBas = ''
              success.forEach(obj => {
                insEvalBas += obj.codeName + '\n'
                this.$set(this.msForm, 'insEvalBas', insEvalBas.trim())
              })
            })
          }
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
      })
    },

    setHeaderList2() {
      const arr = []
      if (this.msForm.peType === 3) {
        this.occupationHeaderList.forEach(obj => {
          arr.push({
            label: obj,
            width: '300',
            minWidth: '300',
            headerAlign: 'center',
            align: 'center',
            resizable: true,
            child: [
              { prop: 'bhkNum', label: '人次', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'bhkRate', label: '占比（%）', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
          })
        })
        this.occuHeaderList = [...this.publicHeaderList, ...arr]
      }
      if (this.msForm.peType === 4) {
        const wrksta1 = ['复查', '可从事', '限制条件下从事', '不宜从事']
        const wrksta2 = ['可从事', '暂时脱离', '限制条件下从事', '不宜从事']
        const wrksta3 = ['可以离岗', '复查', '转医疗机构']
        const wrksta4 = ['可从事', '暂时脱离', '限制条件下从事', '不宜从事']
        const wrksta5 = ['可从事', '暂时脱离', '限制条件下从事', '不宜从事']
        let list = []
        this.wrkstaList.forEach(obj => {
          switch (obj) {
            case '上岗前':
              list = list.concat(wrksta1)
              break
            case '在岗期间':
              list = list.concat(wrksta2)
              break
            case '离岗时':
              list = list.concat(wrksta3)
              break
            case '应急照射':
              list = list.concat(wrksta4)
              break
            case '事故照射':
              list = list.concat(wrksta5)
              break
          }
        })
        this.radiationHeaderList = [...new Set(list)]
        this.radiationHeaderList.forEach(obj => {
          arr.push({
            label: obj,
            width: '300',
            minWidth: '300',
            headerAlign: 'center',
            align: 'center',
            resizable: true,
            child: [
              { prop: 'bhkNum', label: '人次', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
              { prop: 'bhkRate', label: '占比（%）', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
            ]
          })
        })
        this.radHeaderList = [...this.publicHeaderList, ...arr]
      }
    },

    // 职业病诊断标准
    stndnamOne() {
      let dgnstndstr = ''
      this.dgnstndList.length > 0 &&
        this.dgnstndList.forEach(obj => {
          if (obj) dgnstndstr += '《' + obj.stndnam + '》' + '(' + obj.stndcod + ')\n'
        })
      return dgnstndstr && dgnstndstr.trim()
    },

    //提交
    submit(ifCommit, isNext) {
      if (ifCommit) {
        this.$refs.msForm.validate(val => {
          if (val) {
            this.saveReportAnalysis(ifCommit, isNext)
          }
        })
      } else {
        if (isNext == 'isnext') {
          this.$refs.msForm.validate(val => {
            if (val) {
              this.saveReportAnalysis(ifCommit, isNext)
            }
          })
        } else {
          this.saveReportAnalysis(ifCommit, isNext)
        }
      }
    },
    // 发送请求
    saveReportAnalysis(ifCommit, isNext) {
      const argument = {
        ifSubmit: ifCommit,
        rid: this.rid,
        ifInit: this.$parent.ifInit,
        ...this.msForm
        // reportExpoHazardsList: this.reportExpoHazardsList,
        // reportHazardsIndList: this.reportlist
      }
      this.$store.commit('ROUTER_LOADING', true)

      this.$msSystem.postJson(this.api + '/npe/saveSummaryDetail-1', argument, true, true, async data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type == '00') {
          // 点击提交关闭弹窗
          if (ifCommit) {
            this.$msSystem.message(data.mess, 'success')
            // this.$router.push({
            //   name: 'SummaryReport'
            // })

            this.$router.replace({ name: 'SummaryReport', params: { fresh: true } })
            return
          }
          //点击下一步不提示
          if (isNext !== 'isnext') this.$msSystem.message(data.mess, 'success')
          // 点击下一步跳转到下一个页面
          if (isNext == 'isnext') this.$emit('addActive')
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
      })
    },
    nextStep() {
      return new Promise(resolve => {
        this.$refs.msForm.validate(val => {
          if (val) {
            return resolve(true)
          }
        })
      })
    },

    // 检查及评价依据
    opendialog() {
      this.itemVisible = true
      this.$msApiCache.simpleCodeCacheValue(this, this.evaluationbasiskey, success => {
        success.forEach(obj => {
          // obj.codeName = obj.codeName.replace(obj.codeName.substring(obj.codeName.indexOf('\n') + 1), '')
          obj.codeName = obj.codeName + '\n'
          const str = this.msForm.insEvalBas + '\n'
          if (str.indexOf(obj.codeName) !== -1) obj.checked = true
        })
        this.searchList = success
      })
    },
    // 取消
    bhkItmCancel() {
      this.itemVisible = false
    },
    // 确认
    bhkItmConfirm() {
      this.itemVisible = false
      let insEvalBas = ''
      let count = 0
      this.searchList.forEach(obj => {
        if (obj.checked) {
          count++
          insEvalBas += obj.codeName
          this.$set(this.msForm, 'insEvalBas', insEvalBas.trim())
        }
      })
      if (count == 0) this.$set(this.msForm, 'insEvalBas', '')
      // if (count > this.rows) {
      //   this.rows = count
      // }
    }
  },
  destroy() {
    // 移除监听器
    this.$refs.scrollWrap.removeEventListener('scroll', this.onScroll)
  }
}
</script>

<style lang="less" scoped>
.reportpreparation-index {
  box-sizing: border-box;
  display: flex;
  width: 100%;
  height: 100%;
  padding: 12px;
  background-color: #f2f7f9;
  &-left {
    flex: 1;
    height: 100%;
    overflow-y: scroll;
    overflow-x: hidden;
    .block {
      background: #fff;
      padding: 10px;
    }
    .textarea /deep/.el-form-item__content {
      width: 100% !important;
    }
    .ms-button-text-icon-28 {
      background: white !important;
      border: none !important;
      box-shadow: none !important;
    }
    /deep/.el-form-item__content {
      width: calc(100% - 60px) !important;
    }
  }
  &-right {
    box-sizing: border-box;
    width: 200px;
    height: 100%;
    padding: 30px 16px;
    background: #fff;
    &-content {
      position: relative;
      &-line {
        position: absolute;
        left: 6px;
        z-index: 0;
        width: 1px;
        height: 100%;
        border: 1px solid #dfdfdf;
      }
    }
    &-content-item {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      margin-bottom: 50px;
      .circle {
        display: inline-block;
        width: 14px;
        height: 14px;
        margin-right: 20px;
        background: #fff;
        border: 3px solid #2a50d7;
        border-radius: 50%;
        opacity: 0;
      }
      .circle-active {
        opacity: 1;
      }
      &-title {
        font-size: 16px;
        font-weight: 400;
        line-height: 16px;
        color: #191919;
        cursor: pointer;
      }
      .circle-title {
        font-family: 'PingFang SC', 'PingFang SC-Medium';
        font-size: 16px;
        font-weight: 500;
        line-height: 16px;
        color: #2a50d7;
      }
    }
  }
}

.disease-table {
  /deep/ .el-table__body {
    overflow: hidden !important;
  }
}

.ms-subtitle-button-recovery {
  width: 14px;
  height: 10px;
  content: url('../../../../../assets/images/inspection/recovery.svg');
}
.summary-nox {
  /deep/.disease-table {
    // border: 1px solid #c6cfde !important;
    .el-table__body tr td:last-child .cell {
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }
  }
}
</style>

<style lang="less"></style>
