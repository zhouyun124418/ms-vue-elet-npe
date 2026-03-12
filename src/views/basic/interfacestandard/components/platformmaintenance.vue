<template>
  <el-dialog v-el-drag custom-class="ms-dialog" top="5vh" title="平台维护" width="1000px" :visible.sync="dialogVisible" @open="opendialog" @close="closedialog" :close-on-click-modal="false">
    <el-container>
      <el-aside width="100%" style="border-right:1px solid #C6CFDE">
        <el-form class="ms-form" ref="msForm" label-width="100px" label-position="right" :rules="rules" :model="msForm" :inline="true">
          <div style="margin-top:8px;">
            <!-- 平台编码 -->
            <el-form-item label="平台编码" prop="uid">
              <el-input class="ms-input" style="width:400px!important;" v-model="msForm.uid" placeholder="" clearable :disabled="true"></el-input>
            </el-form-item>
            <!-- 状态 -->
            <el-form-item label="状态" prop="ifEnable">
              <el-radio-group v-model="msForm.ifEnable">
                <el-radio class="ms-radio" :label="true">启用</el-radio>
                <el-radio class="ms-radio" :label="false">停用</el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
          <div>
            <!-- 实现类 -->
            <el-form-item label="实现类">
              <el-select class="ms-select" style="width:400px!important;" filterable popper-class="ms-select-popper" v-model="msForm.dockpfClass" placeholder="请选择" clearable @change="dockpfClassChange">
                <el-option v-for="item in dockPlatformList" :key="item.dockpfClass" :label="item.dockpfName" :value="item.dockpfClass"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div>
            <!-- 平台名称 -->
            <el-form-item label="平台名称" prop="dockpfName">
              <el-input class="ms-input" style="width:800px!important;" v-model="msForm.dockpfName" placeholder="" clearable></el-input>
            </el-form-item>
          </div>
          <div>
            <!-- 业务名称 -->
            <!-- <el-form-item label="业务类别" prop="busTypeList">
              <el-select class="ms-select" style="width:800px!important;" multiple popper-class="ms-select-popper" v-model="msForm.busTypeList" placeholder="请选择" clearable>
                <el-option v-for="item in busTypeList" :key="item.busType" :label="item.busTypeName" :value="item.busType"></el-option>
              </el-select>
            </el-form-item> -->
          </div>
          <el-form-item label="appid" style="width:calc(100% - 20px)!important;">
            <el-input class="ms-input" style="width:800px!important;" v-model="msForm.appId" placeholder="请输入" clearable></el-input>
          </el-form-item>
          <el-form-item label="appsecret" style="width:calc(100% - 20px)!important;">
            <el-input class="ms-input" style="width:800px!important;" v-model="msForm.secret" placeholder="请输入" clearable></el-input>
          </el-form-item>
          <div>
            <el-form-item label="标记">
              <el-select class="ms-select" style="width:200px!important;" popper-class="ms-select-popper" v-model="msForm.dockIdent" placeholder="请选择" clearable>
                <el-option v-for="item in itemList" :key="item.identCode" :label="item.identName" :value="Number(item.identCode)"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="对接方式">
              <el-radio-group v-model="msForm.dockType">
                <el-radio class="ms-radio" :label="1">同步</el-radio>
                <el-radio class="ms-radio" :label="2">异步</el-radio>
              </el-radio-group>
            </el-form-item>
            <!-- <el-form-item label="开启时间段" prop="startHour">
              <el-select class="ms-select" style="width:80px!important;" popper-class="ms-select-popper" v-model="msForm.startHour" placeholder="请选择" clearable>
                <el-option v-for="item in timeArray" :key="item.value" :label="item.label" :value="item.value"></el-option>
              </el-select>
              -
              <el-select class="ms-select" style="width:80px!important;" popper-class="ms-select-popper" v-model="msForm.endHour" placeholder="请选择" clearable>
                <el-option v-for="item in timeArray" :key="item.value" :label="item.label" :value="item.value"></el-option>
              </el-select>
            </el-form-item> -->
          </div>
          <div>
            <el-form-item label="开始对接日期" prop="startDay">
              <div class="platform-flex">
                <div class="platform-flex-item">
                  <span class="platform-flex-item-right">从今天起往前</span>
                  <el-input class="ms-input" style="width:100px !important;" v-model="msForm.startDay" placeholder="" clearable maxlength="3" @input="$msValidate.positiveInteger($data['msForm'], 'startDay')"></el-input>
                  <span class="platform-flex-item-left">天</span>
                </div>
                <div class="platform-flex-item">
                  <span class="platform-flex-item-icon"></span>
                  <span class="platform-flex-item-info">设置为空，对接全部体检记录；设置具体天数，只对接体检日期在开始对接日期后的体检记录；</span>
                </div>
              </div>
            </el-form-item>
          </div>
          <div>
            <el-form-item label="对接参数" prop="ifEnable">
              <el-input class="ms-textarea" type="textarea" :autosize="{ minRows: 3, maxRows: 3 }" style="width:782px!important;" v-model="msForm.dockParameter" maxlength="2000"></el-input>
            </el-form-item>
          </div>
        </el-form>
      </el-aside>
    </el-container>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: '',
  // 定义属性
  data() {
    const timeCheck = (rule, value, callback) => {
      if ((value === '' && this.msForm.endHour === '') || (value !== '' && this.msForm.endHour !== '')) {
        callback()
      }
      if ((value === '' && this.msForm.endHour !== '') || (value !== '' && this.msForm.endHour === '')) {
        callback(new Error('开启时间段必须全部填写或都不填写'))
      }
    }
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      rid: null,
      msForm: {
        uid: '',
        ifEnable: true,
        dockpfName: '',
        dockpfClass: '',
        dockParameter: '',
        dockType: 1,
        dockIdent: '',
        busTypeList: [],
        startHour: '',
        startDay: '',
        endHour: '',
        appId: '',
        secret: '',
        tsDockpfBustypeList: []
      },
      timeArray: [
        {
          label: '00:00',
          value: 0
        },
        {
          label: '01:00',
          value: 1
        },
        {
          label: '02:00',
          value: 2
        },
        {
          label: '03:00',
          value: 3
        },
        {
          label: '04:00',
          value: 4
        },
        {
          label: '05:00',
          value: 5
        },
        {
          label: '06:00',
          value: 6
        },
        {
          label: '07:00',
          value: 7
        },
        {
          label: '08:00',
          value: 8
        },
        {
          label: '09:00',
          value: 9
        },
        {
          label: '10:00',
          value: 10
        },
        {
          label: '11:00',
          value: 11
        },
        {
          label: '12:00',
          value: 12
        },
        {
          label: '13:00',
          value: 13
        },
        {
          label: '14:00',
          value: 14
        },
        {
          label: '15:00',
          value: 15
        },
        {
          label: '16:00',
          value: 16
        },
        {
          label: '17:00',
          value: 17
        },
        {
          label: '18:00',
          value: 18
        },
        {
          label: '19:00',
          value: 19
        },
        {
          label: '20:00',
          value: 20
        },
        {
          label: '21:00',
          value: 21
        },
        {
          label: '22:00',
          value: 22
        },
        {
          label: '23:00',
          value: 23
        }
      ],
      rules: {
        dockpfName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入平台名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        busTypeList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择业务类别')
            },
            trigger: ['change', 'blur']
          }
        ],
        startHour: [
          {
            validator: timeCheck,
            trigger: ['change', 'blur']
          }
        ]
        // dockpfClass: [
        //   {
        //     required: true,
        //     validator: (rule, value, callback) => {
        //       return this.$msValidate.message(rule, value, callback, '请输入实现类')
        //     },
        //     trigger: ['change', 'blur']
        //   }
        // ]
      },
      itemList: [],
      busTypeList: [],
      dockPlatformList: []
    }
  },
  // 方法集合
  methods: {
    dockpfClassChange() {
      const obj = this.dockPlatformList.find(it => it.dockpfClass == this.msForm.dockpfClass)
      this.msForm.tsDockpfBustypeList = obj?.tsDockpfBustypeList
    },
    getDockIdentList() {
      this.$msSystem.get(this.api + '/npe/getDockIdentList-1', {}, true, true, ({ type, dataList }) => {
        if (type === '00') {
          this.itemList = dataList
        }
      })
    },
    setShow(checkedRid = '') {
      this.getDockIdentList()
      this.getDockPlatformList()
      if (checkedRid) {
        this.getDockpf(checkedRid)
      }
      this.dialogVisible = true
    },
    opendialog() {
      this.getBusTypeList()
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    getDockPlatformList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getDockPlatformList-1', {}, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.dockPlatformList = res.dockPlatformList
      })
    },
    getBusTypeList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBusTypeList-1', {}, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.busTypeList = res.busTypeList
      })
    },
    closedialog() {
      Object.assign(this.$data, this.$options.data.call(this))
    },
    //新增/修改平台
    submit() {
      this.$refs.msForm.validate(val => {
        if (val) {
          if (this.routerLoading) return
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/addOrModifyDockpf-1',
            { ...this.msForm },
            true,
            true,
            data => {
              if (data.type === '00') {
                this.$msSystem.message(data.mess, 'success')
                this.dialogVisible = false
                this.$emit('getDockpfList', this.rid ? 2 : 1)
              } else {
                this.$msSystem.message(data.mess, 'error')
              }
              this.$store.commit('ROUTER_LOADING', false)
            },
            this.onError
          )
        }
      })
    },
    eventConfirm() {},
    // 根据rid查询对接品台信息
    getDockpf(rid) {
      this.$store.commit('ROUTER_LOADING', true)
      this.rid = rid
      this.$msSystem.get(
        this.api + '/systematic/getDockpf-1',
        { rid },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.msForm = { ...data.dockpf }
            if (this.msForm.tsDockpfBustypeList && this.msForm.tsDockpfBustypeList.length > 0) {
              return
            } else {
              this.dockpfClassChange()
            }
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    this.getDockIdentList()
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.platform-flex {
  display: flex;
  align-items: center;
  padding: var(--formItemLabelPadding) !important;
  font-family: var(--formItemLabelFontFamily) !important;
  font-size: var(--formItemLabelFontSize) !important;
  font-weight: var(--formItemLabelFontWeight) !important;
  line-height: var(--formItemLabelLineHeight) !important;
  color: var(--formItemLabelColor) !important;
  &-item {
    display: flex;
    align-items: center;
    margin: 0 8px;
    &-right {
      margin-right: 8px;
    }
    &-left {
      margin-left: 8px;
    }
    &-icon {
      display: inline-block;
      width: 16px;
      height: 16px;
      margin-right: 6px;
      content: url('/assets/img/info.a0ae3a89.svg');
    }
    &-info {
      color: #004bc7 !important;
    }
  }
}
/deep/ .ms-textarea {
  width: 100% !important;
  height: 100% !important;
  .el-textarea__inner {
    box-sizing: content-box;
    overflow-y: auto !important;
    &::-webkit-scrollbar {
      width: 0 !important;
      background: transparent !important;
    }
  }
}
/deep/.ms-time-picker {
  width: 80px !important;
  .el-input__inner {
    height: 28px !important;
    padding: 0 8px !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    line-height: 26px !important;
    color: #202937 !important;
    background: #fff !important;
    border: 1px solid #c6cfde;
    border-radius: 4px !important;
  }
  .el-input__prefix,
  .el-input__suffix {
    top: -5px !important;
  }
  .el-input__prefix {
    display: none !important;
  }
  &.is-disabled {
    .el-input__inner {
      background: #f2f7f9 !important;
      border: 1px solid #c6cfde !important;
    }
  }
}
</style>
