<template>
  <div class="sicknes-info-index">
    <ms-headline title="阳性指征管理"></ms-headline>
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
      <div>
        <el-form-item label-width="58px" label="所属系统">
          <el-select class="ms-select" popper-class="ms-select-popper" :disabled="isEdit" v-model="msForm.upSicknesCode" placeholder="请选择" clearable @change="upSicknesCodeChange">
            <el-option v-for="item in sicknesListArr" :key="item.sicknesCode" :label="item.sicknesName" :value="item.sicknesCode"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="65px" label="阳性指征" prop="sicknesName">
          <el-input ref="sicknesNameInput" class="ms-input" style="width:250px !important" v-model.trim="msForm.sicknesName" clearable :disabled="isEdit" @input="sicknesNameChange" maxlength="50"></el-input>
        </el-form-item>
        <el-form-item label-width="65px" label="拼音" prop="pyxName">
          <el-input class="ms-input" v-model.trim="msForm.pyxName" clearable :disabled="isEdit" @input="pyxNameChange" maxlength="50"></el-input>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="编码" prop="sicknesCode">
          <el-input class="ms-input" :disabled="isEdit" v-model="msForm.sicknesCode" maxlength="10"></el-input>
        </el-form-item>
        <el-form-item label-width="65px" label="序号" prop="num">
          <el-input class="ms-input" style="width:250px !important" maxlength="9" v-model.trim="msForm.num" @input="$msValidate.positiveInteger($data['msForm'], 'num')" :disabled="isEdit" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="65px" label="严重程度" v-if="isShow">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.seveLevel" placeholder="请选择" clearable :disabled="isEdit">
            <el-option v-for="item in seveLevelList" :key="item.key" :label="item.value" :value="item.key"></el-option>
          </el-select>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="性别" clearable v-if="isShow">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.sex" placeholder="请选择" :disabled="isEdit">
            <el-option label="全部" value=""></el-option>
            <el-option v-for="item in sexList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="65px" label="状态">
          <el-radio :disabled="isEdit" class="ms-radio" v-model="msForm.ifEnable" :label="false">停用</el-radio>
          <el-radio :disabled="isEdit" class="ms-radio" v-model="msForm.ifEnable" :label="true">启用</el-radio>
        </el-form-item>
        <el-form-item label-width="100px" label="是否慢病" v-if="isShow">
          <el-radio :disabled="isEdit" class="ms-radio" v-model="msForm.ifChronic" :label="false">否</el-radio>
          <el-radio :disabled="isEdit" class="ms-radio" v-model="msForm.ifChronic" :label="true">是</el-radio>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="医学解释" v-if="isShow" style="width:100% !important;">
          <el-input :disabled="isEdit" class="ms-textarea" style="width:700px !important;" type="textarea" v-model="msForm.medint" placeholder="请输入" :rows="6" resize="none"></el-input>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="常见原因" v-if="isShow" style="width:100% !important;">
          <el-input :disabled="isEdit" class="ms-textarea" type="textarea" v-model="msForm.comcau" placeholder="请输入" style="width:700px !important;" :rows="6" resize="none"></el-input>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="健康建议" v-if="isShow" style="width:100% !important;">
          <el-input :disabled="isEdit" class="ms-textarea" type="textarea" v-model="msForm.advice" placeholder="请输入" style="width:700px !important;" :rows="6" resize="none"></el-input>
        </el-form-item>
      </div>
    </el-form>
    <ms-headline title="匹配条件表达式" slotLayout="left" v-if="isShow">
      <div style="display:flex;flex:1;align-items:center; justify-content: space-between; padding-left:10px;font-size:12px;">
        <div @click="testScript" style="width: 200px; cursor: pointer">
          <div v-show="!isEdit && msForm.judgeExpression" style="display: flex;align-items: center;">
            <div class="icon select"></div>
            运行
          </div>
        </div>
        <insert-index @eventChange="eventInsertChange" v-show="!isEdit"></insert-index>
      </div>
    </ms-headline>
    <div class="expression-box" v-if="isShow">
      <div class="expression-content">
        <ms-scrollbar-y v-show="isEdit && msForm.judgeExpression" style="height:100%">
          <div>
            <pre><code v-el-hight-light  class="javascript language-javascript" id="js_code" v-html="msForm.judgeExpression"></code></pre>
          </div>
        </ms-scrollbar-y>
        <el-input ref="msTextarea" v-show="isEdit && !msForm.judgeExpression" class="ms-textarea" type="textarea" resize="none" disabled></el-input>
        <el-input ref="msTextarea" v-show="!isEdit" class="ms-textarea" type="textarea" v-model="msForm.judgeExpression" resize="none" @blur="blurEvent"></el-input>
      </div>
      <div class="tree-box">
        <config-search-index :only-key="onlyKey" ref="configSearchIndex" :is-dbclick="true" @dbclick="eventDbSelect" :menuList="isEdit ? [] : menuList" @menu-click="menuClick" :menuType="2"></config-search-index>
      </div>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import InsertIndex from './Index.vue'

import 'highlight.js/styles/solarized-light.css'
export default {
  name: 'SicknesInfoIndex',
  components: {
    InsertIndex
  },
  props: {
    isEdit: {
      type: Boolean,
      default: true
    },
    sicknesList: {
      type: Array,
      default: () => []
    },
    selectNode: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      msForm: {
        sicknesCode: '', //疾病编码
        upSicknesCode: '', //系统编码
        sicknesName: '', //疾病名称
        pyxName: '', //拼音
        seveLevel: '', //严重程度
        sex: '', //性别
        ifEnable: true, //是否启用
        medint: '', //医学解释
        comcau: '', //常见问题
        advice: '', //健康建议
        num: '',
        judgeExpression: '',
        ifChronic: false
      },
      rules: {
        sicknesCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入编码')
            },
            trigger: ['change', 'blur']
          }
        ],
        sicknesName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        pyxName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入拼音')
            },
            trigger: ['change', 'blur']
          }
        ],
        num: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入序号')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      menuList: [
        {
          label: '合格标记',
          icon: require('@/assets/ico/right-added.svg')
        },
        {
          label: '最大值',
          icon: require('@/assets/ico/right-added.svg')
        },
        {
          label: '最小值',
          icon: require('@/assets/ico/right-modify.svg')
        },
        {
          label: '临界最大值',
          icon: require('@/assets/ico/right-added.svg')
        },
        {
          label: '临界最小值',
          icon: require('@/assets/ico/right-modify.svg')
        },
        {
          label: '高低标记',
          icon: require('@/assets/ico/right-added.svg')
        }
      ],
      sexList: [],
      seveLevelList: [CodeEnum.SICK_LEVEL_HEAVY, CodeEnum.SICK_LEVEL_MIDDLE, CodeEnum.SICK_LEVEL_LOW],
      onlyKey: 'rid',
      isShow: false,
      blurIndex: null,
      sicknesbhkitmcombiList: []
    }
  },
  created() {
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_SEX.key, this.initSexList)
  },
  computed: {
    sicknesListArr() {
      const arr = this.sicknesList.filter(it => it.rid !== '0000' && it.sicknesCode !== this.msForm.upSicknesCode && it.sicknesCode !== this.selectNode.sicknesCode)
      return arr
    }
  },
  watch: {
    'msForm.upSicknesCode'(val) {
      if (val === '') {
        this.isShow = false
      } else {
        this.isShow = true
      }
    },
    'msForm.judgeExpression'(str) {
      this.filterProjectCode(str)
    },
    selectNode: {
      handler(newObj) {
        if (newObj.rid === '0000') {
          this.$msSystem.get(this.api + '/npe/getMaxSicknesCode-1', {}, true, true, res => {
            this.msForm = {
              sicknesCode: res.type !== '00' ? '' : res.maxCode, //疾病编码
              upSicknesCode: '', //系统编码
              sicknesName: '', //疾病名称
              pyxName: '', //拼音
              seveLevel: '', //严重程度
              sex: '', //性别
              ifEnable: true, //是否启用
              medint: '', //医学解释
              comcau: '', //常见问题
              advice: '', //健康建议
              num: res.type !== '00' ? '' : res.maxNum,
              judgeExpression: '',
              ifChronic: false
            }
            this.$nextTick(() => {
              this.$refs.msForm.clearValidate()
              this.$refs.sicknesNameInput.focus()
            })
            this.$emit('sourceData', { ...this.msForm })
            // if (res.type !== '00') {
            //   return this.$msSystem.message(res.mess, 'error')
            // }
          })
          return
        }
        this.getSicknesInfo()
      },
      deep: true
    }
  },
  methods: {
    eventInsertChange(label) {
      this.insertContentHanle(`「${label}」`)
    },
    //右键菜单点击
    menuClick(index, node, label) {
      if (this.isEdit) {
        return
      }
      this.insertContentHanle(`「${label}-${node.data.bhkitmName}:${node.data.bhkitmCode}」`)
    },

    // 测试脚本运行
    testScript() {
      // 脚本替换处理
      const scriptStr = this.handlerScriptReplace()
      if (!scriptStr && this.msForm.judgeExpression) return this.$msSystem.message('表达式运行报错！', 'error')
      try {
        const res = this.$msBases.scriptStr({}, scriptStr)
        this.$msSystem.message('表达式运行成功！', 'success')
      } catch (error) {
        this.$msSystem.message('表达式运行报错！', 'error')
      }
    },

    handlerScriptReplace() {
      const scriptStr = this.msForm.judgeExpression
      if (!scriptStr) return ''
      // 对脚本进行正则匹配得到包含「」的数组
      const formulaMatch = scriptStr.replace(/「.*?」/g, item => {
        let item1 = ''
        if (item) {
          item1 = item.replace('「', '').replace('」', '')
          if (item1.indexOf('「') !== -1) {
            item1 = '--'
          } else if (item1.indexOf(':') >= 0 && item1.split(':').length > 1 && item1.split(':')[1].trim() !== '') {
            item1 = 1
          } else {
            if (['骨导', '气导', '性别', '年龄', '婚姻状况'].includes(item1)) {
              item1 = 1
            } else {
              item1 = '--'
            }
          }
        }
        return item1
      })
      // 此时得到的脚本为没有特殊符号的脚本，如果有则代表有不完全匹配的情况。
      if (formulaMatch.indexOf('「') != -1 || formulaMatch.indexOf('」') != -1 || formulaMatch.indexOf('--') != -1) return ''
      return formulaMatch
    },

    //疾病保存
    save() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        if (this.msForm.judgeExpression) {
          const scriptStr = this.handlerScriptReplace()
          if (!scriptStr && this.msForm.judgeExpression) return this.$msSystem.message('表达式运行报错！', 'error')
          try {
            const res = this.$msBases.scriptStr({}, scriptStr)
          } catch (error) {
            return this.$msSystem.message('表达式运行报错！', 'error')
          }
        }
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/addOrModifyBasicSicknes-1',
          {
            ...this.msForm,
            rid: this.selectNode.rid === '0000' ? '' : this.selectNode.rid,
            sicknesbhkitmcombiList: this.sicknesbhkitmcombiList
          },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
            this.$msSystem.message(res.mess, 'success')
            this.$emit('reload', this.msForm.ifEnable ? { rid: res.rid } : null)
          }
        )
      })
    },
    //获取疾病详情
    getSicknesInfo() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBasicSicknes-1',
        {
          rid: this.selectNode.rid
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
          const obj = res.sicknes
          this.msForm.sicknesCode = obj.sicknesCode ? obj.sicknesCode : ''
          this.msForm.upSicknesCode = obj.upSicknesCode ? obj.upSicknesCode : ''
          this.msForm.sicknesName = obj.sicknesName ? obj.sicknesName : ''
          this.msForm.pyxName = obj.pyxName ? obj.pyxName : ''
          this.msForm.seveLevel = obj.seveLevel !== undefined ? obj.seveLevel : ''
          this.msForm.sex = obj.sex ? obj.sex : ''
          this.msForm.ifEnable = obj.ifEnable !== undefined ? obj.ifEnable : true
          this.msForm.medint = obj.medint ? obj.medint : ''
          this.msForm.comcau = obj.comcau ? obj.comcau : ''
          this.msForm.advice = obj.advice ? obj.advice : ''
          this.msForm.num = obj.num !== undefined ? obj.num : ''
          this.msForm.judgeExpression = obj.judgeExpression ? obj.judgeExpression : ''
          this.msForm.ifChronic = obj.ifChronic
          this.$emit('sourceData', { ...this.msForm })
          this.$nextTick(() => {
            this.$refs.msForm.clearValidate()
            if (this.msForm.upSicknesCode !== '') {
              this.getTreeDataList()
            }
          })
        }
      )
    },
    //获取性别列表
    initSexList(data) {
      this.sexList = data
    },
    //获取科室树形列表
    getTreeDataList() {
      this.$msSystem.get(this.api + '/npe/getDeptLeftList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.$refs.configSearchIndex.setDataList(res.deptList)
      })
    },
    //双击选中
    eventDbSelect(data) {
      if (this.isEdit || data.level !== 2 || !data.bhkitmName) {
        return
      }
      this.insertContentHanle(`「${data.bhkitmName}:${data.bhkitmCode}」`)
    },
    // 在指定光标位置插入内容
    insertContentHanle(text) {
      const str = this.msForm.judgeExpression
      this.msForm.judgeExpression = str.slice(0, this.blurIndex) + text + str.slice(this.blurIndex)
    },
    // 获取光标指定的位置blurIndex
    blurEvent(e) {
      this.blurIndex = e.srcElement.selectionStart
    },
    //过滤出计算公式中的编码
    filterProjectCode(str) {
      this.sicknesbhkitmcombiList = []
      const formulaMatch = str.match(/「.*?」/g)
      if (!formulaMatch) {
        this.sicknesbhkitmcombiList = []
        return
      }
      for (let i = 0, formulaMatchLen = formulaMatch.length; i < formulaMatchLen; i++) {
        // 替换特殊字符后找到数据中对应的bhkItmCode
        const item = formulaMatch[i].replace('「', '').replace('」', '')
        if (item.indexOf(':') >= 0) {
          const arr = item.split(':')
          if (arr.length > 0) {
            const val = arr[1].trim()
            if (val !== '' && !isNaN(Number(arr[1]))) {
              this.sicknesbhkitmcombiList.push({
                bhkitmCode: arr[1]
              })
            }
          }
        }
      }
    },
    //所属系统改变
    upSicknesCodeChange() {
      if (this.msForm.upSicknesCode === '') {
        this.isShow = false
        this.msForm.sex = '' //性别
        this.msForm.medint = '' //医学解释
        this.msForm.comcau = '' //常见问题
        this.msForm.advice = '' //健康建议
        this.msForm.num = ''
        this.msForm.judgeExpression = ''
      } else {
        this.isShow = true
        this.$nextTick(() => {
          this.getTreeDataList()
        })
      }
    },
    //疾病名称改变
    sicknesNameChange() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.sicknesName).toUpperCase()
    },
    pyxNameChange() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.pyxName).toUpperCase()
    }
  }
}
</script>

<style lang="less" scoped>
.sicknes-info-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 800px;
  height: 100%;
  min-height: 800px;
  .ms-form {
    padding: 8px;
  }
  /deep/ .ms-textarea {
    textarea {
      overflow-y: auto !important;
      &::-webkit-scrollbar {
        width: 0 !important;
        background: transparent !important;
      }
    }
  }
  .expression-box {
    display: flex;
    flex: 1;
    width: 100%;
    height: 0;
    .expression-content {
      box-sizing: border-box;
      flex: 1;
      width: 0;
      height: 100%;
      padding: 8px 12px;
      border-right: 1px solid #c6cfde;
      /deep/ .ms-textarea {
        width: 100% !important;
        height: 100% !important;
        textarea {
          height: 100% !important;
          overflow-y: auto !important;
          &::-webkit-scrollbar {
            width: 0 !important;
            background: transparent !important;
          }
        }
      }
    }
    .tree-box {
      width: 260px;
      height: 100%;
      /deep/ .config-search-index {
        background: transparent !important;
      }
      /deep/ .el-tree {
        background: transparent !important;
      }
    }
  }
  .icon {
    width: 17px;
    height: 17px;
    margin-right: 3px;
    &.select {
      background: url('../../../../assets/ico/ic_order.svg') center center no-repeat;
    }
  }
}
</style>
