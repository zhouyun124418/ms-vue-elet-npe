<template>
  <!-- 分组管理 -->
  <el-dialog custom-class="ms-dialog standard-dialog" title="分组管理" width="960px" :visible.sync="dateVisible" :close-on-click-modal="false" top="5vh" v-el-drag>
    <div class="add-packet-index">
      <el-form style="display: flex;padding:12px 12px 0;" class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" :inline="true">
        <el-form-item label-width="" label="" prop="">
          <el-button v-if="!flag" class="ms-button ms-button-text-icon-28 ms-button-radius-fir" icon="iconfont icon-plusSign" @click="add('1')">添加</el-button>
        </el-form-item>
        <template v-if="flag">
          <el-form-item label-width="60px" label="分组名称" prop="groupName">
            <el-input class="ms-input" v-model="msForm.groupName" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="60px" label="体检项目" prop="bhkitmList">
            <el-tooltip class="item" :content="content" placement="top-start" :disabled="content == ''">
              <RefusalIndex ref="refusalIndex" :innerWidth="256" @eventConfirm="eventRefusalConfirm" placeholder="请输入"></RefusalIndex>
            </el-tooltip>
          </el-form-item>
          <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm()">确认</el-button>
        </template>
      </el-form>
      <el-divider class="ms-divider" />
      <div class="add-packet-index-table">
        <el-table class="ms-table" ref="msTable" width="100%" height="100%" row-key="rid" :data="tableList" border stripe highlight-current-row>
          <template slot="empty">
            <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
          </template>
          <el-table-column prop="groupName" label="分组名称" width="180" header-align="center" align="left" show-overflow-tooltip></el-table-column>
          <el-table-column prop="bhkitmNames" label="体检项目" header-align="center" align="left" show-overflow-tooltip></el-table-column>
          <el-table-column prop="" label="操作" width="120" header-align="center" align="center">
            <template slot-scope="scope">
              <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row)"></el-button>
              <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-edit" @click="add('2', scope.row)"></el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </el-dialog>
</template>

<script>
// import Tool from './js/tool'
export default {
  name: 'AddPacketIndex',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      dateVisible: false,
      tableList: [{}, {}],
      flag: false,
      content: '',
      selectRow: {},
      msForm: {
        groupName: '',
        bhkitmList: ''
      },
      rules: {
        groupName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['blur', 'change']
          }
        ],
        bhkitmList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择')
            },
            trigger: ['blur', 'change']
          }
        ]
      }
    }
  },
  watch: {
    msForm: {
      handler() {
        this.$nextTick(() => {
          this.$msSystem.formErrorDiv(this, this.$refs.msTable.bodyWrapper)
        })
      },
      deep: true
    }
  },
  computed: {},
  created() {},
  mounted() {},
  methods: {
    openDialogCharge() {
      this.$nextTick(() => {
        this.$refs.msTable.bodyWrapper.addEventListener('scroll', this.scrollAction, true)
      })
    },
    scrollAction() {
      // this.msForm.flwcntConcList.forEach((item, index) => {
      //   this.$nextTick(() => {
      //     this.$refs['selectRef' + index] && this.$refs['selectRef' + index].blur()
      //     this.$refs['selectRefOne' + index] && this.$refs['selectRefOne' + index].blur()
      //   })
      // })
    },
    eventRefusalConfirm() {
      this.msForm.bhkitmList = this.$refs.refusalIndex.getCheckDataList()
      this.content = _.map(this.$refs.refusalIndex.getCheckDataList(), 'bhkitmName').join('、')
    },
    // 添加/编辑
    add(type, row) {
      this.flag = true
      this.selectRow = row || {}
      this.msForm.groupName = this.selectRow?.groupName || ''
      this.msForm.bhkitmList = this.selectRow?.bhkitmList || []
      // 更新体检项目列表展示
      this.getBhkitList()
    },
    // 删除
    deleteFul(row) {
      this.selectRow = row
      if (!this.selectRow?.groupCode) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/deleteTjBhkitmGroup-1', { groupCode: this.selectRow?.groupCode }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.$msSystem.message(res.mess, 'success')
        // 更新列表
        this.getBhkitmGroupList()
      })
    },
    // 取消
    cancel() {
      this.flag = false
      this.msForm.bhkitmList = []
    },
    // 父组件调用，获取项目分组列表
    setShow() {
      this.dateVisible = true
      this.tableList = []
      this.getBhkitmGroupList()
    },
    // 获取项目分组列表
    getBhkitmGroupList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getTjBhkitmGroupList-1', {}, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.tableList = res.tjBhkitmGroupList || []
      })
    },
    // 获取体检项目列表
    getBhkitList() {
      let exBhkitmList = []
      // 设置组件
      if (this.selectRow?.groupCode) {
        // 修改
        const arr = this.tableList.filter(e => e.groupCode !== this.selectRow?.groupCode).map(e => e.bhkitmList)
        exBhkitmList = [].concat(...arr).map(e => e.rid)
      } else {
        const arr = this.tableList.map(e => e.bhkitmList)
        exBhkitmList = [].concat(...arr).map(e => e.rid)
      }
      // 设置组件回显
      this.$nextTick(() => {
        this.$refs.refusalIndex && this.$refs.refusalIndex.setExcludeCodeList(exBhkitmList)
        this.$refs.refusalIndex && this.$refs.refusalIndex.setEchoCheckDataCodeList(this.msForm.bhkitmList.map(e => e.rid))
      })
    },
    exveDoctorChange(val, index, list) {
      const obj = list.find(it => it.uid == val)
      this.msForm.flwcntConcList[index].exveDoctor = obj ? obj.userName : ''
    },
    confirm() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        const params = {
          groupName: this.msForm.groupName,
          bhkitmList: this.msForm.bhkitmList.map(e => {
            return {
              rid: e.rid,
              bhkitmName: e.bhkitmName
            }
          })
        }
        if (this.selectRow?.groupCode) {
          params.groupCode = this.selectRow?.groupCode
        }
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(this.api + '/npe/addOrModifyTjBhkitmGroup-1', params, true, true, res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type != '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          // 更新列表
          this.getBhkitmGroupList()
          this.flag = false
        })
      })
    }
  }
}
</script>

<style lang="less" scoped>
.ms-divider.el-divider--horizontal {
  margin: 0 !important;
}
.add-packet-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .ms-form {
    width: 100%;
  }
  &-table {
    flex: 1;
  }
}
</style>

<style lang="less"></style>
