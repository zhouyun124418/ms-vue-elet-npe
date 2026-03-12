<template>
  <!-- 一般情况 -->
  <div class="index" style="width:100%;">
    <!-- 症状 -->
    <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
      <ms-subtitle title="症状"></ms-subtitle>
      <div style="padding:0 18px;margin-bottom:8px;">
        <el-row style="width:98%;">
          <el-checkbox-group v-model="checkList" @change="checkListChange" :disabled="isDisabled">
            <div v-for="(item, index) in dataList" :key="index">
              <el-col v-if="index !== dataList.length - 1" :span="3">
                <el-checkbox class="ms-checkbox" :label="item.codeNo">{{ item.codeName }}</el-checkbox>
              </el-col>
              <el-col v-else style="display: flex;">
                <el-checkbox class="ms-checkbox" :label="item.codeNo">{{ item.codeName }}</el-checkbox>
                <el-form-item
                  label-width="0px"
                  style="flex:1;margin-left:8px;"
                  prop="othsym"
                  :rules="[
                    {
                      required: checkList.indexOf(dataList[dataList.length - 1].codeNo) !== -1,
                      validator: (rule, value, callback) => {
                        return $msValidate.message(rule, value, callback, '请输入其他症状')
                      },
                      trigger: ['change', 'blur']
                    }
                  ]"
                >
                  <el-input class="ms-input" style="width:100%!important;" v-model="msForm.othsym" :disabled="isDisabled || checkList.indexOf(dataList[dataList.length - 1].codeNo) == -1" clearable></el-input>
                </el-form-item>
              </el-col>
            </div>
          </el-checkbox-group>
        </el-row>
      </div>
      <!-- 一般情况 -->
      <div>
        <ms-subtitle title="一般情况"></ms-subtitle>
        <div class="generalsituation">
          <div>
            <!-- 老年人健康状态自我评估 -->
            <span>
              老年人健康状态自我评估
            </span>
            <el-form-item
              label-width="0px"
              prop="jkztzwpg"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请选择老年人健康状态自我评估')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-radio-group v-model="msForm.jkztzwpg" style="margin-top:-3px;" :disabled="isDisabled">
                <el-radio class="ms-radio" :label="1">满意</el-radio>
                <el-radio class="ms-radio" :label="2">基本满意</el-radio>
                <el-radio class="ms-radio" :label="3">说不清楚</el-radio>
                <el-radio class="ms-radio" :label="4">不太满意</el-radio>
                <el-radio class="ms-radio" :label="5">不满意</el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
          <div class="generalsituation-second">
            <!-- 老年人认知功能 -->
            <div style="min-width: 420px;">
              <span>
                老年人认知功能
              </span>
              <el-radio-group v-model="msForm.rznl" style="margin-top:-3px;" :disabled="isDisabled">
                <el-radio class="ms-radio" :label="1">粗筛阴性</el-radio>
                <el-radio class="ms-radio" :label="2">粗筛阳性</el-radio>
              </el-radio-group>
              <el-form-item
                label-width="0px"
                style="flex:1;margin-left:8px;"
                prop="jyzlztjc"
                :rules="[
                  {
                    required: msForm.rznl == 2,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入老年人认知功能得分')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-input class="ms-input" v-model="msForm.jyzlztjc" @input="$msValidate.number(msForm, 'jyzlztjc', 'input')" :disabled="isDisabled || msForm.rznl == 1" clearable></el-input>
              </el-form-item>
            </div>
            <!-- 老年人情感状态 -->
            <div style="min-width: 420px;">
              <span>
                老年人情感状态
              </span>
              <el-radio-group v-model="msForm.qgzt" style="margin-top:-3px;" :disabled="isDisabled">
                <el-radio class="ms-radio" :label="1">粗筛阴性</el-radio>
                <el-radio class="ms-radio" :label="2">粗筛阳性</el-radio>
              </el-radio-group>
              <el-form-item
                label-width="0px"
                style="flex:1;margin-left:8px;"
                prop="yypfjc"
                :rules="[
                  {
                    required: msForm.qgzt == 2,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入老年人情感状态得分')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-input class="ms-input" v-model="msForm.yypfjc" @input="$msValidate.number(msForm, 'yypfjc', 'input')" :disabled="isDisabled || msForm.qgzt == 1" clearable></el-input>
              </el-form-item>
            </div>
          </div>
        </div>
        <div style="margin-top:8px;border-top: 1px solid #d0d5d7;">
          <el-table class="ms-table" ref="jkztzwpgTable" style="width: 100%;" row-key="rid" :data="tabledataList" @cell-click="cellClick" :cell-style="cellStyle" :row-class-name="tableRowClassName">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <!-- <el-table-column prop="num" label="编号" width="60" header-align="center" align="center"></el-table-column> -->
            <el-table-column prop="evalTitle" label="老年人生活自理能力评估" min-width="300" header-align="center" align="left">
              <template slot-scope="scope">
                <span style="display:flex;align-items:center;font-size:12px;">
                  <span>{{ scope.row.evalTitle }}</span>
                </span>
              </template>
            </el-table-column>
            <el-table-column label="程度等级" header-align="center">
              <el-table-column prop="" label="可自理" width="200" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <span style="display:inline-block;width:100%;height:100%;">
                    {{ contentText(scope) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="" label="轻度依赖" width="200" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <span style="display:inline-block;width:100%;height:100%;">
                    {{ contentText(scope) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="" label="中度依赖" width="200" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <span style="display:inline-block;width:100%;height:100%;">
                    {{ contentText(scope) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="" label="不能自理" width="200" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <span style="display:inline-block;width:100%;height:100%;">
                    {{ contentText(scope) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="" label="评分" width="60" header-align="center" align="center">
                <template slot-scope="scope">
                  <span style="display:inline-block;width:100%;height:100%;">
                    {{ scope.row.parameterPgsxlvList[scope.row.checkedCell] && scope.row.parameterPgsxlvList[scope.row.checkedCell].grade }}
                  </span>
                </template>
              </el-table-column>
            </el-table-column>
          </el-table>
          <ms-headline title="">
            <div style="display:flex;align-items:center;">
              <span style="color:#DE4B4B;">综合评价:{{ evaluation }}</span>
              <span style="padding:0 4px 0 10px;line-height: 16px;">总分</span>
              <span style="font-size:16px;color:#DE4B4B;">{{ count }}</span>
            </div>
          </ms-headline>
        </div>
      </div>
    </el-form>
  </div>
</template>

<script>
export default {
  name: '',
  // 定义属性
  props: {
    age: {},
    isDisabled: {
      type: Boolean,
      default: false
    },
    oldPeopleBhk: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      first: true,
      msForm: {
        exmsymList: [],
        jkztzwpg: 1,
        rznl: 1,
        jyzlztjc: '',
        qgzt: 1,
        yypfjc: '',
        exmitmphpgsxList: [],
        othsym: ''
      },
      rules: {},
      // 症状
      dataList: [],
      checkList: [],
      tabledataList: [],
      row: '',
      column: '',
      oldObj: {
        msForm: {},
        checkList: [],
        tabledataList: []
      },
      indexList: []
    }
  },
  // 方法集合
  methods: {
    // 解决切换闪烁问题
    setPage() {
      this.$nextTick(() => {
        this.$refs.jkztzwpgTable?.doLayout()
      })
    },
    saveDataList() {
      const { jkztzwpg, rznl, jyzlztjc, qgzt, yypfjc } = this.msForm
      const exmsymList = []
      // 选中的症状
      this.checkList.forEach(item => {
        if (this.dataList[this.dataList?.length - 1].codeNo == item) {
          exmsymList.push({
            sym: item,
            othsym: this.msForm.othsym
          })
        } else {
          exmsymList.push({
            sym: item
          })
        }
      })
      // 问诊公卫老年人生活自理能力自我评估
      const exmitmphpgsxList = []
      this.tabledataList.forEach(obj => {
        exmitmphpgsxList.push({
          pgsxlvId: obj.parameterPgsxlvList[obj.checkedCell]?.rid,
          grade: obj.parameterPgsxlvList[obj.checkedCell]?.grade
        })
      })
      this.$emit('tabIndexFirst', false)
      return {
        jkztzwpg,
        rznl,
        jyzlztjc,
        qgzt,
        yypfjc,
        exmsymList,
        exmitmphpgsxList
      }
    },
    isModify() {
      this.$set(this.oldObj, 'msForm', this.msForm)
      this.$set(this.oldObj, 'checkList', this.checkList.join(''))
      this.$set(this.oldObj, 'tabledataList', this.tabledataList)
      return this.firstData == this.$msSm.md5(JSON.stringify(this.oldObj))
    },
    // 提交保存的数据
    async saveData(type) {
      return new Promise((resolve, reject) => {
        if (type == 1) {
          resolve(this.saveDataList())
        }
        if (type == 2 || type == 3) {
          this.$refs.msForm.validate(val => {
            if (val) {
              // let count = 0
              // this.tabledataList.forEach(obj => {
              //   if (obj.checkedCell < 0) count += 1
              // })
              // if (count > 0) {
              //   this.$emit('tabIndexFirst', true)
              //   this.$msSystem.message('请完整填写老年人生活自理能力评估', 'error')
              //   resolve(false)
              // } else {
              //   resolve(this.saveDataList())
              // }
              resolve(this.saveDataList())
            } else {
              this.$emit('tabIndexFirst', true)
              resolve(false)
            }
          })
        }
      })
    },
    //获取数据
    getDataList(data, tabledataList, dataList) {
      this.dataList = dataList
      this.tabledataList = tabledataList
      if (!data.jkztzwpg) {
        // 默认满意
        data.jkztzwpg = 1
      }
      this.msForm = JSON.parse(JSON.stringify(data))
      // 情感状态默认阴性
      if (!this.msForm.qgzt) {
        this.msForm.qgzt = 1
      }
      //认知能力默认阴性
      if (!this.msForm.rznl) {
        this.msForm.rznl = 1
      }
      this.isFirst = true
      // 症状
      data.exmsymList?.forEach(obj => {
        if (obj.sym) this.checkList.push(obj.sym)
        if (obj.othsym) this.$set(this.msForm, 'othsym', obj.othsym)
      })
      this.checkList = Array.from(new Set(this.checkList))
      // 自理能力评估
      const list = []
      this.msForm.exmitmphpgsxList?.forEach(obj => {
        list.push(obj.pgsxlvId)
      })
      this.tabledataList.forEach(obj => {
        obj.parameterPgsxlvList.forEach(item => {
          if (list.indexOf(item.rid) !== -1) {
            switch (item.pgsxlv) {
              case 1:
                obj.checkedCell = 0
                obj.checkedpgsxdesc = item.pgsxdesc
                break
              case 2:
                obj.checkedCell = 1
                obj.checkedpgsxdesc = item.pgsxdesc

                break
              case 3:
                obj.checkedCell = 2
                obj.checkedpgsxdesc = item.pgsxdesc

                break
              case 4:
                obj.checkedCell = 3
                obj.checkedpgsxdesc = item.pgsxdesc

                break
            }
          }
        })
      })
      this.$nextTick(() => {
        this.$set(this.oldObj, 'msForm', this.msForm)
        this.$set(this.oldObj, 'checkList', this.checkList.join(''))
        this.$set(this.oldObj, 'tabledataList', this.tabledataList)
        this.str = this.checkList.join('')
        this.firstData = this.$msSm.md5(JSON.stringify(this.oldObj))
        this.$refs.msForm.clearValidate()
      })
    },
    tableRowClassName({ row, rowIndex }) {
      row.row_index = rowIndex
    },
    resetStyle(row) {
      this.row = {}
      this.column = {}
      row.checkedpgsxdesc = ''
      row.checkedCell = -10
    },
    setStyle(row, column, type) {
      this.row = row
      this.column = column
      row.checkedpgsxdesc = row.parameterPgsxlvList[type].pgsxdesc
      row.checkedCell = type
    },
    cellClick(row, column, cell) {
      if (this.isDisabled || cell.innerText == '') return
      this.isFirst = false
      if (this.indexList.indexOf(row.row_index) == -1) this.indexList.push(row.row_index)
      if (column.label == '可自理') {
        // 程度描述
        if (row.checkedCell == 0) {
          this.resetStyle(row)
        } else {
          this.setStyle(row, column, 0)
        }
      } else if (column.label == '轻度依赖') {
        if (row.checkedCell == 1) {
          this.resetStyle(row)
        } else {
          this.setStyle(row, column, 1)
        }
      } else if (column.label == '中度依赖') {
        if (row.checkedCell == 2) {
          this.resetStyle(row)
        } else {
          this.setStyle(row, column, 2)
        }
      } else if (column.label == '不能自理') {
        if (row.checkedCell == 3) {
          this.resetStyle(row)
        } else {
          this.setStyle(row, column, 3)
        }
      }
    },
    cellStyle({ row, column, rowIndex, columnIndex }) {
      if (this.isDisabled && columnIndex > 0 && columnIndex < 6) {
        if (row.checkedCell == columnIndex - 1) {
          return 'z-index:10;color:#007F4C!important;background: #f1fcfe!important;cursor: not-allowed;padding:1px 1px!important;'
        } else {
          return 'z-index:10;cursor: not-allowed;padding:1px 1px!important;'
        }
      }
      if (this.row === row && this.column === column) {
        return 'box-sizing: border-box;z-index:10;color:#007F4C!important;background: #f1fcfe!important;border: 1px solid #41b678!important;box-shadow: 0px 1px 0px 0px #f5f7fb, 0px 1px 0px 0px #e3e7ed;cursor: pointer;padding:0px 0px!important;'
      } else {
        if (row.checkedCell == columnIndex - 1) {
          return 'box-sizing: border-box;z-index:10;color:#007F4C!important;background: #f1fcfe!important;box-shadow: 0px 1px 0px 0px #f5f7fb, 0px 1px 0px 0px #e3e7ed;cursor: pointer;padding:1px 1px!important;'
        }
      }
      if (row.checkedCell < 0 && columnIndex > 0 && !this.isFirst && this.indexList.indexOf(rowIndex) !== -1) {
        return 'box-sizing: border-box;z-index:10;background: rgb(255, 235, 240)!important;cursor: pointer;padding:1px 1px!important;'
      }
      if (row.parameterPgsxlvList[columnIndex - 1]?.pgsxdesc) {
        if (columnIndex > 0 && columnIndex < 5) {
          return 'box-sizing: border-box;cursor: pointer;padding:1px 1px!important;'
        }
      } else {
        if (columnIndex > 0 && columnIndex < 5) {
          return 'cursor: not-allowed;'
        }
      }
    },
    // 症状
    checkListChange() {
      const arr = this.dataList.filter(obj => {
        return obj.codeName == '无症状'
      })
      if (this.checkList?.length == 0) {
        this.checkList = [arr[0].codeNo]
      }
      //点击无症状清空其他症状，点击其他症状清空无症状
      if (this.checkList[this.checkList?.length - 1] == arr[0].codeNo) {
        this.checkList = [arr[0].codeNo]
        // this.msForm.othsym = ''
        this.$set(this.msForm, 'othsym', '')

        this.$refs.msForm.fields.map(i => {
          if (i.prop === `othsym`) {
            i.clearValidate()
          }
        })
      } else {
        this.checkList = this.checkList.filter(item => {
          return item !== arr[0].codeNo
        })
      }
      const arr1 = this.dataList.filter(obj => {
        return obj.codeName == '其他'
      })
      if (this.checkList.indexOf(arr1[0].codeNo) == -1) {
        // this.msForm.othsym = ''
        this.$set(this.msForm, 'othsym', '')
        this.$refs.msForm.fields.map(i => {
          if (i.prop === `othsym`) {
            i.clearValidate()
          }
        })
      }
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    // 综合评价
    evaluation() {
      if (this.count == null) {
        return ''
      } else if (this.count >= 0 && this.count <= 3) {
        return '可自理'
      } else if (this.count >= 4 && this.count <= 8) {
        return '轻度依赖'
      } else if (this.count >= 9 && this.count <= 18) {
        return '中度依赖'
      } else {
        return '不能自理'
      }
    },
    // 总分
    count() {
      let num = null
      this.tabledataList.forEach(obj => {
        if (obj.checkedCell >= 0) {
          num += obj.parameterPgsxlvList[obj.checkedCell]?.grade
        }
      })
      return num
    },
    contentText() {
      return scope => {
        switch (scope.column.label) {
          case '可自理':
            return scope.row.parameterPgsxlvList[0].pgsxdesc
          case '轻度依赖':
            return scope.row.parameterPgsxlvList[1].pgsxdesc
          case '中度依赖':
            return scope.row.parameterPgsxlvList[2].pgsxdesc
          case '不能自理':
            return scope.row.parameterPgsxlvList[3].pgsxdesc
        }
      }
    }
  },
  // 监控data中的数据变化
  watch: {
    msForm: {
      handler(newV) {
        this.$emit('updatePage')
      },
      deep: true
    },
    'msForm.rznl': {
      handler(newV) {
        if (newV == 1) {
          this.msForm.jyzlztjc = ''
          this.$refs.msForm.fields.map(i => {
            if (i.prop === `jyzlztjc`) {
              i.clearValidate()
            }
          })
        }
      }
    },
    'msForm.qgzt': {
      handler(newV) {
        if (newV == 1) {
          this.msForm.yypfjc = ''
          this.$refs.msForm.fields.map(i => {
            if (i.prop === `yypfjc`) {
              i.clearValidate()
            }
          })
        }
      }
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {
    if (!this.first) {
      this.$emit('setediting')
    } else {
      this.first = false
    }
  }, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.index {
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
  font-size: 12px;
  font-weight: 400;
  line-height: 12px;
  color: #202937;
  text-align: left;
  .generalsituation {
    padding: 0 18px;
    margin-top: 8px;
    &-second {
      display: flex;
      flex-wrap: wrap;
      > div {
        min-width: 400px;
      }
    }
  }
  /deep/.el-table tbody tr:hover > td {
    background-color: transparent !important;
  }
}
</style>
