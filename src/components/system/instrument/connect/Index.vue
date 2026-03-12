<template>
  <!-- 仪器选择组件 -->
  <div class="instrument-connect-index" v-shortkey="sbkeys" @shortkey="sbkeys.length > 0 ? getPIC() : ''">
    <!-- <inst-index></inst-index> -->
    <!-- 仪器 -->
    <div class="instrument-connect" v-show="instList.length > 0">
      <div class="instrument-connect-wrap" style="display:flex;align-items: center;">
        <div class="instrument-connect-wrap-scroll">
          <div v-for="(inst, index) in instList" :key="inst.instCode" style="display:flex;align-items: center;">
            <inst-index :ref="'instIndex' + inst.instCode" :frequencyList="frequencyList" @setCallback="state => setCallback(state, inst)" @resultCallback="resultCallback" @setRepeat="setRepeat"></inst-index>
            <!-- ad229电测听 -->
            <api-index v-if="inst.instType == '10370004' && inst.instModel == 'AD229b'"></api-index>
            <div class="instrument-connect-wrap-split" v-if="index !== 0"></div>
            <template v-if="inst.conType === 2 || (inst.conType === 7 && inst.instType !== '10370025') || (inst.instType == '10370004' && inst.instModel == 'AD229b') || inst.conType === 3 || (inst.instType == '10370003' && (inst.instModel == '瑞超心肺工作站' || inst.instModel == '美好LA103')) || inst.conType == 4">
              <span>{{ inst.instName }}</span>
              <div class="instrument-connect-wrap-split" v-if="inst.instModel == 'AD229b'"></div>
              <el-button type="text" class="ms-button ms-button-text-icon-28 ms-subtitle-tab-button" icon="el-icon-download" @click="ad229DataGet" v-if="inst.instModel == 'AD229b'">
                获取
              </el-button>
              <!-- <span class="ad-229" @click="ad229DataGet" v-if="inst.instModel == 'AD229b'">数据获取</span> -->
            </template>
            <template v-else>
              <div class="instrument-connect-wrap-state">
                <span>{{ inst.instName }}：</span>
                <el-switch
                  v-model="inst.instState"
                  @change="changeInstState(inst)"
                  active-value="1"
                  inactive-value="0"
                  active-color="#13ce66"
                  inactive-color="#E4E7ED"
                  :class="{
                    'switch-is-actived': inst.instState === '1'
                  }"
                ></el-switch>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
    <!-- 采集卡 -->
    <ms-ipc :ref="wsRptRef" @message="wsSerial"></ms-ipc>
    <!-- 双目摄像头组件 -->
    <ms-camera :ref="msCamera" style="display: none;" :type="cameraType" :innerWidth="155" :innerHeight="193" @success="cameraSuccess" @error="cameraError" @faceMatchCallback="faceMatchCallback" @connect="connect" @takePhotoSuccess="takePhotoBase64Success"></ms-camera>
    <!--添加仪器弹出框-->
    <el-dialog custom-class="ms-dialog" width="700px" title="添加仪器" :visible.sync="instVisable" :close-on-click-modal="false" top="15vh" :append-to-body="true">
      <div class="common-words-main">
        <el-table ref="multipleTable" class="ms-table" style="width: 100%;" height="300px" row-key="instCode" :data="instrumentList" border stripe>
          <template slot="empty">
            <empty-index v-if="instrumentList.length === 0" style="height: 200px !important;" :type="2"></empty-index>
          </template>
          <el-table-column prop="" width="53" label="选择" align="center" :resizable="false">
            <template slot-scope="scope">
              <el-checkbox v-model="scope.row.checked" @change="changeCheckValue(scope.row)"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column prop="instTypeName" label="仪器类别" header-align="center" width="180" :resizable="false" align="left"></el-table-column>
          <el-table-column prop="instName" label="仪器名称" header-align="center" :resizable="false" align="left"></el-table-column>
        </el-table>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="instVisable = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="changeInstrument">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import ApiIndex from '@/components/system/inst/api/Index.vue'
import bus from '@/views/dept_exam/electro_audiometer/js/tool.js'
export default {
  name: 'InstrumentConnectIndex',
  props: {
    menuCode: {
      type: String,
      value: ''
    }
  },
  components: { ApiIndex },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      codeEnum: CodeEnum,
      msCamera: 'msCamera' + this.$msSystem.uuid(),
      ifConnect: true,
      // 科室UUID
      deptUuid: '',
      // 已选择的仪器列表
      instList: [],
      instVisable: false,
      // 所有的仪器列表
      instrumentList: [],
      // 电测听配置
      frequencyList: [],
      // 双目摄像头 1
      cameraType: 0,
      // 双目摄像头
      binocularCamera: {
        instTypeName: '摄像头',
        instName: '双目摄像头',
        instCode: 'instCode00',
        rid: 'rid00'
      },
      timer: null,
      originalBase64: '',
      ifFatch: false,
      ifCamarOpen: false,
      livePhotoBase64: '',
      wsRptRef: 'wsRptRef' + this.$msSystem.uuid(),
      sbkeys: [],
      row: {},
      isRepeat: false
    }
  },
  watch: {
    ifCamarOpen: {
      handler(newValue) {
        if (!newValue) {
          this.$emit('faceMatchSuccess', 0)
          this.clearTimer()
        }
      }
    }
  },
  created() {},
  mounted() {
    this.getUserFastkeyList()
  },
  methods: {
    getUserFastkeyList() {
      this.$msSystem.get(
        this.api + '/npe/getUserFastkeyList-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.sbkeys = _.filter(data.fastkeyList, ['fastType', 2])[0]
              ?.fastKey.split('+')
              .map(item => item.toLowerCase())
              .filter(b => b)
          }
        },
        this.error
      )
    },
    // 截图
    getPIC() {
      this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'VIDEOCAPTURE', operate: 'getPic' })
    },
    wsSerial(message) {
      const result = message
      if (result.state == '0') {
        this.$msSystem.message(result.msg, 'error')
        if (result.apuType == 'VIDEOCAPTURE' && result.operate == 'open') {
          this.row.instState = '0'
        }
      } else if (result.apuType == 'VIDEOCAPTURE' && result.operate == 'getPic') {
        this.uploadLocalFileList([
          {
            fileName: '1',
            fileData: result.fileData
          }
        ])
      }
    },
    uploadLocalFileList(fileList) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/uploadPdfOrPicBase64Data-1',
        fileList,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          const fileList = data?.filePathList || []
          bus.$emit('update2PIC', fileList)
        },
        this.error
      )
    },
    /**
     * 初始化仪器列表
     * type == 1 单科（去除电测听的）+ 双目摄像头
     * type == 2 电测听（只要电测听的）+ 双目摄像头
     * type == 3 仅显示双目摄像头
     * type == 4 仅显示签名板
     * type == 5 图文科室可选仪器类型
     * type == 6 现场登记-显示双目摄像头+普通签名版
     */
    initInstrumentList(deptUuid, type, instrumentType) {
      this.deptUuid = deptUuid
      if (type === 3) {
        this.instrumentList = []
        this.instrumentList.push(this.binocularCamera)
        this.cacheInstrumentSelect(deptUuid)
        return
      }
      // 单科、电测听，签名板，图文科室
      this.$msSystem.get(
        this.api + '/npe/getDeptInstList-1',
        { ifEnable: true },
        true,
        true,
        data => {
          if (data.type === '00') {
            const instTypeList = data.instTypeList || []
            this.instrumentList = []
            if (type === 4) {
              this.instrumentList = []
            } else {
              this.instrumentList.push(this.binocularCamera)
            }
            instTypeList.forEach(item => {
              if (type === 1 && item.instType !== CodeEnum.INSTRUMENT_ELECTRIC.key) {
                this.instrumentList.push(item)
              } else if (type === 2 && item.instType === CodeEnum.INSTRUMENT_ELECTRIC.key) {
                this.instrumentList.push(item)
              } else if (type === 4 && (item.instType === CodeEnum.INSTRUMENT_SIGNTURE.key || (item.instType === CodeEnum.INSTRUMENT_SIGNTURE_PT.key && item.regCode))) {
                this.instrumentList.push(item)
              } else if (type === 5 && instrumentType.length) {
                // 图文科室可选仪器类型
                const insTypeList = instrumentType.split(',')
                const idx = insTypeList.findIndex(e => e == item.instType)
                if (idx == -1) return
                this.instrumentList.push(item)
              } else if (type === 6 && item.instType === CodeEnum.INSTRUMENT_SIGNTURE_PT.key && item.regCode) {
                this.instrumentList.push(item)
              }
            })
            // 磁盘中读取用户历史选择的仪器
            this.cacheInstrumentSelect(deptUuid)
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },

    // 获取磁盘缓存中的仪器选择
    async cacheInstrumentSelect(deptUuid) {
      const instList = []
      // 磁盘中读取用户历史选择的仪器
      const instCache = await this.$msJsStore.getJsStore(CodeEnum.DEPT_INSTRUMENT_CACHE.key + deptUuid)
      if (instCache) {
        const instCodeArr = instCache.split(',')
        this.instrumentList.forEach(inst => {
          if (instCodeArr.indexOf(inst.instCode) !== -1) {
            instList.push(inst)
            this.$emit('changeInst', [inst.instCode], inst, [inst])
            this.$set(inst, 'checked', true)
          } else {
            this.$set(inst, 'checked', false)
          }
        })
      }
      this.instList = JSON.parse(JSON.stringify(instList))
      // 判断是否有双目摄像头
      this.setCamareType(this.instList)
    },

    // 设置电测听配置
    setFrequencyList(frequencyList) {
      this.frequencyList = frequencyList
    },

    // 仪器开关
    changeInstState(row) {
      this.row = row
      //采集卡
      if (row.instType == '10370025' && (row.instModel == 'SDK2000' || row.instModel == '同三维')) {
        if (row.instState === '1') {
          this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'VIDEOCAPTURE', operate: 'open', MediaType: row.instModel, Width: row.instLength, Height: row.instHeight })
        } else {
          this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'VIDEOCAPTURE', operate: 'close' })
        }
        return
      }
      // 打开双目摄像头
      if (row.instCode === 'instCode00') return this.changeBinocularCamera(row)
      // 其他仪器
      if (!row.instCode) {
        this.$msSystem.message(`仪器注册失败`, 'error')
        this.$refs['instIndex' + row.instCode][0].instBeforeDestroy()
        return
      }
      // 仪器开启连接
      if (row.instState === '1') {
        this.$refs['instIndex' + row.instCode][0].setInstCode(row.instCode)
      } else {
        this.$msSystem.message(`已断开仪器连接`, 'success')
        // 仪器状态
        this.$emit('instState', 0)
        // 仪器关闭，仪器销毁
        this.$refs['instIndex' + row.instCode][0].instBeforeDestroy()
        this.$emit('closeConnect')
      }
    },
    // 仪器重连
    setRepeat() {
      this.isRepeat = true
      this.$refs['instIndex' + this.row.instCode][0].setInstCode(this.row.instCode)
    },

    // 设置磁盘缓存中摄像头是否开启状态
    setStoreCameraOpen(flag) {
      this.$msLocalStorage.addLocalStorage('IF_CAMERA_OPEN', JSON.stringify(flag))
      if (this.menuCode === '03eb158f3e75ef8d') return
      this.$msLocalStorage.addLocalStorage('IF_REGISTER_CAMERA_OPEN', JSON.stringify(flag))
    },

    // 设置双目摄像头类型
    setCamareType(instList) {
      this.cameraType = 0
      if (!instList.length) return
      const res = instList.find(e => e.instName === '双目摄像头')
      if (res) {
        this.cameraType = 1
      }
    },

    // 双目摄像头单独处理
    changeBinocularCamera(row) {
      // 判断仪器是否连接、服务是否连接
      if (!this.ifConnect) {
        this.$set(row, 'instState', '0')
        this.$msSystem.message(`X300摄像头摄备通讯服务未运行，请检查！`, 'warning')
        return
      }
      // 仪器开启连接
      if (row.instState === '1') {
        // 判断其他模块是否开启了摄像头
        const flag = JSON.parse(this.$msLocalStorage.getLocalStorage('IF_CAMERA_OPEN'))
        const registerFlag = JSON.parse(this.$msLocalStorage.getLocalStorage('IF_REGISTER_CAMERA_OPEN'))
        // if (flag || registerFlag) {
        //   this.$set(row, 'instState', '0')
        //   return this.$msSystem.message(`摄像头被占用，请先关闭摄像头`, 'error')
        // }
        this.$refs[this.msCamera] && this.$refs[this.msCamera].playCamera()
      } else {
        this.ifCamarOpen = false
        this.$msSystem.message(`已断开仪器连接`, 'success')
        this.$refs[this.msCamera] && this.$refs[this.msCamera].stopCamera()
        this.$emit('faceMatchSuccess', 0)
        this.$emit('openCarame', false)
        this.clearTimer()
        // 设置store中摄像头状态
        this.setStoreCameraOpen(0)
      }
    },

    // 摄像头成功打开
    cameraSuccess() {
      // 双目摄像头打开
      this.$emit('openCarame', true)
      this.ifCamarOpen = true
      // 设置store中摄像头状态
      this.setStoreCameraOpen(1)
      if (!this.originalBase64) return this.$emit('faceMatchSuccess', 0)
      // 人脸对比
      this.setTimer()
    },

    // 摄像头错误信息
    cameraError(err) {
      this.$msSystem.message(err, 'error')
      const res = this.instList.find(e => e.instName === '双目摄像头')
      if (res) {
        this.$set(res, 'instState', '0')
      }
      this.ifCamarOpen = false
      this.$emit('faceMatchSuccess', 0)
      // 双目摄像头打开
      this.$emit('openCarame', false)
      this.clearTimer()
      // 设置store中摄像头状态
      this.setStoreCameraOpen(0)
    },

    takePhotoBase64Success(value) {
      this.livePhotoBase64 = value
      this.faceMatch(this.base64Interception(this.livePhotoBase64), this.originalBase64)
    },

    // 人脸对比
    faceMatch(base64, originBase64) {
      this.$refs[this.msCamera].faceMatch(base64, originBase64)
    },

    // 人脸比对回调 -- 双目特有回调
    faceMatchCallback(value) {
      const state = value ? 1 : 2
      this.$emit('faceMatchSuccess', state)
      // 比对成功 清除定时器
      if (value) {
        this.livePhotoBase64 = ''
        this.originalBase64 = ''
        this.clearTimer()
        return
      }
      this.$refs[this.msCamera] && this.$refs[this.msCamera].playCamera()
    },

    // 双目摄像头连接状态
    connect(connect) {
      this.ifConnect = connect
      if (!connect) {
        this.ifCamarOpen = false
        // 设置store中摄像头状态
        this.setStoreCameraOpen(0)
        const res = this.instList.find(e => e.instName === '双目摄像头')
        if (!res) return this.clearTimer()
        this.$set(res, 'instState', '0')
        this.clearTimer()
      }
    },
    /**
     * 连接状态
     */
    setCallback(state, row) {
      if (this.isRepeat) return (this.isRepeat = false)

      const that = this
      if (state === 1) {
        that.$msSystem.message(`仪器连接成功`, 'success')
      } else {
        that.$msSystem.message(`仪器连接失败`, 'error')
        that.$set(row, 'instState', '0')
      }
      // 仪器状态
      this.$emit('instState', state === 1 ? 1 : 0)
    },
    /**
     * 特殊仪器的自定义指令
     */
    customSerial() {
      this.instList.forEach(inst => {
        if (inst.instState === '1') {
          this.$refs['instIndex' + inst.instCode][0] && this.$refs['instIndex' + inst.instCode][0].customIndexSerial()
        }
      })
    },
    /**
     * 切换仪器推送值回调
     */
    resultCallback(data) {
      this.$emit('change', data)
    },
    /**
     * 打开仪器选择仪器选择
     */
    openInstSelectDialog() {
      this.instVisable = true
    },
    /**
     * 仪器选择事件
     * 同一类型的仪器只能选一次
     */
    changeCheckValue(row) {
      if (row.checked) {
        this.instrumentList.forEach(inst => {
          //增加签名版特殊处理
          if ((inst.checked && inst.rid !== row.rid && inst.instType === row.instType) || (inst.checked && inst.rid !== row.rid && ((inst.instType === '10370009' && row.instType === '10370010') || (inst.instType === '10370010' && row.instType === '10370009')))) {
            this.$set(inst, 'checked', false)
          }
        })
      }
    },
    /**
     * 确定仪器选择
     */
    async changeInstrument() {
      const instCodes = []
      const instList = []
      let instItem = ''
      this.instrumentList.forEach(inst => {
        if (inst.checked) {
          instItem = inst
          instCodes.push(inst.instCode)
          instList.push(inst)
        }
      })
      this.instList = JSON.parse(JSON.stringify(instList))
      // 设置双目摄像头类型
      this.setCamareType(this.instList)
      // 将选中的采集类型存入磁盘
      await this.$msJsStore.addJsStore([{ key: CodeEnum.DEPT_INSTRUMENT_CACHE.key + this.deptUuid, value: instCodes.join(',') }])
      await this.$msJsStore.addJsStore([{ key: CodeEnum.SIGN_NATURE.key, value: instCodes.join(',') }])
      this.instVisable = false
      // 设置仪器数据更新,增加返回仪器类型（instType）
      this.$emit('changeInst', instCodes, instItem, instList, 2)
    },
    // 优先判断当前模块是否有选择双目摄像头、双目摄像头开关是否打开
    cameraSwitch() {
      this.ifCamarOpen = false
      if (!this.instList.length) return
      const res = this.instList.find(e => e.instName === '双目摄像头')
      if (res && res.instState == 1) {
        this.ifCamarOpen = true
      }
    },
    // 设置双目摄像头比对照片
    setCameraFile(imageFile) {
      this.ifFatch = false
      if (!imageFile) {
        this.originalBase64 = ''
        // 清除定时器
        this.clearTimer()
        return
      }
      // 读卡器返回身份证照片
      if (imageFile.startsWith('data:image/jpeg;base64')) {
        this.originalBase64 = this.base64Interception(imageFile)
        // 优先判断当前模块是否有选择双目摄像头、双目摄像头开关是否打开
        this.cameraSwitch()
        if (!this.ifCamarOpen) return
        // this.$refs[this.msCamera].takePhoto()
        this.$refs[this.msCamera] && this.$refs[this.msCamera].playCamera()
        return
      }
      // 文件
      this.imgToBase64(this.file + imageFile).then(data => {
        this.originalBase64 = this.base64Interception(data)
        // 优先判断当前模块是否有选择双目摄像头、双目摄像头开关是否打开
        this.cameraSwitch()
        if (!this.ifCamarOpen) return
        // this.$refs[this.msCamera].takePhoto()
        this.$refs[this.msCamera] && this.$refs[this.msCamera].playCamera()
      })
    },
    // 获取仪器连接数据
    getInstList() {
      return this.instList.filter(e => e.instName !== '双目摄像头')
    },
    // 开启定时器，启用人脸对比
    setTimer() {
      // 先清除定时器
      this.clearTimer()
      this.timer = setInterval(() => {
        this.$refs[this.msCamera] && this.$refs[this.msCamera].takePhoto()
        // this.faceMatch(this.base64Interception(this.livePhotoBase64), this.originalBase64)
      }, 1000)
    },
    // 销毁定时器
    clearTimer() {
      if (this.timer === null) return
      clearInterval(this.timer)
      this.timer = null
    },
    // 图片转base64
    imgToBase64(url) {
      return new Promise(resolve => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        const img = new Image()
        img.crossOrigin = 'Anonymous'
        img.onload = () => {
          canvas.height = img.height
          canvas.width = img.width
          ctx.drawImage(img, 0, 0)
          const dataURL = canvas.toDataURL('image/png', 1)
          resolve(dataURL)
        }
        img.src = url
      })
    },
    // 截取base64中 ’data:image/jpeg;base64,‘后面的数据
    base64Interception(imageBase64) {
      let interBase64 = ''
      if (imageBase64) {
        const index = imageBase64.indexOf(',')
        interBase64 = imageBase64.substring(index + 1)
      }
      return interBase64
    },
    //ad229数据获取
    ad229DataGet() {
      this.$emit('getAd229Data')
    },
    // FGC人员数据
    setFGCDate(data) {
      this.$refs['instIndex' + this.row.instCode][0] && this.$refs['instIndex' + this.row.instCode][0].setFGCDate(data)
    }
  },
  beforeDestroy() {
    // 销毁定时器
    this.clearTimer()
    // 重置store中摄像头状态
    this.setStoreCameraOpen(0)
  }
}
</script>

<style lang="less" scoped>
.ad-229 {
  margin-left: 15px;
  color: #2683eb;
  cursor: pointer;
}
.instrument-connect {
  position: relative;
  display: flex;
  height: 42px;
  padding: 10px 8px;
  margin-top: 6px;
  margin-left: 10px;
  background: rgba(244, 248, 250, 1);
  border-radius: 4px;
  box-shadow: inset 0 -1px 2px 0 rgba(227, 231, 232, 1), inset 0 1px 2px 0 rgba(220, 225, 227, 1);
  opacity: 1;
  .instrument-connect-wrap {
    &-scroll {
      box-sizing: border-box;
      display: flex;
    }
    &-state {
      position: relative;
      font-size: 12px;
      white-space: nowrap;
      > span:first-child {
        position: relative;
        top: 2px;
      }
      > span:last-child {
        position: absolute;
        top: 2px;
        z-index: 9999;
        font-size: 12px;
        color: white;
      }
    }
    &-split {
      width: 2px;
      height: 20px;
      margin-right: 10px;
      margin-left: 10px;
      background: rgba(221, 227, 228, 1);
    }
    &-data {
      display: flex;
      > img {
        cursor: pointer;
      }
    }
  }
  .instrument-wrap-btn {
    position: relative;
    width: 13px;
    line-height: 23px;
  }
  .instrument-wrap-btn-left {
    margin-right: 5px;
  }
  .instrument-wrap-btn-right {
    margin-left: 5px;
  }
  .instrument-wrap-btn:hover {
    color: #5e8ff0 !important;
    cursor: pointer !important;
    background: #fff;
    border-radius: 4px;
  }
}
.el-switch {
  /deep/ .el-switch__core {
    &::before {
      position: absolute;
      left: 20px;
      color: #fff;
      content: '关';
      // font-size: 14px;
      transform: scale(0.85);
    }
  }
  &.switch-is-actived {
    /deep/ .el-switch__core {
      &::before {
        left: 5px;
        content: '开';
        transform: scale(0.85);
      }
    }
  }
}
</style>

<style lang="less"></style>
