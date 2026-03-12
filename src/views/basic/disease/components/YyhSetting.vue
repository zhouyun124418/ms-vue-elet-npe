<template>
  <div class="yyh-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="一元化规则维护" :visible.sync="dialogVisible" width="1080px" @close="dialogClose" @open="dialogOpen" v-el-drag top="5vh">
      <div class="content">
        <div class="query-box" style="margin-bottom:10px">
          <el-form class="ms-form" key="msForm" ref="msForm" label-position="right" @submit.native.prevent>
            <el-form-item label-width="52px" label="阳性指征">
              <el-input class="ms-input" style="width: 256px !important;" v-model="sicknesNameLike" placeholder="请输入" @keyup.enter.native="getSicknesUnifyList" clearable></el-input>
            </el-form-item>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="getSicknesUnifyList" style="margin-left:20px">查询</el-button>
            <el-button class="ms-button ms-button-secondary-28" @click="openYyh(1)">新增</el-button>
          </el-form>
        </div>
        <div class="table-box">
          <el-table class="ms-table" height="100%" style="width: 100%;" ref="tableRef" row-key="rid" :data="dataList" highlight-current-row border stripe :header-cell-style="{ textAlign: 'center' }">
            <template slot="empty">
              <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
            </template>
            <el-table-column prop="sicknesName" width="230" label="合并后阳性指征"></el-table-column>
            <el-table-column prop="subSicknesName" label="合并前阳性指征"></el-table-column>
            <el-table-column label="操作" width="150" align="center">
              <template slot-scope="scope">
                <el-button class="ms-button ms-button-text-26" type="text" @click="openYyh(0, scope.row)">修改</el-button>
                <el-button class="ms-button ms-button-text-26" type="text" @click="deleteTyh(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">关闭</el-button>
      </span>
    </el-dialog>
    <AddYyh ref="addyyh"></AddYyh>
  </div>
</template>

<script>
import AddYyh from '@/views/basic/disease/components/AddYyh.vue'
export default {
  name: '',
  components: { AddYyh },
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      sicknesNameLike: '',
      dataList: []
    }
  },
  methods: {
    setShow() {
      this.dialogVisible = true
    },
    dialogOpen() {
      this.getSicknesUnifyList()
    },
    getSicknesUnifyList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getSicknesUnifyList-1', { sicknesNameLike: this.sicknesNameLike }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type === '00') {
          this.dataList = data.sicknesUnifyList
        }
      })
    },
    async deleteTyh(row) {
      let res = await this.$msSystem
        .windowTop()
        .vm.$confirm('您确定要删除该项规则吗？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .catch(err => err)
      if (res !== 'confirm') return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/deleteSicknesUnify-1',
        {
          sicknesCode: row.sicknesCode
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.$msSystem.message(data.mess, 'success')
          this.getSicknesUnifyList()
        }
      )
    },
    openYyh(type, row = {}) {
      this.$refs.addyyh.setShow(type, row)
    },
    dialogClose() {
      this.sicknesNameLike = ''
      this.dataList = []
    }
  }
}
</script>

<style lang="less" scoped>
.content {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 12px 20px;
  .table-box {
    flex: 1;
    height: 0;
    border: 1px solid #c6cfde;
    /deep/.el-button {
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      font-size: 12px !important;
    }
  }
}
</style>
