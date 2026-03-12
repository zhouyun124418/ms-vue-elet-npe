<template>
  <div class="occ-person-card" ref="cardBox">
    <div class="occ-person-card-top" @mousedown.stop="dragMousedown">
      <img class="info-img" src="@/assets/ico/ic_duqushenfenzheng.svg" />
      <span class="person-name">{{ username }}</span>
      <span class="tag">{{ sex }}</span>
      <span class="tag">{{ maritalStatusName }}</span>
      <span class="tag">{{ age }}</span>
      <span class="tag">{{ workType }}</span>
      <span class="tag">{{ company }}</span>
      <i class="el-icon-close" @click="handleClose"></i>
    </div>
    <div class="occ-person-card-body">
      <span class="label-whys">职业危害因素</span>
      <div class="whys-content">
        {{ expoHazards }}
      </div>
    </div>
  </div>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'PersonInfoCardIndex',
  data() {
    return {
      api: this.$store.state.api,
      // 人员姓名
      username: '',
      // 性别
      sex: '',
      // 年龄
      age: '',
      // 婚姻状况
      maritalStatusName: '',
      //工种
      workType: '',
      //企业名称
      company: '',
      //职业危害因素
      expoHazards: '',
      peType: ''
    }
  },
  methods: {
    // 获取单科查询人员信息
    getPersonInfo(row) {
      this.clear()
      if (row === undefined || row === null) return
      this.peType = row.peType
      // 查询条件
      const data = {
        rid: row.rid,
        peType: row.peType
      }
      this.$msSystem.get(
        this.api + '/npe/getDeptSearchInfo-1',
        data,
        true,
        true,
        this.deptSearchInfoSuccess,
        e => {
          this.$msSystem.message(e.mess, 'error')
        },
        { row }
      )
    },
    // 获取单科查询人员信息成功
    deptSearchInfoSuccess(data) {
      if (data.type !== '00') {
        this.$msSystem.message(data.mess, 'error')
        return
      }
      // 体检信息对象
      const bhk = data.bhk
      // 人员姓名
      this.username = bhk.personName || '--'
      // 性别
      this.sex = bhk.sex === CodeEnum.CODE_SEX_WOMAN.key ? '女' : bhk.sex === CodeEnum.CODE_SEX_MAN.key ? '男' : '--'
      // 年龄
      this.age = bhk.age
      // 婚姻状况
      this.maritalStatusName = bhk.maritalStatusName
      if (bhk.workInfoList && bhk.workInfoList.length > 0) {
        this.$store.state.occworkInfoList = bhk.workInfoList ?? []
        const workTypeNameArr = []
        bhk.workInfoList.map(e => {
          if (e.workTypeName && e.workStateName) {
            let workName = e.workTypeName
            if (e.workOther) {
              workName = workName + '(' + e.workOther + ')'
            }
            workTypeNameArr.push(workName)
          }
          return workTypeNameArr
        })
        // 工种
        this.workType = workTypeNameArr && workTypeNameArr.length > 0 ? workTypeNameArr.join('、') : '--'
      }
      //企业名称
      this.company = bhk.workCrptName || bhk.perCrptName ? bhk.workCrptName || bhk.perCrptName : '--'

      if (bhk.workInfoList && bhk.workInfoList.length > 0) {
        const expoHazardsArr = []
        bhk.workInfoList.map(e => {
          if ((this.peType == '3' && e.expoHazards && e.workStateName) || (this.peType == '4' && e.expoRaHazards && e.workStateName)) {
            const expoHazardsName = this.peType == '3' ? e.expoHazards + '(' + e.workStateName + ')' : e.expoRaHazards + '(' + e.workStateName + ')'
            expoHazardsArr.push(expoHazardsName)
          }
          return expoHazardsArr
        })
        // 职业危害
        this.expoHazards = expoHazardsArr && expoHazardsArr.length > 0 ? expoHazardsArr.join('；') : '--'
      }
    },
    clear() {
      this.username = ''
      this.sex = ''
      this.age = ''
      this.maritalStatusName = ''
      this.workType = ''
      this.company = ''
      this.expoHazards = ''
      this.peType = ''
    },
    dragMousedown(event) {
      const mousedownY = event.clientY
      const mousedownX = event.clientX
      const top = this.$refs.cardBox.style.top.slice(0, -2)
      const right = this.$refs.cardBox.style.right.slice(0, -2)
      document.onmousemove = event => {
        const mousemoveY = event.clientY
        const mousemoveX = event.clientX
        this.$refs.cardBox.style.top = Number(top) + (mousemoveY - mousedownY) + 'px'
        this.$refs.cardBox.style.right = Number(right) - (mousemoveX - mousedownX) + 'px'
      }
      document.onmouseup = () => {
        document.onmousemove = null
        document.onmouseup = null
      }
      event.stopPropagation()
      event.preventDefault()
    },
    handleClose() {
      this.$emit('close')
    }
  }
}
</script>
<style lang="less" scoped>
.occ-person-card {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 999;
  display: flex;
  flex-direction: column;
  width: 978px;
  overflow: hidden;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 1px 10px 0 rgba(38, 38, 38, 0.2);
  &-top {
    display: flex;
    gap: 6px;
    align-items: center;
    width: 100%;
    height: 42px;
    padding: 0 16px;
    font-size: 14px;
    color: #fff;
    background: #2563eb;
    .info-img {
      width: 25px;
    }
    .person-name {
      font-size: 16px;
    }
    .tag {
      padding: 3px 6px;
      background: #5182ef;
      border-radius: 4px;
    }
    .el-icon-close {
      position: absolute;
      right: 18px;
      font-size: 20px;
      cursor: pointer;
    }
  }
  &-body {
    width: 100%;
    min-height: 120px;
    padding: 12px;
    .label-whys {
      margin-bottom: 10px;
      font-family: 'Microsoft YaHei', 'Microsoft YaHei-Bold';
      font-size: 12px;
      font-weight: bold;
      color: #217dea;
      text-align: left;
      &::before {
        display: inline-block;
        width: 6px;
        height: 6px;
        margin-right: 5px;
        margin-bottom: 2px;
        content: '';
        background: #217dea;
        border-radius: 50%;
      }
    }
    .whys-content {
      font-family: 'Microsoft YaHei', 'Microsoft YaHei-Regular';
      font-size: 16px;
      font-weight: regular;
      color: #000;
      text-align: left;
    }
  }
}
</style>
