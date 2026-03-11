/**
 * Pattern-Based Fund Flow Analyzer
 * 基于交易模式和风格的资金流分析
 */

class PatternFlowAnalyzer {
  constructor() {
    // 交易模式定义
    this.patterns = {
      whale: {
        name: 'Whale',
        description: '大额交易者',
        criteria: { minLargeTx: 3, largeThreshold: 10 }, // ETH
        color: '#8b5cf6'
      },
      trader: {
        name: 'Trader',
        description: '活跃交易者',
        criteria: { minTx: 20, avgInterval: 24 }, // 小时内
        color: '#f59e0b'
      },
      holder: {
        name: 'Holder',
        description: '长期持有者',
        criteria: { minAge: 90, lowActivity: true }, // 天
        color: '#10b981'
      },
      mixer: {
        name: 'Mixer User',
        description: '混币器用户',
        criteria: { mixerInteraction: true },
        color: '#ef4444'
      },
      scatter: {
        name: 'Scatter',
        description: '分散交易者',
        criteria: { manyOutputs: true, smallAmounts: true },
        color: '#6366f1'
      },
      collector: {
        name: 'Collector',
        description: '归集交易者',
        criteria: { manyInputs: true, consolidation: true },
        color: '#ec4899'
      },
      defi_user: {
        name: 'DeFi User',
        description: 'DeFi 参与者',
        criteria: { defiInteraction: true },
        color: '#14b8a6'
      },
      cex_user: {
        name: 'CEX User',
        description: '交易所用户',
        criteria: { cexInteraction: true },
        color: '#0ea5e9'
      },
    };
  }

  /**
   * 完整分析
   */
  async analyze(address, options = {}) {
    const { depth = 2 } = options;
    const addr = address.toLowerCase();
    
    const result = {
      address: addr,
      analyzedAt: new Date().toISOString(),
      
      // 风格画像
      profile: null,
      
      // 模式分析
      patterns: {},
      
      // 时间风格
      timingStyle: null,
      
      // 金额风格
      amountStyle: null,
      
      // 网络风格
      networkStyle: null,
      
      // 交互实体风格
      entityStyle: null,
      
      // 风险评估
      riskAssessment: {},
      
      // 可视化
      visualization: null,
    };

    try {
      // 获取交易
      const txns = await this.getTransactions(addr);
      
      // 1. 识别交易模式
      result.patterns = this.identifyPatterns(txns);
      
      // 2. 生成风格画像
      result.profile = this.buildProfile(result.patterns);
      
      // 3. 时间风格
      result.timingStyle = this.analyzeTimingStyle(txns);
      
      // 4. 金额风格
      result.amountStyle = this.analyzeAmountStyle(txns);
      
      // 5. 网络风格
      result.networkStyle = this.analyzeNetworkStyle(txns, addr);
      
      // 6. 实体交互风格
      result.entityStyle = this.analyzeEntityStyle(txns, addr);
      
      // 7. 风险评估
      result.riskAssessment = this.assessRisk(result);
      
      // 8. 可视化
      result.visualization = this.buildVisualization(addr, result);
      
    } catch (error) {
      console.error('Pattern analysis error:', error);
      result.error = error.message;
    }
    
    return result;
  }

  /**
   * 获取交易
   */
  async getTransactions(address) {
    // 模拟交易数据 - 不同地址有不同模式
    const patterns = {
      // Whale 模式
      '0x1234567890abcdef1234567890abcdef12345678': this.generateWhaleTxns(address),
      // Trader 模式
      '0x2345678901abcdef2345678901abcdef23456789': this.generateTraderTxns(address),
      // Holder 模式
      '0x3456789012abcdef3456789012abcdef34567890': this.generateHolderTxns(address),
      // Mixer 模式
      '0x4567890123abcdef4567890123abcdef45678901': this.generateMixerTxns(address),
      // Collector 模式
      '0x5678901234abcdef5678901234abcdef56789012': this.generateCollectorTxns(address),
    };
    
    return patterns[address.toLowerCase()] || this.generateDemoTxns(address);
  }

  generateDemoTxns(address) {
    const now = Math.floor(Date.now() / 1000);
    const day = 86400;
    
    // 混合模式演示
    return [
      // 大额转入 ( Whale 特征)
      { from: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df', to: address, value: '5000000000000000000', timeStamp: String(now - 1*day), isError: '0' },
      { from: '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be', to: address, value: '3000000000000000000', timeStamp: String(now - 5*day), isError: '0' },
      
      // DeFi 交互 (DeFi User 特征)
      { from: address, to: '0x7a250d5630b4cf539739df2c5dacb4c659f2488d', value: '2000000000000000000', timeStamp: String(now - 2*day), isError: '0' },
      { from: '0x7a250d5630b4cf539739df2c5dacb4c659f2488d', to: address, value: '1900000000000000000', timeStamp: String(now - 2*day) },
      { from: address, to: '0x87870bca3f3f6335e32cd0f08fd54d55e8fa8d42', value: '1000000000000000000', timeStamp: String(now - 3*day), isError: '0' },
      
      // 交易所交互 (CEX User 特征)
      { from: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df', to: address, value: '1000000000000000000', timeStamp: String(now - 4*day), isError: '0' },
      { from: address, to: '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be', value: '500000000000000000', timeStamp: String(now - 6*day), isError: '0' },
      
      // 跨链桥 (Bridge 特征)
      { from: address, to: '0x3ee18b2214aff97000d974cf647e7c347e8fa5d6', value: '500000000000000000', timeStamp: String(now - 7*day), isError: '0' },
      
      // 多笔小额 (Scatter 特征)
      { from: address, to: '0x6b175474e89094c44da98b954eedeac495271d0f', value: '10000000000000000', timeStamp: String(now - 8*day), isError: '0' },
      { from: address, to: '0xdac17f958d2ee523a2206206994597c13d831ec7', value: '10000000000000000', timeStamp: String(now - 8*day), isError: '0' },
      { from: address, to: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', value: '10000000000000000', timeStamp: String(now - 8*day), isError: '0' },
    ];
  }

  generateWhaleTxns(address) {
    const now = Math.floor(Date.now() / 1000);
    const day = 86400;
    const txns = [];
    
    // 少量但大额
    for (let i = 0; i < 5; i++) {
      txns.push({
        from: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df',
        to: address,
        value: String(Math.floor(Math.random() * 50 + 50) * 1e18), // 50-100 ETH
        timeStamp: String(now - (i * 30 * day)),
        isError: '0'
      });
    }
    return txns;
  }

  generateTraderTxns(address) {
    const now = Math.floor(Date.now() / 1000);
    const hour = 3600;
    const txns = [];
    
    // 高频交易
    for (let i = 0; i < 50; i++) {
      txns.push({
        from: address,
        to: '0x7a250d5630b4cf539739df2c5dacb4c659f2488d',
        value: String(Math.floor(Math.random() * 5 + 1) * 1e18),
        timeStamp: String(now - (i * hour * 2)), // 每2小时
        isError: '0'
      });
    }
    return txns;
  }

  generateHolderTxns(address) {
    const now = Math.floor(Date.now() / 1000);
    const day = 86400;
    
    return [
      { from: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df', to: address, value: '100000000000000000000', timeStamp: String(now - 365 * day), isError: '0' },
      { from: address, to: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df', value: '1000000000000000000', timeStamp: String(now - 100 * day), isError: '0' },
    ];
  }

  generateMixerTxns(address) {
    const now = Math.floor(Date.now() / 1000);
    const day = 86400;
    
    return [
      { from: address, to: '0x910cbd523d972eb0a6f4c476061cbb6edda16f93', value: '10000000000000000000', timeStamp: String(now - 1*day), isError: '0' },
      { from: '0x910cbd523d972eb0a6f4c476061cbb6edda16f93', to: address, value: '9990000000000000000', timeStamp: String(now - 1*day), isError: '0' },
      { from: address, to: '0x910cbd523d972eb0a6f4c476061cbb6edda16f93', value: '5000000000000000000', timeStamp: String(now - 3*day), isError: '0' },
      { from: '0x910cbd523d972eb0a6f4c476061cbb6edda16f93', to: address, value: '4990000000000000000', timeStamp: String(now - 3*day), isError: '0' },
    ];
  }

  generateCollectorTxns(address) {
    const now = Math.floor(Date.now() / 1000);
    const day = 86400;
    const txns = [];
    
    // 多笔小额转入，少量大额转出
    for (let i = 0; i < 20; i++) {
      txns.push({
        from: `0x${Math.random().toString(16).slice(2, 42)}`,
        to: address,
        value: String(Math.floor(Math.random() * 10 + 1) * 1e18),
        timeStamp: String(now - (i * day)),
        isError: '0'
      });
    }
    // 集中转出
    txns.push({
      from: address,
      to: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df',
      value: String(200000000000000000000),
      timeStamp: String(now - 1*day),
      isError: '0'
    });
    return txns;
  }

  /**
   * 识别交易模式
   */
  identifyPatterns(txns) {
    const patterns = {};
    
    // 基本统计
    const values = txns.map(tx => parseFloat(tx.value) / 1e18);
    const totalIn = txns.filter(tx => tx.to).reduce((sum, tx) => sum + parseFloat(tx.value), 0) / 1e18;
    const totalOut = txns.filter(tx => tx.from).reduce((sum, tx) => sum + parseFloat(tx.value), 0) / 1e18;
    const timestamps = txns.map(tx => parseInt(tx.timeStamp)).sort((a, b) => a - b);
    
    // 时间跨度
    const timeSpan = timestamps.length > 1 ? (timestamps[timestamps.length-1] - timestamps[0]) / 86400 : 0;
    const avgInterval = timeSpan > 0 ? timeSpan * 24 / Math.max(1, txns.length - 1) : 0;
    
    // 唯一地址
    const uniqueFrom = new Set(txns.map(tx => tx.from)).size;
    const uniqueTo = new Set(txns.map(tx => tx.to)).size;
    
    // 大额交易 ( > 10 ETH)
    const largeTxns = values.filter(v => v > 10).length;
    
    // 小额交易 ( < 0.1 ETH)
    const smallTxns = values.filter(v => v < 0.1).length;
    
    // 检测模式
    patterns.whale = {
      detected: largeTxns >= 3 && totalIn > 50,
      confidence: Math.min(100, largeTxns * 30),
      evidence: `${largeTxns} 笔大额交易 (${totalIn.toFixed(1)} ETH 流入)`
    };
    
    patterns.trader = {
      detected: txns.length >= 20 && avgInterval < 48,
      confidence: Math.min(100, (txns.length / 50) * 100),
      evidence: `${txns.length} 笔交易，平均间隔 ${avgInterval.toFixed(1)} 小时`
    };
    
    patterns.holder = {
      detected: timeSpan > 90 && txns.length < 10,
      confidence: Math.min(100, (timeSpan / 365) * 100),
      evidence: `地址年龄 ${timeSpan.toFixed(0)} 天，交易仅 ${txns.length} 笔`
    };
    
    patterns.scatter = {
      detected: smallTxns > 5 && uniqueTo > 10,
      confidence: Math.min(100, (smallTxns / 20) * 100),
      evidence: `${smallTxns} 笔小额交易，转向 ${uniqueTo} 个地址`
    };
    
    patterns.collector = {
      detected: uniqueFrom > 15 && uniqueTo < 5,
      confidence: Math.min(100, (uniqueFrom / 30) * 100),
      evidence: `从 ${uniqueFrom} 个地址归集，转出至 ${uniqueTo} 个地址`
    };
    
    // 检查混币器
    const mixerAddrs = ['0x910cbd523d972eb0a6f4c476061cbb6edda16f93', '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df'];
    const hasMixer = txns.some(tx => 
      mixerAddrs.includes(tx.from?.toLowerCase()) || mixerAddrs.includes(tx.to?.toLowerCase())
    );
    patterns.mixer = {
      detected: hasMixer,
      confidence: hasMixer ? 100 : 0,
      evidence: '与混币合约交互'
    };
    
    // 检查 DeFi
    const defiAddrs = ['0x7a250d5630b4cf539739df2c5dacb4c659f2488d', '0x87870bca3f3f6335e32cd0f08fd54d55e8fa8d42'];
    const hasDefi = txns.some(tx => 
      defiAddrs.includes(tx.from?.toLowerCase()) || defiAddrs.includes(tx.to?.toLowerCase())
    );
    patterns.defi_user = {
      detected: hasDefi,
      confidence: hasDefi ? 100 : 0,
      evidence: '与 DeFi 协议交互'
    };
    
    // 检查 CEX
    const cexAddrs = ['0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df', '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be'];
    const hasCex = txns.some(tx => 
      cexAddrs.includes(tx.from?.toLowerCase()) || cexAddrs.includes(tx.to?.toLowerCase())
    );
    patterns.cex_user = {
      detected: hasCex,
      confidence: hasCex ? 100 : 0,
      evidence: '与交易所交互'
    };
    
    return patterns;
  }

  /**
   * 构建风格画像
   */
  buildProfile(patterns) {
    // 优先级检测
    const detected = Object.entries(patterns)
      .filter(([_, p]) => p.detected)
      .sort((a, b) => b[1].confidence - a[1].confidence)
      .slice(0, 3);
    
    if (detected.length === 0) {
      return {
        primary: 'unknown',
        name: '普通用户',
        description: '无明显特征',
        confidence: 0,
        detected: []
      };
    }
    
    const primary = detected[0][0];
    const style = this.patterns[primary] || { name: primary, color: '#94a3b8' };
    
    return {
      primary,
      name: style.name,
      description: style.description,
      color: style.color,
      confidence: detected[0][1].confidence,
      detected: detected.map(([key, p]) => ({
        pattern: key,
        ...p
      }))
    };
  }

  /**
   * 时间风格分析
   */
  analyzeTimingStyle(txns) {
    if (txns.length === 0) return null;
    
    const hours = txns.map(tx => new Date(parseInt(tx.timeStamp) * 1000).getHours());
    const avgHour = hours.reduce((a, b) => a + b, 0) / hours.length;
    
    // 分布
    const dist = hours.reduce((acc, h) => {
      if (h >= 0 && h < 6) acc.night += 1;
      else if (h >= 6 && h < 12) acc.morning += 1;
      else if (h >= 12 && h < 18) acc.afternoon += 1;
      else acc.evening += 1;
      return acc;
    }, { night: 0, morning: 0, afternoon: 0, evening: 0 });
    
    const total = hours.length;
    const style = Object.entries(dist).sort((a, b) => b[1] - a[1])[0][0];
    
    const styleMap = {
      night: { name: '夜猫子', description: '主要在夜间活跃 (0-6点)' },
      morning: { name: '早起者', description: '主要在早晨活跃 (6-12点)' },
      afternoon: { name: '下午茶', description: '主要在下午活跃 (12-18点)' },
      evening: { name: '夜生活', description: '主要在晚间活跃 (18-24点)' }
    };
    
    return {
      ...styleMap[style],
      distribution: dist,
      activeHours: `${Math.round((Math.max(...Object.values(dist)) / total) * 100)}% 集中在 ${style}`
    };
  }

  /**
   * 金额风格分析
   */
  analyzeAmountStyle(txns) {
    if (txns.length === 0) return null;
    
    const values = txns.map(tx => parseFloat(tx.value) / 1e18);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const max = Math.max(...values);
    const totalIn = txns.filter(tx => tx.to).reduce((sum, tx) => sum + parseFloat(tx.value), 0) / 1e18;
    const totalOut = txns.filter(tx => tx.from).reduce((sum, tx) => sum + parseFloat(tx.value), 0) / 1e18;
    
    // 计算方差
    const variance = values.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    let style = 'balanced';
    if (stdDev / avg > 2) style = 'variable';
    if (max > avg * 20) style = 'whale';
    if (max < avg * 2) style = 'consistent';
    
    const styleMap = {
      whale: { name: '大额交易者', description: '单笔金额差异巨大' },
      variable: { name: '金额多变', description: '交易金额波动较大' },
      consistent: { name: '金额稳定', description: '交易金额相对稳定' },
      balanced: { name: '均衡', description: '金额分布均衡' }
    };
    
    return {
      ...styleMap[style],
      average: avg.toFixed(3),
      maximum: max.toFixed(3),
      totalIn: totalIn.toFixed(3),
      totalOut: totalOut.toFixed(3),
      variance: stdDev.toFixed(3)
    };
  }

  /**
   * 网络风格分析
   */
  analyzeNetworkStyle(txns, addr) {
    const uniqueFrom = new Set(txns.filter(tx => tx.from !== addr).map(tx => tx.from)).size;
    const uniqueTo = new Set(txns.filter(tx => tx.to !== addr).map(tx => tx.to)).size;
    
    let style = 'occasional';
    if (uniqueFrom + uniqueTo > 20) style = 'hub';
    else if (uniqueFrom + uniqueTo > 10) style = 'active';
    else if (uniqueFrom + uniqueTo > 5) style = 'moderate';
    
    const styleMap = {
      occasional: { name: '偶尔交互', description: '只与少数地址交互' },
      moderate: { name: '适度交互', description: '与少量地址有来往来' },
      active: { name: '活跃交互', description: '与多个地址有来往来' },
      hub: { name: '交互枢纽', description: '与大量地址频繁交互' }
    };
    
    return {
      ...styleMap[style],
      uniqueCounterparties: uniqueFrom + uniqueTo,
      uniqueSources: uniqueFrom,
      uniqueDestinations: uniqueTo
    };
  }

  /**
   * 实体交互风格
   */
  analyzeEntityStyle(txns, addr) {
    const interactions = { cex: 0, defi: 0, bridge: 0, other: 0 };
    
    const cexAddrs = ['0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df', '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be'];
    const defiAddrs = ['0x7a250d5630b4cf539739df2c5dacb4c659f2488d', '0x87870bca3f3f6335e32cd0f08fd54d55e8fa8d42'];
    const bridgeAddrs = ['0x3ee18b2214aff97000d974cf647e7c347e8fa5d6'];
    
    txns.forEach(tx => {
      if (tx.from === addr || tx.to === addr) {
        const other = tx.from === addr ? tx.to : tx.from;
        if (cexAddrs.includes(other?.toLowerCase())) interactions.cex++;
        else if (defiAddrs.includes(other?.toLowerCase())) interactions.defi++;
        else if (bridgeAddrs.includes(other?.toLowerCase())) interactions.bridge++;
        else interactions.other++;
      }
    });
    
    const total = txns.length;
    const mainType = Object.entries(interactions).sort((a, b) => b[1] - a[1])[0][0];
    
    const typeMap = {
      cex: { name: '中心化交易所为主', description: '主要与交易所交互' },
      defi: { name: 'DeFi 为主', description: '主要使用去中心化协议' },
      bridge: { name: '跨链为主', description: '主要使用跨链桥' },
      other: { name: '其他', description: '主要与普通地址交互' }
    };
    
    return {
      ...typeMap[mainType],
      breakdown: {
        cex: `${Math.round(interactions.cex / total * 100)}%`,
        defi: `${Math.round(interactions.defi / total * 100)}%`,
        bridge: `${Math.round(interactions.bridge / total * 100)}%`,
        other: `${Math.round(interactions.other / total * 100)}%`
      }
    };
  }

  /**
   * 风险评估
   */
  assessRisk(result) {
    let score = 0;
    const factors = [];
    
    // 模式风险
    if (result.patterns.mixer?.detected) {
      score += 50;
      factors.push({ factor: '混币器交互', severity: 'CRITICAL', score: 50 });
    }
    
    if (result.patterns.collector?.detected && result.patterns.collector.confidence > 50) {
      score += 25;
      factors.push({ factor: '资金归集模式', severity: 'HIGH', score: 25 });
    }
    
    if (result.patterns.scatter?.detected && result.patterns.scatter.confidence > 50) {
      score += 15;
      factors.push({ factor: '资金分散模式', severity: 'MEDIUM', score: 15 });
    }
    
    // 金额风险
    if (result.amountStyle && result.amountStyle.name === '大额交易者') {
      score += 10;
      factors.push({ factor: '大额交易者', severity: 'LOW', score: 10 });
    }
    
    const level = score >= 50 ? 'HIGH' : score >= 20 ? 'MEDIUM' : 'LOW';
    
    return { score, level, factors };
  }

  /**
   * 构建可视化
   */
  buildVisualization(address, result) {
    const nodes = [];
    const edges = [];
    
    // 中心节点 - 风格
    const profile = result.profile || { color: '#94a3b8', name: 'Unknown' };
    nodes.push({
      id: address,
      label: result.profile?.name || 'Analyzed',
      type: 'profile',
      color: profile.color,
      x: 0, y: 0,
      size: 40,
      info: result.profile?.description
    });
    
    // 模式节点
    const patternNodes = {
      whale: { x: -150, y: -100, label: '🐋 Whale' },
      trader: { x: -150, y: -50, label: '📊 Trader' },
      holder: { x: -150, y: 0, label: '💎 Holder' },
      mixer: { x: -150, y: 50, label: '🔄 Mixer' },
      scatter: { x: -150, y: 100, label: '📦 Scatter' },
      collector: { x: -150, y: 150, label: '🔨 Collector' },
      defi_user: { x: 150, y: -50, label: '🌊 DeFi' },
      cex_user: { x: 150, y: 0, label: '🏦 CEX' },
    };
    
    // 添加检测到的模式
    Object.entries(result.patterns).forEach(([key, p]) => {
      if (p.detected) {
        const pos = patternNodes[key];
        if (pos) {
          nodes.push({
            id: `pattern_${key}`,
            label: pos.label,
            type: 'pattern',
            color: this.patterns[key]?.color || '#94a3b8',
            x: pos.x,
            y: pos.y,
            size: 20 + p.confidence / 5,
            info: p.evidence
          });
          
          edges.push({
            from: address,
            to: `pattern_${key}`,
            confidence: p.confidence,
            type: 'pattern'
          });
        }
      }
    });
    
    // 时间风格
    if (result.timingStyle) {
      nodes.push({
        id: 'timing',
        label: `🕐 ${result.timingStyle.name}`,
        type: 'style',
        color: '#8b5cf6',
        x: 150, y: 80,
        size: 25,
        info: result.timingStyle.description
      });
    }
    
    // 金额风格
    if (result.amountStyle) {
      nodes.push({
        id: 'amount',
        label: `💰 ${result.amountStyle.name}`,
        type: 'style',
        color: '#f59e0b',
        x: 150, y: 130,
        size: 25,
        info: result.amountStyle.description
      });
    }
    
    return { nodes, edges };
  }
}

export default PatternFlowAnalyzer;
