<template>
  <!-- 图片对比 -->
  <div class="pic-management-index">
    <el-dialog custom-class="ms-dialog " title="图片管理(双击可查看大图)" width="960px" popper-class="compare-index-dialog" :visible.sync="dialogVisible" v-el-drag destroy-on-close>
      <div class="content">
        <div class="left-dept">
          <el-table class="ms-table has-height" ref="tableRef" style="width: 100%;" height="100%" :data="deptList" @current-change="tableCurrentChange" highlight-current-row border stripe>
            <template slot="empty">
              <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
            </template>
            <el-table-column label="图片分类" header-align="center">
              <template slot-scope="scope">
                <span>{{ scope.row.deptName }}</span>
                <span class="re-sign" @click="reSign" v-if="scope.row.deptName === '体检人签名'">重新签名</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div class="right-pic-list">
          <div v-if="currentPicType == 1" style="display: flex;flex-wrap: wrap;align-content:flex-start;width: 100%">
            <div v-for="(item, index) in currentPicList" :key="index" class="img-1">
              <i class="iconfont icon_op-Delete-L delete-icon" @click="deleteImg(item, 1)" v-if="item.annexPath"></i>
              <img :src="file + item.annexPath" alt="" @dblclick="prewImg(item, 0, index)" v-if="item.annexPath" />
              <p class="elec-word" v-if="item.annexType == 2 || item.annexType == 3">修正前</p>
            </div>
            <div v-for="(item, index) in currentPicList" :key="index + 100" class="img-1">
              <i class="iconfont icon_op-Delete-L delete-icon" @click="deleteImg(item, 1)" v-if="item.annexOtherPath"></i>
              <img :src="file + item.annexOtherPath" alt="" @dblclick="prewImg(item, 1, index)" v-if="item.annexOtherPath" />
              <p class="elec-word" v-if="item.annexType == 2 || item.annexType == 3">修正后</p>
            </div>
          </div>
          <div v-if="currentPicType == 2" style="display: flex;flex-wrap: wrap;align-content:flex-start;width: 100%;">
            <div class="img-1">
              <i class="iconfont icon_op-Delete-L delete-icon" @click="deleteImg(currentPicList, 2)" v-if="currentPicList.bhkSign"></i>
              <img :src="file + currentPicList.bhkSign" alt="" @dblclick="prewImg2(file + currentPicList.bhkSign)" v-if="currentPicList.bhkSign" />
            </div>
          </div>
          <div v-if="currentPicType == 3" style="display: flex;flex-wrap: wrap;align-content:flex-start;width: 100%">
            <div v-for="(item, index) in currentPicList" :key="index" class="img-1">
              <i class="iconfont icon_op-Delete-L delete-icon" @click="deleteImg(item, 3)" v-if="item.picPath"></i>
              <img :src="file + item.picPath" alt="" @dblclick="prewImg3(currentPicList, index)" v-if="item.picPath" />
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
    <!-- 签名版 -->
    <ms-signature ref="msSignatureRef" @success="ptSignSuccess" @error="ptSignError"></ms-signature>
  </div>
</template>

<script>
export default {
  name: 'PicManagement',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      dialogVisible: false,
      deptList: [],
      bhkId: '',
      currentPicList: [],
      currentPicType: '',
      currentRow: ''
    }
  },
  mounted() {},
  methods: {
    setData(bhkId) {
      this.bhkId = bhkId
      this.currentPicType = ''
      this.currentPicList = ''
      this.getDeptList(bhkId)
      // this.dialogVisible = true
    },
    getDeptList(bhkId) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBhkPicNameByBhkId-1',
        { bhkId },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.deptList = res.picList
          if (this.deptList && this.deptList.length > 0) {
            this.$nextTick(() => {
              this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.deptList[0])
            })
          }
          this.dialogVisible = true
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message('科室列表查询失败', 'error')
        }
      )
    },
    tableCurrentChange(item) {
      this.currentRow = item
      this.getCurrentDeptPicList(item)
    },
    // 获取当前选中科室的图片
    getCurrentDeptPicList(item) {
      this.currentPicType = item.picType
      const data = {
        bhkId: this.bhkId,
        picType: item.picType
      }
      if (item.picType == 1) {
        data.annexType = item.annexType
      } else if (item.picType == 3) {
        data.deptId = item.fkByDeptId.rid
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBhkPicListByBhkId-1',
        data,
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          // picType ：1、附件 2、签名 3、科室图片

          if (item.picType == 1) {
            this.currentPicList = res.annexList
          }
          if (item.picType == 2) {
            this.currentPicList = res.bhkExp
          }
          if (item.picType == 3) {
            this.currentPicList = res.picList
          }
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message('科室列表查询失败', 'error')
        }
      )
    },
    prewImg(item, index, index2) {
      if (item.annexType == 2 || item.annexType == 3 || item.annexType == 4 || item.annexType == 5 || item.annexType == 7 || item.annexType == 8) {
        const arr = [this.file + item.annexPath]
        if (item.annexOtherPath) {
          arr.push(this.file + item.annexOtherPath)
        }
        this.$msSystem.windowTop()['imagePreview'](arr, index)
      } else {
        const arr = this.currentPicList.map(item => this.file + item.annexPath)
        this.$msSystem.windowTop()['imagePreview'](arr, index2)
      }
    },
    prewImg2(url) {
      this.$msSystem.windowTop()['imagePreview']([url], 0)
    },
    prewImg3(list, index) {
      const picList = list.map(item => this.file + item.picPath)
      this.$msSystem.windowTop()['imagePreview'](picList, index)
    },
    deleteImg(item, picType) {
      let message = ''
      if (item.annexType == 2) {
        message = '该删除操作会同时删除电测听左耳修正前和修正后的图片，是否确认？'
      } else if (item.annexType == 3) {
        message = '该删除操作会同时删除电测听右耳修正前和修正后的图片，是否确认？'
      } else if (item.annexType == 4) {
        message = '该删除操作会同时删除晶状体左眼的所有图片，是否确认？'
      } else if (item.annexType == 5) {
        message = '该删除操作会同时删除晶状体右眼的所有图片，是否确认？'
      } else if (item.annexType == 7) {
        message = '该删除操作会同时删除裂隙灯左眼的所有图片，是否确认？'
      } else if (item.annexType == 8) {
        message = '该删除操作会同时删除裂隙灯右眼的所有图片，是否确认？'
      } else {
        message = '确认删除图片？'
      }
      //const message = item.annexOtherPath ? '删除该图片会同时删除相邻的图片，是否确认' : '确认删除图片？'
      this.$msSystem
        .windowTop()
        .vm.$confirm(message, '信息提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          this.confirmDelete(item, picType)
        })
        .catch(() => {
          this.$refs['tableRef'] && this.$refs['tableRef'].setCurrentRow(this.currentRow)
        })
    },
    confirmDelete(item, picType) {
      const data = {
        bhkId: this.bhkId,
        picType: picType
      }
      if (picType == 1) {
        data.rid = item.rid
      } else if (picType == 3) {
        data.rid = item.rid
      }
      this.$msSystem.postJson(
        this.api + '/npe/delBhkPicByBhkId-1',
        data,
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$msSystem.message(res.mess, 'success')
          this.getCurrentDeptPicList(this.currentRow)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message('删除失败', 'error')
        }
      )
    },
    // 签名
    reSign() {
      this.$refs['msSignatureRef']?.open()
    },
    // 保存签名图片
    ptSignSuccess(base64) {
      const base64png = 'data:image/png;base64,' + base64
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/uploadPdfOrPicBase64Data-1', [{ fileName: '1', fileData: base64png, ifReplace: true }], true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        const filePath = data?.filePathList[0]
        this.saveSign(filePath)
      })
    },
    ptSignError(res) {
      this.$msSystem.message(res, 'error')
    },
    // 保存体检签名
    saveSign(filePath) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/saveBhkSignByBhkId-1', { bhkId: this.bhkId, bhkSign: filePath }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.$msSystem.message('签名保存成功', 'success')
        this.getCurrentDeptPicList(this.currentRow)
      })
    }
  }
}
</script>
<style lang="less" scoped>
.pic-management-index {
  .content {
    display: flex;
    height: 600px;
    .left-dept {
      width: 200px;
      height: 100%;
      border-right: 1px solid #c7c5c5;
      .re-sign {
        margin-left: 10px;
        color: #2683eb;
        cursor: pointer;
      }
    }
    .right-pic-list {
      display: flex;
      flex: 1;
      height: 100%;
      overflow-y: auto;
      .img-1 {
        position: relative;
        width: 187px;
        height: 187px;
        margin: 10px 30px;
        .delete-icon {
          position: absolute;
          top: 10px;
          right: 10px;
          font-size: 20px;
          color: red;
          cursor: pointer;
        }
        .elec-word {
          position: absolute;
          bottom: 1px;
          left: 1px;
          width: calc(100% - 2px);
          padding: 3px 0;
          color: #fff;
          text-align: center;
          background: rgba(0, 0, 0, 0.8);
        }
        img {
          width: 187px;
          height: 187px;
          border: 1px solid #c7c5c5;
        }
      }
    }
  }
}
</style>
<style></style>
