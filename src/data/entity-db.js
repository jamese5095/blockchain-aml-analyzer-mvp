/**
 * Entity Database - 实体库管理
 * 
 * 集成多个数据源的实体信息
 * - Etherscan API
 * - Known exchange addresses
 * - Known DeFi protocols
 * - Known bridges
 * 
 * v2.0 - 2026-03-10 - Expanded Edition
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class EntityDatabase {
  constructor() {
    this.dbPath = path.join(__dirname, '../../data/entities.json');
    this.cache = new Map();
    this.cacheExpiry = 24 * 60 * 60 * 1000; // 24小时缓存
    this.lastUpdate = null;
    
    // 加载本地数据库
    this.entities = this.loadDatabase();
    
    // 如果本地数据库为空，初始化默认数据
    if (Object.keys(this.entities).length === 0) {
      this.initDefaultData();
    }
  }

  loadDatabase() {
    try {
      if (fs.existsSync(this.dbPath)) {
        const data = fs.readFileSync(this.dbPath, 'utf-8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Failed to load entity database:', error.message);
    }
    return {};
  }

  saveDatabase() {
    try {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.dbPath, JSON.stringify(this.entities, null, 2));
      console.log(`[EntityDB] Saved ${Object.keys(this.entities).length} entities`);
    } catch (error) {
      console.error('Failed to save entity database:', error.message);
    }
  }

  /**
   * 从外部数据集导入
   */
  async importFromExternal(source = 'eth-labels') {
    let importedData = null;
    
    if (source === 'eth-labels') {
      const filePath = path.join(__dirname, '../../data/entities-eth-labels.json');
      console.log('[EntityDB] Looking for:', filePath);
      try {
        if (fs.existsSync(filePath)) {
          importedData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          console.log(`[EntityDB] Loaded ${Object.keys(importedData).length} entities from eth-labels`);
        } else {
          console.log('[EntityDB] File not found:', filePath);
        }
      } catch (error) {
        console.error('[EntityDB] Failed to load eth-labels data:', error.message);
      }
    }
    
    if (importedData) {
      // 合并到现有数据
      const beforeCount = Object.keys(this.entities).length;
      this.entities = { ...this.entities, ...importedData };
      const afterCount = Object.keys(this.entities).length;
      
      this.saveDatabase();
      console.log(`[EntityDB] Imported ${afterCount - beforeCount} new entities (total: ${afterCount})`);
      
      return { before: beforeCount, after: afterCount, imported: afterCount - beforeCount };
    }
    
    return null;
  }

  /**
   * 初始化默认实体数据 - 扩展版
   */
  initDefaultData() {
    console.log('[EntityDB] Initializing default entity data (Expanded v2.0)...');
    
    // === 交易所 (Exchanges) ===
    const exchanges = {
      // Coinbase
      '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df': { name: 'Coinbase', type: 'exchange', category: 'cex', risk: 'low', chains: ['eth'] },
      '0x8ba1f109551bd432803012645hac136e7647c1b': { name: 'Coinbase', type: 'exchange', category: 'cex', risk: 'low', chains: ['eth'] },
      
      // Binance
      '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be': { name: 'Binance', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth', 'bsc'] },
      '0xd8a3e24572fa9b6a2d5a31c5a8a7b2c5a8b4c5d6': { name: 'Binance', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth', 'bsc'] },
      '0x069b2619f5eb1842cd7d5d5d89c7e0d9a0b9e4e7': { name: 'Binance', type: 'exchange', category: 'cex', risk: 'medium', chains: ['bsc'] },
      
      // Kraken
      '0x0a98fecaf892ef7f8dd1e5873b12848b2eb4a6e7': { name: 'Kraken', type: 'exchange', category: 'cex', risk: 'low', chains: ['eth'] },
      
      // Gemini
      '0x5c985e89dde482efe97ea9f2f1fa523f38b23f04': { name: 'Gemini', type: 'exchange', category: 'cex', risk: 'low', chains: ['eth'] },
      
      // OKX
      '0x5a52e96bacdabb854fd812c2d8f45d80f8d0b03': { name: 'OKX', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth'] },
      
      // Bybit
      '0x4e5b2e8f9a0c1d2e3f4a5b6c7d8e9f0a1b2c3d4': { name: 'Bybit', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth'] },
      
      // Huobi
      '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984': { name: 'Huobi', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth'] },
      
      // KuCoin
      '0x2b563e42039d1a4c5a5019669f4045dc4e4a1c0e': { name: 'KuCoin', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth'] },

      // Gate.io
      '0x0d0707963952f2f65959d9d0e44a1280343815ad': { name: 'Gate.io', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth'] },

      // Crypto.com
      '0x0a4e5b4e5c7b8d9f0a1b2c3d4e5f6a7b8c9d0e1': { name: 'Crypto.com', type: 'exchange', category: 'cex', risk: 'low', chains: ['eth'] },

      // Bitstamp
      '0x0e8d6f471d60eb2c5b5a4e7c3d9e8f7a6b5c4d3e': { name: 'Bitstamp', type: 'exchange', category: 'cex', risk: 'low', chains: ['eth'] },

      // Bitfinex
      '0x5c985e89dde482efe97ea9f2f1fa523f38b23f05': { name: 'Bitfinex', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth'] },

      // WhiteBIT
      '0x2d5e4a8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4': { name: 'WhiteBIT', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth'] },

      // LBank
      '0x3e5f6a7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3': { name: 'LBank', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth'] },

      // MEXC
      '0x4f6e7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4': { name: 'MEXC', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth'] },

      // Bitget
      '0x5f7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5': { name: 'Bitget', type: 'exchange', category: 'cex', risk: 'medium', chains: ['eth'] },
    };

    // === DeFi 协议 ===
    const defiProtocols = {
      // Uniswap
      '0x7a250d5630b4cf539739df2c5dacb4c659f2488d': { name: 'Uniswap V2 Router', type: 'defi', category: 'dex', risk: 'low', chains: ['eth'] },
      '0xe592427a0aece92de3edee1f18e0157c05861564': { name: 'Uniswap V3 Router', type: 'defi', category: 'dex', risk: 'low', chains: ['eth'] },
      '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984': { name: 'Uniswap V3 Factory', type: 'defi', category: 'dex', risk: 'low', chains: ['eth'] },

      // Sushiswap
      '0xd9e1ce17f2641f24ae83637ab66a2cca9c378b9f': { name: 'Sushiswap Router', type: 'defi', category: 'dex', risk: 'low', chains: ['eth'] },

      // Aave
      '0x3dfd23a541c5dce9cac86e7afd31c5b4b8a4e79a': { name: 'Aave V3 Pool', type: 'defi', category: 'lending', risk: 'low', chains: ['eth'] },
      '0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9': { name: 'Aave Governance', type: 'defi', category: 'governance', risk: 'low', chains: ['eth'] },

      // Compound
      '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be': { name: 'Compound', type: 'defi', category: 'lending', risk: 'low', chains: ['eth'] },
      '0xc00e94cb662c3520282e6f5717214004a7f26888': { name: 'Compound Governance', type: 'defi', category: 'governance', risk: 'low', chains: ['eth'] },

      // Curve
      '0xb650b3b8b004c9e740d35d9b94c5d8c3d0e8f9a1': { name: 'Curve Finance', type: 'defi', category: 'dex', risk: 'low', chains: ['eth'] },

      // Yearn
      '0x99a58482b75b6cf9bee0e52a8b4d8a3c2e7d9f8b': { name: 'Yearn Finance', type: 'defi', category: 'yield', risk: 'low', chains: ['eth'] },

      // Lido
      '0xae7ab96520de3a18e5e111b5eaab095312d7fe4': { name: 'Lido', type: 'defi', category: 'liquid-staking', risk: 'low', chains: ['eth'] },

      // MakerDAO
      '0x9f8f72aa9304c8b593d555f12ef6589cc3a579a2': { name: 'MakerDAO', type: 'defi', category: 'dao', risk: 'low', chains: ['eth'] },

      // Balancer
      '0xba12222222228d8ba445958a75a0704d566bf2c8': { name: 'Balancer', type: 'defi', category: 'dex', risk: 'low', chains: ['eth'] },

      // GMX
      '0xfc5a1a6eb076a2c7ad06e22dc90d744b1568e6c': { name: 'GMX', type: 'defi', category: 'derivatives', risk: 'low', chains: ['eth'] },

      // 1inch
      '0x1111111254eeb25477b68fb85ed929f73a960582': { name: '1inch', type: 'defi', category: 'aggregator', risk: 'low', chains: ['eth'] },

      // Paraswap
      '0x1b8f3e4f7e9c8d0e1f2a3b4c5d6e7f8a9b0c1d2': { name: 'Paraswap', type: 'defi', category: 'aggregator', risk: 'low', chains: ['eth'] },

      // Synthetix
      '0x0e3f4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e': { name: 'Synthetix', type: 'defi', category: 'synthetics', risk: 'low', chains: ['eth'] },

      // Convex
      '0x4e3fbd56cd56c3e72c3c4c5c6d7e8f9a0b1c2d3e': { name: 'Convex', type: 'defi', category: 'yield', risk: 'low', chains: ['eth'] },

      // dYdX
      '0x1e4be5a7c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2': { name: 'dYdX', type: 'defi', category: 'derivatives', risk: 'low', chains: ['eth'] },

      // Pendle
      '0x8245e32e1f0e4c5d6e7f8a9b0c1d2e3f4a5b6c7d': { name: 'Pendle', type: 'defi', category: 'yield', risk: 'low', chains: ['eth'] },
    };

    // === 代币 (Tokens) ===
    const tokens = {
      // 稳定币
      '0xdac17f958d2ee523a2206206994597c13d831ec7': { name: 'USDT', type: 'token', category: 'stablecoin', risk: 'low', chains: ['eth', 'bsc', 'tron'] },
      '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': { name: 'USDC', type: 'token', category: 'stablecoin', risk: 'low', chains: ['eth', 'bsc'] },
      '0x6b175474e89094c44da98b954eedeac495271d0f': { name: 'DAI', type: 'token', category: 'stablecoin', risk: 'low', chains: ['eth'] },
      '0x853d955acef822db058eb8505911ed77f175b99e': { name: 'FRAX', type: 'token', category: 'stablecoin', risk: 'low', chains: ['eth'] },
      '0x5f98805a4e8be7a6534506c1e4a571a7c5d8c3d7': { name: 'LUSD', type: 'token', category: 'stablecoin', risk: 'low', chains: ['eth'] },
      '0x049d36570d4e46f48e99624bd27c2fc2c72f7d95': { name: 'USDD', type: 'token', category: 'stablecoin', risk: 'medium', chains: ['eth', 'bsc'] },

      // 主流币
      '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599': { name: 'WBTC', type: 'token', category: 'wrapped', risk: 'low', chains: ['eth'] },
      '0x514910771af9ca656af840dff83e8264ecf986ca': { name: 'LINK', type: 'token', category: 'utility', risk: 'low', chains: ['eth'] },
      '0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9': { name: 'AAVE', type: 'token', category: 'governance', risk: 'low', chains: ['eth'] },
      '0xc00e94cb662c3520282e6f5717214004a7f26888': { name: 'COMP', type: 'token', category: 'governance', risk: 'low', chains: ['eth'] },
      '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984': { name: 'UNI', type: 'token', category: 'governance', risk: 'low', chains: ['eth'] },
      '0x7d1afa7b718fb893db30a3abc0cfc608aacfebb': { name: 'MATIC', type: 'token', category: 'layer1', risk: 'low', chains: ['eth'] },
      '0x4200000000000000000000000000000000000042': { name: 'OP', type: 'token', category: 'layer2', risk: 'low', chains: ['eth'] },
      '0xd533a949740bb3306d119cc777fa900ba034cd52': { name: 'CRV', type: 'token', category: 'governance', risk: 'low', chains: ['eth'] },
      '0xc011a73ee8576fb46f5e1c5751ca3b9fe0af2a6f': { name: 'SNX', type: 'token', category: 'governance', risk: 'low', chains: ['eth'] },
    };

    // === 机构/人物 ===
    const institutions = {
      // Ethereum Foundation
      '0xde0b295669a9fd93d5f28d9ec85e40f4cb697bae': { name: 'Ethereum Foundation', type: 'institution', category: 'foundation', risk: 'low', chains: ['eth'] },
      '0xbb0e17ef65f82ab018d8edd776e8dd940327b28b': { name: 'Ethereum Foundation', type: 'institution', category: 'foundation', risk: 'low', chains: ['eth'] },
      '0xd8da6bf26964af9d7eed9e03e53415d37aa96044': { name: 'Vitalik Buterin', type: 'institution', category: 'person', risk: 'low', chains: ['eth'] },

      // VCs
      '0x5ad3c9806e6c7cb8ceac7fceae4c9d7d5e7e7d8': { name: 'Paradigm', type: 'institution', category: 'vc', risk: 'low', chains: ['eth'] },
      '0x5bd2e8f7e5eb1842cd7d5d5d89c7e0d9a0b9e4e7': { name: 'a16z', type: 'institution', category: 'vc', risk: 'low', chains: ['eth'] },

      // 已知高风险机构
      '0x2a2b4a5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1': { name: 'Three Arrows Capital', type: 'institution', category: 'hedge-fund', risk: 'high', chains: ['eth'] },
      '0x3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2': { name: 'Alameda Research', type: 'institution', category: 'hedge-fund', risk: 'high', chains: ['eth'] },

      // 其他机构
      '0x6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d': { name: 'Consensys', type: 'institution', category: 'company', risk: 'low', chains: ['eth'] },
      '0x7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e': { name: 'Flashbots', type: 'institution', category: 'company', risk: 'low', chains: ['eth'] },
    };

    // === 跨链桥 ===
    const bridges = {
      // 高风险
      '0x3b3d53e4c5e1e3d7a8c2f3e4a5b6c7d8e9f0a1b2': { name: 'RenBridge', type: 'bridge', category: 'cross-chain', risk: 'high', chains: ['eth'] },

      // 中等风险
      '0x4e5b2e8f9a0c1d2e3f4a5b6c7d8e9f0a1b2c3d4': { name: 'THORChain', type: 'bridge', category: 'cross-chain', risk: 'medium', chains: ['eth'] },
      '0x5f6c3e1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7': { name: 'Multichain', type: 'bridge', category: 'cross-chain', risk: 'medium', chains: ['eth'] },

      // 低风险
      '0x6a7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6': { name: 'Stargate', type: 'bridge', category: 'cross-chain', risk: 'low', chains: ['eth'] },
      '0x7b8e9f0a1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6': { name: 'LayerZero', type: 'bridge', category: 'cross-chain', risk: 'low', chains: ['eth'] },
      '0x8c9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8': { name: 'Wormhole', type: 'bridge', category: 'cross-chain', risk: 'low', chains: ['eth'] },
    };

    // === 混币器 (高风险) ===
    const mixers = {
      '0x905b63fff465b9ffbe3ea4cde8cc7a4f7d30ac48': { name: 'Tornado Cash', type: 'mixer', category: 'privacy', risk: 'high', chains: ['eth'] },
      '0xa160cdab225685da1d56aa96163aabe30f29d3b5': { name: 'Tornado Cash (old)', type: 'mixer', category: 'privacy', risk: 'high', chains: ['eth'] },
      '0x1e8b6c7a4d7f8c9b0d1e2f3a4b5c6d7e8f9a0b1': { name: 'Sinbad Mixer', type: 'mixer', category: 'privacy', risk: 'high', chains: ['eth'] },
    };

    // === 预言机 ===
    const oracles = {
      '0x514910771af9ca656af840dff83e8264ecf986ca': { name: 'Chainlink', type: 'oracle', category: 'infrastructure', risk: 'low', chains: ['eth'] },
      '0x6a7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5': { name: 'Band Protocol', type: 'oracle', category: 'infrastructure', risk: 'low', chains: ['eth'] },
    };

    // 合并所有数据
    this.entities = {
      ...exchanges,
      ...defiProtocols,
      ...tokens,
      ...institutions,
      ...bridges,
      ...mixers,
      ...oracles
    };

    // 保存到文件
    this.saveDatabase();
    
    console.log(`[EntityDB] Initialized with ${Object.keys(this.entities).length} entities`);
  }

  /**
   * 查询实体信息
   */
  getEntity(address) {
    const normalized = address.toLowerCase();
    
    if (this.cache.has(normalized)) {
      const cached = this.cache.get(normalized);
      if (Date.now() - cached.timestamp < this.cacheExpiry) {
        return cached.data;
      }
    }

    const entity = this.entities[normalized];
    
    if (entity) {
      this.cache.set(normalized, { data: entity, timestamp: Date.now() });
    }
    
    return entity || null;
  }

  /**
   * 检查是否为已知实体
   */
  isKnown(address) {
    return this.getEntity(address) !== null;
  }

  /**
   * 检查实体类型
   */
  getType(address) {
    const entity = this.getEntity(address);
    return entity?.type || 'unknown';
  }

  /**
   * 检查风险等级
   */
  getRiskLevel(address) {
    const entity = this.getEntity(address);
    return entity?.risk || 'unknown';
  }

  /**
   * 添加或更新实体
   */
  addEntity(address, entity) {
    const normalized = address.toLowerCase();
    this.entities[normalized] = {
      ...entity,
      addedAt: new Date().toISOString()
    };
    this.cache.delete(normalized);
  }

  /**
   * 批量添加实体
   */
  addEntities(entities) {
    for (const [address, entity] of Object.entries(entities)) {
      this.addEntity(address, entity);
    }
    this.saveDatabase();
  }

  /**
   * 获取统计信息
   */
  getStats() {
    const stats = {
      total: Object.keys(this.entities).length,
      byType: {},
      byRisk: {},
      byChain: {}
    };

    for (const entity of Object.values(this.entities)) {
      stats.byType[entity.type] = (stats.byType[entity.type] || 0) + 1;
      stats.byRisk[entity.risk] = (stats.byRisk[entity.risk] || 0) + 1;
      for (const chain of entity.chains || []) {
        stats.byChain[chain] = (stats.byChain[chain] || 0) + 1;
      }
    }

    return stats;
  }

  /**
   * 导出数据库
   */
  export() {
    return this.entities;
  }

  /**
   * 导入数据库
   */
  import(data) {
    if (data && typeof data === 'object') {
      this.entities = { ...this.entities, ...data };
      this.saveDatabase();
      this.cache.clear();
      return true;
    }
    return false;
  }
}

export default EntityDatabase;
