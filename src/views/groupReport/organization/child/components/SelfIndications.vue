<template>
  <div class="inspection-sickness-index">
    <el-dialog custom-class="ms-dialog" title="选择疾病" width="682px" :visible.sync="visible" :close-on-click-modal="false" :before-close="handleClose" v-el-drag>
      <div :class="'ms-complex-table ' + complexTableUid" :style="complexTableStyle">
        <div class="ms-popover-select-search">
          <el-input class="ms-input" v-model="searchInput" placeholder="关键词检索" clearable></el-input>
        </div>
        <div class="ms-popover-select-content">
          <div class="ms-popover-select-content-left">
            <el-table class="ms-table has-height" style="width: 100%;" max-height="360" @row-click="rowClick" row-key="sicknesCode" :data="showDataList" border stripe>
              <el-table-column label="选择" width="80" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <el-checkbox class="ms-checkbox" v-model="showDataList[scope.$index].msChecked" @change="changeData(scope.row)" @click.native.stop=""></el-checkbox>
                </template>
              </el-table-column>
              <el-table-column prop="sicknesName" label="名称" header-align="left" align="left" show-overflow-tooltip></el-table-column>
            </el-table>
          </div>
          <div class="ms-popover-select-content-right">
            <div class="ms-popover-select-content-right-check">已选（{{ showCheckDataList.length }}）</div>
            <ms-scrollbar-y style="height: 280px;" :ref="checkScrollbarRef">
              <div class="ms-popover-select-content-right-item" v-for="item in showCheckDataList" :key="item.sicknesCode">
                <el-tooltip :content="item.sicknesName" placement="top-start" :enterable="false">
                  <div>{{ item.sicknesName }}</div>
                </el-tooltip>
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteRight(item)"></el-button>
              </div>
            </ms-scrollbar-y>
          </div>
        </div>
        <div class="ms-popover-select-footer">
          <el-pagination class="ms-pagination" @current-change="showPageDataList" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
          <div>
            <el-button class="ms-button ms-button-secondary-28" @click="handleClose">取消</el-button>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm()">确认</el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'InspectionSicknessIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '679' },
    selfvisible: { type: Boolean, required: false },
    rid: { type: String, required: true },
    sicknesSex: { type: String, required: false, default: '' }
  },
  data() {
    return {
      api: this.$store.state.api,
      complexTableUid: 'complexTable_' + this.$msSystem.uuid(),
      checkScrollbarRef: 'check_' + this.$msSystem.uuid(),
      visible: false,
      ifClickPopoverOut: false,
      ifClickInputOut: false,
      offsetWidth: 0,
      searchInput: '',
      dataList: [],
      showDataList: [],
      checkDataList: [],
      showCheckDataList: [],
      echoCheckDataCodeList: [],
      pageSize: 12,
      currentPage: 1,
      total: 0,
      selectOrderList: [],
      pagedataList: []
    }
  },
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName(this.complexTableUid), this.complexTableUidCallback)
    document.addEventListener('mouseup', this.mouseup, { passive: false })
  },
  watch: {
    searchInput: {
      handler() {
        const arr = this.pagedataList.filter(item => item.sicknesName.indexOf(this.searchInput) > -1)
        this.total = arr.length
        this.pageshowDataList()
      }
    },
    rid: {
      handler() {
        this.getGroupSicknesList()
      },
      immediate: true
    },
    selfvisible() {
      this.visible = this.selfvisible
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    complexTableStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    }
  },
  methods: {
    deleteRight(row) {
      this.showCheckDataList = this.showCheckDataList.filter(item => item.sicknesCode !== row.sicknesCode)
      this.pagedataList.map(item => {
        if (item.sicknesCode == row.sicknesCode) {
          item.msChecked = false
        }
      })
    },
    changeData(row) {
      this.dealRight(row)
    },
    rowClick(row) {
      row.msChecked = !row.msChecked
      this.dealRight(row)
    },
    dealRight(row) {
      if (row.msChecked) {
        this.showCheckDataList.push(row)
      } else {
        this.showCheckDataList = this.showCheckDataList.filter(item => item.sicknesCode !== row.sicknesCode)
      }
    },
    getGroupSicknesList() {
      this.$msSystem.get(this.api + '/npe/getGroupSicknesList-1', { rid: this.rid }, true, true, res => {
        if (res.type === '00') {
          if (this.sicknesSex == '') {
            this.dataList = res.sicknesInfoList
          } else {
            this.dataList = res.sicknesInfoList.filter(i => !i.sicknesSex || i.sicknesSex == this.sicknesSex)
          }
          this.total = this.dataList.length
          this.pagedataList = this.dataList.map(i => {
            return {
              msChecked: false,
              ...i
            }
          })
          this.pageshowDataList()
        }
      })
    },
    //分页
    pageshowDataList() {
      this.showDataList = this.pagedataList.filter(item => item.sicknesName.indexOf(this.searchInput) > -1).filter((item, index) => index >= (this.currentPage - 1) * this.pageSize && index < this.currentPage * this.pageSize)
    },
    handleClose() {
      this.pagedataList = this.dataList.map(i => {
        return {
          msChecked: false,
          ...i
        }
      })
      this.showDataList = this.pagedataList
      this.showCheckDataList = []
      this.$emit('handleClose')
    },
    // 监听组件宽高
    complexTableUidCallback(offsetWidth) {
      this.offsetWidth = offsetWidth < 526 ? 526 : offsetWidth
    },
    // 鼠标抬起，重置clickout参数
    mouseup() {
      this.ifClickPopoverOut = false
      this.ifClickInputOut = false
    },
    // 显示第几页的table列表
    showPageDataList() {
      this.pageshowDataList()
    },
    // 确认
    confirm() {
      const arr = this.showCheckDataList.map(item => item.sicknesCode)
      this.$emit('eventConfirm', arr)
      this.$emit('handleClose')
    }
  },
  beforeDestroy() {
    document.removeEventListener('mouseup', this.mouseup, { passive: false })
  }
}
</script>

<style lang="less" scoped>
.inspection-sickness-index {
  .ms-popover-select-search {
    width: 100% !important;
    padding: 8px 12px 0 !important;
    .ms-input {
      width: 100% !important;
    }
  }
  .ms-popover-select-content {
    display: flex !important;
    height: 361px !important;
    margin-top: 7px !important;
    &-left {
      flex: 325 !important;
      width: 0 !important;
      height: 100% !important;
      padding-top: 1px !important;
      background: #fff !important;
      box-shadow: 0 1px 0 0 #c6cfde inset !important;
      /deep/.ms-table thead tr th .cell {
        line-height: 30px !important;
      }
      /deep/.ms-table .el-table__body tr td:last-child .cell {
        overflow: hidden !important;
      }
    }
    &-right {
      flex: 201 !important;
      width: 0 !important;
      height: 100% !important;
      background: #fff !important;
      box-shadow: 1px 1px 0 0 #c6cfde inset !important;
      &-check {
        width: calc(100% - 1px) !important;
        height: 30px !important;
        padding-left: 12px !important;
        margin: 1px 0 0 1px !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        line-height: 30px !important;
        color: #000 !important;
        background: #fff !important;
        box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1), 0 -1px 0 0 #d3dce6 inset !important;
      }
      &-item {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        width: 100% !important;
        height: 26px !important;
        padding-right: 25px !important;
        padding-left: 9px !important;
        & > div {
          margin-right: 11px !important;
          overflow: hidden !important;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
          font-size: 12px !important;
          font-weight: 400 !important;
          line-height: 12px !important;
          color: #202937 !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
        }
      }
    }
  }
  .ms-popover-select-footer {
    position: relative !important;
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    width: 100% !important;
    height: 44px !important;
    padding-right: 12px !important;
    background: #fff !important;
    box-shadow: 0 -2px 5px 0 rgba(0, 0, 0, 0.1) !important;
    .ms-button {
      padding: 0 14px !important;
    }
  }
}
</style>

<style lang="less"></style>
