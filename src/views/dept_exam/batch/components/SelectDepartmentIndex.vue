<template>
  <div class="select-department-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="选择科室" width="960px" :visible.sync="dialogVisible" :close-on-click-modal="false" @open="dialogOpen" @close="dialogClose" top="5vh" v-el-drag>
      <div class="select-department-index-content">
        <div class="select-department-index-content-aside">
          <div class="filter-box">
            <el-input class="ms-input ms-input-append-button" v-model="searchVal" style="width:100% !important" placeholder="请输入" clearable>
              <el-button slot="append" icon="el-icon-search"></el-button>
            </el-input>
          </div>
          <div class="table-box">
            <el-table class="ms-table" style="width: 100%;height:100%" height="100%" row-key="rid" :data="departmentList" border stripe highlight-current-row>
              <template slot="empty">
                <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column label="选择" width="60" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-checkbox
                    class="ms-checkbox"
                    v-model="scope.row.checked"
                    @change="
                      val => {
                        selectChange(scope.row, val, scope.$index)
                      }
                    "
                  ></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column prop="deptName" label="体检科室" header-align="center" align="left"></el-table-column>
            </el-table>
          </div>
        </div>
        <div class="select-department-index-content-table">
          <el-form style="width:100%;height:100%" class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
            <el-table ref="msTable" class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="msForm.selectDataList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top:20px !important;" :type="2"></empty-index>
              </template>
              <el-table-column prop="deptName" label="体检科室" header-align="center" align="left"></el-table-column>
              <el-table-column prop="personName" label="检查医生" header-align="center" align="left">
                <template slot-scope="scope">
                  <el-form-item :prop="`selectDataList.${scope.$index}.personId`" :rules="rules.personId" style="width:100% !important">
                    <el-select :ref="`selectRef${scope.$index}`" class="ms-select" popper-class="ms-select-popper" v-model="scope.row.personId" placeholder="请选择" clearable style="width:100% !important;margin:3px 0" @change="val => selectPerson(val, scope.$index, scope.row.personList)">
                      <el-option v-for="item in scope.row.personList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
                    </el-select>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column prop="checkDate" label="检查日期" header-align="center" align="left">
                <template slot-scope="scope">
                  <el-form-item :prop="`selectDataList.${scope.$index}.checkDate`" :rules="rules.checkDate" style="width:100% !important">
                    <el-date-picker style="width:100% !important;margin:3px 0" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="scope.row.checkDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noOverToday()"></el-date-picker>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column prop="requestIp" label="操作" header-align="center" align="center" width="55">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="eventDelete(scope.row, scope.$index)"></el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <div style="display:flex; align-items: center; justify-content: space-between;padding-left:12px;font-size:12px">
          <div style="display:flex; align-items: center;">
            显示停用项
            <el-switch v-model="filterValue" style="margin-left:8px"></el-switch>
          </div>
          <div>
            <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
          </div>
        </div>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'SelectDepartmentIndex',
  props: ['sourceDeptList'],
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      dialogVisible: false,
      searchVal: '',
      msForm: {
        selectDataList: []
      },
      rules: {
        personId: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['blur', 'change']
          }
        ],
        checkDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入请输入序号')
            },
            trigger: ['blur', 'change']
          }
        ]
      },
      deptList: [],
      doctorList: [], //科室对应的医生列表
      filterValue: false,
      historySelectData: []
    }
  },
  computed: {
    departmentList() {
      const arr = this.deptList.filter(item => {
        return (item.deptName.indexOf(this.searchVal) !== -1 || item.pyxName.toUpperCase().indexOf(this.searchVal.toUpperCase()) !== -1) && (!this.filterValue ? item.ifEnable == true : true)
      })
      return arr
    }
  },
  mounted() {
    //历史选择的科室list
    const historySelectData = localStorage.getItem('pljglrSelectPersons')
    this.historySelectData = historySelectData ? JSON.parse(historySelectData) : []
  },
  methods: {
    selectPerson(val, idx, list) {
      this.msForm.selectDataList[idx].personName = list.find(it => it.uid === val).userName
    },
    sure() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        this.$emit('setDept', JSON.parse(JSON.stringify(this.msForm.selectDataList)))
        localStorage.setItem('pljglrSelectPersons', JSON.stringify(this.msForm.selectDataList))
        localStorage.setItem('lastOpenBatchTime', new Date().getTime())
        this.dialogVisible = false
      })
    },
    eventDelete(row, index) {
      this.msForm.selectDataList.splice(index, 1)
      this.deptList.forEach(item => {
        if (item.rid === row.deptId) {
          this.$set(item, 'checked', false)
        }
      })
    },
    dialogOpen() {
      this.deptList = JSON.parse(JSON.stringify(this.sourceDeptList))
      // 回显已选中的科室
      const selectedList = JSON.parse(JSON.stringify(this.$parent.departmentList))
      if (selectedList.length > 0) {
        selectedList.forEach(item => {
          item.checkDate = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
        })
        this.msForm.selectDataList = [...selectedList]
        const ridArr = selectedList.map(it => it.deptId)
        this.deptList.forEach(item => {
          if (ridArr.includes(item.rid)) {
            this.$set(item, 'checked', true)
          }
        })
      }

      this.$nextTick(() => {
        this.$refs.msTable.bodyWrapper.addEventListener('scroll', this.scrollAction, true)
      })
    },
    scrollAction() {
      this.msForm.selectDataList.forEach((item, index) => {
        this.$nextTick(() => {
          this.$refs['selectRef' + index] && this.$refs['selectRef' + index].blur()
          this.$msSystem.formErrorDiv(this, this.$refs.msTable.bodyWrapper)
        })
      })
    },
    selectChange(row, val, index) {
      if (val) {
        const obj = this.doctorList.find(it => it.deptId === row.rid)
        if (obj == undefined) {
          //判断选中的科室是否已经获取人员列表，没有则请求接口
          this.getDoctorList(row)
        } else {
          //判断时候有保存过得已选择的科室医生的数据
          const historyDocList = this.historySelectData.find(item => item.deptId === row.rid)
          if (historyDocList == undefined) {
            this.msForm.selectDataList.push({
              deptId: row.rid,
              deptName: row.deptName,
              personName: obj.list.find(it => it.uid === this.users.uid) ? this.users.userName : '',
              personId: obj.list.find(it => it.uid === this.users.uid) ? this.users.uid : '',
              checkDate: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
              personList: obj.list
            })
          } else {
            this.msForm.selectDataList.push({
              deptId: row.rid,
              deptName: row.deptName,
              personName: historyDocList.personName,
              personId: historyDocList.personId,
              checkDate: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
              personList: obj.list
            })
          }
        }
      } else {
        this.msForm.selectDataList.splice(
          this.msForm.selectDataList.findIndex(it => it.deptId == row.rid),
          1
        )
      }
    },
    getDoctorList(row) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getDeptUserList-1', { deptId: row.rid }, true, true, res => {
        if (res.type == '00') {
          //将获取的人员列表保存本地
          this.doctorList.push({
            deptId: row.rid,
            list: res.userInfoList
          })
          //判断时候有保存过得已选择的科室医生的数据
          const historyDocList = this.historySelectData.find(item => item.deptId === row.rid)
          if (historyDocList == undefined) {
            this.msForm.selectDataList.push({
              deptId: row.rid,
              deptName: row.deptName,
              personName: res.userInfoList.find(it => it.uid === this.users.uid) ? this.users.userName : '',
              personId: res.userInfoList.find(it => it.uid === this.users.uid) ? this.users.uid : '',
              checkDate: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
              personList: res.userInfoList
            })
          } else {
            this.msForm.selectDataList.push({
              deptId: row.rid,
              deptName: row.deptName,
              personName: historyDocList.personName,
              personId: historyDocList.personId,
              checkDate: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
              personList: res.userInfoList
            })
          }

          this.$store.commit('ROUTER_LOADING', false)
        }
      })
    },
    dialogClose() {
      this.deptList = []
      this.msForm.selectDataList = []
      this.searchVal = ''
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
        this.$refs.msTable.bodyWrapper.removeEventListener('scroll', this.scrollAction, true)
      })
    }
  }
}
</script>

<style lang="less" scoped>
.select-department-index-content {
  display: flex;
  width: 100%;
  height: 100%;
  &-aside {
    display: flex;
    flex-direction: column;
    width: 280px;
    height: 100%;
    border-right: 1px solid #d3dce6;
    .filter-box {
      padding: 12px 8px;
    }
    .table-box {
      flex: 1;
      height: 0;
    }
  }
  .select-department-index-content-table {
    flex: 1;
    width: 0;
    height: 100%;
    /deep/ .ms-table .el-table__body tr:last-child td {
      border-bottom: 1px solid #d3dce6 !important;
    }
  }
}
</style>
