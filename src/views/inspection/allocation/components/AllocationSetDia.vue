<template>
  <div>
    <el-dialog custom-class="ms-dialog" title="分配设置" width="708px" :append-to-body="false" :modal-append-to-body="false" :visible.sync="dialogVisible" :close-on-click-modal="false" v-el-drag>
      <div class="ms-form">
        <el-form style="padding: 16px 0;" ref="msFormRef" :inline="true" :model="msForm" label-width="80px">
          <el-form-item label="医生名称：">
            <el-input class="ms-input" v-model="msForm.examDoctor" placeholder="请输入" clearable></el-input>
          </el-form-item>
          <el-form-item label="主检模块：">
            <ms-select-business ref="selectAllocationTypeRef" dataKeyField="key" dataLabelField="value" :innerWidth="256" clearable @eventChange="eventPetypeChange()" placeholder="请选择"></ms-select-business>
          </el-form-item>
          <el-form-item>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="getSearchList">查询</el-button>
          </el-form-item>
        </el-form>
      </div>
      <el-table class="ms-table" style="width: 100% !important;" height="400" row-key="uuid" :data="tableData" border stripe highlight-current-row>
        <el-table-column prop="examDoctor" label="主检医生" width="150"></el-table-column>
        <el-table-column prop="dgnMode" label="主检模块" width="150">
          <template slot-scope="scope">
            <span>{{ scope.row.dgnMode === 1 ? '从业/招工主检' : scope.row.dgnMode === 3 ? '职业主检' : scope.row.dgnMode === 6 ? '福利主检' : '' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="ifAuto" label="是否开启自动分配" width="170" align="center">
          <template slot-scope="scope">
            <el-checkbox v-model="scope.row.ifAuto"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column prop="allocationNum" label="自动分配数量">
          <template slot-scope="scope">
            <el-input-number v-model="scope.row.allocationNum" :disabled="!scope.row.ifAuto" size="mini" controls-position="right" :min="0" :max="999" style="width: 100%;"></el-input-number>
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmFn">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'AllocationSetDia',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      msForm: {
        examDoctor: '',
        dgnMode: ''
      },
      dialogVisible: false,
      inspectorOpts: [
        {
          value: '职业主检',
          key: 3
        },
        {
          value: '福利主检',
          key: 6
        },
        {
          value: '从业/招工主检',
          key: 1
        }
      ],
      tableData: []
    }
  },
  // 方法集合
  methods: {
    // 主检模块回调
    eventPetypeChange() {
      const obj = (this.$refs.selectAllocationTypeRef && this.$refs.selectAllocationTypeRef.getData()) || ''
      this.msForm.dgnMode = obj ? Number(obj.key) : ''
    },
    dialogOpen() {
      this.dialogVisible = true
      this.msForm = {
        examDoctor: '',
        dgnMode: ''
      }
      this.tableData = []
      this.$nextTick(() => {
        this.$refs.selectAllocationTypeRef && this.$refs.selectAllocationTypeRef.setDataList(this.inspectorOpts)
      })
      this.getSearchList()
    },
    // 过滤函数
    filterDoctors(data, filters) {
      return data.filter(item => {
        // 检查每个过滤条件
        const matchDoctor = filters.examDoctor ? item.examDoctor.includes(filters.examDoctor) : true
        const matchDgnMode = filters.dgnMode ? item.dgnMode === filters.dgnMode : true
        // 只有当所有条件都匹配时才返回true
        return matchDoctor && matchDgnMode
      })
    },
    getSearchList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getTjDgnAllocationList-1', null, true, true, res => {
        if (res.type !== '00') {
          this.$msSystem.message(res.mess, 'error')
          this.$store.commit('ROUTER_LOADING', false)
          return
        }
        let data = []
        if (res.tjDgnAllocationList.length) {
          data = res.tjDgnAllocationList.map(item => {
            item.uuid = item.ifAuto === 1
            return {
              ...item,
              uuid: this.$msSystem.uuid() // 添加唯一标识符
            }
          })
        }
        const result = this.filterDoctors(data, {
          examDoctor: this.msForm.examDoctor,
          dgnMode: this.msForm.dgnMode
        })
        this.tableData = result
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    confirmFn() {
      const data = { tjDgnAllocationList: this.tableData }
      this.$msSystem.postJson(this.api + '/npe/addOrModifyTjDgnAllocation-1', data, true, true, res => {
        if (res.type !== '00') {
          this.$msSystem.message(res.mess, 'error')
          return
        }
        this.dialogVisible = false
        this.$msSystem.message('配置成功', 'success')
        this.$emit('eventConfirm', 1, true)
      })
    }
  }
}
</script>

<style lang="less" scoped></style>
