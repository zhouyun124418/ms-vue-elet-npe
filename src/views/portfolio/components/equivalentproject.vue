<template>
  <div class="epquivalent-project-index">
    <el-dialog class="dialog" custom-class="ms-dialog standard-dialog" title="等价项目维护" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @opened="bhkItmOpened" @close="closeDialog" top="5vh" v-el-drag :before-close="beforeClose">
      <div style="height: 234px; overflow-y: auto;">
        <div class="head-operation">
          <div>
            <el-button class="ms-button ms-button-text-icon-28" @click="save">保存</el-button>
            <el-button class="ms-button ms-button-text-icon-28" :disabled="!isEdit" @click="cancleEdit">取消</el-button>
          </div>
          <div class="head-tip">数字越大，优先级越高</div>
        </div>
        <div style="height: 186px; overflow-y: auto;">
          <div class="symptom-box">
            <div class="symptom-box-title symptom-box-row">
              <div class="symptom-box-col" style="flex:1">操作</div>
              <div class="symptom-box-col" style="flex:5">项目组合</div>
              <div class="symptom-box-col" style="flex:2">优先级</div>
              <div class="symptom-box-col" style="flex:1">操作</div>
              <div class="symptom-box-col" style="flex:5">项目组合</div>
              <div class="symptom-box-col" style="flex:2">优先级</div>
            </div>
            <div class="symptom-box-content">
              <div class="symptom-box-row" v-for="(item, index) in djxmList" :key="index" style="width:50%">
                <div class="symptom-box-col" style="flex:1">
                  <div class="table-action">
                    <i :class="`iconfont icon_op-AddLine-L`" @click="addRow()" style="margin-right: 10px;"></i>
                    <i :class="`iconfont icon_op-SubtractLine-L`" @click="deleteAddedRow(index)"></i>
                  </div>
                </div>
                <div class="symptom-box-col" style="flex:5">
                  <el-select class="ms-select" style="width: 150px% !important;" popper-class="ms-select-popper" v-model="item.fkByBhkitmcombiId.rid" placeholder="" clearable filterable :filter-method="selectFilter" @change="selectChange" @blur="selectChange2">
                    <el-option v-for="item2 in bhkitmcombiList" :key="item2.rid" :label="item2.bhkitmcombiName" :value="item2.rid"></el-option>
                  </el-select>
                </div>
                <div class="symptom-box-col" style="flex:2" :class="{ 'flex-line': (index + 1) % 2 != 0 }">
                  <el-input class="ms-input" v-model="item.equLevel" placeholder="" clearable @input="$msValidate.number(item, 'equLevel', undefiend, 0)" style="width: 80px !important;"></el-input>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="epquivalent-project-list">
        <el-table class="ms-table" height="100%" style="width: 100%;border-top: 1px solid #d0d5d7!important;" row-key="rid" :data="searchList" border stripe>
          <template slot="empty">
            <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
          </template>
          <el-table-column label="等价项目组合" min-width="100" header-align="left" align="left">
            <template slot-scope="scope">
              <el-tooltip :content="montageWords(scope.row.expListContent)" placement="top-start" :disabled="false">
                <span>{{ montageWords(scope.row.expListContent) }}</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" header-align="center" align="center">
            <template slot-scope="scope">
              <el-button class="ms-button ms-button-text-24" type="text" @click="handleEdit(scope.row)" style="padding: 0 !important;font-size: 12px !important;">修改</el-button>
              <el-button class="ms-button ms-button-text-24" type="text" @click="handleDelete(scope.row)" style="padding: 0 !important;font-size: 12px !important;">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'EquivalentProject',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      itemVisible: false,
      itemNameSearch: null,
      selectBusinessListRef: 'selectBusinessList_' + this.$msSystem.uuid(),
      msForm: {
        equLevel: null,
        breakfastName: null,
        breakfastLevel: null,
        chgitmId: null,
        ifEnable: false,
        fkByChgitmId: {
          chgitmName: null
        }
      },
      rules: {},
      // 表格
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      dataList: [],
      currentrow: null,
      isdisabled: false,
      djxmList: [
        { fkByBhkitmcombiId: { rid: '' }, equLevel: '' },
        { fkByBhkitmcombiId: { rid: '' }, equLevel: '' }
      ],
      bhkitmcombiList: [],
      bhkitmcombiListbak: [],
      searchList: [],
      isEdit: false //用来判断是否在修改中
    }
  },
  components: {},
  // 方法集合
  methods: {
    selectChange() {
      this.bhkitmcombiList = this.bhkitmcombiListbak
    },

    selectChange2() {
      setTimeout(() => {
        this.bhkitmcombiList = this.bhkitmcombiListbak
      }, 500)
    },

    //自定义搜索
    selectFilter(value) {
      if (value) {
        this.bhkitmcombiList = this.bhkitmcombiListbak.filter(item => item.bhkitmcombiName.includes(value) || item.pyxName.includes(value.toUpperCase()))
      } else {
        this.bhkitmcombiList = this.bhkitmcombiListbak
      }
    },

    bhkItmOpened() {},
    showDialog() {
      this.itemVisible = true
      this.getBhkitmcombiList()
      this.getEquList()
    },

    //拼接文字
    montageWords(list) {
      let str = ''
      list.map(item => {
        str = str + item.bhkitmcombiName + '，优先级：' + item.equLevel + '；'
      })
      return str
    },
    // 获取树形危害因素
    getBhkitmcombiList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBhkitmcombiList-1', {}, true, true, result => {
        if (result.type == '00') {
          this.bhkitmcombiList = []
          const temp = result.bhkitmcombiList

          temp.forEach(item => {
            item.disabled = true
            if (item.children && item.children.length > 0) {
              item.children.map(item2 => {
                this.bhkitmcombiList.push(item2)
              })
            }
          })
          this.bhkitmcombiListbak = JSON.parse(JSON.stringify(this.bhkitmcombiList))
        } else if (result.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: result.mess } })
        } else {
          this.$msSystem.message(`${result.mess}`, 'error')
        }
        this.$store.commit('ROUTER_LOADING', false)
      })
    },

    // 获取等价组合数据
    getEquList() {
      this.$msSystem.get(this.api + '/npe/getEquBhkitmcombiList-1', {}, true, true, this.EquListSuccess)
    },
    EquListSuccess(data) {
      if (data.type === '00') {
        this.searchList = data.equBhkitmcombiList
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
    },
    closeDialog() {
      this.searchList = []
      this.isEdit = false
      this.djxmList = [
        { fkByBhkitmcombiId: { rid: '' }, equLevel: '' },
        { fkByBhkitmcombiId: { rid: '' }, equLevel: '' }
      ]
    },
    // 取消前判断
    beforeClose() {
      if (this.isEdit) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('当前还有未修改的表单未提交,是否确认关闭', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.itemVisible = false
          })
          .catch(() => {})
      } else {
        this.itemVisible = false
      }
    },
    // 确认
    handleConfirm() {
      if (this.isEdit) return this.$msSystem.message('当前还有未修改的表单未提交，请进行保存或者取消', 'error')
      this.itemVisible = false
    },

    //删除
    handleDelete(row) {
      this.$msSystem.postJson(this.api + '/npe/deleteEquBhkitmcombi-1', { equGroup: row.equGroup }, true, true, this.deleteSuccess)
    },

    deleteSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message(data.mess, 'success')
        this.$msApiCache.currencyCacheClear(this, CodeEnum.EQU_BHKITMCOMBI.key)
        this.getEquList()
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
    },

    //删除行
    deleteAddedRow(index) {
      if (this.djxmList.length == 2) {
        this.$msSystem.message(`至少存在2个等价项目`, 'error')
        return false
      }
      this.djxmList.splice(index, 1)
    },
    addRow() {
      this.djxmList.push({
        fkByBhkitmcombiId: { rid: '' },
        equLevel: ''
      })
    },

    handleEdit(row) {
      this.isEdit = true
      this.currentEquGroup = row.equGroup
      this.djxmList = JSON.parse(JSON.stringify(row.expListContent))
    },

    //取消编辑
    cancleEdit() {
      this.isEdit = false
      this.currentEquGroup = ''
      this.djxmList = [
        { fkByBhkitmcombiId: { rid: '' }, equLevel: '' },
        { fkByBhkitmcombiId: { rid: '' }, equLevel: '' }
      ]
    },

    //保存
    save() {
      let finalLength = this.djxmList.length //设置长度，通过for循环去除空的选项
      const ridArray = [] //定义rid数组，通过for循环把所有的rid放进去，后续判断是否有重复
      const equLevel = [] //定义优先级数组，通过for循环把所有的优先级放进去，后续判断是否有重复
      let flag = true
      const equBhkitmcombiExpList = []
      for (let i = 0; i < this.djxmList.length; i++) {
        const item = this.djxmList[i]
        if (!item.fkByBhkitmcombiId.rid && !item.equLevel) {
          finalLength = finalLength - 1
        }
        if (item.fkByBhkitmcombiId.rid == '' && item.equLevel != '') {
          this.$msSystem.message(`填写顺序的记录必须选择等价项目`, 'error')
          flag = false
          break
        }

        if (item.fkByBhkitmcombiId.rid != '' && item.equLevel == '') {
          flag = false
          this.$msSystem.message(`选择等价项目的行必须填写优先级顺序`, 'error')
          break
        }
        if (item.equLevel && item.fkByBhkitmcombiId.rid) {
          ridArray.push(item.fkByBhkitmcombiId.rid)
          equLevel.push(Number(item.equLevel))
          //判断是否是编辑，编辑则多传一个rid
          if (this.isEdit) {
            equBhkitmcombiExpList.push({
              fkByBhkitmcombiId: item.fkByBhkitmcombiId,
              equLevel: item.equLevel,
              rid: item.rid || null,
              equGroup: this.currentEquGroup
            })
          } else {
            equBhkitmcombiExpList.push({
              fkByBhkitmcombiId: item.fkByBhkitmcombiId,
              equLevel: item.equLevel
            })
          }
        }
      }
      if (!flag) return false
      if ([...new Set(ridArray)].length < finalLength) {
        this.$msSystem.message(`存在相同的等价项目，不可保存`, 'error')
        return false
      }

      if ([...new Set(equLevel)].length < finalLength) {
        this.$msSystem.message(`存在相同的优先级顺序，不可保存`, 'error')
        return false
      }

      if (finalLength < 2) {
        this.$msSystem.message(`至少选择2个项目`, 'error')
        return false
      }
      const params = {
        equBhkitmcombiExpList: equBhkitmcombiExpList
      }

      if (this.isEdit) {
        params.equGroup = this.currentEquGroup
      }
      this.$msSystem.postJson(this.api + '/npe/addOrModifyEquBhkitmcombi-1', params, true, true, this.saveSuccess)
    },

    saveSuccess(data) {
      if (data.type === '00') {
        this.$msSystem.message(data.mess, 'success')
        this.cancleEdit()
        this.getEquList()
        this.$msApiCache.currencyCacheClear(this, CodeEnum.EQU_BHKITMCOMBI.key)
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {}
}
</script>

<style lang="less" scoped>
.epquivalent-project-index {
  .head-operation {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px;
    .head-tip {
      font-size: 14px;
      color: #f29542;
    }
  }
  /deep/.ms-table {
    .el-table__body tr td:last-child .cell {
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
    }
    .cell {
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
    }
  }
}
.epquivalent-project-list {
  height: calc(100% - 234px);
}
.symptom-box {
  &-title {
    height: 30px;
    line-height: 30px;
    color: #14285d !important;
    background: #dee6ee !important;
    > div {
      border-bottom: none !important;
    }
  }
  &-content {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    .flex-line {
      border-right: 1px solid #c6cfde;
    }
  }
  .symptom-box-row {
    display: flex;
    .symptom-box-col {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 5px 10px;
      font-size: 12px;
      color: #202937;
      border-bottom: 1px solid #c6cfde;
      &:nth-child(n + 2) {
        border-left: 1px solid #c6cfde;
      }
    }
  }
  .icon_op-AddLine-L {
    color: rgb(38, 131, 235) !important;
    cursor: pointer;
  }
  .icon_op-SubtractLine-L {
    color: rgb(245, 99, 111) !important;
    cursor: pointer;
  }
}
</style>
