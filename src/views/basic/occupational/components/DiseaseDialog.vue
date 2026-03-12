<template>
  <div class="disease-dialog-index">
    <el-dialog custom-class="ms-dialog standard-dialog" top="5vh" :title="tipTitle" :visible.sync="dialogVisible" width="960px" v-el-drag @open="dialogOpen" @close="dialogClose">
      <div class="content">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
          <div style="margin-top:8px">
            <el-form-item label-width="80px" :label="tipTitle.slice(0, -2) + '名称'" prop="aimpathermaName">
              <el-input class="ms-textarea name-input" type="textarea" v-model="msForm.aimpathermaName" placeholder="请输入" autosize style="width:605px !important" @input="diseaseNameChange"></el-input>
              <!-- <el-input class="ms-input" v-model="msForm.aimpathermaName" clearable style="min-width:223px !important;max-width:223px !important" placeholder="请输入" maxlength="50" @input="diseaseNameChange"></el-input> -->
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="80px" label="序号" prop="num">
              <el-input class="ms-input" v-model="msForm.num" clearable style="width:80px !important" placeholder="请输入" maxlength="50" @input="$msValidate.nonnegativeInteger($data['msForm'], 'num')"></el-input>
            </el-form-item>
            <el-form-item label-width="70px" label="拼音简称" prop="pyxName">
              <el-input class="ms-input" style="width:455px !important" v-model="msForm.pyxName" maxlength="50" clearable placeholder="请输入" @input="pyxNameChange"></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="80px" label="编码" prop="aimpathermaCode">
              <el-input class="ms-input" v-model="msForm.aimpathermaCode" disabled style="width:223px !important"></el-input>
            </el-form-item>
            <el-form-item label-width="70px" label="状态" prop="ifEnable">
              <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="true">启用</el-radio>
              <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="false">停用</el-radio>
            </el-form-item>
          </div>
          <div v-if="activeIndex != 1">
            <el-form-item label-width="80px" label="上级名称" prop="upAimpathermaCode">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.upAimpathermaCode" filterable :filter-method="filterMethed" placeholder="请选择" clearable style="width:605px !important" @focus="filterMethed('')">
                <el-option v-for="item in showSymptomList" :key="item.rid" :label="item.aimpathermaName" :value="item.aimpathermaCode"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="80px" label="关联疾病" prop="sicknesCodeList">
              <sickness-index class="select-complex-change-style" ref="sicknessIndex" :innerWidth="605" @eventConfirm="eventConfirm" placeholder="请选择"></sickness-index>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="80px" label="备注" prop="rmk">
              <el-input class="ms-input" v-model="msForm.rmk" clearable style="width:605px !important" placeholder="请输入"></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="80px" label="判断表达式">
              <div class="ms-subtitle-button">
                <el-button type="text" @click="openComputer">
                  <i class="ms-subtitle-button-edit" />
                  编辑
                </el-button>
              </div>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="80px" label="" prop="judgeExpression">
              <el-input readonly class="ms-textarea judge-input" type="textarea" v-model="msForm.judgeExpression" placeholder="" resize="none" @focus="openComputer"></el-input>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <div slot="footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventSure">确认</el-button>
      </div>
    </el-dialog>
    <calculator-index ref="calculatorIndex" @getCalculatorContent="getCalculatorContent" :menuList="menuList"></calculator-index>
  </div>
</template>

<script>
import CalculatorIndex from '@/components/layout/config/calculator/Index.vue'
export default {
  name: 'DiseaseDialog',
  components: { CalculatorIndex },
  props: {
    tipTitle: {
      type: String,
      default: '新增'
    },
    total: {
      type: Number,
      default: 0
    },
    activeIndex: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      msForm: {
        rid: '',
        aimpathermaName: '',
        ifEnable: true,
        num: '',
        pyxName: '',
        aimpathermaCode: '',
        upAimpathermaCode: '',
        judgeExpression: '',
        rmk: '',
        sicknesCodeList: []
      },
      rules: {
        aimpathermaName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['blur', 'change']
          }
        ],

        pyxName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['blur', 'change']
          }
        ]
      },
      itemList: [],
      menuList: [
        {
          label: '最大值',
          icon: require('@/assets/ico/right-added.svg')
        },
        {
          label: '最小值',
          icon: require('@/assets/ico/right-modify.svg')
        }
      ],
      showSymptomList: [],
      symptomList: [],
      sourceData: {}
    }
  },

  methods: {
    eventSure() {
      if (!this.$parent.activeIndex) {
        this.saveBasicAimpatherma()
      } else {
        this.saveBasicTjContraindication()
      }
    },
    saveBasicAimpatherma() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/addOrModifyBasicAimpatherma-1', { ...this.msForm }, true, true, this.saveSuccess)
    },
    saveSuccess(res) {
      this.$store.commit('ROUTER_LOADING', false)
      if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
      this.$msSystem.message(res.mess, 'success')
      this.dialogVisible = false
      this.$parent.eventSearch()
    },
    saveBasicTjContraindication() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyBasicTjContraindication-1',
        {
          rid: this.msForm.rid,
          contraindicationName: this.msForm.aimpathermaName,
          ifEnable: this.msForm.ifEnable,
          num: this.msForm.num,
          pyxName: this.msForm.pyxName,
          contraindicationCode: this.msForm.aimpathermaCode,
          upContraindicationCode: null,
          judgeExpression: this.msForm.judgeExpression,
          rmk: this.msForm.rmk,
          sicknesCodeList: this.msForm.sicknesCodeList
        },
        true,
        true,
        this.saveSuccess
      )
    },
    eventConfirm() {
      let arr = this.$refs.sicknessIndex.getCheckDataList()
      this.msForm.sicknesCodeList = arr.map(it => it.sicknesCode)
    },
    filterMethed(query) {
      if (query === undefined || query === null || query === '') {
        this.showSymptomList = [...this.symptomList]
      } else {
        this.showSymptomList = this.symptomList.filter(e => {
          return e.aimpathermaName.indexOf(query) !== -1 || (e.pyxName && e.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1)
        })
      }
    },
    //打开计算器
    openComputer() {
      this.$refs.calculatorIndex.dialogVisible = true
      this.$refs.calculatorIndex.calculatorContent = this.msForm.judgeExpression
    },
    getCalculatorContent(val) {
      this.msForm.judgeExpression = val
    },
    diseaseNameChange() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.aimpathermaName).toUpperCase()
    },
    pyxNameChange() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.pyxName).toUpperCase()
    },
    dialogOpen() {
      this.getDoubtList()
    },
    getDetail() {
      let api = ''
      if (!this.$parent.activeIndex) {
        api = this.api + '/npe/getBasicAimpatherma-1'
      } else {
        api = this.api + '/npe/getBasicContraindication-1'
      }
      this.$msSystem.get(api, { rid: this.sourceData.rid }, true, true, res => {
        this.msForm.sicknesCodeList = !this.$parent.activeIndex ? res.tjAimpatherma.sicknesCodeList : res.tjContraindication.sicknesCodeList
        this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.msForm.sicknesCodeList)
      })
    },
    //获取疑似职业禁忌症列表
    getDoubtList() {
      this.$msSystem.get(this.api + '/npe/findAimpatherma-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.symptomList = res.contraindicationList
        this.$nextTick(() => {
          this.showSymptomList = [...this.symptomList]
          this.msForm.num = this.total + 1
          if (this.sourceData.rid) {
            this.msForm.rid = this.sourceData.rid
            this.msForm.aimpathermaName = this.sourceData.aimpathermaName
            this.msForm.aimpathermaCode = this.sourceData.aimpathermaCode
            this.msForm.ifEnable = this.sourceData.ifEnable
            this.msForm.judgeExpression = this.sourceData.judgeExpression
            this.msForm.num = this.sourceData.num
            this.msForm.pyxName = this.sourceData.pyxName
            this.msForm.rmk = this.sourceData.rmk
            if (this.sourceData.upAimpathermaCode < 0) {
              this.msForm.upAimpathermaCode = ''
            } else {
              let arr = this.sourceData.upAimpathermaCode.split('.')
              if (arr.length == 1) {
                this.msForm.upAimpathermaCode = ''
              } else {
                this.msForm.upAimpathermaCode = arr[arr.length - 2]
              }
            }
            // this.msForm.upAimpathermaCode = this.sourceData.upAimpathermaCode < 0 ? '' : this.sourceData.upAimpathermaCode
            this.getDetail()
          }
        })
      })
    },
    dialogClose() {
      this.$refs.sicknessIndex.setClear()
      this.$refs.msForm.resetFields()
      this.msForm.rid = ''
      this.msForm.sicknesCodeList = []
    }
  }
}
</script>

<style lang="less" scoped>
.content {
  width: 100%;
  height: 100%;
  overflow-y: auto;
}
/deep/ .ms-form {
  padding-left: 90px;
}
/deep/ .judge-input {
  width: 605px !important;
  textarea {
    height: 430px !important;
    overflow-y: auto !important;
  }
}
.ms-subtitle-button {
  margin-left: 9px;
  .el-button {
    padding: 0;
    font-size: 12px;
    color: #202937;
    i {
      float: left;
      width: 12px;
      height: 12px;
      margin-right: 4px;
    }
  }
  &-edit {
    content: url('../../../../assets/images/basic/edit.svg');
  }
  &-add {
    content: url('../../../../assets/images/basic/add.svg');
  }
}
</style>
