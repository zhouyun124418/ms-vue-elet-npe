<template>
  <!-- 收费项目维护 -->
  <div class="basic-charge-index">
    <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @xz="add" @xg="update" @eventExit="eventExit"></action-index>
    <div class="container">
      <div class="left">
        <ms-headline title="收费类别"></ms-headline>
        <div class="search">
          <div class="searchitem">
            <el-input class="ms-input ms-input-append-button searchbtn" v-model="input" placeholder="搜索关键词" clearable>
              <el-button slot="append" icon="el-icon-search"></el-button>
            </el-input>
          </div>
          <div class="lefttree">
            <ms-scrollbar-y style="width:268px;height: 100%;">
              <el-tree class="ms-tree filter-tree" :data="dataTree" node-key="rid" :props="defaultProps" default-expand-all ref="tree" :highlight-current="true" @node-click="handleNodeClick"></el-tree>
            </ms-scrollbar-y>
          </div>
        </div>
      </div>
      <div class="right">
        <ms-headline title="收费项目"></ms-headline>
        <div class="content">
          <!-- <div class="searchitem">
            <el-input class="ms-input ms-input-append-button searchbtn" v-model="searchStr" @keyup.enter.native="searchData" placeholder="关键词检索" :disabled="isDisabled" clearable>
              <el-button slot="append" icon="el-icon-search" @click="searchData"></el-button>
            </el-input>
          </div> -->
          <div class="contenttable">
            <div class="container">
              <div class="tablebox">
                <el-table class="ms-table" ref="table" style="width:100%" height="100%" row-key="rid" :data="datalist" highlight-current-row border stripe @row-click="rowclick">
                  <template slot="empty">
                    <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                  </template>
                  <!-- 序号 -->
                  <el-table-column prop="num" label="序号" width="60" header-align="center" align="left" :show-overflow-tooltip="true"></el-table-column>
                  <!-- 收费项目 -->
                  <el-table-column prop="chgitmName" label="收费项目" width="350" header-align="center" align="left" :show-overflow-tooltip="true"></el-table-column>
                  <!-- 金额 -->
                  <el-table-column prop="amouMoney" label="金额" width="120" header-align="center" align="center"></el-table-column>
                  <!-- 收费类别 -->
                  <el-table-column prop="codeName" label="收费类别" header-align="center" align="center"></el-table-column>
                  <!-- 停用 -->
                  <el-table-column label="停用" width="55" header-align="center" align="center" :resizable="false">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifEnable" :disabled="ifOut" @change="checkboxchange(scope.row)"></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- 非体检费 -->
                  <el-table-column label="非体检费" width="90" header-align="center" align="center" :resizable="false">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifMefee" :disabled="ifOut" @change="checkboxchange(scope.row)"></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- 备注 -->
                  <el-table-column prop="rmk" label="备注" header-align="center" align="left" :resizable="false" :show-overflow-tooltip="true"></el-table-column>
                  <!-- 操作 -->
                  <el-table-column prop="" label="操作" width="55" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click.prevent="deleteBhkItmRow(scope.row)" :disabled="ifOut"></el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
            <div class="pagebox" style="height:32px;">
              <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
                <span>查询到 {{ total }} 条记录</span>
              </el-pagination>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 新增修改弹窗 -->
    <el-dialog class="dialog" custom-class="ms-dialog" :title="title + '收费项目'" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" v-el-drag top="5vh">
      <div class="dialogcontainer">
        <el-form class="ms-form" key="msForm" ref="msForm" label-width="70px" label-position="right" :model="msForm" :inline="true" :rules="rules">
          <div style="padding-top:8px">
            <!-- 序号 -->
            <el-form-item label="序号" prop="num">
              <el-input class="ms-input" v-model="msForm.num" maxlength="11" @input="numchange" clearable></el-input>
            </el-form-item>
            <!-- 收费项目 -->
            <el-form-item label="收费项目" prop="chgitmName">
              <el-input class="ms-input" v-model="msForm.chgitmName" @input="chgitmNameChange" clearable></el-input>
            </el-form-item>
            <!--拼音简写-->
            <el-form-item label="拼音简写" prop="pyxName">
              <el-input class="ms-input" style="width:100px!important;" v-model="msForm.pyxName" clearable></el-input>
            </el-form-item>
            <!-- 金额 -->
            <el-form-item label="金额" label-width="40px" prop="amouMoney">
              <el-input class="ms-input" style="width:106px!important;" v-model="msForm.amouMoney" @input="$msValidate.number($data['msForm'], 'amouMoney', 7, 2, 0)" clearable></el-input>
            </el-form-item>
          </div>

          <div>
            <!-- 收费类别 -->
            <el-form-item label="收费类别" prop="chgCode">
              <ms-select-simple ref="chargetype" codeTypeCode="1015" @eventSimpleCodeChange="eventSimpleCodeChange"></ms-select-simple>
            </el-form-item>
            <el-form-item label="收费编码" prop="chgitmCode">
              <el-input class="ms-input" v-model="msForm.chgitmCode" clearable></el-input>
            </el-form-item>
            <!-- 行政科室 -->
            <el-form-item label="行政科室" prop="fkByAdminDeptId.rid">
              <el-select class="ms-select" popper-class="ms-select-popper" style="width: 256px !important;" v-model="msForm.fkByAdminDeptId.rid" placeholder="请选择" clearable>
                <el-option v-for="item in fkByAdminDeptIdList" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div>
            <!-- 状态 -->
            <el-form-item label="状态">
              <el-radio-group v-model="msForm.ifEnable">
                <el-radio class="ms-radio" :label="true">启用</el-radio>
                <el-radio class="ms-radio" :label="false">停用</el-radio>
              </el-radio-group>
            </el-form-item>
            <!-- 体检费 -->
            <el-form-item label="体检费" prop="ifMefee" label-width="128px">
              <el-radio-group v-model="msForm.ifMefee">
                <el-radio class="ms-radio" :label="true">是</el-radio>
                <el-radio class="ms-radio" :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </div>

          <div>
            <!-- 备注 -->
            <el-form-item label="备注" prop="rmk">
              <el-input class="ms-input" style="width:736px!important;" v-model="msForm.rmk"></el-input>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="bhkItmCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
      </span>
    </el-dialog>
    <!-- 删除弹窗 -->
    <div class="deleteDialog">
      <el-dialog custom-class="ms-dialog" title="删除收费项目" width="30%" :visible.sync="dialogVisible" :close-on-click-modal="false">
        <div style="display:flex;align-items:center;padding: 20px;margin-left:55px;font-size:12px;color:#202937;">
          <i class="iconfont icon_td-Reconfirm-F" style="padding-right:8px;font-size:46px;color:#1890ff;"></i>
          <span>是否确认删除？</span>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="deleteRow">确认</el-button>
        </span>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'BasicChargeIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: 'c7c1ae1cfbeb0c17',
      layoutActionList: [
        { name: 'xz', chineseaname: '新增', ico: require('@/assets/ico/ic_xinzeng.png'), disabled: false },
        { name: 'xg', disabled: true }
      ],
      input: '',
      dataTree: [],
      defaultProps: {
        label: 'codeName'
      },
      searchStr: '',
      isDisabled: true,
      datalist: [],
      msForm: {
        rid: '',
        num: '',
        chgitmName: '',
        pyxName: '',
        chgitmCode: '',
        amouMoney: '',
        chgCode: '',
        ifEnable: true,
        ifMefee: true,
        fkByAdminDeptId: {
          rid: ''
        },
        rmk: ''
      },
      rules: {
        num: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入序号')
            },
            trigger: ['change', 'blur']
          }
        ],
        chgitmName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入项目名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        amouMoney: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入金额')
            },
            trigger: ['change', 'blur']
          }
        ],
        chgCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择收费类别')
            },
            trigger: ['change', 'blur']
          }
        ],
        pyxName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入拼音简写')
            },
            trigger: ['change', 'blur']
          }
        ],
        'fkByAdminDeptId.rid': [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择行政科室')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      title: '新增',
      itemVisible: false,
      fkByAdminDeptIdList: [],
      currentPage: 1,
      pageSize: 25,
      total: 0,
      dialogVisible: false,
      checkedrow: null,
      ifOut: false
    }
  },
  methods: {
    getChgTypeList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/findChgTypeList-1', { searchStr: this.input }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type != '00') return this.$msSystem.message(data.mess, 'error')
        this.dataTree = data.tsSimpleCodeExpList
      })
    },
    // 新增
    add() {
      this.title = '新增'
      this.$msSystem.get(
        this.api + '/npe/getChgitmMaxCode-1',
        {},
        true,
        true,
        res => {
          this.msForm.chgitmCode = res.type !== '00' ? '' : res.chgitmCode
        },
        () => {}
      )
      this.itemVisible = true
      this.isAdd = true
      this.$nextTick(() => {
        this.$refs.chargetype.setEchoCodeNo()
        this.$refs.msForm.resetFields()
        this.msForm.rid = ''
      })
    },
    // 修改
    update() {
      this.title = '修改'
      this.itemVisible = true
      this.isAdd = false

      // 数据回显
      this.$nextTick(() => {
        const { rid, num, fkByAdminDeptId, chgitmName, pyxName, amouMoney, chgCode, chgitmCode, ifEnable, ifMefee, rmk } = this.checkedrow
        this.msForm.rid = rid
        this.msForm.num = num
        this.msForm.fkByAdminDeptId = fkByAdminDeptId
        this.msForm.chgitmName = chgitmName
        this.msForm.pyxName = pyxName
        this.msForm.amouMoney = amouMoney
        this.msForm.chgCode = chgCode
        this.msForm.chgitmCode = chgitmCode
        this.msForm.ifEnable = !ifEnable
        this.msForm.ifMefee = !ifMefee
        this.msForm.rmk = rmk
        this.$refs.chargetype.setEchoCodeNo(chgCode)
      })
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 过滤
    filterNode(value, data) {
      if (!value) return true
      return data.codeName.indexOf(value) !== -1 || data.pyxName.indexOf(value.toUpperCase()) !== -1
    },
    // 点击树节点
    handleNodeClick(node) {
      this.currentNode = node
      this.currentPage = 1
      this.codeName = node.codeName
      this.codeNo = node.codeNo
      this.isDisabled = false
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/findChgitmList-1', { searchStr: this.input, chgCode: node.codeNo, currentPage: this.currentPage }, true, true, this.setData, this.onError)
    },
    getNumber(node) {
      this.$msSystem.get(this.api + '/npe/findChgitmList-1', { searchStr: this.input, chgCode: node, currentPage: 1 }, true, true, res => {
        this.msForm.num = res.chgitmCount
      })
    },
    setData(data) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        data.chgitmList.forEach(obj => {
          obj.codeName = this.codeName
          obj.ifEnable = !obj.ifEnable
          obj.ifMefee = !obj.ifMefee
        })
        this.total = data.chgitmCount
        this.datalist = data.chgitmList
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    // 点击表格所在行
    rowclick(e) {
      if (this.ifOut) return
      this.layoutActionList[1].disabled = false
      this.checkedrow = e
    },
    // 点击停用/非体检费复选框
    checkboxchange(row) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msApiCache.currencyCacheClear(this, CodeEnum.CHARGE_PROJECT_NO_DETAIL.key)
      this.$msApiCache.currencyCacheClear(this, CodeEnum.CHARGE_PROJECT.key)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyChgitm-1',
        { ...row, ifMefee: !row.ifMefee, ifEnable: !row.ifEnable },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
          } else {
            this.$msSystem.message(data.mess, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.onError
      )
    },
    //获取收费类别
    eventSimpleCodeChange() {
      const str = this.$refs.chargetype.getSimpleCode()
      this.checkedRid = str.rid
      this.checkedNode = str
      this.msForm.chgCode = str && str.codeNo
    },
    // 切换分页
    currentChange(currentpage) {
      this.currentPage = currentpage
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/findChgitmList-1', { searchStr: this.input, chgCode: this.codeNo, currentPage: this.currentPage }, true, true, this.setData, this.onError)
    },
    chgitmNameChange(e) {
      this.msForm.pyxName = this.$msBases.pyCamelChars(e)
    },
    // 取消
    bhkItmCancel() {
      this.itemVisible = false
    },
    // 确认
    bhkItmConfirm() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msApiCache.currencyCacheClear(this, CodeEnum.CHARGE_PROJECT_NO_DETAIL.key)
          this.$msApiCache.currencyCacheClear(this, CodeEnum.CHARGE_PROJECT.key)
          this.$msSystem.postJson(
            this.api + '/npe/addOrModifyChgitm-1',
            this.msForm,
            true,
            true,
            data => {
              if (data.type === '00') {
                this.$store.commit('ROUTER_LOADING', false)
                if (this.msForm.chgCode == this.checkedrow?.chgCode) {
                  this.checkedrow = JSON.parse(JSON.stringify(this.msForm))
                  this.$msSystem.get(this.api + '/npe/findChgitmList-1', { searchStr: this.input, chgCode: this.codeNo, currentPage: this.currentPage }, true, true, this.setData, this.onError)
                } else {
                  this.checkedrow = null
                  this.$nextTick(() => {
                    this.$refs.tree.setCurrentKey(this.checkedRid)
                    this.handleNodeClick(this.checkedNode)
                    this.$refs.table.setCurrentRow()
                  })
                }
                this.itemVisible = false
              } else {
                this.$store.commit('ROUTER_LOADING', false)
                this.$msSystem.message(data.mess, 'error')
              }
            },
            this.onError
          )
        }
      })
    },
    numchange(v) {
      const value = v.replace(/[^\d]/g, '') // 只能输入数字和.
      this.msForm.num = value
    },
    agreeAmountchange(v) {
      let value = v.replace(/[^\d.]/g, '') // 只能输入数字和.
      value = value.replace(/^\./g, '') //第一个字符不能是.
      value = value.replace(/\.{2,}/g, '.') // 不能连续输入.
      value = value.replace(/(\.\d+)\./g, '$1') // .后面不能再输入.
      value = value.replace(/^0+(\d)/, '$1') // 第一位0开头，0后面为数字，则过滤掉，取后面的数字
      value = value.replace(/(\d{15})\d*/, '$1') // 最多保留15位整数
      value = value.replace(/(\.\d{2})\d*/, '$1') // 最多保留2位小数
      this.msForm.amouMoney = value
    },
    // 删除
    deleteBhkItmRow(row) {
      this.dialogVisible = true
      this.currentRid = row.rid
    },
    deleteRow() {
      this.$store.commit('ROUTER_LOADING', true)
      if (this.datalist.length == 1) {
        this.currentPage = this.currentPage - 1
      }
      this.$msSystem.get(
        this.api + '/npe/deleteChgitm-1',
        { rid: this.currentRid },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.dialogVisible = false
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(data.mess, 'success')
            this.searchData()
          } else {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    searchData() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/findChgitmList-1', { searchStr: this.input, chgCode: this.codeNo, currentPage: this.currentPage }, true, true, this.setData, this.onError)
    }
  },
  watch: {
    'msForm.chgCode'(val) {
      if (!this.isAdd) return
      if (val == '') {
        this.msForm.num = ''
      } else {
        this.getNumber(val)
      }
    },
    input(val) {
      if (this.time) {
        return
      }
      this.time = setTimeout(() => {
        this.getChgTypeList()
        this.time = null
      }, 500)
    },
    checkedrow: {
      handler(val) {
        if (val) {
          this.layoutActionList[1].disabled = false
        } else {
          this.layoutActionList[1].disabled = true
        }
      }
    }
  },
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
    if (this.ifOut) return Tools.disabledLayoutActionBtn(this.layoutActionList)
  },
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    //获取收费类别
    // this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_CHARGE_CODE.key, success => {
    //   success.forEach(obj => {
    //     obj.pyxName = this.$msBases.pyCamelChars(obj.codeName)
    //   })
    //   console.log('success', success)
    //   this.dataTree = success
    // })

    this.getChgTypeList()

    this.$store.commit('ROUTER_LOADING', true)
    this.$msSystem.get(
      this.api + '/npe/getAdminDeptOpList-1',
      {},
      true,
      true,
      data => {
        if (data.type === '00') {
          this.$store.commit('ROUTER_LOADING', false)
          this.fkByAdminDeptIdList = data.adminDeptList
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
      },
      this.onError
    )
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
/deep/.el-table__body tr:last-of-type td {
  // border-bottom: 1px solid #e3e7ed !important;
}
.basic-charge-index {
  width: 100%;
  height: 100%;
  .container {
    display: flex;
    width: 100%;
    height: 100%;
    .left {
      width: 261px;
      // flex-shrink: 0;
      .search {
        height: 100%;
        border-right: 1px solid #d1d6df;
        .searchitem {
          border-bottom: 1px solid #d1d6df;
          .searchbtn {
            width: 237px !important;
            margin: 8px 0 8px 12px;
          }
        }
        .lefttree {
          height: calc(100% - 130px);
          margin-left: -8px;
        }
      }
      .ms-tree /deep/.el-tree-node.is-current > .el-tree-node__content {
        background: rgba(255, 212, 121, 1) !important;
        box-shadow: 0 1px 0 rgba(245, 247, 251, 1) !important;
      }
    }
    .right {
      display: flex;
      flex: 1;
      flex-direction: column;
      .content {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: calc(100% - 100px);
        .searchitem {
          border-bottom: 1px solid #d1d6df;
          .searchbtn {
            width: 466px !important;
            margin: 8px 0 8px 12px;
          }
        }
        .contenttable {
          // position: relative;
          // overflow: scroll;
          display: flex !important;
          flex: 1;
          flex-direction: column !important;
          .container {
            position: relative;
            flex: 1;
            height: 0;
            .tablebox {
              position: absolute;
              width: 100%;
              height: 100%;
            }
          }
          // .pagebox {
          //   position: absolute;
          //   bottom: 100px;
          // }
        }
      }
    }
  }
  .dialogcontainer {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    /deep/ input::-webkit-inner-spin-button {
      appearance: none !important;
    }
    /deep/ input[type='number'] {
      appearance: textfield !important;
    }
  }
  .deleteDialog {
    /deep/.el-dialog {
      position: absolute;
      top: 50%;
      left: 50%;
      display: flex;
      flex-direction: column;
      max-width: calc(100% - 30px);
      max-height: calc(100% - 30px);
      margin: 0 !important;
      transform: translate(-50%, -50%);
    }
  }
}
</style>
<style>
.el-tooltip__popper {
  max-width: 60%;
}
</style>
