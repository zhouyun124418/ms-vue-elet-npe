<template>
  <div class="basic-barcode-index">
    <div class="basic-barcode-index-tool">
      <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @eventExit="eventExit" @xz="eventAddBarcode"></action-index>
    </div>
    <div class="basic-barcode-index-content">
      <!-- <div class="aside">
        <ms-scrollbar-y style="height:100%">
          <div class="step-box" v-if="barcodeList.length > 0">
            <div class="step-item" :class="{ active: isActive === index }" v-for="(item, index) in barcodeList" :key="index">
              <div class="tag"></div>
              {{ item.leftTitle }}
            </div>
          </div>
        </ms-scrollbar-y>
      </div> -->
      <div class="main">
        <!-- <ms-headline title="采集类型"></ms-headline> -->
        <div class="main-content">
          <div ref="wrapRef" style="height:100%;" @scroll="scrollBarScroll">
            <div style="box-sizing: border-box;height:100%;padding:10px;overflow:auto">
              <div class="main-content-block" v-for="(item, index) in barcodeList" :key="index">
                <ms-headline :title="item.rightTitle">
                  <div class="subtitle-box">
                    <div class="add-box" :class="{ 'add-disabled': ifOut }" @click="eventAddBarcode(item)">
                      <i class="iconfont icon_op-Add-F choose"></i>
                      <span>新增</span>
                    </div>
                    <!-- <div class="sub-tip" v-if="item.noConfiguredNum">
                      <i class="iconfont icon_op-Message-F"></i>
                      还有
                      <span class="num">{{ item.noConfiguredNum }}</span>
                      个项目组合未完成条码配置
                    </div> -->
                  </div>
                </ms-headline>
                <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="item.subList" stripe>
                  <template slot="empty">
                    <empty-index :type="2"></empty-index>
                  </template>
                  <!-- 定制管显示 -->
                  <template v-if="item.ifCustom">
                    <el-table-column prop="combinationName" label="项目组合" header-align="center" align="left" show-overflow-tooltip></el-table-column>
                    <el-table-column prop="barCode" label="匹配前缀" width="100" header-align="left" align="left"></el-table-column>
                    <el-table-column v-if="item.collType === '10140002'" prop="barColor" label="试管颜色" width="100" header-align="center" align="center">
                      <template slot-scope="scope">
                        <div class="color-block" :style="{ background: scope.row.barColor }"></div>
                      </template>
                    </el-table-column>
                    <!-- <el-table-column prop="ifEnable" label="状态" width="60" header-align="center" align="center">
                      <template slot-scope="scope">
                        <div :class="{ status: !scope.row.ifEnable }">
                          {{ scope.row.ifEnable ? '启用' : '停用' }}
                        </div>
                      </template>
                    </el-table-column> -->
                    <el-table-column label="操作" width="80" header-align="center">
                      <template slot-scope="scope">
                        <div class="operate-box">
                          <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-edit" @click="eventEdit(scope.row)" :disabled="ifOut"></el-button>
                          <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="eventDelete(scope.row)" :disabled="ifOut"></el-button>
                        </div>
                      </template>
                    </el-table-column>
                  </template>
                  <!-- 普通管采血 -->
                  <template v-if="!item.ifCustom && item.collType === '10140002'">
                    <el-table-column prop="combinationName" label="项目组合" header-align="center" align="left" show-overflow-tooltip></el-table-column>
                    <el-table-column prop="printNum" label="数量" width="100" header-align="center" align="center"></el-table-column>
                    <el-table-column prop="barColor" label="试管颜色" width="100" header-align="center" align="center">
                      <template slot-scope="scope">
                        <div class="color-block" :style="{ background: scope.row.barColor }"></div>
                      </template>
                    </el-table-column>
                    <!-- <el-table-column prop="ifEnable" label="状态" width="60" header-align="center" align="center">
                      <template slot-scope="scope">
                        <div :class="{ status: !scope.row.ifEnable }">
                          {{ scope.row.ifEnable ? '启用' : '停用' }}
                        </div>
                      </template>
                    </el-table-column> -->
                    <el-table-column label="操作" width="80" header-align="center" align="center">
                      <template slot-scope="scope">
                        <div class="operate-box">
                          <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-edit" @click="eventEdit(scope.row)" :disabled="ifOut"></el-button>
                          <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="eventDelete(scope.row)" :disabled="ifOut"></el-button>
                        </div>
                      </template>
                    </el-table-column>
                  </template>
                  <!-- 普通管-采尿、妇科采集、采便、采白带 -->
                  <template v-if="!item.ifCustom && item.collType !== '10140002'">
                    <el-table-column prop="combinationName" label="项目组合" header-align="center" align="left" show-overflow-tooltip></el-table-column>
                    <el-table-column prop="printNum" width="60" label="数量" header-align="center" align="center"></el-table-column>
                    <el-table-column label="操作" width="80" header-align="center" align="center">
                      <template slot-scope="scope">
                        <div class="operate-box">
                          <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-edit" @click="eventEdit(scope.row)" :disabled="ifOut"></el-button>
                          <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="eventDelete(scope.row)" :disabled="ifOut"></el-button>
                        </div>
                      </template>
                    </el-table-column>
                  </template>
                </el-table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <barcode-dialog ref="barcodeDialogRef" :coll-type="collType" :rule-list="ruleList"></barcode-dialog>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import BarcodeDialog from '@/views/basic/barcode/components/BarcodeDialog'
export default {
  name: 'BasicBarcodeIndex',
  components: {
    BarcodeDialog
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '4fc667fdff0bb6b2',
      layoutActionList: [{ name: 'xz', disabled: false }],
      isActive: 0,
      barcodeList: [],
      collType: [],
      ruleList: [],
      portfolioProjectList: [],
      ifOut: false // 是否外出
    }
  },
  watch: {},
  computed: {},
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
    // 外出体检禁用 新增、修改、取消、保存、删除按钮
    if (this.ifOut) return Tools.disabledLayoutActionBtn(this.layoutActionList)
  },
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    this.getBarcodeList()
    this.getCollType()
    this.getCollRules()
  },
  methods: {
    // 构造树形结构
    handleTree(arr) {
      return arr
        .filter(e => e.upBhkitmcombiCode == e.bhkitmcombiCode || !e.upBhkitmcombiCode)
        .map(e => {
          const list = arr
            .filter(e => e.upBhkitmcombiCode !== e.bhkitmcombiCode)
            .filter(item => e.bhkitmcombiCode == item.upBhkitmcombiCode)
            .map(item => {
              item.disabled = false
              return item
            })
          e.children = list
          return e
        })
    },

    // 获取条码列表
    getBarcodeList() {
      this.barcodeList = []
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBarcodeList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.barcodeList = res.barcodeList
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    // 获取采样码表
    getCollType() {
      this.$msApiCache.simpleCodeCacheValue(this, '1014', success => {
        this.collType = success
      })
    },
    //获取条码规则
    getCollRules() {
      this.$msSystem.get(this.api + '/code/getRuleList-1', { paramType: 2 }, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.ruleList = res.ruleList
      })
    },
    // 滚动与左侧互动
    scrollBarScroll() {
      const scrollTop = this.$refs.wrapRef.scrollTop
      const elementArr = document.getElementsByClassName('main-content-block')
      for (let i = 0; i < elementArr.length; i++) {
        if (elementArr[i].offsetTop > scrollTop) {
          this.isActive = i === 0 ? 0 : i - 1
          return
        }
      }
    },
    eventAddBarcode(obj) {
      // 外出 禁止修改
      if (this.ifOut) return
      if (obj) {
        this.$refs.barcodeDialogRef.msForm.collType = obj.collType
      }
      this.$refs.barcodeDialogRef.title = '添加'
      this.$refs.barcodeDialogRef.dialogVisible = true
    },
    //编辑
    eventEdit(row) {
      this.getBarcodeDetail(row)
    },
    // 获取条码配置详情
    getBarcodeDetail(row) {
      this.$msSystem.get(this.api + '/npe/getBarcode-1', { rid: row.rid }, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.$refs.barcodeDialogRef.selectRow = res.barcode
        this.$refs.barcodeDialogRef.title = '修改'
        this.$refs.barcodeDialogRef.dialogVisible = true
      })
    },
    //删除
    eventDelete(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('是否删除该条数据？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$msSystem.post(
            this.api + '/npe/deleteBarcode-1',
            {
              rid: row.rid
            },
            true,
            true,
            res => {
              if (res.type !== '00') {
                return this.$msSystem.message(res.mess, 'error')
              }
              this.$msSystem.message(res.mess, 'success')
              this.getBarcodeList()
            }
          )
        })
        .catch(() => {})
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.basic-barcode-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-content {
    display: flex;
    flex: 1;
    height: 0;
    .aside {
      width: 160px;
      height: 100%;
      border-right: 1px solid #d8d8d8;
      .step-box {
        position: relative;
        padding: 20px 0 10px 20px;
        .step-item {
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          width: 100%;
          height: 40px;
          padding-left: 20px;
          .tag {
            position: absolute;
            left: 21px;
            display: none;
            width: 11px;
            height: 11px;
            background: rgb(242, 249, 247);
            border: 2px solid #2683eb;
            border-radius: 50%;
          }
          &.active {
            color: #2683eb;
            .tag {
              display: block;
            }
          }
        }
        &::before {
          position: absolute;
          top: 14%;
          left: 26px;
          width: 1px;
          height: 80%;
          content: '';
          background: #c6cfde;
        }
      }
    }
    .main {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      &-content {
        // padding: 10px;
        // box-sizing: border-box;
        position: relative;
        flex: 1;
        height: 0;
        &-block {
          border: 1px solid #c6cfde;
          .sub-tip {
            display: flex;
            align-items: center;
            i {
              color: rgb(255, 64, 79);
            }
            .num {
              margin: 0 5px;
              font-size: 12px;
              color: #ff404f;
            }
          }
          .subtitle-box {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            font-size: 12px;
            .add-box {
              display: flex;
              align-items: center;
              padding-left: 5px;
              cursor: pointer;
              i {
                margin-right: 4px;
                font-size: 16px;
                color: #2683eb;
              }
            }
            .add-disabled {
              cursor: not-allowed;
              opacity: 0.6;
            }
          }
          &:nth-child(n + 2) {
            margin-top: 20px;
          }
          /deep/ .ms-table {
            .operate-box {
              width: 100%;
              text-align: center;
            }
            .color-block {
              width: 16px;
              height: 16px;
              margin: 0 auto;
              border-radius: 2px;
            }
            .el-table__body tr:last-child td {
              box-shadow: none !important;
            }
          }
        }
      }
      .status {
        color: #ff404f;
      }
    }
  }
}
</style>
