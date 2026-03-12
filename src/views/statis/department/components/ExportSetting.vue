<template>
  <el-dialog custom-class="ms-dialog" title="科室合计导出配置" width="700px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" append-to-body>
    <el-form class="ms-form formstyle" ref="msForm" :model="msForm" label-width="0px" label-position="right">
      <div style="padding: 5px 10px;">
        <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-add" @click="addRule">增加</el-button>
      </div>
      <el-table class="ms-table has-height" style="width: 100%;" ref="tableRef" :data="msForm.tableData" border stripe max-height="374px">
        <el-table-column label="导出sheet名称" min-width="100" header-align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <div style="padding: 5px 0;">
              <el-form-item label="" style="width: 100% !important;" :rules="[{ required: true, message: '请填写sheet名称', trigger: 'blur' }]" :prop="`tableData.${scope.$index}.sheetName`">
                <el-input class="ms-input" v-model="scope.row.sheetName" placeholder="请输入" style="width:100% !important" clearable maxlength="50"></el-input>
              </el-form-item>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="体检科室" min-width="200" header-align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <div style="padding: 5px 0;">
              <el-form-item label="" style="width: 100% !important;" :rules="[{ required: true, message: '请选择体检科室', trigger: 'change' }]" :prop="`tableData.${scope.$index}.deptIdStrList`">
                <el-select class="ms-select" popper-class="ms-select-popper" v-model="scope.row.deptIdStrList" placeholder="请选择" clearable multiple style="width:100% !important" filterable>
                  <el-option v-for="item in deptList" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
                </el-select>
              </el-form-item>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="60" header-align="center" show-overflow-tooltip>
          <template slot-scope="scope">
            <div>
              <!-- <el-button type="text" size="mini" @click="up(scope.$index)" v-if="scope.$index != 0">上移</el-button>
              <el-button type="text" size="mini" @click="down(scope.$index)" v-if="scope.$index != tableData.length - 1">下移</el-button> -->
              <el-button type="text" size="mini" @click="deleteRow(scope.$index)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="closeDialog">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'ExportSetting',
  props: {
    deptList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      msForm: {
        tableData: []
      }
    }
  },
  computed: {},
  beforeCreate() {},
  mounted() {},
  methods: {
    closeDialog() {
      this.dialogVisible = false
    },
    setShow() {
      this.$msSystem.get(this.api + '/npe/getDeptWorkloadConfList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.msForm.tableData = res.deptWorkloadConfList || []
      })
      // this.msForm.tableData = val
      this.dialogVisible = true
    },
    addRule() {
      this.msForm.tableData.push({
        deptIdStrList: [],
        sheetName: ''
      })
    },
    deleteRow(index) {
      this.msForm.tableData.splice(index, 1)
    },
    confirm() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          this.submitForm()
        } else {
          return false
        }
      })
    },
    submitForm() {
      const deptConfList = []
      this.msForm.tableData.forEach(item => {
        deptConfList.push({
          sheetName: item.sheetName,
          deptIdList: item.deptIdStrList
        })
      })
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyDeptWorkloadConf-1',
        { deptConfList },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message('配置成功', 'success')
            this.dialogVisible = false
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>
