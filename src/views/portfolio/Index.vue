<!-- 项目组合维护 -->
<template>
  <div class="retrieve-form-index">
    <!-- 提交按钮 @djxmwh="openDjxmDialog"-->
    <div class="control-bar-index">
      <action-index :layoutActionList="layoutActionList" @xz="newO" @xg="edit" @bc="save" @chex="chex" @eventExit="eventModelOut" @fz="fz"></action-index>
    </div>
    <div style="flex:1;height: 0">
      <el-container class="dept-exam-layout">
        <!-- 左侧信息 -->
        <el-aside width="auto">
          <config-search-index ref="configSearchIndex" @eventSelectChange="selectChange" :show-switch="true"></config-search-index>
        </el-aside>
        <el-main style=" display: flex;flex-direction: column;height:100%;">
          <div class="portfolio-rmk-line" v-if="isShowTip">
            <div class="portfolio-rmk-line-icon1"></div>
            <div style="color:#e75d55">体检项目科室已发生变化，为避免体检数据出错，请重新维护体检项目</div>
          </div>
          <div style="padding: 10px 10px 0 0" class="top">
            <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
              <div>
                <el-form-item label-width="58px" label="ID">
                  <el-input class="ms-input" v-model="msForm.rid" placeholder="自动生成" clearable :disabled="true"></el-input>
                </el-form-item>
                <el-form-item label-width="65px" label="名称" prop="businessName">
                  <el-input ref="bhkitmcombiNameInput" class="ms-input" v-model="msForm.businessName" clearable :disabled="!ifEdit || (msForm.ifStd && !users.ifSuperAdmin)" @input="setPyxName" maxlength="49"></el-input>
                </el-form-item>
                <el-form-item label-width="65px" label="拼音简称" prop="pyxName">
                  <el-input class="ms-input" v-model="msForm.pyxName" clearable :disabled="!ifEdit || (msForm.ifStd && !users.ifSuperAdmin)"></el-input>
                </el-form-item>
                <el-form-item label-width="65px" label="编码" prop="bhkitmcombiCode">
                  <el-input class="ms-input" v-model="msForm.bhkitmcombiCode" clearable :disabled="true"></el-input>
                </el-form-item>
                <el-form-item label-width="65px" label="标记" prop="itmFlag" v-if="this.deptId !== undefined && msForm.upBhkitmcombiCode !== ''">
                  <el-checkbox-group v-model="msForm.itmFlag" :disabled="!ifEdit">
                    <el-checkbox class="ms-checkbox" :disabled="msForm.itmFlag.includes(2)" :label="1">憋尿</el-checkbox>
                    <el-checkbox class="ms-checkbox" :disabled="msForm.itmFlag.includes(1)" :label="2">空腹</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </div>
              <div>
                <el-form-item label-width="58px" label="上级" prop="upBhkitmcombiCode">
                  <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.upBhkitmcombiCode" placeholder="请选择" :clearable="!this.msForm.rid" :disabled="canEdit() || (msForm.ifStd && !users.ifSuperAdmin)">
                    <el-option v-for="item in topParent" :key="item.rid" :label="item.bhkitmcombiName" :value="item.bhkitmcombiCode"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label-width="65px" label="性别" prop="sex">
                  <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.sex" placeholder="请选择" clearable :disabled="!ifEdit || (msForm.ifStd && !users.ifSuperAdmin)">
                    <el-option v-for="item in itemList" :key="item.no" :label="item.name" :value="item.no"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label-width="65px" label="序号" prop="num">
                  <el-input class="ms-input" v-model.trim="msForm.num" @input="$msValidate.nonnegativeInteger($data['msForm'], 'num')" clearable :disabled="!ifEdit" maxlength="9"></el-input>
                </el-form-item>
                <el-form-item label-width="65px" label="报告名称" prop="bhkitmcombiName">
                  <el-input ref="businessNameInput" class="ms-input" v-model="msForm.bhkitmcombiName" clearable :disabled="!ifEdit" maxlength="49"></el-input>
                </el-form-item>
                <el-form-item label-width="65px" label="关联问卷" v-if="this.deptId !== undefined && msForm.upBhkitmcombiCode !== ''">
                  <el-select class="ms-select" style="width: 100% !important" popper-class="ms-select-popper" v-model="msForm.fkByQueId.rid" placeholder="请选择" :disabled="!ifEdit" clearable>
                    <el-option :label="item.questionnaireName" :value="item.rid" v-for="(item, index) in questionnaireList" :key="index"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label-width="80px" label="体检科室：" v-if="this.deptId !== undefined && msForm.upBhkitmcombiCode !== ''">
                  <span style="font-size: 12px">{{ deptName }}</span>
                </el-form-item>
              </div>
              <div>
                <el-form-item label-width="58px" label="描述" prop="bhkitmcombiDesc" style="width: 100%">
                  <el-input class="ms-textarea" type="textarea" v-model="msForm.bhkitmcombiDesc" clearable :disabled="!ifEdit" maxlength="499" :autosize="{ minRows: 2 }"></el-input>
                </el-form-item>
              </div>
              <div>
                <el-form-item label-width="58px" label="备注" prop="rmk" style="width: 100%">
                  <el-input class="ms-textarea" :row="2" type="textarea" v-model="msForm.rmk" placeholder="请输入内容" :disabled="!ifEdit" maxlength="499" :autosize="{ minRows: 2 }"></el-input>
                </el-form-item>
              </div>
              <div>
                <el-form-item label-width="58px" label="状态" prop="ifEnable" style="width: 100%">
                  <el-radio-group class="ms-radio-group" v-model="msForm.ifEnable" :disabled="!ifEdit">
                    <el-radio class="ms-radio" :label="true">启用</el-radio>
                    <el-radio class="ms-radio" :label="false">停用</el-radio>
                  </el-radio-group>
                </el-form-item>
              </div>
            </el-form>
          </div>
          <div style="flex:1;height: 0" v-show="msForm.upBhkitmcombiCode">
            <el-row style="height:100%;border-top: 1px solid #d3dce6">
              <el-col :span="8">
                <ms-subtitle title="体检项目">
                  <div class="ms-subtitle-button" @click="itemVisible = true" v-if="ifEdit">
                    <el-button type="text">
                      <i class="ms-subtitle-button-edit" />
                      编辑
                    </el-button>
                  </div>
                </ms-subtitle>
                <div class="item-row">
                  <!-- <el-table class="ms-table" style="width: 100%" height="100%" row-key="rid" :data="bhkitmList" border stripe>
                    <template slot="empty">
                      <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
                    </template>
                    <el-table-column prop="deptName" label="体检科室" width="120px" header-align="center" align="left"></el-table-column>
                    <el-table-column prop="name" label="体检项目" header-align="center" align="left" show-overflow-tooltip>
                      <template slot-scope="scope">
                        <span :style="{ color: scope.row.ifEnable ? '' : '#E76969' }">
                          {{ scope.row.name }}
                          <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i>
                        </span>
                      </template>
                    </el-table-column>
                  </el-table> -->
                  <el-table class="ms-table" height="100%" style="width: 100%;" row-key="rid" :data="bhkitmList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
                    <template slot="empty">
                      <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
                    </template>
                    <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
                      <template slot-scope="scope">
                        <template v-if="header.prop === 'name'">
                          <span :style="{ color: scope.row.ifEnable ? '' : '#E76969' }">
                            {{ scope.row.name }}
                            <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i>
                          </span>
                        </template>
                        <template v-else>{{ scope.row[header.prop] }}</template>
                      </template>
                    </el-table-column>
                  </el-table>
                  <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
                </div>
              </el-col>
              <el-col :span="8" style=" border-right: 1px solid #d3dce6;border-left: 1px solid #d3dce6">
                <ms-subtitle title="收费项目">
                  <div class="ms-subtitle-button" @click="eventOpenCharge" v-if="ifEdit">
                    <el-button type="text">
                      <i class="ms-subtitle-button-edit" />
                      编辑
                    </el-button>
                  </div>
                </ms-subtitle>
                <div class="item-row charge-table">
                  <!-- <el-table class="ms-table" style="width: 100%" row-key="rid" :data="finalChgItemList" border stripe>
                    <template slot="empty">
                      <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
                    </template>
                    <el-table-column prop="chgitmName" label="收费项目名称" min-width="40%" header-align="center" align="left" show-overflow-tooltip>
                      <template slot-scope="scope">
                        <span :style="{ color: scope.row.ifEnable ? '' : '#E76969' }">
                          {{ scope.row.chgitmName }}
                          <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i>
                        </span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="requestIp" label="金额" min-width="20%" header-align="center" align="center">
                      <template slot-scope="scope">
                        {{ Number(scope.row.amouMoney) || '--' }}
                      </template>
                    </el-table-column>
                  </el-table> -->
                  <div style="flex:1;height:0">
                    <el-table class="ms-table" height="100%" style="width: 100%;" row-key="rid" :data="finalChgItemList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRefOne], tableHeaderListOne, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRefOne] && $refs[tableSortRefOne].eventShowTh(event)">
                      <template slot="empty">
                        <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
                      </template>
                      <el-table-column v-for="(header, index) in tableHeaderListOne" :key="tableKeyOne + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
                        <template slot-scope="scope">
                          <template v-if="header.prop === 'chgitmName'">
                            <span :style="{ color: scope.row.ifEnable ? '' : '#E76969' }">
                              {{ scope.row.chgitmName }}
                              <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i>
                            </span>
                          </template>
                          <template v-else-if="header.prop === 'amouMoney'">
                            {{ Number(scope.row.amouMoney) || '--' }}
                          </template>
                          <template v-else>
                            {{ scope.row[header.prop] }}
                          </template>
                        </template>
                      </el-table-column>
                    </el-table>
                    <ms-table-sort :ref="tableSortRefOne" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRefOne], tableHeaderListOne, () => (tableKeyOne = $msSystem.uuid()))"></ms-table-sort>
                  </div>
                  <div class="charge-b">
                    合计金额：
                    <span style="color:#de4b4b">¥ {{ chargeTotal }}</span>
                  </div>
                </div>
              </el-col>
              <el-col :span="8">
                <!-- && (!msForm.ifStd || (msForm.ifStd && users.ifSuperAdmin)) -->
                <ms-subtitle title="复检项目组合">
                  <div class="ms-subtitle-button" @click="recheckProjectVisible = true" v-if="ifEdit">
                    <el-button type="text">
                      <i class="ms-subtitle-button-edit" />
                      编辑
                    </el-button>
                  </div>
                </ms-subtitle>
                <div class="item-row">
                  <el-table class="ms-table" height="100%" style="width: 100%" row-key="rid" :data="finalBhkitmcombiList" border stripe>
                    <template slot="empty">
                      <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
                    </template>
                    <el-table-column prop="bhkitmcombiName" label="项目组合" header-align="center" align="left" show-overflow-tooltip>
                      <template slot-scope="scope">
                        <span :style="{ color: scope.row.ifEnable ? '' : '#E76969' }">
                          {{ scope.row.bhkitmcombiName }}
                          <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i>
                        </span>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-main>
      </el-container>
    </div>
    <!-- 体检项目弹框 -->
    <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" title="选择体检项目" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="bhkItmOpened" top="5vh" v-el-drag>
      <div class="container">
        <div class="aside">
          <ms-headline title="待选项目"></ms-headline>
          <div style="margin: 8px 8px 8px 12px">
            <el-input class="ms-input ms-input-append-button" style="width: 100% !important" v-model="itemNameSearch" clearable>
              <el-button slot="append" icon="el-icon-search"></el-button>
            </el-input>
          </div>
          <el-divider></el-divider>
          <div style="flex:1;height:0;padding-left:18px">
            <ms-scrollbar-y style=" width: 100%;height: 100%" ref="treeScrollbarRef">
              <el-tree class="ms-tree" ref="bhkItmTree" :data="deptList" show-checkbox node-key="rid" highlight-current :props="itemDefaultProps" :check-on-click-node="true" :accordion="true" :filter-node-method="bhkitmFilterNode" @check-change="bhkItmTreeChange">
                <span class="custom-tree-node" slot-scope="{ node, data }">
                  <span :style="{ color: data.ifEnable ? '#000000' : '#E76969' }">
                    {{ data.name }}
                    <i class="iconfont icon_td-disable-F" v-if="!data.ifEnable"></i>
                  </span>
                </span>
              </el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="main">
          <ms-headline :title="'已选项目（' + undeterminedBhkitmList.length + '个）'"></ms-headline>
          <div style="flex:1;height:0;background:rgba(242,247,249)">
            <el-table class="ms-table" v-if="itemVisible" style="width: 100%" height="100%" row-key="rid" :data="undeterminedBhkitmList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
              </template>
              <el-table-column prop="deptName" label="体检科室" min-width="25" header-align="center" align="left">
                <template slot-scope="scope">
                  {{ scope.row.deptName }}
                </template>
              </el-table-column>
              <el-table-column prop="name" label="项目名称" min-width="60" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <span :style="{ color: scope.row.ifEnable ? '' : '#E76969' }">
                    {{ scope.row.name }}
                    <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i>
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="11" align="center">
                <template slot-scope="scope">
                  <el-button @click.native.prevent="deleteBhkItmRow(scope.$index, undeterminedBhkitmList)" type="text" size="small">
                    <div style="padding-left: 5px"><i class="el-icon-delete" style="color: #000"></i></div>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="bhkItmCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
      </span>
    </el-dialog>

    <!-- 复检项目组合 -->
    <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" title="选择复检项目组合" width="960px" :visible.sync="recheckProjectVisible" :close-on-click-modal="false" @opened="bhkitmcombiOpened" top="5vh" v-el-drag>
      <div class="container">
        <div class="aside">
          <ms-headline title="待选项目"></ms-headline>
          <div style="margin: 8px 8px 8px 12px">
            <el-input class="ms-input ms-input-append-button" style="width: 100% !important" v-model="projectNameSearch" clearable>
              <el-button slot="append" icon="el-icon-search"></el-button>
            </el-input>
          </div>
          <el-divider></el-divider>
          <div style="flex:1;height:0;padding-left: 18px">
            <ms-scrollbar-y style=" width: 100%;height: 100%" ref="treeScrollbarRef">
              <el-tree class="ms-tree" :data="bhkitmcombiList" show-checkbox node-key="rid" ref="projectTree" highlight-current :props="proojectDefaultProps" accordion :check-on-click-node="true" :filter-node-method="bhkitmcombiFilterNode" @check-change="bhkitmcombiTreeChange">
                <span class="custom-tree-node" slot-scope="{ node, data }">
                  <span :style="{ color: data.ifEnable ? '#000000' : '#E76969' }">
                    {{ data.name }}
                    <i class="iconfont icon_td-disable-F" v-if="!data.ifEnable"></i>
                  </span>
                </span>
              </el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="main">
          <ms-headline :title="'已选项目（' + undeterminedBhkitmcombiList.length + '个）'"></ms-headline>
          <div style="flex:1;height:0;background:rgba(242,247,249)">
            <el-table class="ms-table" height="100%" v-if="recheckProjectVisible" style="width: 100%" row-key="rid" :data="undeterminedBhkitmcombiList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
              </template>
              <el-table-column prop="bhkitmcombiName" label="项目组合" min-width="89" header-align="center" align="left" show-overflow-tooltip>
                <template slot-scope="scope">
                  <span :style="{ color: scope.row.ifEnable ? '' : '#E76969' }">
                    {{ scope.row.name }}
                    <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i>
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="11" align="center">
                <template slot-scope="scope">
                  <el-button @click.native.prevent="deleteBhkitmcombiRow(scope.$index, undeterminedBhkitmcombiList)" type="text" size="small">
                    <div style="padding-left: 5px"><i class="el-icon-delete" style="color: #000"></i></div>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="bhkitmcombiCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkitmcombiConfirm">确认</el-button>
      </span>
    </el-dialog>

    <!-- 收费项目 -->
    <ChargeDialog ref="chargeDialogRef" :chgItemList="chgItemList" @setFinalChgItemList="setFinalChgItemList" />
    <EquivalentProject ref="equivalentProject" />
  </div>
</template>

<script>
import ActionIndex from '@/components/layout/action/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import ChargeDialog from './components/Charge.vue'
import EquivalentProject from './components/equivalentproject.vue'
import BigNumber from 'bignumber.js'
export default {
  name: 'RetrieveFormIndex',
  components: {
    ActionIndex,
    ChargeDialog,
    EquivalentProject
  },
  data() {
    return {
      deptId: null,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      tableHeaderList: [
        { prop: 'deptName', label: '体检科室', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'name', label: '体检项目', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true }
      ],
      tableSortRefOne: 'tableSort_' + this.$msSystem.uuid(),
      tableKeyOne: this.$msSystem.uuid(),
      tableHeaderListOne: [
        { prop: 'chgitmName', label: '收费项目名称', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'amouMoney', label: '金额', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true }
      ],

      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '949cae9a4cfdab02',
      layoutActionList: [{ name: 'xz' }, { name: 'xg' }, { name: 'chex', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false }, { name: 'bc' }, { name: 'fz' }],
      // 顶级项目组合
      topParent: [],
      // 表单数据
      msForm: {
        itmFlag: [],
        name: '',
        rid: '',
        pyxName: '',
        bhkitmcombiName: '',
        businessName: '',
        bhkitmcombiCode: '',
        upBhkitmcombiCode: '',
        sex: '',
        num: '',
        bhkitmcombiDesc: '',
        rmk: '',
        fkByDeptId: { rid: '' },
        fkByQueId: { rid: '' }, // 关联问卷
        ifEnable: true
        // 标记
        // itmFlag: [1, 2]
      },
      finalChgItemList: [],
      msFormOld: {
        name: '',
        rid: '',
        pyxName: '',
        bhkitmcombiName: '',
        bhkitmcombiCode: '',
        upBhkitmcombiCode: '',
        sex: '',
        num: '',
        bhkitmcombiDesc: '',
        rmk: '',
        fkByDeptId: { rid: '' },
        fkByQueId: { rid: '' },
        ifEnable: true
      },
      chexId: '',
      // 非空校验
      rules: {
        businessName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '名称不能为空')
            },
            trigger: ['change', 'blur']
          }
        ],
        bhkitmcombiName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '报告名称不能为空')
            },
            trigger: ['change', 'blur']
          }
        ],
        /*bhkitmcombiCode: [{ required: true, validator: (rule, value, callback) => {
                  return this.$msValidate.message(rule, value, callback, '编码不能为空')
                }, trigger: ['change', 'blur'] }],*/
        pyxName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '拼音简称不能为空')
            },
            trigger: ['change', 'blur']
          }
        ],
        ifEnable: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '是否禁用不能为空')
            },
            trigger: ['change', 'blur']
          }
        ],
        num: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '序号不能为空')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      // 体检项目弹框标记
      itemVisible: false,
      // 体检项目过滤
      itemNameSearch: null,
      // 部门体检项目列表
      deptList: [],
      // 最终的体检项目列表
      bhkitmList: [],
      // 未经确认的体检项目选中列表
      undeterminedBhkitmList: [],

      // 复检项目组合过滤
      projectNameSearch: null,
      // 复检项目组合弹框标记
      recheckProjectVisible: false,
      // 复检项目组合列表
      bhkitmcombiList: [],
      // 最终的复检项目组合列表
      finalBhkitmcombiList: [],
      // 未经确认的复检项目组合列表
      undeterminedBhkitmcombiList: [],
      // 性别
      itemList: [
        { no: '10010001', name: '男' },
        { no: '10010002', name: '女' }
      ],
      // 体检项目Tree参数
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      // 复检项目组合Tree参数
      proojectDefaultProps: {
        children: 'children',
        label: 'bhkitmcombiName'
      },
      // 体检项目父级禁用
      itemDefaultProps: {
        children: 'children',
        label: 'name',
        disabled: (data, node) => {
          if (data.children && data.children.length) {
            return true
          } else {
            return false
          }
        }
      },
      // 按钮禁用标记
      mark: false,
      ifEdit: false, // 是否可编辑
      newObj: {},
      currentObj: {},
      chgItemList: [],
      saveSuccess: false,
      deptName: '',
      isShowTip: false, // 是否显示提示框
      questionnaireList: [] // 问卷列表
    }
  },
  watch: {
    itemNameSearch: {
      handler(newV) {
        this.$refs.bhkItmTree.filter(newV)
      }
    },
    'msForm.pyxName': {
      handler(newV) {
        this.msForm.pyxName = this.$msBases.pyCamelChars(newV).toUpperCase()
      }
    },
    projectNameSearch: {
      handler(newV) {
        this.$refs.projectTree.filter(newV)
      }
    }
  },
  created() {},
  mounted() {
    /*this.getBhkitmcombi()*/
    this.getDeptList()
    this.getChgitmList()
    this.getBhkitmcombiList()
    // 获取问卷列表
    this.getQuestionnaireList()
    // 移除本窗口
    // this.flag = false
    window['eventTabsWillRemove'] = () => {
      this.eventModelOut()
    }
    // this.flag = true
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRefOne, 'tableHeaderListOne', () => (this.tableKeyOne = this.$msSystem.uuid()))
  },
  computed: {
    chargeTotal() {
      const arr = this.finalChgItemList.map(it => it.amouMoney)
      return arr.reduce((pre, next) => {
        return new BigNumber(pre).plus(next).toFormat(2)
      }, 0)
    },
    skin() {
      return this.$store.state.skin
    },
    submiIconSvg() {
      return `background: url(${require('@/assets/ico/ic_cz-submit.svg')}) center center no-repeat`
    }
  },
  methods: {
    fz() {
      this.$msSystem.postJson(
        this.api + '/npe/copyBhkitmcombi-1',
        { rid: this.chexId },
        true,
        true,
        async data => {
          if (data.type == '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            // 清除缓存
            await this.$msJsStore.delJsStore([this.$msSm.md5(CodeEnum.PROJECT_PORTFOLIO_CHARGE.key)])
            this.$refs.configSearchIndex.searchValue = ''
            this.getBhkitmcombiList(data.bhkitmcombi)
            this.saveSuccess = true
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        error => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    // 获取问卷列表
    getQuestionnaireList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/getTdQuestionnaireNewRel-1', { beInspectFlag: false }, true, true, result => {
        if (result.type == '00') {
          this.questionnaireList = result.tdQuestionnaireNewExpList || []
        } else {
          this.$msSystem.message(`${result.mess}`, 'error')
        }
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    upBhkitmcombiCodeChange() {
      if (this.newObj.uid !== '0000') return
      if (this.msForm.upBhkitmcombiCode == '') {
        this.msForm.num = ''
      } else {
        const obj = this.topParent.find(it => it.bhkitmcombiCode == this.msForm.upBhkitmcombiCode)
        this.msForm.num = obj.children.length + 1
      }
    },
    handleEdit(e) {
      let value = e.replace(/[^\d]/g, '') // 只能输入数字
      value = value.replace(/^0+(\d)/, '$1') // 第一位0开头，0后面为数字，则过滤掉，取后面的数字
      value = value.replace(/(\d{15})\d*/, '$1') //
      this.msForm.num = value
    },
    setPyxName() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.businessName).toUpperCase()
      this.msForm.bhkitmcombiName = this.msForm.businessName
    }, // 后面不管你在哪用msform 查询  需要let itmFlag=this.msform.itmFlag[0] || '' 使用 因为他是一个数组
    canEdit() {
      if (!this.ifEdit) {
        return true
      }
      if (!this.msForm.rid) {
        return false
      }
      if (this.msForm.rid && !this.msForm.upBhkitmcombiCode) {
        return true
      }
      return false
    },
    /**
     * 启用工具栏按钮
     */
    enableToolbar(enableButton) {
      this.layoutActionList.forEach(item => {
        this.$set(item, 'disabled', enableButton.indexOf(item.name) >= 0 ? false : true)
      })
    },

    // 获取树形危害因素
    getBhkitmcombiList(bhkitmcombi) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBhkitmcombiList-1', {}, true, true, result => {
        if (result.type == '00') {
          this.topParent = result.topParent
          this.bhkitmcombiList = result.bhkitmcombiList

          this.bhkitmcombiList.forEach(item => {
            item.disabled = true
          })
          this.$refs.configSearchIndex.setDataList(this.bhkitmcombiList)
          // 默认选中第一个大类下第一条数据
          if (this.bhkitmcombiList.length > 0) {
            this.setDefault(bhkitmcombi, this.bhkitmcombiList)
          } else {
            // 按钮设置
            this.enableToolbar(['xz'])
          }
        } else if (result.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: result.mess } })
        } else {
          this.$msSystem.message(`${result.mess}`, 'error')
        }
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    // 设置默认值
    setDefault(bhkitmcombi, bhkitmcombiList) {
      if (bhkitmcombi && bhkitmcombi.rid) {
        this.$nextTick(() => {
          this.$refs.configSearchIndex.setCurrentNode(bhkitmcombi.bhkitmcombiName)
          this.selectChange({ rid: bhkitmcombi.rid, ifDeptSame: bhkitmcombi.ifDeptSame, upBhkitmcombiCode: bhkitmcombi.upBhkitmcombiCode }, true)
          this.deptId = bhkitmcombi?.fkByDeptId?.rid
        })
      } else {
        for (let i = 0; i < bhkitmcombiList.length; i++) {
          const bhkitmcombi = bhkitmcombiList[i]
          if (bhkitmcombi.children && bhkitmcombi.children.length > 0) {
            this.$nextTick(() => {
              this.$refs.configSearchIndex.setCurrentNode(bhkitmcombi.children[0].name)
              this.selectChange({ rid: bhkitmcombi.children[0].rid, ifDeptSame: bhkitmcombi.children[0].ifDeptSame, upBhkitmcombiCode: bhkitmcombi.children[0].upBhkitmcombiCode }, true)
              this.deptId = bhkitmcombi.children[0].deptId
            })
            break
          }
        }
      }
    },
    // 选中危害因素
    selectChange(data, noNeedCheck = true) {
      this.isShowTip = data.ifDeptSame === false ? true : false
      this.deptId = data.deptId

      if (noNeedCheck && !this.ifEdit) {
        this.enableToolbar(data.upBhkitmcombiCode ? ['xz', 'xg', 'fz'] : ['xz', 'xg'])
        this.getBhkitmcombi(data)

        return
      }

      if (this.saveSuccess) {
        this.enableToolbar(data.upBhkitmcombiCode ? ['xz', 'xg', 'fz'] : ['xz', 'xg'])
        this.getBhkitmcombi(data)
        this.$refs.configSearchIndex.remove(this.newObj)
        this.saveSuccess = false
        return
      }
      if (!this.msForm.rid || !this.isSame()) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('当前项目组合未保存，请确认是否重新编辑？', '信息提示', {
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
            this.enableToolbar(data.upBhkitmcombiCode ? ['xz', 'xg', 'fz'] : ['xz', 'xg'])
            this.getBhkitmcombi(data)
            this.$refs.configSearchIndex.remove(this.newObj)
          })
          .catch(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.msForm.name || this.msForm.bhkitmcombiName)
          })
      } else {
        this.enableToolbar(data.upBhkitmcombiCode ? ['xz', 'xg', 'fz'] : ['xz', 'xg'])
        this.getBhkitmcombi(data)
        this.$refs.configSearchIndex.remove(this.newObj)
      }
    },
    /**
     * 前端多字段过滤
     */
    search(arr, query, key = []) {
      return arr.filter(v => Object.values(Object.fromEntries(Object.entries(v).filter(item => (key.length ? key.includes(item[0]) : true)))).some(v => new RegExp(query + '').test(v)))
    },
    /**
     * 获取项目组合详情
     */
    getBhkitmcombi(data) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBhkitmcombi-1',
        { rid: data.rid },
        true,
        true,
        result => {
          this.$store.commit('ROUTER_LOADING', false)
          if (result.type === '00') {
            this.ifEdit = false
            this.msForm = { fkByQueId: { rid: '' } }
            this.msForm = { ...this.msForm, ...result.bhkitmcombi }
            this.msForm.fkByQueId.rid = result?.bhkitmcombi?.fkByQueId?.rid || ''
            this.deptName = result.bhkitmcombi.fkByDeptId ? result.bhkitmcombi.fkByDeptId.deptName : ''
            if (!this.msForm.bhkitmcombiName) {
              this.$set(this.msForm, 'bhkitmcombiName', '')
            }
            if (this.msForm.bhkitmcombiName) {
              this.$set(this.msForm, 'name', this.msForm.bhkitmcombiName)
            }
            this.$set(this.msForm, 'itmFlag', this.msForm.itmFlag ? [this.msForm.itmFlag] : [])
            if (!this.msForm.pyxName) this.$set(this.msForm, 'pyxName', '')
            if (!this.msForm.bhkitmcombiCode) this.$set(this.msForm, 'bhkitmcombiCode', '')
            if (!this.msForm.sex) this.$set(this.msForm, 'sex', '')
            if (!this.msForm.num) this.$set(this.msForm, 'num', '')
            if (!this.msForm.bhkitmcombiDesc) this.$set(this.msForm, 'bhkitmcombiDesc', '')
            if (!this.msForm.rmk) this.$set(this.msForm, 'rmk', '')
            this.msFormOld = JSON.parse(JSON.stringify(this.msForm))
            // 体检信息
            this.bhkitmList = result.bhkitmcombi.bhkitmExpList.map(item => {
              return { rid: item.rid, name: item.bhkitmName, deptName: item.fkByDeptId.deptName || null, deptId: item.fkByDeptId.rid, ifEnable: item.ifEnable }
            })
            this.undeterminedBhkitmList = this.bhkitmList
            // 收费项目
            this.finalChgItemList = result.bhkitmcombi.chgitmList || []
            this.undeterminedChgItemList = result.bhkitmcombi.chgitmList
            // 复检项目组合
            this.finalBhkitmcombiList = result.bhkitmcombi.bhkitmcombiExpList
            this.undeterminedBhkitmcombiList = result.bhkitmcombi.bhkitmcombiExpList
            this.chexId = result.bhkitmcombi.rid
            this.chexUpBhkitmcombiCode = result.bhkitmcombi.upBhkitmcombiCode
            this.$refs.configSearchIndex.setCurrentNode(result.bhkitmcombi.bhkitmcombiName)
          } else if (result.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: result.mess } })
          } else {
            this.$msSystem.message(`${result.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },
    /**
     * 获取体检项目列表
     */
    getDeptList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDeptList-1',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.deptList = data.deptList
            this.deptList.forEach(item => {
              item.rid = item.name
            })
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },
    /**
     * 获取收费项目列表
     */
    getChgitmList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getChgitmList-1',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.chgItemList = data.chgitmList
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },
    /**
     * 检测项目Tree过滤
     */
    bhkitmFilterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1 || data.pyxName.toUpperCase().indexOf(value.toUpperCase()) !== -1
    },
    /**
     * 体检项目弹框打开后回调
     */
    bhkItmOpened() {
      this.$refs.bhkItmTree.setCheckedNodes(this.bhkitmList || [])
    },
    /**
     * 体检项目选中事件
     */
    bhkItmTreeChange(row, ifAdd) {
      const deptId = row.children && row.children.length > 0 ? row.children[0].deptId : row.deptId
      // 获取选中的体检项目
      const dataList = this.$refs.bhkItmTree.getCheckedNodes(true)
      this.undeterminedBhkitmList = []
      // 删除
      if (!ifAdd) {
        // 判断是否选中数据
        if (dataList.length) {
          // 选中后取出科室级体检项目
          dataList.forEach(itemParent => {
            this.undeterminedBhkitmList.push(itemParent)
          })
        }
      } else {
        if (dataList.length) {
          // 选中后取出科室级体检项目
          dataList.forEach(itemParent => {
            if (itemParent.children && itemParent.children.length > 0) {
            }
            if (itemParent.deptId === deptId) this.undeterminedBhkitmList.push(itemParent)
          })
        }
        this.$refs.bhkItmTree.setCheckedNodes(this.undeterminedBhkitmList)
      }
      this.sort(this.undeterminedBhkitmList)
    },
    sort(arr) {
      arr.sort((n1, n2) => {
        return n1.num - n2.num
      })
    },
    /**
     * 删除检测项目
     */
    deleteBhkItmRow(index, rows) {
      rows.splice(index, 1)
      this.$refs.bhkItmTree.setCheckedNodes(rows)
    },
    /**
     * 体检项目弹框取消事件
     */
    bhkItmCancel() {
      this.itemVisible = false
      this.itemNameSearch = null
      // 如果取消则把选中值赋给未确认的值，并更新Tree
      this.undeterminedBhkitmList = this.bhkitmList
      this.$refs.bhkItmTree.setCheckedNodes(this.bhkitmList)
    },
    /**
     * 体检项目弹框确认事件
     */
    bhkItmConfirm() {
      this.itemVisible = false
      // 如果确定则把未确认的值赋给选中的值，并更新Tree
      this.bhkitmList = this.undeterminedBhkitmList
    },

    /**
     * 复检项目组合弹框打开回调
     */
    bhkitmcombiOpened() {
      this.$refs.projectTree.setCheckedNodes(this.finalBhkitmcombiList || [])
    },
    /**
     * 复检项目组合Tree过滤
     */
    bhkitmcombiFilterNode(value, data) {
      if (!value) return true
      return data.bhkitmcombiName.indexOf(value) !== -1 || data.pyxName.toUpperCase().indexOf(value.toUpperCase()) !== -1
    },
    /**
     * 复检项目组合选中事件
     */
    bhkitmcombiTreeChange(row) {
      // 获取选中的体检项目
      const dataList = this.$refs.projectTree.getCheckedNodes(true)
      this.undeterminedBhkitmcombiList = []
      // 判断是否选中数据
      if (dataList.length) {
        // 选中后取出科室级体检项目
        dataList.forEach(itemParent => {
          this.undeterminedBhkitmcombiList.push(itemParent)
        })
      }
    },
    /**
     * 删除复检项目组合
     */
    deleteBhkitmcombiRow(index, rows) {
      rows.splice(index, 1)
      this.$refs.projectTree.setCheckedNodes(rows)
    },
    /**
     * 复检项目组合弹框取消事件
     */
    bhkitmcombiCancel() {
      this.recheckProjectVisible = false
      this.projectNameSearch = null
      // 如果取消则把选中值赋给未确认的值，并更新Tree
      this.undeterminedBhkitmcombiList = this.finalBhkitmcombiList
      this.$refs.projectTree.setCheckedNodes(this.finalBhkitmcombiList)
    },
    /**
     * 体检项目弹框确认事件
     */
    bhkitmcombiConfirm() {
      this.recheckProjectVisible = false
      this.projectNameSearch = null
      // 如果确定则把未确认的值赋给选中的值，并更新Tree
      this.finalBhkitmcombiList = this.undeterminedBhkitmcombiList
    },
    /**
     * 新增
     */
    newO() {
      if (!this.isSame()) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('当前项目组合未保存，请确认是否重新编辑？', '信息提示', {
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
            this.add()
          })
          .catch(() => {})
      } else {
        this.add()
      }
    },
    // 新增
    add() {
      this.newObj = {
        bhkitmcombiName: '新建项目组合',
        name: '新建项目组合',
        ifChoose: false,
        ifEnable: true,
        uid: '0000', //新增科室uid
        children: []
      }
      const currentNode = this.$refs.configSearchIndex.getCurrentNode()
      if (!currentNode) {
        const arr = []
        arr.push(this.newObj)
        this.$refs.configSearchIndex.setDataList(arr)
      } else {
        this.$refs.configSearchIndex.appendChildNode(currentNode.parent.parent === null ? currentNode.parent : currentNode.parent.parent, this.newObj)
      }
      this.$nextTick(() => {
        this.$refs.configSearchIndex.setCurrentNode(this.newObj.bhkitmcombiName)
      })
      // 初始化，否则点击新增非空校验显示红框
      this.enableToolbar(['bc', 'chex'])
      this.ifEdit = true
      // 把对象置空
      this.msForm = { name: '新建项目组合', rid: '', pyxName: '', bhkitmcombiName: '', businessName: '', bhkitmcombiCode: '', upBhkitmcombiCode: '', sex: '', num: '', bhkitmcombiDesc: '', rmk: '', fkByDeptId: { rid: '' }, fkByQueId: { rid: '' }, ifEnable: true, itmFlag: [] }
      this.msFormOld = JSON.parse(JSON.stringify(this.msForm))
      // 体检信息
      this.bhkitmList = []
      this.undeterminedBhkitmList = []
      // 收费项目
      this.finalChgItemList = []
      this.undeterminedChgItemList = []
      // 复检项目组合
      this.finalBhkitmcombiList = []
      this.undeterminedBhkitmcombiList = []
      this.$refs.msForm.resetFields()
      this.mark = true
      this.$nextTick(() => {
        this.$refs.bhkitmcombiNameInput.focus()
      })
    },
    edit() {
      this.ifEdit = true
      this.enableToolbar(['xz', 'bc', 'chex'])
    },
    chex() {
      if (!this.isSame()) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('当前项目组合未保存，请确认是否取消？', '信息提示', {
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
            this.enableToolbar(this.chexUpBhkitmcombiCode ? ['xz', 'xg', 'fz'] : ['xz', 'xg'])
            this.getBhkitmcombi({ rid: this.chexId })
            this.$refs.configSearchIndex.remove(this.newObj)
          })
          .catch(() => {})
      } else {
        this.enableToolbar(this.chexUpBhkitmcombiCode ? ['xz', 'xg', 'fz'] : ['xz', 'xg'])
        this.getBhkitmcombi({ rid: this.chexId })
        this.$refs.configSearchIndex.remove(this.newObj)
      }
    },
    isSame() {
      // 基本信息
      if (!this.isEqual(this.msForm, this.msFormOld)) {
        return false
      }
      // 体检项目
      if (!this.listIsEqual(this.bhkitmList, this.msFormOld && this.msFormOld.bhkitmExpList)) {
        return false
      }
      // 收费项目
      if (!this.listIsEqual(this.finalChgItemList, this.msFormOld && this.msFormOld.chgitmList)) {
        return false
      }
      // 复检项目组合
      if (!this.listIsEqual(this.finalBhkitmcombiList, this.msFormOld && this.msFormOld.bhkitmcombiExpList)) {
        return false
      }
      return true
    },
    /**
     * 体检项目、收费项目、复检项目组合 是否存在停用数据
     */
    hasEnableInList() {
      // 体检项目
      let index = this.bhkitmList.findIndex(item => {
        return !item.ifEnable
      })
      if (index >= 0) return true
      // 收费项目
      index = this.finalChgItemList.findIndex(item => {
        return !item.ifEnable
      })
      if (index >= 0) return true
      // 复检项目组合
      index = this.finalBhkitmcombiList.findIndex(item => {
        return !item.ifEnable
      })
      if (index >= 0) return true
      return false
    },

    save() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          // 校验是否选择上级，如果选择提交项目、收费项目、复检项目组合则进行非空校验
          if (this.msForm.upBhkitmcombiCode) {
            if (!this.bhkitmList.length) {
              this.$msSystem.message('体检项目列表不可为空', 'error')
              return false
            }
            this.$set(this.msForm, 'fkByDeptId', { rid: this.bhkitmList[0].deptId })
          }
          if (this.hasEnableInList()) {
            this.$msSystem
              .windowTop()
              .vm.$confirm('项目组合中存在停用的体检项目、收费项目、复检项目组合，请确认是否保存', '信息提示', {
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
                this.commitData()
              })
              .catch(() => {})
          } else {
            this.commitData()
          }
        } else {
          return false
        }
      })
    },
    /**
     * 提交数据
     */
    commitData() {
      // 添加体检项目
      const bhkitmIdList = this.bhkitmList.map(item => item.rid)
      this.$set(this.msForm, 'bhkitmIdList', bhkitmIdList || [])
      // 收费项目
      const basicChgitmIdList = this.finalChgItemList.map(item => item.rid)
      this.$set(this.msForm, 'basicChgitmIdList', basicChgitmIdList || [])
      // 复检项目组合
      const bhkitmcombiIdList = this.finalBhkitmcombiList.map(item => item.rid)
      this.$set(this.msForm, 'bhkitmcombiIdList', bhkitmcombiIdList || [])
      // 新增或修改
      const params = JSON.parse(JSON.stringify(this.msForm))
      params.itmFlag = params.itmFlag[0] || ''
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyBhkitmcombi-1',
        params,
        true,
        true,
        async data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            // 清除缓存
            await this.$msJsStore.delJsStore([this.$msSm.md5(CodeEnum.PROJECT_PORTFOLIO_CHARGE.key)])
            this.$refs.configSearchIndex.searchValue = ''
            this.getBhkitmcombiList(data.bhkitmcombi)

            this.saveSuccess = true
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },
    //判断两个对象是否相等
    isEqual(objA, objB) {
      //相等
      if (objA === objB) return objA !== 0 || 1 / objA === 1 / objB
      //空判断
      if (objA == null || objB == null) return objA === objB
      //类型判断
      if (Object.prototype.toString.call(objA) !== Object.prototype.toString.call(objB)) return false

      switch (Object.prototype.toString.call(objA)) {
        case '[object RegExp]':
        case '[object String]':
          //字符串转换比较
          return '' + objA === '' + objB
        case '[object Number]':
          //数字转换比较,判断是否为NaN
          if (+objA !== +objA) {
            return +objB !== +objB
          }
          return +objA === 0 ? 1 / +objA === 1 / objB : +objA === +objB
        case '[object Date]':
        case '[object Boolean]':
          return +objA === +objB
        case '[object Array]':
          //判断数组
          for (let i = 0; i < objA.length; i++) {
            if (!this.isEqual(objA[i], objB[i])) return false
          }
          return true
        case '[object Object]':
          //判断对象
          let keys = Object.keys(objA)
          for (let i = 0; i < keys.length; i++) {
            if (!this.isEqual(objA[keys[i]], objB[keys[i]])) return false
          }

          keys = Object.keys(objB)
          for (let i = 0; i < keys.length; i++) {
            if (!this.isEqual(objA[keys[i]], objB[keys[i]])) return false
          }

          return true
        default:
          return false
      }
    },
    listIsEqual(listA, listB) {
      listA = listA || []
      listB = listB || []
      // 长度不同
      if (listA.length != listB.length) return false
      listA.forEach(a => {
        const index = listB.findIndex(b => {
          return b.rid === a.rid
        })
        if (index < 0) return false
      })
      listB.forEach(b => {
        const index = listA.findIndex(a => {
          return b.rid === a.rid
        })
        if (index < 0) return false
      })
      return true
    },
    // 退出当前模块
    eventModelOut() {
      if (!this.ifEdit) {
        return this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
      if (!this.isSame()) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    eventOpenCharge() {
      this.$refs.chargeDialogRef.open(this.finalChgItemList)
    },
    setFinalChgItemList(arr) {
      this.finalChgItemList = JSON.parse(JSON.stringify(arr))
      this.$forceUpdate()
    },

    //打开等价项目维护弹窗
    openDjxmDialog() {
      this.$refs.equivalentProject.showDialog()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
// .sign {
//   position: absolute;
//   top: 150px;
//   right: 15px;
// }
.retrieve-form-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
.container {
  display: flex;
  width: 100%;
  height: 100%;
  .aside {
    display: flex;
    flex-direction: column;
    width: 260px;
    height: 100%;
    background: #f2f7f9 !important;
    border-right: 1px solid #c6cfde;
  }
  .main {
    display: flex;
    flex: 1;
    flex-direction: column;
    width: 0;
    height: 100%;
  }
}
.el-col {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.item-row {
  flex: 1;
  height: 0;
}
.charge-table {
  display: flex;
  flex-direction: column;
}
.charge-b {
  height: 30px;
  padding: 0 15px;
  font-size: 12px;
  line-height: 30px;
  text-align: right;
  background: linear-gradient(180deg, #fff, #f2f7f9);
}
/deep/.ms-table {
  .el-table__body tr:last-child td {
    // border-bottom: 1px solid #c6cfde !important;
  }
}
.retrieve-form-index {
  height: 100% !important;
}
.dept-exam-layout {
  height: 100% !important;
}
/deep/ .el-aside {
  padding: 0;
  margin: 0;
}
/deep/ .el-aside .config-search-index {
  background: transparent;
}
/deep/ .el-aside .el-tree {
  background: transparent;
}
/deep/ .el-main {
  padding: 0;
  margin: 0;
}
/deep/.ms-textarea.el-textarea {
  width: 100% !important;
}
/deep/.el-table__body tr.current-row > td {
  background-color: #ffd479 !important;
}
/deep/.ms-radio {
  height: 26px !important;
  line-height: 24px !important;
}
/deep/.el-checkbox__input.is-checked .el-checkbox__inner {
  background-color: #316cf5 !important;
  border-color: #316cf5 !important;
}
/deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner {
  background-color: #316cf5 !important;
  border-color: #316cf5 !important;
}
/deep/.el-tree-node__label {
  font-size: 12px;
  color: #000;
}
/deep/.el-divider--horizontal {
  margin: 0 0 5px;
}
// .item-row {
//   height: calc(100vh - 330px);
// }
/deep/.item-row .el-table__row:last-child td {
  // border-bottom: 1px solid #cdcdcd !important;
}
/deep/.ms-table .el-table__body tr td:last-child .cell {
  overflow: hidden !important;
}
.iconfont {
  font-size: 14px;
}
.ms-tree .custom-tree-node span {
  overflow: hidden !important;
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
  font-size: 12px !important;
  font-weight: 400 !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}
/deep/ .el-tree {
  // 不可全选样式
  .el-tree-node {
    .is-leaf + .el-checkbox .el-checkbox__inner {
      display: inline-block;
    }
    .el-checkbox .el-checkbox__inner {
      display: none;
    }
  }
}
.icon_td-disable-F::before {
  display: inline-block;
  width: 14px;
  height: 14px;
  content: '';
  background: url('../../assets/ico/disable2.svg') no-repeat;
}
.ms-subtitle-button {
  margin-left: 9px;
  .el-button {
    padding: 0;
    font-size: 12px;
    color: rgba(0, 0, 0, 1);
    i {
      float: left;
      width: 12px;
      height: 12px;
      margin-right: 4px;
    }
  }
  &-edit {
    content: url('../../assets/images/basic/edit.svg');
  }
  &-add {
    content: url('../../assets/images/basic/add.svg');
  }
}
.portfolio-rmk-line {
  display: flex;
  padding: 5px;
  font-size: 12px;
  color: #004bc7;
  user-select: none;
  background: #efd9d8;
  border-bottom: 1px #c6cfde solid;
  &-icon1 {
    width: 16px;
    height: 16px;
    margin-right: 6px;
    margin-left: 10px;
    content: url('../../assets/images/inspection/img_danger.png');
  }
}
</style>
