<template>
  <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" :title="'选择' + title" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="bhkItmOpened" top="5vh" v-el-drag>
    <div class="container">
      <div class="aside" style="width:35%;border-right:1px solid #C6CFDE">
        <ms-headline :title="'待选' + title"></ms-headline>
        <div style="margin:8px 8px 8px 12px;">
          <el-input class="ms-input  ms-input-append-button" style="width:100% !important" v-model="itemNameSearch" clearable>
            <el-button slot="append" icon="el-icon-search"></el-button>
          </el-input>
        </div>
        <el-divider></el-divider>
        <div style="flex:1;height:0">
          <el-table ref="symptomTable" class="ms-table" style="width: 100%;" row-key="rid" :data="showDataList" border stripe height="100%">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column label="选择" width="55" header-align="center" align="center">
              <template slot-scope="scope">
                <el-checkbox v-model="scope.row.checked"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="contraindicationName" label="症状名称" header-align="center" align="left">
              <template slot-scope="scope">
                <el-tooltip class="item" :content="scope.row.contraindicationName" placement="top-start" :enterable="false">
                  <div style="width:100%; overflow: hidden !important;text-overflow: ellipsis !important;white-space: nowrap !important;">
                    {{ scope.row.contraindicationName }}
                  </div>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      <div class="main">
        <div class="main-content">
          <ms-headline :title="'已选' + title + '（' + undeterminedBhkitmList.length + '个）'"></ms-headline>
          <div class="table-box">
            <el-table class="ms-table" v-if="itemVisible" style="width: 100%;" row-key="rid" :data="undeterminedBhkitmList" border stripe height="100%">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column prop="contraindicationName" :label="title + '名称'" header-align="center" align="left"></el-table-column>
              <el-table-column label="操作" width="80" header-align="center" align="center">
                <template slot-scope="scope">
                  <i class="el-icon-delete" style="color:#000000" @click.prevent="deleteBhkItmRow(scope.row)"></i>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="bhkItmCancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: '',
  components: {},
  props: {
    symptomList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      itemVisible: false,
      title: '',
      itemNameSearch: '',
      selectData: [],
    }
  },
  watch: {},
  computed: {
    undeterminedBhkitmList() {
      let arr = this.symptomList.filter(item => {
        return item.checked
      })
      return arr
    },
    showDataList() {
      let arr = this.symptomList.filter(item => {
        return item.contraindicationName.indexOf(this.itemNameSearch) !== -1 || item.pyxName.indexOf(this.itemNameSearch) !== -1 || item.pyxName.indexOf(this.itemNameSearch.toUpperCase()) !== -1
      })
      return arr
    },
  },
  methods: {
    bhkItmOpened() {
      // this.symptomList.forEach(item => {
      //   if (this.selectData.includes(item.rid)) {
      //     this.$set(item, 'checked', true)
      //   } else {
      //     this.$set(item, 'checked', false)
      //   }
      // })
    },
    /**
     * 弹框取消事件
     */
    bhkItmCancel() {
      this.itemVisible = false
      this.itemNameSearch = ''
    },
    // 确认
    bhkItmConfirm() {
      this.$emit('confirm', this.undeterminedBhkitmList)
      this.itemNameSearch = ''
      this.itemVisible = false
    },
    /**
     * 删除症状
     */
    deleteBhkItmRow(rows) {
      this.symptomList.forEach(item => {
        if (item.rid === rows.rid) {
          item.checked = false
        }
      })
    },
  },
}
</script>

<style lang="less" scoped>
.el-divider--horizontal {
  margin: 0 0 5px 0;
}
.el-main {
  padding: 0;
}

/deep/ .ms-table {
  .el-table__body tr:last-of-type td {
    // border-bottom: 1px solid #e3e7ed !important;
  }
}
.main-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .table-box {
    flex: 1;
    height: 0;
    position: relative;
    background: rgba(242, 247, 249);
    .el-table {
      border-bottom: none !important;
    }
  }
}
</style>
