/**
 * Advanced Flow Visualization
 * 三层深度追踪 + 时间线 + 网络图 + 丰富数据
 */

class AdvancedFlowVisualizer {
  constructor() {
    // 已知实体库
    this.entities = {
      '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df': { name: 'Coinbase', type: 'exchange' },
      '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be': { name: 'Binance', type: 'exchange' },
      '0x7a250d5630b4cf539739df2c5dacb4c659f2488d': { name: 'Uniswap V2', type: 'dex' },
      '0x87870bca3f3f6335e32cd0f08fd54d55e8fa8d42': { name: 'Aave', type: 'lending' },
      '0xdac17f958d2ee523a2206206994597c13d831ec7': { name: 'USDT', type: 'token' },
      '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': { name: 'USDC', type: 'token' },
      '0x3ee18b2214aff97000d974cf647e7c347e8fa5d6': { name: 'Wormhole', type: 'bridge' },
      '0x910cbd523d972eb0a6f4c476061cbb6edda16f93': { name: 'Tornado Cash', type: 'mixer' },
    };
  }

  /**
   * 完整分析
   */
  async analyze(address, options = {}) {
    const { depth = 3, maxNodes = 30 } = options;
    const addr = address.toLowerCase();

    const result = {
      address: addr,
      analyzedAt: new Date().toISOString(),
      depth: depth,

      // 基础统计
      stats: {},

      // 三层资金流
      layers: {},

      // 时间线
      timeline: [],

      // 丰富交易数据
      transactions: [],

      // 网络图数据
      networkGraph: {},

      // 模式分析
      patterns: {},

      // 可视化
      visualization: {},
    };

    try {
      // 1. 获取交易
      const txns = await this.getTransactions(addr, 100);
      result.transactions = this.enrichTransactions(txns, addr);

      // 2. 基础统计
      result.stats = this.calculateStats(result.transactions, addr);

      // 3. 三层追踪
      result.layers = await this.trackThreeLayers(addr, depth, maxNodes);

      // 4. 时间线
      result.timeline = this.buildTimeline(result.transactions);

      // 5. 模式分析
      result.patterns = this.analyzePatterns(result.transactions, addr);

      // 6. 网络图
      result.networkGraph = this.buildNetworkGraph(result.layers);

      // 7. 可视化数据
      result.visualization = this.buildVisualization(addr, result);

    } catch (error) {
      console.error('Advanced analysis error:', error);
      result.error = error.message;
    }

    return result;
  }

  /**
   * 获取交易
   */
  async getTransactions(address, limit = 100) {
    // 模拟丰富数据
    const now = Math.floor(Date.now() / 1000);
    const day = 86400;

    return [
      // Layer 0 -> 1: 来自交易所
      { hash: '0x1111', from: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df', to: address, value: '5000000000000000000', timeStamp: String(now - 1*day), gasPrice: '20000000000', gasUsed: '21000', isError: '0', confirmations: '100' },
      { hash: '0x2222', from: '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be', to: address, value: '3000000000000000000', timeStamp: String(now - 2*day), gasPrice: '25000000000', gasUsed: '21000', isError: '0', confirmations: '99' },

      // Layer 0: DeFi 交互
      { hash: '0x3333', from: address, to: '0x7a250d5630b4cf539739df2c5dacb4c659f2488d', value: '2000000000000000000', timeStamp: String(now - 3*day), gasPrice: '30000000000', gasUsed: '150000', isError: '0', confirmations: '98', input: '0x...' },
      { hash: '0x4444', from: '0x7a250d5630b4cf539739df2c5dacb4c659f2488d', to: address, value: '1900000000000000000', timeStamp: String(now - 3*day), gasUsed: '50000', isError: '0' },

      // Layer 0: 跨链桥
      { hash: '0x5555', from: address, to: '0x3ee18b2214aff97000d974cf647e7c347e8fa5d6', value: '1000000000000000000', timeStamp: String(now - 5*day), gasPrice: '40000000000', gasUsed: '200000', isError: '0', confirmations: '95' },

      // Layer 0: 稳定币
      { hash: '0x6666', from: address, to: '0xdac17f958d2ee523a2206206994597c13d831ec7', value: '500000000000', timeStamp: String(now - 7*day), gasUsed: '65000', isError: '0', token: 'USDT' },
      { hash: '0x7777', from: address, to: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48', value: '1000000000', timeStamp: String(now - 8*day), gasUsed: '55000', isError: '0', token: 'USDC' },

      // Layer 1 -> 2: 来源的来源 (需要递归)
      { hash: '0x8888', from: '0xd8da6bf26964af9d7eed9e03e53415d37aa96044', to: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df', value: '10000000000000000000', timeStamp: String(now - 10*day), gasUsed: '21000', isError: '0' },
      { hash: '0x9999', from: '0x5a2a4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1', to: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df', value: '5000000000000000000', timeStamp: String(now - 12*day), isError: '0' },

      // Layer 2 -> 3: 更深层
      { hash: '0xaaaa', from: '0x6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c', to: '0xd8da6bf26964af9d7eed9e03e53415d37aa96044', value: '8000000000000000000', timeStamp: String(now - 15*day), isError: '0' },
    ];
  }

  /**
   * 丰富交易数据
   */
  enrichTransactions(txns, addr) {
    return txns.map((tx, i) => {
      const value = parseFloat(tx.value) / 1e18;
      const gasUsed = parseInt(tx.gasUsed || 21000);
      const gasPrice = parseFloat(tx.gasPrice || 0) / 1e9;
      const gasFee = (gasUsed * parseFloat(tx.gasPrice || 0)) / 1e18;

      return {
        ...tx,
        id: i,
        value,
        gasFee: gasFee.toFixed(6),
        gasPrice: gasPrice.toFixed(2),
        timestamp: new Date(parseInt(tx.timeStamp) * 1000).toISOString(),
        date: new Date(parseInt(tx.timeStamp) * 1000).toLocaleDateString('zh-CN'),
        time: new Date(parseInt(tx.timeStamp) * 1000).toLocaleTimeString('zh-CN'),
        isIncoming: tx.to?.toLowerCase() === addr,
        entityFrom: this.getEntity(tx.from),
        entityTo: this.getEntity(tx.to),
        status: tx.isError === '1' ? 'failed' : 'success',
      };
    });
  }

  getEntity(addr) {
    if (!addr) return null;
    const addrLower = addr.toLowerCase();
    return this.entities[addrLower] || { name: this.shortAddr(addrLower), type: 'unknown' };
  }

  shortAddr(addr) {
    return addr?.slice(0, 6) + '...' + addr?.slice(-4);
  }

  /**
   * 基础统计
   */
  calculateStats(txns, addr) {
    const incoming = txns.filter(tx => tx.isIncoming);
    const outgoing = txns.filter(tx => !tx.isIncoming);

    const totalIn = incoming.reduce((sum, tx) => sum + tx.value, 0);
    const totalOut = outgoing.reduce((sum, tx) => sum + tx.value, 0);
    const totalGas = txns.reduce((sum, tx) => sum + parseFloat(tx.gasFee || 0), 0);

    return {
      totalTransactions: txns.length,
      incomingCount: incoming.length,
      outgoingCount: outgoing.length,
      totalIn: totalIn.toFixed(4),
      totalOut: totalOut.toFixed(4),
      netFlow: (totalIn - totalOut).toFixed(4),
      totalGasFees: totalGas.toFixed(6),
      avgTransactionValue: (txns.length > 0 ? (totalIn + totalOut) / txns.length : 0).toFixed(4),
      successRate: ((txns.filter(tx => tx.status === 'success').length / txns.length) * 100).toFixed(1),
    };
  }

  /**
   * 三层追踪
   */
  async trackThreeLayers(address, depth, maxNodes) {
    const layers = {
      layer0: { address, name: 'Target', txs: [], related: [] },
      layer1: { address: [], name: 'Direct', txs: [], related: [] },
      layer2: { address: [], name: 'Second', txs: [], related: [] },
      layer3: { address: [], name: 'Third', txs: [], related: [] },
    };

    // 模拟三层数据
    const txns = await this.getTransactions(address, 50);

    // Layer 0: 自己的交易
    layers.layer0.txs = txns;
    layers.layer0.related = this.extractRelated(txns, address);

    // Layer 1: 直接交互
    layers.layer1.related = layers.layer0.related.slice(0, 5);
    layers.layer1.address = layers.layer1.related.map(r => r.address);

    // Layer 2: 第二层
    layers.layer2.related = [
      { address: '0xd8da6bf26964af9d7eed9e03e53415d37aa96044', name: 'Unknown', type: 'unknown', value: 10, depth: 2 },
      { address: '0x5a2a4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1', name: 'Unknown', type: 'unknown', value: 5, depth: 2 },
    ];
    layers.layer2.address = layers.layer2.related.map(r => r.address);

    // Layer 3: 第三层
    layers.layer3.related = [
      { address: '0x6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c', name: 'Unknown', type: 'unknown', value: 8, depth: 3 },
    ];
    layers.layer3.address = layers.layer3.related.map(r => r.address);

    return layers;
  }

  extractRelated(txns, addr) {
    const related = {};

    txns.forEach(tx => {
      if (tx.from?.toLowerCase() !== addr) {
        const from = tx.from.toLowerCase();
        if (!related[from]) {
          related[from] = { address: from, ...this.getEntity(from), inValue: 0, outValue: 0, count: 0 };
        }
        related[from].inValue += tx.value;
        related[from].count++;
      }
      if (tx.to?.toLowerCase() !== addr) {
        const to = tx.to.toLowerCase();
        if (!related[to]) {
          related[to] = { address: to, ...this.getEntity(to), inValue: 0, outValue: 0, count: 0 };
        }
        related[to].outValue += tx.value;
        related[to].count++;
      }
    });

    return Object.values(related).sort((a, b) => (b.inValue + b.outValue) - (a.inValue + a.outValue));
  }

  /**
   * 构建时间线
   */
  buildTimeline(txns) {
    return txns
      .sort((a, b) => parseInt(b.timeStamp) - parseInt(a.timeStamp))
      .map(tx => ({
        date: tx.date,
        time: tx.time,
        hash: tx.hash,
        from: this.shortAddr(tx.from),
        to: this.shortAddr(tx.to),
        value: tx.value.toFixed(4),
        direction: tx.isIncoming ? 'in' : 'out',
        fromEntity: tx.entityFrom?.name || 'Unknown',
        toEntity: tx.entityTo?.name || 'Unknown',
        gas: tx.gasFee,
        status: tx.status,
        confirmations: tx.confirmations,
      }));
  }

  /**
   * 模式分析
   */
  analyzePatterns(txns, addr) {
    const patterns = [];

    // 检测模式
    const incoming = txns.filter(tx => tx.isIncoming);
    const outgoing = txns.filter(tx => !tx.isIncoming);

    // 大额交易
    const largeTx = txns.filter(tx => tx.value > 10);
    if (largeTx.length > 2) {
      patterns.push({ type: 'whale', name: '🐋 大额交易者', confidence: 80 });
    }

    // 活跃交易
    if (txns.length > 20) {
      patterns.push({ type: 'active', name: '📊 活跃交易', confidence: 70 });
    }

    // DeFi 用户
    const defiTx = txns.filter(tx =>
      tx.entityTo?.type === 'dex' || tx.entityFrom?.type === 'dex' ||
      tx.entityTo?.type === 'lending' || tx.entityFrom?.type === 'lending'
    );
    if (defiTx.length > 0) {
      patterns.push({ type: 'defi', name: '🌊 DeFi 用户', confidence: 90 });
    }

    // 交易所用户
    const cexTx = txns.filter(tx =>
      tx.entityTo?.type === 'exchange' || tx.entityFrom?.type === 'exchange'
    );
    if (cexTx.length > 0) {
      patterns.push({ type: 'cex', name: '🏦 交易所用户', confidence: 85 });
    }

    // 跨链桥
    const bridgeTx = txns.filter(tx =>
      tx.entityTo?.type === 'bridge' || tx.entityFrom?.type === 'bridge'
    );
    if (bridgeTx.length > 0) {
      patterns.push({ type: 'bridge', name: '🌉 跨链用户', confidence: 75 });
    }

    return patterns;
  }

  /**
   * 构建网络图
   */
  buildNetworkGraph(layers) {
    const nodes = [];
    const edges = [];
    const added = new Set();

    // Layer 0
    nodes.push({
      id: layers.layer0.address,
      label: 'Target',
      layer: 0,
      type: 'main',
      size: 40,
      color: '#4f46e5'
    });
    added.add(layers.layer0.address);

    // Layer 1
    layers.layer1.related.slice(0, 8).forEach((rel, i) => {
      if (!added.has(rel.address)) {
        nodes.push({
          id: rel.address,
          label: rel.name,
          layer: 1,
          type: rel.type,
          size: 25,
          color: rel.inValue > 0 ? '#10b981' : '#f472b6'
        });
        added.add(rel.address);

        edges.push({
          from: rel.inValue > 0 ? rel.address : layers.layer0.address,
          to: rel.inValue > 0 ? layers.layer0.address : rel.address,
          value: (rel.inValue || rel.outValue || 0).toFixed(2),
          layer: '1',
          direction: rel.inValue > 0 ? 'in' : 'out'
        });
      }
    });

    // Layer 2
    layers.layer2.related.slice(0, 5).forEach(rel => {
      if (!added.has(rel.address)) {
        nodes.push({
          id: rel.address,
          label: rel.name,
          layer: 2,
          type: rel.type,
          size: 18,
          color: '#f59e0b'
        });
        added.add(rel.address);

        edges.push({
          from: rel.address,
          to: layers.layer1.related[0]?.address || layers.layer0.address,
          value: rel.value.toFixed(2),
          layer: '2',
          direction: 'in',
          style: 'dashed'
        });
      }
    });

    // Layer 3
    layers.layer3.related.slice(0, 3).forEach(rel => {
      if (!added.has(rel.address)) {
        nodes.push({
          id: rel.address,
          label: rel.name,
          layer: 3,
          type: rel.type,
          size: 12,
          color: '#94a3b8'
        });
        added.add(rel.address);
      }
    });

    return { nodes, edges, stats: { nodes: nodes.length, edges: edges.length, layers: 3 } };
  }

  /**
   * 构建可视化
   */
  buildVisualization(address, result) {
    return {
      // 简洁网络图
      network: result.networkGraph,

      // 层级统计
      layers: {
        layer0: result.layers.layer0.related.length,
        layer1: result.layers.layer1.related.length,
        layer2: result.layers.layer2.related.length,
        layer3: result.layers.layer3.related.length,
      },

      // 模式
      patterns: result.patterns,

      // 统计
      stats: result.stats,
    };
  }
}

export default AdvancedFlowVisualizer;
