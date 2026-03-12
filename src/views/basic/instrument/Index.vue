<template>
  <div class="basic-instrument-index">
    <!-- 操作栏 -->
    <div class="basic-instrument-index-top">
      <action-index :layoutList="[2, 4]" :layoutActionList="layoutActionList" @xz="add" @xg="edit" @qx="undoAdvice" @bc="save" @eventExit="eventExit" @setInstrument="setInstrument"></action-index>
    </div>
    <div class="basic-instrument-index-main">
      <!-- 左侧 -->
      <div class="basic-instrument-index-main-aside" :class="{ 'basic-instrument-index-main-aside-border': !unitList.length }">
        <ms-headline title="仪器类型" class="ms-headline" style="border-right: 1px solid #c6cfde;"></ms-headline>
        <config-search-index v-if="unitList.length" ref="configSearch" :show-switch="true" only-key="customRid" @eventSelectChange="selectChange" @switchChange="switchChange"></config-search-index>
        <!-- 空状态 -->
        <empty-index v-else style="height: 150px !important;" :type="2"></empty-index>
      </div>
      <!-- 右侧 -->
      <div class="basic-instrument-index-main-content">
        <ms-scrollbar-y ref="msScrollbarY" style="width: 100%;height: 100%">
          <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" @submit.native.prevent>
            <!-- 仪器信息 -->
            <ms-headline title="仪器信息" class="ms-headline"></ms-headline>
            <!-- 空状态 -->
            <empty-index v-if="!ifSublevel" style="height: 150px !important;" :type="2"></empty-index>
            <template v-if="ifSublevel">
              <div class="basic-instrument-index-main-content-form">
                <el-form-item label-width="70px" label="机构名称" prop="insUnitUid">
                  <ms-select-business ref="selectUnitRef" dataPyxNameFiled="pyxName" dataKeyField="uid" dataLabelField="unitName" :innerWidth="780" :clearable="true" :disabled="isEdit" @eventChange="eventUnitChange"></ms-select-business>
                </el-form-item>
                <br />
                <el-form-item label-width="70px" label="仪器编码" prop="instCode" :rules="!signDisabled ? rules.instCode : [{ required: false }]">
                  <el-input class="ms-input" style="width: 160px !important;" ref="instCode" v-model.trim="msForm.instCode" clearable :disabled="signDisabled || isEdit" :maxlength="20"></el-input>
                </el-form-item>
                <el-form-item label-width="70px" label="仪器名称" prop="instName">
                  <el-tooltip :content="msForm.instName" placement="top-start" :disabled="!isEdit || msForm.instName === undefined || msForm.instName === null || msForm.instName.trim() === ''">
                    <el-input class="ms-input" style="width: 318px !important;" ref="instName" v-model.trim="msForm.instName" clearable :disabled="isEdit" :maxlength="100"></el-input>
                  </el-tooltip>
                </el-form-item>
                <el-form-item label-width="72px" label="仪器类型" prop="instType">
                  <ms-select-simple ref="instType" codeTypeCode="1037" clearable :disabled="isEdit" :defaultCodeNo="msForm.instType" @eventSimpleCodeChange="eventInstTypeChange" :innerWidth="160"></ms-select-simple>
                </el-form-item>
                <br />
                <el-form-item label-width="70px" label="仪器型号">
                  <el-select class="ms-select" ref="conType" popper-class="ms-select-popper" v-model="msForm.instModel" clearable :disabled="isEdit">
                    <el-option v-for="item in electricModels" :key="item" :value="item" :label="item">{{ item }}</el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label-width="70px" label="厂家名称" prop="millName">
                  <el-tooltip :content="msForm.millName" placement="top-start" :disabled="!isEdit || msForm.millName === undefined || msForm.millName === null || msForm.millName.trim() === ''">
                    <el-input class="ms-input" style="width: 160px !important;" ref="millName" v-model.trim="msForm.millName" clearable :disabled="isEdit" :maxlength="100"></el-input>
                  </el-tooltip>
                </el-form-item>
                <el-form-item label-width="70px" label="连接类型" prop="conType">
                  <el-select class="ms-select" :style="{ width: codeEnum.INSTRUMENT_ELECTRIC.key === msForm.instType ? '160px !important' : '320px !important' }" ref="conType" popper-class="ms-select-popper" v-model="msForm.conType" clearable :disabled="isEdit" @change="changeConType">
                    <el-option v-for="item in conTypeList" :key="item.value" :value="item.value" :label="item.label">{{ item.label }}</el-option>
                  </el-select>
                </el-form-item>
                <el-form-item :label-width="codeEnum.INSTRUMENT_ELECTRIC.key === msForm.instType ? '55px' : '70px'" label="状态" prop="ifEnable">
                  <el-radio-group class="ms-radio-group" v-model="msForm.ifEnable" :disabled="isEdit">
                    <el-radio class="ms-radio" :label="true">启用</el-radio>
                    <el-radio class="ms-radio" :label="false">停用</el-radio>
                  </el-radio-group>
                </el-form-item>
                <div v-if="msForm.instType == '10370025'">
                  <el-form-item label-width="70px" label="宽度" prop="instLength">
                    <el-input class="ms-input" v-model.trim="msForm.instLength" clearable :disabled="isEdit" :maxlength="4" @input="$msValidate.number(msForm, 'instLength', -1, 0, 1, 9999)"></el-input>
                  </el-form-item>

                  <el-form-item label-width="70px" label="高度" prop="instHeight">
                    <el-input class="ms-input" v-model="msForm.instHeight" label="请输入高度" @input="$msValidate.number(msForm, 'instHeight', -1, 0, 1, 9999)" clearable :disabled="isEdit"></el-input>
                  </el-form-item>
                </div>

                <br />
                <el-form-item label-width="70px" label="备注" prop="rmk">
                  <el-input class="ms-textarea" style="width: 780px !important;" ref="instName" v-model="msForm.rmk" type="textarea" :autosize="{ minRows: 1 }" :maxlength="500" clearable :disabled="isEdit"></el-input>
                </el-form-item>
              </div>
              <template v-if="msForm.conType !== 7">
                <!-- 连接类型 -->
                <ms-subtitle title="连接类型"></ms-subtitle>
                <!-- 文件 -->
                <div v-if="msForm.conType === 2" class="basic-instrument-index-main-content-form">
                  <el-form-item style="width: 100%" label-width="80px" label="文件路径" prop="fileInfo.filePath" :rules="rules.filePath">
                    <el-input class="ms-input" style="width: 780px !important;" ref="filePath" v-model.trim="msForm.fileInfo.filePath" clearable :disabled="isEdit"></el-input>
                  </el-form-item>
                  <el-form-item style="width: 100%" label-width="80px" label="生成文件路径">
                    <el-input class="ms-input" style="width: 780px !important;" ref="filePath" v-model.trim="msForm.fileInfo.createFilePath" clearable :disabled="isEdit"></el-input>
                  </el-form-item>
                  <el-form-item style="width: 100%" label-width="80px" label="文件后缀">
                    <el-input class="ms-input" style="width: 100px !important;" ref="filePath" v-model.trim="msForm.fileInfo.createFileSuffix" clearable :disabled="isEdit"></el-input>
                  </el-form-item>
                </div>
                <!-- 串口 -->
                <div v-if="msForm.conType === 1" class="basic-instrument-index-main-content-form">
                  <el-form-item label-width="70px" label="串口号" prop="serialInfo.serialCom" :rules="rules.serialCom">
                    <el-select class="ms-select" style="width: 135px !important;" ref="serialByte" popper-class="ms-select-popper" v-model="msForm.serialInfo.serialCom" clearable :disabled="isEdit">
                      <el-option v-for="(item, index) in comList" :key="index" :value="item" :label="item">{{ item }}</el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item label-width="80px" label="波特率" prop="serialInfo.serialButerate" :rules="rules.serialButerate">
                    <el-select class="ms-select" style="width: 135px !important;" ref="serialButerate" popper-class="ms-select-popper" v-model="msForm.serialInfo.serialButerate" clearable :disabled="isEdit">
                      <el-option v-for="item in serialButerateList" :key="item.value" :value="item.label" :label="item.label">{{ item.label }}</el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item label-width="70px" label="数据位" prop="serialInfo.serialByte" :rules="rules.serialByte">
                    <el-select class="ms-select" style="width: 135px !important;" ref="serialByte" popper-class="ms-select-popper" v-model="msForm.serialInfo.serialByte" clearable :disabled="isEdit">
                      <el-option v-for="item in serialByteList" :key="item.value" :value="item.value" :label="item.label">{{ item.label }}</el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item label-width="70px" label="停止位" prop="serialInfo.serialStop" :rules="rules.serialStop">
                    <el-select class="ms-select" style="width: 155px !important;" ref="serialStop" popper-class="ms-select-popper" v-model="msForm.serialInfo.serialStop" clearable :disabled="isEdit">
                      <el-option v-for="item in serialStopList" :key="item.value" :value="item.value" :label="item.label">{{ item.label }}</el-option>
                    </el-select>
                  </el-form-item>
                  <br />
                  <el-form-item label-width="70px" label="校验方式" prop="serialInfo.serialParity" :rules="rules.serialParity">
                    <el-select class="ms-select" style="width: 135px !important;" ref="serialParity" popper-class="ms-select-popper" v-model="msForm.serialInfo.serialParity" clearable :disabled="isEdit">
                      <el-option v-for="item in serialParityList" :key="item.value" :value="item.value" :label="item.label">{{ item.label }}</el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item label-width="80px" label="RTS" prop="serialInfo.rts" :rules="rules.rts">
                    <el-select class="ms-select" style="width: 135px !important;" ref="rts" popper-class="ms-select-popper" v-model="msForm.serialInfo.rts" clearable :disabled="isEdit">
                      <el-option v-for="item in rtsList" :key="item.value" :value="item.value" :label="item.label">{{ item.label }}</el-option>
                    </el-select>
                  </el-form-item>
                  <el-form-item label-width="70px" label="OUTX" prop="serialInfo.outx" :rules="rules.outx">
                    <el-radio-group class="ms-radio-group" style="width: 135px !important;" v-model="msForm.serialInfo.outx" :disabled="isEdit">
                      <el-radio class="ms-radio" :label="true">是</el-radio>
                      <el-radio class="ms-radio" :label="false">否</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label-width="70px" label="INX" prop="serialInfo.inx" :rules="rules.inx">
                    <el-radio-group class="ms-radio-group" style="width: 135px !important;" v-model="msForm.serialInfo.inx" :disabled="isEdit">
                      <el-radio class="ms-radio" :label="true">是</el-radio>
                      <el-radio class="ms-radio" :label="false">否</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </div>
                <!-- 数据库 -->
                <div v-if="msForm.conType === 3 || msForm.conType === 4" class="basic-instrument-index-main-content-form">
                  <el-form-item label-width="70px" label="类型" prop="databaseInfo.databaseType" :rules="rules.databaseType">
                    <el-select class="ms-select" style="width: 320px !important;" ref="databaseType" popper-class="ms-select-popper" v-model="msForm.databaseInfo.databaseType" clearable :disabled="isEdit">
                      <el-option v-for="item in databaseTypeList" :key="item.value" :value="item.value" :label="item.label">{{ item.label }}</el-option>
                    </el-select>
                  </el-form-item>
                  <!-- :rules="rules.databaseRoot" -->
                  <el-form-item label-width="70px" label="账号" prop="databaseInfo.databaseRoot">
                    <el-input class="ms-input" ref="databaseRoot" v-model.trim="msForm.databaseInfo.databaseRoot" clearable :disabled="isEdit"></el-input>
                  </el-form-item>
                  <!-- :rules="rules.databasePwd" -->
                  <el-form-item label-width="70px" label="密码" prop="databaseInfo.databasePwd">
                    <el-input class="ms-input" ref="databasePwd" v-model.trim="msForm.databaseInfo.databasePwd" clearable :disabled="isEdit"></el-input>
                  </el-form-item>
                  <br />
                  <!-- :rules="rules.databaseHost" -->
                  <el-form-item style="width: 100%" label-width="70px" label="连接串" prop="databaseInfo.databaseHost">
                    <el-input class="ms-input" style="width: 780px !important;" ref="databaseHost" v-model.trim="msForm.databaseInfo.databaseHost" clearable :disabled="isEdit"></el-input>
                  </el-form-item>
                  <br />
                  <el-form-item style="width: 100%" label-width="70px" label="SQL语句" prop="databaseInfo.databaseQuery" :rules="rules.databaseQuery">
                    <el-input class="ms-textarea" style="width:780px !important;" type="textarea" resize="none" v-model="msForm.databaseInfo.databaseQuery" :maxLength="8000" clearable placeholder="请输入内容" :disabled="isEdit" :autosize="{ minRows: 4 }" @blur="blurEvent"></el-input>
                  </el-form-item>
                </div>
                <!-- 服务 -->
                <div v-if="msForm.conType === 5" class="basic-instrument-index-main-content-form">
                  <el-form-item style="width: 100%" label-width="70px" label="服务URL" prop="serviceInfo.serviceUrl" :rules="rules.serviceUrl">
                    <el-input class="ms-input" style="width: 780px !important;" ref="serviceUrl" v-model.trim="msForm.serviceInfo.serviceUrl" clearable :disabled="isEdit"></el-input>
                  </el-form-item>
                </div>
                <!-- USB -->
                <div v-if="msForm.conType === 6" class="basic-instrument-index-main-content-form">
                  <el-form-item label-width="100px" label="friendname" prop="instusb.friendname" :rules="rules.friendname">
                    <el-input class="ms-input" v-model.trim="msForm.instusb.friendname" clearable :disabled="isEdit" :maxlength="100"></el-input>
                  </el-form-item>
                  <el-form-item label-width="110px" label="namesymbolic" prop="instusb.namesymbolic" :rules="rules.namesymbolic">
                    <el-tooltip :content="msForm.instusb.namesymbolic" placement="top-start" :disabled="!isEdit || msForm.instusb.namesymbolic === undefined || msForm.instusb.namesymbolic === null || msForm.instusb.namesymbolic.trim() === ''">
                      <el-input class="ms-input" style="width: 480px !important;" v-model.trim="msForm.instusb.namesymbolic" clearable :disabled="isEdit" :maxlength="500"></el-input>
                    </el-tooltip>
                  </el-form-item>
                </div>
                <!-- 仪器-非电测听 -->
                <template v-if="codeEnum.INSTRUMENT_ELECTRIC.key !== msForm.instType">
                  <!-- 解析规则 -->
                  <ms-headline title="解析规则" class="ms-headline" style="border-top:1px solid rgba(207, 215, 227, 1);"></ms-headline>
                  <div class="basic-instrument-index-main-content-form">
                    <el-form-item label-width="70px" label="解析方式" prop="parType">
                      <el-select class="ms-select" style="width: 135px !important;" ref="parType" popper-class="ms-select-popper" v-model="msForm.parType" clearable :disabled="isEdit" @change="changeParType">
                        <el-option v-for="item in parTypeList" :key="item.value" :value="item.value" :label="item.label">{{ item.label }}</el-option>
                      </el-select>
                    </el-form-item>
                    <!-- 定时表达式 -->
                    <el-form-item v-if="msForm.parType === 1" label-width="80px" label="定时表达式" prop="parCron">
                      <el-input class="ms-input" style="width: 135px !important;" ref="parCron" v-model.trim="msForm.parCron" clearable :disabled="isEdit" :maxlength="50"></el-input>
                    </el-form-item>
                    <template v-if="msForm.conType === 1">
                      <el-form-item :label-width="msForm.parType === 1 ? '95px' : '80px'" label="字符串分割" prop="serialInfo.sepaChar" :rules="rules.sepaChar">
                        <el-input class="ms-input" style="width: 135px !important;" ref="sepaChar" v-model.trim="msForm.serialInfo.sepaChar" clearable :disabled="isEdit"></el-input>
                      </el-form-item>
                      <el-form-item label-width="70px" label="开始符" prop="serialInfo.startChar" :rules="!msForm.serialInfo.endChar ? [{ required: false }] : rules.startChar">
                        <el-input class="ms-input" style="width: 135px !important;" ref="startChar" v-model.trim="msForm.serialInfo.startChar" clearable :disabled="isEdit" :maxlength="20"></el-input>
                      </el-form-item>
                      <br v-if="msForm.parType === 1" />
                      <el-form-item label-width="70px" label="结束符" prop="serialInfo.endChar" :rules="!msForm.serialInfo.startChar ? [{ required: false }] : rules.endChar">
                        <el-input class="ms-input" :style="inputWidth" ref="endChar" v-model.trim="msForm.serialInfo.endChar" clearable :disabled="isEdit" :maxlength="20"></el-input>
                      </el-form-item>
                      <br v-if="msForm.parType !== 1" />
                      <el-form-item label-width="95px" label="是否为16进制" prop="serialInfo.ifHex" :rules="rules.ifHex">
                        <el-radio-group class="ms-radio-group" v-model="msForm.serialInfo.ifHex" :disabled="isEdit">
                          <el-radio class="ms-radio" :label="true">是</el-radio>
                          <el-radio class="ms-radio" :label="false">否</el-radio>
                        </el-radio-group>
                      </el-form-item>
                      <el-form-item :label-width="msForm.parType === 1 ? '140px' : '115px'" label="是否有指令" prop="serialInfo.ifOrder" :rules="rules.ifOrder">
                        <el-radio-group class="ms-radio-group" v-model="msForm.serialInfo.ifOrder" :disabled="isEdit">
                          <el-radio class="ms-radio" :label="true">是</el-radio>
                          <el-radio class="ms-radio" :label="false">否</el-radio>
                        </el-radio-group>
                      </el-form-item>
                    </template>
                  </div>
                  <!-- 指令信息 -->
                  <template v-if="msForm.serialInfo.ifOrder">
                    <ms-subtitle title="指令信息">
                      <span v-if="!isEdit" class="icon-btn" style="margin-right: 6px !important;" @click="addInstruction(true)">
                        <i class="iconfont icon_op-AddLine-F"></i>
                        增加
                      </span>
                    </ms-subtitle>
                    <!-- 列表 -->
                    <el-table class="ms-table ms-table-inquiry ms-table-inquiry-noheader" style="width: 100%;" key="serialOrderList" row-key="uid" :data="msForm.serialInfo.serialOrderList" border stripe>
                      <template slot="empty">
                        <empty-index style="height: 150px !important;" :type="2"></empty-index>
                      </template>
                      <el-table-column label="操作" width="70" header-align="center" align="center" :resizable="false">
                        <template slot-scope="scope">
                          <el-button class="ms-button ms-button-sign-plus-20" icon="el-icon-circle-plus-outline" @click.native.stop="addInstruction(true, scope.$index)"></el-button>
                          <el-button class="ms-button ms-button-sign-remove-20" style="margin-left: 0 !important;" icon="el-icon-remove-outline" @click.native.stop="addInstruction(false, scope.$index)"></el-button>
                        </template>
                      </el-table-column>
                      <el-table-column label="指令触发类型" width="160" header-align="center" align="left" :resizable="false">
                        <template slot-scope="scope">
                          <el-form-item label-width="" label="" :prop="'serialInfo.serialOrderList.' + scope.$index + '.orderType'" :rules="rules.orderType">
                            <el-select class="ms-select" style="width: 100% !important;" ref="orderType" popper-class="ms-select-popper" v-model="scope.row.orderType" clearable :disabled="isEdit" @change="eventOrderTypeChange">
                              <el-option v-for="item in filterOrderTypeList" :key="item.value" :value="item.value" :label="item.label">{{ item.label }}</el-option>
                            </el-select>
                          </el-form-item>
                        </template>
                      </el-table-column>
                      <el-table-column label="串口指令" min-width="150" header-align="center" align="left" :resizable="false">
                        <template slot-scope="scope">
                          <el-form-item label-width="" label="" :prop="'serialInfo.serialOrderList.' + scope.$index + '.serialOrder'" :rules="rules.serialOrder">
                            <el-tooltip :content="scope.row.serialOrder" placement="top-start" :disabled="!isEdit || scope.row.serialOrder === undefined || scope.row.serialOrder === null || scope.row.serialOrder.trim() === ''">
                              <el-input class="ms-input" style="width: 100% !important;" ref="serialOrder" v-model.trim="scope.row.serialOrder" clearable :disabled="isEdit" :maxlength="200"></el-input>
                            </el-tooltip>
                          </el-form-item>
                        </template>
                      </el-table-column>
                    </el-table>
                  </template>
                  <!-- 项目信息 -->
                  <ms-subtitle title="项目信息">
                    <span v-if="!isEdit" class="icon-btn" style="margin-right: 6px !important;" @click="dealAdvice(true)">
                      <i class="iconfont icon_op-AddLine-F"></i>
                      增加
                    </span>
                  </ms-subtitle>
                  <!-- 列表 -->
                  <el-table class="ms-table ms-table-inquiry ms-table-inquiry-noheader" style="width: 100%;" key="instbhkitmList" row-key="uid" :data="msForm.instbhkitmList" border stripe>
                    <template slot="empty">
                      <empty-index style="height: 150px !important;" :type="2"></empty-index>
                    </template>
                    <el-table-column label="操作" width="70" header-align="center" align="center" :resizable="false">
                      <template slot-scope="scope">
                        <el-button class="ms-button ms-button-sign-plus-20" icon="el-icon-circle-plus-outline" @click.native.stop="dealAdvice(true, scope.$index)"></el-button>
                        <el-button class="ms-button ms-button-sign-remove-20" style="margin-left: 0 !important;" icon="el-icon-remove-outline" @click.native.stop="dealAdvice(false, scope.$index)"></el-button>
                      </template>
                    </el-table-column>
                    <el-table-column label="项目名称" width="190" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item label-width="" label="" :prop="'instbhkitmList.' + scope.$index + '.fkByBhkitmId.rid'" :rules="rules.fkByBhkitmId">
                          <el-tooltip :content="scope.row.fkByBhkitmId.bhkitmName" placement="top-start" :disabled="!isEdit || scope.row.fkByBhkitmId.bhkitmName === undefined || scope.row.fkByBhkitmId.bhkitmName === null || scope.row.fkByBhkitmId.bhkitmName.trim() === ''">
                            <ms-select-business :ref="`exam${scope.$index}`" dataPyxNameFiled="pyxName" dataKeyField="rid" dataLabelField="name" innerWidth="100%" :clearable="false" :disabled="isEdit" @eventChange="eventExamConfirm(scope.$index)"></ms-select-business>
                          </el-tooltip>
                        </el-form-item>
                      </template>
                    </el-table-column>
                    <el-table-column label="数据类型" min-width="120" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item label-width="" label="" :prop="'instbhkitmList.' + scope.$index + '.dataType'" :rules="rules.dataType">
                          <el-select class="ms-select" style="width: 100% !important;" ref="dataType" popper-class="ms-select-popper" v-model="scope.row.dataType" @clear="eventDataTypeChange(scope.$index)" @change="eventDataTypeChange(scope.$index)" clearable :disabled="isEdit">
                            <el-option v-for="item in dataTypeList" :key="item.value" :value="item.value" :label="item.label">{{ item.label }}</el-option>
                          </el-select>
                        </el-form-item>
                      </template>
                    </el-table-column>
                    <el-table-column label="保留小数位" min-width="100" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item label-width="" label="" :prop="'instbhkitmList.' + scope.$index + '.keepPlace'" :rules="scope.row.dataType !== 2 ? [{ required: false }] : rules.keepPlace">
                          <el-input class="ms-input" style="width: 100% !important;" ref="keepPlace" v-model.trim="scope.row.keepPlace" clearable :disabled="scope.row.dataType !== 2 || isEdit" @input="$msValidate.number(scope.row, 'keepPlace', 1, 0, 0)"></el-input>
                        </el-form-item>
                      </template>
                    </el-table-column>
                    <el-table-column label="系数" min-width="100" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item label-width="" label="" :prop="'instbhkitmList.' + scope.$index + '.coefficient'" :rules="scope.row.dataType !== 2 ? [{ required: false }] : rules.coefficient">
                          <el-input class="ms-input" style="width: 100% !important;" ref="coefficient" v-model.trim="scope.row.coefficient" clearable :disabled="scope.row.dataType !== 2 || isEdit" @input="$msValidate.nonnegativeDouble(scope.row, 'coefficient', 3, 2)"></el-input>
                        </el-form-item>
                      </template>
                    </el-table-column>
                    <el-table-column label="索引行号" min-width="100" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item label-width="" label="" :prop="'instbhkitmList.' + scope.$index + '.idxNum'" :rules="rules.idxNum">
                          <el-input class="ms-input" style="width: 100% !important;" ref="idxNum" v-model.trim="scope.row.idxNum" clearable :disabled="isEdit" @input="$msValidate.number(scope.row, 'idxNum', 3, 0, 0)"></el-input>
                        </el-form-item>
                      </template>
                    </el-table-column>
                    <el-table-column label="起始取值类型" min-width="150" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item label-width="" label="" :prop="'instbhkitmList.' + scope.$index + '.startType'" :rules="rules.startType">
                          <el-select class="ms-select" style="width: 100% !important;" ref="startType" popper-class="ms-select-popper" v-model="scope.row.startType" clearable :disabled="isEdit" @clear="eventStartTypeChange(scope.$index)" @change="eventStartTypeChange(scope.$index)">
                            <el-option v-for="item in startIdxBitList" :key="item.value" :value="item.value" :label="item.label">{{ item.label }}</el-option>
                          </el-select>
                        </el-form-item>
                      </template>
                    </el-table-column>
                    <el-table-column label="起始取值索引位" min-width="120" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item label-width="" label="" :prop="'instbhkitmList.' + scope.$index + '.startIdxBit'" :rules="scope.row.startType === 1 ? rules.startIdxBit : [{ required: false }]">
                          <el-input class="ms-input" style="width: 100% !important;" ref="startIdxBit" v-model.trim="scope.row.startIdxBit" clearable :disabled="scope.row.startType !== 1 || isEdit" @input="$msValidate.number(scope.row, 'startIdxBit', 3, 0, 0)"></el-input>
                        </el-form-item>
                      </template>
                    </el-table-column>
                    <el-table-column label="定位串" min-width="100" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item label-width="" label="" :prop="'instbhkitmList.' + scope.$index + '.posStr'" :rules="scope.row.startType === 2 ? rules.posStr : [{ required: false }]">
                          <el-input class="ms-input" style="width: 100% !important;" ref="posStr" v-model.trim="scope.row.posStr" clearable :disabled="scope.row.startType !== 2 || isEdit" :maxlength="20"></el-input>
                        </el-form-item>
                      </template>
                    </el-table-column>
                    <el-table-column label="取值长度" min-width="100" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item label-width="" label="" :prop="'instbhkitmList.' + scope.$index + '.valLen'" :rules="rules.valLen">
                          <el-input class="ms-input" style="width: 100% !important;" ref="valLen" v-model.trim="scope.row.valLen" clearable :disabled="isEdit" @input="$msValidate.number(scope.row, 'valLen', 3, 0, 0)"></el-input>
                        </el-form-item>
                      </template>
                    </el-table-column>
                    <el-table-column label="对照值" min-width="100" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item label-width="" label="">
                          <el-input class="ms-input" style="width: 100% !important;" v-model.trim="scope.row.contCode" clearable :disabled="isEdit"></el-input>
                        </el-form-item>
                      </template>
                    </el-table-column>
                  </el-table>
                </template>
              </template>
              <!-- 注册信息 -->
              <ms-subtitle title="注册信息"></ms-subtitle>
              <div class="basic-instrument-index-main-content-form">
                <el-form-item label-width="70px" label="机器码" prop="concType">
                  <el-input class="ms-input" ref="machCode" v-model.trim="machCode" clearable :disabled="true"></el-input>
                </el-form-item>
                <!-- 复制机器码 -->
                <el-form-item label-width="20px" label="" prop="concType" v-if="!isEdit">
                  <el-button class="ms-button ms-button-text-28" type="text" icon="el-icon-document-copy" @click.native.stop="copyMachineCode">复制机器码</el-button>
                </el-form-item>
                <br />
                <el-form-item label-width="70px" label="注册码" prop="regCode">
                  <el-input class="ms-textarea" style="width: 780px !important;" ref="instName" v-model="msForm.regCode" type="textarea" :autosize="{ minRows: 2 }" :maxlength="500" clearable :disabled="isEdit || !msForm.instCode"></el-input>
                </el-form-item>
              </div>
            </template>
          </el-form>
        </ms-scrollbar-y>
      </div>
    </div>
  </div>
</template>

<script>
import Tool from './js/tool'
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'BasicInstrumentIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '8443fd6badfb8ed6',
      codeEnum: CodeEnum,
      tool: Tool,
      layoutActionList: [
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: false },
        { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false },
        { name: 'bc', disabled: false }
      ],
      instList: [],
      instTypeList: Tool.instTypeList, // 仪器类型
      electricModels: CodeEnum.BASIC_ELECTRIC_MODEL, // 仪器型号
      conTypeList: Tool.conTypeList, // 连接类型
      parTypeList: Tool.parTypeList, // 解析方式
      serialButerateList: Tool.serialButerateList, // 波特率
      serialByteList: Tool.serialByteList, // 数据位
      serialStopList: Tool.serialStopList, // 停止位
      serialParityList: Tool.serialParityList, // 校验方式
      comList: Tool.comArr(), // 串口号
      rtsList: Tool.rtsList, // RTS
      orderTypeList: Tool.orderTypeList, // 指令触发类型
      databaseTypeList: Tool.databaseTypeList, // // 数据库类型
      dataTypeList: Tool.dataTypeList, // 数据类型
      startIdxBitList: Tool.startIdxBitList, // 起始取值类型
      filterOrderTypeList: Tool.orderTypeList,
      examDeptList: [], // 体检项目
      filterExamDeptList: [],
      unitList: [], //机构列表
      instrumentInfoBack: {}, //备份
      instrumentInfo: {},
      rowIndex: null,
      isEdit: false,
      isAdd: false,
      machCode: '',
      ifSublevel: false,
      switchFlag: false,
      signDisabled: true,
      msForm: {
        instLength: '',
        instHeight: '',
        insUnitUid: null, // 检查机构UID
        insUnitName: null, // 检查机构名称
        rid: null, // 仪器rid
        instCode: '',
        instName: '',
        instType: '',
        instModel: '', // 仪器型号（电测听）
        millName: '',
        conType: 1,
        parType: '',
        parCron: '', // 定时表达式
        regCode: '',
        ifEnable: true,
        rmk: '',
        serialInfo: {
          serialCom: '',
          serialButerate: 9600,
          serialByte: 3,
          serialStop: 0,
          serialParity: 0,
          rts: 0,
          outx: true,
          inx: true,
          startChar: '',
          endChar: '',
          sepaChar: '',
          ifHex: false,
          ifOrder: false,
          serialOrderList: [] // 指令集合
        },
        fileInfo: {
          filePath: '',
          createFilePath: '',
          createFileSuffix: ''
        },
        databaseInfo: {
          databaseType: '',
          databaseHost: '',
          databaseRoot: '',
          databasePwd: '',
          databaseQuery: ''
        },
        serviceInfo: {
          serviceUrl: ''
        },
        instusb: {
          friendname: '',
          namesymbolic: ''
        },
        instbhkitmList: []
      },
      rules: {
        insUnitUid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择机构名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        instCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入仪器编码')
            },
            trigger: ['change', 'blur']
          }
        ],
        instName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入仪器名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        instType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择仪器类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        instModel: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择仪器型号')
            },
            trigger: ['change', 'blur']
          }
        ],
        millName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入厂家名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        instLength: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入宽度')
            },
            trigger: ['change', 'blur']
          }
        ],
        instHeight: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入高度')
            },
            trigger: ['change', 'blur']
          }
        ],
        conType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择连接类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        filePath: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入服务地址')
            },
            trigger: ['change', 'blur']
          }
        ],
        serviceUrl: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择文件地址')
            },
            trigger: ['change', 'blur']
          }
        ],
        parType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择解析方式')
            },
            trigger: ['change', 'blur']
          }
        ],
        parCron: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入定时表达式')
            },
            trigger: ['change', 'blur']
          }
        ],
        ifHex: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择是否为16进制')
            },
            trigger: ['change', 'blur']
          }
        ],
        ifOrder: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择是否有指令')
            },
            trigger: ['change', 'blur']
          }
        ],
        ifEnable: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择启用状态')
            },
            trigger: ['change', 'blur']
          }
        ],
        serialCom: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入串口号')
            },
            trigger: ['change', 'blur']
          }
        ],
        serialButerate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入波特率')
            },
            trigger: ['change', 'blur']
          }
        ],
        serialByte: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择数据位')
            },
            trigger: ['change', 'blur']
          }
        ],
        serialStop: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择停止位')
            },
            trigger: ['change', 'blur']
          }
        ],
        serialParity: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择校验方式')
            },
            trigger: ['change', 'blur']
          }
        ],
        orderType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择指令触发类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        rts: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择RTS')
            },
            trigger: ['change', 'blur']
          }
        ],
        outx: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择outx')
            },
            trigger: ['change', 'blur']
          }
        ],
        inx: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择inx')
            },
            trigger: ['change', 'blur']
          }
        ],
        startChar: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '输入开始符')
            },
            trigger: ['change', 'blur']
          }
        ],
        endChar: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入结束符')
            },
            trigger: ['change', 'blur']
          }
        ],
        serialOrder: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入串口指令')
            },
            trigger: ['change', 'blur']
          }
        ],
        databaseType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择数据库类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        databaseHost: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入账号')
            },
            trigger: ['change', 'blur']
          }
        ],
        databaseRoot: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入密码')
            },
            trigger: ['change', 'blur']
          }
        ],
        databasePwd: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入连接串')
            },
            trigger: ['change', 'blur']
          }
        ],
        databaseQuery: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入sql语句')
            },
            trigger: ['change', 'blur']
          }
        ],
        friendname: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ],
        namesymbolic: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ],
        instbhkitmList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择项目信息')
            },
            trigger: ['change', 'blur']
          }
        ],
        fkByBhkitmId: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择体检项目')
            },
            trigger: ['change', 'blur']
          }
        ],
        dataType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择数据类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        keepPlace: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入保留小数位')
            },
            trigger: ['change', 'blur']
          }
        ],
        coefficient: [{ required: true, validator: Tool.validateCoefficient, trigger: ['change', 'blur'] }],
        idxNum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入索引行号')
            },
            trigger: ['change', 'blur']
          }
        ],
        startType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择起始值类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        startIdxBit: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入起始值索引位')
            },
            trigger: ['change', 'blur']
          }
        ],
        posStr: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入定位串')
            },
            trigger: ['change', 'blur']
          }
        ],
        valLen: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入取值长度')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      blurIndex: null,
      ifOut: false
    }
  },
  watch: {
    // 新增
    isAdd(newValue) {
      // 外出体检禁用 新增、修改、取消、保存、删除按钮
      if (this.ifOut) return Tools.disabledLayoutActionBtn(this.layoutActionList)
      this.layoutActionList[0].disabled = newValue
      this.layoutActionList[1].disabled = newValue
      this.layoutActionList[2].disabled = newValue ? false : true
      this.layoutActionList[3].disabled = newValue ? false : true
    },
    // 修改
    isEdit(newValue) {
      // 外出体检禁用 新增、修改、取消、保存、删除按钮
      if (this.ifOut) return Tools.disabledLayoutActionBtn(this.layoutActionList)
      // 修改按钮禁用/取消
      this.layoutActionList[1].disabled = !newValue ? true : !this.ifSublevel ? true : false
      this.layoutActionList[2].disabled = newValue ? true : false
      this.layoutActionList[3].disabled = newValue ? true : false
    },
    // 监听串口-开始符、结束符
    'msForm.serialInfo': {
      handler(v) {
        if (!v.startChar && !v.endChar) {
          // 去除校验
          this.$refs['msForm'].clearValidate([`serialInfo.endChar`, `serialInfo.startChar`])
        }
      },
      deep: true
    },
    msForm: {
      handler(v) {
        // 优化滚动带来的校验样式问题
        this.$nextTick(() => {
          this.$msSystem.formErrorScrollbarY(this, this.$refs['msScrollbarY'])
        })
        this.signDisabled = true
        // 签名版
        if (v.instType === CodeEnum.INSTRUMENT_SIGNTURE.key) {
          this.signDisabled = false
        }
      },
      deep: true
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    inputWidth() {
      const width = this.msForm.parType === 1 ? 135 : 155
      return `width: ${width}px !important;`
    }
  },
  async created() {
    // 获取左侧仪器类型
    Tool.getInstList(this)
    // 获取所有机构列表
    Tool.getUnitList(this)
    // 获取体检项目组合列表
    Tool.examDeptList(this)
    // 随机获取机器码
    Tool.randomMachineCode(this)
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
  },
  mounted() {
    // tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
  },
  methods: {
    // 监听连接类型
    changeConType(type) {
      if (type === 1) {
        // 串口
        this.msForm.serialInfo = Object.assign({}, Tool.initSserialInfo())
      } else if (type === 2) {
        // 文件
        this.msForm.fileInfo.filePath = ''
        this.msForm.fileInfo.createFileSuffix = ''
        this.msForm.fileInfo.createFilePath = ''
      } else if (type === 3 || type === 4) {
        // 数据库
        this.msForm.databaseInfo = Object.assign({}, Tool.initDatabaseType())
      } else if (type === 5) {
        // 服务
        this.msForm.serviceInfo.serviceUrl = ''
      } else if (type === 6) {
        // USB
        this.msForm.instusb = Object.assign({}, Tool.initInstusb())
      }
    },
    // 左侧仪器停用项目
    switchChange(flag) {
      this.switchFlag = flag
      // 赋值
      Tool.hanlderLeftTree(this)
    },
    // 选中仪器进行修改
    selectChange(data, flag = false) {
      if (this.instrumentInfo.name === data.name) return
      // 弹框提示 保存当前仪器信息
      if (this.ifSublevel && !this.isEdit && !flag && !Tool.compareParameterConfig(this)) return Tool.bouncedPromptInfo(this, data, 1)
      // 赋值
      Tool.switchSetData(this, data)
    },
    // 机构类型
    eventUnitChange() {
      const obj = this.$refs.selectUnitRef && this.$refs.selectUnitRef.getData()
      this.msForm.insUnitUid = (obj && obj.uid) || null
      this.msForm.insUnitRid = (obj && obj.rid) || null
      this.msForm.insUnitName = (obj && obj.unitName) || null
    },
    // 仪器类型
    eventInstTypeChange() {
      this.msForm.instType = this.$refs.instType && this.$refs.instType.getSimpleCode() && this.$refs.instType.getSimpleCode().codeNo
      this.msForm.instModel = ''
      this.msForm.instLength = ''
      this.msForm.instHeight = ''
    },
    // 解析方式
    changeParType(type) {
      // 去除校验
      this.$refs['msForm'].clearValidate([`parCron`, `serialInfo.endChar`, `serialInfo.startChar`])
    },
    // 指令类型列表展示过滤
    eventOrderTypeChange() {
      if (!this.msForm.serialInfo || !this.msForm.serialInfo.serialOrderList || !this.msForm.serialInfo.serialOrderList.length) return
      // 下拉列表数据过滤
      Tool.setOrderExcludeKeyList(this)
    },
    // 体检项目
    eventExamConfirm(index) {
      if (!this.msForm.instbhkitmList || !this.msForm.instbhkitmList.length) return
      const obj = this.$refs[`exam${index}`] && this.$refs[`exam${index}`].getData()
      this.msForm.instbhkitmList[index].fkByBhkitmId.rid = obj && ~~obj.rid
      // 下拉列表数据过滤
      Tool.setExamExcludeKeyList(this, index)
    },
    // 数据类型发生变化
    eventDataTypeChange(index) {
      const type = this.msForm.instbhkitmList[index].dataType
      if (type && type === 2) return this.$set(this.msForm.instbhkitmList[index], 'coefficient', 1)
      // 非数字
      this.$set(this.msForm.instbhkitmList[index], 'keepPlace', '')
      this.$set(this.msForm.instbhkitmList[index], 'coefficient', '')
      // 清除校验
      this.$refs['msForm'].clearValidate([`instbhkitmList.${index}.keepPlace`, `instbhkitmList.${index}.coefficient`])
    },
    // 起始值取值类型发生变换
    eventStartTypeChange(index) {
      const type = this.msForm.instbhkitmList[index].startType
      if (type && type === 1) {
        // 起始取值索引位 startIdxBit
        this.$set(this.msForm.instbhkitmList[index], 'posStr', '')
      } else if (type && type === 2) {
        // 定位串 posStr
        this.$set(this.msForm.instbhkitmList[index], 'startIdxBit', '')
      } else {
        this.$set(this.msForm.instbhkitmList[index], 'startIdxBit', '')
        this.$set(this.msForm.instbhkitmList[index], 'posStr', '')
      }
      this.$nextTick(() => {
        this.$refs['msForm'].clearValidate([`instbhkitmList.${index}.startIdxBit`, `instbhkitmList.${index}.posStr`])
      })
    },
    // 指令信息列表处理
    addInstruction(ifAdd, index) {
      // 如果已经提交了，不允许操作
      if (this.isEdit) return
      // 在最下面新增一条
      if (ifAdd && index === undefined) {
        this.msForm.serialInfo.serialOrderList.push(Tool.initSerialPortInfo(this))
        return
      }
      // 在某一行上面新增一条
      if (ifAdd && index !== undefined) {
        this.msForm.serialInfo.serialOrderList.splice(index, 0, Tool.initSerialPortInfo(this))
        return
      }
      // 删除某一行数据
      if (!ifAdd && index !== undefined) return this.msForm.serialInfo.serialOrderList.splice(index, 1)
    },
    // 项目信息列表处理
    dealAdvice(ifAdd, index) {
      // 如果已经提交了，不允许操作
      if (this.isEdit) return
      // 在最下面新增一条
      if (ifAdd && index === undefined) {
        this.msForm.instbhkitmList.push(Tool.initinstbhkitmInfo(this))
        // 项目组合下拉列表过滤展示
        Tool.setExamExcludeKeyList(this)
        return
      }
      // 在某一行上面新增一条
      if (ifAdd && index !== undefined) {
        this.msForm.instbhkitmList.splice(index, 0, Tool.initinstbhkitmInfo(this))
        // 项目组合下拉列表过滤展示
        Tool.setExamExcludeKeyList(this)
        return
      }
      // 删除某一行数据
      if (!ifAdd && index !== undefined) return this.msForm.instbhkitmList.splice(index, 1)
    },
    // 复制机器码
    copyMachineCode() {
      Tool.copyMachCode(this)
    },
    // 获取光标指定的位置blurIndex
    blurEvent(e) {
      this.blurIndex = e.srcElement.selectionStart
    },
    // 新增
    add() {
      if (this.ifSublevel && !this.isEdit && !Tool.compareParameterConfig(this)) return Tool.bouncedPromptInfo(this, null, 3)
      // 新增模板
      Tool.addConfigInfo(this)
    },
    // 修改
    edit() {
      this.isEdit = false
      // 指令类型下拉列表过滤展示
      Tool.setOrderExcludeKeyList(this)
      // 项目组合下拉列表过滤展示
      Tool.setExamExcludeKeyList(this)
    },
    // 取消
    undoAdvice() {
      // 刷新页面
      const data = this.isAdd ? this.instrumentInfoBack : this.instrumentInfo
      Tool.switchSetData(this, data)
    },
    // 保存
    save() {
      this.$refs.msForm.validate(valid => {
        if (valid) {
          // 电测听
          if (CodeEnum.INSTRUMENT_ELECTRIC.key === this.msForm.instType || this.msForm.conType === 7) return Tool.addOrModifyInfo(this)
          if (!this.msForm.instbhkitmList.length) return this.$msSystem.message(`至少维护一条项目信息`, 'error')
          if (this.msForm.serialInfo.ifOrder && !this.msForm.serialInfo.serialOrderList.length) return this.$msSystem.message(`至少维护一条指令信息`, 'error')
          // 提交
          Tool.addOrModifyInfo(this)
        }
      })
    },
    // 仪器选择
    setInstrument() {},
    // 退出当前模块
    eventExit() {
      // 弹框提示 保存当前结论模板信息
      if (!this.isEdit && !Tool.compareParameterConfig(this)) {
        Tool.bouncedPromptInfo(this, null, 4)
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    // 接口获取错误返回
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.basic-instrument-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    width: 100%;
    height: 0;
    &-aside {
      width: 260px;
      /deep/.config-search-index {
        height: calc(100% - 30px) !important;
        background: transparent;
      }
      /deep/ .el-tree {
        background: transparent;
      }
    }
    &-aside-border {
      border-right: 1px solid #c6cfde;
    }
    &-content {
      position: relative;
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      .ms-form {
        height: calc(100% - 30px);
      }
      &-form {
        box-sizing: border-box;
        padding-top: 8px;
      }
      &-title {
        box-sizing: border-box;
        width: 100%;
        padding: 0 12px;
        font-size: 12px;
        line-height: 28px;
        background: rgba(222, 230, 238, 1);
      }
      .icon-btn {
        display: flex !important;
        align-items: center !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        cursor: pointer !important;
        .iconfont {
          font-size: 16px !important;
          color: #2683eb !important;
          &::before {
            margin-right: 2px !important;
          }
        }
      }
      .el-table {
        /deep/ tbody tr {
          height: 44px;
        }
        /deep/ .el-form-item {
          width: 100%;
          margin-bottom: 0 !important;
        }
      }
      .ms-button-text-28.el-button--text {
        font-size: 12px !important;
        color: rgba(57, 96, 216, 1);
        &:hover,
        &:focus {
          color: rgba(57, 96, 216, 1);
        }
        &:active {
          color: #66b1ff;
        }
      }
    }
  }
  // .ms-input {
  //   /deep/.el-input__inner {
  //     text-align: left;
  //   }
  // }
}
</style>
<style lang="less"></style>
