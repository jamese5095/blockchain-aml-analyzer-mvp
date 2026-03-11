/**
 * Multi-Chain AML Analyzer
 * 
 * 支持多链的 AML 风险分析
 * 
 * v1.0 - 2026-03-10
 */

import { ChainManager, detectChain, CHAIN_CONFIG } from './chain-manager.js';
import EntityDatabase from '../data/entity-db.js';

class MultiChainAML {
  constructor() {
    this.chainManager = new ChainManager();
    this.entityDb = new EntityDatabase();
  }

  /**
   * 分析任意链上的地址
   */
  async analyze(address, options = {}) {
    const chain = detectChain(address);
    
    if (!chain) {
      return { error: 'Invalid address format' };
    }

    // 如果是 TRON，使用专门的 TRON 分析器
    if (chain === 'tron') {
      return this.analyzeTron(address, options);
    }

    // EVM 链分析
    return this.analyzeEvm(address, chain, options);
  }

  /**
   * EVM 链分析
   */
  async analyzeEvm(address, chainId, options = {}) {
    const chainConfig = CHAIN_CONFIG[chainId];
    const result = {
      address,
      chain: chainId,
      chainName: chainConfig.name,
      symbol: chainConfig.symbol,
      timestamp: new Date().toISOString(),
      balance: null,
      entity: null,
      riskLevel: 'UNKNOWN',
      riskScore: null,
      riskFactors: [],
      recommendations: [],
    };

    try {
      // 1. 获取余额
      const balance = await this.chainManager.getBalance(address, chainId);
      result.balance = chainConfig.symbol === 'ETH' || chainConfig.symbol === 'MATIC' 
        ? this.formatBalance(balance)
        : balance;

      // 2. 查询实体库 (使用小写地址)
      const entity = this.entityDb.getEntity(address.toLowerCase());
      if (entity) {
        result.entity = entity;
        result.riskLevel = entity.risk === 'low' ? 'LOW' : 
                          entity.risk === 'medium' ? 'MEDIUM' : 'HIGH';
        result.riskScore = entity.risk === 'low' ? 0 : 
                          entity.risk === 'medium' ? 50 : 100;
      }

      // 3. 获取交易历史
      const transactions = await this.chainManager.getTransactions(address, chainId, {
        maxTransactions: options.maxTransactions || 50,
      });
      result.transactionCount = transactions.length;

      // 4. 如果不在实体库，进行风险分析
      if (!entity && transactions.length > 0) {
        const analysis = this.analyzeTransactions(transactions, address);
        result.riskFactors = analysis.riskFactors;
        result.riskScore = analysis.score;
        result.riskLevel = this.getRiskLevel(analysis.score);
      }

      // 5. 生成建议
      if (result.riskLevel === 'HIGH') {
        result.recommendations.push('⚠️ 该地址存在高风险，请仔细审查');
      } else if (result.riskLevel === 'MEDIUM') {
        result.recommendations.push('⚠️ 该地址存在中等风险，建议监控');
      } else {
        result.recommendations.push('✅ 未发现明显风险');
      }

    } catch (error) {
      result.error = error.message;
    }

    return result;
  }

  /**
   * TRON 分析 (简化版)
   */
  async analyzeTron(address, options = {}) {
    const result = {
      address,
      chain: 'tron',
      chainName: 'TRON',
      symbol: 'TRX',
      timestamp: new Date().toISOString(),
      balance: null,
      entity: null,
      riskLevel: 'UNKNOWN',
      riskScore: null,
      riskFactors: [],
      recommendations: [],
      note: 'TRON 支持需要 TronScan API'
    };

    // 查询实体库
    const entity = this.entityDb.getEntity(address.toLowerCase());
    if (entity) {
      result.entity = entity;
      result.riskLevel = entity.risk === 'low' ? 'LOW' : 
                        entity.risk === 'medium' ? 'MEDIUM' : 'HIGH';
    }

    return result;
  }

  /**
   * 分析交易历史
   */
  analyzeTransactions(transactions, targetAddress) {
    const factors = [];
    let score = 20; // 基础分

    if (!transactions || transactions.length === 0) {
      return { score: 0, riskFactors: [] };
    }

    // 检查是否与黑名单交互
    const blacklistInteraction = transactions.some(tx => {
      const counterparty = tx.from === targetAddress ? tx.to : tx.from;
      return this.entityDb.getRiskLevel(counterparty) === 'high';
    });

    if (blacklistInteraction) {
      score += 60;
      factors.push({ factor: '黑名单交互', weight: 60 });
    }

    // 检查交易模式
    const uniqueCounterparties = new Set();
    let totalValue = 0;

    for (const tx of transactions) {
      if (tx.from && tx.from !== targetAddress) uniqueCounterparties.add(tx.from);
      if (tx.to && tx.to !== targetAddress) uniqueCounterparties.add(tx.to);
      totalValue += parseFloat(tx.value || 0);
    }

    // 高频交易对手
    if (uniqueCounterparties.size > 50) {
      score += 10;
      factors.push({ factor: '多交易对手', weight: 10 });
    }

    // 大额交易
    const avgValue = totalValue / transactions.length;
    if (avgValue > 100 * 1e18) { // > 100 ETH
      score += 15;
      factors.push({ factor: '大额交易', weight: 15 });
    }

    return { score: Math.min(100, score), riskFactors: factors };
  }

  /**
   * 获取风险等级
   */
  getRiskLevel(score) {
    if (score >= 70) return 'HIGH';
    if (score >= 40) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * 格式化余额
   */
  formatBalance(wei) {
    return (parseFloat(wei) / 1e18).toFixed(6);
  }

  /**
   * 批量分析
   */
  async batchAnalyze(addresses, options = {}) {
    const results = [];
    
    for (const address of addresses) {
      const result = await this.analyze(address, options);
      results.push(result);
    }

    return results;
  }

  /**
   * 获取支持的链
   */
  getSupportedChains() {
    return Object.entries(CHAIN_CONFIG).map(([id, config]) => ({
      id,
      name: config.name,
      symbol: config.symbol,
      chainId: config.chainId,
    }));
  }
}

export default MultiChainAML;
