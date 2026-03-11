/**
 * Fund Flow Tracer
 * 基础版资金流向追踪
 */

import Web3 from 'web3';

class FundFlowTracer {
  constructor() {
    // ETH RPC
    this.web3 = new Web3(process.env.ETHEREUM_RPC_URL || 'https://eth.llamarpc.com');
    this.etherscanKey = process.env.ETHERSCAN_API_KEY || 'Y9R3ZUPQA88C8CRX3UZUS89A8MCXY4Z751';
    
    // 已知实体 (用于标记)
    this.labels = {
      '0xdac17f958d2ee523a2206206994597c13d831ec7': 'USDT',
      '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': 'USDC',
      '0x6b175474e89094c44da98b954eedeac495271d0f': 'DAI',
      '0x7a250d5630b4cf539739df2c5dacb4c659f2488d': 'Uniswap V2',
      '0xe592427a0aece92de3edee1f18e0157c05861564': 'Uniswap V3',
      '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df': 'Coinbase',
      '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be': 'Binance',
      '0x3ee18b2214aff97000d974cf647e7c347e8fa5d6': 'Wormhole Bridge',
      '0x000000000000000000000000000000000000dead': 'BURN',
    };
  }

  /**
   * 追踪资金流向
   */
  async traceFlow(address, options = {}) {
    const { depth = 2, maxNodes = 30 } = options;
    
    const result = {
      address: address.toLowerCase(),
      summary: {},
      inFlow: [],
      outFlow: [],
      flowGraph: [],
      visualization: null,  // 新增：可视化数据
      riskAssessment: {}
    };

    try {
      // 1. 获取交易列表
      const txnsOrError = await this.getTransactions(address, 100);
      
      // 检查 API 错误
      if (txnsOrError.error) {
        result.error = txnsOrError.error;
        result.message = txnsOrError.message;
        return result;
      }
      
      const txns = txnsOrError;
      
      // 2. 分离转入/转出
      const incoming = txns.filter(tx => tx.to?.toLowerCase() === address.toLowerCase());
      const outgoing = txns.filter(tx => tx.from?.toLowerCase() === address.toLowerCase());

      // 3. 统计
      result.summary = {
        totalIn: incoming.length,
        totalOut: outgoing.length,
        totalInValue: incoming.reduce((sum, tx) => sum + parseFloat(tx.value || 0), 0),
        totalOutValue: outgoing.reduce((sum, tx) => sum + parseFloat(tx.value || 0), 0),
      };

      // 4. 主要转入/转出地址
      result.inFlow = this.aggregateAddresses(incoming.map(tx => tx.from));
      result.outFlow = this.aggregateAddresses(outgoing.map(tx => tx.to));

      // 5. 构建流向图
      result.flowGraph = this.buildFlowGraph(address, incoming, outgoing, depth, maxNodes);

      // 6. 构建可视化数据
      result.visualization = this.buildVisualization(address, incoming, outgoing, depth);

      // 7. 风险评估
      result.riskAssessment = this.assessRisk(result);

    } catch (error) {
      console.error('Fund flow error:', error);
      result.error = error.message;
    }

    return result;
  }

  /**
   * 构建可视化数据 (节点 + 边)
   */
  buildVisualization(address, incoming, outgoing, depth) {
    const nodes = [];
    const edges = [];
    const addedNodes = new Set();
    
    const mainAddr = address.toLowerCase();
    
    // 中心节点 (目标地址)
    nodes.push({
      id: mainAddr,
      label: this.labels[mainAddr] || 'Target',
      type: 'main',
      x: 0,
      y: 0
    });
    addedNodes.add(mainAddr);

    // Layer 1: 直接资金来源 (左侧)
    const inGroup = {};
    incoming.forEach(tx => {
      const from = tx.from?.toLowerCase();
      if (from && from !== mainAddr) {
        inGroup[from] = (inGroup[from] || 0) + parseFloat(tx.value || 0);
      }
    });
    
    const inAddrs = Object.entries(inGroup)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    
    inAddrs.forEach(([addr, value], i) => {
      if (!addedNodes.has(addr)) {
        nodes.push({
          id: addr,
          label: this.labels[addr] || this.shortAddr(addr),
          type: 'source',
          x: -200,
          y: (i - inAddrs.length/2) * 50
        });
        addedNodes.add(addr);
        
        edges.push({
          from: addr,
          to: mainAddr,
          value: value,
          direction: 'in'
        });
      }
    });

    // Layer 1: 直接资金去向 (右侧)
    const outGroup = {};
    outgoing.forEach(tx => {
      const to = tx.to?.toLowerCase();
      if (to && to !== mainAddr) {
        outGroup[to] = (outGroup[to] || 0) + parseFloat(tx.value || 0);
      }
    });
    
    const outAddrs = Object.entries(outGroup)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    
    outAddrs.forEach(([addr, value], i) => {
      if (!addedNodes.has(addr)) {
        nodes.push({
          id: addr,
          label: this.labels[addr] || this.shortAddr(addr),
          type: 'target',
          x: 200,
          y: (i - outAddrs.length/2) * 50
        });
        addedNodes.add(addr);
        
        edges.push({
          from: mainAddr,
          to: addr,
          value: value,
          direction: 'out'
        });
      }
    });

    return { nodes, edges };
  }

  /**
   * 短地址
   */
  shortAddr(addr) {
    return addr.slice(0, 6) + '...' + addr.slice(-4);
  }

  /**
   * 获取交易列表 - Etherscan V2
   */
  async getTransactions(address, limit = 100) {
    try {
      // Etherscan V2 API 格式
      const url = `https://api.etherscan.io/v2/api?chainid=1&module=account&action=txlist&address=${address}&sort=desc&limit=${limit}&apikey=${this.etherscanKey}`;
      console.log('[Flow] Fetching from:', url.replace(this.etherscanKey, '***'));
      
      const response = await fetch(url);
      const data = await response.json();
      console.log('[Flow] Response status:', data.status, data.message);
      
      // 检查是否返回错误 (免费 API 可能有频率限制)
      if (data.status === '0' && (data.message.includes('NOTOK') || data.message.includes('rate limit'))) {
        console.log('Etherscan API rate limited - returning empty data');
        return { error: 'API_RATE_LIMIT', message: 'Etherscan API rate limit reached. Please add your own API key.' };
      }
      
      if (data.status === '1') {
        return data.result;
      }
      return { error: 'NO_DATA', message: 'No transaction data found' };
    } catch (error) {
      console.error('Get transactions error:', error);
      return { error: 'API_ERROR', message: error.message };
    }
  }

  /**
   * 聚合地址统计
   */
  aggregateAddresses(addresses) {
    const counts = {};
    addresses.forEach(addr => {
      if (addr && addr !== '0x0000000000000000000000000000000000000000') {
        counts[addr.toLowerCase()] = (counts[addr.toLowerCase()] || 0) + 1;
      }
    });

    return Object.entries(counts)
      .map(([addr, count]) => ({
        address: addr,
        label: this.labels[addr] || null,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  /**
   * 构建流向图
   */
  buildFlowGraph(mainAddress, incoming, outgoing, depth, maxNodes) {
    const graph = [];
    const visited = new Set();
    
    // Layer 0: 主地址
    graph.push({
      layer: 0,
      address: mainAddress.toLowerCase(),
      label: this.labels[mainAddress.toLowerCase()] || null,
      type: 'main',
      in: incoming.length,
      out: outgoing.length
    });

    if (depth < 1) return graph;

    // Layer 1: 直接交互
    const layer1Addresses = new Set();
    
    incoming.slice(0, 20).forEach(tx => {
      if (tx.from && !visited.has(tx.from.toLowerCase())) {
        layer1Addresses.add(tx.from.toLowerCase());
      }
    });
    
    outgoing.slice(0, 20).forEach(tx => {
      if (tx.to && !visited.has(tx.to.toLowerCase())) {
        layer1Addresses.add(tx.to.toLowerCase());
      }
    });

    let nodeCount = 0;
    for (const addr of layer1Addresses) {
      if (nodeCount >= maxNodes) break;
      
      graph.push({
        layer: 1,
        address: addr,
        label: this.labels[addr] || null,
        type: 'related',
        in: incoming.filter(tx => tx.from?.toLowerCase() === addr).length,
        out: outgoing.filter(tx => tx.to?.toLowerCase() === addr).length
      });
      nodeCount++;
    }

    return graph;
  }

  /**
   * 风险评估
   */
  assessRisk(flowData) {
    const riskFactors = [];
    let score = 0;

    // 检查是否与混币器交互
    const mixerAddrs = ['0x6d018323f1ea86a50d5dd6041d8a7c9c9d9b9c9a'];
    const hasMixerIn = flowData.inFlow.some(f => mixerAddrs.includes(f.address));
    const hasMixerOut = flowData.outFlow.some(f => mixerAddrs.includes(f.address));
    
    if (hasMixerIn || hasMixerOut) {
      riskFactors.push({ factor: 'Mixer interaction', severity: 'HIGH' });
      score += 40;
    }

    // 检查交易所交互比例
    const exchangeCount = flowData.inFlow.filter(f => f.label).length;
    if (flowData.inFlow.length > 10 && exchangeCount === 0) {
      riskFactors.push({ factor: 'No exchange interaction (potential exchange)', severity: 'MEDIUM' });
      score += 15;
    }

    // 检查转出到自己地址 (potential layering)
    const selfTx = flowData.outFlow.filter(f => f.address === flowData.address);
    if (selfTx.length > 5) {
      riskFactors.push({ factor: 'Self-transferring (potential layering)', severity: 'MEDIUM' });
      score += 20;
    }

    // 大量小额转入
    const smallIn = flowData.inFlow.filter(f => f.count > 20);
    if (smallIn.length > 3) {
      riskFactors.push({ factor: 'Many small inputs (potential dusting)', severity: 'LOW' });
      score += 10;
    }

    return {
      score,
      level: score >= 40 ? 'HIGH' : score >= 20 ? 'MEDIUM' : 'LOW',
      factors: riskFactors
    };
  }

  /**
   * 简化版: 获取直接资金流向
   */
  async getSimpleFlow(address) {
    const txns = await this.getTransactions(address, 50);
    
    const incoming = txns.filter(tx => tx.to?.toLowerCase() === address.toLowerCase());
    const outgoing = txns.filter(tx => tx.from?.toLowerCase() === address.toLowerCase());

    return {
      in: this.aggregateAddresses(incoming.map(tx => tx.from)).slice(0, 5),
      out: this.aggregateAddresses(outgoing.map(tx => tx.to)).slice(0, 5),
      inCount: incoming.length,
      outCount: outgoing.length
    };
  }
}

export default FundFlowTracer;
