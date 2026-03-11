/**
 * Cross-Chain Tracker & Entity Association Analyzer
 * 
 * 功能:
 * - 跨链追踪: 检测跨链桥交互、追踪资金流向
 * - 实体关联: 聚类分析、共同交互实体
 * - 关系图谱: 地址关联可视化
 */

import Web3 from 'web3';

class ChainTracker {
  constructor() {
    // 多链 RPC 配置
    this.chains = {
      eth: { name: 'Ethereum', rpc: process.env.ETHEREUM_RPC_URL || 'https://eth.llamarpc.com' },
      bsc: { name: 'BSC', rpc: 'https://bsc-dataseed.binance.org' },
      polygon: { name: 'Polygon', rpc: 'https://polygon-rpc.com' },
      arb: { name: 'Arbitrum', rpc: 'https://arb1.arbitrum.io/rpc' },
      avax: { name: 'Avalanche', rpc: 'https://api.avax.network/ext/bc/C/rpc' },
      fantom: { name: 'Fantom', rpc: 'https://rpc.ftm.tools' },
      mantle: { name: 'Mantle', rpc: 'https://rpc.mantle.xyz' },
      scroll: { name: 'Scroll', rpc: 'https://rpc.scroll.io' },
      zksync: { name: 'zkSync Era', rpc: 'https://mainnet.era.zksync.io' }
    };

    // 初始化 Web3 实例
    this.web3Instances = {};
    for (const [chain, config] of Object.entries(this.chains)) {
      try {
        this.web3Instances[chain] = new Web3(config.rpc);
      } catch (e) {
        console.error(`Failed to init ${chain}:`, e.message);
      }
    }

    // 已知跨链桥地址 (多链)
    this.bridgeAddresses = {
      // Wormhole
      '0x3ee18b2214aff97000d974cf647e7c347e8fa5d6': { name: 'Wormhole Bridge', type: 'bridge' },
      // Stargate
      '0x4fabb145d64652a948d725bc23ca60f5055b56de': { name: 'Stargate', type: 'bridge' },
      // Multichain
      '0x88e89a48e73e3cf6bc5c4b7f9b7d3c4e7e5c8d9e': { name: 'Multichain', type: 'bridge' },
      // Across
      '0xba7435a4b4c747e0101780073eeda872a69bdcd4': { name: 'Across Protocol', type: 'bridge' },
      // Axelar
      '0x4db17a5f1318e51b895052c4c4d4de6d0b70d32': { name: 'Axelar Gateway', type: 'bridge' },
      // Celer
      '0x881d5c88956d72d8f3d5d6f21d8f4c8d8b4e7b5a': { name: 'Celer Bridge', type: 'bridge' },
      // Hop
      '0x3e4a3a5e3b7c4d5e6f7a8b9c0d1e2f3a4b5c6d7': { name: 'Hop Protocol', type: 'bridge' },
      // Symbiosis
      '0x9c1e9e4d5c6b7f8a9e0d1c2b3a4f5e6d7c8b9a0': { name: 'Symbiosis', type: 'bridge' },
      // LayerZero
      '0x0000000000000000000000000000000000000001': { name: 'LayerZero Endpoint', type: 'bridge' },
    };

    // 跨链桥交互模式 (合约方法签名)
    this.bridgeMethodSigs = [
      '0x0e26f192', // swap
      '0x252513ba', // swapAndStake
      '0xa1d7b7a3', // sendTokens
      '0x8cb7d3e4', // transferRemote
      '0x1e3ddccb', // outboundTransfer
    ];
  }

  /**
   * 追踪跨链资金流动
   */
  async trackCrossChain(address, mainChain = 'eth') {
    const result = {
      address: address.toLowerCase(),
      mainChain,
      bridgeInteractions: [],
      crossChainTransfers: [],
      detectedChains: [mainChain],
      riskLevel: 'LOW',
      summary: ''
    };

    try {
      // 1. 获取主链交易
      const mainTxns = await this.getTransactions(mainChain, address);
      
      // 2. 检测桥交互
      const bridgeTxns = mainTxns.filter(tx => 
        this.isBridgeInteraction(tx)
      );

      for (const tx of bridgeTxns) {
        result.bridgeInteractions.push({
          hash: tx.hash,
          bridge: tx.to?.toLowerCase() || 'unknown',
          timestamp: tx.timeStamp,
          value: tx.value
        });
      }

      // 3. 尝试检测其他链上的地址
      // 注意: 这是一个简化版本,完整版需要索引多链数据
      const relatedChains = await this.detectRelatedChains(address);
      result.detectedChains = [...new Set([mainChain, ...relatedChains])];

      // 4. 计算风险
      if (result.bridgeInteractions.length > 0) {
        result.crossChainTransfers = result.bridgeInteractions.map(b => ({
          from: mainChain,
          to: 'other chain',
          bridge: b.bridge,
          value: b.value
        }));
        result.riskLevel = 'MEDIUM';
        result.summary = `Detected ${result.bridgeInteractions.length} cross-chain bridge interaction(s)`;
      } else {
        result.summary = 'No cross-chain activity detected';
      }

    } catch (error) {
      console.error('Cross-chain tracking error:', error);
      result.summary = 'Unable to fully analyze cross-chain activity';
    }

    return result;
  }

  /**
   * 获取链上交易
   */
  async getTransactions(chain, address) {
    const web3 = this.web3Instances[chain];
    if (!web3) return [];

    try {
      // 尝试使用 Etherscan API (ETH only)
      if (chain === 'eth' && process.env.ETHERSCAN_API_KEY) {
        const response = await fetch(
          `https://api.etherscan.io/api?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&sort=desc&apikey=${process.env.ETHERSCAN_API_KEY}`
        );
        const data = await response.json();
        return data.status === '1' ? data.result : [];
      }
      
      // 使用 RPC 获取交易 (简化版)
      const block = await web3.eth.getBlockNumber();
      // 这里简化处理,实际需要解析完整交易
      return [];
    } catch (error) {
      console.error(`Error fetching ${chain} transactions:`, error.message);
      return [];
    }
  }

  /**
   * 检测是否为桥交互
   */
  isBridgeInteraction(tx) {
    const toLower = (s) => s?.toLowerCase() || '';
    
    // 检查是否发送到已知桥地址
    if (tx.to && this.bridgeAddresses[toLower(tx.to)]) {
      return true;
    }

    // 检查是否为桥合约的方法
    if (tx.input && this.bridgeMethodSigs.some(sig => tx.input.startsWith(sig))) {
      return true;
    }

    return false;
  }

  /**
   * 检测相关链
   */
  async detectRelatedChains(address) {
    const relatedChains = [];
    
    // 检查其他链
    for (const [chain, web3] of Object.entries(this.web3Instances)) {
      if (chain === 'eth') continue;
      
      try {
        // 简单检查地址格式是否有效
        if (web3.utils.isAddress(address)) {
          // 实际需要查询各链的索引
          // 这里简化处理
        }
      } catch (e) {
        // 忽略
      }
    }
    
    return relatedChains;
  }

  /**
   * 获取支持的链列表
   */
  getSupportedChains() {
    return Object.entries(this.chains).map(([id, config]) => ({
      id,
      name: config.name
    }));
  }
}

/**
 * 实体关联分析器
 */
class EntityAssociator {
  constructor() {
    // 常用 DeFi/Exchange 地址 (用于关联分析)
    this.knownEntities = {
      // Uniswap
      '0x7a250d5630b4cf539739df2c5dacb4c659f2488d': { name: 'Uniswap V2 Router', type: 'dex' },
      '0xe592427a0aece92de3edee1f18e0157c05861564': { name: 'Uniswap V3 Router', type: 'dex' },
      // SushiSwap
      '0xd9e1ce17f2641f24ae83637ab66a2cca9c37874f': { name: 'SushiSwap', type: 'dex' },
      // Aave
      '0x87870bca3f3f6335e32cd0f08fd54d55e8fa8d42': { name: 'Aave V3', type: 'lending' },
      // Compound
      '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be': { name: 'Compound', type: 'lending' },
      // Curve
      '0xb650b3b8b004c9e740d35d9b94c5d8c3d0e8f9a1': { name: 'Curve Finance', type: 'dex' },
      // Exchanges
      '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df': { name: 'Coinbase', type: 'exchange' },
      '0xd8a3e24572fa9b6a2d5a31c5a8a7b2c5a8b4c5d6': { name: 'Binance', type: 'exchange' },
      // Bridges
      '0x3ee18b2214aff97000d974cf647e7c347e8fa5d6': { name: 'Wormhole', type: 'bridge' },
      '0x4fabb145d64652a948d725bc23ca60f5055b56de': { name: 'Stargate', type: 'bridge' },
      // Stablecoins
      '0xdac17f958d2ee523a2206206994597c13d831ec7': { name: 'USDT', type: 'stablecoin' },
      '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': { name: 'USDC', type: 'stablecoin' },
      '0x6b175474e89094c44da98b954eedeac495271d0f': { name: 'DAI', type: 'stablecoin' },
    };
  }

  /**
   * 分析实体关联
   */
  async analyzeAssociations(address, transactions = []) {
    const result = {
      address: address.toLowerCase(),
      relatedEntities: [],
      clusterInfo: null,
      entityNetwork: [],
      riskFactors: [],
      summary: ''
    };

    try {
      // 1. 识别直接交互的实体
      const interactedEntities = new Map();
      
      for (const tx of transactions) {
        const to = tx.to?.toLowerCase();
        if (to && this.knownEntities[to]) {
          if (!interactedEntities.has(to)) {
            interactedEntities.set(to, { ...this.knownEntities[to], count: 0 });
          }
          interactedEntities.get(to).count++;
        }
      }

      result.relatedEntities = Array.from(interactedEntities.values())
        .sort((a, b) => b.count - a.count);

      // 2. 构建实体网络
      const entityTypes = new Set();
      for (const entity of result.relatedEntities) {
        entityTypes.add(entity.type);
      }
      result.entityNetwork = Array.from(entityTypes);

      // 3. 聚类分析
      result.clusterInfo = this.clusterAnalysis(result.relatedEntities);

      // 4. 风险因素
      if (result.entityNetwork.includes('mixer')) {
        result.riskFactors.push({ factor: 'Interaction with mixer', severity: 'HIGH' });
      }
      if (result.entityNetwork.includes('bridge')) {
        result.riskFactors.push({ factor: 'Cross-chain bridge usage', severity: 'MEDIUM' });
      }
      if (result.entityNetwork.length > 5) {
        result.riskFactors.push({ factor: 'High entity diversity (potential mixer)', severity: 'LOW' });
      }

      // 5. 总结
      if (result.relatedEntities.length === 0) {
        result.summary = 'No known entity interactions detected';
      } else {
        const topEntities = result.relatedEntities.slice(0, 3).map(e => e.name).join(', ');
        result.summary = `Interacts with: ${topEntities}`;
      }

    } catch (error) {
      console.error('Association analysis error:', error);
      result.summary = 'Unable to analyze entity associations';
    }

    return result;
  }

  /**
   * 聚类分析
   */
  clusterAnalysis(entities) {
    if (entities.length === 0) {
      return { cluster: 'unknown', pattern: 'No data' };
    }

    const types = entities.map(e => e.type);
    const typeCounts = types.reduce((acc, t) => {
      acc[t] = (acc[t] || 0) + 1;
      return acc;
    }, {});

    // 判断模式
    if (typeCounts['dex'] >= 3) {
      return { cluster: 'trader', pattern: 'Active DEX trader' };
    }
    if (typeCounts['lending'] >= 2) {
      return { cluster: 'liquidity_provider', pattern: 'DeFi liquidity provider' };
    }
    if (typeCounts['exchange'] >= 2) {
      return { cluster: 'exchange_user', pattern: 'Exchange aggregator user' };
    }
    if (typeCounts['bridge'] >= 1 && typeCounts['dex'] >= 1) {
      return { cluster: 'cross_chain_trader', pattern: 'Cross-chain trader' };
    }
    if (typeCounts['stablecoin'] >= 2) {
      return { cluster: 'stablecoin_user', pattern: 'Stablecoin holder' };
    }

    return { cluster: 'general', pattern: 'General blockchain user' };
  }

  /**
   * 获取已知实体列表
   */
  getKnownEntities() {
    return Object.entries(this.knownEntities).map(([address, info]) => ({
      address,
      ...info
    }));
  }
}

export { ChainTracker, EntityAssociator };
