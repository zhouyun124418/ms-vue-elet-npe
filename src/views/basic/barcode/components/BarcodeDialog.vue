<template>
  <div class="barcode-dialog-index">
    <el-dialog custom-class="ms-dialog standard-dialog" :title="title" width="960px" :visible.sync="dialogVisible" :close-on-click-modal="false" @open="dialogOpen" @close="dialogClose" v-el-drag top="5vh">
      <div class="content">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
          <div style="padding:8px 0 0 18px">
            <el-form-item label-width="72px" label="采集类型：" prop="collType">
              <el-select popper-class="ms-select-popper" style="width:219px !important" class="ms-select" v-model="msForm.collType" clearable placeholder="请选择" @change="collTypeChange">
                <el-option v-for="item in collType" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item style="margin-left:12px" label-width="72px" label="条码类型：">
              <el-radio class="ms-radio" v-model="msForm.ifCustom" :label="1">定制管</el-radio>
              <el-radio class="ms-radio" v-model="msForm.ifCustom" :label="0">普通管</el-radio>
            </el-form-item>
            <el-form-item v-if="generalShow" label-width="0" prop="idcode" style="margin-left:6px">
              <el-select popper-class="ms-select-popper" style="width:318px !important" class="ms-select" v-model="msForm.idcode" clearable placeholder="请选择">
                <el-option label="直接使用体检编号" value="0"></el-option>
                <el-option v-for="item in ruleList" :key="item.idcode" :label="item.ruleDesc" :value="item.idcode"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div style="display:flex;padding:0 0 0 18px">
            <el-form-item class="color-picker-item" v-if="colorShow" label-width="72px" prop="barColor" label="试管颜色：">
              <el-color-picker class="color-picker" v-model="msForm.barColor" :predefine="predefineColors" :show-alpha="false"></el-color-picker>
            </el-form-item>
            <el-form-item label-width="55px" prop="barCode" label="前缀：" v-if="!this.generalShow">
              <el-input style="width:93px !important" class="ms-input" v-model.trim="msForm.barCode" clearable placeholder="请输入" @input="barCodeChange"></el-input>
            </el-form-item>
            <!-- <el-form-item label-width="36px" label="状态:" style="margin-left:12px">
              <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="true">启用</el-radio>
              <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="false">停用</el-radio>
            </el-form-item> -->
            <el-form-item label-width="72px" prop="printNum" label="数量：" v-if="this.generalShow">
              <el-input style="width:75px !important" class="ms-input" v-model.trim="msForm.printNum" clearable placeholder="请输入"></el-input>
            </el-form-item>

            <el-form-item label-width="75px" prop="barFlag" label="条码标记: ">
              <el-input style="width:150px !important" class="ms-input" v-model.trim="msForm.barFlag" clearable placeholder="请输入" maxlength="30"></el-input>
            </el-form-item>
            <el-form-item label-width="75px" label="条码前缀: " v-if="this.generalShow">
              <el-input style="width:150px !important" class="ms-input" v-model.trim="msForm.barPrefix" clearable placeholder="请输入" maxlength="30"></el-input>
            </el-form-item>
          </div>
        </el-form>
        <div class="operate-box">
          <div class="operate-box-left">
            <ms-headline title="待选项目组合"></ms-headline>
            <div class="operate-box-filter">
              <el-input class="ms-input" v-model="keyWords" placeholder="关键词检索" clearable></el-input>
            </div>
            <div class="tree-box">
              <ms-scrollbar-y style="height:100%" v-if="treeDataList.length > 0">
                <el-tree class="ms-tree" :data="treeDataList" ref="projectTreeRef" node-key="rid" :default-expanded-keys="defaultCheckedKeys" :default-checked-keys="defaultCheckedKeys" :check-on-click-node="true" :props="defaultProps" show-checkbox :filter-node-method="filterNodeMethod" @check-change="nodeClick" :render-after-expand="false">
                  <div slot-scope="{ node, data }">
                    <div class="fater-node" v-if="node.level === 1">
                      {{ data.deptName }}
                      <i class="iconfont icon_op-Message-F" v-if="isShow(data)"></i>
                    </div>
                    <div class="child-node" :class="{ warning: data.ifNoConfigured }" v-if="node.level === 2">{{ data.bhkitmcombiName }}</div>
                  </div>
                </el-tree>
              </ms-scrollbar-y>
              <empty-index v-else style="margin-top: 50px !important" :type="2"></empty-index>
            </div>
          </div>
          <div class="operate-box-right">
            <ms-headline title="已选项目组合"></ms-headline>
            <div class="table-box">
              <el-table class="ms-table" height="100%" style="width: 100%;" row-key="rid" :data="tableDataList" border stripe>
                <template slot="empty">
                  <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
                </template>
                <el-table-column prop="bhkitmcombiName" label="项目组合" header-align="center" align="left"></el-table-column>
                <el-table-column prop="userNo" label="操作" width="55" header-align="center" align="center" :resizable="false">
                  <template slot-scope="scope">
                    <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)"></el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click.stop="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventSure">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'BarcodeDialog',
  components: {},
  props: {
    collType: {
      require: true,
      type: Array
    },
    ruleList: {
      require: true,
      type: Array
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      title: '',
      dialogVisible: false,
      generalShow: false,
      colorShow: false,
      selectRow: {},
      msForm: {
        rid: '',
        collType: '',
        barCode: '',
        barColor: '',
        printNum: 1,
        // ifEnable: true,
        ifCustom: 1,
        ifBhkcode: '', //是否直接使用体检编号
        idcode: '', //条码规则
        combinationList: [],
        barFlag: '',
        barPrefix: ''
      },
      treeDataList: [],
      tableDataList: [],
      defaultCheckedKeys: [],
      defaultProps: {
        children: 'combinationList',
        label: 'deptName'
      },
      keyWords: '',
      rules: {
        collType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        idcode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择规则')
            },
            trigger: ['change', 'blur']
          }
        ],
        barCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入前缀')
            },
            trigger: ['change', 'blur']
          },

          {
            validator: (r, v, callback) => {
              const reg = /[^a-zA-Z]/
              if (reg.test(v)) {
                return callback(new Error('请输入字母'))
              }
              callback()
            },
            trigger: ['change', 'blur']
          }
        ],
        barColor: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择颜色')
            },
            trigger: ['change', 'blur']
          }
        ],
        barPrefix: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ],
        printNum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择数量')
            },
            trigger: ['change', 'blur']
          },
          {
            validator: (r, v, callback) => {
              if (!isNaN(parseInt(v)) && parseInt(v) > 0 && (v + '').indexOf('.') === -1) {
                callback()
              } else {
                callback(new Error('请输入大于0的整数'))
              }
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      predefineColors: ['#FB040C', '#0408FB', '#F1F506', '#F18C8C', '#DB29F2', '#10F213', '#2AD5C9', '#220404', '#0FCAEF', '#FF8C00']
    }
  },
  watch: {
    //监视采样类型
    'msForm.collType': {
      handler(val) {
        if (!val) return
        if (val === '10140002') {
          this.colorShow = true
        } else {
          this.colorShow = false
        }
        this.getProjectList()
      }
    },
    //是否定制管
    'msForm.ifCustom': {
      handler(val) {
        if (val) {
          this.generalShow = false
        } else {
          this.generalShow = true
        }
      }
    },
    'msForm.idcode': {
      handler(val) {
        if (val === '0') {
          this.msForm.ifBhkcode = true
        } else {
          this.msForm.ifBhkcode = false
        }
      }
    },
    keyWords(newValue) {
      this.$refs['projectTreeRef'] && this.$refs['projectTreeRef'].filter(newValue)
    }
  },
  computed: {},
  methods: {
    // 父项是否显示图标
    isShow(data) {
      let arr = []
      if (data.combinationList.length > 0) {
        arr = data.combinationList.filter(item => item.ifNoConfigured)
      }
      return arr.length
    },
    //获取组合项目
    getProjectList() {
      this.$msSystem.get(
        this.api + '/npe/getBarCodeCollConfiguration-1',
        {
          rid: this.msForm.rid,
          collType: this.msForm.collType
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          res.deptCombinationList.forEach(item => this.addTarget(item))
          res.deptCombinationList.forEach(item => this.addDisabled(item))
          res.deptCombinationList.forEach(item => {
            if (item.combinationList) {
              const arr = item.combinationList.filter(it => !it.disabled)
              if (arr.length === 0) {
                this.$set(item, 'disabled', true)
              } else {
                this.$set(item, 'disabled', false)
              }
            } else {
              this.$set(item, 'disabled', true)
            }
          })
          // if (res.ifCustom !== undefined) {
          //   this.customDisabled = true
          //   this.$set(this.msForm, 'ifCustom', Number(res.ifCustom))
          // } else {
          //   this.customDisabled = false
          // }
          this.treeDataList = []
          this.treeDataList = res.deptCombinationList
          if (this.msForm.combinationList.length > 0) {
            //回显
            this.$nextTick(() => {
              this.$refs.projectTreeRef.setCheckedNodes(this.msForm.combinationList)
              this.tableDataList = this.$refs.projectTreeRef && this.$refs.projectTreeRef.getCheckedNodes(true)
            })
          }
        }
      )
    },
    //采集类型切换
    collTypeChange(val) {
      this.msForm = {
        collType: val,
        barCode: '',
        barColor: '',
        printNum: 1,
        barFlag: '',
        // ifEnable: true,
        ifCustom: 1,
        ifBhkcode: '', //是否直接使用体检编号
        idcode: '', //条码规则
        combinationList: [],
        barPrefix: ''
      }
      this.keyWords = ''
      this.treeDataList = []
      this.tableDataList = []
      this.selectRow = {}
      this.$nextTick(() => {
        this.$refs.msForm && this.$refs.msForm.clearValidate()
      })
    },
    //添加标红
    addTarget(item) {
      if (!item.combinationList) {
        if (item.ifNoConfigured) {
          item.target = true //未配置
          item.flag = true //颜色切换
        } else {
          item.target = false //已配置
        }
        return
      }
      item.combinationList.forEach(it => this.addTarget(it))
    },
    //禁用选项
    addDisabled(item) {
      if (!item.combinationList) {
        if (!item.target) {
          this.$set(item, 'disabled', true)
        } else {
          this.$set(item, 'disabled', false)
        }
        return
      }
      item.combinationList.forEach(it => this.addDisabled(it))
    },
    //保存
    eventSure() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        this.msForm.combinationList = []
        this.tableDataList.forEach(item => {
          this.msForm.combinationList.push({
            rid: item.rid
          })
        })
        if (this.msForm.combinationList.length === 0) {
          return this.$msSystem.message('请选择项目组合!', 'warning')
        }
        this.$msSystem.postJson(this.api + '/npe/addOrModifyBarcode-1', this.msForm, true, true, res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$msSystem.message(res.mess, 'success')
          this.$emit('eventRefresh')
          this.dialogVisible = false
        })
      })
    },
    //弹窗打开
    dialogOpen() {
      if (Object.keys(this.selectRow).length > 0) {
        if (this.selectRow.ifBhkcode) {
          this.selectRow.idcode = '0'
        }
        this.selectRow.ifCustom = this.selectRow.ifCustom ? 1 : 0
        this.msForm = { ...this.selectRow }
      }
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    //弹窗关闭
    dialogClose() {
      this.msForm = {
        collType: '',
        barCode: '',
        barColor: '',
        printNum: 1,
        // ifEnable: true,
        ifCustom: 1,
        barFlag: '',
        ifBhkcode: '', //是否直接使用体检编号
        idcode: '', //条码规则
        combinationList: [],
        barPrefix: ''
      }
      this.keyWords = ''
      this.treeDataList = []
      this.tableDataList = []
      this.selectRow = {}
      this.$refs.msForm && this.$refs.msForm.clearValidate()
    },
    // 树形节点过滤
    filterNodeMethod(query, data) {
      if (query === undefined || query === null || query === '') return true
      return (data.deptName && data.deptName.indexOf(query) !== -1) || (data.bhkitmcombiName && data.bhkitmcombiName.indexOf(query) !== -1) || (data.pyxName && data.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1)
    },
    // 节点点击
    nodeClick(data) {
      if (data.combinationList && data.combinationList.length == 0) {
        return
      }
      if (data.ifNoConfigured !== undefined && data.target && data.flag) {
        data.ifNoConfigured = !data.ifNoConfigured
      } else {
        data.ifNoConfigured = false
      }
      this.tableDataList = this.$refs.projectTreeRef && this.$refs.projectTreeRef.getCheckedNodes(true)
    },

    //前缀转大写
    barCodeChange() {
      if (this.msForm.barCode !== '') {
        this.msForm.barCode = this.msForm.barCode.toUpperCase()
      }
    },
    // 删除
    deleteFul(row) {
      this.$refs.projectTreeRef && this.$refs.projectTreeRef.setChecked(row, false, true)
      this.tableDataList = this.$refs.projectTreeRef && this.$refs.projectTreeRef.getCheckedNodes(true)
    }
  }
}
</script>

<style lang="less" scoped>
.content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  /deep/.color-picker {
    height: 28px;
    .el-color-picker__trigger {
      width: 72px;
      height: 28px;
      border: 1px solid #a8b6cd !important;
      box-shadow: 0 1px 1px 0 rgba(199, 212, 233, 0.8), 0 1px 2px 0 rgba(49, 94, 168, 0.3) inset;
    }
  }
  /deep/.ms-form {
    .is-error {
      .el-color-picker__trigger {
        border: 1px solid #ff404f !important;
      }
    }
  }
  /deep/.color-picker-item {
    .el-form-item__error {
      margin-top: -10px !important;
    }
  }
  // /deep/ .el-tree {
  //   // 不可全选样式
  //   .el-tree-node {
  //     .is-leaf + .el-checkbox .el-checkbox__inner {
  //       display: inline-block;
  //     }
  //     .el-checkbox .el-checkbox__inner {
  //       display: none;
  //     }
  //   }
  // }
  .operate-box {
    display: flex;
    flex: 1;
    height: 0;
    border-top: 1px solid #c6cfde;
    &-filter {
      width: 100%;
      padding: 8px 12px;
      border-bottom: 1px solid #c6cfde;
      .ms-input {
        width: 100% !important;
      }
    }
    &-left {
      display: flex;
      flex-direction: column;
      width: 260px;
      background: #f2f7f9 !important;
      border-right: 1px solid #c6cfde;
      .tree-box {
        flex: 1;
        height: 0;
        .fater-node,
        .child-node {
          font-size: 12px;
          color: #000;
        }
        .fater-node {
          display: flex;
          align-items: center;
          i {
            margin-left: 3px;
            color: #ff404f;
          }
        }
        .child-node {
          &.warning {
            color: #ff404f;
          }
        }
      }
    }
    &-right {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      .table-box {
        flex: 1;
        width: 100%;
        height: 0;
        background: rgba(242, 247, 249);
        .ms-table {
          /deep/ .el-table__body {
            tr:last-of-type td {
              border-bottom: 1px solid #e3e7ed !important;
            }
          }
        }
      }
    }
  }
}
</style>
