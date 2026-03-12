<template>
  <el-dialog v-el-drag custom-class="ms-dialog standard-dialog" top="5vh" title="标准配置" width="80%" :visible.sync="dialogVisible" @close="closedialog" @open="opendialog" :close-on-click-modal="false">
    <el-form class="ms-form" ref="msForm" label-width="80px" label-position="right" :rules="rules" :model="msForm" :inline="true">
      <div class="standardconfiguration-index-form">
        <el-form-item label="对照类型">
          <ms-select-business ref="dockpfContTypeRef" @eventChange="dockpfContTypeChange" dataPyxNameFiled="value" dataKeyField="key" dataLabelField="value" :disabled="ifAdd === 1" :clearable="false"></ms-select-business>
        </el-form-item>
        <span v-show="msForm.contType == '1'">
          <el-form-item label="类型编码">
            <ms-select-business ref="typeCodeRef" @eventChange="typeCodeChange" dataPyxNameFiled="codeTypeName" dataKeyField="codeTypeCode" dataLabelField="codeTypeName" :disabled="ifAdd === 1" :clearable="false"></ms-select-business>
          </el-form-item>
        </span>
        <el-button class="ms-button ms-button-secondary-28" style="margin-left:43px;" @click="importstandards">导入标准</el-button>
        <el-button class="ms-button ms-button-secondary-28" :disabled="codeDescList.length === 0 || (~~msForm.contType === 23 && codeDescList.length === sourceList.length)" @click="addstandards(1)">新增</el-button>
      </div>
      <div class="standardconfiguration-index-tip">
        <el-input class="ms-input ms-input-append-button" v-model="msForm.nameLike" placeholder="请输入关键词" @keyup.enter.native="eventSearch" clearable style="width:650px !important">
          <el-button slot="append" icon="el-icon-search" @click="eventSearch"></el-button>
        </el-input>
      </div>
      <div class="standardconfiguration-index-table">
        <el-table ref="msTable" class="ms-table" style="width: 100%;" :data="msForm.dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList2, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" height="100%" :row-style="{ height: '36px' }" @row-click="rowclick" :row-class-name="rowclass" :span-method="tableSpanMethod">
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList2" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
            <template slot-scope="scope">
              <template v-if="header.prop === 'operation'">
                <div class="table-action">
                  <el-button class="ms-button ms-button-sign-plus-20" icon="el-icon-circle-plus-outline" @click.native.stop="addstandards(2, scope)"></el-button>
                  <el-button class="ms-button ms-button-sign-remove-20" icon="el-icon-remove-outline" @click.native.stop="delstandards(scope)"></el-button>
                </div>
              </template>
              <!-- 对照说明 -->
              <template v-else-if="header.prop === 'codeDesc'" slot-scope="scope">
                <el-form-item style="width:100%!important;" :prop="~~msForm.contType !== 23 ? `dataList.${scope.$index}.code` : `dataList.${scope.$index}.bhkitmCode`" :rules="checkedIndex == scope.$index ? rules.cascader : null">
                  <ms-cascader-area v-show="scope.row.isAdd && msForm.contType == 17 && checkedIndex === scope.$index" class="cascader-area" :ref="`msCascaderAreaRef${scope.$index}`" innerWidth="100%" zoneCode12From="000000000000" zoneTypeMax="1" zoneTypeMin="4" :clearable="true" :disabled="ifAdd === 1 && !scope.row.isAdd" placeholder="请选择" @change="eventAreaChange(scope)"></ms-cascader-area>
                  <ms-select-business v-show="scope.row.isAdd && !['4', '5', '6', '17'].includes(msForm.contType) && (checkedIndex === scope.$index || (~~msForm.contType === 23 && contTypeIndex === scope.$index))" innerWidth="100%" :ref="`codeDescRef${scope.$index}`" @eventChange="codeDescChange(scope)" dataPyxNameFiled="value" dataKeyField="key" dataLabelField="value" :disabled="ifAdd === 1 && !scope.row.isAdd" :clearable="false"></ms-select-business>
                  <my-select-business v-show="scope.row.isAdd && ['4', '5', '6'].includes(msForm.contType) && (checkedIndex === scope.$index || (~~msForm.contType === 23 && contTypeIndex === scope.$index))" innerWidth="100%" :ref="`mycodeDescRef${scope.$index}`" @eventChange="mycodeDescChange(scope)" dataPyxNameFiled="value" dataKeyField="key" dataLabelField="value" :disabled="ifAdd === 1 && !scope.row.isAdd" :clearable="false" @reLoad="reLoad"></my-select-business>
                  <span v-show="!scope.row.isAdd || (~~msForm.contType !== 23 && checkedIndex !== scope.$index) || (~~msForm.contType === 23 && contTypeIndex !== scope.$index)" style="font-size: 12px;">{{ ~~msForm.contType !== 23 ? scope.row[header.prop] : scope.row.bhkitmName }}</span>
                </el-form-item>
              </template>
              <!-- 标准编码 项目描述编码-->
              <template v-else-if="header.prop === 'code'" slot-scope="scope">
                <span v-if="~~msForm.contType !== 23">{{ scope.row.code }}</span>
                <span v-if="scope.row.resultDesc && scope.row.itmrsldscCode">{{ scope.row.resultDesc }}-{{ scope.row.itmrsldscCode }}</span>
              </template>
              <!-- 对照编码 -->
              <template v-else-if="header.prop === 'contCode'">
                <el-form-item
                  style="width:100%!important;"
                  :prop="`dataList.${scope.$index}.contCode`"
                  :rules="[
                    {
                      required: true,
                      validator: (rule, value, callback) => {
                        return $msValidate.message(rule, value, callback, '请输入对照编码')
                      },
                      trigger: ['change', 'blur']
                    }
                  ]"
                >
                  <el-input class="ms-input" style="width:100%!important;" v-model.trim="scope.row.contCode" placeholder="请输入关键词" clearable></el-input>
                </el-form-item>
              </template>
              <!-- 对照名称 -->
              <template v-else-if="header.prop === 'contName'">
                <el-form-item style="width:100%!important;" :prop="`dataList.${scope.$index}.contName`">
                  <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.contName" placeholder="请输入关键词" clearable></el-input>
                </el-form-item>
              </template>
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList2, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import MySelectBusiness from '@/views/basic/interfacestandard/components/MySelectBusiness.vue'
export default {
  name: '',
  components: { MySelectBusiness },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      ifAdd: 0,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      checkedIndex: null,
      contTypeIndex: null,
      msForm: {
        contType: '',
        typeCode: '',
        dockpfId: null,
        dataList: [],
        nameLike: ''
      },
      rules: {
        cascader: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择对照说明')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      // 列选项数组
      tableHeaderList2: [
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'codeDesc', label: '对照说明', width: '300', minWidth: '300', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'code', label: '标准编码', width: '300', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'contCode', label: '对照编码', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'contName', label: '对照名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true }
      ],
      sourceList: [],
      searchList: [],
      switchValue: false,
      dockpfContTypeList: [],
      codeTypeList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      codeDescList: [],
      codeSelectList: [],
      type: 0,
      selectRow: {}
    }
  },
  // 方法集合
  methods: {
    reLoad(flag) {
      if (flag) {
        this.$refs[`mycodeDescRef${this.checkedIndex}`][0].isFilter = true
        const codeList = this.sourceList.map(it => it.code)
        const arr = this.codeDescList.filter(it => !codeList.includes(it.key) || it.key == this.selectRow.code)
        this.$refs[`mycodeDescRef${this.checkedIndex}`][0]?.setDataList([])
        this.$nextTick(() => {
          this.$refs[`mycodeDescRef${this.checkedIndex}`][0]?.setDataList(arr)
          this.$refs[`mycodeDescRef${this.checkedIndex}`][0]?.setEchoDataKey(this.selectRow.code)
        })
      } else {
        this.$refs[`mycodeDescRef${this.checkedIndex}`][0]?.setDataList(this.codeDescList)
        if (this.selectRow.code) {
          this.$refs[`mycodeDescRef${this.checkedIndex}`][0]?.setEchoDataKey(this.selectRow.code)
        }
      }
    },
    rowclass({ row, rowIndex }) {
      row.index = rowIndex
    },
    rowclick(row) {
      this.selectRow = { ...row }
      this.checkedIndex = row.index
      if (~~this.msForm.contType !== 23) {
        // 对照说明
        this.$nextTick(() => {
          if (['4', '5', '6'].includes(this.msForm.contType)) {
            if (row.code) {
              this.$refs[`mycodeDescRef${this.checkedIndex}`][0].isFilter = true
              const codeList = this.sourceList.map(it => it.code)
              const arr = this.codeDescList.filter(it => !codeList.includes(it.key) || it.key == row.code)
              this.$refs[`mycodeDescRef${this.checkedIndex}`][0]?.setDataList(arr)
              this.$refs[`mycodeDescRef${this.checkedIndex}`][0]?.setEchoDataKey(row.code)
            } else {
              this.$refs[`mycodeDescRef${this.checkedIndex}`][0].isFilter = true
              const codeList = this.sourceList.map(it => it.code)
              const arr = this.codeDescList.filter(it => !codeList.includes(it.key))
              this.$refs[`mycodeDescRef${this.checkedIndex}`][0]?.setDataList(arr)
              this.$refs[`mycodeDescRef${this.checkedIndex}`][0]?.setEchoDataKey('')
            }
          } else {
            this.$refs[`codeDescRef${this.checkedIndex}`][0]?.setDataList(this.codeDescList)
            this.$refs[`codeDescRef${this.checkedIndex}`][0]?.setEchoDataKey(row.code)
          }

          this.$refs[`msCascaderAreaRef${this.checkedIndex}`][0]?.initSearch(row.code)
          this.$refs[`msCascaderAreaRef${this.checkedIndex}`][0] && this.$refs['msForm'].validateField(`dataList.${this.checkedIndex}.code`)
        })
        return
      }
      // 定性项目描述 对照说明
      this.$nextTick(() => {
        const index = this.msForm.dataList.findIndex(e => e.bhkitmCode === row.bhkitmCode && row.bhkitmCode)
        this.contTypeIndex = index
        const idx = index === -1 ? this.checkedIndex : index
        this.$refs[`codeDescRef${idx}`] && this.$refs[`codeDescRef${idx}`][0]?.setDataList(this.codeSelectList)
        this.$refs[`codeDescRef${idx}`] && this.$refs[`codeDescRef${idx}`][0]?.setEchoDataKey(row.bhkitmCode)
      })
    },
    // 关键词检索
    eventSearch() {
      this.checkedIndex = null
      this.currentPage = 1
      this.searchList = []

      if (!this.msForm.nameLike) {
        this.total = this.sourceList.length
        this.msForm.dataList = this.sourceList.slice(0, this.pageSize)
      } else {
        this.sourceList.forEach(obj => {
          if ((obj.codeDesc && obj.codeDesc.toUpperCase().indexOf(this.msForm.nameLike?.toUpperCase()) !== -1) || (obj.code && obj.code.toUpperCase().indexOf(this.msForm.nameLike?.toUpperCase()) !== -1) || (obj.contCode && obj.contCode.toUpperCase().indexOf(this.msForm.nameLike?.toUpperCase()) !== -1) || (obj.contName && obj.contName.toUpperCase().indexOf(this.msForm.nameLike?.toUpperCase()) !== -1)) {
            this.searchList.push(obj)
          }
        })
        this.total = this.searchList.length
        this.msForm.dataList = this.searchList.slice(0, this.pageSize)
      }
      this.getCodeListByCodeTypeAndContType()
    },
    opendialog() {
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList2', () => (this.tableKey = this.$msSystem.uuid()))
      this.$nextTick(() => {
        this.$refs.msTable.bodyWrapper.addEventListener('scroll', this.scrollAction, true)
      })
    },
    scrollAction() {
      this.$msSystem.formErrorDiv(this, this.$refs.msTable.bodyWrapper)
    },
    closedialog() {
      // Object.assign(this.$data, this.$options.data.call(this))
      this.sourceList = []
      this.searchList = []
      this.msForm.dataList = []
      this.msForm.nameLike = ''
      this.total = 0
      this.checkedIndex = null
      this.$refs.msTable.bodyWrapper.removeEventListener('scroll', this.scrollAction, true)
    },
    // 设置数据
    setData({ ifAdd, dockpfId, contType, typeCode }) {
      this.dialogVisible = true
      // 新增或修改
      this.ifAdd = ifAdd
      // 平台id
      this.msForm.dockpfId = dockpfId
      this.$nextTick(() => {
        if (contType === null || typeCode === null) {
          this.msForm.contType = this.dockpfContTypeList[0] ? this.dockpfContTypeList[0].key : ''
          this.msForm.typeCode = this.codeTypeList[0] ? this.codeTypeList[0].codeTypeCode : ''
        } else {
          //对照类型
          this.msForm.contType = contType
          //类型编码
          this.msForm.typeCode = typeCode
        }
        this.$refs.dockpfContTypeRef?.setDataList(this.dockpfContTypeList)
        this.$refs.typeCodeRef?.setDataList(this.codeTypeList)
        this.$refs.dockpfContTypeRef?.setEchoDataKey(this.msForm.contType)
        this.$refs.typeCodeRef?.setEchoDataKey(this.msForm.typeCode)
        if (ifAdd === 1) {
          this.getDockpfContListByCode()
        } else {
          this.getCodeListByCodeTypeAndContType()
        }
      })
    },
    // 导入标准
    importstandards() {
      const arr = []
      this.checkedIndex = null
      this.contTypeIndex = null
      this.codeDescList.forEach(obj => {
        let newObj = JSON.parse(JSON.stringify(obj))
        newObj = {
          typeCode: this.msForm.typeCode,
          contType: this.msForm.contType,
          contCode: null,
          dockpfId: null,
          isAdd: true,
          key: this.$msSystem.uuid()
        }
        if (~~this.msForm.contType !== 23) {
          newObj.code = obj.key
          newObj.codeDesc = obj.value
        } else {
          newObj.bhkitmCode = obj.bhkitmCode
          newObj.bhkitmName = obj.bhkitmName
          newObj.itmrsldscCode = obj.itmrsldscCode
          newObj.resultDesc = obj.resultDesc
          newObj.code = `${obj.bhkitmCode}-${obj.itmrsldscCode}`
          newObj.codeDesc = `${obj.bhkitmName}-${obj.resultDesc}`
        }
        arr.push(newObj)
      })
      // 过滤重复的项目
      const tempCodeList = this.sourceList.map(item => item.code)
      arr.forEach(item => {
        if (!tempCodeList.includes(item.code)) {
          this.sourceList.push(item)
        }
      })

      // this.sourceList = arr.concat(this.sourceList)
      this.currentPage = 1
      this.total = this.sourceList.length
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      this.msForm.dataList = this.sourceList.slice(begin, end)
      // console.log(this.sourceList)
      // return
      this.getCodeListByCodeTypeAndContType()
    },
    // 新增标准
    addstandards(type, scope) {
      this.type = type
      // 新增
      if (type === 1) {
        if (this.currentPage === 1) {
          this.checkedIndex = 0
        } else {
          this.checkedIndex = null
        }
        this.sourceList.splice(0, 0, {
          typeCode: this.msForm.typeCode,
          code: null,
          contType: this.msForm.contType,
          contCode: null,
          codeDesc: null,
          dockpfId: null,
          isAdd: true,
          key: this.$msSystem.uuid()
        })
      } else {
        let len = 1
        if (~~this.msForm.contType === 23) {
          len = this.sourceList.filter(e => e.bhkitmCode === scope.row.bhkitmCode).length
        }
        const index = ~~this.msForm.contType === 23 ? scope.$index + len : scope.$index + 1
        this.checkedIndex = index
        this.contTypeIndex = index
        this.sourceList.splice(this.checkedIndex, 0, {
          typeCode: this.msForm.typeCode,
          code: null,
          contType: this.msForm.contType,
          contCode: null,
          codeDesc: null,
          isAdd: true,
          key: this.$msSystem.uuid()
        })
      }
      this.$nextTick(() => {
        this.$refs[`msCascaderAreaRef${this.checkedIndex}`] && this.$refs[`msCascaderAreaRef${this.checkedIndex}`][0] && this.$refs[`msCascaderAreaRef${this.checkedIndex}`][0].initSearch('')
        if (['4', '5', '6'].includes(this.msForm.contType)) {
          this.$refs[`mycodeDescRef${this.checkedIndex}`] && this.$refs[`mycodeDescRef${this.checkedIndex}`][0] && this.$refs[`mycodeDescRef${this.checkedIndex}`][0].setEchoDataKey()
        } else {
          this.$refs[`codeDescRef${this.checkedIndex}`] && this.$refs[`codeDescRef${this.checkedIndex}`][0] && this.$refs[`codeDescRef${this.checkedIndex}`][0].setEchoDataKey()
        }
      })

      this.msForm.nameLike = ''
      this.searchList = []
      this.currentPage = 1
      this.total = this.sourceList.length
      this.getDataList()
    },
    // 删除标准
    delstandards(scope) {
      this.msForm.nameLike = ''
      this.checkedIndex = null
      this.contTypeIndex = null
      if (~~this.msForm.contType === 23) {
        // 定性项目描述
        const index = this.sourceList.findIndex(obj => {
          return obj.bhkitmCode && scope.row.bhkitmCode && obj.bhkitmCode === scope.row.bhkitmCode
        })
        const arr = this.sourceList.filter(e => e.bhkitmCode === scope.row.bhkitmCode)
        this.sourceList.splice(index, arr.length)
      } else {
        this.sourceList.splice(
          this.sourceList.findIndex(obj => {
            return (obj.rid && scope.row.rid && obj.rid === scope.row.rid) || (obj.key && scope.row.key && obj.key === scope.row.key)
          }),
          1
        )
      }
      this.total = this.sourceList.length
      this.searchList = []
      this.getDataList()
      if (this.msForm.dataList.length === 0 && this.currentPage > 1) {
        this.currentChange(this.currentPage - 1)
      }
    },
    getDataList() {
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      if (this.searchList.length > 0) {
        this.msForm.dataList = this.searchList.slice(begin, end)
      } else {
        this.msForm.dataList = this.sourceList.slice(begin, end)
      }
      // 对照说明
      this.$nextTick(() => {
        if (~~this.msForm.contType === 23) {
          // 定性项目描述
          this.$refs[`codeDescRef${this.checkedIndex}`] && this.$refs[`codeDescRef${this.checkedIndex}`][0] && this.$refs[`codeDescRef${this.checkedIndex}`][0].setDataList(this.codeSelectList)
        } else {
          this.$refs[`msCascaderAreaRef${this.checkedIndex}`] && this.$refs[`msCascaderAreaRef${this.checkedIndex}`][0] && this.$refs[`msCascaderAreaRef${this.checkedIndex}`][0].initSearch('')
          if (['4', '5', '6'].includes(this.msForm.contType)) {
            if (this.$refs[`mycodeDescRef${this.checkedIndex}`] && this.$refs[`mycodeDescRef${this.checkedIndex}`][0]) {
              this.$refs[`mycodeDescRef${this.checkedIndex}`][0].isFilter = true
              const codeList = this.sourceList.map(it => it.code)
              const arr = this.codeDescList.filter(it => !codeList.includes(it.key))
              this.$refs[`mycodeDescRef${this.checkedIndex}`][0]?.setDataList(arr)
            }
            // this.$refs[`mycodeDescRef${this.checkedIndex}`] && this.$refs[`mycodeDescRef${this.checkedIndex}`][0] && this.$refs[`mycodeDescRef${this.checkedIndex}`][0].setDataList(this.codeDescList)
          } else {
            this.$refs[`codeDescRef${this.checkedIndex}`] && this.$refs[`codeDescRef${this.checkedIndex}`][0] && this.$refs[`codeDescRef${this.checkedIndex}`][0].setDataList(this.codeDescList)
          }
        }
        this.$refs.msForm.clearValidate()
      })
    },
    // 新增或修改标准配置
    submit() {
      this.$refs.msForm.validate(val => {
        if (val) {
          const index = this.sourceList.findIndex(obj => {
            return obj.contCode === null || obj.contCode === ''
          })
          if (index >= 0) {
            this.$msSystem.message('对照编码不能为空', 'error')
            return
          }
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/addOrModifyDockpfCont-1',
            { tsDockpfContExpList: this.sourceList, ifAdd: this.ifAdd, dockpfId: this.msForm.dockpfId, typeCode: this.msForm.typeCode, contType: this.msForm.contType },
            true,
            true,
            data => {
              if (data.type === '00') {
                this.$msSystem.message(data.mess, 'success')
                this.dialogVisible = false
                this.$emit('selectChange')
              } else {
                this.$msSystem.message(data.mess, 'error')
              }
              this.$store.commit('ROUTER_LOADING', false)
            },
            this.onError
          )
        }
      })
    },

    // 获取对照类型
    getDockpfContType() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDockpfContType-1',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.dockpfContTypeList = data.dockpfContTypeList
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 获取所有码表类型列表的接口
    getAllCodeTypeList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/systematic/getAllCodeTypeList-0',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.codeTypeList = data.codeTypeList
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    setEchoDataKey() {},
    // 根据类型编码和对照类型获取所有码表信息列表的接口
    getCodeListByCodeTypeAndContType() {
      this.$store.commit('ROUTER_LOADING', true)
      this.checkedIndex = null
      this.$msSystem.get(
        this.api + '/npe/getCodeListByCodeTypeAndContType-1',
        {
          typeCode: this.msForm.typeCode,
          contType: this.msForm.contType
        },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$nextTick(() => {
              this.codeDescList = data.list
              this.codeSelectList = []
              if (~~this.msForm.contType !== 23) return
              // 处理定性项目描述编码 codeSelectList
              this.codeSelectList = this.handlerCodeSelectList(data.list || [])
            })
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 处理定性项目描述编码 codeSelectList
    handlerCodeSelectList(list) {
      if (!list.length) return
      const upArr = []
      for (let i = 0, len = list.length; i < len; i++) {
        const index = upArr.findIndex(e => e.key === list[i].bhkitmCode)
        if (index === -1) {
          upArr.push({
            key: list[i].bhkitmCode,
            value: list[i].bhkitmName
          })
        }
      }
      return upArr
    },
    // 对照类型
    dockpfContTypeChange() {
      this.clearTable()
      this.msForm.contType = this.$refs.dockpfContTypeRef.getData()?.key
      this.$nextTick(() => {
        this.$refs.typeCodeRef?.setDataList(this.codeTypeList)
        this.msForm.typeCode = this.msForm.contType == '1' ? this.codeTypeList[0].codeTypeCode : null
        this.getCodeListByCodeTypeAndContType()
      })
    },
    // 类型编码
    typeCodeChange() {
      this.clearTable()
      this.msForm.typeCode = this.$refs.typeCodeRef.getData()?.codeTypeCode
      this.getCodeListByCodeTypeAndContType()
    },
    // 合并对照说明
    tableSpanMethod({ rowIndex, columnIndex }) {
      if (~~this.msForm.contType !== 23) return
      const propertyArr = ['bhkitmCode']
      const arrIndex = [1]
      if (this.msForm.dataList && this.msForm.dataList.length) {
        const arr = this.getSpanArr(this.msForm.dataList, propertyArr)
        return this.getColumnIndexChopper({ rowIndex, columnIndex }, arrIndex, arr)
      }
    },
    clearTable() {
      this.sourceList = []
      this.msForm.dataList = []
      this.searchList = []
      this.msForm.nameLike = ''
    },
    currentChange(currentpage) {
      this.checkedIndex = null
      this.currentPage = currentpage
      this.getDataList()
    },
    // 查询接口标准配置详细
    getDockpfContListByCode() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDockpfContListByCode-1',
        {
          typeCode: this.msForm.contType == '1' ? this.msForm.typeCode : null,
          dockpfId: this.msForm.dockpfId,
          contType: this.msForm.contType
          //nameLike: this.msForm.nameLike
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.currentPage = 1
            this.total = data.dockpfContList.length
            this.sourceList = []
            // 定性项目描述
            if (~~this.msForm.contType === 23) {
              this.sourceList = this.handlerEchoList(data.dockpfContList || [])
            } else {
              this.sourceList = data.dockpfContList
            }
            this.msForm.dataList = this.sourceList.slice(0, this.pageSize)
            this.getCodeListByCodeTypeAndContType()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    // 处理定性项目描述回显
    handlerEchoList(list) {
      if (!list.length) return []
      return list.map(e => {
        e.bhkitmCode = e.code.split('-')[0]
        e.bhkitmName = e.codeDesc.split('-')[0]
        e.resultDesc = e.codeDesc.split('-')[1]
        e.itmrsldscCode = e.code.split('-')[1]
        return e
      })
    },
    // 对照说明
    codeDescChange(scope) {
      if (~~this.msForm.contType !== 23) {
        scope.row.codeDesc = this.$refs[`codeDescRef${scope.$index}`][0].getData().value
        scope.row.code = this.$refs[`codeDescRef${scope.$index}`][0].getData().key
        return
      }
      const obj = this.$refs[`codeDescRef${scope.$index}`][0].getData()
      // 定性项目描述-新增
      if (!scope.row.code) {
        this.contTypeIndex = scope.row.index
        const idx = this.sourceList.findIndex(e => e.bhkitmCode === obj.key)
        if (idx !== -1) return
        // 处理新增的数据格式
        const matchArr = this.handlerNewArr(obj)
        // 替换
        this.sourceList.splice(scope.row.index, 1, ...matchArr)
        this.msForm.dataList = this.sourceList.slice(0, this.pageSize)
        this.$nextTick(() => {
          this.$refs.msForm.clearValidate()
        })

        return
      }
      // 定性项目描述-修改
      const arr = this.sourceList.filter(e => e.bhkitmCode === scope.row.bhkitmCode)
      const arr1 = this.sourceList.filter(e => e.bhkitmCode === obj.key)
      const index = this.sourceList.findIndex(e => e.bhkitmCode === scope.row.bhkitmCode)
      // 清除原定性项目的值
      arr.map(e => {
        e.contName = ''
        e.contCode = ''
      })
      // 删除 | 替换
      if (!arr1.length) {
        // 处理新增的数据格式
        const matchArr = this.handlerNewArr(obj)
        // 替换
        this.sourceList.splice(index, arr.length, ...this.unique(matchArr, 'code'))
      } else {
        const insertArr = this.sourceList.filter(e => obj.key === e.bhkitmCode)
        // 替换
        this.sourceList.splice(index, arr.length, ...this.unique(insertArr, 'code'))
        // 删除
        const idx = this.sourceList.findIndex(e => e.bhkitmCode === obj.key)
        this.sourceList.splice(idx, arr1.length)
      }
      this.msForm.dataList = this.sourceList.slice(0, this.pageSize)
      this.total = this.sourceList.length
    },
    // 对照说明
    mycodeDescChange(scope) {
      this.selectRow = scope.row
      if (~~this.msForm.contType !== 23) {
        scope.row.codeDesc = this.$refs[`mycodeDescRef${scope.$index}`][0].getData().value
        scope.row.code = this.$refs[`mycodeDescRef${scope.$index}`][0].getData().key
        return
      }
      const obj = this.$refs[`mycodeDescRef${scope.$index}`][0].getData()
      // 定性项目描述-新增
      if (!scope.row.code) {
        this.contTypeIndex = scope.row.index
        const idx = this.sourceList.findIndex(e => e.bhkitmCode === obj.key)
        if (idx !== -1) return
        // 处理新增的数据格式
        const matchArr = this.handlerNewArr(obj)
        // 替换
        this.sourceList.splice(scope.row.index, 1, ...matchArr)
        this.msForm.dataList = this.sourceList.slice(0, this.pageSize)
        this.$nextTick(() => {
          this.$refs.msForm.clearValidate()
        })

        return
      }
      // 定性项目描述-修改
      const arr = this.sourceList.filter(e => e.bhkitmCode === scope.row.bhkitmCode)
      const arr1 = this.sourceList.filter(e => e.bhkitmCode === obj.key)
      const index = this.sourceList.findIndex(e => e.bhkitmCode === scope.row.bhkitmCode)
      // 清除原定性项目的值
      arr.map(e => {
        e.contName = ''
        e.contCode = ''
      })
      // 删除 | 替换
      if (!arr1.length) {
        // 处理新增的数据格式
        const matchArr = this.handlerNewArr(obj)
        // 替换
        this.sourceList.splice(index, arr.length, ...this.unique(matchArr, 'code'))
      } else {
        const insertArr = this.sourceList.filter(e => obj.key === e.bhkitmCode)
        // 替换
        this.sourceList.splice(index, arr.length, ...this.unique(insertArr, 'code'))
        // 删除
        const idx = this.sourceList.findIndex(e => e.bhkitmCode === obj.key)
        this.sourceList.splice(idx, arr1.length)
      }
      this.msForm.dataList = this.sourceList.slice(0, this.pageSize)
      this.total = this.sourceList.length
    },

    eventAreaChange(scope) {
      const str = this.$refs[`msCascaderAreaRef${this.checkedIndex}`][0].getChooseArea()
      scope.row.codeDesc = str ? str.fullName.replaceAll('_', '/') : ''
      scope.row.code = str?.zoneCode12
    },
    // 处理新增的数据
    handlerNewArr(obj) {
      let matchArr = this.codeDescList.filter(e => e.bhkitmCode === obj.key)
      matchArr = matchArr.map(e => {
        return {
          bhkitmCode: obj.key,
          bhkitmName: obj.value,
          code: `${obj.key}-${e.itmrsldscCode}`,
          codeDesc: `${obj.value}-${e.resultDesc}`,
          contCode: null,
          contType: this.msForm.contType,
          dockpfId: null,
          index: null,
          isAdd: true,
          itmrsldscCode: e.itmrsldscCode,
          key: this.$msSystem.uuid(),
          resultDesc: e.resultDesc,
          typeCode: null
        }
      })
      return matchArr
    },
    // 数组去重
    unique(arr, val) {
      const res = new Map()
      return arr.filter(item => !res.has(item[val]) && res.set(item[val], 1))
    },
    /**
     * @description 返回合并的列
     * @params indexArr [] 传入要合并的列
     * @param arr [[]] 二维数组
     */
    getColumnIndexChopper({ rowIndex, columnIndex }, indexArr, arr) {
      if (!arr || !arr.length) return
      for (let i = 0; i < indexArr.length; i++) {
        if (columnIndex === indexArr[i] || columnIndex === 0) {
          const _row = arr[i][rowIndex]
          const _col = _row > 0 ? 1 : 0
          return {
            rowspan: _row,
            colspan: _col
          }
        }
      }
    },
    /**
     * @description 获取表格要合并的列的行数
     * @param data [] tableList 表格数据
     * @param propertyArr [] 传入的property 例：['name', 'sex']
     */
    getSpanArr(data, propertyArr) {
      if (!data || !data.length) return []
      // 新建一个二维数组
      const spanArr = new Array()
      for (let n = 0; n < propertyArr.length; n++) {
        spanArr[n] = new Array()
      }
      for (let k = 0; k < propertyArr.length; k++) {
        let pos = 0
        for (let i = 0; i < data.length; i++) {
          if (i === 0) {
            spanArr[k].push(1)
            pos = 0
          } else {
            if (data[i][propertyArr[k]] === data[i - 1][propertyArr[k]] && data[i][propertyArr[k]] !== undefined && data[i][propertyArr[k]] !== null && data[i][propertyArr[k]] !== '') {
              spanArr[k][pos] += 1
              spanArr[k].push(0)
            } else {
              spanArr[k].push(1)
              pos = i
            }
          }
        }
      }
      return spanArr
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },

  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.getDockpfContType()
    this.getAllCodeTypeList()
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.ms-form {
  height: 100%;
  .standardconfiguration-index {
    display: flex;
    flex-direction: column;
    &-form {
      margin-top: 14px;
    }
    &-tip {
      box-sizing: border-box;
      padding: 8px 12px;
      border-top: 1px solid rgba(204, 204, 204, 1);
    }
    &-table {
      // flex: 1;
      height: calc(100% - 130px);
      /deep/.el-form-item__content {
        width: 100% !important;
      }
    }
  }
  /deep/.cascader-area {
    .ms-input {
      width: 100% !important;
    }
  }
}
</style>
