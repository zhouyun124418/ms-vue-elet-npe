<template>
  <!-- 生活方式 -->
  <div class="index">
    <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
      <ms-subtitle title="体育锻炼"></ms-subtitle>
      <div class="lifestyle">
        <div>
          <!-- 锻炼频率 -->
          <el-form-item
            label="锻炼频率"
            prop="dlpl"
            :rules="[
              {
                required: true,
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请选择锻炼频率')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <el-radio-group v-model="msForm.dlpl" style="margin-top:-3px;" :disabled="isDisabled">
              <el-radio class="ms-radio" :label="1">每天</el-radio>
              <el-radio class="ms-radio" :label="2">每周一次以上</el-radio>
              <el-radio class="ms-radio" :label="3">偶尔</el-radio>
              <el-radio class="ms-radio" :label="4">不锻炼</el-radio>
            </el-radio-group>
          </el-form-item>
          <!-- 每次锻炼时间 -->
          <el-form-item label="每次锻炼时间" label-width="90px" prop="mcdlsj" :rules="[{ required: msForm.dlpl && msForm.dlpl !== 4, validator: exmitmsmkwinMcdlsj, trigger: ['change', 'blur'] }]">
            <el-input class="ms-input ms-input-composite" style="width:80px!important;" v-model="msForm.mcdlsj" placeholder="" :disabled="isDisabled || !msForm.dlpl || msForm.dlpl == 4">
              <template slot="append">分钟</template>
            </el-input>
          </el-form-item>
          <!-- 坚持锻炼时间 -->
          <el-form-item label-width="90px" label="坚持锻炼时间" prop="jcdlsj" :rules="[{ required: msForm.dlpl && msForm.dlpl !== 4, validator: exmitmsmkwinJsdlsj, trigger: ['change', 'blur'] }]">
            <el-input class="ms-input ms-input-composite" style="width:80px!important;" v-model="msForm.jcdlsj" placeholder="" :disabled="isDisabled || !msForm.dlpl || msForm.dlpl == 4">
              <template slot="append">年</template>
            </el-input>
          </el-form-item>
        </div>
        <div>
          <!-- 锻炼方式 -->
          <el-form-item
            style="width:calc(100% - 70px)!important;"
            label="锻炼方式"
            prop="dlfs"
            :rules="[
              {
                required: msForm.dlpl && msForm.dlpl !== 4,
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请输入锻炼方式')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <!-- <el-input class="ms-input" style="width:calc(100% - 70px)!important;" v-model="msForm.dlfs" :disabled="isDisabled || !msForm.dlpl || msForm.dlpl == 4" clearable></el-input> -->
            <ms-select-business-input innerWidth="100%" ref="dlfsrefs" dataNameFiled="codeName" :multiple="true" @eventInputContentChange="dlfsChange" :disabled="isDisabled || !msForm.dlpl || msForm.dlpl == 4" clearable></ms-select-business-input>
          </el-form-item>
        </div>
      </div>
      <!-- 饮食习惯 -->
      <ms-subtitle title="饮食习惯"></ms-subtitle>
      <div class="lifestyle">
        <el-form-item
          style="width:100%;"
          label="饮食习惯"
          prop="exmitmyssgList1"
          :rules="[
            {
              required: true,
              validator: (rule, value, callback) => {
                return $msValidate.message(rule, value, callback, '请选择饮食习惯')
              },
              trigger: ['change', 'blur']
            }
          ]"
        >
          <el-checkbox-group v-model="msForm.exmitmyssgList1" :disabled="isDisabled">
            <el-checkbox class="ms-checkbox" :label="1">荤素均衡</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="2">荤食为主</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="3">素食为主</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="4">嗜盐</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="5">嗜油</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="6">嗜糖</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </div>
      <!-- 吸烟情况 -->
      <ms-subtitle title="吸烟情况"></ms-subtitle>
      <div class="lifestyle">
        <div>
          <el-form-item
            label="吸烟状况"
            prop="exmitmphitmsmkwinInfo.smksta"
            :rules="[
              {
                required: true,
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请选择吸烟情况')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <el-radio-group v-model="msForm.exmitmphitmsmkwinInfo.smksta" style="margin-top:-3px;" :disabled="isDisabled">
              <el-radio class="ms-radio" :label="1">从不吸烟</el-radio>
              <el-radio class="ms-radio" :label="2">已戒烟</el-radio>
              <el-radio class="ms-radio" :label="3">吸烟</el-radio>
            </el-radio-group>
          </el-form-item>
          <!-- 日吸烟量 -->
          <el-form-item label="日吸烟量" prop="exmitmphitmsmkwinInfo.smkdayble" :rules="[{ required: msForm.exmitmphitmsmkwinInfo.smksta && msForm.exmitmphitmsmkwinInfo.smksta !== 1, trigger: ['change', 'blur'], validator: exmitmsmkwinSmkdayble }]">
            <el-input class="ms-input ms-input-composite" style="width:80px!important;" @input="$msValidate.number($data['msForm']['exmitmphitmsmkwinInfo'], 'smkdayble', 2, 0, 1, 99)" v-model="msForm.exmitmphitmsmkwinInfo.smkdayble" placeholder="" :disabled="isDisabled || !msForm.exmitmphitmsmkwinInfo.smksta || msForm.exmitmphitmsmkwinInfo.smksta == 1">
              <template slot="append">支</template>
            </el-input>
          </el-form-item>
          <!-- 开始吸烟年龄 -->
          <el-form-item label-width="90px" label="开始吸烟年龄" prop="exmitmphitmsmkwinInfo.kssynl" :rules="[{ required: msForm.exmitmphitmsmkwinInfo.smksta && msForm.exmitmphitmsmkwinInfo.smksta !== 1, validator: exmitmsmkwinSmkyerqty, trigger: ['change', 'blur'] }]">
            <el-input class="ms-input ms-input-composite" style="width:80px!important;" v-model="msForm.exmitmphitmsmkwinInfo.kssynl" placeholder="" :disabled="isDisabled || !msForm.exmitmphitmsmkwinInfo.smksta || msForm.exmitmphitmsmkwinInfo.smksta == 1">
              <template slot="append">岁</template>
            </el-input>
          </el-form-item>
          <!-- 戒烟年龄 -->
          <el-form-item v-if="msForm.exmitmphitmsmkwinInfo.smksta == 2" label="戒烟年龄" prop="exmitmphitmsmkwinInfo.jynl" :rules="[{ required: msForm.exmitmphitmsmkwinInfo.smksta && msForm.exmitmphitmsmkwinInfo.smksta !== 1, validator: exmitmsmkwinSmkyerqtyed, trigger: ['change', 'blur'] }]">
            <el-input class="ms-input ms-input-composite" style="width:80px!important;" v-model="msForm.exmitmphitmsmkwinInfo.jynl" placeholder="" :disabled="isDisabled || !msForm.exmitmphitmsmkwinInfo.smksta || msForm.exmitmphitmsmkwinInfo.smksta == 1">
              <template slot="append">岁</template>
            </el-input>
          </el-form-item>
        </div>
      </div>
      <!-- 饮酒情况 -->
      <ms-subtitle title="饮酒情况"></ms-subtitle>
      <div class="lifestyle">
        <div>
          <!-- 饮酒频率 -->
          <el-form-item
            label="饮酒频率"
            prop="exmitmphitmsmkwinInfo.winsta"
            :rules="[
              {
                required: true,
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请选择饮酒频率')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <el-radio-group v-model="msForm.exmitmphitmsmkwinInfo.winsta" style="margin-top:-3px;" :disabled="isDisabled">
              <el-radio class="ms-radio" :label="1">从不</el-radio>
              <el-radio class="ms-radio" :label="2">偶尔</el-radio>
              <el-radio class="ms-radio" :label="3">经常</el-radio>
              <el-radio class="ms-radio" :label="4">每天</el-radio>
            </el-radio-group>
          </el-form-item>
          <!-- 日饮酒量 -->
          <el-form-item label="日饮酒量" prop="exmitmphitmsmkwinInfo.windaymlx" :rules="[{ required: msForm.exmitmphitmsmkwinInfo.winsta && msForm.exmitmphitmsmkwinInfo.winsta !== 1, validator: exmitmsmkwinWinyerqtbel, trigger: ['change', 'blur'] }]">
            <el-input class="ms-input ms-input-composite" style="width:80px!important;" v-model="msForm.exmitmphitmsmkwinInfo.windaymlx" placeholder="" :disabled="isDisabled || !msForm.exmitmphitmsmkwinInfo.winsta || msForm.exmitmphitmsmkwinInfo.winsta == 1">
              <template slot="append">两</template>
            </el-input>
          </el-form-item>
          <!-- 开始饮酒年龄 -->
          <el-form-item label-width="90px" label="开始饮酒年龄" prop="exmitmphitmsmkwinInfo.ksyjnl" :rules="[{ required: msForm.exmitmphitmsmkwinInfo.winsta && msForm.exmitmphitmsmkwinInfo.winsta !== 1, validator: exmitmsmkwinWinyerqty, trigger: ['change', 'blur'] }]">
            <el-input class="ms-input ms-input-composite" style="width:80px!important;" v-model="msForm.exmitmphitmsmkwinInfo.ksyjnl" placeholder="" :disabled="isDisabled || !msForm.exmitmphitmsmkwinInfo.winsta || msForm.exmitmphitmsmkwinInfo.winsta == 1">
              <template slot="append">岁</template>
            </el-input>
          </el-form-item>
          <!-- 近一年内是否醉酒 -->
          <el-form-item
            label-width="115px"
            label="近一年内是否醉酒"
            prop="exmitmphitmsmkwinInfo.ifJynnsfzj"
            :rules="[
              {
                required: msForm.exmitmphitmsmkwinInfo.winsta && msForm.exmitmphitmsmkwinInfo.winsta !== 1,
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请选择近一年内是否醉酒')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <el-radio-group v-model="msForm.exmitmphitmsmkwinInfo.ifJynnsfzj" style="margin-top:-3px;" :disabled="isDisabled || !msForm.exmitmphitmsmkwinInfo.winsta || msForm.exmitmphitmsmkwinInfo.winsta == 1">
              <el-radio class="ms-radio" :label="true">是</el-radio>
              <el-radio class="ms-radio" :label="false">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </div>
        <div>
          <!-- 饮酒种类 -->
          <el-form-item
            label="饮酒种类"
            prop="exmitmphitmsmkwinInfo.newexmitmyjzlList"
            :rules="[
              {
                required: msForm.exmitmphitmsmkwinInfo.winsta && msForm.exmitmphitmsmkwinInfo.winsta !== 1,
                type: 'array',
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请选择饮酒种类')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <el-checkbox-group v-model="msForm.exmitmphitmsmkwinInfo.newexmitmyjzlList" @change="newexmitmyjzlListChange" :disabled="isDisabled || !msForm.exmitmphitmsmkwinInfo.winsta || msForm.exmitmphitmsmkwinInfo.winsta == 1">
              <el-checkbox class="ms-checkbox" :label="1">白酒</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="2">啤酒</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="3">红酒</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="4">黄酒</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="5">其他</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item
            label-width="15px"
            prop="exmitmphitmsmkwinInfo.newothyjzl"
            :rules="[
              {
                required: msForm.exmitmphitmsmkwinInfo.newexmitmyjzlList && msForm.exmitmphitmsmkwinInfo.newexmitmyjzlList.indexOf(5) !== -1,
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请输入其他饮酒种类')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <el-input class="ms-input" style="width:230px!important;" v-model="msForm.exmitmphitmsmkwinInfo.newothyjzl" placeholder="" :disabled="isDisabled || !msForm.exmitmphitmsmkwinInfo.winsta || msForm.exmitmphitmsmkwinInfo.winsta == 1 || (msForm.exmitmphitmsmkwinInfo.newexmitmyjzlList && msForm.exmitmphitmsmkwinInfo.newexmitmyjzlList.indexOf(5) == -1)" clearable></el-input>
          </el-form-item>
          <!-- 是否戒酒 -->
          <el-form-item
            label="是否戒酒"
            prop="exmitmphitmsmkwinInfo.ifSfjj"
            :rules="[
              {
                required: msForm.exmitmphitmsmkwinInfo.winsta && msForm.exmitmphitmsmkwinInfo.winsta !== 1,
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请选择是否戒酒')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <el-radio-group v-model="msForm.exmitmphitmsmkwinInfo.ifSfjj" style="margin-top:-3px;" :disabled="isDisabled || !msForm.exmitmphitmsmkwinInfo.winsta || msForm.exmitmphitmsmkwinInfo.winsta == 1">
              <el-radio class="ms-radio" :label="false">未戒酒</el-radio>
              <el-radio class="ms-radio" :label="true">已戒酒</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label-width="15px" prop="exmitmphitmsmkwinInfo.jjns" :rules="[{ required: msForm.exmitmphitmsmkwinInfo.ifSfjj, validator: exmitmsmkwinWinyerqtyed, trigger: ['change', 'blur'] }]">
            <el-input class="ms-input ms-input-composite" style="width:80px!important;" v-model="msForm.exmitmphitmsmkwinInfo.jjns" placeholder="" clearable :disabled="isDisabled || !msForm.exmitmphitmsmkwinInfo.winsta || msForm.exmitmphitmsmkwinInfo.winsta == 1 || !msForm.exmitmphitmsmkwinInfo.ifSfjj">
              <template slot="append">年</template>
            </el-input>
          </el-form-item>
        </div>
      </div>

      <!-- 职业病危害因素接触史 -->
      <ms-subtitle title="职业病危害因素接触史"></ms-subtitle>
      <div class="lifestyle">
        <div>
          <!-- 有无接触 -->
          <el-form-item
            label="有无接触"
            prop="exmzybwhysjcsInfo.ifYwzybwhysjcs"
            :rules="[
              {
                required: true,
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请选择有无接触')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <el-radio-group v-model="msForm.exmzybwhysjcsInfo.ifYwzybwhysjcs" style="margin-top:-3px;" :disabled="isDisabled">
              <el-radio class="ms-radio" :label="true">有</el-radio>
              <el-radio class="ms-radio" :label="false">无</el-radio>
            </el-radio-group>
          </el-form-item>
          <!-- 工种 -->
          <el-form-item
            label-width="40px"
            label="工种"
            prop="exmzybwhysjcsInfo.workType"
            :rules="[
              {
                required: msForm.exmzybwhysjcsInfo.ifYwzybwhysjcs,
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请选择工种')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <ms-select-simple ref="workTypeRef" codeTypeCode="4008" @eventSimpleCodeChange="workTypeChange" :disabled="isDisabled || !msForm.exmzybwhysjcsInfo.ifYwzybwhysjcs"></ms-select-simple>
          </el-form-item>

          <!-- 从业时间 -->
          <el-form-item label="从业时间" prop="exmzybwhysjcsInfo.cysj" :rules="[{ required: msForm.exmzybwhysjcsInfo.ifYwzybwhysjcs, validator: exmitWorkTime, trigger: ['change', 'blur'] }]">
            <el-input class="ms-input ms-input-composite" style="width:80px!important;" v-model="msForm.exmzybwhysjcsInfo.cysj" placeholder="" :disabled="isDisabled || !msForm.exmzybwhysjcsInfo.ifYwzybwhysjcs">
              <template slot="append">年</template>
            </el-input>
          </el-form-item>
        </div>
      </div>

      <div v-if="msForm.exmzybwhysjcsInfo.ifYwzybwhysjcs" style="margin-top:8px;border-top: 1px solid #d0d5d7;">
        <el-table class="ms-table" ref="exmzybwhysjcsInfoTable" style="width: 100%;" row-key="rid" :row-style="{ height: '32px' }" :data="msForm.tabledataList" :row-class-name="tableRowClassName" border stripe>
          <el-table-column prop="name" label="毒物种类" width="100" header-align="center" align="center"></el-table-column>
          <el-table-column prop="poisondetails" label="毒物详情" header-align="center" align="left">
            <template slot-scope="scope">
              <el-select class="ms-select" :ref="`select${scope.$index}`" popper-class="ms-select-popper" style="width:100%!important;" v-model="scope.row.poisondetails" placeholder="请选择" multiple clearable filterable :filter-method="filtermethod" @change="eventInputContentChange(1, scope)" @focus="selectfocus(scope.$index)" @blur.native.capture="selectblur()" :disabled="isDisabled">
                <el-option v-for="item in optionList[scope.$index]" :key="item.badrsnName" :label="item.badrsnName" :value="item.badrsnName"></el-option>
              </el-select>
              <!-- </el-form-item> -->
            </template>
          </el-table-column>
          <el-table-column prop="ifmeasures" label="有无防护措施" width="110" header-align="center" align="center">
            <template slot-scope="scope">
              <el-radio-group v-model="scope.row.ifmeasures" @change="ifmeasuresChange(scope)" style="margin-top:-3px;" :disabled="isDisabled || !scope.row.poisondetails.length">
                <el-radio class="ms-radio" :label="false">无</el-radio>
                <el-radio class="ms-radio" :label="true">有</el-radio>
              </el-radio-group>
            </template>
          </el-table-column>
          <el-table-column prop="measuresdetails" label="措施详情" header-align="center" align="center">
            <template slot-scope="scope">
              <div class="update_select_style">
                <el-form-item
                  style="width:100%!important;"
                  label-width="0"
                  v
                  :prop="`tabledataList.${scope.$index}.measuresdetails`"
                  :rules="[
                    {
                      required: scope.row.ifmeasures,
                      validator: (rule, value, callback) => {
                        return $msValidate.message(rule, value, callback, '请选择措施详情')
                      },
                      trigger: ['change', 'blur']
                    }
                  ]"
                >
                  <ms-select-business-input :innerWidth="setInnerWidth(scope)" :multiple="true" :ref="`measuresdetails${scope.$index}`" dataNameFiled="codeName" @eventInputContentChange="eventInputContentChange(2, scope)" :disabled="isDisabled || !scope.row.ifmeasures"></ms-select-business-input>
                </el-form-item>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-form>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: '',
  // 定义属性
  props: {
    age: {},
    isDisabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      first: true,
      timeer: null,
      msForm: {
        dlpl: null,
        mcdlsj: null,
        jcdlsj: null,
        dlfs: null,
        exmitmphitmsmkwinInfo: {
          newexmitmyjzlList: []
        },
        exmzybwhysjcsInfo: {},
        exmitmyssgList1: [] //饮食习惯
      },
      rules: {},
      tabledataList: [
        { name: '粉尘', poisondetails: [], ifmeasures: false, measuresdetails: '', poisondetailsList: [] },
        { name: '放射物质', poisondetails: [], ifmeasures: false, measuresdetails: '', poisondetailsList: [] },
        { name: '物理因素', poisondetails: [], ifmeasures: false, measuresdetails: '', poisondetailsList: [] },
        { name: '化学物质', poisondetails: [], ifmeasures: false, measuresdetails: '', poisondetailsList: [] },
        { name: '其他', poisondetails: [], ifmeasures: false, measuresdetails: '', poisondetailsList: [] }
      ],
      optionList: [],
      measuresdetailsList: [], //措施详情数据
      exerciseMethodsList: [], //锻炼方式
      oldObj: {
        msForm: {},
        exmitmyssgList: [],
        tabledataList: []
      },
      currentIndex: null
    }
  },
  // 方法集合
  methods: {
    dlfsChange() {
      this.msForm.dlfs = this.$refs.dlfsrefs.getInput()
    },
    // 每次锻炼时间要小于等于720
    exmitmsmkwinMcdlsj(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入每次锻炼时间'))
      if (+value > 720) return callback(new Error('每次锻炼时间要小于等于720'))
      return callback()
    },
    // 坚持锻炼时间要小于等于当前人员年龄
    exmitmsmkwinJsdlsj(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入坚持锻炼时间'))
      if (this.age !== undefined && this.age !== null && this.age !== '' && +value > +this.age) return callback(new Error('坚持锻炼时间要小于等于当前人员年龄'))
      return callback()
    },
    // 吸烟量 (支/天)要小于等于100
    exmitmsmkwinSmkdayble(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入吸烟量 (支/天)'))
      if (+value > 100) return callback(new Error('吸烟量 (支/天)要小于等于100'))
      return callback()
    },
    // 吸烟年龄要小于等于当前人员年龄
    exmitmsmkwinSmkyerqty(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入开始吸烟年龄'))
      if (this.age !== undefined && this.age !== null && this.age !== '' && +value > +this.age) return callback(new Error('开始吸烟年龄要小于等于当前人员年龄'))
      return callback()
    },
    // 戒烟年龄要小于等于当前人员年龄
    exmitmsmkwinSmkyerqtyed(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入戒烟年龄'))
      if (this.age !== undefined && this.age !== null && this.age !== '' && +value > +this.age) return callback(new Error('戒烟年龄要小于等于当前人员年龄'))
      return callback()
    },
    exmitmsmkwinWinyerqtbel(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入日饮酒量'))
      if (+value > 99) return callback(new Error('日饮酒量要小于等于99'))
      return callback()
    },
    // 开始饮酒年龄要小于等于当前人员年龄
    exmitmsmkwinWinyerqty(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入开始饮酒年龄'))
      if (this.age !== undefined && this.age !== null && this.age !== '' && +value > +this.age) return callback(new Error('开始饮酒年龄要小于等于当前人员年龄'))
      return callback()
    },
    // 开始饮酒年龄要小于等于当前人员年龄
    exmitmsmkwinWinyerqtyed(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入戒酒年限'))
      if (this.age !== undefined && this.age !== null && this.age !== '' && +value > +this.age) return callback(new Error('戒酒年限要小于等于当前人员年龄'))
      return callback()
    },
    exmitWorkTime(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入从业时间'))
      if (this.age !== undefined && this.age !== null && this.age !== '' && +value > +this.age) return callback(new Error('从业时间要小于等于当前人员年龄'))
      return callback()
    },
    // 解决切换闪烁问题
    setPage() {
      this.$nextTick(() => {
        this.$refs.exmzybwhysjcsInfoTable?.doLayout()
      })
    },
    saveDataList() {
      const { dlpl, mcdlsj, jcdlsj, dlfs, exmitmphitmsmkwinInfo } = this.msForm
      // 饮食习惯
      const exmitmyssgList = []
      this.msForm.exmitmyssgList1?.forEach(item => {
        exmitmyssgList.push({
          yssg: item
        })
      })
      // 吸烟、饮酒情况
      exmitmphitmsmkwinInfo.exmitmyjzlList = []
      exmitmphitmsmkwinInfo.newexmitmyjzlList.forEach(item => {
        if (item == '5') {
          exmitmphitmsmkwinInfo.exmitmyjzlList.push({
            yjzl: item,
            othyjzl: exmitmphitmsmkwinInfo.newothyjzl
          })
        } else {
          exmitmphitmsmkwinInfo.exmitmyjzlList.push({
            yjzl: item
          })
        }
      })
      const exmitmphitmsmkwinInfoObj = JSON.parse(JSON.stringify(exmitmphitmsmkwinInfo))
      delete exmitmphitmsmkwinInfoObj.newexmitmyjzlList
      delete exmitmphitmsmkwinInfoObj.newothyjzl

      // 接触史
      this.msForm.tabledataList.forEach((obj, index) => {
        if (index == 0) {
          this.setSaveExmzybwhysjcsInfo('ywfc', 'ywfcList', 'ifYwfcfhcs', 'ywfcfhcs', obj)
        }
        if (index == 1) {
          this.setSaveExmzybwhysjcsInfo('ywfswz', 'ywfswzList', 'ifYwfswzfhcs', 'ywfswzfhcs', obj)
        }
        if (index == 2) {
          this.setSaveExmzybwhysjcsInfo('ywwlys', 'ywwlysList', 'ifYwwlysfhcs', 'ywwlysfhcs', obj)
        }
        if (index == 3) {
          this.setSaveExmzybwhysjcsInfo('ywhxwz', 'ywhxwzList', 'ifYwhxwzfhcs', 'ywhxwzfhcs', obj)
        }
        if (index == 4) {
          this.setSaveExmzybwhysjcsInfo('ywqt', 'ywqtList', 'ifYwqtfhcs', 'ywqtfhcs', obj)
        }
      })
      this.$emit('tabIndexSecond', false)
      return {
        dlpl,
        mcdlsj,
        jcdlsj,
        dlfs,
        exmitmyssgList,
        exmitmphitmsmkwinInfo: exmitmphitmsmkwinInfoObj,
        exmzybwhysjcsInfo: this.msForm.exmzybwhysjcsInfo
      }
    },
    isModify() {
      this.$set(this.oldObj, 'exmitmphitmsmkwinInfo', this.msForm)
      this.$set(this.oldObj, 'exmitmyssgList', this.msForm.exmitmyssgList1)
      this.$set(this.oldObj, 'tabledataList', this.msForm.tabledataList)
      return this.firstData == this.$msSm.md5(JSON.stringify(this.oldObj))
    },
    // 提交保存的数据
    async saveData(type) {
      return new Promise((resolve, reject) => {
        if (type == 1) {
          resolve(this.saveDataList())
        }
        if (type == 2 || type == 3) {
          this.$refs.msForm.validate(val => {
            if (val) {
              if (this.msForm.exmzybwhysjcsInfo.ifYwzybwhysjcs) {
                let count = 0
                this.msForm.tabledataList?.forEach(obj => {
                  if (obj.poisondetails !== []) count += 1
                })
                if (count == 0) {
                  this.$msSystem.message('请至少选择一种毒物详情!', 'error')
                  resolve(false)
                } else {
                  resolve(this.saveDataList())
                }
              } else {
                resolve(this.saveDataList())
              }
            } else {
              this.$emit('tabIndexSecond', true)
              resolve(false)
            }
          })
        }
      })
    },
    // 设置接触史保存数据
    setSaveExmzybwhysjcsInfo(poisondetails, poisondetailsList, ifmeasures, measuresdetails, obj) {
      this.msForm.exmzybwhysjcsInfo[poisondetails] = obj.poisondetails.join(',')
      this.msForm.exmzybwhysjcsInfo[poisondetailsList] = obj.poisondetailsList
      this.msForm.exmzybwhysjcsInfo[ifmeasures] = obj.ifmeasures
      this.msForm.exmzybwhysjcsInfo[measuresdetails] = obj.measuresdetails
    },
    // 获取回显数据
    getDataList(data) {
      this.msForm = data
      this.$refs.dlfsrefs.setInput(data.dlfs)
      this.$set(this.msForm, 'tabledataList', this.tabledataList)
      this.$set(this.msForm, 'exmitmyssgList1', [])
      data.exmitmyssgList?.forEach(obj => {
        this.msForm.exmitmyssgList1?.push(obj.yssg)
      })
      this.msForm.exmitmyssgList1 = Array.from(new Set(this.msForm.exmitmyssgList1))
      this.reviewDetails(data)
      // 处理饮酒种类数据
      this.$set(this.msForm.exmitmphitmsmkwinInfo, 'newexmitmyjzlList', [])
      this.$set(this.msForm.exmitmphitmsmkwinInfo, 'newothyjzl', '')
      this.msForm.exmitmphitmsmkwinInfo?.exmitmyjzlList?.forEach(obj => {
        if (obj.yjzl) this.msForm.exmitmphitmsmkwinInfo.newexmitmyjzlList.push(obj.yjzl)
        if (obj.othyjzl) this.msForm.exmitmphitmsmkwinInfo.newothyjzl = obj.othyjzl
      })
      this.$refs.workTypeRef.setEchoCodeNo(this.msForm.exmzybwhysjcsInfo.workType)
      this.$set(this.msForm.exmzybwhysjcsInfo, 'cysj', this.msForm.exmzybwhysjcsInfo.cysj || '')
      this.$set(this.msForm.exmzybwhysjcsInfo, 'workType', this.msForm.exmzybwhysjcsInfo.workType || '')
      this.$nextTick(() => {
        this.oldlist = JSON.parse(JSON.stringify(this.msForm.tabledataList))
        this.$set(this.oldObj, 'exmitmphitmsmkwinInfo', this.msForm)
        this.$set(this.oldObj, 'exmitmyssgList', this.msForm.exmitmyssgList1)
        this.$set(this.oldObj, 'tabledataList', this.msForm.tabledataList)
        this.firstData = this.$msSm.md5(JSON.stringify(this.oldObj))
        this.$refs.msForm.clearValidate()
      })
    },
    // 毒物详情,措施详情回显
    reviewDetails(data) {
      const {
        exmzybwhysjcsInfo: { ywfc, ifYwfcfhcs, ywfcfhcs, ywfswz, ifYwfswzfhcs, ywfswzfhcs, ywwlys, ifYwwlysfhcs, ywwlysfhcs, ywhxwz, ifYwhxwzfhcs, ywhxwzfhcs, ywqt, ifYwqtfhcs, ywqtfhcs, ywfcList, ywfswzList, ywhxwzList, ywqtList, ywwlysList }
      } = data
      this.msForm.tabledataList.forEach((obj, index) => {
        if (index == 0) {
          obj.poisondetails = ywfc ? ywfc.split(',') : []
          obj.poisondetailsList = ywfcList
          obj.ifmeasures = ifYwfcfhcs == undefined ? false : ifYwfcfhcs
          obj.measuresdetails = ywfcfhcs || ''
        }
        if (index == 1) {
          obj.poisondetails = ywfswz ? ywfswz.split(',') : []
          obj.poisondetailsList = ywfswzList
          obj.ifmeasures = ifYwfswzfhcs == undefined ? false : ifYwfswzfhcs
          obj.measuresdetails = ywfswzfhcs || ''
        }
        if (index == 2) {
          obj.poisondetails = ywwlys ? ywwlys.split(',') : []
          obj.poisondetailsList = ywwlysList
          obj.ifmeasures = ifYwwlysfhcs == undefined ? false : ifYwwlysfhcs
          obj.measuresdetails = ywwlysfhcs || ''
        }
        if (index == 3) {
          obj.poisondetails = ywhxwz ? ywhxwz.split(',') : []
          obj.poisondetailsList = ywhxwzList
          obj.ifmeasures = ifYwhxwzfhcs == undefined ? false : ifYwhxwzfhcs
          obj.measuresdetails = ywhxwzfhcs || ''
        }
        if (index == 4) {
          obj.poisondetails = ywqt ? ywqt.split(',') : []
          obj.poisondetailsList = ywqtList
          obj.ifmeasures = ifYwqtfhcs == undefined ? false : ifYwqtfhcs
          obj.measuresdetails = ywqtfhcs || ''
        }
      })
    },
    tableRowClassName({ row, rowIndex }) {
      row.row_index = rowIndex
    },
    selectfocus(index) {
      if (this.currentIndex !== index) {
        this.currentIndex = index
        this.oldoptionList = JSON.parse(JSON.stringify(this.optionList[this.currentIndex]))
      } else {
        this.currentIndex = index
      }
    },
    selectblur() {
      this.timeer = setTimeout(() => {
        this.optionList.splice(this.currentIndex, 1, this.oldoptionList)
      }, 1000)
    },
    setBadrsnSubList(row) {
      switch (row.name) {
        case '粉尘':
          this.getBadrsnSubList(1, 0)
          break
        case '放射物质':
          this.getBadrsnSubList(4, 1)
          break
        case '物理因素':
          this.getBadrsnSubList(3, 2)
          break
        case '化学物质':
          this.getBadrsnSubList(2, 3)
          break
        case '其他':
          this.getBadrsnSubList(6, 4)
          break
      }
    },

    // 获取毒物详情
    getBadrsnSubList(badrsnType, index, ifOnlyLastLevel = false) {
      this.$msSystem.get(
        this.api + '/npe/getBadrsnSubList-1',
        { badrsnType, ifOnlyLastLevel },
        true,
        true,
        data => {
          if (data.type === '00') {
            // this.tabledataList[index].itemList = data.badrsnList
            switch (badrsnType) {
              case 1:
                this.optionList[0] = data.badrsnList
                break
              case 4:
                this.optionList[1] = data.badrsnList
                break
              case 3:
                this.optionList[2] = data.badrsnList
                break
              case 2:
                this.optionList[3] = data.badrsnList
                break
              case 6:
                this.optionList[4] = data.badrsnList
                break
            }
            // this.$refs[`poisondetails${index}`].setDataList(data.badrsnList)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.onError
      )
    },
    // 饮酒种类
    newexmitmyjzlListChange() {
      if (this.msForm.exmitmphitmsmkwinInfo?.newexmitmyjzlList?.indexOf(5) == -1) {
        this.msForm.exmitmphitmsmkwinInfo.newothyjzl = ''
        this.$refs.msForm.fields.map(i => {
          if (i.prop === `exmitmphitmsmkwinInfo.newothyjzl`) {
            i.clearValidate()
          }
        })
      }
    },
    // 工种
    workTypeChange() {
      const type = this.$refs.workTypeRef.getSimpleCode()?.codeNo
      this.msForm.exmzybwhysjcsInfo.workType = type
    },
    filtermethod(v) {
      if (v) {
        const arr = this.oldoptionList?.filter(obj => {
          return obj.badrsnName.indexOf(v) !== -1 || obj.pyxName.toUpperCase().indexOf(v.toUpperCase()) !== -1
        })
        this.optionList.splice(this.currentIndex, 1, arr)
      } else {
        this.optionList.splice(this.currentIndex, 1, this.oldoptionList)
      }
    },
    // type:1:毒物,2:措施
    eventInputContentChange(type, scope) {
      if (type == 1) {
        scope.row.poisondetailsList = []
        const arr = this.optionList[scope.$index].filter(item => scope.row.poisondetails.indexOf(item.badrsnName) !== -1)
        arr.forEach(item => {
          scope.row.poisondetailsList.push(item.badrsnCode)
        })
        // scope.row.poisondetails = this.$refs[`poisondetails${scope.$index}`].getInput()
      }
      if (type == 2) {
        scope.row.measuresdetails = this.$refs[`measuresdetails${scope.$index}`].getInput()
      }
    },
    // 有无防护措施
    ifmeasuresChange(scope) {
      if (!scope.row.ifmeasures) {
        scope.row.measuresdetails = ''
        this.$refs[`measuresdetails${scope.$index}`].setInput()
        this.$nextTick(() => {
          this.$refs.msForm?.fields.map(i => {
            if (i.prop === `tabledataList.${scope.$index}.measuresdetails`) {
              i.clearValidate()
            }
          })
        })
      }
    },
    TimeoutClear() {
      if (this.timeer === null) return
      clearTimeout(this.timeer)
      this.timeer = null
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    setInnerWidth() {
      return scope => {
        return scope.column.realWidth - 30
      }
    }
  },
  // 监控data中的数据变化
  watch: {
    msForm: {
      handler(newV) {
        this.$emit('updatePage')
      },
      deep: true
    },
    // 锻炼频率
    'msForm.dlpl': {
      handler(newV) {
        if (newV == 4) {
          this.msForm.mcdlsj = ''
          this.msForm.jcdlsj = ''
          this.msForm.dlfs = ''
          this.$refs.dlfsrefs.setInput()

          this.$refs.msForm.fields.map(i => {
            if (i.prop === `dlfs` || i.prop === 'mcdlsj' || i.prop === 'jcdlsj') {
              i.clearValidate()
            }
          })
        }
      }
    },
    // 吸烟情况
    'msForm.exmitmphitmsmkwinInfo.smksta': {
      handler(newV) {
        if (newV == 1) {
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'smkdayble', '')
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'kssynl', '')
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'jynl', '')
          this.$refs.msForm.fields.map(i => {
            if (i.prop === `exmitmphitmsmkwinInfo.smkdayble` || i.prop === 'exmitmphitmsmkwinInfo.kssynl' || i.prop === 'exmitmphitmsmkwinInfo.jynl') {
              i.clearValidate()
            }
          })
        }
      }
    },
    // 饮酒情况
    'msForm.exmitmphitmsmkwinInfo.winsta': {
      handler(newV) {
        if (newV == 1) {
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'windaymlx', '')
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'ksyjnl', '')
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'ifJynnsfzj', false)
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'newexmitmyjzlList', [])
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'newothyjzl', '')
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'ifSfjj', false)
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'jjns', '')
          this.$refs.msForm.fields.map(i => {
            if (i.prop === `exmitmphitmsmkwinInfo.windaymlx` || i.prop === 'exmitmphitmsmkwinInfo.ksyjnl' || i.prop === 'exmitmphitmsmkwinInfo.ifJynnsfzj' || i.prop === 'exmitmphitmsmkwinInfo.newexmitmyjzlList' || i.prop === 'exmitmphitmsmkwinInfo.newothyjzl' || i.prop === 'exmitmphitmsmkwinInfo.ifSfjj' || i.prop === 'exmitmphitmsmkwinInfo.jjns') {
              i.clearValidate()
            }
          })
        }
      },
      immediate: true
    },
    // 是否戒酒
    'msForm.exmitmphitmsmkwinInfo.ifSfjj': {
      handler(newV) {
        if (!newV) {
          this.$set(this.msForm.exmitmphitmsmkwinInfo, 'jjns', '')
          this.$refs.msForm.fields.map(i => {
            if (i.prop === `exmitmphitmsmkwinInfo.jjns`) {
              i.clearValidate()
            }
          })
          // this.msForm.exmitmphitmsmkwinInfo.jjns = ''
        }
      }
    },
    // 接触史
    'msForm.exmzybwhysjcsInfo.ifYwzybwhysjcs': {
      handler(val) {
        if (val) {
          this.msForm.tabledataList?.forEach((obj, index) => {
            this.$nextTick(() => {
              this.$refs[`measuresdetails${index}`].setDataList(this.measuresdetailsList)
              // this.$refs['poisondetails' + index].setInput(obj.poisondetails)
              this.$refs['measuresdetails' + index].setInput(obj.measuresdetails)
            })
          })
        } else {
          this.$refs.workTypeRef.setEchoCodeNo()
          this.$set(this.msForm.exmzybwhysjcsInfo, 'cysj', '')
          this.$set(this.msForm.exmzybwhysjcsInfo, 'workType', '')
          this.$nextTick(() => {
            this.$refs.msForm?.fields.map(i => {
              if (i.prop === `exmzybwhysjcsInfo.workType` || i.prop === `exmzybwhysjcsInfo.cysj`) {
                i.clearValidate()
              }
            })
          })
          this.msForm.tabledataList?.forEach((obj, index) => {
            this.$nextTick(() => {
              obj.poisondetails = []
              obj.ifmeasures = false
              obj.measuresdetails = ''
            })
          })
        }
      }
    },
    tabledataList: {
      handler(val) {
        if (!this.first) {
          this.$emit('setediting')
        }
      },
      deep: true
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.tabledataList.forEach(obj => {
      this.setBadrsnSubList(obj)
    })
    // 获取措施详情
    this.$nextTick(() => {
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PRO_MEASURES.key, success => {
        this.measuresdetailsList = success
      })
    })
    // 获取接种疫苗
    this.$nextTick(() => {
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_EXERCISE_TYPE.key, success => {
        this.exerciseMethodsList = success
        this.$refs.dlfsrefs.setDataList(this.exerciseMethodsList)
      })
    })
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {
    if (!this.first) {
      this.$emit('setediting')
    } else {
      this.first = false
    }
    if (this.isDisabled) {
      const node = document.getElementsByClassName('el-select__tags')
      const node1 = document.getElementsByClassName('el-select__input')
      if (node.length > 0) {
        node.forEach(obj => {
          obj.style.cursor = 'not-allowed'
        })
      }
      if (node1.length > 0) {
        node1.forEach(obj => {
          obj.style.cursor = 'not-allowed'
        })
      }
    }
  }, // 生命周期 - 更新之后
  beforeDestroy() {
    this.TimeoutClear()
  }, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.index {
  width: 100%;
  height: 100%;
  /deep/.ms-form .el-form-item {
    // width:100%;
  }
  .lifestyle {
    margin-top: 8px;
    // display: flex;
    // flex-direction: column;
    // justify-content: center;
    // > div {
    //   display: flex;
    //   align-items: center;
    // }
  }
  .update_select_style {
    /deep/.ms-input-append-button .el-input-group__append .el-button {
      padding: 6px 12px 6px 0 !important;
    }
  }
}
</style>
