/**
 * Batch Analyzer
 * 批量分析多个地址
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class BatchAnalyzer {
  constructor(amlAnalyzer) {
    this.aml = amlAnalyzer;
    this.resultsDir = path.join(__dirname, '../../data/batch-results');
    
    // 确保目录存在
    if (!fs.existsSync(this.resultsDir)) {
      fs.mkdirSync(this.resultsDir, { recursive: true });
    }
  }

  /**
   * 批量分析
   */
  async analyzeBatch(addresses, options = {}) {
    const { chain, maxConcurrent = 5 } = options;
    
    const results = {
      total: addresses.length,
      analyzed: 0,
      highRisk: [],
      mediumRisk: [],
      lowRisk: [],
      errors: [],
      summary: {},
      timestamp: new Date().toISOString()
    };

    // 分批处理
    for (let i = 0; i < addresses.length; i += maxConcurrent) {
      const batch = addresses.slice(i, i + maxConcurrent);
      const batchResults = await Promise.allSettled(
        batch.map(addr => this.aml.analyze(addr, { chain }))
      );

      for (let j = 0; j < batchResults.length; j++) {
        const addr = batch[j];
        const result = batchResults[j];

        if (result.status === 'fulfilled') {
          const data = result.value;
          results.analyzed++;
          
          if (data.riskLevel === 'HIGH') {
            results.highRisk.push(data);
          } else if (data.riskLevel === 'MEDIUM') {
            results.mediumRisk.push(data);
          } else {
            results.lowRisk.push(data);
          }
        } else {
          results.errors.push({ address: addr, error: result.reason });
        }
      }
    }

    // 统计
    results.summary = {
      total: results.total,
      analyzed: results.analyzed,
      highRiskCount: results.highRisk.length,
      mediumRiskCount: results.mediumRisk.length,
      lowRiskCount: results.lowRisk.length,
      errorCount: results.errors.length,
      highRiskPercentage: ((results.highRisk.length / results.analyzed) * 100).toFixed(1)
    };

    return results;
  }

  /**
   * 从文件导入地址列表
   */
  async importFromFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n').filter(line => line.trim());
      
      // 支持多种格式
      const addresses = lines
        .map(line => line.trim())
        .filter(line => {
          // 0x 开头或逗号分隔
          return line.startsWith('0x') || line.includes(',');
        })
        .map(line => {
          // 处理 CSV 格式 (地址,标签)
          return line.split(',')[0].trim();
        })
        .filter(addr => addr.length === 42); // Ethereum 地址长度

      return { success: true, addresses, count: addresses.length };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * 保存结果到文件
   */
  saveResults(results, filename) {
    const filepath = path.join(this.resultsDir, filename || `batch-${Date.now()}.json`);
    fs.writeFileSync(filepath, JSON.stringify(results, null, 2));
    return filepath;
  }

  /**
   * 导出 CSV
   */
  exportCSV(results) {
    const headers = ['Address', 'Risk Level', 'Risk Score', 'Entity Name', 'Entity Type', 'Chain'];
    const rows = [
      ...results.highRisk,
      ...results.mediumRisk,
      ...results.lowRisk
    ].map(r => [
      r.address,
      r.riskLevel,
      r.riskScore,
      r.entity?.name || '',
      r.entity?.type || '',
      r.chain || ''
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    return csv;
  }

  /**
   * 保存 CSV 文件
   */
  saveCSV(results, filename) {
    const csv = this.exportCSV(results);
    const filepath = path.join(this.resultsDir, filename || `batch-${Date.now()}.csv`);
    fs.writeFileSync(filepath, csv);
    return filepath;
  }

  /**
   * 获取历史结果列表
   */
  getHistory() {
    try {
      const files = fs.readdirSync(this.resultsDir)
        .filter(f => f.endsWith('.json'))
        .sort((a, b) => b.localeCompare(a))
        .slice(0, 10);
      
      return files.map(f => {
        const filepath = path.join(this.resultsDir, f);
        const stats = fs.statSync(filepath);
        return {
          filename: f,
          created: stats.birthtime,
          size: stats.size
        };
      });
    } catch (e) {
      return [];
    }
  }

  /**
   * 加载历史结果
   */
  loadResult(filename) {
    try {
      const filepath = path.join(this.resultsDir, filename);
      const content = fs.readFileSync(filepath, 'utf-8');
      return JSON.parse(content);
    } catch (e) {
      return null;
    }
  }
}

export default BatchAnalyzer;
