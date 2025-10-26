const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
// 兼容Vercel动态端口，本地测试默认3000
const PORT = process.env.PORT || 3000;

// 中间件：允许前端跨域调用 + 解析JSON数据
app.use(cors());
app.use(express.json());

// 打卡记录存储路径（JSON文件暂存，部署后数据可能重置，后续可换MongoDB）
const DATA_PATH = path.join(__dirname, 'checkinData.json');

// 初始化JSON文件：无文件则自动创建空数组，避免读写报错
if (!fs.existsSync(DATA_PATH)) {
  fs.writeFileSync(DATA_PATH, JSON.stringify([], null, 2), 'utf8');
}

// 接口1：提交打卡（前端点击“提交打卡”时调用）
app.post('/api/checkin', (req, res) => {
  try {
    const { gameName, map, date, time } = req.body;
    // 校验必填项（防止前端传空数据）
    if (!gameName || !map || !date || !time) {
      return res.status(400).json({ success: false, msg: '请填写完整打卡信息！' });
    }
    // 读取现有记录 → 新增记录 → 保存回文件
    const existingData = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
    existingData.push({ gameName, map, date, time });
    fs.writeFileSync(DATA_PATH, JSON.stringify(existingData, null, 2), 'utf8');
    // 反馈打卡成功
    res.json({ success: true, msg: `打卡成功！游戏名：${gameName}` });
  } catch (error) {
    res.status(500).json({ success: false, msg: '服务器错误，打卡失败！' });
  }
});

// 接口2：获取所有打卡记录（前端“查看历史”时调用）
app.get('/api/records', (req, res) => {
  try {
    const allRecords = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
    res.json({ success: true, data: allRecords });
  } catch (error) {
    res.status(500).json({ success: false, msg: '服务器错误，无法获取记录！' });
  }
});

// 启动服务：日志显示本地测试地址，方便调试
app.listen(PORT, () => {
  console.log(`后端服务启动成功！`);
  console.log(`本地测试地址：http://localhost:${PORT}`);
  console.log(`提交打卡接口：http://localhost:${PORT}/api/checkin`);
  console.log(`获取记录接口：http://localhost:${PORT}/api/records`);
});