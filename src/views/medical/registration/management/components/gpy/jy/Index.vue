<template>
  <div class="jy-index">
    <el-dialog custom-class="ms-dialog" top="5vh" title="高拍仪" width="802px" :visible.sync="dialogVisible" :close-on-click-modal="false" destroy-on-close>
      <div class="gpy-img">
        <img v-show="gpyUrl" :src="gpyUrl" />
      </div>
      <div class="gpy-btn">
        <!-- <div class="switch">
          <span class="lebel">是否连拍</span>
          <el-switch v-model="isOpen" />
        </div> -->

        <!-- <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">关闭</el-button> -->
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="takePhoto">拍照</el-button>
      </div>
      <div class="img-list">
        <div class="img-list-item" v-for="(item, index) in scanFiles" :key="index">
          <img :src="item.url" />
          <i class="iconfont icon_op-Delete-L" @click="deleteImg(index)"></i>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">关闭</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="save">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'JyIndex',
  props: {
    selectRow: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      wss: 'wss://127.0.0.1:1820',
      connection: null,
      ifConnection: false,
      dialogVisible: false,
      gpyUrl: '',
      isOpen: true,
      scanFiles: [],
      api: this.$store.state.api,
      file: this.$store.state.file,
      fileList: []
    }
  },
  created() {
    this.connect(result => {
      if (result === 0) {
        this.$emit('connect', false)
        return
      }
      this.$emit('connect', true)
    })
  },
  mounted() {},
  watch: {
    dialogVisible: {
      handler(newV) {
        if (!newV) {
          this.stopGpy()
          this.gpyUrl = ''
          this.scanFiles = []
          this.fileList = []
        }
      }
    }
  },

  methods: {
    save() {
      if (this.scanFiles.length) {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_9.key }, true, true, data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          const fileList = this.scanFiles.map(item => item.url)
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(this.file + '/files/uploadBase64Image?uid=' + data.uid, fileList, false, false, res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
            this.fileList = []
            res.imagePathList.map(item => {
              this.fileList.push(item)
            })
            this.submit()
          })
        })
      }
    },
    submit() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyAnnexByBhkId-1',
        {
          bhkId: this.selectRow.rid,
          annexList: this.fileList
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.dialogVisible = false
        }
      )
    },
    sacnningFile(result) {
      const base64 =
        'data:image/png;base64,' +
        result
          .trim()
          .replace(/\r\n/g, '')
          .replace(/\n/g, '')
      this.scanFiles.push({
        url: base64
      })
    },
    deleteImg(index) {
      this.scanFiles.splice(index, 1)
    },
    // callback 0、失败 1、成功
    connect(callback) {
      if (this.ifConnection) return callback !== undefined && callback(1)

      if (this.connection !== null) return

      this.connection = new WebSocket(this.wss)

      // 服务器连接成功
      this.connection.onopen = () => {
        this.ifConnection = true
        this.connection !== null && callback !== undefined && callback(1)
      }

      // 服务器连接出错
      this.connection.onerror = () => {
        this.ifConnection = false
        this.connection !== null && callback !== undefined && callback(0)
        this.connection = null
      }

      // 服务器关闭
      this.connection.onclose = () => {
        this.ifConnection = false
        this.connection = null
      }

      // 接收消息
      this.connection.onmessage = event => {
        if (!this.ifConnection) return this.$msSystem.message('捷宇设备通信服务未运行，请检查！', 'warning')

        const result = event.data.toLowerCase()
        // 打开高拍仪
        if (result.indexOf('beginbstartplay') !== -1) {
          if (result.indexOf('false') !== -1) return this.error('高拍仪打开失败')
          return
        }

        // 关闭高拍仪
        if (result.indexOf('beginbstopplay') !== -1) return

        // 拍照
        if (result.indexOf('beginsgetbase64') !== -1) {
          const base64 = event.data.replace('BeginsGetBase64', '').replace('EndsGetBase64', '')
          // this.$emit('takePhotoSuccess', base64)
          this.sacnningFile(base64)
          if (!this.isOpen) this.dialogVisible = false
          return
        }

        // 高拍仪图片渲染
        this.gpyUrl = 'data:image/png;base64,' + event.data
      }
    },
    // 发送消息
    send(message) {
      if (this.connection === null) return
      this.connection.send(message)
    },
    // 打开高拍仪
    openGpy() {
      if (!this.connection) return this.$msSystem.message('捷宇设备通信服务未运行，请检查！', 'warning')

      this.stopGpy()
      this.dialogVisible = true
      this.send('bStartPlayRotate(0)')
    },
    // 关闭高拍仪
    stopGpy() {
      this.send('bStopPlay()')
    },
    // 拍照
    takePhoto() {
      this.send('sGetBase64()')
    },

    // 错误信息
    error(err) {
      this.$emit('error', err)
    }
  },
  beforeDestroy() {
    this.stopGpy()
    if (this.ifConnection) this.connection.close()
    this.ifConnection = false
    this.connection = null
  }
}
</script>

<style lang="less" scoped>
.dialog-footer {
  position: relative;
}

.gpy-img {
  width: 800px;
  height: 600px;
  overflow: hidden;
  img {
    display: block;
    width: 100%;
    height: 100%;
  }
}
.gpy-btn {
  padding: 5px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.img-list {
  border-top: 1px solid #d8d8d8;
  width: 100%;
  height: 100px;
  display: flex;
  overflow-x: auto;
  > div {
    height: 100%;
    cursor: pointer;
    margin-right: 5px;
    line-height: 0;
    position: relative;
    img {
      height: 100%;
    }
  }
}

.img-list-item:hover::after {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 99;
  width: 100%;
  height: 100%;
  content: '';
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
}
.img-list-item i {
  display: none;
}
.img-list-item:hover i {
  position: absolute;
  top: 50%;
  left: 44%;
  z-index: 999;
  display: initial;
  font-size: 20px;
  color: #fff;
}
</style>

<style lang="less"></style>
