/**
 * Token Holdings Analyzer
 * 分析地址的代币持有情况
 */

class TokenAnalyzer {
  constructor() {
    // 常用代币合约 (ERC-20)
    this.commonTokens = {
      '0xdac17f958d2ee523a2206206994597c13d831ec7': { symbol: 'USDT', decimals: 6 },
      '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': { symbol: 'USDC', decimals: 6 },
      '0x6b175474e89094c44da98b954eedeac495271d0f': { symbol: 'DAI', decimals: 18 },
      '0x514910771af9ca656af840dff83e8264ecf986ca': { symbol: 'LINK', decimals: 18 },
      '0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9': { symbol: 'AAVE', decimals: 18 },
      '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984': { symbol: 'UNI', decimals: 18 },
      '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599': { symbol: 'WBTC', decimals: 8 },
      '0xc00e94cb662c3520282e6f5717214004a7f26888': { symbol: 'COMP', decimals: 18 },
      '0x7d1afa7b718fb893db30a3abc0cfc608aacfebb': { symbol: 'MATIC', decimals: 18 },
      '0x853d955acef822db058eb8505911ed77f175b99e': { symbol: 'FRAX', decimals: 18 },
    };

    // 代币风险等级
    this.tokenRisks = {
      // 高风险代币 (可能是诈骗/rug)
      'suspected': ['RISK', 'SCAM', 'HACK', 'RUG'],
      // 稳定币 (低风险)
      stablecoins: ['USDT', 'USDC', 'DAI', 'FRAX', 'TUSD', 'BUSD'],
    };
  }

  /**
   * 分析代币持有
   */
  async analyzeHoldings(address) {
    // 这里需要实际调用区块链 API
    // 演示模式返回模拟数据
    const result = {
      address: address.toLowerCase(),
      ethBalance: '1.5', // ETH
      tokens: this.generateDemoTokens(),
      summary: {},
      riskAssessment: {}
    };

    // 统计
    const tokens = result.tokens;
    const stablecoinValue = tokens
      .filter(t => this.tokenRisks.stablecoins.includes(t.symbol))
      .reduce((sum, t) => sum + t.value, 0);
    
    const totalValue = tokens.reduce((sum, t) => sum + t.value, 0);
    const defiTokens = tokens.filter(t => t.type === 'defi').length;

    result.summary = {
      totalTokens: tokens.length,
      totalValue: totalValue,
      stablecoinRatio: stablecoinValue / totalValue,
      defiExposure: defiTokens,
      diversified: tokens.length > 5
    };

    // 风险评估
    result.riskAssessment = {
      concentration: this.assessConcentration(tokens),
      stablecoinRatio: this.assessStablecoinRatio(stablecoinValue, totalValue),
      defiUsage: defiTokens > 0,
      overall: this.calculateOverallRisk(result.summary)
    };

    return result;
  }

  /**
   * 生成演示代币数据
   */
  generateDemoTokens() {
    return [
      { symbol: 'ETH', name: 'Ethereum', value: 4500, type: 'native' },
      { symbol: 'USDT', name: 'Tether', value: 2000, type: 'stablecoin' },
      { symbol: 'USDC', name: 'USD Coin', value: 1500, type: 'stablecoin' },
      { symbol: 'UNI', name: 'Uniswap', value: 800, type: 'defi' },
      { symbol: 'LINK', name: 'Chainlink', value: 500, type: 'defi' },
      { symbol: 'AAVE', name: 'Aave', value: 300, type: 'defi' },
    ];
  }

  assessConcentration(tokens) {
    if (tokens.length === 0) return { level: 'unknown', message: 'No tokens' };
    const values = tokens.map(t => t.value);
    const max = Math.max(...values);
    const total = values.reduce((a, b) => a + b, 0);
    const ratio = max / total;
    
    if (ratio > 0.8) return { level: 'high', message: 'High concentration (single asset >80%)' };
    if (ratio > 0.5) return { level: 'medium', message: 'Medium concentration' };
    return { level: 'low', message: 'Well diversified' };
  }

  assessStablecoinRatio(stablecoinValue, totalValue) {
    if (totalValue === 0) return { level: 'unknown', message: 'No value' };
    const ratio = stablecoinValue / totalValue;
    
    if (ratio > 0.7) return { level: 'low', message: 'High stablecoin ratio (conservative)' };
    if (ratio > 0.3) return { level: 'medium', message: 'Balanced portfolio' };
    return { level: 'high', message: 'Low stablecoin ratio (speculative)' };
  }

  calculateOverallRisk(summary) {
    let score = 0;
    if (!summary.diversified) score += 20;
    if (summary.stablecoinRatio < 0.2) score += 20;
    if (summary.defiExposure > 3) score += 10;
    
    return {
      score,
      level: score > 30 ? 'HIGH' : score > 10 ? 'MEDIUM' : 'LOW',
      factors: this.getRiskFactors(summary)
    };
  }

  getRiskFactors(summary) {
    const factors = [];
    if (!summary.diversified) factors.push('Limited token diversity');
    if (summary.stablecoinRatio < 0.2) factors.push('Low stablecoin exposure');
    if (summary.defiExposure > 3) factors.push('High DeFi exposure');
    return factors;
  }
}

export default TokenAnalyzer;
